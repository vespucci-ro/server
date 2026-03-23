import { NUI } from '@/nui/browser';
import { Core } from '@/core';
import { Key } from '@/miscs/enums';
import { Chat } from '@/nui/chat';


const sendToUI = (eventName: string, payload: any) => {
	NUI.call(eventName, JSON.stringify(payload));
};

/**
 * Checks the player's proximity to the nearest road.
 * @returns {Object} { distance: number, isOnRoad: boolean, roadPos: Vector3 } or null
 */
function getRoadData() {
	const player = mp.players.local;
	const pos = player.position;

	// Check if player is in an interior - if yes, block immediately
	const interiorId = mp.game.interior.getInteriorAtCoords(pos.x, pos.y, pos.z);
	if (interiorId !== 0) {
		return null; // Player is inside an interior
	}

	// Find the coordinates of the closest vehicle node (Road)
	const roadNode = mp.game.pathfind.getClosestVehicleNode(pos.x, pos.y, pos.z, 1, 3.0, 0);

	// If no road node is found, return null
	if (!roadNode) return null;

	// Calculate 2D distance (horizontal only)
	const dist2D = Math.sqrt(
		Math.pow(pos.x - roadNode.x, 2) +
		Math.pow(pos.y - roadNode.y, 2)
	);

	// Calculate Z difference (vertical)
	const zDiff = Math.abs(pos.z - roadNode.z);

	// Calculate full 3D distance
	const dist3D = mp.game.system.vdist(
		pos.x, pos.y, pos.z,
		roadNode.x, roadNode.y, roadNode.z
	);

	// Perform a strict check (is the point physically on the road surface?)
	const strictCheck = mp.game.pathfind.isPointOnRoad(pos.x, pos.y, pos.z, 0);

	// Check line of sight to road node to ensure no building in the way
	const hasLineOfSight = mp.game.gameplay.getGroundZFor3dCoord(pos.x, pos.y, pos.z + 50.0, false, false) !== 0;

	return {
		distance: dist3D,
		distance2D: dist2D,
		zDiff: zDiff,
		isOnRoad: strictCheck,
		roadPos: roadNode,
		hasLineOfSight: hasLineOfSight
	};
}


type RideState = 'idle' | 'select' | 'confirm' | 'finding' | 'enroute' | 'finished';

let pendingComeAt: Vector3 | null = null;
let activeVehicleId: number | null = null;
let updateTimer: number | null = null;
let currentState: RideState = 'idle';
let currentDestination: { x: number; y: number; z: number } | null = null;
let currentModel: string | null = null;
let currentDriveSpeed: number | null = null;

const requestWaymoServerCleanup = () => {
	try {
		mp.events.callRemote('waymo:cleanup');
	} catch (e) {
		// ignore
	}
};

const clearRideState = (notify: boolean) => {
	pendingComeAt = null;
	currentDestination = null;
	currentModel = null;
	currentDriveSpeed = null;
	activeVehicleId = null;
	currentState = 'idle';
	if (typeof updateTimer === 'number') clearInterval(updateTimer);
	updateTimer = null;
	if (notify) {
		sendToUI('phone:vaymo:state', { state: 'idle' });
	}
};

const markRideFinished = () => {
	currentState = 'finished';
	if (typeof updateTimer === 'number') clearInterval(updateTimer);
	updateTimer = null;
	sendToUI('phone:vaymo:state', { state: 'finished' });
};

const markRideFailed = () => {
	currentState = 'idle';
	if (typeof updateTimer === 'number') clearInterval(updateTimer);
	updateTimer = null;
	clearRideState(false);
	sendToUI('phone:vaymo:state', { state: 'failed' });
};

