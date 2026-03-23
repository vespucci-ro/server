// Vehicle damage multiplier system
// When body takes damage, engine takes 3x that damage

const previousBodyHealth = new Map<number, number>();

mp.events.add('render', () => {
    const player = mp.players.local;
    if (!player) return;

    const vehicle = player.vehicle;
    if (!vehicle) {
        // Clear stored health when not in vehicle
        previousBodyHealth.clear();
        return;
    }

    const vehicleId = vehicle.remoteId;
    const currentBodyHealth = vehicle.getBodyHealth();

    if (vehicle.isInAir()) {
        // mp.game.controls.disableAllControlActions(0);
        mp.game.controls.disableControlAction(0, 59, true); // Left
        mp.game.controls.disableControlAction(0, 60, true); // Right
        //left ctrl
        mp.game.controls.disableControlAction(0, 17, true); // Left Ctrl
        //left shift
        mp.game.controls.disableControlAction(0, 16, true); // Left Shift


    } else if (vehicle.isUpsidedown()) {
        mp.game.controls.disableControlAction(0, 59, true); // Left
        mp.game.controls.disableControlAction(0, 60, true); // Right
    }

    // Initialize previous health if not stored
    if (!previousBodyHealth.has(vehicleId)) {
        previousBodyHealth.set(vehicleId, currentBodyHealth);
        return;
    }

    const prevBodyHealth = previousBodyHealth.get(vehicleId)!;

    // Check if body damage occurred (health decreased by more than 0.5 to avoid float errors)
    if (prevBodyHealth - currentBodyHealth > 0.5) {
        const bodyDamage = prevBodyHealth - currentBodyHealth;

        // Apply 3x the body damage to the engine
        const engineDamage = bodyDamage * 3;

        const currentEngineHealth = vehicle.getEngineHealth();
        const newEngineHealth = Math.max(currentEngineHealth - engineDamage, 0);

        // Set the engine damage
        vehicle.setEngineHealth(newEngineHealth);
    }

    // If engine is at 0, force engine off
    if (vehicle.getEngineHealth() <= 0) {
        vehicle.setEngineHealth(0);
        vehicle.setEngineOn(false, false, true);
    }

    // Always update stored health after processing
    previousBodyHealth.set(vehicleId, currentBodyHealth);
});

// Clean up when vehicle is destroyed or streamed out
mp.events.add('entityStreamOut', (entity: EntityMp) => {
    if (entity.type === 'vehicle') {
        previousBodyHealth.delete(entity.remoteId);
    }
});
