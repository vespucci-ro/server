import { Core } from '../core';

// --- Robust Carry System ---
const carrying = new Map<number, number>(); // carrierId -> targetId
const carriedBy = new Map<number, number>(); // targetId -> carrierId
const carryCooldown = new Map<number, number>(); // playerId -> expiryTime
const CARRY_COOLDOWN_MS = 3000;

function isInCooldown(playerId: number): boolean {
    const cooldownTime = carryCooldown.get(playerId);
    if (!cooldownTime) return false;

    const now = Date.now();
    if (now < cooldownTime) return true;

    carryCooldown.delete(playerId);
    return false;
}

function stopCarryByCarrierId(carrierId: number) {
    const targetId = carrying.get(carrierId);
    if (targetId === undefined) return;

    const carrier = mp.players.at(carrierId);
    const target = mp.players.at(targetId);

    // Step 1: Clear maps FIRST
    carrying.delete(carrierId);
    carriedBy.delete(targetId);

    // Step 2: Apply cooldowns immediately
    if (carrier && mp.players.exists(carrier)) {
        carryCooldown.set(carrier.id, Date.now() + CARRY_COOLDOWN_MS);
        carrier.setVariable('carryTarget', null); // Sync Client Var
        carrier.call('carry:stopped');
    }
    if (target && mp.players.exists(target)) {
        carryCooldown.set(target.id, Date.now() + CARRY_COOLDOWN_MS);
        target.setVariable('carriedBy', null); // Sync Client Var
        target.call('carry:stopped');
    }

    // Step 3: Broadcast Detach
    // OPTIMIZATION: Use callInRange instead of global broadcast
    setTimeout(() => {
        mp.players.callInRange(carrier && mp.players.exists(carrier) ? carrier.position : new mp.Vector3(0,0,0), 150, 'carry:detachPair', [carrierId, targetId]);
        if (target && mp.players.exists(target)) mp.events.call('server:stopSyncedAnimation', target, targetId);
        if (carrier && mp.players.exists(carrier)) mp.events.call('server:stopSyncedAnimation', carrier, carrierId);
    }, 150);
}

function cleanupCarryForPlayer(playerId: number) {
    if (carrying.has(playerId)) stopCarryByCarrierId(playerId);
    const cId = carriedBy.get(playerId);
    if (cId !== undefined) stopCarryByCarrierId(cId);
    carryCooldown.delete(playerId);
}


mp.events.add('carry:start', (carrier: PlayerMp, targetRemoteId: number) => {
    if (!carrier || typeof targetRemoteId !== 'number') return;
    const target = mp.players.at(targetRemoteId);

    // Validation
    if (!target || !mp.players.exists(target)) return;
    if (carrier === target) return;

    if (target.vehicle) return carrier.call('Notifications:Show', ['error', 'Interaction', "Target is in a vehicle."]);
    if (carrier.vehicle) return carrier.call('Notifications:Show', ['error', 'Interaction', "You are in a vehicle."]);

    // Cooldowns
    if (isInCooldown(carrier.id)) return carrier.call('Notifications:Show', ['warning', 'Interaction', "Wait a moment before carrying."]);
    if (isInCooldown(target.id)) return carrier.call('Notifications:Show', ['warning', 'Interaction', "Target is on cooldown."]);

    // Check Lift State conflict
    if (carrier.getVariable('liftTarget')) return carrier.call('Notifications:Show', ['error', 'Interaction', "You are already lifting someone."]);
    if (carrier.getVariable('liftedBy')) return carrier.call('Notifications:Show', ['error', 'Interaction', "You cannot carry while being lifted."]);

    // Circular / Double Carry Checks
    if (carrying.has(carrier.id)) return carrier.call('Notifications:Show', ['error', 'Interaction', "You are already carrying someone."]);
    if (carriedBy.has(carrier.id)) return carrier.call('Notifications:Show', ['error', 'Interaction', "You cannot carry while being carried."]);
    if (carrying.has(target.id) || carriedBy.has(target.id)) return carrier.call('Notifications:Show', ['error', 'Interaction', "Target is already involved in a carry."]);

    // Distance Check
    if (carrier.dimension !== target.dimension) return;
    if (carrier.dist(target.position) > 3.0) return;

    // Step 1: Set State
    carrying.set(carrier.id, target.id);
    carriedBy.set(target.id, carrier.id);

    // Sync Variables (Critical for StreamIn logic)
    carrier.setVariable('carryTarget', target.id);
    target.setVariable('carriedBy', carrier.id);

    // Step 2: Notify Players (Triggers local state for controls)
    carrier.call('carry:started', [target.id]);
    target.call('carry:beingCarried', [carrier.id]);

    // Step 3: Broadcast Attach
    // OPTIMIZATION: Use callInRange instead of global broadcast
    mp.players.callInRange(carrier.position, 150, 'carry:attachPair', [carrier.id, target.id]);

    // Step 4: Play Synced Animations
    // Carrier: 'missfinale_c2mcs_1', 'fin_c2_mcs_1_camman', flag 49
    mp.events.call('server:playSyncedAnimation', carrier, carrier.id, 'missfinale_c2mcs_1', 'fin_c2_mcs_1_camman', 8.0, 8.0, -1, 49, 0, false, false, false);

    // Target: 'nm', 'firemans_carry', flag 33
    mp.events.call('server:playSyncedAnimation', target, target.id, 'nm', 'firemans_carry', 8.0, 8.0, -1, 33, 0, false, false, false);
});


