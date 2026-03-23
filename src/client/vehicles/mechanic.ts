import { NUI } from '@/nui/browser';
import { Notifications } from '@/nui/notifications';

// =================================================================
// --- MECHANIC SYSTEM CONFIGURATION ---
// =================================================================
const MECHANIC_CONFIG = {
	// How much slower parts should wear compared to the baseline. Higher number = slower wear rate.
	WEAR_RATE_MULTIPLIERS: {
		brakes: 100, // Brakes will wear 100x slower (original 5).
		engine: 15, // Engine will wear 15x slower.
		trans: 15 // Transmission will wear 15x slower.
	},

	// Chance (from 0.0 to 1.0) for a random error to occur every 10 seconds.
	// Original was 0.01 (1%). New is 0.0005 (0.05%), which is 20x rarer.
	FAILURE_CHANCE: 0.0005,

	// How aggressive the effects of an active failure code are.
	FAILURE_EFFECTS: {
		// P0300: Misfire
		MISFIRE_RPM_DROP: 0.45, // How much RPM drops during a misfire event. (Original: 0.2)
		MISFIRE_CHANCE: 0.015, // Chance of a misfire event happening per frame if error is active. (Original: 0.005)

		// P0101: Limp Mode
		LIMP_MODE_SPEED_CAP: 60, // Vehicle will not accelerate past this speed (km/h). (Original: 80)

		// P2101: Throttle Cut
		THROTTLE_CUT_CHANCE: 0.1, // Chance of throttle cutting out for a frame if error is active. (Original: 0.01)

		// Generic Engine Stall (very low health)
		ENGINE_STALL_CHANCE: 0.004, // (Original: 0.002)

		// Generic Transmission Slip (very low health)
		TRANS_SLIP_CHANCE: 0.4, // (Original: 0.01)

		// Additional Error Effects
		LEAN_MIXTURE_CHANCE: 0.02, // P0171: Occasional RPM drop
		HIGH_IDLE_RPM: 0.4, // P0507: High idle RPM
		TPS_CUT_CHANCE: 0.05, // P0121: Dead throttle spots
		CMP_STALL_CHANCE: 0.015, // P0340: Stalling at low speeds
		OVERHEAT_STALL_CHANCE: 0.005 // P0117: Overheating stall
	}
};
// =================================================================

// 1. Fetch Stock Handling (Native)
mp.events.add('mechanic:client:fetchStockHandling', () => {
	const veh = mp.players.local.vehicle;
	if (!veh) return;

	// We read the current values. Assuming the car is unmodified currently.
	// If you use a handling.meta on the server, this reads those default values.
	const stockHandling = {
		fInitialDriveForce: veh.getHandling('fInitialDriveForce'),
		fInitialDriveMaxFlatVel: veh.getHandling('fInitialDriveMaxFlatVel'),
		fBrakeForce: veh.getHandling('fBrakeForce'),
		fDriveInertia: veh.getHandling('fDriveInertia'),
		fTractionCurveMax: veh.getHandling('fTractionCurveMax'),
		fTractionCurveMin: veh.getHandling('fTractionCurveMin'),
		fSuspensionForce: veh.getHandling('fSuspensionForce')
	};

	mp.events.callRemote('mechanic:saveStockHandling', JSON.stringify(stockHandling));
});