const startVehicleUpdates = () => {
	if (typeof updateTimer === 'number') clearInterval(updateTimer);
	const sendOnce = () => {
		if (!activeVehicleId) return;
		const vehicle = mp.vehicles.atRemoteId(activeVehicleId);
		if (!vehicle) return;
		const playerPos = mp.players.local.position;
		const distance = mp.game.system.vdist(vehicle.position.x, vehicle.position.y, vehicle.position.z, playerPos.x, playerPos.y, playerPos.z);
		const speed = (vehicle as any).getSpeed ? (vehicle as any).getSpeed() : (vehicle as any).speed || 0;
		const etaSeconds = speed > 1 ? Math.ceil(distance / speed) : Math.ceil(distance / 8);
		sendToUI('phone:vaymo:vehicleUpdate', {
			hasVehicle: true,
			gameX: vehicle.position.x,
			gameY: vehicle.position.y,
			gameZ: vehicle.position.z,
			distance,
			speed,
			etaSeconds,
		});
	};

	sendOnce();
	updateTimer = setInterval(() => {
		if (!activeVehicleId) return;
		const vehicle = mp.vehicles.atRemoteId(activeVehicleId);
		if (!vehicle) {
			sendToUI('phone:vaymo:vehicleUpdate', { hasVehicle: false });
			return;
		}
		const playerPos = mp.players.local.position;
		const distance = mp.game.system.vdist(vehicle.position.x, vehicle.position.y, vehicle.position.z, playerPos.x, playerPos.y, playerPos.z);
		const speed = (vehicle as any).getSpeed ? (vehicle as any).getSpeed() : (vehicle as any).speed || 0;
		const etaSeconds = speed > 1 ? Math.ceil(distance / speed) : Math.ceil(distance / 8);
		sendToUI('phone:vaymo:vehicleUpdate', {
			hasVehicle: true,
			gameX: vehicle.position.x,
			gameY: vehicle.position.y,
			gameZ: vehicle.position.z,
			distance,
			speed,
			etaSeconds,
		});
	}, 1000) as unknown as number;
};

const sendPlayerPos = () => {
	const pos = mp.players.local.position;
	sendToUI('phone:vaymo:playerPos', { gameX: pos.x, gameY: pos.y, gameZ: pos.z });
};

setInterval(sendPlayerPos, 1000);

mp.events.add('phone:vaymo:call', () => {
	// Check if player is on or near a road
	const roadInfo = getRoadData();

	if (!roadInfo) {
		Chat.AddMessage('Vaymo', 'Trebuie să fii afară, pe drum.');
		return;
	}

	// Strict validation:
	// - Must be on road surface, OR
	// - Within 8m horizontally AND within 3m vertically (allows sidewalks but blocks buildings)
	const isValid = roadInfo.isOnRoad ||
		(roadInfo.distance2D <= 8.0 && roadInfo.zDiff <= 3.0);

	if (!isValid) {
		Chat.AddMessage('Vaymo', `Trebuie să fii pe drum sau pe trotuar (${roadInfo.distance.toFixed(1)}m depărtare).`);
		return;
	}

	try {
		mp.events.call('waymo:cleanup');
	} catch (e) {
		// ignore
	}
	requestWaymoServerCleanup();
	pendingComeAt = mp.players.local.position;
	currentState = 'select';
	sendToUI('phone:vaymo:state', { state: 'select' });
});

mp.events.add('phone:vaymo:setDestination', (payloadJson: string) => {
	try {
		const payload = JSON.parse(payloadJson || '{}');
		const goTo = new mp.Vector3(payload.gameX, payload.gameY, payload.gameZ || mp.players.local.position.z);
		currentDestination = { x: goTo.x, y: goTo.y, z: goTo.z };
		currentModel = payload.model || null;
		currentDriveSpeed = typeof payload.driveSpeed === 'number' ? payload.driveSpeed : null;
		const comeAt = pendingComeAt || mp.players.local.position;

		const cost = typeof payload.cost === 'number' ? payload.cost : 0;
		mp.events.callRemoteProc('phone:vaymo:order', JSON.stringify({ cost })).then((resultJson: string) => {
			const result = JSON.parse(resultJson || '{}');
			if (!result.success) {
				sendToUI('phone:vaymo:state', { state: 'idle' });
				return;
			}

			currentState = 'finding';
			sendToUI('phone:vaymo:state', { state: 'finding' });

			const speedKmh = currentDriveSpeed || 80;
			const speedMs = speedKmh / 3.6;

			try {
				mp.events.call('waymo:cleanup');
			} catch (e) {
				// ignore
			}
			requestWaymoServerCleanup();

			Core.callWaymo(comeAt, true, goTo, {
				model: currentModel || undefined,
				driveSpeed: speedMs,
			});
		});
	} catch (e) {
		currentState = 'idle';
		sendToUI('phone:vaymo:state', { state: 'idle' });
	}
});