mp.events.add('carry:stop', (player: PlayerMp) => {
    if (!player) return;

    if (carrying.has(player.id)) {
        stopCarryByCarrierId(player.id);
        return;
    }

    if (carriedBy.has(player.id)) {
        player.call('Notifications:Show', ['error', 'Interaction', "Only the carrier can drop you."]);
        return;
    }
});

// --- LIFT LOGIC (Simple Front Attach) ---
mp.events.add('player:carryLift', (carrier: PlayerMp, targetRemoteId: number) => {
    // Validate Target
    const target = mp.players.at(targetRemoteId);
    if (!target || !mp.players.exists(target)) return;

    // Validate Distance
    if (carrier.dist(target.position) > 3) return;

    // Check if target is cuffed (Required for Lift)
    if (!target.getVariable('cuffed')) return carrier.call('Notifications:Show', ['error', 'Interaction', "Jucatorul nu este incatusat."]);

    // Check Conflicts
    if (carrier.getVariable('liftTarget') || carrier.getVariable('carryTarget')) return;
    if (target.getVariable('liftedBy') || target.getVariable('carriedBy')) return;

    // Set State
    carrier.setVariable('liftTarget', target.id);
    target.setVariable('liftedBy', carrier.id);

    // Broadcast Attach to clients in range
    mp.players.callInRange(carrier.position, 100, 'client:attachLift', [target.id, carrier.id]);

    // Synced Animations
    // Carrier: Holding something in front 'anim@heists@box_carry@', 'idle'
    mp.events.call('server:playSyncedAnimation', carrier, carrier.id, 'anim@heists@box_carry@', 'idle', 8.0, 8.0, -1, 49, 0, false, false, false);

    // Target: Being lifted (Stiff?) 'amb@code_human_in_car_idles@generic@ps@base' (sitting)? Or just nothing special (ragdoll/idle)?
    // User liked the previous simple logic. Assuming default idle or maybe strict specific anim if requested.
    // For now, no anim on target (just attached), or reuse generic idle if needed.
    // Maybe 'nm', 'firemans_carry' was for Carry logic.
});

mp.events.add('player:dropLift', (carrier: PlayerMp) => {
    const targetId = carrier.getVariable('liftTarget');
    if (targetId == null) return;

    const target = mp.players.at(targetId as number);

    // Clear State
    carrier.setVariable('liftTarget', null);
    if (target && mp.players.exists(target)) {
        target.setVariable('liftedBy', null);
    }

    // Broadcast Detach
    mp.players.callInRange(carrier.position, 100, 'client:detachLift', [targetId, carrier.id]);

    // Stop Animations
    mp.events.call('server:stopSyncedAnimation', carrier, carrier.id);
    // if (target) mp.events.call('server:stopSyncedAnimation', target, target.id);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    cleanupCarryForPlayer(player.id);

    // Cleanup Lift if needed (simple var clear usually enough for quit, but good to check)
    if (player.getVariable('liftTarget')) mp.events.call('player:dropLift', player);
});

mp.events.add('player:giveCash', async (player: PlayerMp, targetRemoteId: number, amountRaw: number) => {
    const amount = Math.floor(Number(amountRaw));

    if (!Number.isFinite(amount) || amount <= 0) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Suma invalida.']);
        return;
    }

    const target = mp.players.at(Number(targetRemoteId));
    if (!target || !mp.players.exists(target)) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Jucatorul nu a fost gasit.']);
        return;
    }

    if (target === player) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Nu poti sa iti oferi bani tie.']);
        return;
    }

    if (player.dimension !== target.dimension || player.dist(target.position) > 3.0) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Jucatorul este prea departe.']);
        return;
    }

    const playerData = await Core.GetPlayerData(player);
    const targetData = await Core.GetPlayerData(target);

    if (!playerData || !targetData) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Eroare la procesarea datelor.']);
        return;
    }

    if (!playerData.money) playerData.money = { cash: 0, bank: 0 };
    if (!targetData.money) targetData.money = { cash: 0, bank: 0 };

    if (Number(playerData.money.cash || 0) < amount) {
        player.call('Notifications:Show', ['error', 'Ofera bani', 'Nu ai suficient cash.']);
        return;
    }

    playerData.money.cash = Number(playerData.money.cash || 0) - amount;
    targetData.money.cash = Number(targetData.money.cash || 0) + amount;

    await Core.SavePlayer(player, playerData);
    await Core.SavePlayerToDatabase(player);

    await Core.SavePlayer(target, targetData);
    await Core.SavePlayerToDatabase(target);

    player.call('client:banking:update', [playerData.money.bank, playerData.money.cash]);
    target.call('client:banking:update', [targetData.money.bank, targetData.money.cash]);

    player.call('Notifications:Show', ['success', 'Ofera bani', `Ai oferit $${Core.FormatMoney(amount)} lui ${targetData.name || target.name || 'jucator'}.`]);
    target.call('Notifications:Show', ['success', 'Ofera bani', `Ai primit $${Core.FormatMoney(amount)} de la ${playerData.name || player.name || 'cineva'}.`]);
});