// 2. Apply Tuning Logic (Native)
// This is called when 'engine_data' variable changes (stream in, update, enter vehicle)
function applyHandlingFromData(vehicle: VehicleMp, engineData: any) {
	if (!engineData || !engineData.stockHandling || !engineData.tuningState) return;

	const stock = engineData.stockHandling;
	const mods = engineData.tuningState.modifiers || {}; // { power: 20, brake: 10 } (Percentages)

	// --- HEALTH PENALTIES ---
	// Engine health affects Power (fInitialDriveForce)
	// Transmission health affects Top Speed (fInitialDriveMaxFlatVel)
	// Brake pads affect Braking (fBrakeForce)
	const engineMult = Math.max(0.1, (engineData.engineHealth ?? 1000) / 1000);
	const transMult = Math.max(0.2, (engineData.transmissionHealth ?? 1000) / 1000);
	// Brake pads wear out. Let's say at 2000 km of hard braking they are essentially gone.
	const brakeLifeKm = engineData.mileageSinceLastBrakingPadsChange || 0;
	const brakeMult = Math.max(0.05, 1 - brakeLifeKm / 2000);

	// Helper to calculate percentage increase/decrease
	// Value = Stock * (1 + (Percentage / 100))
	const calc = (stockVal: number, percent: number) => {
		if (!percent) return stockVal;
		return stockVal * (1 + percent / 100);
	};

	// --- APPLY POWER ---
	let finalPower = mods.power !== undefined && mods.power !== 0 ? calc(stock.fInitialDriveForce, mods.power) : stock.fInitialDriveForce;

	vehicle.setHandling('fInitialDriveForce', finalPower * engineMult);

	// --- APPLY TOP SPEED ---
	let finalSpeed =
		mods.maxSpeed !== undefined && mods.maxSpeed !== 0 ? calc(stock.fInitialDriveMaxFlatVel, mods.maxSpeed) : stock.fInitialDriveMaxFlatVel;

	vehicle.setHandling('fInitialDriveMaxFlatVel', finalSpeed * transMult);

	// --- APPLY BRAKES ---
	let finalBrake = mods.brake !== undefined && mods.brake !== 0 ? calc(stock.fBrakeForce, mods.brake) : stock.fBrakeForce;

	// Clamp the result of tuning so it can't completely kill the brakes.
	// Allow tuning to reduce brakes to 40% of stock at minimum.
	finalBrake = Math.max(finalBrake, stock.fBrakeForce * 0.4);

	vehicle.setHandling('fBrakeForce', finalBrake * brakeMult);

	// --- APPLY TRACTION ---
	if (mods.traction !== undefined && mods.traction !== 0) {
		const newVal = calc(stock.fTractionCurveMax, mods.traction);
		vehicle.setHandling('fTractionCurveMax', newVal);
		vehicle.setHandling('fTractionCurveMin', newVal * 0.85);
	} else {
		vehicle.setHandling('fTractionCurveMax', stock.fTractionCurveMax);
		vehicle.setHandling('fTractionCurveMin', stock.fTractionCurveMin);
	}

	// --- APPLY THROTTLE RESPONSE (Inertia) ---
	if (mods.accelCurve !== undefined && mods.accelCurve !== 0) {
		const cappedPercent = Math.min(95, mods.accelCurve);
		const newVal = stock.fDriveInertia * (1 - cappedPercent / 100);
		const finalVal = Math.max(0.1, newVal);
		vehicle.setHandling('fDriveInertia', finalVal);
	} else {
		vehicle.setHandling('fDriveInertia', stock.fDriveInertia);
	}

	console.log(
		`[Mechanic] Applied Tuning & Wear: Engine=${(engineMult * 100).toFixed(0)}%, Trans=${(transMult * 100).toFixed(0)}%, Brakes=${(
			brakeMult * 100
		).toFixed(0)}%`
	);
}

// Listeners for Syncing
mp.events.add('entityStreamIn', (entity) => {
	if (entity.type === 'vehicle') {
		const data = entity.getVariable('engine_data');
		if (data) applyHandlingFromData(entity as VehicleMp, data);
	}
});

mp.events.add('entityVariableChange', (entity, key, value) => {
	if (entity.type === 'vehicle' && key === 'engine_data') {
		applyHandlingFromData(entity as VehicleMp, value);
	}
});

mp.events.add('playerEnterVehicle', (veh) => {
	const data = veh.getVariable('engine_data');
	if (data) applyHandlingFromData(veh, data);
});

// UI Events
mp.events.add('mechanic:showUI', (json) => {
	NUI.SetFocus(true, true);
	NUI.call('mechanic:setData', json);
});

mp.events.add('mechanic:close', () => NUI.SetFocus(false, false));

