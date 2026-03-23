// ==========================================
// CLIENT-SIDE
// ==========================================
import { Key } from '@/miscs/enums';
import { ProgressBar } from '@/miscs/progressbar';
import { getFuelStationTargets } from '@/vehicles/fuel';

type PetrolistStage = 'to_oilwell' | 'loading' | 'to_refinery' | 'refining' | 'to_station' | 'unloading';

type PetrolistSession = {
	stage: PetrolistStage;
	liters: number;
	tankerCapacityLiters: number;
	oilwellTargets?: { x: number; y: number; z: number }[];
	loadDurationMs: number;
	refineDurationMs: number;
	unloadDurationMs: number;
	oilwellPos: { x: number; y: number; z: number };
	oilwellHosePos?: { x: number; y: number; z: number };
	refineryPos: { x: number; y: number; z: number };
	refineryHosePos?: { x: number; y: number; z: number };
	station: {
		id: number;
		name: string;
		position: { x: number; y: number; z: number };
	} | null;
};

type PetrolistStateResponse = {
	ok: boolean;
	error?: string;
	reset?: boolean;
	cancelled?: boolean;
	nonce?: number;
	durationMs?: number;
	reward?: number;
	liters?: number;
	stationName?: string;
	travelBonus?: number;
	capReached?: boolean;
	hourlyCap?: number;
	session?: PetrolistSession;
};

const TEXT_DISTANCE = 14.0;
const INTERACT_DISTANCE = 3.2;

let petrolistActive = false;
let session: PetrolistSession | any = null;
let currentObjectiveBlip: BlipMp | null = null;
let actionInProgress = false;
let stageNonce: number | null = null;

let petrolistNozzle: ObjectMp | null = null;
let petrolistHoseAnchor: ObjectMp | null = null;
let petrolistRopeId: any = null;
let petrolistAttachedVehicle: VehicleMp | null = null;
let cachedTanker: VehicleMp | null = null;
let lastTankerScanAt = 0;
let lastErrorMessage = '';
let lastErrorAt = 0;

let petrolistNozzleOnPed = false;
let petrolistPendingStage: 'loading' | 'refining' | null = null;
let petrolistPendingLoadDuration = 0;
let petrolistPendingRefineDuration = 0;

let liveProgressStartAt: number | null = null;
let liveProgressDurationMs: number | null = null;
let liveProgressCapacity: number = 500;
let liveProgressMode: 'fill' | 'empty' | 'refine' | null = null;
let liveProgressStartLiters: number = 0;
let hKeyWasDown = false;

function setPetrolistVehiclesFrozen(freeze: boolean) {
	if (cachedTanker && mp.vehicles.exists(cachedTanker)) {
		try { (cachedTanker as any).freezePosition(freeze); } catch { }

		const tankerPos = cachedTanker.position;
		mp.vehicles.forEachInStreamRange((v) => {
			if (v === cachedTanker || !mp.vehicles.exists(v)) return;
			const dist = mp.game.system.vdist(tankerPos.x, tankerPos.y, tankerPos.z, v.position.x, v.position.y, v.position.z);
			if (dist < 15.0) {
				try {
					if (v.getClass() === 20 || v.getClass() === 10) {
						(v as any).freezePosition(freeze);
					}
				} catch { }
			}
		});
	}
}

function isTankerModel(modelHash: number) {
	return modelHash === mp.game.joaat('mtanker2');
}

function showPetrolistError(message: string) {
	const normalized = String(message || '').trim();
	if (!normalized) return;

	const now = Date.now();
	if (normalized === lastErrorMessage && now - lastErrorAt < 1800) {
		return;
	}

	lastErrorMessage = normalized;
	lastErrorAt = now;
	mp.events.call('Notifications:Show', 'error', 'Petrolist', normalized);
}

