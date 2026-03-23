// ============================================================
// Utility Truck Crane - Server Side (TypeScript)
// ============================================================

mp.events.add("Crane:Sync", (player: PlayerMp, timeV: number, timeH: number) => {
    const veh = player.vehicle;

    // Security check: ensure they are the driver of a crane
    if (veh && (veh.getOccupant(0) === player || veh.getOccupant(-1) === player) && veh.model === mp.joaat("utillitruck4")) {
        veh.setVariable("craneV", timeV);
        veh.setVariable("craneH", timeH);
    }
});

// Sync crane active state so bystanders know if bucket entry is allowed
mp.events.add("Crane:SetActive", (player: PlayerMp, vehRemoteId: number, active: boolean) => {
    const veh = mp.vehicles.at(vehRemoteId);
    if (veh && veh.model === mp.joaat("utillitruck4") && veh.getOccupant(0) === player) {
        veh.setVariable("craneActive", active);
    }
});

// New Event to Sync Attachments globally via Shared Variables
mp.events.add("Crane:ToggleBucket", (player: PlayerMp, targetVehRemoteId: number) => {
    // If targetVehRemoteId is -1, it means the client is asking to detach
    if (targetVehRemoteId === -1) {
        player.setVariable("craneBucket", null);
    } else {
        // Broadcast the vehicle ID so all clients attach this player visually
        player.setVariable("craneBucket", targetVehRemoteId);
    }
});