// 4. Flash ECU Event
mp.events.add('mechanic:flashEcu', (dataJson) => {
	mp.console.logInfo(`[Client] mechanic:flashEcu received: ${dataJson}`);
	const vehicle = mp.players.local.vehicle;
	if (!vehicle) {
		mp.console.logInfo('[Client] No vehicle found for flashing');
		return;
	}

	// Parse the tuning data
	const tuningData = JSON.parse(dataJson);

	// Get current engine data and update it locally first
	const engineData = vehicle.getVariable('engine_data');
	if (engineData && engineData.stockHandling) {
		// Update the tuning state locally
		engineData.tuningState = tuningData;

		// Apply handling immediately
		applyHandlingFromData(vehicle, engineData);

		mp.console.logInfo(`[Mechanic] Applied ${tuningData.preset} preset immediately`);
	} else {
		mp.console.logInfo('[Client] No engine data or stock handling found');
	}

	// Send to server for persistence and sync to other players
	mp.events.callRemote('mechanic:applyTuning', dataJson);
});

// Proxy event from NUI to Server (Purchase Module)
mp.events.add('mechanic:purchaseModule', (moduleId, price, itemId) => {
	mp.events.callRemote('mechanic:purchaseModule', moduleId, price, itemId);
});

// Proxy event from NUI to Server (Install Mod)
mp.events.add('mechanic:install', (modId) => {
	mp.events.callRemote('mechanic:installMod', modId);
});

// Proxy event from NUI to Server (Fix Error)
mp.events.add('mechanic:fixError', (errorId) => {
	mp.events.callRemote('mechanic:fixError', errorId);
});

// Proxy event from NUI to Server (Maintain)
mp.events.add('mechanic:maintain', (itemId) => {
	mp.events.callRemote('mechanic:maintain', itemId);
});

// Proxy event from Server to NUI (Unlock Module)
mp.events.add('mechanic:modulePurchased', (moduleId) => {
	NUI.call('mechanic:modulePurchased', moduleId);
});

// Force handling refresh after successful server-side action
mp.events.add('mechanic:actionSuccess', (engineDataJson: string) => {
	const vehicle = mp.players.local.vehicle;
	if (!vehicle || !engineDataJson) return;

	try {
		const engineData = JSON.parse(engineDataJson);

		// 1. Refresh handling physics
		applyHandlingFromData(vehicle, engineData);
		mp.console.logInfo('[Mechanic] Forced handling refresh after server action.');

		// 2. Refresh the UI with the new data
		NUI.call('mechanic:updateEngineData', engineDataJson); // Forward the JSON directly
	} catch (e) {
		mp.console.logError(`[Mechanic] Failed to process actionSuccess: ${e}`);
	}
});

// --- LIVE DATA & PERFORMANCE ---
let streamInterval: any = null;
let streamMode: 'live' | 'perf' | null = null;
let perfState = {
	active: false,
	stage: 0, // 0: Ready, 1: 0-100, 2: 0-200, 3: 0-300
	startTime: 0,
	times: { t100: 0, t200: 0, t300: 0 }
};

mp.events.add('mechanic:startLiveStream', (mode) => {
	if (streamInterval) clearInterval(streamInterval);
	streamMode = mode;
	perfState.active = false; // Reset perf state on mode switch

	streamInterval = setInterval(() => {
		const veh = mp.players.local.vehicle;
		if (!veh) return;

		// Calculate Speed (km/h)
		const speed = veh.getSpeed() * 3.6;
		const rpm = veh.rpm * 10000;
		const gear = veh.gear;

		const data: any = {
			speed: Math.floor(speed),
			rpm: Math.floor(rpm),
			gear: gear,
			tripData: {
				tripA: tripTracking.tripA,
				tripB: tripTracking.tripB
			}
		};

		// Performance Logic
		if (streamMode === 'perf') {
			if (perfState.active) {
				const now = Date.now();
				if (speed > 1 && perfState.startTime === 0) {
					perfState.startTime = now; // Start!
				}

				if (perfState.startTime > 0) {
					const elapsed = (now - perfState.startTime) / 1000;
					data.perfTime = elapsed.toFixed(2);

					// 0-100
					if (speed >= 100 && perfState.times.t100 === 0) {
						perfState.times.t100 = elapsed;
					}
					// 0-200
					if (speed >= 200 && perfState.times.t200 === 0) {
						perfState.times.t200 = elapsed;
					}
					// 0-300
					if (speed >= 300 && perfState.times.t300 === 0) {
						perfState.times.t300 = elapsed;
						perfState.active = false; // Finish
					}
				}
			}
			data.perfResult = perfState.times;
		}

		NUI.call('mechanic:updateLiveData', JSON.stringify(data));
	}, 100); // 10 ticks/sec
});