function clearHoseVisual() {
	petrolistNozzleOnPed = false;
	petrolistPendingStage = null;
	petrolistAttachedVehicle = null;

	if (petrolistRopeId) {
		if (petrolistNozzle && mp.objects.exists(petrolistNozzle)) {
			try { mp.game.rope.detachRopeFromEntity(petrolistRopeId, petrolistNozzle.handle); } catch { /* noop */ }
		}

		if (petrolistHoseAnchor && mp.objects.exists(petrolistHoseAnchor)) {
			try { mp.game.rope.detachRopeFromEntity(petrolistRopeId, petrolistHoseAnchor.handle); } catch { /* noop */ }
		}

		try { mp.game.rope.deleteRope(petrolistRopeId); } catch { /* noop */ }
		petrolistRopeId = null;
	}

	if (petrolistNozzle) {
		try { petrolistNozzle.detach(false, false); } catch { /* noop */ }
		try { petrolistNozzle.destroy(); } catch { /* noop */ }
		petrolistNozzle = null;
	}

	if (petrolistHoseAnchor) {
		try { petrolistHoseAnchor.destroy(); } catch { /* noop */ }
		petrolistHoseAnchor = null;
	}
}

async function spawnNozzleOnPlayer(anchorPos: { x: number; y: number; z: number }) {
	clearHoseVisual();

	const player = mp.players.local;
	const nozzleHash = mp.game.joaat('prop_cs_fuel_nozle');

	try {
		petrolistHoseAnchor = mp.objects.new(nozzleHash, new mp.Vector3(anchorPos.x, anchorPos.y, anchorPos.z), { dimension: player.dimension });
		petrolistNozzle = mp.objects.new(nozzleHash, player.position, { dimension: player.dimension });

		await mp.game.waitAsync(300);

		if (!petrolistNozzle || !petrolistHoseAnchor) {
			clearHoseVisual();
			return;
		}

		petrolistHoseAnchor.setActivatePhysicsAsSoonAsItIsUnfrozen(false);
		(petrolistHoseAnchor as any).freezePosition(true);
		petrolistHoseAnchor.setVisible(false, false);

		petrolistNozzle.attachTo(
			player.handle,
			player.getBoneIndex(6286),
			0.06,
			0.04,
			0.02,
			174.0,
			137.0,
			70.0,
			true,
			false,
			false,
			false,
			2,
			true
		);

		mp.game.invoke('0x9B9039DBF2D258C1');
		while (!mp.game.invoke('0xF2D0E6A75CC05597')) {
			mp.game.invoke('0x9B9039DBF2D258C1');
			await mp.game.waitAsync(0);
		}
		mp.game.invoke('0x9B9039DBF2D258C1');
		mp.game.invoke('0x710311ADF0E20730');

		const anchorPosVec = mp.game.entity.getCoords(petrolistHoseAnchor.handle, true);

		petrolistRopeId = mp.game.physics.addRope(
			Number(anchorPosVec.x),
			Number(anchorPosVec.y),
			Number(anchorPosVec.z),
			0, 0, 0,
			3.0,
			3,
			1000.0,
			0.0,
			1.0,
			false,
			false,
			false,
			10,
			true
		).result;

		const nozzlePos = petrolistNozzle.getOffsetFromInWorldCoords(0, -0.033, -0.195);
		mp.game.rope.attachEntitiesToRope(
			petrolistRopeId,
			petrolistHoseAnchor.handle,
			petrolistNozzle.handle,
			anchorPosVec.x,
			anchorPosVec.y,
			anchorPosVec.z + 1.45,
			nozzlePos.x,
			nozzlePos.y,
			nozzlePos.z,
			5.0,
			false,
			false
		);

		petrolistNozzleOnPed = true;
	} catch (e) {
		clearHoseVisual();
	}
}

