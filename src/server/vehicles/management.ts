/**
 * Vehicle management system - handles vehicle locking, plate removal, and pushing
 */

import { Chat } from '../chat';

// Cooldown tracking
const cooldowns = new Map<number, { [key: string]: number }>();

// Pending plate actions
const pendingPlateActions = new Map<number, { vehicle: VehicleMp; originalPlate: string; removing: boolean }>();

/**
 * Check if player is on cooldown for a specific action
 */
function checkCooldown(player: PlayerMp, action: string, cooldownMs: number): boolean {
    const now = Date.now();
    const playerCooldowns = cooldowns.get(player.id) || {};
    
    if (playerCooldowns[action] && (now - playerCooldowns[action]) < cooldownMs) {
        return false;
    }
    
    if (!cooldowns.has(player.id)) {
        cooldowns.set(player.id, {});
    }
    cooldowns.get(player.id)![action] = now;
    return true;
}

/**
 * Sync push animation to nearby clients, but target only the pushing player ped.
 */
function syncPushAnim(player: PlayerMp, dict: string, name: string, flag: number, range: number = 400): void {
    player.call('pushvehicle:playAnimSelf', [dict, name, flag]);

    mp.players.forEachInRange(player.position, range, (p) => {
        if (mp.players.exists(p) && p !== player) {
            p.call('pushvehicle:playAnimRemote', [player.id, dict, name, flag]);
        }
    });
}

/**
 * Sync push animation stop to nearby clients, but target only the pushing player ped.
 */
function syncPushAnimStop(player: PlayerMp, dict: string, name: string, range: number = 400): void {
    player.call('pushvehicle:stopAnimSelf', [dict, name]);

    mp.players.forEachInRange(player.position, range, (p) => {
        if (mp.players.exists(p) && p !== player) {
            p.call('pushvehicle:stopAnimRemote', [player.id, dict, name]);
        }
    });
}

/**
 * Handle vehicle lock toggle
 */
mp.events.add('vehicle:toggleLock', (player: PlayerMp) => {
    if (!checkCooldown(player, 'vehicle_lock', 1000)) return;

    const playerPos = player.position;
    let closestVehicle: VehicleMp | null = null;
    let minDist = 5.0;

    mp.vehicles.forEachInRange(playerPos, 5.0, (vehicle: VehicleMp) => {
        const dist = vehicle.dist(playerPos);
        if (dist < minDist) {
            minDist = dist;
            closestVehicle = vehicle;
        }
    });

    if (!closestVehicle || !mp.vehicles.exists(closestVehicle)) {
        return;
    }

    const vehicle = closestVehicle as VehicleMp;
    const ownerDbId = vehicle.getVariable('ownerDbId');
    const wrapper = (player as any).customData;
    if (!wrapper || !wrapper.dbData || ownerDbId !== wrapper.dbData.characterId) {
        player.call('Notifications:Show', ['error', 'Eroare', 'Nu ai cheile acestui vehicul.']);
        return;
    }

    vehicle.locked = !vehicle.locked;

    playAnimInRange(player, 'anim@mp_player_intmenu@key_fob@', 'fob_click_fp', 48, 100);

    if (vehicle.locked) {
        player.call('Notifications:Show', ['success', 'Vehicul', 'Vehicul incuiat.']);
    } else {
        player.call('Notifications:Show', ['success', 'Vehicul', 'Vehicul descuiat.']);
    }
});

/**
 * Command: /scoateplacuta - Remove or replace vehicle plate
 */