mp.events.add('mechanic:stopLiveStream', () => {
	if (streamInterval) clearInterval(streamInterval);
	streamInterval = null;
	streamMode = null;
});

mp.events.add('mechanic:startPerfTest', () => {
	perfState = {
		active: true,
		stage: 0,
		startTime: 0,
		times: { t100: 0, t200: 0, t300: 0 }
	};
});

// --- TRIP COMPUTER & CRASH DETECTION ---
interface TripData {
	distance: number;
	time: number;
	maxSpeed: number;
	startTime: number;
	avgSpeed: number;
}

interface TripTracking {
	active: boolean;
	lastPos: Vector3 | null;
	lastTime: number;
	tripA: TripData;
	tripB: TripData;
	activeTr: 'tripA' | 'tripB';
}

interface DynoSample {
	rpm: number;
	hp: number;
	torque: number;
	speed: number;
}

let tripTracking: TripTracking = {
	active: false,
	lastPos: null,
	lastTime: 0,
	tripA: { distance: 0, time: 0, maxSpeed: 0, startTime: 0, avgSpeed: 0 },
	tripB: { distance: 0, time: 0, maxSpeed: 0, startTime: 0, avgSpeed: 0 },
	activeTr: 'tripA'
};

let crashDetection = {
	lastSpeed: 0,
	crashThreshold: 45 // more realistic drop
};

let dynoMode: {
	active: boolean;
	samples: DynoSample[];
	startTime: number;
	peakHP: number;
	peakTorque: number;
	lastSpeed: number;
} = {
	active: false,
	samples: [],
	startTime: 0,
	peakHP: 0,
	peakTorque: 0,
	lastSpeed: 0
};

// Start trip tracking when tablet opens
mp.events.add('mechanic:startTripTracking', (activeTrip) => {
	const veh = mp.players.local.vehicle;
	if (!veh) return;

	tripTracking.active = true;
	tripTracking.activeTr = activeTrip || 'tripA';
	tripTracking.lastPos = veh.position;
	tripTracking.lastTime = Date.now();

	if (!tripTracking[tripTracking.activeTr].startTime) {
		tripTracking[tripTracking.activeTr].startTime = Date.now();
	}
});

mp.events.add('mechanic:stopTripTracking', () => {
	tripTracking.active = false;
});

mp.events.add('mechanic:resetTrip', (tripName: 'tripA' | 'tripB') => {
	tripTracking[tripName] = { distance: 0, time: 0, maxSpeed: 0, startTime: Date.now(), avgSpeed: 0 };
	NUI.call('mechanic:tripReset', tripName);
});

mp.events.add('mechanic:startDyno', () => {
	const veh = mp.players.local.vehicle;
	dynoMode.active = true;
	dynoMode.samples = [];
	dynoMode.startTime = Date.now();
	dynoMode.peakHP = 0;
	dynoMode.peakTorque = 0;
	dynoMode.lastSpeed = veh ? veh.getSpeed() : 0;
});

mp.events.add('mechanic:stopDyno', () => {
	dynoMode.active = false;
	// Send results to server
	if (dynoMode.samples.length > 0) {
		mp.events.callRemote(
			'mechanic:saveDynoResult',
			JSON.stringify({
				peakHP: Math.round(dynoMode.peakHP),
				peakTorque: Math.round(dynoMode.peakTorque),
				timestamp: Date.now()
			})
		);
	}
});

// --- WEAR MONITORING STATE ---
let wearAccumulator = {
	engine: 0,
	trans: 0,
	brakes: 0,
	lastUpdate: 0
};