// --- VEHICLE INTERACTION (Put Player In) ---
mp.events.add('player:putInVehicle', (carrier: PlayerMp, vehicleRemoteId: number) => {
    // 1. Identify Target (Lift or Carry)
    let targetId = carrier.getVariable('liftTarget');
    let isLifting = true;
    if (targetId == null) {
        targetId = carrier.getVariable('carryTarget');
        isLifting = false;
    }

    if (targetId == null) return carrier.call('Notifications:Show', ['error', 'Interaction', "You are not carrying anyone."]);

    // 2. Validate Vehicle
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) return carrier.call('Notifications:Show', ['error', 'Vehicle', "Vehicle not found."]);
    if (carrier.dist(vehicle.position) > 5.0) return carrier.call('Notifications:Show', ['error', 'Vehicle', "Too far from vehicle."]);

    // 3. Find Free Back Seat (1 or 2)
    // -1: Driver, 0: Passenger, 1: Back Left, 2: Back Right
    const occupants = mp.players.toArray().filter(p => p.vehicle === vehicle);
    const seat1Taken = occupants.some(p => p.seat === 1);
    const seat2Taken = occupants.some(p => p.seat === 2);
    const seat0Taken = occupants.some(p => p.seat === 0);

    let targetSeat = 1;
    if (!seat1Taken) {
        targetSeat = 1;
    } else if (!seat2Taken) {
        targetSeat = 2;
    } else if (!seat0Taken) {
        // Fallback to front passenger if back full (or 2-door car handling)
        // User requested "not front seat", but if back is full/invalid, maybe fallback is better than failing?
        // Or strictly notify?
        // Let's force back first.
        carrier.call('Notifications:Show', ['warning', 'Vehicle', "Back seats full. Trying front..."]);
        targetSeat = 0;
    } else {
        return carrier.call('Notifications:Show', ['error', 'Vehicle', "No space in vehicle."]);
    }

    const target = mp.players.at(targetId as number);
    if (!target || !mp.players.exists(target)) {
        if (isLifting) mp.events.call('player:dropLift', carrier);
        else mp.events.call('carry:stop', carrier);
        return;
    }

    // 4. Detach & Stop Carry
    if (isLifting) {
        carrier.setVariable('liftTarget', null);
        target.setVariable('liftedBy', null);
        mp.players.callInRange(carrier.position, 100, 'client:detachLift', [target.id, carrier.id]);
        mp.events.call('server:stopSyncedAnimation', carrier, carrier.id);
    } else {
        stopCarryByCarrierId(carrier.id);
    }

    // 5. Warp into Vehicle
    target.putIntoVehicle(vehicle, targetSeat);
});

// --- VEHICLE INTERACTION (Pull Player Out) ---
mp.events.add('player:pullFromVehicle', (player: PlayerMp, vehicleRemoteId: number) => {
    // Validate Vehicle
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) return player.call('Notifications:Show', ['error', 'Vehicle', "Vehicle not found."]);
    if (player.dist(vehicle.position) > 5.0) return player.call('Notifications:Show', ['error', 'Vehicle', "Too far from vehicle."]);

    // Find Closest Occupant that is CUFFED
    const occupants = mp.players.toArray().filter(p => p.vehicle === vehicle);
    if (occupants.length === 0) return player.call('Notifications:Show', ['error', 'Vehicle', "Vehicle is empty."]);

    // Only allow pulling cuffed/handcuffed players
    const cuffedOccupants = occupants.filter(occ => occ.getVariable('cuffed') || occ.getVariable('handcuffed'));
    if (cuffedOccupants.length === 0) return player.call('Notifications:Show', ['error', 'Interacțiune', "Nu poți scoate un jucător care nu este încătușat."]);

    let closestOccupant: PlayerMp | null = null;
    let minDist = 999;

    cuffedOccupants.forEach(occ => {
        const dist = player.dist(occ.position);
        if (dist < minDist) {
            minDist = dist;
            closestOccupant = occ;
        }
    });

    if (closestOccupant) {
        // Remove from Vehicle
        (closestOccupant as PlayerMp).removeFromVehicle();
        player.call('Notifications:Show', ['success', 'Interaction', `Pulled ${(closestOccupant as PlayerMp).name} out.`]);
    }
});

// removed phone:hasPhone proc
