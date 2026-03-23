/**
 * Client-side handler for trucking job creator and job execution
 * Handles setting spawn locations for trucks, trailers, and delivery points
 * Also handles the full job flow: vehicle, trailer, delivery, return to HQ
 */

import { NUI } from '@/nui/browser';
import { Notifications } from '@/nui/notifications';
import { blipManager } from '..';
import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';

// ===== Job HQ Location =====
let JOB_POS = { x: 858.65966796875, y: -3202.81982421875, z: 5.994995594024658, h: -178.95721435546875 };

// ===== Available Jobs Cache =====
let availableJobs: Map<string, any> = new Map();

// ===== Active Job State =====
let activeJob: {
	name: string;
	deliveryLocation: { x: number; y: number; z: number };
	truckSpawn: { x: number; y: number; z: number };
	hasTrailer: boolean;
	payout: number;
	deliveryBlip?: BlipMp;
	hqBlip?: BlipMp;
	deliveryComplete: boolean;
	lastVehicleCheck: number;
	trailerHandle: number; // latched once trailer is first seen attached
	truckHandle: number; // latched once player is in the truck
} | null = null;

let lastTruckExistCheck = 0;
let lastTrailerExistCheck = 0;

import { NPC, Vector4 } from '../miscs/talktonpc';

mp.events.add('Core:PlayerReady', () => {
	blipManager.createBlip('Tirist', new mp.Vector3(858.65966796875, -3202.81982421875, 5.994995594024658), 477, 11, 0.9, true);

	NPC.create(
		'Marcel Soferul',
		's_m_m_trucker_01',
		new Vector4(858.5749, -3202.8627, 5.995, -179.9312),
		'Salut! Vrei sa faci un ban cinstit? Am niste curse pentru tine.',
		'ANGAJATOR TIRIST',
		[
			{
				id: 1,
				text: 'Deschide meniul de curse',
				callback: () => {
					setTimeout(() => {
						mp.events.call('client:trucker:openUI');
					}, 100);
				}
			}
		],
		'WORLD_HUMAN_CLIPBOARD'
	);
});

// ===== Job Menu Open =====
mp.events.add('render', () => {
	const player = mp.players.local;
	if (!player) return;

	// Handle active job rendering
	if (activeJob) {
		const now = Date.now();

		// Latch truck handle once we're in it
		if (player.vehicle && activeJob.truckHandle === 0) {
			activeJob.truckHandle = player.vehicle.handle;
		}

		// Client-side TRUCK existence check (throttled to every 3s)
		if (activeJob.truckHandle !== 0) {
			if (now - lastTruckExistCheck > 3000) {
				lastTruckExistCheck = now;
				if (!mp.game.entity.doesExist(activeJob.truckHandle) ||
					mp.game.entity.isDead(activeJob.truckHandle, false)) {
					cancelJob('Camionul a disparut!');
					mp.events.callRemote('server:trucking:failJob', 'Camionul a disparut!');
					return;
				}
			}
		}

		// Client-side TRAILER existence check (throttled to every 3s)
		if (activeJob.hasTrailer && !activeJob.deliveryComplete) {
			const veh = player.vehicle;
			if (veh) {
				const tHandle = veh.getTrailer(0);
				if (tHandle !== 0) activeJob.trailerHandle = tHandle; // latch once seen
			}
			if (activeJob.trailerHandle !== 0) {
				if (now - lastTrailerExistCheck > 3000) {
					lastTrailerExistCheck = now;
					if (!mp.game.entity.doesExist(activeJob.trailerHandle) ||
						mp.game.entity.isDead(activeJob.trailerHandle, false)) {
						cancelJob('Remorca a disparut!');
						mp.events.callRemote('server:trucking:failJob', 'Remorca a disparut!');
						return;
					}
				}
			}
		}

		handleJobRender();
	}
});

// ===== Job Admin Location Setters =====

// Handle truck spawn location setting
mp.events.add('jobCreator:setTruckSpawn', () => {
	const player = mp.players.local;
	const position = player.position;
	const heading = player.getHeading();

	const locationData = {
		x: position.x,
		y: position.y,
		z: position.z,
		heading: heading
	};

	NUI.call('jobCreator:updateTruckSpawn', JSON.stringify(locationData));
	Notifications.show('info', 'Tirist', `Truck spawn set at: ${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}`);
});

// Handle delivery location setting
mp.events.add('jobCreator:setDeliveryLocation', () => {
	const player = mp.players.local;
	const position = player.position;
	const heading = player.getHeading();

	const locationData = {
		x: position.x,
		y: position.y,
		z: position.z,
		heading: heading
	};

	NUI.call('jobCreator:updateDeliveryLocation', JSON.stringify(locationData));
	Notifications.show('info', 'Tirist', `Delivery location set at: ${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}`);
});

