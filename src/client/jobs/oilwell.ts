import { BlipManager } from '@/miscs/blipmanager';
import { NUI } from '@/nui/browser';

type OilWellData = {
	id: number;
	position: { x: number; y: number; z: number };
	working: boolean;
	severity: 'low' | 'medium' | 'high' | null;
	brokenAt: number | null;
};

type OilWellEmergency = {
	wellId: number;
	expiresAt: number;
	bonusPct: number;
} | null;

type OilWellLeaderboardEntry = {
	rgscId: number;
	name: string;
	completed: number;
	totalBonus: number;
};

type OilWellSyncData = {
	constants: {
		blipSprite: number;
		blipScale: number;
		colorWorking: number;
		colorBroken: number;
		chainIgnoreMs: number;
		emergencyDurationMs: number;
	};
	wells: OilWellData[];
	emergency: OilWellEmergency;
	leaderboard: OilWellLeaderboardEntry[];
};

const OIL_WELL_JOB_NAME = 'Lacatus mecanic';
const TEXT_RENDER_DISTANCE = 10.0;
const INTERACT_DISTANCE = 2.0;

const blipManager = new BlipManager();

let syncData: OilWellSyncData = {
	constants: {
		blipSprite: 652,
		blipScale: 0.9,
		colorWorking: 2,
		colorBroken: 1,
		chainIgnoreMs: 20 * 60 * 1000,
		emergencyDurationMs: 12 * 60 * 1000
	},
	wells: [],
	emergency: null,
	leaderboard: []
};

let isOilJobActive = false;
let repairingWellId: number | null = null;
let nearestWell: OilWellData | null = null;
let nearestWellDistance = Number.MAX_SAFE_INTEGER;
let interactionWellId: number | null = null;
let lastSpatialCheck = 0;
let lastLeaderboardSnapshot = '';

function distSq(a: Vector3, b: { x: number; y: number; z: number }) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return dx * dx + dy * dy + dz * dz;
}

function drawWorldText(text: string, x: number, y: number, z: number) {
	mp.game.graphics.drawText(text, [x, y, z], {
		font: 4,
		color: [255, 255, 255, 255],
		scale: [0.32, 0.32],
		outline: true,
		centre: true
	});
}

function severityLabel(severity: OilWellData['severity']) {
	if (severity === 'high') return '~r~Severitate ridicata';
	if (severity === 'medium') return '~y~Severitate medie';
	if (severity === 'low') return '~g~Severitate scazuta';
	return '~w~Severitate necunoscuta';
}

function formatSeconds(totalMs: number) {
	const clamped = Math.max(0, totalMs);
	const totalSec = Math.floor(clamped / 1000);
	const mm = Math.floor(totalSec / 60);
	const ss = totalSec % 60;
	return `${mm}:${String(ss).padStart(2, '0')}`;
}

function parseResponse(response: any) {
	if (!response) return { ok: false, error: 'Fara raspuns de la server.' };
	if (typeof response !== 'string') return response;

	try {
		return JSON.parse(response);
	} catch {
		return { ok: false, error: 'Raspuns invalid de la server.' };
	}
}

function rebuildBlips() {
	blipManager.clearBlips();

	for (const well of syncData.wells) {
		const color = well.working ? syncData.constants.colorWorking : syncData.constants.colorBroken;
		blipManager.createBlip(
			'Oil Well',
			new mp.Vector3(well.position.x, well.position.y, well.position.z),
			syncData.constants.blipSprite,
			color,
			syncData.constants.blipScale,
			true
		);
	}
}

function spatialUpdate() {
	const player = mp.players.local;
	const pos = player.position;

	nearestWell = null;
	nearestWellDistance = Number.MAX_SAFE_INTEGER;
	interactionWellId = null;

	for (const well of syncData.wells) {
		const sq = distSq(pos, well.position);
		if (sq < nearestWellDistance * nearestWellDistance) {
			nearestWell = well;
			nearestWellDistance = Math.sqrt(sq);
		}
	}

	if (!nearestWell || !isOilJobActive || repairingWellId !== null) return;

	if (!nearestWell.working && nearestWellDistance <= INTERACT_DISTANCE) {
		interactionWellId = nearestWell.id;
	}
}

setInterval(spatialUpdate, 200);

async function cancelRepairSession() {
	if (repairingWellId === null) return;

	const activeWellId = repairingWellId;
	repairingWellId = null;
	NUI.call('oilwell:minigameClose');
	NUI.SetFocus(false, false);
	mp.players.local.freezePosition(false);

	await mp.events.callRemoteProc('oilwell:completeRepair', activeWellId, false);
}

mp.events.add('job:oilwell:start', () => {
	isOilJobActive = true;
	mp.events.call('showJobUI', false);
	mp.events.call('Notifications:Show', 'info', 'Lacatus mecanic', 'Job pornit. Cauta sondele defecte.');
});

mp.events.add('job:oilwell:stop', () => {
	isOilJobActive = false;
	cancelRepairSession();
});

mp.events.add('job:started', (jobName: string) => {
	if (jobName === OIL_WELL_JOB_NAME) {
		isOilJobActive = true;
	}
});

mp.events.add('job:stopped', () => {
	isOilJobActive = false;
	cancelRepairSession();
});