Chat.RegisterCommand('scoateplacuta', (player: PlayerMp) => {
    const wrapper = (player as any).customData;
    if (!wrapper || !wrapper.isLoggedIn) return;
    if (!checkCooldown(player, 'vehicle_plate', 2000)) return;

    const playerPos = player.position;
    let closestVehicle: VehicleMp | null = null;
    let minDist = 5.0;

    mp.vehicles.forEachInRange(playerPos, 5.0, (vehicle: VehicleMp) => {
        const dist = vehicle.dist(playerPos);
        if (dist < minDist) {
            minDist = dist;
            closestVehicle = vehicle;
        }
    });

    if (!closestVehicle || !mp.vehicles.exists(closestVehicle)) {
        player.call('Notifications:Show', ['error', 'Eroare', 'Nicio masina in apropiere.']);
        return;
    }

    const veh = closestVehicle as VehicleMp;
    const ownerDbId = veh.getVariable('ownerDbId');
    if (!ownerDbId || ownerDbId !== wrapper.dbData?.characterId) {
        player.call('Notifications:Show', ['error', 'Eroare', 'Nu poti scoate placuta unui vehicul nedetinut de tine.']);
        return;
    }

    const storedOriginal = veh.getVariable('vehicleOriginalPlate') as string | undefined;
    const removing = !storedOriginal;

    if (removing) {
        const currentPlate = veh.numberPlate?.trim() || '';
        if (!currentPlate) {
            player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul nu are placuta.']);
            return;
        }
        pendingPlateActions.set(player.id, { vehicle: veh, originalPlate: currentPlate, removing: true });
        player.call('plate:startRemoval', [veh.id, null]);
    } else {
        pendingPlateActions.set(player.id, { vehicle: veh, originalPlate: storedOriginal, removing: false });
        player.call('plate:startRemoval', [veh.id, storedOriginal]);
    }
}, 0);

/**
 * Handle plate action completion from client
 */
mp.events.add('vehicle:plateActionComplete', (player: PlayerMp) => {
    if (!checkCooldown(player, 'vehicle_plate_complete', 2000)) return;

    const pending = pendingPlateActions.get(player.id);
    if (!pending) return;
    pendingPlateActions.delete(player.id);

    const { vehicle, removing, originalPlate } = pending;
    if (!mp.vehicles.exists(vehicle)) return;

    const ownerDbId = vehicle.getVariable('ownerDbId');
    const wrapper = (player as any).customData;
    if (!wrapper || ownerDbId !== wrapper.dbData?.characterId) return;

    if (removing) {
        vehicle.setVariable('vehicleOriginalPlate', originalPlate);
        vehicle.numberPlate = ' ';
        player.call('Notifications:Show', ['success', 'Placuta', 'Placuta a fost scoasa.']);
    } else {
        vehicle.setVariable('vehicleOriginalPlate', undefined);
        vehicle.numberPlate = originalPlate;
        player.call('Notifications:Show', ['success', 'Placuta', 'Placuta a fost pusa la loc.']);
    }
});

/**
 * Handle push vehicle animation request
 */
mp.events.add('pushvehicle:playAnim', (player: PlayerMp, dict: string, name: string, flag: number) => {
    syncPushAnim(player, dict, name, flag, 400);
});

/**
 * Handle push vehicle stop animation request
 */
mp.events.add('pushvehicle:stopAnim', (player: PlayerMp, dict: string, name: string) => {
    syncPushAnimStop(player, dict, name, 400);
});

/**
 * Handle push vehicle start - sync to nearby players
 */
mp.events.add('pushvehicle:start', (player: PlayerMp, vehicleId: number, offsetY: number, offsetZ: number, rotZ: number) => {
    player.setVariable('pushData', JSON.stringify({ v: vehicleId, oy: offsetY, oz: offsetZ, rz: rotZ }));
    mp.players.forEachInRange(player.position, 400, (p) => {
        if (mp.players.exists(p) && p !== player) {
            p.call('pushvehicle:remoteAttach', [player.id, vehicleId, offsetY, offsetZ, rotZ]);
        }
    });
});

/**
 * Handle push vehicle stop - sync to nearby players
 */
mp.events.add('pushvehicle:stop', (player: PlayerMp) => {
    player.setVariable('pushData', null);
    mp.players.forEachInRange(player.position, 400, (p) => {
        if (mp.players.exists(p) && p !== player) {
            p.call('pushvehicle:remoteDetach', [player.id]);
        }
    });
});

// Cleanup cooldowns on player disconnect
mp.events.add('playerQuit', (player: PlayerMp) => {
    cooldowns.delete(player.id);
    pendingPlateActions.delete(player.id);
});

console.log('[VEHICLES] Vehicle management system loaded');
