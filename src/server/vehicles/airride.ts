export class AirRide {
    /**
     * Server-Side: Sets the height variable which automatically syncs to all clients.
     */
    public static SetHeight(vehicle: VehicleMp, height: number): void {
        // 1. Validation (Server Authority)
        if (height < -0.5 || height > 0.5) {
            // console.warn(`[AirRide Server] Height ${height} out of bounds! Clamping.`);
            height = Math.max(-0.5, Math.min(height, 0.5));
        }

        // 2. Sync Logic
        // Setting a shared variable allows all clients (streamed in) to see the change.
        // Even if the driver leaves, the variable stays on the vehicle entity.
        if (vehicle) {
            vehicle.setVariable('AIR_RIDE_HEIGHT', height);
        }
    }
}

mp.events.add('airRide:setHeight', (player: PlayerMp, vId: number, height: number) => {
    // Note: Use mp.vehicles.at(vId) to find the vehicle by ID on the server
    const vehicle = mp.vehicles.at(vId);

    if (!vehicle) return;

    // Check if vehicle has Air Ride installed
    const engineData = vehicle.getVariable('engine_data');
    if (!engineData || !engineData.hasAirRide) {
        return player.call('Notifications:Show', ['error', 'Sistem Nesuportat', 'Acest vehicul nu are instalat un kit Air Ride.']);
    }

    // Optional: Check if player has keys or is actually in the vehicle to prevent abuse
    // if (player.vehicle !== vehicle) return; 

    AirRide.SetHeight(vehicle, height);
});