async function attachNozzleToVehicleAndBegin(targetVehicle: VehicleMp) {
	if (!petrolistNozzle || !petrolistHoseAnchor || !targetVehicle || !mp.vehicles.exists(targetVehicle)) return;
	if (!cachedTanker || !mp.vehicles.exists(cachedTanker) || Number(cachedTanker.id) !== Number(targetVehicle.id)) return;
	if (Number(targetVehicle.dimension) !== Number(mp.players.local.dimension)) return;
	if (!isTankerModel(Number(targetVehicle.model))) return;

	try {
		petrolistNozzle.detach(false, false);

		const taillightBone = targetVehicle.getBoneIndexByName('taillight_l');

		petrolistNozzle.attachTo(
			targetVehicle.handle,
			taillightBone === -1 ? 0 : taillightBone,
			-0.18,
			0.0,
			0.50,
			-125.0,
			-90.0,
			-90.0,
			true,
			false,
			false,
			false,
			1,
			true
		);

		if (petrolistRopeId !== null) {
			const anchorPosVec = mp.game.entity.getCoords(petrolistHoseAnchor.handle, true);
			anchorPosVec.z = anchorPosVec.z + 1;
			mp.game.rope.detachRopeFromEntity(petrolistRopeId, petrolistNozzle.handle);
			const nozzlePos = petrolistNozzle.getOffsetFromInWorldCoords(0, -0.033, -0.195);
			mp.game.rope.attachEntitiesToRope(
				petrolistRopeId,
				petrolistHoseAnchor.handle,
				petrolistNozzle.handle,
				anchorPosVec.x,
				anchorPosVec.y,
				anchorPosVec.z + 1.45,
				nozzlePos.x,
				nozzlePos.y,
				nozzlePos.z,
				5.0,
				false,
				false
			);
		}
	} catch (e) {
		clearHoseVisual();
		if (session?.stage === 'loading') {
			await mp.events.callRemoteProc('petrolist:finishLoad', false, Number(stageNonce || 0));
		} else if (session?.stage === 'refining') {
			await mp.events.callRemoteProc('petrolist:finishRefine', false, Number(stageNonce || 0));
		}
		stageNonce = null;
		clearLiveProgress();
		await requestState(false);
		return;
	}

	petrolistNozzleOnPed = false;
	petrolistAttachedVehicle = targetVehicle;

	setPetrolistVehiclesFrozen(true);

	const pendingStage = petrolistPendingStage;
	petrolistPendingStage = null;

	if (pendingStage === 'loading') {
		liveProgressStartAt = Date.now();
		const success = await withProgress('Incarci petrol in cisterna...', petrolistPendingLoadDuration);

		setPetrolistVehiclesFrozen(false);
		clearHoseVisual();
		clearLiveProgress();

		if (!success) {
			const cancelledPayload = await mp.events.callRemoteProc('petrolist:finishLoad', false, Number(stageNonce || 0));
			const cancelled = parseResponse(cancelledPayload);
			session = cancelled.session || session;
			stageNonce = null;
			await requestState(false);
			return;
		}

		const finishPayload = await mp.events.callRemoteProc('petrolist:finishLoad', true, Number(stageNonce || 0));
		const finish = parseResponse(finishPayload);

		if (!finish.ok) {
			showPetrolistError(String(finish.error || 'Incarcarea a esuat.'));
			stageNonce = null;
			await requestState(false);
			return;
		}

		session = finish.session || session;
		stageNonce = null;
		syncClientFromSession(true);
	} else if (pendingStage === 'refining') {
		liveProgressStartAt = Date.now();
		const success = await withProgress('Rafinezi petrolul...', petrolistPendingRefineDuration);

		setPetrolistVehiclesFrozen(false);
		clearHoseVisual();
		clearLiveProgress();

		if (!success) {
			const cancelledPayload = await mp.events.callRemoteProc('petrolist:finishRefine', false, Number(stageNonce || 0));
			const cancelled = parseResponse(cancelledPayload);
			session = cancelled.session || session;
			stageNonce = null;
			await requestState(false);
			return;
		}

		const finishPayload = await mp.events.callRemoteProc('petrolist:finishRefine', true, Number(stageNonce || 0));
		const finish = parseResponse(finishPayload);

		if (!finish.ok) {
			showPetrolistError(String(finish.error || 'Rafinarea a esuat.'));
			stageNonce = null;
			await requestState(false);
			return;
		}

		session = finish.session || session;
		stageNonce = null;
		syncClientFromSession(true);
	}
}

function nearestFuelStationTarget(to: { x: number; y: number; z: number }) {
	const stations = getFuelStationTargets();
	if (!stations.length) return null;

	let closest = stations[0];
	let bestDist = Number.MAX_SAFE_INTEGER;

	for (const station of stations) {
		const dist = mp.game.system.vdist(to.x, to.y, to.z, station.x, station.y, station.z);
		if (dist < bestDist) {
			bestDist = dist;
			closest = station;
		}
	}

	return { x: closest.x, y: closest.y, z: closest.z };
}

