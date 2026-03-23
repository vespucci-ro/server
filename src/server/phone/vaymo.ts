import { Core } from '../core';

mp.events.addProc('phone:vaymo:order', async (player: PlayerMp, payloadJson: string) => {
	try {
		const payload = JSON.parse(payloadJson || '{}');
		const cost = Math.max(0, Number(payload.cost || 0));

		const data = await Core.GetPlayerData(player);
		if (!data) return JSON.stringify({ success: false, message: 'Player not found' });
		if (!data.money) data.money = { cash: 0, bank: 0 };

		if (cost > 0 && data.money.bank < cost) {
			player.call('phone:spawnNotification', ['vaymo', 'Plată eșuată', 'Sold bancar insuficient']);
			return JSON.stringify({ success: false, message: 'Insufficient bank balance' });
		}

		if (cost > 0) {
			data.money.bank -= cost;
			await Core.SavePlayer(player, data);
			await Core.SavePlayerToDatabase(player);
		}

		return JSON.stringify({ success: true, bank: data.money.bank });
	} catch (e) {
		console.error('[VAYMO] order error', e);
		return JSON.stringify({ success: false, message: 'Order failed' });
	}
});
