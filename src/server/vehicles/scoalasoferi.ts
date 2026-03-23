import { Core } from "@/core";
import { InventoryManager } from "@/inventory/manager";
import { TrailerServer } from "./trailer_sync";

interface TestVehicleData {
    truck: VehicleMp;
    trailerUid?: string;
}

const testVehicles = new Map<number, TestVehicleData>();

mp.events.add('DrivingSchool:ServerCheckStartPoint', async (player: PlayerMp, category: string) => {
    let spawnPos = new mp.Vector3(213.1356, -1362.9312, 30.1377);
    if (category === 'A') spawnPos = new mp.Vector3(206.9012, -1460.2297, 28.4938);
    if (category === 'C') spawnPos = new mp.Vector3(-119.9842758178711, -2389.28662109375, 5.999995231628418);

    // Server-side checks for vehicles and players
    let isFree = true;
    if (category !== 'C') {
        mp.vehicles.forEachInRange(spawnPos, 5.0, () => { isFree = false; });
        if (isFree) mp.players.forEachInRange(spawnPos, 5.0, () => { isFree = false; });
    }

    player.call('DrivingSchool:CheckStartPointResponse', [isFree]);
});

mp.events.add('DrivingSchool:ServerStartPractical', async (player: PlayerMp, category: string) => {
    if (category !== 'A' && category !== 'B' && category !== 'C') {
        Core.Notification(player, 'error', 'Scoală Auto', 'Momentan doar categoriile A, B și C sunt disponibile pentru proba practică.');
        return;
    }

    let spawnPos = new mp.Vector3(213.1356, -1362.9312, 30.1377);
    let heading = -93.1166;
    let vehModel = 'ecldmv';

    if (category === 'A') {
        spawnPos = new mp.Vector3(206.9012, -1460.2297, 28.4938);
        heading = 131.7405;
        vehModel = 'bati';
    } else if (category === 'C') {
        spawnPos = new mp.Vector3(-119.9842758178711, -2389.28662109375, 5.999995231628418);
        heading = 88.2817611694336;
        vehModel = 'hauler';
        const dx = player.position.x - spawnPos.x;
        const dy = player.position.y - spawnPos.y;
        const dz = player.position.z - spawnPos.z;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) > 100) {
            player.position = new mp.Vector3(spawnPos.x, spawnPos.y, spawnPos.z + 1.0);
        }
    }

    // Check one last time if free before spawning (ignore for C)
    if (category !== 'C') {
        const isFree = await Core.IsAreaFree(player, spawnPos, 3);
        if (!isFree) {
            Core.Notification(player, 'error', 'Scoală Auto', 'Zona de start este ocupată.');
            return;
        }
    }

    const vehicle = mp.vehicles.new(mp.joaat(vehModel), spawnPos, {
        heading: heading,
        numberPlate: "EXAMEN",
        color: [[255, 255, 255], [255, 255, 255]],
        dimension: player.dimension
    });

    vehicle.setVariable('isJobVehicle', true);

    let trailerUid: string | undefined;
    if (category === 'C') {
        trailerUid = TrailerServer.spawnTrailerAtCoords('trailers', -128.4950408935547, -2419.369140625, 5.999997615814209, 178.91221618652344);
    }

    testVehicles.set(player.id, { truck: vehicle, trailerUid });

    // Put player in driver seat
    setTimeout(() => {
        if (mp.vehicles.exists(vehicle)) {
            player.putIntoVehicle(vehicle, 0);
            player.call('DrivingSchool:PracticalStarted', [vehicle.id, category]);
        }
    }, 500);
});

mp.events.add('DrivingSchool:FinishPractical', async (player: PlayerMp, success: boolean, category: string) => {
    const data = testVehicles.get(player.id);
    if (data) {
        if (mp.vehicles.exists(data.truck)) {
            data.truck.destroy();
        }
        if (data.trailerUid) {
            TrailerServer.deleteTrailer(data.trailerUid);
        }
    }
    testVehicles.delete(player.id);

    if (success) {
        const pData = await Core.GetPlayerData(player);
        if (pData) {
            if (!pData.licenses) pData.licenses = { A: false, B: false, C: false };
            if (category === 'A') pData.licenses.A = true;
            if (category === 'B') pData.licenses.B = true;
            if (category === 'C') pData.licenses.C = true;

            await Core.SavePlayer(player, pData);
            await Core.SavePlayerToDatabase(player);

            Core.Notification(player, 'success', 'Scoală Auto', `Felicitări! Ai obținut permisul de conducere categoria ${category}.`);

            // Give driver license item if not already owned
            if (!InventoryManager.hasItem(player, 'id_card_driver_license')) {
                await InventoryManager.addItem(player, 'id_card_driver_license', 1);
            }
        }
    } else {
        Core.Notification(player, 'error', 'Scoală Auto', 'Ai picat examenul practic. Mai încearcă!');
    }
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    const data = testVehicles.get(player.id);
    if (data) {
        if (mp.vehicles.exists(data.truck)) {
            data.truck.destroy();
        }
        if (data.trailerUid) {
            TrailerServer.deleteTrailer(data.trailerUid);
        }
    }
    testVehicles.delete(player.id);
});
