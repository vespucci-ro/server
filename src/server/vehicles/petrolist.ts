import { Core } from '@/core';
import { Job } from '@/jobs';
import { OilWell } from '@/database/models/OilWells';
import { gasStations } from '../../shared/gas_stations_coords';


type PetrolistStage = 'to_oilwell' | 'loading' | 'to_refinery' | 'refining' | 'to_station' | 'unloading';

type LockedRig = {
	towVehicleId: number;
	trailerId: number;
	trailerOwnedVehicleId: number;
	trailerPlate: string;
};

type PetrolistSession = {
	stage: PetrolistStage;
	liters: number;
	tankerCapacityLiters: number;
	oilwellTargets: { x: number; y: number; z: number }[];
	selectedOilWellPos: { x: number; y: number; z: number };
	assignedStationId: number | null;
	assignedStationName: string | null;
	assignedStationPos: { x: number; y: number; z: number } | null;
	stageStartedAt: number;
	loadDurationMs: number;
	refineDurationMs: number;
	unloadDurationMs: number;
	stageNonce: number;
	lockedRig: LockedRig | null;
};

type HourlyCapState = {
	windowStart: number;
	earned: number;
};

const PETROLIST_JOB_ACTIVE_VAR = 'petrolist:jobActive';
const PETROLIST_OILWELL_POS = { x: 285.693, y: -3029.078, z: 6.142 };
const PETROLIST_REFINERY_POS = { x: 2774.626220703125, y: 1709.422119140625, z: 24.617984771728516 };
const PETROLIST_REFINERY_HOSE_POS = { x: 2773.897705078125, y: 1714.40771484375, z: 24.580556869506836 };

const PETROLIST_INTERACT_DISTANCE = 40.0;
const PETROLIST_TRAILER_TARGET_DISTANCE = 20.0;
const PETROLIST_MAX_WORK_SPEED_KMH = 12;

const PETROLIST_LOAD_MIN_MS = 30000;
const PETROLIST_LOAD_MAX_MS = 40000;
const PETROLIST_REFINE_MIN_MS = 45000;
const PETROLIST_REFINE_MAX_MS = 70000;
const PETROLIST_UNLOAD_MIN_MS = 50000;
const PETROLIST_UNLOAD_MAX_MS = 80000;

const PETROLIST_TRAILER_CAPACITY_LITERS = 500;
const PETROLIST_PAY_PER_LITER = 14;
const PETROLIST_DISTANCE_BONUS_MAX = 2200;
const PETROLIST_HOURLY_CAP = 50000;
const PETROLIST_HOURLY_WINDOW_MS = 60 * 60 * 1000;
const PETROLIST_STAGE_STALE_GRACE_MS = 30000;

const sessions = new Map<number, PetrolistSession>();
const hourlyCapByPlayer = new Map<number, HourlyCapState>();

