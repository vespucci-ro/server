import { NUI } from "../nui/browser";

// --- State ---
let currentRide: {
    ped: PedMp | null;
    pedId: number;
    destination: { x: number, y: number, z: number };
    pickupBlip: BlipMp | null;
    destBlip: BlipMp | null;
    distanceTraveled: number;
    lastPosition: Vector3 | null;
    rideActive: boolean;
    maxAllowedDistance: number;
} | null = null;

const RATE_PER_KM = 600.50;
const BASE_FARE = 100.50;
const MAX_PATH_MULTIPLIER = 1.5; // Maximum allowable extra distance over straight line
const ALLOWED_TAXI_MODELS = new Set<number>([
    mp.game.joaat('taxi'),
    mp.game.joaat('priustaxi')
]);

function isAllowedTaxiVehicle(vehicle: VehicleMp | null): vehicle is VehicleMp {
    return Boolean(vehicle && ALLOWED_TAXI_MODELS.has(Number(vehicle.model)));
}

function getFreePassengerSeat(vehicle: VehicleMp): number {
    const passengerSeats = [0, 1, 2];
    for (const seat of passengerSeats) {
        try {
            const pedInSeat = vehicle.getPedInSeat(seat);
            if (!pedInSeat || pedInSeat === 0) return seat;
        } catch (e) {
            // ignore seat read failures
        }
    }

    // Fallback to front passenger if all appear occupied.
    return 0;
}

// --- Ped Spawning Handler ---
mp.events.add('taxi:spawnCustomer', (pedId: number, x: number, y: number, z: number, heading: number, pedModel: string, scenario: string) => {
    // Find the ped by remote ID
    const ped = mp.peds.atRemoteId(pedId);

    if (!ped) {
        mp.console.logInfo(`[Taxi] Ped ${pedId} not found yet, retrying...`);
        setTimeout(() => {
            mp.events.call('taxi:spawnCustomer', pedId, x, y, z, heading, pedModel, scenario);
        }, 100);
        return;
    }

    // Apply scenario after a short delay to ensure ped is ready
    setTimeout(() => {
        if (ped && ped.handle) {
            mp.game.ai.taskStartScenarioInPlace(ped.handle, scenario, 0, true);

            // Make ped look around occasionally
            mp.game.invoke('0x971D38760FBC02EF', ped.handle, mp.players.local.handle, -1); // SET_PED_KEEP_TASK
        }
    }, 500);

    // Create pickup blip
    const pickupBlip = mp.blips.new(1, new mp.Vector3(x, y, z), {
        name: 'Taxi Customer',
        color: 5, // Yellow
        scale: 0.8,
        shortRange: false
    });

    // Set waypoint
    mp.game.ui.setBlipRoute(pickupBlip.handle, true);
    mp.game.ui.setBlipRouteColour(pickupBlip.handle, 5);

    currentRide = {
        ped,
        pedId,
        destination: { x: 0, y: 0, z: 0 }, // Will be set when ped enters
        pickupBlip,
        destBlip: null,
        distanceTraveled: 0,
        lastPosition: null,
        rideActive: false,
        maxAllowedDistance: 0
    };

    // Start proximity check
    checkProximity();
});

// --- Proximity Check ---
function checkProximity() {
    if (!currentRide || !currentRide.ped) return;

    const checkInterval = setInterval(() => {
        if (!currentRide || !currentRide.ped || currentRide.rideActive) {
            clearInterval(checkInterval);
            return;
        }

        const player = mp.players.local;
        const vehicle = player.vehicle;

        // Check if player is in an allowed taxi job vehicle.
        if (isAllowedTaxiVehicle(vehicle)) {
            const pedPos = currentRide.ped.position;
            const vehPos = vehicle.position;
            const dist = mp.game.system.vdist(pedPos.x, pedPos.y, pedPos.z, vehPos.x, vehPos.y, vehPos.z);

            // If within 5 meters, make ped enter
            if (dist < 5.0) {
                clearInterval(checkInterval);
                makePedEnterVehicle(vehicle);
            }
        }
    }, 500);
}

// --- Make Ped Enter Vehicle ---
function makePedEnterVehicle(vehicle: VehicleMp) {
    if (!currentRide || !currentRide.ped) return;

    const ped = currentRide.ped;
    const seat = getFreePassengerSeat(vehicle);

    // Clear any existing tasks
    mp.game.ai.clearPedTasksImmediately(ped.handle);

    // Task ped to enter a currently free passenger seat.
    //@ts-ignore
    mp.game.ai.taskEnterVehicle(ped.handle, vehicle.handle, 5000, seat, 2.0, 1, "");

    // Make ped say something
    playPedVoiceLine(ped, "GENERIC_HI", "SPEECH_PARAMS_FORCE");

    // Remove pickup blip
    if (currentRide.pickupBlip) {
        currentRide.pickupBlip.destroy();
        currentRide.pickupBlip = null;
    }

    // Wait for ped to enter, then start ride
    setTimeout(() => {
        try {
            const pedInSeat = vehicle.getPedInSeat(seat);
            if (!pedInSeat || pedInSeat !== ped.handle) {
                // Fallback for pathfinding hiccups near parked vehicles.
                ped.taskWarpIntoVehicle(vehicle.handle, seat);
            }
        } catch (e) {
            // ignore
        }
        startRide(vehicle);
    }, 3000);
}

// --- Start Ride ---
function startRide(vehicle: VehicleMp) {
    if (!currentRide) return;

    currentRide.rideActive = true;
    currentRide.lastPosition = vehicle.position;

    // Request random destination from server
    mp.events.callRemote('taxi:requestDestination');
}