function parseResponse(payload: any): PetrolistStateResponse {
	if (!payload) return { ok: false, error: 'Fara raspuns de la server.' };
	if (typeof payload !== 'string') return payload as PetrolistStateResponse;

	try {
		return JSON.parse(payload);
	} catch {
		return { ok: false, error: 'Raspuns invalid de la server.' };
	}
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

function setObjectiveBlip(target: { x: number; y: number; z: number } | null, label: string) {
	if (currentObjectiveBlip && mp.blips.exists(currentObjectiveBlip)) {
		currentObjectiveBlip.destroy();
		currentObjectiveBlip = null;
	}

	if (!target) return;

	currentObjectiveBlip = mp.blips.new(1, new mp.Vector3(target.x, target.y, target.z), {
		name: label,
		color: 5,
		scale: 0.9,
		shortRange: true
	});

	currentObjectiveBlip.setRoute(true);
	mp.game.ui.setNewWaypoint(target.x, target.y);
}

function syncClientFromSession(notify = false) {
	if (!session) return;

	if (session.stage === 'to_oilwell' || session.stage === 'loading') {
		const nearestWell = getNearestOilWellTarget() || session.oilwellPos;
		setObjectiveBlip(nearestWell, 'Petrolist: Oil Well');
		if (notify) {
			mp.events.call('Notifications:Show', 'info', 'Petrolist', 'Mergi la Oil Well pentru incarcare.');
		}
		return;
	}

	if (session.stage === 'to_refinery' || session.stage === 'refining') {
		setObjectiveBlip(session.refineryPos, 'Petrolist: Refinery');
		if (notify) {
			mp.events.call('Notifications:Show', 'info', 'Petrolist', `Transporta ${Math.round(session.liters)}L la rafinarie.`);
		}
		return;
	}

	if ((session.stage === 'to_station' || session.stage === 'unloading') && session.station) {
		const routedTarget = nearestFuelStationTarget(session.station.position) || session.station.position;
		setObjectiveBlip(routedTarget, `Petrolist: ${session.station.name}`);
		if (notify) {
			mp.events.call('Notifications:Show', 'info', 'Petrolist', `Livreaza ${Math.round(session.liters)}L la ${session.station.name}.`);
		}
	}
}

function distanceTo(pos: { x: number; y: number; z: number }) {
	const p = mp.players.local.position;
	return mp.game.system.vdist(p.x, p.y, p.z, pos.x, pos.y, pos.z);
}

function getNearestOilWellTarget() {
	if (!session) return null;
	const targets = Array.isArray(session.oilwellTargets) && session.oilwellTargets.length > 0 ? session.oilwellTargets : [session.oilwellPos];

	const playerPos = mp.players.local.position;
	let nearest = targets[0];
	let best = Number.MAX_SAFE_INTEGER;

	for (const target of targets) {
		const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, target.x, target.y, target.z);
		if (dist < best) {
			best = dist;
			nearest = target;
		}
	}

	return nearest;
}

function refreshOwnedJobTankerCache() {
	const now = Date.now();
	if (now - lastTankerScanAt < 300) return;
	lastTankerScanAt = now;

	const myRgsc = Number(mp.players.local.getVariable('rgscId'));
	const playerPos = mp.players.local.position;
	let found: VehicleMp | any = null;
	let bestDist = Number.MAX_SAFE_INTEGER;

	mp.vehicles.forEach((vehicle) => {
		if (!vehicle || !mp.vehicles.exists(vehicle)) return;
		if (!isTankerModel(Number(vehicle.model))) return;
		if (Number(vehicle.dimension) !== Number(mp.players.local.dimension)) return;

		// Accept any mtanker2 that is either explicitly marked or matches ownership
		const isJobTanker = Boolean(vehicle.getVariable('petrolist:jobTrailer'));
		const owner = Number(vehicle.getVariable('ownerRgscId'));
		const ownedId = Number(vehicle.getVariable('ownedVehicleId'));

		if (isJobTanker) {
			if (Number.isFinite(myRgsc) && myRgsc > 0 && owner !== myRgsc) return;
		} else {
			if (!Number.isFinite(owner) || owner <= 0) return;
			if (!Number.isFinite(ownedId) || ownedId <= 0) return;
			if (Number.isFinite(myRgsc) && myRgsc > 0 && owner !== myRgsc) return;
		}

		const vPos = vehicle.position;
		const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, vPos.x, vPos.y, vPos.z);
		if (dist < bestDist) {
			bestDist = dist;
			found = vehicle;
		}
	});

	if (found) {
		try {
			if (found.handle) {
				mp.game.vehicle.setHasStrongAxles(found.handle, true);
				mp.game.invoke('0x3882114BDE571AD4', found.handle, true); // SET_ENTITY_INVINCIBLE
				mp.game.invoke('0xFAEE099C6F890BB8', found.handle, true, true, true, true, true, true, true, true); // SET_ENTITY_PROOFS
				mp.game.invoke('0x71B0892EC081D60A', found.handle, false); // SET_VEHICLE_EXPLODES_ON_HIGH_EXPLOSION_DAMAGE
				mp.game.entity.setCanBeDamaged(found.handle, false);
			}
		} catch { }
	}
	cachedTanker = found;
}

