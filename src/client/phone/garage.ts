import { NUI } from '@/nui/browser';

const sendToUI = (eventName: string, payload: any) => {
	NUI.call(eventName, JSON.stringify(payload));
};

mp.events.add('phone:garage:getVehicles', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:garage:getVehicles');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:garage:vehicles', data);
	} catch (e) {
		sendToUI('phone:garage:vehicles', { success: false, vehicles: [] });
	}
});

const valetSpawnPoints: Array<{ x: number; y: number; z: number; t: number }> = [];

const isTooCloseToValet = (pos: { x: number; y: number; z: number }, minRadius: number) => {
	const now = Date.now();
	for (let i = valetSpawnPoints.length - 1; i >= 0; i -= 1) {
		const p = valetSpawnPoints[i];
		if (now - p.t > 120000) {
			valetSpawnPoints.splice(i, 1);
			continue;
		}
		const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, p.x, p.y, p.z);
		if (dist < minRadius) return true;
	}
	return false;
};

const getNodeAtMinDistance = (minDistance: number) => {
	const pos = mp.players.local.position;
	const heading = mp.players.local.getHeading ? mp.players.local.getHeading() : mp.players.local.heading || 0;
	const rad = (heading * Math.PI) / 180;
	let distance = minDistance;
	let radius = 25;
	for (let i = 0; i < 8; i += 1) {
		const offset = {
			x: pos.x + Math.sin(rad) * distance,
			y: pos.y + Math.cos(rad) * distance,
			z: pos.z,
		};
		try {
			const node = mp.game.pathfind.getClosestVehicleNode(offset.x, offset.y, offset.z, 1, 3.0, 0.0);
			if (node && !isTooCloseToValet(node, radius)) {
				valetSpawnPoints.push({ x: node.x, y: node.y, z: node.z, t: Date.now() });
				return node;
			}
		} catch (e) {
			// ignore
		}
		distance += 75;
		radius += 10;
	}
	return null;
};

mp.events.add('phone:garage:spawnVehicle', async (vehicleId: number) => {
	try {
		const node = getNodeAtMinDistance(150);
		const spawnPosJson = node ? JSON.stringify({ x: node.x, y: node.y, z: node.z }) : null;
		const result = await mp.events.callRemoteProc('phone:garage:spawnVehicle', vehicleId, spawnPosJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:garage:spawnResult', data);
	} catch (e) {
		sendToUI('phone:garage:spawnResult', { success: false, message: 'Failed to spawn vehicle' });
	}
});


mp.events.add('phone:garage:valet', async (vehicleId: number) => {
	try {
		const node = getNodeAtMinDistance(150);
		const spawnPosJson = node ? JSON.stringify({ x: node.x, y: node.y, z: node.z }) : null;
		const result = await mp.events.callRemoteProc('phone:garage:valet', vehicleId, spawnPosJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:garage:valetResult', data);
	} catch (e) {
		sendToUI('phone:garage:valetResult', { success: false, message: 'Valet failed' });
	}
});

mp.events.add('phone:valet:drive', (vehicleId: number, pedId: number, targetJson: string) => {
	try {
		const target = JSON.parse(targetJson || '{}');
		let driveTarget = target;
		try {
			const node = mp.game.pathfind.getClosestVehicleNode(target.x, target.y, target.z, 1, 3.0, 0.0);
			if (node) driveTarget = node;
		} catch (e) {
			// ignore
		}
		let attempts = 0;
		const maxAttempts = 20;
		let cleanedUp = false;
		let driveCheckInterval: ReturnType<typeof setInterval> | null = null;
		let forceCleanupTimeout: ReturnType<typeof setTimeout> | null = null;

		const finalizeValet = () => {
			if (cleanedUp) return;
			cleanedUp = true;
			if (driveCheckInterval) {
				clearInterval(driveCheckInterval);
				driveCheckInterval = null;
			}
			if (forceCleanupTimeout) {
				clearTimeout(forceCleanupTimeout);
				forceCleanupTimeout = null;
			}
			try {
				if (typeof mp !== 'undefined') mp.events.callRemote('phone:valet:cleanup', pedId);
			} catch (e) {
				// ignore
			}
		};

		const attemptSpawn = () => {
			const vehicle = (mp.vehicles as any).atRemoteId ? (mp.vehicles as any).atRemoteId(vehicleId) : (mp.vehicles as any).at(vehicleId);
			const ped = (mp.peds as any).atRemoteId ? (mp.peds as any).atRemoteId(pedId) : (mp.peds as any).at(pedId);
			if (!vehicle || !ped) {
				attempts += 1;
				if (attempts < maxAttempts) {
					setTimeout(attemptSpawn, 500);
				} else {
					finalizeValet();
				}
				return;
			}

			setTimeout(() => {
				if (mp.game.ped?.setIntoVehicle) {
					mp.game.ped.setIntoVehicle(ped.handle, vehicle.handle, -1);
					ped.taskWarpIntoVehicle(vehicle.handle, -1);
				} else if ((ped as any).setIntoVehicle) {
					(ped as any).setIntoVehicle(vehicle.handle, -1);
					ped.taskWarpIntoVehicle(vehicle.handle, -1);
				} else {
					ped.taskWarpIntoVehicle(vehicle.handle, -1);
					mp.game.ped.setIntoVehicle(ped.handle, vehicle.handle, -1);
				}
				ped.taskWarpIntoVehicle(vehicle.handle, -1);

				if (mp.game.vehicle?.setEngineOn) {
					mp.game.vehicle.setEngineOn(vehicle.handle, true, true, false);
				} else if ((vehicle as any).setEngineOn) {
					(vehicle as any).setEngineOn(true, true, false);
				} else {
					mp.game.vehicle.setEngineOn(vehicle.handle, true, true, false);
				}

				mp.game.ai.taskVehicleDriveToCoord(
					ped.handle,
					vehicle.handle,
					driveTarget.x,
					driveTarget.y,
					driveTarget.z,
					18.0,
					0,
					vehicle.model,
					786603,
					5.0,
					1.0
				);

				let stoppedFor = 0;
				forceCleanupTimeout = setTimeout(() => {
					finalizeValet();
				}, 180000);
				driveCheckInterval = setInterval(() => {
					const dist = mp.game.system.vdist(vehicle.position.x, vehicle.position.y, vehicle.position.z, driveTarget.x, driveTarget.y, driveTarget.z);
					const distToPlayer = mp.game.system.vdist(vehicle.position.x, vehicle.position.y, vehicle.position.z, target.x, target.y, target.z);
					const speed = (vehicle as any).getSpeed ? (vehicle as any).getSpeed() : (vehicle as any).speed || 0;
					if (speed < 0.5) {
						stoppedFor += 1;
					} else {
						stoppedFor = 0;
					}
					if (dist < 6.0 || (stoppedFor >= 4 && distToPlayer < 18.0)) {
						if (driveCheckInterval) {
							clearInterval(driveCheckInterval);
							driveCheckInterval = null;
						}
						mp.game.ai.taskLeaveVehicle(ped.handle, vehicle.handle, 0);
						setTimeout(() => {
							finalizeValet();
						}, 4000);
					}
				}, 1000) as unknown as ReturnType<typeof setInterval>;
			}, 500);
		};

		attemptSpawn();
	} catch (e) {
		// ignore
	}
});
