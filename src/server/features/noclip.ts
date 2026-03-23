
// Server-side Noclip Visibility Sync

mp.events.add('noclip:setVisible', (player: PlayerMp, visible: boolean) => {
    // Set player alpha/visibility
    player.alpha = visible ? 255 : 0;
    player.setVariable('noclip', !visible);

    const vehicle = player.vehicle;

    // If player is in a vehicle, handle vehicle visibility too
    if (vehicle) {
        vehicle.alpha = visible ? 255 : 0;
        vehicle.setVariable('noclip', !visible);
    }

    // Broadcast to all clients immediately using range-based or direct sync
    // RAGE:MP handles setVariable automatically, but we can call once for immediate effect
    mp.players.callInRange(player.position, 500, visible ? 'client:resetEntityAlpha' : 'client:setEntityInvisible', [player.id, vehicle ? vehicle.id : -1]);
});

