import { Op } from 'sequelize';
import { Players } from '@/players/livecache';
import { PhoneContact } from '../database/models/PhoneContacts';
import { PhoneSettings } from '../database/models/PhoneSettings';
import { PhoneMessages } from '../database/models/PhoneMessages';

const normalizePhone = (phone: string) => {
	if (!phone) return '';
	const trimmed = phone.trim();
	if (trimmed.length === 6 && !trimmed.includes('-')) {
		return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
	}
	return trimmed;
};

const buildContactMap = async (ownerId: number) => {
	const contacts = await PhoneContact.findAll({ where: { ownerId } });
	const map = new Map<string, string>();
	contacts.forEach(contact => {
		const data = contact.toJSON() as any;
		if (data.phone) {
			map.set(data.phone, data.name);
			if (data.phone.includes('-')) {
				map.set(data.phone.replace('-', ''), data.name);
			} else if (data.phone.length === 6) {
				map.set(`${data.phone.slice(0, 3)}-${data.phone.slice(3)}`, data.name);
			}
		}
	});
	return map;
};

class PhoneMessagesServer {
	private async getPlayerPhoneNumber(playerId: number): Promise<string> {
		const settings = await PhoneSettings.findOne({ where: { ownerId: playerId } });
		return settings ? (settings.toJSON() as any).phoneNumber : '';
	}

	private async findPlayerByPhone(phoneNumber: string): Promise<{ ownerId: number; phoneNumber: string } | null> {
		const formatted = normalizePhone(phoneNumber);
		let settings = await PhoneSettings.findOne({ where: { phoneNumber: formatted } });
		if (!settings && formatted.includes('-')) {
			settings = await PhoneSettings.findOne({ where: { phoneNumber: formatted.replace('-', '') } });
		}
		if (!settings && !formatted.includes('-') && formatted.length === 6) {
			settings = await PhoneSettings.findOne({ where: { phoneNumber: `${formatted.slice(0, 3)}-${formatted.slice(3)}` } });
		}
		if (!settings) return null;
		const data = settings.toJSON() as any;
		return { ownerId: data.ownerId, phoneNumber: data.phoneNumber };
	}

	async getThreads(ownerId: number): Promise<string> {
		try {
			const messages = await PhoneMessages.findAll({
				where: {
					[Op.or]: [{ senderId: ownerId }, { receiverId: ownerId }],
				},
				order: [['timestamp', 'DESC']],
				limit: 200,
			});

			const contactMap = await buildContactMap(ownerId);
			const threads = new Map<string, any>();

			messages.forEach(msg => {
				const data = msg.toJSON() as any;
				const otherPhone = data.senderId === ownerId ? data.receiverPhone : data.senderPhone;
				const existing = threads.get(otherPhone);
				if (!existing) {
					threads.set(otherPhone, {
						phoneNumber: otherPhone,
						name: contactMap.get(otherPhone) || '',
						lastMessage: data.message,
						lastTimestamp: data.timestamp,
						unread: data.receiverId === ownerId && !data.read ? 1 : 0,
					});
				} else {
					if (data.receiverId === ownerId && !data.read) {
						existing.unread += 1;
					}
				}
			});

			const result = Array.from(threads.values()).sort((a, b) => {
				return new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime();
			});

			return JSON.stringify({ success: true, threads: result });
		} catch (error) {
			console.error('[PhoneMessages] Error getting threads:', error);
			return JSON.stringify({ success: false, message: 'Failed to load messages' });
		}
	}

	async getConversation(ownerId: number, otherPhone: string): Promise<string> {
		try {
			const other = await this.findPlayerByPhone(otherPhone);
			if (!other) {
				return JSON.stringify({ success: false, message: 'Number not found' });
			}

			const messages = await PhoneMessages.findAll({
				where: {
					[Op.or]: [
						{ senderId: ownerId, receiverId: other.ownerId },
						{ senderId: other.ownerId, receiverId: ownerId },
					],
				},
				order: [['timestamp', 'ASC']],
				limit: 200,
			});

			await PhoneMessages.update(
				{ read: true },
				{
					where: {
						receiverId: ownerId,
						senderId: other.ownerId,
						read: false,
					},
				}
			);

			const contactMap = await buildContactMap(ownerId);
			const result = messages.map(msg => {
				const data = msg.toJSON() as any;
				return {
					id: data.id,
					senderPhone: data.senderPhone,
					receiverPhone: data.receiverPhone,
					message: data.message,
					photoUrl: data.photoUrl,
					locationData: data.locationData,
					timestamp: data.timestamp,
					read: data.read,
					name: contactMap.get(data.senderPhone) || '',
				};
			});

			return JSON.stringify({
				success: true,
				phoneNumber: other.phoneNumber,
				name: contactMap.get(other.phoneNumber) || '',
				messages: result,
			});
		} catch (error) {
			console.error('[PhoneMessages] Error getting conversation:', error);
			return JSON.stringify({ success: false, message: 'Failed to load conversation' });
		}
	}