function randomInt(min: number, max: number) {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function distance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function isPetrolistJobActive(player: PlayerMp) {
	return Boolean(player.getVariable(PETROLIST_JOB_ACTIVE_VAR));
}

function getPlayerPos(player: PlayerMp) {
	return {
		x: Number(player.position.x || 0),
		y: Number(player.position.y || 0),
		z: Number(player.position.z || 0)
	};
}



function makeFreshSession(): PetrolistSession {
	return {
		stage: 'to_oilwell',
		liters: 0,
		tankerCapacityLiters: PETROLIST_TRAILER_CAPACITY_LITERS,
		oilwellTargets: [PETROLIST_OILWELL_POS],
		selectedOilWellPos: { ...PETROLIST_OILWELL_POS },
		assignedStationId: null,
		assignedStationName: null,
		assignedStationPos: null,
		stageStartedAt: Date.now(),
		loadDurationMs: randomInt(PETROLIST_LOAD_MIN_MS, PETROLIST_LOAD_MAX_MS),
		refineDurationMs: randomInt(PETROLIST_REFINE_MIN_MS, PETROLIST_REFINE_MAX_MS),
		unloadDurationMs: randomInt(PETROLIST_UNLOAD_MIN_MS, PETROLIST_UNLOAD_MAX_MS),
		stageNonce: randomInt(100000, 999999999),
		lockedRig: null
	};
}

function getOrCreateSession(player: PlayerMp) {
	const existing = sessions.get(player.id);
	if (existing) {
		recoverStaleStage(existing);
		return existing;
	}

	const created = makeFreshSession();
	sessions.set(player.id, created);
	return created;
}

function getSessionPayload(session: PetrolistSession) {
	return {
		stage: session.stage,
		liters: session.liters,
		tankerCapacityLiters: session.tankerCapacityLiters,
		loadDurationMs: session.loadDurationMs,
		refineDurationMs: session.refineDurationMs,
		unloadDurationMs: session.unloadDurationMs,
		oilwellPos: session.selectedOilWellPos,
		oilwellHosePos: session.selectedOilWellPos,
		oilwellTargets: session.oilwellTargets,
		refineryPos: PETROLIST_REFINERY_POS,
		refineryHosePos: PETROLIST_REFINERY_HOSE_POS,
		station: session.assignedStationPos
			? {
				id: session.assignedStationId,
				name: session.assignedStationName,
				position: session.assignedStationPos
			}
			: null
	};
}

function chooseStationForDelivery() {
	if (!gasStations || !gasStations.length) return null;
	const index = randomInt(0, gasStations.length - 1);
	const station = gasStations[index];
	if (!station || !station.coordinates) return null;

	return {
		id: index + 1,
		name: `Benzinaria #${index + 1}`,
		position: {
			x: Number(station.coordinates.X || 0),
			y: Number(station.coordinates.Y || 0),
			z: Number(station.coordinates.Z || 0)
		}
	};
}

function ensureLocationGate(player: PlayerMp, target: { x: number; y: number; z: number }, distanceAllowed = PETROLIST_INTERACT_DISTANCE) {
	const playerPos = getPlayerPos(player);
	return distance(playerPos, target) <= distanceAllowed;
}

function makeError(error: string) {
	return JSON.stringify({ ok: false, error });
}

function makeOk(data: Record<string, any>) {
	return JSON.stringify({ ok: true, ...data });
}

function advanceToOilwell(session: PetrolistSession) {
	session.stage = 'to_oilwell';
	session.liters = 0;
	session.tankerCapacityLiters = PETROLIST_TRAILER_CAPACITY_LITERS;
	session.selectedOilWellPos = session.oilwellTargets[0] || { ...PETROLIST_OILWELL_POS };
	session.assignedStationId = null;
	session.assignedStationName = null;
	session.assignedStationPos = null;
	session.stageStartedAt = Date.now();
	session.loadDurationMs = randomInt(PETROLIST_LOAD_MIN_MS, PETROLIST_LOAD_MAX_MS);
	session.refineDurationMs = randomInt(PETROLIST_REFINE_MIN_MS, PETROLIST_REFINE_MAX_MS);
	session.unloadDurationMs = randomInt(PETROLIST_UNLOAD_MIN_MS, PETROLIST_UNLOAD_MAX_MS);
	session.stageNonce = randomInt(100000, 999999999);
	session.lockedRig = null;
}

async function refreshSessionOilWellTargets(session: PetrolistSession) {
	try {
		const rows = (await OilWell.findAll({ where: { working: true }, raw: true })) as any[];
		const targets = rows
			.map((row) => ({
				x: Number(row?.position?.x || 0),
				y: Number(row?.position?.y || 0),
				z: Number(row?.position?.z || 0)
			}))
			.filter((pos) => Number.isFinite(pos.x) && Number.isFinite(pos.y) && Number.isFinite(pos.z));

		session.oilwellTargets = targets;

		if (targets.length > 0 && (!session.selectedOilWellPos || !Number.isFinite(session.selectedOilWellPos.x))) {
			session.selectedOilWellPos = targets[0];
		}
	} catch {
		session.oilwellTargets = [];
	}
}

async function getWorkingOilWellCount(): Promise<number> {
	try {
		const rows = (await OilWell.findAll({ where: { working: true }, raw: true })) as any[];
		return rows.length;
	} catch {
		return 0;
	}
}

function findNearestOilWellTarget(session: PetrolistSession, from: { x: number; y: number; z: number }) {
	const targets = session.oilwellTargets.length > 0 ? session.oilwellTargets : [{ ...PETROLIST_OILWELL_POS }];
	let nearest = targets[0];
	let best = Number.MAX_SAFE_INTEGER;

	for (const target of targets) {
		const dist = distance(from, target);
		if (dist < best) {
			best = dist;
			nearest = target;
		}
	}

	return { target: nearest, distance: best };
}

function getElapsedFromStageStart(session: PetrolistSession) {
	return Date.now() - session.stageStartedAt;
}

function getTravelBonus(stationPos: { x: number; y: number; z: number } | null) {
	if (!stationPos) return 0;
	const travelDistance = distance(PETROLIST_REFINERY_POS, stationPos);
	const normalized = Math.min(1, Math.max(0, travelDistance / 7000));
	return Math.round(normalized * PETROLIST_DISTANCE_BONUS_MAX);
}

export { getWorkingOilWellCount };
function resolvePlayerTanker(player: PlayerMp) {
	let foundTanker: VehicleMp | null = null;

	// Căutăm printre vehicule mtanker2-ul care aparține acestui jucător
	mp.vehicles.forEach((v) => {
		if (v && mp.vehicles.exists(v) && v.model === mp.joaat('mtanker2')) {
			const owner = Number(v.getVariable('ownerRgscId'));
			if (owner === Number(player.rgscId)) {
				foundTanker = v;
			}
		}
	});

	if (!foundTanker) return null;

	const tanker = foundTanker as VehicleMp;
	const lockedOrig: LockedRig = {
		towVehicleId: Number(tanker.id),
		trailerId: Number(tanker.id),
		trailerOwnedVehicleId: Number(tanker.getVariable('ownedVehicleId')),
		trailerPlate: String(tanker.numberPlate || '').replace(/\s/g, '').toUpperCase()
	};

	return {
		towVehicle: tanker,
		trailer: tanker,
		locked: lockedOrig
	};
}
function hasRequiredJobs(player: PlayerMp) {
	if (!isPetrolistJobActive(player)) {
		return { ok: false, error: 'Nu ai job-ul Petrolist activ.' };
	}

	return { ok: true };
}

function validateRigLocked(player: PlayerMp, session: PetrolistSession) {
	const tankerInfo = resolvePlayerTanker(player);
	if (!tankerInfo) {
		return { ok: false, error: 'Ai nevoie de o cisterna personala (mtanker2) scoasa din garaj.' };
	}

	if (!session.lockedRig) {
		session.lockedRig = tankerInfo.locked;
		// Păstrăm și 'rig' în return pentru compatibilitate înapoi cu restul codului tău
		return { ok: true, rig: tankerInfo, tanker: tankerInfo.trailer };
	}

	const currentPlate = String(tankerInfo.trailer.numberPlate || '').replace(/\s/g, '').toUpperCase();
	const sameVehicle = session.lockedRig.trailerId === Number(tankerInfo.trailer.id);
	const sameOwnedId = session.lockedRig.trailerOwnedVehicleId === Number(tankerInfo.locked.trailerOwnedVehicleId);
	const samePlate = session.lockedRig.trailerPlate === currentPlate;

	// Verificăm dacă e fix aceeași cisternă cu care a început
	if (!sameVehicle || !sameOwnedId || !samePlate) {
		return { ok: false, error: 'Cisterna invalida. Nu poti schimba cisterna in timpul cursei.' };
	}

	return { ok: true, rig: tankerInfo, tanker: tankerInfo.trailer };
}

function validateRigNearTarget(rig: { trailer: VehicleMp }, target: { x: number; y: number; z: number }) {
	return distance({ x: rig.trailer.position.x, y: rig.trailer.position.y, z: rig.trailer.position.z }, target) <= PETROLIST_TRAILER_TARGET_DISTANCE;
}

function validateRigSpeed(rig: { towVehicle: VehicleMp }) {
	const vel = rig.towVehicle.velocity;
	const speedKmh = Math.sqrt((vel.x || 0) * (vel.x || 0) + (vel.y || 0) * (vel.y || 0) + (vel.z || 0) * (vel.z || 0)) * 3.6;
	return speedKmh <= PETROLIST_MAX_WORK_SPEED_KMH;
}

function validateStageDuration(session: PetrolistSession, expectedDurationMs: number) {
	const elapsed = getElapsedFromStageStart(session);
	const minAllowed = Math.floor(expectedDurationMs * 0.9);
	const maxAllowed = Math.floor(expectedDurationMs * 4.0);
	if (elapsed < minAllowed) return { ok: false, error: 'Etapa nu a fost finalizata corect (prea rapid).' };
	if (elapsed > maxAllowed) return { ok: false, error: 'Etapa a expirat. Reincepe livrarea.' };
	return { ok: true };
}

function recoverStaleStage(session: PetrolistSession) {
	const now = Date.now();

	if (session.stage === 'loading') {
		const maxAllowed = Math.floor(session.loadDurationMs * 4.0) + PETROLIST_STAGE_STALE_GRACE_MS;
		if (now - session.stageStartedAt > maxAllowed) {
			advanceToOilwell(session);
		}
		return;
	}

	if (session.stage === 'refining') {
		const maxAllowed = Math.floor(session.refineDurationMs * 4.0) + PETROLIST_STAGE_STALE_GRACE_MS;
		if (now - session.stageStartedAt > maxAllowed) {
			session.stage = 'to_refinery';
			session.stageStartedAt = now;
			session.stageNonce = randomInt(100000, 999999999);
		}
	}
}

function getPlayerHourlyCapState(player: PlayerMp) {
	const playerId = Number(player.id);
	const now = Date.now();
	const existing = hourlyCapByPlayer.get(playerId);

	if (!existing || now - existing.windowStart >= PETROLIST_HOURLY_WINDOW_MS) {
		const fresh = { windowStart: now, earned: 0 };
		hourlyCapByPlayer.set(playerId, fresh);
		return fresh;
	}

	return existing;
}

mp.events.add('petrolist:sessionReset', (player: PlayerMp) => {
	if (!player || !mp.players.exists(player)) return;
	if (!isPetrolistJobActive(player)) {
		sessions.delete(player.id);
		return;
	}

	const session = getOrCreateSession(player);
	advanceToOilwell(session);
	player.call('petrolist:sync', [makeOk({ session: getSessionPayload(session) })]);
});

mp.events.addProc('petrolist:getState', async (player: PlayerMp) => {
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	await refreshSessionOilWellTargets(session);
	const nearest = findNearestOilWellTarget(session, getPlayerPos(player));
	session.selectedOilWellPos = nearest.target;
	return makeOk({ session: getSessionPayload(session) });
});

mp.events.addProc('petrolist:beginLoad', async (player: PlayerMp) => {
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'to_oilwell') return makeError('Nu esti in etapa de incarcare.');
	await refreshSessionOilWellTargets(session);

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) return makeError(rigCheck.error || 'Rig invalid.');
	const nearest = findNearestOilWellTarget(session, getPlayerPos(player));
	session.selectedOilWellPos = nearest.target;

	if (nearest.distance > PETROLIST_INTERACT_DISTANCE) {
		return makeError('Nu esti suficient de aproape de un Oil Well pentru incarcare.');
	}

	if (!validateRigNearTarget(rigCheck.rig, session.selectedOilWellPos)) {
		return makeError('Trailerul trebuie sa fie aproape de punctul de incarcare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		return makeError('Opreste complet vehiculul pentru incarcare.');
	}

	session.stage = 'loading';
	session.stageStartedAt = Date.now();
	session.stageNonce = randomInt(100000, 999999999);

	return makeOk({
		stage: session.stage,
		nonce: session.stageNonce,
		durationMs: session.loadDurationMs,
		session: getSessionPayload(session)
	});
});

