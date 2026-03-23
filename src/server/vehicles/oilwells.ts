import { Chat } from '@/chat';
import { Core } from '@/core';
import { OilWell } from '@/database/models/OilWells';

type OilWellRow = {
	id: number;
	position: { x: number; y: number; z: number };
	working: boolean;
	createdAt?: string;
	updatedAt?: string;
};

type LeakSeverity = 'low' | 'medium' | 'high';

type BrokenWellMeta = {
	severity: LeakSeverity;
	brokenAt: number;
	breaksCount: number;
};

type ActiveRepair = {
	wellId: number;
	teamBonusPct: number;
	windowTimeScale: number;
	difficultyScale: number;
	severity: LeakSeverity;
	startedAt: number;
};

type EmergencyContract = {
	wellId: number;
	createdAt: number;
	expiresAt: number;
	bonusPct: number;
};

type LeaderboardEntry = {
	rgscId: number;
	name: string;
	completed: number;
	totalBonus: number;
};


const OILWELL_BLIP_SPRITE = 652;
const OILWELL_BLIP_SCALE = 0.9;
const OILWELL_COLOR_WORKING = 2;
const OILWELL_COLOR_BROKEN = 1;
const OILWELL_BREAK_INTERVAL_MS = 30 * 60 * 1000;
const OILWELL_REPAIR_DISTANCE = 3.0;
const OILWELL_REWARD_MIN = 12000;
const OILWELL_REWARD_MAX = 18000;
const OILWELL_CHAIN_IGNORE_MS = 20 * 60 * 1000;
const OILWELL_CHAIN_BASE_CHANCE = 0.35;
const OILWELL_CHAIN_RADIUS = 380;
const OILWELL_TEAM_ZONE_RADIUS = 220;
const OILWELL_TEAM_BONUS_MIN = 0.1;
const OILWELL_TEAM_BONUS_MAX = 0.15;
const OILWELL_TEAM_WINDOW_SCALE = 0.85;
const OILWELL_EMERGENCY_DURATION_MS = 12 * 60 * 1000;
const OILWELL_EMERGENCY_BONUS_MIN = 0.25;
const OILWELL_EMERGENCY_BONUS_MAX = 0.4;
const OILWELL_EMERGENCY_TICK_MS = 30000;
const OILWELL_HEADQUARTERS = { x: 285.693, y: -3029.078, z: 6.142 };

let cachedWells: OilWellRow[] = [];
const activeRepairs = new Map<number, ActiveRepair>();
const brokenWellsMeta = new Map<number, BrokenWellMeta>();
const emergencyLeaderboard = new Map<number, LeaderboardEntry>();
let activeEmergencyContract: EmergencyContract | null = null;

function normalizePos(pos: { x: number; y: number; z: number }) {
	return {
		x: Number(Number(pos.x || 0).toFixed(3)),
		y: Number(Number(pos.y || 0).toFixed(3)),
		z: Number(Number(pos.z || 0).toFixed(3))
	};
}

function distance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function randomInt(min: number, max: number) {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number) {
	return Math.random() * (max - min) + min;
}

function randomSeverity(): LeakSeverity {
	const roll = Math.random();
	if (roll < 0.45) return 'low';
	if (roll < 0.8) return 'medium';
	return 'high';
}

function severityDifficultyScale(severity: LeakSeverity) {
	if (severity === 'high') return 1.35;
	if (severity === 'medium') return 1.15;
	return 1.0;
}

function severityRewardMultiplier(severity: LeakSeverity) {
	if (severity === 'high') return 1.35;
	if (severity === 'medium') return 1.18;
	return 1.0;
}

function severityLabel(severity: LeakSeverity) {
	if (severity === 'high') return 'Ridicata';
	if (severity === 'medium') return 'Medie';
	return 'Scazuta';
}

function topLeaderboard(limit = 5) {
	return Array.from(emergencyLeaderboard.values())
		.sort((a, b) => {
			if (b.completed !== a.completed) return b.completed - a.completed;
			return b.totalBonus - a.totalBonus;
		})
		.slice(0, limit);
}


function getWellById(id: number) {
	return cachedWells.find((well) => well.id === id) || null;
}

function getRepairersInZone(targetWellId: number) {
	const target = getWellById(targetWellId);
	if (!target) return 0;

	let count = 0;
	for (const repair of activeRepairs.values()) {
		const repairWell = getWellById(repair.wellId);
		if (!repairWell) continue;
		if (distance(target.position, repairWell.position) <= OILWELL_TEAM_ZONE_RADIUS) {
			count++;
		}
	}

	return count;
}

function currentEmergencyIsValid() {
	if (!activeEmergencyContract) return false;
	if (Date.now() > activeEmergencyContract.expiresAt) return false;

	const well = getWellById(activeEmergencyContract.wellId);
	if (!well || well.working) return false;

	return true;
}