mp.events.add('oilwell:syncPublicData', (payload: string) => {
	try {
		const previousEmergencyWell = syncData.emergency?.wellId || null;
		const previousLeaderboard = JSON.stringify(syncData.leaderboard || []);
		syncData = JSON.parse(payload);
		rebuildBlips();

		const currentEmergencyWell = syncData.emergency?.wellId || null;
		if (currentEmergencyWell && currentEmergencyWell !== previousEmergencyWell) {
			const emergencyWell = syncData.wells.find((w) => w.id === currentEmergencyWell);
			if (emergencyWell && isOilJobActive) {
				mp.game.ui.setNewWaypoint(emergencyWell.position.x, emergencyWell.position.y);
			}
			mp.events.call('Notifications:Show', 'warning', 'Oil Well', 'Contract de urgenta disponibil. Bonus activ!');
		}

		if (!currentEmergencyWell && previousEmergencyWell) {
			mp.events.call('Notifications:Show', 'info', 'Oil Well', 'Contractul de urgenta s-a incheiat.');
		}

		const currentLeaderboard = JSON.stringify(syncData.leaderboard || []);
		if (currentLeaderboard !== previousLeaderboard && currentLeaderboard !== lastLeaderboardSnapshot && (syncData.leaderboard || []).length > 0) {
			const first = syncData.leaderboard[0];
			mp.events.call('Notifications:Show', 'info', 'Oil Well', `Top Emergency: ${first.name} (${first.completed})`);
			lastLeaderboardSnapshot = currentLeaderboard;
		}
	} catch {
		// Ignore malformed payload
	}
});

mp.events.add('Core:PlayerReady', async () => {
	const response = await mp.events.callRemoteProc('oilwell:getPublicData');
	const parsed = parseResponse(response);

	if (!parsed || !Array.isArray(parsed.wells)) return;
	syncData = parsed;
	rebuildBlips();
});

mp.events.add('oilwell:minigameResult', async (successInput: boolean, wellIdInput: number) => {
	const success = Boolean(successInput);
	const wellId = Number(wellIdInput);

	if (repairingWellId === null) {
		NUI.SetFocus(false, false);
		mp.players.local.freezePosition(false);
		return;
	}

	const activeWellId = repairingWellId;
	repairingWellId = null;

	NUI.SetFocus(false, false);
	mp.players.local.freezePosition(false);

	const response = await mp.events.callRemoteProc('oilwell:completeRepair', Number.isFinite(wellId) ? wellId : activeWellId, success);
	const result = parseResponse(response);

	if (!result?.ok) {
		if (!result?.cancelled) {
			mp.events.call('Notifications:Show', 'error', 'Oil Well', String(result?.error || 'Reparatia a esuat.'));
		}
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Oil Well', `Ai reparat sonda si ai primit $${Number(result.reward || 0)}.`);
});

mp.keys.bind(0x45, true, async () => {
	if (!isOilJobActive || repairingWellId !== null || !interactionWellId) return;

	const response = await mp.events.callRemoteProc('oilwell:beginRepair', interactionWellId);
	const result = parseResponse(response);

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Oil Well', String(result?.error || 'Nu poti incepe reparatia.'));
		return;
	}

	repairingWellId = Number(result.wellId);
	mp.players.local.freezePosition(true);

	if (Number(result.teamBonusPct || 0) > 0) {
		mp.events.call('Notifications:Show', 'success', 'Oil Well', `Bonus echipa activ: +${Math.round(Number(result.teamBonusPct) * 100)}%`);
	}

	if (result.emergency) {
		mp.events.call('Notifications:Show', 'warning', 'Oil Well', `Contract urgenta: +${Math.round(Number(result.emergencyBonusPct || 0) * 100)}%`);
	}

	NUI.call('oilwell:minigameOpen', JSON.stringify({
		wellId: repairingWellId,
		severity: String(result.severity || 'medium'),
		difficultyScale: Number(result.difficultyScale || 1),
		windowTimeScale: Number(result.windowTimeScale || 1),
		teamBonusPct: Number(result.teamBonusPct || 0),
		emergency: Boolean(result.emergency)
	}));
	NUI.SetFocus(true, true);
});

mp.events.add('render', () => {
	if (!isOilJobActive || !nearestWell) return;
	if (nearestWellDistance > TEXT_RENDER_DISTANCE) return;

	const pos = nearestWell.position;
	const statusText = nearestWell.working ? '~g~Nu necesita reparatie' : '~r~Necesita reparatie';
	const isEmergencyWell = syncData.emergency?.wellId === nearestWell.id;

	drawWorldText('~p~Oil Well', pos.x, pos.y, pos.z + 0.65);
	drawWorldText(statusText, pos.x, pos.y, pos.z + 0.45);

	if (!nearestWell.working && nearestWell.severity) {
		drawWorldText(severityLabel(nearestWell.severity), pos.x, pos.y, pos.z + 0.25);
	}

	if (isEmergencyWell && syncData.emergency) {
		const remaining = formatSeconds(syncData.emergency.expiresAt - Date.now());
		drawWorldText(`~o~URGENTA ~w~(+${Math.round(syncData.emergency.bonusPct * 100)}%) ~w~${remaining}`, pos.x, pos.y, pos.z + 0.05);
	}

	if (!nearestWell.working && nearestWellDistance <= INTERACT_DISTANCE && repairingWellId === null) {
		drawWorldText('~w~Apasa ~p~[E]~w~ pentru a repara.', pos.x, pos.y, pos.z - 0.15);
	}

	const now = Date.now();
	if (now - lastSpatialCheck > 1000) {
		lastSpatialCheck = now;
		spatialUpdate();
	}
});