// Handle trailer spawn location setting
mp.events.add('jobCreator:setTrailerSpawn', () => {
	const player = mp.players.local;
	const position = player.position;
	const heading = player.getHeading();

	const locationData = {
		x: position.x,
		y: position.y,
		z: position.z,
		heading: heading
	};

	NUI.call('jobCreator:updateTrailerSpawn', JSON.stringify(locationData));
	Notifications.show('info', 'Tirist', `Trailer spawn set at: ${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}`);
});

// ===== Job Creation and Loading =====

// Handle job creation request from CEF -> relay to server
mp.events.add('client:trucking:createJob', (jobDataJson: string) => {
	mp.events.callRemote('server:trucking:createJob', jobDataJson);
});

// Handle job loading request from CEF -> relay to server
mp.events.add('client:trucking:requestJobs', () => {
	console.log('[TRUCKING] Requesting jobs from server');
	mp.events.callRemote('server:trucking:loadJobs');
});

// Handle jobs received from server -> send to CEF
mp.events.add('client:trucking:receiveJobs', (jobsJson: string) => {
	console.log('[TRUCKING] Received jobs from server:', jobsJson);

	// Parse and cache jobs with full data
	const jobs = JSON.parse(jobsJson);
	availableJobs.clear();

	jobs.forEach((job: any) => {
		availableJobs.set(job.name, job);
	});

	NUI.call('client:trucking:receiveJobs', jobsJson);
});

// Handle stats received from server -> send to CEF
mp.events.add('client:trucking:receiveStats', (statsJson: string) => {
	console.log('[TRUCKING] Received stats from server:', statsJson);
	NUI.call('client:trucking:receiveStats', statsJson);
});

// ===== Job Start from UI =====

// When player clicks "Start Delivery" in UI
mp.events.add('tirist:startDelivery', (jobName: string) => {
	console.log(`[TRUCKING] Starting job: ${jobName}`);

	// Get job data from cache
	const job = availableJobs.get(jobName);
	if (!job) {
		Notifications.show('error', 'Tirist', 'Eroare: Job invalid!');
		return;
	}

	// Check for obstructions at truck spawn
	const minDistance = 3.0;
	const truckSpawn = job.truckSpawn;
	const truckSpawnPos = new mp.Vector3(truckSpawn.x, truckSpawn.y, truckSpawn.z);

	let truckSpawnBlocked = false;
	mp.vehicles.forEach((vehicle) => {
		if (truckSpawnBlocked) return;
		const vPos = vehicle.position;
		const dist = mp.game.system.vdist(vPos.x, vPos.y, vPos.z, truckSpawnPos.x, truckSpawnPos.y, truckSpawnPos.z);
		if (dist < minDistance) truckSpawnBlocked = true;
	});
	mp.players.forEach((p) => {
		if (truckSpawnBlocked) return;
		if (p.handle === mp.players.local.handle) return;
		const pPos = p.position;
		const dist = mp.game.system.vdist(pPos.x, pPos.y, pPos.z, truckSpawnPos.x, truckSpawnPos.y, truckSpawnPos.z);
		if (dist < minDistance) truckSpawnBlocked = true;
	});

	if (truckSpawnBlocked) {
		Notifications.show('error', 'Tirist', 'Zona de spawn pentru camion este ocupată! Mută vehiculele din zonă.');
		return;
	}

	// Check for obstructions at trailer spawn (if job has trailer)
	if (job.trailer && job.trailerSpawn) {
		const trailerSpawn = job.trailerSpawn;
		const trailerSpawnPos = new mp.Vector3(trailerSpawn.x, trailerSpawn.y, trailerSpawn.z);

		let trailerSpawnBlocked = false;

		// Check for vehicles near trailer spawn (use forEach to check ALL vehicles, not just streamed)
		mp.vehicles.forEach((vehicle) => {
			if (trailerSpawnBlocked) return;
			const vPos = vehicle.position;
			const dist = mp.game.system.vdist(vPos.x, vPos.y, vPos.z, trailerSpawnPos.x, trailerSpawnPos.y, trailerSpawnPos.z);
			if (dist < minDistance) trailerSpawnBlocked = true;
		});
		// Check for players near trailer spawn
		mp.players.forEach((p) => {
			if (trailerSpawnBlocked) return;
			if (p.handle === mp.players.local.handle) return;
			const pPos = p.position;
			const dist = mp.game.system.vdist(pPos.x, pPos.y, pPos.z, trailerSpawnPos.x, trailerSpawnPos.y, trailerSpawnPos.z);
			if (dist < 10) trailerSpawnBlocked = true;
		});

		if (trailerSpawnBlocked) {
			Notifications.show('error', 'Tirist', 'Zona de spawn pentru remorcă este ocupată! Mută vehiculele din zonă.');
			return;
		}
	}

	// All checks passed, request job start from server
	mp.events.callRemote('server:trucking:startJob', jobName);
});