function shouldUseEmergencyOnWell(wellId: number) {
	if (!activeEmergencyContract) return false;
	if (activeEmergencyContract.wellId !== wellId) return false;
	if (Date.now() > activeEmergencyContract.expiresAt) return false;
	return true;
}

function chooseEmergencyCandidate() {
	const broken = cachedWells.filter((well) => !well.working);
	if (broken.length === 0) return null;

	let best: OilWellRow | null = null;
	let bestDistance = -1;

	for (const well of broken) {
		const dist = distance(well.position, OILWELL_HEADQUARTERS);
		if (dist > bestDistance) {
			bestDistance = dist;
			best = well;
		}
	}

	return best;
}

function createEmergencyContractForWell(wellId: number) {
	activeEmergencyContract = {
		wellId,
		createdAt: Date.now(),
		expiresAt: Date.now() + OILWELL_EMERGENCY_DURATION_MS,
		bonusPct: Number(randomFloat(OILWELL_EMERGENCY_BONUS_MIN, OILWELL_EMERGENCY_BONUS_MAX).toFixed(2))
	};
}

function clearEmergencyContract() {
	activeEmergencyContract = null;
}

async function ensureEmergencyContract() {
	if (currentEmergencyIsValid()) return;
	clearEmergencyContract();

	const candidate = chooseEmergencyCandidate();
	if (!candidate) return;

	createEmergencyContractForWell(candidate.id);
}

async function setWellWorkingState(wellId: number, working: boolean, severity: LeakSeverity = randomSeverity()) {
	const dbWell = (await OilWell.findByPk(wellId)) as any;
	if (!dbWell) return false;

	dbWell.working = working;
	await dbWell.save();

	if (!working) {
		const previous = brokenWellsMeta.get(wellId);
		brokenWellsMeta.set(wellId, {
			severity,
			brokenAt: Date.now(),
			breaksCount: (previous?.breaksCount || 0) + 1
		});
	} else {
		brokenWellsMeta.delete(wellId);
		if (activeEmergencyContract?.wellId === wellId) {
			clearEmergencyContract();
		}
	}

	return true;
}

async function refreshCache() {
	const rows = (await OilWell.findAll({ raw: true })) as any[];
	cachedWells = rows.map((row) => ({
		id: Number(row.id),
		position: normalizePos(row.position || { x: 0, y: 0, z: 0 }),
		working: Boolean(row.working),
		createdAt: row.createdAt,
		updatedAt: row.updatedAt
	}));

	for (const well of cachedWells) {
		if (!well.working) {
			const existing = brokenWellsMeta.get(well.id);
			if (!existing) {
				const brokenAt = well.updatedAt ? new Date(well.updatedAt).getTime() : Date.now();
				brokenWellsMeta.set(well.id, {
					severity: randomSeverity(),
					brokenAt: Number.isFinite(brokenAt) ? brokenAt : Date.now(),
					breaksCount: 1
				});
			}
		} else {
			brokenWellsMeta.delete(well.id);
		}
	}
}

function getPublicPayload() {
	const now = Date.now();
	const emergency = activeEmergencyContract && now <= activeEmergencyContract.expiresAt
		? {
			wellId: activeEmergencyContract.wellId,
			expiresAt: activeEmergencyContract.expiresAt,
			bonusPct: activeEmergencyContract.bonusPct
		}
		: null;

	return JSON.stringify({
		constants: {
			blipSprite: OILWELL_BLIP_SPRITE,
			blipScale: OILWELL_BLIP_SCALE,
			colorWorking: OILWELL_COLOR_WORKING,
			colorBroken: OILWELL_COLOR_BROKEN,
			chainIgnoreMs: OILWELL_CHAIN_IGNORE_MS,
			emergencyDurationMs: OILWELL_EMERGENCY_DURATION_MS
		},
		wells: cachedWells.map((well) => ({
			id: well.id,
			position: well.position,
			working: well.working,
			severity: well.working ? null : (brokenWellsMeta.get(well.id)?.severity || 'medium'),
			brokenAt: well.working ? null : (brokenWellsMeta.get(well.id)?.brokenAt || Date.now())
		})),
		emergency,
		leaderboard: topLeaderboard(5)
	});
}

async function syncToPlayer(player: PlayerMp) {
	try {
		await refreshCache();
		player.call('oilwell:syncPublicData', [getPublicPayload()]);
	} catch (error) {
		console.error('[OilWells] Failed to sync player:', error);
	}
}

async function broadcastPublicData() {
	await refreshCache();
	await ensureEmergencyContract();
	const payload = getPublicPayload();
	mp.players.call('oilwell:syncPublicData', [payload]);
}