function getLiveLiters(): number {
	if (liveProgressStartAt !== null && liveProgressDurationMs !== null && liveProgressMode) {
		const elapsed = Date.now() - liveProgressStartAt;
		const progress = Math.min(1.0, Math.max(0, elapsed / liveProgressDurationMs));

		if (liveProgressMode === 'fill') {
			return Math.floor(progress * liveProgressCapacity);
		} else if (liveProgressMode === 'empty') {
			return Math.floor(liveProgressStartLiters * (1.0 - progress));
		} else if (liveProgressMode === 'refine') {
			if (progress <= 0.5) {
				return Math.floor(liveProgressStartLiters * (1.0 - (progress * 2)));
			} else {
				return Math.floor(liveProgressStartLiters * ((progress - 0.5) * 2));
			}
		}
	}
	return Math.round(session?.liters || 0);
}

function clearLiveProgress() {
	liveProgressStartAt = null;
	liveProgressDurationMs = null;
	liveProgressMode = null;
	liveProgressStartLiters = 0;
}

function objectiveLabelByStage() {
	if (!session) return '';

	if (session.stage === 'to_oilwell') return 'Apasa ~p~[E]~w~ pentru a incepe incarcarea.';
	if (session.stage === 'to_refinery') return 'Apasa ~p~[E]~w~ pentru a incepe rafinarea.';
	if (session.stage === 'to_station') return 'Apasa ~p~[E]~w~ pentru a incepe descarcarea.';
	return '';
}

async function requestState(notify = false) {
	const payload = await mp.events.callRemoteProc('petrolist:getState');
	const parsed = parseResponse(payload);

	if (!parsed.ok) {
		const isInactiveJobError = String(parsed.error || '').toLowerCase().includes('nu ai job-ul petrolist activ');
		if (isInactiveJobError) {
			return;
		}

		if (notify) {
			mp.events.call('Notifications:Show', 'error', 'Petrolist', String(parsed.error || 'Nu s-a putut sincroniza starea jobului.'));
		}
		return;
	}

	session = parsed.session || null;
	syncClientFromSession(notify);
}

function withProgress(title: string, duration: number) {
	return new Promise<boolean>((resolve) => {
		ProgressBar.start(title, duration, (success) => {
			resolve(Boolean(success));
		}, true);
	});
}

async function doLoadFlow() {
	const beginPayload = await mp.events.callRemoteProc('petrolist:beginLoad');
	const begin = parseResponse(beginPayload);
	if (!begin.ok) {
		showPetrolistError(String(begin.error || 'Nu poti incepe incarcarea.'));
		return;
	}

	session = begin.session || session;
	stageNonce = Number(begin.nonce || 0) || null;
	syncClientFromSession(false);

	petrolistPendingLoadDuration = Number(begin.durationMs || session?.loadDurationMs || 35000);
	liveProgressCapacity = Number(session?.tankerCapacityLiters || 500);
	liveProgressDurationMs = petrolistPendingLoadDuration;
	liveProgressMode = 'fill';

	const anchorPos = session?.oilwellHosePos || session?.oilwellPos || { x: 0, y: 0, z: 0 };
	await spawnNozzleOnPlayer(anchorPos);
	if (!petrolistNozzleOnPed) {
		await mp.events.callRemoteProc('petrolist:finishLoad', false, Number(stageNonce || 0));
		stageNonce = null;
		clearLiveProgress();
		await requestState(false);
		showPetrolistError('Nu s-a putut initializa furtunul. Incearca din nou.');
		return;
	}

	petrolistPendingStage = 'loading';

	if (petrolistNozzleOnPed) {
		mp.events.call('Notifications:Show', 'info', 'Petrolist', 'Mergi la cisterna si apasa ~p~[H]~w~ pentru a atasa furtunul.');
	}
}