mp.events.addProc('petrolist:finishLoad', async (player: PlayerMp, successInput: boolean, nonceInput?: number) => {
	const success = Boolean(successInput);
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'loading') return makeError('Nu ai o incarcare activa.');
	if (Number(nonceInput || 0) !== Number(session.stageNonce || -1)) return makeError('Validare sesiune esuata.');

	if (!success) {
		advanceToOilwell(session);
		return makeOk({ cancelled: true, session: getSessionPayload(session) });
	}

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) {
		advanceToOilwell(session);
		return makeError(rigCheck.error || 'Rig invalid.');
	}

	if (!ensureLocationGate(player, session.selectedOilWellPos, PETROLIST_INTERACT_DISTANCE + 2)) {
		advanceToOilwell(session);
		return makeError('Trebuie sa ramai in zona de incarcare pana la final.');
	}

	if (!validateRigNearTarget(rigCheck.rig, session.selectedOilWellPos)) {
		advanceToOilwell(session);
		return makeError('Trailerul a iesit din zona de incarcare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		advanceToOilwell(session);
		return makeError('Vehiculul s-a miscat in timpul incarcarii.');
	}

	const durationCheck = validateStageDuration(session, session.loadDurationMs);
	if (!durationCheck.ok) {
		advanceToOilwell(session);
		return makeError(durationCheck.error || 'Incarcare invalida.');
	}

	session.liters = Math.max(0, Number(session.tankerCapacityLiters || PETROLIST_TRAILER_CAPACITY_LITERS));
	session.stage = 'to_refinery';
	session.stageStartedAt = Date.now();
	session.stageNonce = randomInt(100000, 999999999);

	return makeOk({ session: getSessionPayload(session) });
});