	async sendMessage(senderId: number, targetPhone: string, text: string): Promise<string> {
		try {
			const senderPhone = await this.getPlayerPhoneNumber(senderId);
			if (!senderPhone) {
				return JSON.stringify({ success: false, message: 'Phone number not found' });
			}

			const receiver = await this.findPlayerByPhone(targetPhone);
			if (!receiver) {
				return JSON.stringify({ success: false, message: 'Number not found' });
			}

			const message = await PhoneMessages.create({
				senderId,
				receiverId: receiver.ownerId,
				senderPhone,
				receiverPhone: receiver.phoneNumber,
				message: text,
				timestamp: new Date(),
				read: false,
			});

			const payload = {
				id: (message.toJSON() as any).id,
				senderPhone,
				receiverPhone: receiver.phoneNumber,
				message: text,
				timestamp: (message.toJSON() as any).timestamp,
				read: false,
			};

			// Notify online receiver
			const receiverPlayer = mp.players.toArray().find(p => {
				const pd = Players.get(parseInt(p.rgscId));
				return pd && pd.id === receiver.ownerId;
			});
			if (receiverPlayer) {
				receiverPlayer.call('phone:messages:new', [JSON.stringify(payload)]);
			}

			return JSON.stringify({ success: true, message: payload });
		} catch (error) {
			console.error('[PhoneMessages] Error sending message:', error);
			return JSON.stringify({ success: false, message: 'Failed to send message' });
		}
	}

	async sendLocation(senderId: number, targetPhone: string, locationData: string): Promise<string> {
		try {
			const senderPhone = await this.getPlayerPhoneNumber(senderId);
			if (!senderPhone) {
				return JSON.stringify({ success: false, message: 'Phone number not found' });
			}

			const receiver = await this.findPlayerByPhone(targetPhone);
			if (!receiver) {
				return JSON.stringify({ success: false, message: 'Number not found' });
			}

			const message = await PhoneMessages.create({
				senderId,
				receiverId: receiver.ownerId,
				senderPhone,
				receiverPhone: receiver.phoneNumber,
				message: '',
				locationData,
				timestamp: new Date(),
				read: false,
			});

			const payload = {
				id: (message.toJSON() as any).id,
				senderPhone,
				receiverPhone: receiver.phoneNumber,
				message: '',
				locationData,
				timestamp: (message.toJSON() as any).timestamp,
				read: false,
			};

			// Notify online receiver
			const receiverPlayer = mp.players.toArray().find(p => {
				const pd = Players.get(parseInt(p.rgscId));
				return pd && pd.id === receiver.ownerId;
			});
			if (receiverPlayer) {
				receiverPlayer.call('phone:messages:new', [JSON.stringify(payload)]);
			}

			return JSON.stringify({ success: true, message: payload });
		} catch (error) {
			console.error('[PhoneMessages] Error sending location:', error);
			return JSON.stringify({ success: false, message: 'Failed to send location' });
		}
	}
}

const phoneMessagesServer = new PhoneMessagesServer();

mp.events.addProc('phone:messages:getThreads', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player data not found' });
	return await phoneMessagesServer.getThreads(playerData.id);
});

mp.events.addProc('phone:messages:getConversation', async (player: PlayerMp, phoneNumber: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player data not found' });
	return await phoneMessagesServer.getConversation(playerData.id, phoneNumber);
});

mp.events.addProc('phone:messages:send', async (player: PlayerMp, phoneNumber: string, text: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player data not found' });
	return await phoneMessagesServer.sendMessage(playerData.id, phoneNumber, text);
});

mp.events.addProc('phone:messages:sendLocation', async (player: PlayerMp, phoneNumber: string, locationData: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player data not found' });
	return await phoneMessagesServer.sendLocation(playerData.id, phoneNumber, locationData);
});

export { phoneMessagesServer };