async function doRefineFlow() {
	const beginPayload = await mp.events.callRemoteProc('petrolist:beginRefine');
	const begin = parseResponse(beginPayload);
	if (!begin.ok) {
		showPetrolistError(String(begin.error || 'Nu poti incepe rafinarea.'));
		return;
	}

	session = begin.session || session;
	stageNonce = Number(begin.nonce || 0) || null;
	syncClientFromSession(false);

	petrolistPendingRefineDuration = Number(begin.durationMs || session?.refineDurationMs || 55000);
	liveProgressCapacity = Number(session?.tankerCapacityLiters || 500);
	liveProgressDurationMs = petrolistPendingRefineDuration;
	liveProgressMode = 'refine';
	liveProgressStartLiters = session.liters || 0;

	const anchorPos = session?.refineryHosePos || session?.refineryPos || { x: 0, y: 0, z: 0 };
	await spawnNozzleOnPlayer(anchorPos);
	if (!petrolistNozzleOnPed) {
		await mp.events.callRemoteProc('petrolist:finishRefine', false, Number(stageNonce || 0));
		stageNonce = null;
		clearLiveProgress();
		await requestState(false);
		showPetrolistError('Nu s-a putut initializa furtunul. Incearca din nou.');
		return;
	}

	petrolistPendingStage = 'refining';

	if (petrolistNozzleOnPed) {
		mp.events.call('Notifications:Show', 'info', 'Petrolist', 'Mergi la cisterna si apasa ~p~[H]~w~ pentru a atasa furtunul.');
	}
}

async function doUnloadFlow() {
	const beginPayload = await mp.events.callRemoteProc('petrolist:beginUnload');
	const begin = parseResponse(beginPayload);
	if (!begin.ok) {
		showPetrolistError(String(begin.error || 'Nu poti incepe descarcarea.'));
		return;
	}

	session = begin.session || session;
	stageNonce = Number(begin.nonce || 0) || null;
	syncClientFromSession(false);

	const duration = Number(begin.durationMs || session?.unloadDurationMs || 55000);

	liveProgressStartAt = Date.now();
	liveProgressDurationMs = duration;
	liveProgressMode = 'empty';
	liveProgressStartLiters = session.liters || 0;
	liveProgressCapacity = Number(session?.tankerCapacityLiters || 500);

	setPetrolistVehiclesFrozen(true);
	const success = await withProgress('Livrezi combustibilul...', duration);
	setPetrolistVehiclesFrozen(false);
	clearLiveProgress();

	const finishPayload = await mp.events.callRemoteProc('petrolist:finishUnload', success, Number(stageNonce || 0));
	const finish = parseResponse(finishPayload);

	if (!finish.ok) {
		showPetrolistError(String(finish.error || 'Descarcarea a esuat.'));
		return;
	}

	if (Number(finish.reward || 0) > 0) {
		if (finish.capReached) {
			mp.events.call(
				'Notifications:Show',
				'warning',
				'Petrolist',
				`Cap orar atins (${Math.round(Number(finish.hourlyCap || 50000))}$). Plata ajustata: $${Math.round(Number(finish.reward || 0))}.`
			);
		}

		mp.events.call(
			'Notifications:Show',
			'success',
			'Petrolist',
			`Ai livrat ${Math.round(Number(finish.liters || 0))}L si ai primit $${Math.round(Number(finish.reward || 0))}.`
		);
	}

	session = finish.session || session;
	stageNonce = null;
	syncClientFromSession(true);
}