mp.events.addProc('petrolist:beginRefine', async (player: PlayerMp) => {
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'to_refinery') return makeError('Nu esti in etapa de rafinare.');

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) return makeError(rigCheck.error || 'Rig invalid.');

	if (!ensureLocationGate(player, PETROLIST_REFINERY_POS, PETROLIST_INTERACT_DISTANCE + 2)) {
		return makeError('Mergi la rafinarie pentru procesare.');
	}

	if (!validateRigNearTarget(rigCheck.rig, PETROLIST_REFINERY_POS)) {
		return makeError('Trailerul trebuie sa fie aproape de punctul de rafinare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		return makeError('Opreste complet vehiculul pentru rafinare.');
	}

	session.stage = 'refining';
	session.stageStartedAt = Date.now();
	session.stageNonce = randomInt(100000, 999999999);

	return makeOk({
		stage: session.stage,
		nonce: session.stageNonce,
		durationMs: session.refineDurationMs,
		session: getSessionPayload(session)
	});
});

mp.events.addProc('petrolist:finishRefine', async (player: PlayerMp, successInput: boolean, nonceInput?: number) => {
	const success = Boolean(successInput);
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'refining') return makeError('Nu ai o rafinare activa.');
	if (Number(nonceInput || 0) !== Number(session.stageNonce || -1)) return makeError('Validare sesiune esuata.');

	if (!success) {
		session.stage = 'to_refinery';
		session.stageStartedAt = Date.now();
		session.stageNonce = randomInt(100000, 999999999);
		return makeOk({ cancelled: true, session: getSessionPayload(session) });
	}

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) {
		advanceToOilwell(session);
		return makeError(rigCheck.error || 'Rig invalid.');
	}

	if (!ensureLocationGate(player, PETROLIST_REFINERY_POS, PETROLIST_INTERACT_DISTANCE + 3)) {
		advanceToOilwell(session);
		return makeError('Trebuie sa ramai in zona de rafinare pana la final.');
	}

	if (!validateRigNearTarget(rigCheck.rig, PETROLIST_REFINERY_POS)) {
		advanceToOilwell(session);
		return makeError('Trailerul a iesit din zona de rafinare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		advanceToOilwell(session);
		return makeError('Vehiculul s-a miscat in timpul rafinarii.');
	}

	const durationCheck = validateStageDuration(session, session.refineDurationMs);
	if (!durationCheck.ok) {
		advanceToOilwell(session);
		return makeError(durationCheck.error || 'Rafinare invalida.');
	}

	const station = chooseStationForDelivery();
	if (!station) {
		advanceToOilwell(session);
		return makeError('Nu exista benzinarii active pentru livrare.');
	}

	session.assignedStationId = Number(station.id);
	session.assignedStationName = String(station.name || 'Gas Station');
	session.assignedStationPos = {
		x: Number(station.position.x || 0),
		y: Number(station.position.y || 0),
		z: Number(station.position.z || 0)
	};
	session.stage = 'to_station';
	session.stageStartedAt = Date.now();
	session.stageNonce = randomInt(100000, 999999999);

	return makeOk({ session: getSessionPayload(session) });
});

