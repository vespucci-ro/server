import { NUI } from '@/nui/browser';

type EmergencyService = 'Politia Romana' | 'Spital';

const ALLOWED_SERVICES: EmergencyService[] = ['Politia Romana', 'Spital'];

const sanitizeNote = (input: unknown): string => {
	if (typeof input !== 'string') return '';
	return input.trim().slice(0, 140);
};

const isAllowedService = (service: string): service is EmergencyService => {
	return ALLOWED_SERVICES.includes(service as EmergencyService);
};

mp.events.add('phone:emergency:request', async (serviceRaw: string, noteRaw: string) => {
	if (!isAllowedService(serviceRaw)) {
		NUI.call('phone:spawnNotification', 'emergency', 'Invalid Service', 'Choose Politia Romana or Spital.');
		return;
	}

	const player = mp.players.local;
	if (!player || !player.position) {
		NUI.call('phone:spawnNotification', 'emergency', 'Request Failed', 'Unable to read your location.');
		return;
	}

	const note = sanitizeNote(noteRaw);

	try {
		const resultJson = await mp.events.callRemoteProc(
			'phone:emergency:request',
			serviceRaw,
			note,
			player.position.x,
			player.position.y,
			player.position.z
		);
		const result = JSON.parse(resultJson || '{}');

		if (!result.success) {
			NUI.call('phone:spawnNotification', 'emergency', 'Request Failed', result.message || 'Emergency dispatch failed.');
			return;
		}

		const dispatchedCount = Number(result.dispatchedCount) || 0;
		const description = dispatchedCount > 0
			? `Alert sent to ${dispatchedCount} online members from ${serviceRaw}.`
			: `No online members available in ${serviceRaw} right now.`;

		NUI.call('phone:spawnNotification', 'emergency', 'Emergency Alert Sent', description);
	} catch (e) {
		console.error('[PHONE EMERGENCY] Request failed:', e);
		NUI.call('phone:spawnNotification', 'emergency', 'Request Failed', 'Server error while sending emergency alert.');
	}
});

mp.events.add('phone:emergency:incoming', (serviceRaw: string, callerNameRaw: string, xRaw: number, yRaw: number, _zRaw: number, noteRaw: string) => {
	const service = isAllowedService(serviceRaw) ? serviceRaw : 'Politia Romana';
	const callerName = typeof callerNameRaw === 'string' && callerNameRaw.trim().length > 0 ? callerNameRaw : 'Unknown Caller';
	const note = sanitizeNote(noteRaw);

	const x = Number(xRaw);
	const y = Number(yRaw);
	if (Number.isFinite(x) && Number.isFinite(y)) {
		mp.game.ui.setNewWaypoint(x, y);
		mp.game.audio.playSoundFrontend(-1, 'WAYPOINT_SET', 'HUD_FRONTEND_DEFAULT_SOUNDSET', true);
	}

	const title = service === 'Spital' ? 'Medical Emergency' : 'Police Emergency';
	const description = note
		? `${callerName} needs help: ${note}`
		: `${callerName} needs immediate assistance. Waypoint was set.`;

	NUI.call('phone:spawnNotification', 'emergency', title, description);
});