async function handleInteract() {
	if (!petrolistActive || !session || actionInProgress) return;

	actionInProgress = true;
	try {
		if (session.stage === 'to_oilwell') {
			await doLoadFlow();
			return;
		}

		if (session.stage === 'to_refinery') {
			await doRefineFlow();
			return;
		}

		if (session.stage === 'to_station') {
			await doUnloadFlow();
			return;
		}
	} finally {
		actionInProgress = false;
	}
}

mp.events.add('job:petrolist:start', async () => {
	petrolistActive = true;
	mp.events.call('showJobUI', false);
	await requestState(true);
});

mp.events.add('job:petrolist:stop', () => {
	petrolistActive = false;
	session = null;
	actionInProgress = false;
	stageNonce = null;
	clearHoseVisual(); clearLiveProgress(); if (currentObjectiveBlip && mp.blips.exists(currentObjectiveBlip)) {
		currentObjectiveBlip.destroy();
	}
	currentObjectiveBlip = null;
	ProgressBar.stop();
});

mp.events.add('petrolist:sync', (payload: string) => {
	const parsed = parseResponse(payload);
	if (!parsed.ok) return;

	if (parsed.reset) {
		requestState(true);
		return;
	}

	session = parsed.session || session;
	syncClientFromSession(true);
});

mp.events.add('job:started', (jobName: string) => {
	if (jobName === 'Petrolist') {
		petrolistActive = true;
		requestState(true);
	}
});

mp.events.add('job:stopped', () => {
	petrolistActive = false;
	session = null;
	actionInProgress = false;
	stageNonce = null;
	clearHoseVisual();
	clearLiveProgress();
	if (currentObjectiveBlip && mp.blips.exists(currentObjectiveBlip)) {
		currentObjectiveBlip.destroy();
	}
	currentObjectiveBlip = null;
	ProgressBar.stop();
});

mp.events.add('entityDestroy', (entity: any) => {
	if (!entity) return;

	if (cachedTanker && entity === cachedTanker) {
		cachedTanker = null;
	}

	const isNozzle = petrolistNozzle && entity === petrolistNozzle;
	const isAnchor = petrolistHoseAnchor && entity === petrolistHoseAnchor;
	const isAttachedVehicle = true;

	if (isNozzle || isAnchor || isAttachedVehicle) {
		clearHoseVisual();
		clearLiveProgress();
	}
});

mp.events.add('Core:PlayerReady', async () => {
	mp.game.vehicle.setExperimentalAttachmentSyncEnabled(true);
	if (!petrolistActive) return;
	await requestState(false);
});


mp.keys.bind(0x45, true, async () => {
	if (!petrolistActive || !session || actionInProgress) return;

	let target: { x: number; y: number; z: number } | null = null;
	if (session.stage === 'to_oilwell') target = getNearestOilWellTarget() || session.oilwellPos;
	if (session.stage === 'to_refinery') target = session.refineryPos;
	if (session.stage === 'to_station' && session.station) target = session.station.position;

	if (!target) return;
	if (distanceTo(target) > INTERACT_DISTANCE) return;

	await handleInteract();
});

