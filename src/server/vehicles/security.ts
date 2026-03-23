import { InventoryManager } from "../inventory";
import { isMemberOfFactionId } from "../factions";
import { Core } from "../core";

function hasUsableFuel(vehicle: VehicleMp): boolean {
    const fuelLevel = Number(vehicle.getVariable('fuelLevel'));
    return Number.isFinite(fuelLevel) ? fuelLevel > 0 : true;
}

// Check if player has car key for vehicle
export function hasCarKey(player: PlayerMp, plate: string): boolean {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory) return false;

    const hasKey = inventory.items.some((item: any) =>
        item &&
        item.name === 'carkeys2' &&
        item.metadata &&
        item.metadata.plate === plate
    );

    return hasKey;
}

// 1. Toggle Lock (Preserved)
mp.events.addProc('vehicle:toggleLock', async (player: PlayerMp) => {
    const vehicle = player.vehicle ? player.vehicle : getClosestVehicle(player.position, 5.0);
    if (!vehicle) return { success: false, message: "No vehicle found" };

    const plate = vehicle.numberPlate?.trim();
    if (!plate) return { success: false, message: "Invalid vehicle" };

    const hasKey = hasCarKey(player, plate);
    const isAdmin = plate.toUpperCase() === 'ADMIN';
    const isJobVehicle = !!vehicle.getVariable('isJobVehicle');

    let hasFactionAccess = false;
    const factionId = vehicle.getVariable('factionId');
    if (factionId) {
        const playerData = await Core.GetPlayerData(player);
        if (playerData) {
            hasFactionAccess = await isMemberOfFactionId(factionId as number, playerData.id);
        }
    }

    if (!isAdmin && !hasKey && !hasFactionAccess && !isJobVehicle) {
        return { success: false, message: "You don't have the keys" };
    }

    const isLocked = !!vehicle.getVariable('locked');
    const newState = !isLocked;

    vehicle.setVariable('locked', newState);
    vehicle.locked = newState;

    mp.players.callInRange(vehicle.position, 50, 'client:vehicleLockEffect', [vehicle.id, newState]);

    return {
        success: true,
        message: newState ? "Vehicle Locked" : "Vehicle Unlocked",
        state: newState
    };
});

// 2. Toggle Engine
mp.events.addProc('vehicle:toggleEngine', async (player: PlayerMp) => {
    let vehicle: VehicleMp | null = player.vehicle;
    let isInside = true;

    if (!vehicle) {
        vehicle = getClosestVehicle(player.position, 5.0);
        isInside = false;
    }

    if (!vehicle) return { success: false, message: "No vehicle found" };

    const plate = vehicle.numberPlate?.trim();
    if (!plate) return { success: false, message: "Invalid vehicle" };

    const isAdmin = plate.toUpperCase() === 'ADMIN';
    const isJobVehicle = !!vehicle.getVariable('isJobVehicle');

    console.log(`[DEBUG] ToggleEngine - Plate: ${plate} | IsAdmin: ${isAdmin} | IsInside: ${isInside} | IsJobVehicle: ${isJobVehicle}`);

    if (!isAdmin && !isJobVehicle) {
        if (player.vehicle !== vehicle) {
            console.log(`[DEBUG] Blocked: Not inside non-admin vehicle`);
            return { success: false, message: "You must be in the vehicle" };
        }

        if (player.dist(vehicle.position) > 10.0) return { success: false, message: "Too far from vehicle" };

        let isDriver = false;
        if (vehicle.getOccupant(0) === player) isDriver = true;

        if (!isDriver) return { success: false, message: "You must be the driver" };
    } else {
        console.log(`[DEBUG] Bypassing checks for ADMIN/JOB vehicle`);
    }

    const hasKey = hasCarKey(player, plate);
    let hasFactionAccess = false;

    const factionId = vehicle.getVariable('factionId');
    const playerData = await Core.GetPlayerData(player);

    console.log(`[DEBUG] ToggleEngine - Plate: ${plate} | IsAdmin: ${isAdmin} | HasKey: ${hasKey} | FactionID: ${factionId} | PlayerID: ${player.id} | DBID: ${playerData?.id}`);

    if (factionId && playerData) {
        hasFactionAccess = await isMemberOfFactionId(factionId as number, playerData.id);
        console.log(`[DEBUG] ToggleEngine - HasFactionAccess: ${hasFactionAccess}`);
    }

    if (!isAdmin && !hasKey && !hasFactionAccess && !isJobVehicle) {
        console.log(`[DEBUG] ToggleEngine - ACCESS DENIED`);
        return { success: false, message: "You don't have the keys" };
    }

    const currentState = !!vehicle.getVariable('engine');
    const newState = !currentState;

    if (newState && !hasUsableFuel(vehicle)) {
        vehicle.setVariable('engine', false);
        vehicle.setVariable('engineState', false);
        mp.players.callInRange(vehicle.position, 100, 'client:vehicle:setEngine', [vehicle.id, false]);
        return { success: false, message: "No fuel" };
    }

    console.log(`[DEBUG] Setting Engine State: ${newState} (Old: ${currentState})`);

    vehicle.setVariable('engine', newState);
    vehicle.setVariable('engineState', newState);

    mp.players.callInRange(vehicle.position, 100, 'client:vehicle:setEngine', [vehicle.id, newState]);

    return {
        success: true,
        message: newState ? "Engine Started" : "Engine Stopped",
        state: newState
    };
});

// 3. Auto-Start Job Vehicle (called when driver enters a job vehicle)
// Sets the engine variable server-side so all clients see it as ON
mp.events.add('vehicle:autoStartJobVehicle', (player: PlayerMp, vehicleRemoteId: number) => {
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle) return;

    const isJobVehicle = !!vehicle.getVariable('isJobVehicle');
    if (!isJobVehicle) return; // Safety guard — only allow for job vehicles

    // Only auto-start if not already marked as on
    const currentState = !!vehicle.getVariable('engine');
    if (!currentState) {
        if (!hasUsableFuel(vehicle)) {
            vehicle.setVariable('engine', false);
            vehicle.setVariable('engineState', false);
            mp.players.callInRange(vehicle.position, 100, 'client:vehicle:setEngine', [vehicle.id, false]);
            return;
        }

        console.log(`[DEBUG] AutoStartJobVehicle - Vehicle ${vehicleRemoteId} engine set to ON by player ${player.id}`);
        vehicle.setVariable('engine', true);
        vehicle.setVariable('engineState', true);
        mp.players.callInRange(vehicle.position, 100, 'client:vehicle:setEngine', [vehicle.id, true]);
    }
});

// 4. Set Vehicle Variable (for client-side state sync)
mp.events.add('vehicle:setVariable', (_player: PlayerMp, vehicleRemoteId: number, varName: string, value: any) => {
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle) return;

    const allowedVars = ['interiorLightOn', 'hazardLightsOn', 'window_0_down', 'window_1_down', 'window_2_down', 'window_3_down'];
    if (!allowedVars.includes(varName)) return;

    vehicle.setVariable(varName, value);
});

// Helper
function getClosestVehicle(pos: Vector3, range: number): VehicleMp | null {
    let closest: VehicleMp | null = null;
    let minDist = range;
    mp.vehicles.forEachInRange(pos, range, (veh) => {
        const dist = opDist(pos, veh.position);
        if (dist < minDist) {
            minDist = dist;
            closest = veh;
        }
    });
    return closest;
}

function opDist(v1: Vector3, v2: Vector3) {
    return Math.sqrt(Math.pow(v1.x - v2.x, 2) + Math.pow(v1.y - v2.y, 2) + Math.pow(v1.z - v2.z, 2));
}