// ===== Job Started (from server) =====

mp.events.add('client:trucking:jobStarted', (jobDataJson: string) => {
	const jobData = JSON.parse(jobDataJson);

	activeJob = {
		name: jobData.name,
		deliveryLocation: jobData.deliveryLocation,
		truckSpawn: jobData.truckSpawn,
		hasTrailer: jobData.hasTrailer,
		payout: jobData.payout,
		deliveryComplete: false,
		lastVehicleCheck: Date.now(),
		trailerHandle: 0,
		truckHandle: 0
	};

	// Create blip at delivery location
	const deliveryPos = new mp.Vector3(jobData.deliveryLocation.x, jobData.deliveryLocation.y, jobData.deliveryLocation.z);

	activeJob.deliveryBlip = blipManager.createBlip('Livare', deliveryPos, 1, 46, 0.9, true);

	// Set route to delivery
	if (activeJob.deliveryBlip) {
		activeJob.deliveryBlip.setRoute(true);
		activeJob.deliveryBlip.setRouteColour(46);
	}

	Notifications.show('success', 'Tirist', `Job “${jobData.name}” început! Livrează marfa la destinație.`);
	console.log('[TRUCKING] Job started on client:', jobData.name);
});

// ===== Job Rendering (Markers and Checks) =====

function handleJobRender() {
	if (!activeJob) return;

	const player = mp.players.local;
	if (!player) return;

	const playerPos = player.position;
	const now = Date.now();

	// Check vehicle existence periodically
	if (now - activeJob.lastVehicleCheck > 2000) {
		activeJob.lastVehicleCheck = now;

		// Check if player died
		if (player.getVariable('isDead') || mp.game.invoke('0x3317DEDB88C95038', player.handle)) {
			cancelJob('Ai murit!');
			return;
		}
	}

	if (!activeJob.deliveryComplete) {
		// ===== DELIVERY PHASE =====
		const deliveryPos = activeJob.deliveryLocation;
		const distToDelivery = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, deliveryPos.x, deliveryPos.y, deliveryPos.z);

		// Draw marker if within 100m
		if (distToDelivery < 100) {
			let markerColor: [number, number, number, number] = [255, 50, 81, 150];

			// Change to green when close
			if (distToDelivery < 30) {
				markerColor = [0, 255, 0, 150];
			}

			mp.game.graphics.drawMarker(
				1, // Cylinder marker
				deliveryPos.x,
				deliveryPos.y,
				deliveryPos.z - 1.0,
				0,
				0,
				0,
				0,
				0,
				0,
				8.0,
				8.0,
				2.0,
				markerColor[0],
				markerColor[1],
				markerColor[2],
				markerColor[3],
				false,
				false,
				2,
				false,
				null as any,
				null as any,
				false
			);
		}

		// Check if player entered delivery zone
		if (distToDelivery < 30) {
			const vehicle = player.vehicle;

			// Player must be in a vehicle or near the marker
			if (vehicle || distToDelivery < 5) {
				// Complete delivery
				completeDelivery();
			}
		}
	} else {
		// ===== RETURN TO HQ PHASE =====
		const hqPos = activeJob.truckSpawn;
		const distToHQ = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, hqPos.x, hqPos.y, hqPos.z);

		// Draw HQ marker if within 100m
		if (distToHQ < 100) {
			let markerColor: [number, number, number, number] = [255, 50, 81, 150];

			if (distToHQ < 10) {
				markerColor = [0, 255, 0, 150];
			}

			mp.game.graphics.drawMarker(
				1, // Cylinder marker
				hqPos.x,
				hqPos.y,
				hqPos.z - 1.0,
				0,
				0,
				0,
				0,
				0,
				0,
				5.0,
				5.0,
				2.0,
				markerColor[0],
				markerColor[1],
				markerColor[2],
				markerColor[3],
				false,
				false,
				2,
				false,
				null as any,
				null as any,
				false
			);
		}

		// Check if player returned to HQ
		if (distToHQ < 5) {
			finishJob();
		}
	}
}

// ===== Delivery Completion =====