// --- Receive Destination ---
mp.events.add('taxi:setDestination', (x: number, y: number, z: number) => {
    if (!currentRide) return;

    currentRide.destination = { x, y, z };

    // Calculate max allowed distance based on straight line * multiplier
    const player = mp.players.local;
    if (player.vehicle) {
        const initDist = mp.game.system.vdist(player.vehicle.position.x, player.vehicle.position.y, player.vehicle.position.z, x, y, z);
        currentRide.maxAllowedDistance = (initDist / 1000) * MAX_PATH_MULTIPLIER;
    } else {
        currentRide.maxAllowedDistance = 15.0; // Fallback 15km
    }

    // Create destination blip
    currentRide.destBlip = mp.blips.new(1, new mp.Vector3(x, y, z), {
        name: 'Taxi Destination',
        color: 2, // Green
        scale: 0.8,
        shortRange: false
    });

    // Set waypoint
    mp.game.ui.setNewWaypoint(x, y);

    // Show taxi meter
    NUI.call('taxi:startMeter', RATE_PER_KM, BASE_FARE);

    // Start distance tracking
    trackDistance();

    // Start destination check
    checkArrival();
});

// --- Track Distance ---
// Tracks how much closer the player gets to the destination each second.
// Only counts distance when moving TOWARD the destination (anti-abuse).
function trackDistance() {
    if (!currentRide || !currentRide.rideActive) return;

    const player = mp.players.local;
    const vehicle = player.vehicle;
    if (!vehicle) return;

    const dest = currentRide.destination;
    const initPos = vehicle.position;
    let minDistToDest = mp.game.system.vdist(initPos.x, initPos.y, initPos.z, dest.x, dest.y, dest.z);

    const interval = setInterval(() => {
        if (!currentRide || !currentRide.rideActive) {
            clearInterval(interval);
            return;
        }

        const veh = mp.players.local.vehicle;
        if (!veh) return;

        const pos = veh.position;
        const d = currentRide.destination;
        const curDistToDest = mp.game.system.vdist(pos.x, pos.y, pos.z, d.x, d.y, d.z);

        // Only count if getting closer than we've ever been
        if (curDistToDest < minDistToDest) {
            const covered = minDistToDest - curDistToDest;
            let newTotalDist = currentRide.distanceTraveled + (covered / 1000); // Convert to km

            // Apply hard cap
            if (newTotalDist > currentRide.maxAllowedDistance) {
                newTotalDist = currentRide.maxAllowedDistance;
            }

            currentRide.distanceTraveled = newTotalDist;
            NUI.call('taxi:updateDistance', currentRide.distanceTraveled);
            minDistToDest = curDistToDest; // Update the new minimum distance
        }

    }, 1000);
}

// --- Check Arrival ---
function checkArrival() {
    if (!currentRide || !currentRide.rideActive) return;

    const checkInterval = setInterval(() => {
        if (!currentRide || !currentRide.rideActive) {
            clearInterval(checkInterval);
            return;
        }

        const player = mp.players.local;
        const vehicle = player.vehicle;

        if (!vehicle) {
            clearInterval(checkInterval);
            endRide(false);
            return;
        }

        const dest = currentRide.destination;
        const vehPos = vehicle.position;
        const distToDest = mp.game.system.vdist(vehPos.x, vehPos.y, vehPos.z, dest.x, dest.y, dest.z);

        // Within 50 meters of destination
        if (distToDest < 50.0) {
            // Check if vehicle is stopped (speed < 2 km/h)
            const speed = vehicle.getSpeed() * 3.6;

            if (speed < 2.0) {
                clearInterval(checkInterval);
                makePedExit();
            }
        }
    }, 500);
}

// --- Make Ped Exit ---
function makePedExit() {
    if (!currentRide || !currentRide.ped) return;

    const ped = currentRide.ped;

    // Make ped say goodbye
    playPedVoiceLine(ped, "GENERIC_BYE", "SPEECH_PARAMS_FORCE");

    // Task ped to leave vehicle
    mp.game.ai.taskLeaveVehicle(ped.handle, 0, 0);

    // Wait a bit then wander off
    setTimeout(() => {
        if (ped && ped.handle) {
            mp.game.ai.taskWanderStandard(ped.handle, 10.0, 10);
        }
    }, 2000);

    // End ride after ped exits
    setTimeout(() => {
        endRide(true);
    }, 3000);
}

// --- End Ride ---
function endRide(completed: boolean) {
    if (!currentRide) return;

    // Clean up blips
    if (currentRide.destBlip) {
        currentRide.destBlip.destroy();
        currentRide.destBlip = null;
    }

    // Calculate fare
    const fare = completed ? BASE_FARE + (currentRide.distanceTraveled * RATE_PER_KM) : 0;

    // Hide meter
    NUI.call('taxi:endMeter');

    // Send reward to server
    if (completed) {
        mp.events.callRemote('taxi:completeRide', Math.floor(fare));
    }

    // Clear current ride
    currentRide = null;
}

// --- Stop Job Handler ---
mp.events.add('job:taxi:stop', () => {
    if (currentRide) {
        if (currentRide.pickupBlip) currentRide.pickupBlip.destroy();
        if (currentRide.destBlip) currentRide.destBlip.destroy();
        currentRide = null;
    }
    NUI.call('taxi:endMeter');
});

// --- Voice Line Helper ---
function playPedVoiceLine(ped: PedMp, voiceName: string, params: string) {
    if (!ped || !ped.handle) return;

    mp.game.audio.playPedAmbientSpeechNative(ped.handle, voiceName, params, 0);
}