// Main tracking loop (runs every frame when vehicle exists)
mp.events.add('render', () => {
	const veh = mp.players.local.vehicle;
	if (!veh || veh.getPedInSeat(-1) !== mp.players.local.handle) return;

	const speedKmh = veh.getSpeed() * 3.6;
	const speedMs = veh.getSpeed();
	const rpm = veh.rpm;

	// 1. MONITOR WEAR (Using configurable multipliers)
	if (rpm > 0.9) {
		wearAccumulator.engine += 0.05 / (MECHANIC_CONFIG.WEAR_RATE_MULTIPLIERS.engine || 1);
		wearAccumulator.trans += 0.02 / (MECHANIC_CONFIG.WEAR_RATE_MULTIPLIERS.trans || 1);
	}
	if (mp.game.controls.isControlPressed(0, 72) && speedKmh > 20) {
		const decel = Math.abs(crashDetection.lastSpeed - speedKmh);
		if (decel > 0.1) {
			wearAccumulator.brakes += (decel * 2.0) / (MECHANIC_CONFIG.WEAR_RATE_MULTIPLIERS.brakes || 1);
		}
	}

	// 2. SYNC WEAR (every 10s)
	if (Date.now() - wearAccumulator.lastUpdate > 10000) {
		if (wearAccumulator.engine >= 1 || wearAccumulator.trans >= 1 || wearAccumulator.brakes >= 1) {
			mp.events.callRemote(
				'mechanic:updateWear',
				JSON.stringify({
					engine: -Math.floor(wearAccumulator.engine),
					trans: -Math.floor(wearAccumulator.trans),
					brakes: Math.floor(wearAccumulator.brakes)
				})
			);
			wearAccumulator.engine %= 1;
			wearAccumulator.trans %= 1;
			wearAccumulator.brakes %= 1;
		}

		// --- RANDOM ERROR GENERATION (Using configurable chance) ---
		if (Math.random() < MECHANIC_CONFIG.FAILURE_CHANCE) {
			const errorKeys = ['P0300', 'P0101', 'P0171', 'P0113', 'P0420', 'P0507', 'P0121', 'P0340', 'P2101', 'P0117'];
			const randomCode = errorKeys[Math.floor(Math.random() * errorKeys.length)];
			mp.events.callRemote('mechanic:triggerError', randomCode);
		}

		wearAccumulator.lastUpdate = Date.now();
	}

	// 3. CRITICAL FAILURE EFFECTS (Using configurable effects)
	const engineData = veh.getVariable('engine_data');
	if (engineData) {
		const errors = engineData.errors || [];

		// Engine Stalling (Generic damage)
		if (engineData.engineHealth < 200 && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.ENGINE_STALL_CHANCE) {
			veh.setEngineOn(false, true, true);
			// Notifications.show('error', 'Motor', 'Defecțiune motor!', 4000);
		}

		// P0300: Random Engine Misfire (Shaking/Rpm drop)
		if (errors.includes('P0300') && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.MISFIRE_CHANCE) {
			veh.rpm = Math.max(0.1, veh.rpm - MECHANIC_CONFIG.FAILURE_EFFECTS.MISFIRE_RPM_DROP);
			mp.game.cam.shakeGameplayCam('SMALL_EXPLOSION_SHAKE', 0.05);
		}

		// P0101: MAF Sensor Failure (Limp Mode - Speed Cap)
		if (errors.includes('P0101') && speedKmh > MECHANIC_CONFIG.FAILURE_EFFECTS.LIMP_MODE_SPEED_CAP) {
			mp.game.controls.disableControlAction(0, 71, true); // No more throttle
		}

		// P2101: Throttle Actuator (Dead throttle)
		if (errors.includes('P2101') && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.THROTTLE_CUT_CHANCE) {
			mp.game.controls.disableControlAction(0, 71, true);
		}

		// Transmission Slipping (Power loss)
		if (engineData.transmissionHealth < 150 && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.TRANS_SLIP_CHANCE) {
			mp.game.controls.disableControlAction(0, 71, true); // Disable W
			// if (Math.random() < 0.05) Notifications.show('warning', 'Transmisie', 'Transmisia alunecă!', 2000);
		}

		// P0171: Oxygen Sensor (Lean mixture -> hesitation)
		if (errors.includes('P0171') && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.LEAN_MIXTURE_CHANCE) {
			veh.rpm = Math.max(0.1, veh.rpm - 0.1);
		}

		// P0507: IAC Valve (High Idle)
		if (errors.includes('P0507') && speedKmh < 10) {
			if (veh.rpm < MECHANIC_CONFIG.FAILURE_EFFECTS.HIGH_IDLE_RPM) {
				veh.rpm = MECHANIC_CONFIG.FAILURE_EFFECTS.HIGH_IDLE_RPM;
			}
		}

		// P0121: TPS Sensor (Jittery throttle / dead spots)
		if (errors.includes('P0121') && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.TPS_CUT_CHANCE) {
			mp.game.controls.disableControlAction(0, 71, true);
		}

		// P0340: CMP Sensor (Occasional stalling at low speeds)
		if (errors.includes('P0340') && speedKmh < 20 && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.CMP_STALL_CHANCE) {
			veh.setEngineOn(false, true, true);
			if (Math.random() < 0.2) Notifications.show('warning', 'Senzor Ax cu Came', 'Sincronizare pierdută!', 2000);
		}

		// P0117: ECT Sensor (Overheating simulation)
		if (errors.includes('P0117') && Math.random() < MECHANIC_CONFIG.FAILURE_EFFECTS.OVERHEAT_STALL_CHANCE) {
			veh.setEngineOn(false, true, true);
			mp.game.cam.shakeGameplayCam('SMALL_EXPLOSION_SHAKE', 0.02);
			Notifications.show('error', 'Supraîncălzire', 'Temperatura motorului critică!', 3000);
		}
	}

	// Trip Computer Tracking (Distance in KM)
	if (tripTracking.active && tripTracking.lastPos) {
		const currentPos = veh.position;
		const distMeters = mp.game.system.vdist(
			tripTracking.lastPos.x,
			tripTracking.lastPos.y,
			tripTracking.lastPos.z,
			currentPos.x,
			currentPos.y,
			currentPos.z
		);

		const trip = tripTracking[tripTracking.activeTr];
		trip.distance += distMeters / 1000; // km
		trip.time = (Date.now() - trip.startTime) / 1000; // seconds
		if (speedKmh > trip.maxSpeed) trip.maxSpeed = speedKmh;

		// Calculate average speed: distance (km) / time (h)
		if (trip.time > 1) {
			trip.avgSpeed = trip.distance / (trip.time / 3600);
		}

		tripTracking.lastPos = currentPos;
	}

	// Crash Detection
	const speedDrop = crashDetection.lastSpeed - speedKmh;
	if (speedDrop > crashDetection.crashThreshold && crashDetection.lastSpeed > 40) {
		// Crash detected!
		const severity = speedDrop > 70 ? 'severe' : speedDrop > 45 ? 'moderate' : 'minor';
		const pos = veh.position;

		mp.events.callRemote(
			'mechanic:recordCrash',
			JSON.stringify({
				speed: crashDetection.lastSpeed,
				severity: severity,
				location: `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}`,
				timestamp: Date.now()
			})
		);

		NUI.call('mechanic:crashDetected', JSON.stringify({ severity, speed: crashDetection.lastSpeed }));
	}
	crashDetection.lastSpeed = speedKmh;

	// Dyno Mode - Power = Force * Velocity
	if (dynoMode.active && speedKmh > 5) {
		const deltaTime = 0.016;
		const massKg = 1500;
		const accel = (speedMs - dynoMode.lastSpeed) / deltaTime;

		if (accel > 0) {
			// Only calculate during positive acceleration
			const powerWatts = massKg * accel * speedMs;
			let hp = powerWatts / 745.7;

			// Add some base rolling resistance / drag compensation estimate
			hp += speedKmh * 0.4;

			// Standard conversion: T(Nm) = (HP * 7120) / RPM
			const estimatedRpmValue = 1000 + rpm * 6000;
			const torque = (hp * 7120) / estimatedRpmValue;

			if (hp > dynoMode.peakHP) dynoMode.peakHP = hp;
			if (torque > dynoMode.peakTorque) dynoMode.peakTorque = torque;

			dynoMode.samples.push({ rpm: estimatedRpmValue, hp, torque, speed: speedKmh });

			// Send live data to UI
			if (dynoMode.samples.length % 5 === 0) {
				// Every 5 frames
				NUI.call(
					'mechanic:dynoUpdate',
					JSON.stringify({
						currentHP: Math.round(hp),
						currentTorque: Math.round(torque),
						peakHP: Math.round(dynoMode.peakHP),
						peakTorque: Math.round(dynoMode.peakTorque),
						rpm: Math.round(estimatedRpmValue)
					})
				);
			}
		}
		dynoMode.lastSpeed = speedMs;
	}
});