function completeDelivery() {
	if (!activeJob || activeJob.deliveryComplete) return;

	// Check if job requires trailer and player has it attached
	if (activeJob.hasTrailer) {
		const player = mp.players.local;
		const vehicle = player.vehicle;

		if (!vehicle) {
			mp.events.callRemote('server:trucking:failJob', 'Trebuie să fii în vehicul pentru a livra!');
			Notifications.show('error', 'Tirist', 'Trebuie să fii în vehicul pentru a livra!');
			return;
		}

		const trailerHandle = vehicle.getTrailer(0);
		if (trailerHandle === 0) {
			// No trailer attached but job requires one
			mp.events.callRemote('server:trucking:failJob', 'Nu ai remorca atașată! Job eșuat.');
			Notifications.show('error', 'Tirist', 'Nu ai remorca atașată! Job eșuat.');
			return;
		}
	}

	// Mark delivery as complete
	activeJob.deliveryComplete = true;

	// Remove delivery blip
	if (activeJob.deliveryBlip) {
		activeJob.deliveryBlip.setRoute(false);
		activeJob.deliveryBlip.destroy();
		activeJob.deliveryBlip = undefined;
	}

	// Create HQ blip
	const hqPos = new mp.Vector3(activeJob.truckSpawn.x, activeJob.truckSpawn.y, activeJob.truckSpawn.z);

	activeJob.hqBlip = blipManager.createBlip('Sediu Tirist', hqPos, 1, 46, 0.9, true);

	if (activeJob.hqBlip) {
		activeJob.hqBlip.setRoute(true);
		activeJob.hqBlip.setRouteColour(46);
	}

	// Notify server
	mp.events.callRemote('server:trucking:completeDelivery');
	Notifications.show('info', 'Tirist', 'Livrare efectuată! Îintoarce-te la sediu.');
	console.log('[TRUCKING] Delivery completed, returning to HQ');
}

// ===== Delivery Completed (from server after money given) =====

mp.events.add('client:trucking:deliveryCompleted', (payout: number) => {
	Notifications.show('success', 'Tirist', `Livrare completată! Întoarce-te la bază pentru a-ți primi cei $${payout}.`);
	console.log(`[TRUCKING] Pending payout: $${payout}`);
});

// ===== Job Finish =====

function finishJob() {
	if (!activeJob) return;

	// Clean up blips
	if (activeJob.deliveryBlip) {
		activeJob.deliveryBlip.setRoute(false);
		activeJob.deliveryBlip.destroy();
	}
	if (activeJob.hqBlip) {
		activeJob.hqBlip.setRoute(false);
		activeJob.hqBlip.destroy();
	}

	// Notify server
	mp.events.callRemote('server:trucking:finishJob');

	// Reset existence check timers
	lastTruckExistCheck = 0;
	lastTrailerExistCheck = 0;

	// Clear active job
	activeJob = null;

	console.log('[TRUCKING] Job finished');
}

// ===== Job Finished (from server) =====

mp.events.add('client:trucking:jobFinished', (payout?: number) => {
	// Job already cleaned up in finishJob(), just ensure state is clear
	if (activeJob) {
		if (activeJob.deliveryBlip) {
			activeJob.deliveryBlip.destroy();
		}
		if (activeJob.hqBlip) {
			activeJob.hqBlip.destroy();
		}
		activeJob = null;
	}
	if (payout && payout > 0) {
		Notifications.show('success', 'Tirist', `Job finalizat! Ai primit suma de $${payout}. Mulțumim pentru servicii.`);
	} else {
		Notifications.show('success', 'Tirist', 'Job finalizat! Mulțumim pentru servicii.');
	}
});

// ===== Job Cancelled (from server for edge cases) =====

mp.events.add('client:trucking:jobCancelled', (reason: string) => {
	if (!activeJob) return;

	// Clean up blips
	if (activeJob.deliveryBlip) {
		activeJob.deliveryBlip.setRoute(false);
		activeJob.deliveryBlip.destroy();
	}
	if (activeJob.hqBlip) {
		activeJob.hqBlip.setRoute(false);
		activeJob.hqBlip.destroy();
	}

	// Reset existence check timers
	lastTruckExistCheck = 0;
	lastTrailerExistCheck = 0;

	// Clear active job
	activeJob = null;

	Notifications.show('error', 'Tirist', `Job anulat: ${reason}`);
	console.log(`[TRUCKING] Job cancelled: ${reason}`);
});

// ===== Helper: Cancel Job =====

function cancelJob(reason: string) {
	if (!activeJob) return;

	// Clean up blips
	if (activeJob.deliveryBlip) {
		activeJob.deliveryBlip.setRoute(false);
		activeJob.deliveryBlip.destroy();
	}
	if (activeJob.hqBlip) {
		activeJob.hqBlip.setRoute(false);
		activeJob.hqBlip.destroy();
	}

	// Reset existence check timers
	lastTruckExistCheck = 0;
	lastTrailerExistCheck = 0;

	// Clear active job
	activeJob = null;

	Notifications.show('error', 'Tirist', `Job anulat: ${reason}`);
	console.log(`[TRUCKING] Job cancelled locally: ${reason}`);
}

console.log('[TRUCKING] Job system client handler loaded');