async function createOilWellAtPlayer(player: PlayerMp) {
	const pos = normalizePos(player.position as Vector3);
	const well = (await OilWell.create({
		position: pos,
		working: true
	})) as any;

	await broadcastPublicData();
	return well;
}

async function breakRandomWells() {
	try {
		await refreshCache();
		const candidates = cachedWells.filter((well) => well.working);
		if (candidates.length > 0) {
			const targetCount = Math.min(candidates.length, randomInt(1, 3));
			const pool = [...candidates];
			const selected: OilWellRow[] = [];

			for (let i = 0; i < targetCount; i++) {
				const idx = randomInt(0, pool.length - 1);
				selected.push(pool[idx]);
				pool.splice(idx, 1);
			}

			for (const well of selected) {
				await setWellWorkingState(well.id, false, randomSeverity());
			}
		}

		const brokenNow = cachedWells.filter((well) => !well.working);
		for (const broken of brokenNow) {
			const meta = brokenWellsMeta.get(broken.id);
			if (!meta) continue;

			const ignoredFor = Date.now() - meta.brokenAt;
			if (ignoredFor < OILWELL_CHAIN_IGNORE_MS) continue;

			let chainChance = OILWELL_CHAIN_BASE_CHANCE;
			if (meta.severity === 'medium') chainChance += 0.1;
			if (meta.severity === 'high') chainChance += 0.2;

			if (Math.random() > chainChance) continue;

			const nearbyCandidates = cachedWells
				.filter((candidate) => candidate.working && candidate.id !== broken.id)
				.map((candidate) => ({
					well: candidate,
					distance: distance(candidate.position, broken.position)
				}))
				.filter((entry) => entry.distance <= OILWELL_CHAIN_RADIUS)
				.sort((a, b) => a.distance - b.distance);

			if (nearbyCandidates.length === 0) continue;

			const chainTarget = nearbyCandidates[0].well;
			await setWellWorkingState(chainTarget.id, false, randomSeverity());
		}

		await broadcastPublicData();
	} catch (error) {
		console.error('[OilWells] Failed to run random breakdown:', error);
	}
}

async function isAdminLevel6(player: PlayerMp) {
	const data = await Core.GetPlayerData(player);
	return Number(data?.admin || 0) >= 6;
}

function isOilWellJobActive(player: PlayerMp) {
	return Boolean(player.getVariable('oilwell:jobActive'));
}

mp.events.addProc('oilwell:getPublicData', async () => {
	await refreshCache();
	return getPublicPayload();
});

mp.events.add('playerReady', (player: PlayerMp) => {
	syncToPlayer(player);
});

mp.events.addProc('oilwell:beginRepair', async (player: PlayerMp, wellIdInput: number) => {
	const wellId = Number(wellIdInput);
	if (!Number.isFinite(wellId) || wellId <= 0) {
		return JSON.stringify({ ok: false, error: 'Oil well invalid.' });
	}

	if (!isOilWellJobActive(player)) {
		return JSON.stringify({ ok: false, error: 'Nu ai job-ul Lacatus mecanic activ.' });
	}

	if (activeRepairs.has(player.id)) {
		return JSON.stringify({ ok: false, error: 'Deja repari un oil well.' });
	}

	await refreshCache();
	const well = cachedWells.find((entry) => entry.id === wellId);
	if (!well) {
		return JSON.stringify({ ok: false, error: 'Oil well inexistent.' });
	}

	if (well.working) {
		return JSON.stringify({ ok: false, error: 'Acest oil well nu necesita reparatie.' });
	}

	const dist = distance(player.position as Vector3, well.position);
	if (dist > OILWELL_REPAIR_DISTANCE) {
		return JSON.stringify({ ok: false, error: 'Esti prea departe de oil well.' });
	}

	const severity = brokenWellsMeta.get(well.id)?.severity || 'medium';
	const nearbyRepairers = getRepairersInZone(well.id);
	const hasTeamBonus = nearbyRepairers >= 1;
	const teamBonusPct = hasTeamBonus ? Number(randomFloat(OILWELL_TEAM_BONUS_MIN, OILWELL_TEAM_BONUS_MAX).toFixed(2)) : 0;
	const windowTimeScale = hasTeamBonus ? OILWELL_TEAM_WINDOW_SCALE : 1;
	const difficultyScale = severityDifficultyScale(severity);

	activeRepairs.set(player.id, {
		wellId,
		teamBonusPct,
		windowTimeScale,
		difficultyScale,
		severity,
		startedAt: Date.now()
	});
	player.setVariable('oilwell:repairing', true);

	mp.events.call(
		'server:playSyncedAnimation',
		player,
		player.id,
		'mini@repair',
		'fixing_a_player',
		8.0,
		-8.0,
		-1,
		1,
		0.0,
		false,
		false,
		false
	);

	return JSON.stringify({
		ok: true,
		wellId,
		severity,
		severityLabel: severityLabel(severity),
		difficultyScale,
		windowTimeScale,
		teamBonusPct,
		emergency: shouldUseEmergencyOnWell(wellId),
		emergencyBonusPct: shouldUseEmergencyOnWell(wellId) && activeEmergencyContract ? activeEmergencyContract.bonusPct : 0
	});
});