mp.events.addProc('petrolist:beginUnload', async (player: PlayerMp) => {
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'to_station' || !session.assignedStationPos || !session.assignedStationId) {
		return makeError('Nu esti in etapa de livrare.');
	}

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) return makeError(rigCheck.error || 'Rig invalid.');

	if (!ensureLocationGate(player, session.assignedStationPos, PETROLIST_INTERACT_DISTANCE + 2)) {
		return makeError('Apropie-te de benzinaria asignata pentru descarcare.');
	}

	if (!validateRigNearTarget(rigCheck.rig, session.assignedStationPos)) {
		return makeError('Trailerul trebuie sa fie aproape de punctul de descarcare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		return makeError('Opreste complet vehiculul pentru descarcare.');
	}

	session.stage = 'unloading';
	session.stageStartedAt = Date.now();
	session.stageNonce = randomInt(100000, 999999999);

	return makeOk({
		stage: session.stage,
		nonce: session.stageNonce,
		durationMs: session.unloadDurationMs,
		session: getSessionPayload(session)
	});
});

mp.events.addProc('petrolist:finishUnload', async (player: PlayerMp, successInput: boolean, nonceInput?: number) => {
	const success = Boolean(successInput);
	const jobsCheck = hasRequiredJobs(player);
	if (!jobsCheck.ok) return makeError(jobsCheck.error || 'Job invalid.');

	const session = getOrCreateSession(player);
	if (session.stage !== 'unloading') return makeError('Nu ai o descarcare activa.');
	if (Number(nonceInput || 0) !== Number(session.stageNonce || -1)) return makeError('Validare sesiune esuata.');

	if (!success) {
		session.stage = 'to_station';
		session.stageStartedAt = Date.now();
		session.stageNonce = randomInt(100000, 999999999);
		return makeOk({ cancelled: true, session: getSessionPayload(session) });
	}

	if (!session.assignedStationId || !session.assignedStationPos) {
		advanceToOilwell(session);
		return makeError('Date de livrare invalide.');
	}

	const rigCheck = validateRigLocked(player, session);
	if (!rigCheck.ok || !rigCheck.rig) {
		advanceToOilwell(session);
		return makeError(rigCheck.error || 'Rig invalid.');
	}

	if (!ensureLocationGate(player, session.assignedStationPos, PETROLIST_INTERACT_DISTANCE + 3)) {
		advanceToOilwell(session);
		return makeError('Trebuie sa ramai in zona de descarcare pana la final.');
	}

	if (!validateRigNearTarget(rigCheck.rig, session.assignedStationPos)) {
		advanceToOilwell(session);
		return makeError('Trailerul a iesit din zona de descarcare.');
	}

	if (!validateRigSpeed(rigCheck.rig)) {
		advanceToOilwell(session);
		return makeError('Vehiculul s-a miscat in timpul descarcarii.');
	}

	const durationCheck = validateStageDuration(session, session.unloadDurationMs);
	if (!durationCheck.ok) {
		advanceToOilwell(session);
		return makeError(durationCheck.error || 'Descarcare invalida.');
	}

	const liters = Math.max(0, Number(session.liters || 0));
	if (liters <= 0) {
		advanceToOilwell(session);
		return makeError('Nu exista combustibil incarcat pentru livrare.');
	}

	const acceptedLiters = Math.round(liters);
	const travelBonus = getTravelBonus(session.assignedStationPos);
	const basePay = Math.round(acceptedLiters * PETROLIST_PAY_PER_LITER);
	const grossPay = 50000;

	const capState = getPlayerHourlyCapState(player);
	const remainingCap = Math.max(0, 9999999 - capState.earned);
	const finalPay = 50000;
	capState.earned += finalPay;

	if (finalPay > 0) {
		const rewarded = await Job.RewardPlayer(player, finalPay);
		if (!rewarded) {
			advanceToOilwell(session);
			return makeError('Nu s-a putut procesa plata. Incearca din nou.');
		}
	}

	const stationName = session.assignedStationName || 'Gas Station';
	advanceToOilwell(session);

	const playerData = await Core.GetPlayerData(player);
	player.call('client:banking:update', [
		Number(playerData?.money?.bank || 0),
		Number(playerData?.money?.cash || 0)
	]);

	return makeOk({
		reward: finalPay,
		requestedReward: grossPay,
		liters: acceptedLiters,
		stationName,
		travelBonus,
		capReached: grossPay > finalPay,
		hourlyCap: PETROLIST_HOURLY_CAP,
		hourlyEarned: capState.earned,
		session: getSessionPayload(session)
	});
});

mp.events.add('playerQuit', (player: PlayerMp) => {
	sessions.delete(player.id);
	hourlyCapByPlayer.delete(Number(player.id));
});
