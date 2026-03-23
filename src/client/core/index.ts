import { PlayerData } from '@/players/data';
import { NUI } from '@/nui/browser';

interface Core {
	SavePlayer: (data: any) => void;
	GetPlayerData: () => any;
	ConsoleLog: (message: string) => void;
	Debug: boolean;
	DefaultSpawn: Vector3;
	Show3DImage: (url: string, scale: number, position: Vector3) => void;
	Me: (text: string) => void;
	Subtitle: (text: string, time: number) => void;
	callWaymo: (
		comeAt: Vector3 | Vector3[],
		waitForPassenger: boolean,
		goTo: Vector3 | Vector3[],
		options?: { model?: string; driveSpeed?: number }
	) => void;
	Random: (min: number, max: number) => number;
	IsCloseToVehicleBone: (vehicle: VehicleMp, bone: string | string[]) => boolean;
}
export const Core = {} as Core;
Core.Debug = true;
Core.DefaultSpawn = new mp.Vector3(-543.1155395507812, -206.94337463378906, 38.38566589355469);

Core.SavePlayer = (data: any) => {
	mp.events.callRemoteProc('Core:UpdateData', JSON.stringify(data)).then((responseData) => {
		responseData = JSON.parse(responseData);
	});
};

Core.Random = (min: number, max: number) => {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

Core.IsCloseToVehicleBone = (vehicle: VehicleMp, bone: string | string[]) => {
	const bones = Array.isArray(bone) ? bone : [bone];
	const playerPos = mp.players.local.position;
	for (const b of bones) {
		const boneIndex = mp.game.entity.getBoneIndexByName(vehicle.handle, b);
		if (!boneIndex) continue;
		const bonePos = mp.game.entity.getWorldPositionOfBone(vehicle.handle, boneIndex);
		if (!bonePos) continue;
		const dist = Math.sqrt(Math.pow(playerPos.x - bonePos.x, 2) + Math.pow(playerPos.y - bonePos.y, 2) + Math.pow(playerPos.z - bonePos.z, 2));
		if (dist < 1.5) return true;
	}
	return false;
}

Core.Subtitle = (text: string, time: number) => {
	NUI.call('job:subtitle:show', text, time)
}

Core.GetPlayerData = () => {
	return typeof PlayerData === 'string' ? JSON.parse(PlayerData) : PlayerData;
};

Core.ConsoleLog = (message: string) => {
	if (!Core.Debug) return;
	mp.console.logInfo(message);
};

let images3D: any[] = [];
let lastImagesCount = 0;

Core.Show3DImage = (url: string, scale: number, position: Vector3) => {
	const screenPos = mp.game.graphics.world3dToScreen2d(position);
	if (screenPos) {
		images3D.push({
			url,
			x: screenPos.x * 100,
			y: screenPos.y * 100,
			scale
		});
	}
};

Core.Me = (text: string) => {
	mp.events.callRemote('3dme:send', text);
}

mp.events.add('render', () => {
	if (images3D.length > 0 || lastImagesCount > 0) {
		NUI.call('update3DImages', JSON.stringify(images3D));
		lastImagesCount = images3D.length;
		images3D = [];
	}
});

const DRIVE_STYLE = 786603;
const DRIVE_SPEED = 20.0; // ~72 km/h

interface WaymoRoute {
	vehicle: VehicleMp;
	driver: PedMp;
	comeAt: Vector3[];
	goTo: Vector3[];
	waitForPassenger: boolean;
	currentComeAtIndex: number;
	currentGoToIndex: number;
	isGoingToComeAt: boolean;
	driveSpeed: number;
	isWandering?: boolean;
	isFading?: boolean;
	alpha?: number;
	hadPassenger?: boolean;
	hasArrived?: boolean;
	pickupArrived?: boolean;
	destinationArrived?: boolean;
	lastDriveTaskAt?: number;
	lastPositionCheck?: Vector3;
	lastPositionCheckTime?: number;
	stuckCheckCount?: number;
	destinationColshape?: ColshapeMp;
}

const activeWaymoRoutes = new Map<number, WaymoRoute>();
let lastWaymoSpawnPos: Vector3 | null = null;

const notifyVaymo = (title: string, description: string) => {
	NUI.call('phone:spawnNotification', 'vaymo', title, description);
};

const cleanupWaymoRoutes = () => {
	activeWaymoRoutes.forEach((route) => {
		try {
			if (route.destinationColshape && mp.colshapes.exists(route.destinationColshape)) {
				route.destinationColshape.destroy();
			}
		} catch (e) {
			// ignore
		}
		try {
			if (route.driver && mp.peds.exists(route.driver)) route.driver.destroy();
		} catch (e) {
			// ignore
		}
		try {
			if (route.vehicle && mp.vehicles.exists(route.vehicle)) route.vehicle.destroy();
		} catch (e) {
			// ignore
		}
	});
	activeWaymoRoutes.clear();
};

mp.events.add('waymo:cleanup', cleanupWaymoRoutes);

// Handle vehicle entering destination colshape
mp.events.add('playerEnterColshape', (colshape: ColshapeMp) => {
	const playerVehicle = mp.players.local.vehicle;
	if (!playerVehicle) return;

	let matchedRoute: WaymoRoute | null = null;
	for (const route of activeWaymoRoutes.values()) {
		if (route.destinationColshape && route.destinationColshape.id === colshape.id) {
			matchedRoute = route;
			break;
		}
	}

	if (!matchedRoute) return;

	// Verify player is in the waymo vehicle
	if (playerVehicle.remoteId !== matchedRoute.vehicle.remoteId) return;

	// Mark destination as arrived
	if (!matchedRoute.destinationArrived) {
		matchedRoute.destinationArrived = true;

		// Stop the vehicle
		matchedRoute.vehicle.setVelocity(0, 0, 0);

		// Task player to leave vehicle
		mp.game.task.taskLeaveVehicle(mp.players.local.handle, matchedRoute.vehicle.handle, 0);

		// Notify phone app
		mp.events.call('phone:vaymo:finished');

		// Cleanup colshape
		if (matchedRoute.destinationColshape && mp.colshapes.exists(matchedRoute.destinationColshape)) {
			matchedRoute.destinationColshape.destroy();
			matchedRoute.destinationColshape = undefined;
		}
	}
});

mp.events.add('waymo:cancelRide', () => {
	const playerVehicle = mp.players.local.vehicle;
	if (!playerVehicle) return;
	const route = activeWaymoRoutes.get(playerVehicle.remoteId);
	if (!route) return;

	// Task player to leave vehicle
	if (mp.players.local.vehicle) {
		mp.game.task.taskLeaveVehicle(mp.players.local.handle, mp.players.local.vehicle.handle, 0);
	}

	// Cleanup destination colshape
	try {
		if (route.destinationColshape && mp.colshapes.exists(route.destinationColshape)) {
			route.destinationColshape.destroy();
			route.destinationColshape = undefined;
		}
	} catch (e) {
		// ignore
	}

	route.destinationArrived = true;
	route.isWandering = true;
	try {
		mp.game.ai.taskVehicleDriveWander(route.driver.handle, route.vehicle.handle, route.driveSpeed, DRIVE_STYLE);
	} catch (e) {
		// ignore
	}
	startWanderAndFade(route);
});

export const callWaymo = (
	comeAt: Vector3 | Vector3[],
	waitForPassenger: boolean,
	goTo: Vector3 | Vector3[],
	options?: { model?: string; driveSpeed?: number }
) => {
	// Normalize to arrays
	const comeAtArray = Array.isArray(comeAt) ? comeAt : [comeAt];
	const goToArray = Array.isArray(goTo) ? goTo : [goTo];

	// Get player position for spawning vehicle nearby
	const playerPos = mp.players.local.position;
	const playerHeading = mp.players.local.getHeading ? mp.players.local.getHeading() : mp.players.local.heading || 0;
	const rad = (playerHeading * Math.PI) / 180;
	let distance = 150;
	let spawnPos = new mp.Vector3(playerPos.x + 5, playerPos.y + 5, playerPos.z);

	for (let i = 0; i < 8; i += 1) {
		const offset = {
			x: playerPos.x + Math.sin(rad) * distance,
			y: playerPos.y + Math.cos(rad) * distance,
			z: playerPos.z,
		};
		try {
			const node = mp.game.pathfind.getClosestVehicleNode(offset.x, offset.y, offset.z, 1, 3.0, 0.0);
			if (node) {
				spawnPos = new mp.Vector3(node.x, node.y, node.z);
				break;
			}
		} catch (e) {
			// ignore
		}
		distance += 75;
	}

	// Create vehicle (you might want to pass this as parameter or spawn server-side)
	mp.events.callRemote('waymo:spawnVehicle', JSON.stringify({
		position: spawnPos,
		comeAt: comeAtArray,
		goTo: goToArray,
		waitForPassenger,
		model: options?.model,
		driveSpeed: options?.driveSpeed
	}));
};

Core.callWaymo = callWaymo;

mp.events.add('waymo:findSpawnLocation', (comeAtJson: string, goToJson: string) => {
	const comeAtArray: Vector3[] = JSON.parse(comeAtJson);
	const goToArray: Vector3[] = JSON.parse(goToJson);

	// Get player position to find spawn location at 1000m away
	const playerPos = mp.players.local.position;

	// Try to find a road node around 150m from player
	let spawnNode = null;
	const baseDistance = 150; // Target distance from player
	const tolerance = 50; // Allow ±50m tolerance
	const minSeparation = 25;

	// Generate random angles to search in different directions
	const angles = [0, 45, 90, 135, 180, 225, 270, 315];
	const shuffledAngles = angles.sort(() => Math.random() - 0.5);

	for (let pass = 0; pass < 3 && !spawnNode; pass += 1) {
		const targetDistance = baseDistance + pass * 50 + Math.floor(Math.random() * 40);
		for (const angle of shuffledAngles) {
			const radians = angle * (Math.PI / 180);
			const searchX = playerPos.x + Math.cos(radians) * targetDistance;
			const searchY = playerPos.y + Math.sin(radians) * targetDistance;

			const testNode = mp.game.pathfind.getClosestVehicleNodeWithHeading(
				searchX,
				searchY,
				playerPos.z,
				0, // nodeType: 0
				tolerance,
				0 // flags
			);

			if (testNode && testNode.outPosition) {
				const actualDistance = mp.game.system.vdist(
					playerPos.x, playerPos.y, playerPos.z,
					testNode.outPosition.x, testNode.outPosition.y, testNode.outPosition.z
				);
				const farEnough = !lastWaymoSpawnPos
					|| mp.game.system.vdist(
						lastWaymoSpawnPos.x, lastWaymoSpawnPos.y, lastWaymoSpawnPos.z,
						testNode.outPosition.x, testNode.outPosition.y, testNode.outPosition.z
					) >= minSeparation;

				if (actualDistance >= targetDistance - tolerance && actualDistance <= targetDistance + tolerance && farEnough) {
					spawnNode = testNode;
					break;
				}
			}
		}
	}

	if (spawnNode && spawnNode.outPosition) {
		// Use the road node position and heading
		lastWaymoSpawnPos = new mp.Vector3(spawnNode.outPosition.x, spawnNode.outPosition.y, spawnNode.outPosition.z);
		mp.events.callRemote('waymo:spawnVehicle', JSON.stringify({
			position: spawnNode.outPosition,
			heading: spawnNode.outHeading || 0,
			comeAt: comeAtArray,
			goTo: goToArray,
			waitForPassenger: true
		}));
	} else {
		// Fallback if no suitable road found at 1000m
		const fallbackDistance = 1000;
		const fallbackPos = new mp.Vector3(
			playerPos.x + fallbackDistance,
			playerPos.y,
			playerPos.z
		);
		mp.events.callRemote('waymo:spawnVehicle', JSON.stringify({
			position: fallbackPos,
			heading: 0,
			comeAt: comeAtArray,
			goTo: goToArray,
			waitForPassenger: true
		}));
	}
});

mp.events.add('waymo:addComeAt', (x: number, y: number, z: number) => {
	// Find closest road node for comeAt position
	const roadNode = mp.game.pathfind.getClosestVehicleNodeWithHeading(
		x, y, z,
		1, // nodeType: 1 for normal road nodes
		2.0, // search radius
		0 // flags
	);

	if (roadNode && roadNode.outPosition) {
		mp.events.callRemote('waymo:comeAtProcessed',
			x, y, z
		);
	} else {
		// Fallback to original position
		mp.events.callRemote('waymo:comeAtProcessed', x, y, z);
	}
});

mp.events.add('waymo:addGoTo', (x: number, y: number, z: number) => {
	// Find closest road node for goTo position
	const roadNode = mp.game.pathfind.getClosestVehicleNodeWithHeading(
		x, y, z,
		1, // nodeType: 1 for normal road nodes
		2.0, // search radius
		0 // flags
	);

	if (roadNode && roadNode.outPosition) {
		mp.events.callRemote('waymo:goToProcessed',
			x, y, z
		);
	} else {
		// Fallback to original position
		mp.events.callRemote('waymo:goToProcessed', x, y, z);
	}
});

mp.events.add('waymo:vehicleSpawned', (vehicleId: number, driverId: number, comeAtJson: string, goToJson: string, waitForPassenger: boolean, driveSpeed?: number) => {
	// Guard: Don't re-process if this vehicle is already in an active route
	if (activeWaymoRoutes.has(vehicleId)) {
		return;
	}

	const comeAtArray: Vector3[] = JSON.parse(comeAtJson);
	const goToArray: Vector3[] = JSON.parse(goToJson);

	// Reserve this vehicle ID immediately to prevent duplicate processing
	activeWaymoRoutes.set(vehicleId, null as any);

	let attempts = 0;
	const maxAttempts = 20;
	const trySetup = () => {
		const vehicle = mp.vehicles.atRemoteId(vehicleId);
		const driver = mp.peds.atRemoteId(driverId);
		if (!vehicle || !driver) {
			attempts += 1;
			if (attempts < maxAttempts) setTimeout(trySetup, 500);
			else {
				// Cleanup reservation if setup failed
				activeWaymoRoutes.delete(vehicleId);
			}
			return;
		}

		try {
			(vehicle as any).setAlpha?.(0);
		} catch (e) {
			// ignore
		}
		try {
			(driver as any).setAlpha?.(0);
			driver.setVisible(false, false);
		} catch (e) {
			// ignore
		}
		try {
			mp.game.entity.freezePosition(vehicle.handle, true);
			mp.game.entity.freezePosition(driver.handle, true);
		} catch (e) {
			// ignore
		}

		const playerPos = mp.players.local.position;
		let spawnPos = playerPos;
		let spawnHeading = mp.players.local.heading;

		// Find a road node around 50m away (much closer to prevent streaming issues)
		let foundNode = false;
		const angles = [0, 45, 90, 135, 180, 225, 270, 315];
		const shuffled = angles.sort(() => Math.random() - 0.5);

		for (const angle of shuffled) {
			const rad = (angle * Math.PI) / 180;
			const distance = 40 + Math.random() * 20; // 40-60m range
			const searchX = playerPos.x + Math.cos(rad) * distance;
			const searchY = playerPos.y + Math.sin(rad) * distance;

			try {
				const node = mp.game.pathfind.getClosestVehicleNodeWithHeading(
					searchX,
					searchY,
					playerPos.z,
					0,
					50.0,
					0
				);
				if (node && node.outPosition) {
					const actualDist = mp.game.system.vdist(
						playerPos.x, playerPos.y, playerPos.z,
						node.outPosition.x, node.outPosition.y, node.outPosition.z
					);
					// Only use if within reasonable range
					if (actualDist >= 35 && actualDist <= 80) {
						spawnPos = node.outPosition;
						spawnHeading = node.outHeading || spawnHeading;
						foundNode = true;
						break;
					}
				}
			} catch (e) {
				// ignore
			}
		}

		if (!foundNode) {
			// Fallback: try closest node to player
			try {
				const node = mp.game.pathfind.getClosestVehicleNodeWithHeading(
					playerPos.x,
					playerPos.y,
					playerPos.z,
					0,
					100.0,
					0
				);
				if (node && node.outPosition) {
					spawnPos = node.outPosition;
					spawnHeading = node.outHeading || spawnHeading;
				}
			} catch (e) {
				// ignore
			}
		}

		setTimeout(() => {
			mp.events.callRemote('waymo:applySpawn', vehicleId, driverId, JSON.stringify({
				x: spawnPos.x,
				y: spawnPos.y,
				z: spawnPos.z,
			}), spawnHeading);
		}, 1500);

		setTimeout(() => {
			try {
				mp.game.entity.freezePosition(vehicle.handle, false);
				mp.game.entity.freezePosition(driver.handle, false);
			} catch (e) {
				// ignore
			}
			try {
				(vehicle as any).setAlpha?.(255);
			} catch (e) {
				// ignore
			}
			try {
				(driver as any).setAlpha?.(255);
				driver.setVisible(false, false);
			} catch (e) {
				// ignore
			}

			// Prevent vehicle from being cleaned up when far away
			try {
				mp.game.entity.setAsMissionEntity(vehicle.handle, true, true);
				mp.game.entity.setAsMissionEntity(driver.handle, true, true);
				mp.game.invoke('0x0DC7CABAB1E9B67E', vehicle.handle, true); // SET_ENTITY_LOAD_COLLISION_FLAG
				mp.game.invoke('0x0DC7CABAB1E9B67E', driver.handle, true);
			} catch (e) {
				// ignore
			}

			setTimeout(() => {
				// Warp ped into driver seat
				mp.game.ped.setIntoVehicle(driver.handle, vehicle.handle, -1);
				driver.taskWarpIntoVehicle(vehicle.handle, -1);

				driver.setVisible(false, false);

				// Prevent driver from being dragged out or jacked
				mp.game.ped.setCanBeDraggedOut(driver.handle, false);
				mp.game.ped.setStayInVehicleWhenJacked(driver.handle, true);

				// Keep task even when player is far
				try {
					mp.game.invoke('0x971D38760FBC02EF', driver.handle, true); // SET_PED_KEEP_TASK
				} catch (e) {
					// ignore
				}

				setTimeout(() => {
					// Start route
					const route: WaymoRoute = {
						vehicle,
						driver,
						comeAt: comeAtArray,
						goTo: goToArray,
						waitForPassenger,
						currentComeAtIndex: 0,
						currentGoToIndex: 0,
						isGoingToComeAt: true,
						driveSpeed: typeof driveSpeed === 'number' ? driveSpeed : DRIVE_SPEED,
						isWandering: false,
						isFading: false,
						alpha: 255,
						hadPassenger: false,
						hasArrived: false,
						pickupArrived: false,
						destinationArrived: false,
						lastPositionCheck: vehicle.position,
						lastPositionCheckTime: Date.now(),
						stuckCheckCount: 0,
						destinationColshape: undefined
					};

					activeWaymoRoutes.set(vehicleId, route); startWaymoRoute(route);
				}, 500);
			}, 2000);
		}, 250);
	};

	trySetup();
});
function enterVehicleAsPassenger(vehicle: any) {
	// 1. Validate that the vehicle exists and is valid
	if (!vehicle || !mp.vehicles.exists(vehicle)) {
		mp.console.logError("enterVehicleAsPassenger: Vehicle does not exist or is invalid.");
		return;
	}

	// 2. Find first free seat (starting from passenger seats)
	const maxSeats = vehicle.getMaxNumberOfPassengers();
	let freeSeat = -1;

	// Start from seat 0 (front passenger), skip -1 (driver)
	for (let seat = 0; seat < maxSeats; seat++) {
		try {
			const occupant = mp.game.invoke('0xBB40DD2270B65366', vehicle.handle, seat);
			if (occupant === 0) {
				freeSeat = seat;
				break;
			}
		} catch (e) {
			// ignore
		}
	}

	if (freeSeat === -1) {
		mp.console.logError("enterVehicleAsPassenger: No free seats available.");
		return;
	}

	// 3. Define task parameters
	const timeout = 10000; // Time in ms to try reaching the car before giving up
	const speed = 2.0;     // 1.0 = Walk, 2.0 = Run
	const flag = 1;        // 1 = Normal entry, 3 = Teleport into vehicle (optional)

	// 4. Task the local player to enter the free seat
	mp.players.local.taskEnterVehicle(
		vehicle.handle,
		timeout,
		freeSeat,
		speed,
		flag,
		0
	);

	mp.players.local.taskWarpIntoVehicle(vehicle.handle, freeSeat);
}
const startWaymoRoute = (route: WaymoRoute) => {
	const destRaw = route.isGoingToComeAt
		? route.comeAt[route.currentComeAtIndex]
		: route.goTo[route.currentGoToIndex];

	// Start driving task with long-range flag
	mp.game.task.vehicleDriveToCoordLongrange(route.driver.handle, route.vehicle.handle, destRaw.x, destRaw.y, destRaw.z, 30, 786603, 10)


	route.driver.setDriverAbility(1.0);
	route.driver.setDriverAggressiveness(0.0);

	// Monitor passenger entry/exit only
	const renderHandler = () => {
		if (!route.vehicle || !mp.vehicles.exists(route.vehicle)) {
			mp.events.remove('render', renderHandler);
			activeWaymoRoutes.delete(route.vehicle.remoteId);
			return;
		}

		const localPlayer = mp.players.local;
		const isInVehicle = localPlayer.vehicle && localPlayer.vehicle === route.vehicle;
		const isDriver = isInVehicle && route.vehicle.getPedInSeat(-1) === localPlayer.handle;

		const isPassenger = isInVehicle && !isDriver;
		try {
			const driverPed = route.vehicle.getPedInSeat(-1);
			if (!driverPed || driverPed !== route.driver.handle) {
				mp.game.ped.setIntoVehicle(route.driver.handle, route.vehicle.handle, -1);
				route.driver.taskWarpIntoVehicle(route.vehicle.handle, -1);
			}
		} catch (e) {
			// ignore
		}
		const playerPos = localPlayer.position;
		const vehPos = route.vehicle.position;
		const distanceFromPlayer = mp.game.system.vdist(
			playerPos.x, playerPos.y, playerPos.z,
			vehPos.x, vehPos.y, vehPos.z
		);

		// Check if vehicle is stuck (hasn't moved in a while) AND is far away
		if (!route.hadPassenger && !route.pickupArrived && route.isGoingToComeAt) {
			const now = Date.now();
			const timeSinceLastCheck = now - (route.lastPositionCheckTime || now);

			// Check every 10 seconds
			if (timeSinceLastCheck > 10000) {
				const lastPos = route.lastPositionCheck || vehPos;
				const distanceMoved = mp.game.system.vdist(
					lastPos.x, lastPos.y, lastPos.z,
					vehPos.x, vehPos.y, vehPos.z
				);

				// If vehicle hasn't moved more than 5m and is far away (>150m)
				if (distanceMoved < 5 && distanceFromPlayer > 150) {
					route.stuckCheckCount = (route.stuckCheckCount || 0) + 1;

					// If stuck 3 times in a row (30 seconds), fail the ride
					if (route.stuckCheckCount >= 3) {
						// Notify phone app of failure
						try {
							mp.events.call('phone:vaymo:failed');
						} catch (e) {
							// ignore
						}

						// Request refund from server
						try {
							mp.events.callRemote('waymo:rideFailed');
						} catch (e) {
							// ignore
						}

						// Clean up vehicle
						if (mp.peds.exists(route.driver)) route.driver.destroy();
						if (mp.vehicles.exists(route.vehicle)) route.vehicle.destroy();
						activeWaymoRoutes.delete(route.vehicle.remoteId);
						mp.events.remove('render', renderHandler);
						return;
					}
				} else {
					// Vehicle is moving, reset counter
					route.stuckCheckCount = 0;
				}

				route.lastPositionCheck = new mp.Vector3(vehPos.x, vehPos.y, vehPos.z);
				route.lastPositionCheckTime = now;
			}
		}
		const pickup = route.comeAt[route.currentComeAtIndex];
		const distanceToPickup = pickup
			? mp.game.system.vdist(vehPos.x, vehPos.y, vehPos.z, pickup.x, pickup.y, pickup.z)
			: 9999;

		if (route.isGoingToComeAt && !route.pickupArrived && distanceToPickup <= 20) {
			route.pickupArrived = true;
			route.driver.clearTasks();

			route.driver.setMaxSpeed(0.0);
			route.driver.taskVehicleTempAction(route.vehicle.handle, 27, 1000); // WAIT_FOR_PASSENGER

			notifyVaymo('Vaymo', 'Mașina a ajuns la tine');
		}

		// Auto-enter when player is close enough to the vehicle
		if (route.pickupArrived && !isInVehicle && !route.hadPassenger) {
			const distToCar = mp.game.system.vdist(
				playerPos.x, playerPos.y, playerPos.z,
				vehPos.x, vehPos.y, vehPos.z
			);

			if (distToCar <= 3) {
				enterVehicleAsPassenger(route.vehicle);
			}
		}

		// Check if passenger entered
		if (!route.hadPassenger && isPassenger) {
			route.hadPassenger = true;
			route.isGoingToComeAt = false;

			// Create destination colshape (25m radius)
			const destRaw = route.goTo[route.currentGoToIndex];
			if (destRaw && !route.destinationColshape) {
				try {
					route.destinationColshape = mp.colshapes.newSphere(destRaw.x, destRaw.y, destRaw.z, 20.0);
				} catch (e) {
					// ignore
				}
			}

			// Clear wander task
			mp.game.task.vehicleDriveToCoordLongrange(
				route.driver.handle,
				route.vehicle.handle,
				destRaw.x, destRaw.y, destRaw.z,
				route.driveSpeed,
				DRIVE_STYLE,
				10
			);
			route.lastDriveTaskAt = Date.now();
		}

		if (route.hadPassenger && isPassenger && !route.destinationArrived && !route.isGoingToComeAt) {
			try {
				mp.game.vehicle.setEngineOn(route.vehicle.handle, true, true, false);
			} catch (e) {
				// ignore
			}
			const now = Date.now();
			if (!route.lastDriveTaskAt || now - route.lastDriveTaskAt > 3000) {
				const destRaw = route.goTo[route.currentGoToIndex];
				try {
					mp.game.task.vehicleDriveToCoordLongrange(
						route.driver.handle,
						route.vehicle.handle,
						destRaw.x, destRaw.y, destRaw.z,
						route.driveSpeed,
						DRIVE_STYLE,
						10
					);
					route.lastDriveTaskAt = now;
				} catch (e) {
					// ignore
				}
			}
		}

		// Check if passenger exited
		if (route.hadPassenger && !isInVehicle && !route.isWandering && !route.destinationArrived) {
			route.destinationArrived = true;
			try {
				mp.events.call('phone:vaymo:finished');
			} catch (e) {
				// ignore
			}
			route.isWandering = true;
			mp.game.ai.taskVehicleDriveWander(route.driver.handle, route.vehicle.handle, route.driveSpeed, DRIVE_STYLE);
		}

		// Destination arrival is now handled by colshape enter event
		if (false) {
			// Old distance-based check removed
			try {
				mp.events.call('phone:vaymo:finished');
			} catch (e) {
				// ignore
			}
			notifyVaymo('Vaymo', 'Ai ajuns la destinație');
			route.isWandering = true;
			startWanderAndFade(route);
		}

		// Handle fade out when wandering
		if (route.isWandering && !route.isFading) {
			const distance = mp.game.system.vdist(
				playerPos.x, playerPos.y, playerPos.z,
				vehPos.x, vehPos.y, vehPos.z
			);

			if (distance > 100) {
				route.isFading = true;
			}
		}

		if (route.isFading) {
			route.alpha = Math.max(0, (route.alpha || 255) - 2);
			route.vehicle.setAlpha(Math.floor(route.alpha));

			if (route.alpha <= 0) {
				mp.events.remove('render', renderHandler);
				if (mp.peds.exists(route.driver)) {
					route.driver.destroy();
				}
				if (mp.vehicles.exists(route.vehicle)) {
					route.vehicle.destroy();
				}
				activeWaymoRoutes.delete(route.vehicle.remoteId);
				return;
			}
		}
	};

	mp.events.add('render', renderHandler);
};

// Start wander behavior and fade monitoring
const startWanderAndFade = (route: WaymoRoute) => {
	route.driver.clearTasks()
	route.driver.taskWanderStandard(0, 1);
	route.driver.taskVehicleDriveWander(route.vehicle.handle, 30, DRIVE_STYLE);
	const fadeHandler = () => {
		if (!route.vehicle || !mp.vehicles.exists(route.vehicle)) {
			mp.events.remove('render', fadeHandler);
			activeWaymoRoutes.delete(route.vehicle.remoteId);
			return;
		}

		// If wandering, check distance and start fading if > 300m
		if (route.isWandering && !route.isFading) {
			const playerPos = mp.players.local.position;
			const vehPos = route.vehicle.position;
			const distance = mp.game.system.vdist(
				playerPos.x, playerPos.y, playerPos.z,
				vehPos.x, vehPos.y, vehPos.z
			);

			if (distance > 100) {
				route.isFading = true;
			}
		}

		// Handle fade out
		if (route.isFading) {
			route.alpha = Math.max(0, (route.alpha || 255) - 2);
			route.vehicle.setAlpha(Math.floor(route.alpha));

			if (route.alpha <= 0) {
				// Delete vehicle and driver
				mp.events.remove('render', fadeHandler);
				if (mp.peds.exists(route.driver)) {
					route.driver.destroy();
				}
				if (mp.vehicles.exists(route.vehicle)) {
					route.vehicle.destroy();
				}
				activeWaymoRoutes.delete(route.vehicle.remoteId);
				return;
			}
		}
	};
	mp.events.add('render', fadeHandler);
};

// Handle player leaving vehicle
mp.events.add('playerLeaveVehicle', (vehicle: VehicleMp) => {
	// Find if this is a Waymo vehicle
	for (const [_, route] of activeWaymoRoutes) {
		if (route.vehicle === vehicle && route.hadPassenger && !route.isWandering) {
			route.isWandering = true;
			mp.game.ai.taskVehicleDriveWander(route.driver.handle, route.vehicle.handle, route.driveSpeed, DRIVE_STYLE);
			startWanderAndFade(route);
			break;
		}
	}
});

mp.events.add('startAutonomousDrive', (vehicle) => {
	// Destination coordinates
	let destX = -1033.761962890625;
	let destY = -2728.920166015625;
	let destZ = 20.132463455200195;

	vehicle = mp.vehicles.atRemoteId(vehicle) as VehicleMp;

	// Spawn the ped at ground level near the vehicle
	let offsetPosition = new mp.Vector3(
		vehicle.position.x + 2.0,
		vehicle.position.y,
		vehicle.position.z + 1
	);
	let driver = mp.peds.new(mp.game.joaat('a_m_y_hipster_02'), offsetPosition, 0, 0);

	// Unlock vehicle doors
	setTimeout(() => {

		// Warp ped into driver seat
		mp.game.ped.setIntoVehicle(driver.handle, vehicle.handle, -1);
		mp.game.ped.setIntoVehicle(driver.handle, vehicle.handle, 0);

		driver.taskWarpIntoVehicle(vehicle.handle, -1);
		driver.taskWarpIntoVehicle(vehicle.handle, 0);


		// Make ped invisible
		driver.setVisible(false, false);
		driver.setInvincible(true);

		// Wait for ped to be seated, then give drive task
		setTimeout(() => {
			// Give the drive task with long-range flag
			mp.game.task.vehicleDriveToCoord(
				driver.handle,
				vehicle.handle,
				destX,
				destY,
				destZ,
				DRIVE_SPEED,
				1,
				vehicle.model,
				DRIVE_STYLE,
				8,
				0
			);

			driver.setDriverAbility(1.0);
			driver.setDriverAggressiveness(0.0);
		}, 5000);
	}, 400);
});

// Core area free check — called by server, runs client-side checks, responds back
mp.events.add('Core:IsAreaFree', (x: number, y: number, z: number, radius: number, callbackEvent: string) => {
	const pos = new mp.Vector3(x, y, z);
	let free = true;

	if (free) mp.vehicles.forEachInRange(pos, radius, () => { free = false; });
	if (free) mp.peds.forEachInRange(pos, radius, () => { free = false; });
	if (free) mp.objects.forEachInRange(pos, radius, () => { free = false; });
	if (free) {
		mp.players.forEachInRange(pos, radius, (player: PlayerMp) => {
			if (player !== mp.players.local) free = false;
		});
	}

	mp.events.callRemote(callbackEvent, free);
});