mp.events.addProc('oilwell:completeRepair', async (player: PlayerMp, wellIdInput: number, successInput: boolean) => {
	const activeRepair = activeRepairs.get(player.id);
	const wellId = Number(wellIdInput);
	const success = Boolean(successInput);

	if (!activeRepair) {
		return JSON.stringify({ ok: false, error: 'Nu exista o reparatie activa.' });
	}

	if (!Number.isFinite(wellId) || activeRepair.wellId !== wellId) {
		return JSON.stringify({ ok: false, error: 'Oil well invalid pentru reparatia activa.' });
	}

	activeRepairs.delete(player.id);
	player.setVariable('oilwell:repairing', false);
	mp.events.call('server:stopSyncedAnimation', player, player.id);

	if (!success) {
		return JSON.stringify({ ok: false, error: 'Reparatia a esuat.', cancelled: true });
	}

	const dbWell = (await OilWell.findByPk(wellId)) as any;
	if (!dbWell) {
		return JSON.stringify({ ok: false, error: 'Oil well inexistent.' });
	}

	if (dbWell.working) {
		return JSON.stringify({ ok: false, error: 'Oil well deja reparat.' });
	}

	await setWellWorkingState(wellId, true);

	const baseReward = randomInt(OILWELL_REWARD_MIN, OILWELL_REWARD_MAX);
	const severityMultiplier = severityRewardMultiplier(activeRepair.severity);
	const severityReward = Math.round(baseReward * severityMultiplier);
	const teamBonusAmount = Math.round(severityReward * activeRepair.teamBonusPct);

	let emergencyBonusPct = 0;
	if (shouldUseEmergencyOnWell(wellId) && activeEmergencyContract) {
		emergencyBonusPct = activeEmergencyContract.bonusPct;
	}

	const emergencyBonusAmount = Math.round(severityReward * emergencyBonusPct);
	const uncappedReward = severityReward + teamBonusAmount + emergencyBonusAmount;

	// No cap per hour
	const reward = uncappedReward;
	const capReached = false;

	const data = await Core.GetPlayerData(player);
	if (data && reward > 0) {
		if (!data.money) data.money = { cash: 0, bank: 0 };
		data.money.cash = Number(data.money.cash || 0) + reward;
		await Core.SavePlayer(player, data);
	}

	if (shouldUseEmergencyOnWell(wellId) && activeEmergencyContract) {
		const existing = emergencyLeaderboard.get(Number(player.rgscId));
		if (existing) {
			existing.completed += 1;
		} else {
			emergencyLeaderboard.set(Number(player.rgscId), {
				rgscId: Number(player.rgscId),
				name: player.name,
				completed: 1,
				totalBonus: 0
			});
		}

		if (activeEmergencyContract?.wellId === wellId) {
			clearEmergencyContract();
		}
	}

	await broadcastPublicData();

	return JSON.stringify({
		ok: true,
		reward,
		wellId,
		capReached,
		hourlyCap: null,
		hourlyEarned: 0,
		hourlyRemaining: 0,
		breakdown: {
			baseReward,
			severity: activeRepair.severity,
			severityMultiplier,
			teamBonusPct: activeRepair.teamBonusPct,
			teamBonusAmount,
			emergencyBonusPct,
			emergencyBonusAmount,
			uncappedReward
		}
	});
});

mp.events.add('playerQuit', (player: PlayerMp) => {
	activeRepairs.delete(player.id);
	player.setVariable('oilwell:repairing', false);
});

Chat.RegisterCommand(
	'createow',
	async (player: PlayerMp) => {
		if (!(await isAdminLevel6(player))) {
			Chat.SendMessageToPlayer(player, 'Nu ai acces la /createow.', 'error');
			return;
		}

		const well = await createOilWellAtPlayer(player);
		Chat.SendMessageToPlayer(player, `Oil well creat cu ID ${well.id}.`, 'success');
	},
	6
);

setInterval(() => {
	breakRandomWells();
}, OILWELL_BREAK_INTERVAL_MS);

setInterval(() => {
	broadcastPublicData().catch((error) => {
		console.error('[OilWells] Emergency tick sync failed:', error);
	});
}, OILWELL_EMERGENCY_TICK_MS);

refreshCache()
	.then(() => {
		console.log('[OilWells] Loaded successfully.');
	})
	.catch((error) => {
		console.error('[OilWells] Failed to load:', error);
	});
