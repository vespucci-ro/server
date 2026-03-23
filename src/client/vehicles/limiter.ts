mp.events.add('render', () => {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    if (vehicle && vehicle.getPedInSeat(-1) === player.handle) {
        const limit = vehicle.getVariable('speedLimit');
        
        if (typeof limit === 'number' && limit > 0) {
            const currentSpeedMs = vehicle.getSpeed();
            const limitMs = limit / 3.6;

            if (currentSpeedMs > (limitMs + 0.1)) {
                // If slightly over, just cap the speed native (works better for small adjustments)
                // If way over, force velocity reduction
                if (currentSpeedMs > (limitMs + 2.0)) {
                    const velocity = vehicle.getVelocity();
                    const ratio = limitMs / currentSpeedMs;
                    vehicle.setVelocity(velocity.x * ratio, velocity.y * ratio, velocity.z);
                } else {
                    // Smoothly bring it down if very close
                    vehicle.setMaxSpeed(limitMs);
                }
            }
            
            // Constantly enforce max speed to prevent acceleration beyond limit
            vehicle.setMaxSpeed(limitMs);
            (vehicle as any)._isLimited = true;
        } else if ((vehicle as any)._isLimited) {
            // Reset to a very high value (standard for most cars is around 50-100 m/s)
            vehicle.setMaxSpeed(1000.0);
            (vehicle as any)._isLimited = false;
        }
    }
});