mp.events.add('phone:vaymo:cancel', () => {
	clearRideState(true);
	requestWaymoServerCleanup();
	const veh = mp.players.local.vehicle;
	if (veh) {
		try {
		} catch (e) {
			// ignore
		}
		try {
			mp.players.local.taskLeaveVehicle(veh.handle, 0);
		} catch (e) {
			// ignore
		}
	}
	try {
		mp.events.call('waymo:cancelRide');
	} catch (e) {
		// ignore
	}
});

mp.events.add('phone:vaymo:finished', () => {
	markRideFinished();
	requestWaymoServerCleanup();
});

mp.events.add('phone:vaymo:failed', () => {
	markRideFailed();
	requestWaymoServerCleanup();
});

mp.events.add('waymo:vehicleSpawned', (vehicleId: number, _driverId?: number, _comeAtJson?: string, _goToJson?: string, _wait?: boolean, driveSpeed?: number) => {
	activeVehicleId = vehicleId;
	if (typeof driveSpeed === 'number') currentDriveSpeed = driveSpeed;
	sendToUI('phone:vaymo:vehicle', { vehicleId });
	startVehicleUpdates();
	currentState = 'enroute';
	sendToUI('phone:vaymo:state', { state: 'enroute' });
});

mp.events.add('phone:vaymo:requestState', () => {
	const snapshot: any = {
		state: currentState,
		vehicleId: activeVehicleId,
		destination: currentDestination,
		model: currentModel,
		driveSpeed: currentDriveSpeed,
	};

	if (activeVehicleId) {
		const vehicle = mp.vehicles.atRemoteId(activeVehicleId);
		if (vehicle) {
			const playerPos = mp.players.local.position;
			const distance = mp.game.system.vdist(vehicle.position.x, vehicle.position.y, vehicle.position.z, playerPos.x, playerPos.y, playerPos.z);
			const speed = (vehicle as any).getSpeed ? (vehicle as any).getSpeed() : (vehicle as any).speed || 0;
			snapshot.vehicle = {
				gameX: vehicle.position.x,
				gameY: vehicle.position.y,
				gameZ: vehicle.position.z,
			};
			snapshot.etaSeconds = speed > 1 ? Math.ceil(distance / speed) : Math.ceil(distance / 8);
		}
	}

	sendToUI('phone:vaymo:stateSnapshot', snapshot);
});

mp.events.add('playerLeaveVehicle', (vehicle: VehicleMp) => {
	if (!activeVehicleId) return;
	const active = mp.vehicles.atRemoteId(activeVehicleId);
	if (!active || active !== vehicle) return;
	if (currentState !== 'finished') {
		clearRideState(true);
		requestWaymoServerCleanup();
	}
});

mp.keys.bind(Key.F, true, () => {
	if (!activeVehicleId) return;
	if (mp.players.local.vehicle) return;
	const vehicle = mp.vehicles.atRemoteId(activeVehicleId);
	if (!vehicle) return;
	const playerPos = mp.players.local.position;
	const distance = mp.game.system.vdist(
		vehicle.position.x,
		vehicle.position.y,
		vehicle.position.z,
		playerPos.x,
		playerPos.y,
		playerPos.z
	);
	if (distance > 5) return;


	const seats = [0, 1, 2];
	let chosenSeat = 0;
	for (const seat of seats) {
		try {
			const ped = vehicle.getPedInSeat(seat);
			if (!ped || ped === 0) {
				chosenSeat = seat;
				break;
			}
		} catch (e) {
			// ignore
		}
	}

	try {
		mp.players.local.taskWarpIntoVehicle(vehicle.handle, chosenSeat);
	} catch (e) {
		// ignore
	}
});
