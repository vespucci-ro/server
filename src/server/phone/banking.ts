import { Core } from '../core';
import { PhoneSettings } from '../database/models/PhoneSettings';
import { Op } from 'sequelize';

const normalizePhone = (phone: string) => {
	if (!phone) return '';
	const trimmed = phone.toString().trim();
	if (trimmed.length === 6 && !trimmed.includes('-')) {
		return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
	}
	return trimmed;
};

const findReceiverPlayerByPhone = async (phoneNumber: string): Promise<PlayerMp | null> => {
	const normalized = normalizePhone(phoneNumber);
	const withoutDash = normalized.replace('-', '');
	const withDash = normalized.includes('-') ? normalized : `${normalized.slice(0, 3)}-${normalized.slice(3)}`;

	const settings = await PhoneSettings.findOne({
		where: {
			phoneNumber: { [Op.in]: [normalized, withoutDash, withDash] },
		},
	});

	if (!settings) return null;
	const ownerId = (settings.toJSON() as any).ownerId;
	if (!ownerId) return null;

	return Core.GetPlayerById(ownerId);
};

mp.events.addProc('phone:banking:getData', async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return { success: false, message: 'Player not found' };
	if (!data.money) data.money = { cash: 0, bank: 0 };

	return {
		success: true,
		bank: data.money.bank,
		name: data.name || 'Player',
	};
});

mp.events.addProc('phone:banking:transfer', async (player: PlayerMp, phoneNumber: string, amount: number) => {
	if (!player || !mp.players.exists(player)) return { success: false, message: 'Player not found' };
	if (!amount || amount <= 0) return { success: false, message: 'Invalid amount' };

	const senderData = await Core.GetPlayerData(player);
	if (!senderData) return { success: false, message: 'Player data not found' };
	if (!senderData.money) senderData.money = { cash: 0, bank: 0 };

	const receiverPlayer = await findReceiverPlayerByPhone(phoneNumber);
	if (receiverPlayer && receiverPlayer.id === player.id) {
		return { success: false, message: 'Cannot transfer to yourself' };
	}
	if (!receiverPlayer || !mp.players.exists(receiverPlayer)) {
		return { success: false, message: 'Receiver not online' };
	}

	const receiverData = await Core.GetPlayerData(receiverPlayer);
	if (!receiverData) return { success: false, message: 'Receiver data not found' };
	if (!receiverData.money) receiverData.money = { cash: 0, bank: 0 };

	if (senderData.money.bank < amount) {
		return { success: false, message: 'Insufficient bank balance' };
	}

	senderData.money.bank -= amount;
	receiverData.money.bank += amount;

	await Core.SavePlayer(player, senderData);
	await Core.SavePlayerToDatabase(player);

	await Core.SavePlayer(receiverPlayer, receiverData);
	await Core.SavePlayerToDatabase(receiverPlayer);

	receiverPlayer.call('phone:spawnNotification', [
		'banking',
		'Money received',
		`+$${Core.FormatMoney(amount)} from ${senderData.name || 'Unknown'}`,
	]);

	return {
		success: true,
		bank: senderData.money.bank,
		name: senderData.name || 'Player',
	};
});
