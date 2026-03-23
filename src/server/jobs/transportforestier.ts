import { Job } from ".";
import { TrailerServer } from "@/vehicles/trailer_sync";

let POSSIBLE_SPAWNS_TRAIERLOGS = [
    { "name": "forestier", "x": 354.2523, "y": 4448.1123, "z": 62.8452, "heading": -0.4407 },
    { "name": "forestier", "x": 173.2814, "y": 4404.4624, "z": 76.2158, "heading": 46.6391 },
    { "name": "forestier", "x": -391.0184, "y": 4300.1127, "z": 53.8860, "heading": -177.3815 },
    { "name": "forestier", "x": -1362.0748, "y": 4454.8803, "z": 24.3859, "heading": 39.4542 },
    { "name": "forestier", "x": -1630.8258, "y": 4742.8422, "z": 52.9194, "heading": -65.7980 }
];

let POSSIBLE_TRUCK_MODELS = ['phantom', 'hauler'];

Job.Register({
    name: "Transporturi Forestiere",
    description: "Livrează buşteni la fabrică.",
    color: "text-green-500",
    requiredHours: 170,
    features: [
        { name: "Salariu", icon: "fa-solid fa-dollar-sign", color: "green-400", value: "9.000$ - 12.000$" },
        { name: "Tir de munca", icon: "fa-solid fa-truck", color: "green-400", value: "Se ofera cap tractor" },
    ],
    blip: { sprite: 479, color: 25, scale: 1.0, shortRange: true, name: "Transporturi Forestiere" },
    position: new mp.Vector3(-565.4497, 5325.6162, 73.6079),
    async onStart(player: PlayerMp) {
        let truckModel = POSSIBLE_TRUCK_MODELS[Math.floor(Math.random() * POSSIBLE_TRUCK_MODELS.length)];
        let truck = mp.vehicles.new(mp.joaat(truckModel), new mp.Vector3(-575.3681, 5330.8505, 70.2358), {
            heading: 157.0596, numberPlate: 'TAF', color: [[300, 300], [300, 300]], dimension: player.dimension
        });
        truck.controller = player;

        await new Promise((resolve) => setTimeout(resolve, 300));
        player.putIntoVehicle(truck, 0);
        Job.SetJobVehicle(player, truck);

        // Amestecăm spawn-urile și trimitem lista la client pentru verificare
        let shuffled = [...POSSIBLE_SPAWNS_TRAIERLOGS];
        shuffled.sort(() => Math.random() - 0.5);

        // Clientul verifică real ce vehicule există și alege primul loc liber
        (player as any).pendingShuffled = shuffled;
        player.call('job:transportforestier:checkSpawns', [JSON.stringify(shuffled)]);
    },
    onStop(player: PlayerMp) {
        // Delete current trailer if any
        const trailerUid = (player as any).currentTrailerUid;
        if (trailerUid) {
            TrailerServer.deleteTrailer(trailerUid);
            (player as any).currentTrailerUid = null;
        }
        // Clear any pending state
        (player as any).trailerList = null;
        (player as any).pendingShuffled = null;
        // Notify client to clean up blips/state
        if (mp.players.exists(player)) {
            player.call('job:transportforestier:stopped');
        }
    }
});

mp.events.add('job:transportforestier:finish', (player: PlayerMp) => {
    const trailerUid = (player as any).currentTrailerUid;
    if (trailerUid) {
        TrailerServer.deleteTrailer(trailerUid);
        (player as any).currentTrailerUid = null;
    }

    // Oferim un salariu fix
    const rewardAmount = 13000;
    Job.RewardPlayer(player, rewardAmount);

    // Verificăm dacă mai are remorci de livrat din listă
    const remaining: typeof POSSIBLE_SPAWNS_TRAIERLOGS = (player as any).trailerList ?? [];
    if (remaining.length > 0) {
        // Trimitem lista rămasă la client pentru căutarea locului liber
        (player as any).pendingShuffled = remaining;
        player.call('job:transportforestier:checkSpawns', [JSON.stringify(remaining)]);
    } else {
        // Dacă nu mai sunt remorci, jobul e complet. Ștergem tirul.
        const vehicle = Job.GetJobVehicle(player);
        if (vehicle && mp.vehicles.exists(vehicle)) vehicle.destroy();
        player.call('job:transportforestier:completedAll');
    }
});

// Truck destroyed (admin dv or vehicle death) — stop job and clean up trailer
function handleForestierVehicleGone(vehicle: VehicleMp) {
    mp.players.forEach((player: PlayerMp) => {
        if (!mp.players.exists(player)) return;
        const jobVeh = Job.GetJobVehicle(player);
        if (jobVeh === vehicle && Job.HasJob(player)) {
            Job.Stop(player);
        }
    });
}
mp.events.add('vehicleDeath', handleForestierVehicleGone);
mp.events.add('vehicleDestroyed', handleForestierVehicleGone);

// Client a ales un spawn liber (sau -1 dacă toate sunt ocupate)
mp.events.add('job:transportforestier:spawnChosen', (player: PlayerMp, chosenIndex: number) => {
    const shuffled: typeof POSSIBLE_SPAWNS_TRAIERLOGS = (player as any).pendingShuffled ?? [];
    (player as any).pendingShuffled = null;

    if (chosenIndex === -1 || !shuffled[chosenIndex]) {
        // Niciun loc liber — oprim jobul
        const jobVeh = Job.GetJobVehicle(player);
        if (jobVeh && mp.vehicles.exists(jobVeh)) jobVeh.destroy();
        player.call('Notifications:Show', ['error', 'Forestier', 'Toate locurile de remorci sunt ocupate momentan. Incearca mai tarziu!', 5000]);
        Job.Stop(player);
        return;
    }

    const trailerSpawn = shuffled[chosenIndex];
    (player as any).trailerList = shuffled.filter((_: any, i: number) => i !== chosenIndex);

    const trailerUid = TrailerServer.spawnTrailerAtCoords('trailerlogs', trailerSpawn.x, trailerSpawn.y, trailerSpawn.z, trailerSpawn.heading);
    (player as any).currentTrailerUid = trailerUid;

    player.call('job:transportforestier:start', [trailerSpawn.x, trailerSpawn.y, trailerSpawn.z, trailerUid]);
});