import { getMembers } from '../factions';
import { Players, dbIdToPlayer } from '../players/livecache';

type EmergencyService = 'Politia Romana' | 'Spital';

const ALLOWED_SERVICES: EmergencyService[] = ['Politia Romana', 'Spital'];

const sanitizeNote = (note: unknown): string => {
	if (typeof note !== 'string') return '';
	return note.trim().slice(0, 140);
};

const isAllowedService = (service: string): service is EmergencyService => {
	return ALLOWED_SERVICES.includes(service as EmergencyService);
};

mp.events.addProc('phone:emergency:request', async (player: PlayerMp, serviceRaw: string, noteRaw: string, xRaw: number, yRaw: number, zRaw: number) => {
	if (!player || !mp.players.exists(player)) {
		return JSON.stringify({ success: false, message: 'Player not found' });
	}

	if (!isAllowedService(serviceRaw)) {
		return JSON.stringify({ success: false, message: 'Invalid emergency service' });
	}

	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		return JSON.stringify({ success: false, message: 'Player data unavailable' });
	}

	const callerName =
		playerData.character?.name ||
		playerData.name ||
		player.name;

	const x = Number(xRaw);
	const y = Number(yRaw);
	const z = Number(zRaw);
	const safeX = Number.isFinite(x) ? x : player.position.x;
	const safeY = Number.isFinite(y) ? y : player.position.y;
	const safeZ = Number.isFinite(z) ? z : player.position.z;
	const note = sanitizeNote(noteRaw);

	const members = await getMembers(serviceRaw);
	let dispatchedCount = 0;

	for (const member of members) {
		if (!member || !member.isOnline) continue;
		if (member.id === playerData.id) continue;

		const targetPlayer = dbIdToPlayer.get(member.id);
		if (!targetPlayer || !mp.players.exists(targetPlayer)) continue;

		targetPlayer.call('phone:emergency:incoming', [
			serviceRaw,
			callerName,
			safeX,
			safeY,
			safeZ,
			note,
		]);

		dispatchedCount++;
	}

	return JSON.stringify({
		success: true,
		dispatchedCount,
		message: dispatchedCount > 0 ? 'Emergency alert dispatched' : 'No online responders',
	});
});