mp.events.add('render', () => {
	if (!petrolistActive || !session) {
		hKeyWasDown = false;
		return;
	}

	if (petrolistRopeId || petrolistNozzleOnPed || petrolistAttachedVehicle) {
		const player = mp.players.local;
		const anchorValid = !petrolistHoseAnchor || (mp.objects.exists(petrolistHoseAnchor) && Number(petrolistHoseAnchor.dimension) === Number(player.dimension));
		const nozzleValid = !petrolistNozzle || (mp.objects.exists(petrolistNozzle) && Number(petrolistNozzle.dimension) === Number(player.dimension));
		const attachedValid = !petrolistAttachedVehicle || (mp.vehicles.exists(petrolistAttachedVehicle) && Number(petrolistAttachedVehicle.dimension) === Number(player.dimension));

		if (!anchorValid || !nozzleValid || !attachedValid) {
			clearHoseVisual();
			clearLiveProgress();
		}
	}

	refreshOwnedJobTankerCache();

	const hKeyDown = mp.keys.isDown(Key.H);
	const hKeyJustPressed = hKeyDown && !hKeyWasDown;
	hKeyWasDown = hKeyDown;

	if (hKeyJustPressed && petrolistNozzleOnPed && petrolistPendingStage && !actionInProgress) {
		if (!cachedTanker || !mp.vehicles.exists(cachedTanker)) {
			showPetrolistError('Nu am gasit cisterna valida.');
		} else {
			const player = mp.players.local;
			const taillightBone = cachedTanker.getBoneIndexByName('taillight_l');
			const bonePos = taillightBone !== -1 ? cachedTanker.getWorldPositionOfBone(taillightBone) : null;
			const attachPos = bonePos || cachedTanker.position;
			const promptDist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, attachPos.x, attachPos.y, attachPos.z);

			if (promptDist > 5.0) {
				showPetrolistError('Apropie-te de spatele cisternei pentru a atasa furtunul.');
			} else {
				actionInProgress = true;
				attachNozzleToVehicleAndBegin(cachedTanker).finally(() => {
					actionInProgress = false;
				});
			}
		}
	}

	const liveLiters = getLiveLiters();
	const capacity = Math.round(Number(session?.tankerCapacityLiters || 500));

	// Tanker drawtext
	if (cachedTanker && mp.vehicles.exists(cachedTanker)) {
		const tankerPos = cachedTanker.position;

		let tankerLabel: string;
		if (liveProgressStartAt !== null) {
			if (liveProgressMode === 'fill') {
				tankerLabel = `~w~Cisterna: ~g~${liveLiters}~w~/~y~${capacity}L ~w~(~o~incarcare~w~)`;
			} else if (liveProgressMode === 'refine') {
				tankerLabel = `~w~Cisterna: ~b~${liveLiters}~w~/~y~${capacity}L ~w~(~p~rafinare~w~)`;
			} else {
				tankerLabel = `~w~Cisterna: ~r~${liveLiters}~w~/~y~${capacity}L ~w~(~r~descarcare~w~)`;
			}
		} else {
			tankerLabel = `~w~Cisterna: ~y~${Math.round(session?.liters || 0)}L~w~/~y~${capacity}L`;
		}

		drawWorldText(tankerLabel, tankerPos.x, tankerPos.y, tankerPos.z + 1.6);

		if (petrolistNozzleOnPed) {
			const player = mp.players.local;
			const taillightBone = cachedTanker.getBoneIndexByName('taillight_l');
			let promptPos: { x: number; y: number; z: number };
			if (taillightBone !== -1) {
				const bonePos = cachedTanker.getWorldPositionOfBone(taillightBone);
				promptPos = bonePos ? { x: bonePos.x, y: bonePos.y, z: bonePos.z } : cachedTanker.position;
			} else {
				promptPos = cachedTanker.position;
			}
			const promptDist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, promptPos.x, promptPos.y, promptPos.z);
			if (promptDist < 5.0) {
				drawWorldText('~p~[H]~w~ pentru a atasa furtunul', promptPos.x, promptPos.y, promptPos.z + 0.35);
			}
		}
	}

	let target: { x: number; y: number; z: number } | null = null;
	if (session.stage === 'to_oilwell' || session.stage === 'loading') target = getNearestOilWellTarget() || session.oilwellPos;
	if (session.stage === 'to_refinery' || session.stage === 'refining') target = session.refineryPos;
	if ((session.stage === 'to_station' || session.stage === 'unloading') && session.station) target = session.station.position;

	if (!target) return;

	const dist = distanceTo(target);
	if (dist > TEXT_DISTANCE) return;

	drawWorldText('~o~Petrolist', target.x, target.y, target.z + 0.65);
	drawWorldText(`~w~Cisterna: ~y~${liveLiters}L~w~/~y~${capacity}L`, target.x, target.y, target.z + 0.45);

	if ((session.stage === 'to_station' || session.stage === 'unloading') && session.station) {
		drawWorldText(`~w~Destinatie: ~b~${session.station.name}`, target.x, target.y, target.z + 0.25);
	}

	if (!actionInProgress && dist <= INTERACT_DISTANCE) {
		drawWorldText(objectiveLabelByStage(), target.x, target.y, target.z + 0.05);
	}
});

