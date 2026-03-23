import { OwnedVehicle } from '../database/models/OwnedVehicles';

/**
 * Handle trunk access request from client
 */
mp.events.add('trunk:requestAccess', async (player: PlayerMp, vehicleId: number) => {
    if (!player || typeof vehicleId !== 'number') return;

    const vehicle = mp.vehicles.at(vehicleId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) {
        player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul nu există.']);
        return;
    }

    const plate = vehicle.numberPlate;
    if (!plate) {
        player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul nu are număr de înmatriculare.']);
        return;
    }

    let ownerRgscId: number | null = null;
    try {
        const dbVehicle = await OwnedVehicle.findOne({ where: { plate: plate } });
        if (dbVehicle) {
            ownerRgscId = dbVehicle.get('ownerRgscId') as number;
        }
    } catch (err) {
        console.error(`[TrunkAccess] Error fetching vehicle by plate ${plate}:`, err);
    }

    if (ownerRgscId === undefined || ownerRgscId === null || ownerRgscId === 0) {
        // If it's a job vehicle or no owner, maybe allow logic or just deny
        // For now, let's just deny unless we explicitly want them to open it
        player.call('Notifications:Show', ['error', 'Portbagaj', 'Acest vehicul nu are un proprietar care să permită accesul.']);
        return;
    }
    const ownerPlayers = mp.players.toArray().filter((p) => Number(p.rgscId) === ownerRgscId);

    if (ownerPlayers.length === 0) {
        player.call('Notifications:Show', ['error', 'Portbagaj', 'Proprietarul vehiculului nu este online.']);
        return;
    }

    const ownerPlayer = ownerPlayers[0];

    let distToCar = Math.sqrt(Math.pow(ownerPlayer.position.x - vehicle.position.x, 2) + Math.pow(ownerPlayer.position.y - vehicle.position.y, 2) + Math.pow(ownerPlayer.position.z - vehicle.position.z, 2));

    // Check distance between owner and the vehicle (owner should be relatively close to the car)
    if (distToCar > 50.0) { // arbitrary limit, e.g. 50 meters
        player.call('Notifications:Show', ['error', 'Portbagaj', 'Proprietarul este prea departe pentru a-ți permite accesul.']);
        return;
    }

    // Send the request component to the owner
    ownerPlayer.call('trunk:showRequest', [JSON.stringify({
        requesterId: player.id,
        requesterName: player.name,
        vehicleId: vehicleId
    })]);

    player.call('Notifications:Show', ['info', 'Portbagaj', 'Cererea a fost trimisă proprietarului.']);
});

/**
 * Handle confirmation response from the vehicle owner
 */
mp.events.add('trunk:handleResponse', (owner: PlayerMp, requesterId: number | string, vehicleId: number | string, accepted: boolean) => {
    if (!owner) return;

    const reqId = typeof requesterId === 'string' ? parseInt(requesterId, 10) : requesterId;
    const vehId = typeof vehicleId === 'string' ? parseInt(vehicleId, 10) : vehicleId;

    const requester = mp.players.at(reqId) as PlayerMp | undefined;

    if (!requester || !mp.players.exists(requester)) {
        owner.call('Notifications:Show', ['error', 'Portbagaj', 'Jucătorul nu mai este online.']);
        return;
    }

    if (accepted) {
        // Double check distance to vehicle for requester
        const vehicle = mp.vehicles.at(vehId);
        if (vehicle && mp.vehicles.exists(vehicle)) {
            const dist = Math.sqrt(Math.pow(requester.position.x - vehicle.position.x, 2) + Math.pow(requester.position.y - vehicle.position.y, 2) + Math.pow(requester.position.z - vehicle.position.z, 2));
            if (dist <= 5.0) {
                requester.call('trunk:accessGranted', [vehId]);
                owner.call('Notifications:Show', ['success', 'Portbagaj', `I-ai permis lui ${requester.name} să deschidă portbagajul.`]);
                requester.call('Notifications:Show', ['success', 'Portbagaj', `${owner.name} ți-a permis accesul la portbagaj.`]);
            } else {
                requester.call('Notifications:Show', ['error', 'Portbagaj', 'Ești prea departe de vehicul acum.']);
            }
        }
    } else {
        requester.call('Notifications:Show', ['error', 'Portbagaj', `${owner.name} a refuzat să îți deschidă portbagajul.`]);
        owner.call('Notifications:Show', ['info', 'Portbagaj', `Ai refuzat accesul lui ${requester.name}.`]);
    }
});
