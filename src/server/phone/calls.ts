
import { Players } from '@/players/livecache';
import { PhoneContact } from '../database/models/PhoneContacts';
import { PhoneCalls } from '../database/models/PhoneCalls';

class PhoneCallsServer {
	// Get all recent calls for a player
	async getAll(ownerId: number): Promise<string> {
		try {
			const calls = await PhoneCalls.findAll({
				where: { ownerId },
				order: [['timestamp', 'DESC']],
				limit: 50,
			});

			// Try to match phone numbers with contact names
			const contacts = await PhoneContact.findAll({
				where: { ownerId },
			});

			const contactMap = new Map<string, string>();
			contacts.forEach(contact => {
				const data = contact.toJSON() as any;
				contactMap.set(data.phone, data.name);
			});

			// Enrich calls with contact names if available
			const enrichedCalls = calls.map(call => {
				const callData = call.toJSON() as any;
				if (!callData.name && contactMap.has(callData.phoneNumber)) {
					callData.name = contactMap.get(callData.phoneNumber)!;
				}
				return callData;
			});

			return JSON.stringify(enrichedCalls);
		} catch (error) {
			console.error('[PhoneCalls] Error getting calls:', error);
			return JSON.stringify([]);
		}
	}

	// Add a new call to history
	async add(ownerId: number, phoneNumber: string, type: 'incoming' | 'outgoing' | 'missed'): Promise<string> {
		try {
			// Try to find contact name
			const contact = await PhoneContact.findOne({
				where: {
					ownerId,
					phone: phoneNumber,
				},
			});

			const contactData = contact ? (contact.toJSON() as any) : null;

			const call = await PhoneCalls.create({
				ownerId,
				phoneNumber,
				name: contactData ? contactData.name : '',
				type,
				timestamp: new Date(),
			});

			return JSON.stringify(call.toJSON());
		} catch (error) {
			console.error('[PhoneCalls] Error adding call:', error);
			return JSON.stringify({ error: 'Failed to add call' });
		}
	}

	// Clear all call history
	async clearAll(ownerId: number): Promise<string> {
		try {
			await PhoneCalls.destroy({
				where: { ownerId },
			});

			return JSON.stringify({ success: true });
		} catch (error) {
			console.error('[PhoneCalls] Error clearing calls:', error);
			return JSON.stringify({ error: 'Failed to clear calls' });
		}
	}

	// Delete a specific call
	async remove(ownerId: number, callId: number): Promise<string> {
		try {
			const deleted = await PhoneCalls.destroy({
				where: {
					id: callId,
					ownerId,
				},
			});

			if (deleted === 0) {
				return JSON.stringify({ error: 'Call not found' });
			}

			return JSON.stringify({ success: true, id: callId });
		} catch (error) {
			console.error('[PhoneCalls] Error removing call:', error);
			return JSON.stringify({ error: 'Failed to remove call' });
		}
	}
}

const phoneCallsServer = new PhoneCallsServer();

// Register procedures
mp.events.addProc('phone:calls:getAll', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify([]);
	return await phoneCallsServer.getAll(playerData.id);
});

mp.events.addProc('phone:calls:add', async (player: PlayerMp, phoneNumber: string, type: 'incoming' | 'outgoing' | 'missed') => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ error: 'Player data not found' });
	return await phoneCallsServer.add(playerData.id, phoneNumber, type);
});

mp.events.addProc('phone:calls:clearAll', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ error: 'Player data not found' });
	return await phoneCallsServer.clearAll(playerData.id);
});

mp.events.addProc('phone:calls:remove', async (player: PlayerMp, callId: number) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ error: 'Player data not found' });
	return await phoneCallsServer.remove(playerData.id, callId);
});

export { phoneCallsServer };
