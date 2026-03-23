import { Outfits } from "@/players/outfits";
import { Job } from ".";

const jobState = new Map<number, { lastLocation: number, queue: number[] }>();
const LOCATION_COUNT = 3; // Must match src/client/jobs/cleaningLocations.ts length
const CLEANER_VEHICLE_HASH = mp.joaat('rumpo2');
const MAX_REWARD_DISTANCE_TO_JOB_VEHICLE = 100.0;

function startCleanerLoop(player: PlayerMp) {
    if (!jobState.has(player.id)) {
        jobState.set(player.id, { lastLocation: -1, queue: [] });
    }

    const state = jobState.get(player.id)!;

    if (state.queue.length === 0) {
        // Generate new shuffled queue
        let newQueue = Array.from({ length: LOCATION_COUNT }, (_, i) => i);
        // Fisher-Yates shuffle
        for (let i = newQueue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newQueue[i], newQueue[j]] = [newQueue[j], newQueue[i]];
        }

        // Ensure strictly no repeat across cycles
        if (state.lastLocation !== -1 && newQueue[0] === state.lastLocation && LOCATION_COUNT > 1) {
            // Swap first with last to break repeat
            const temp = newQueue[0];
            newQueue[0] = newQueue[newQueue.length - 1];
            newQueue[newQueue.length - 1] = temp;
        }
        state.queue = newQueue;
    }

    const newLoc = state.queue.shift()!;
    state.lastLocation = newLoc;

    player.call('job:cleaner:newLocation', [newLoc]);
}

mp.events.add('server:cleaner:locationFinished', (player: PlayerMp) => {
    try {
        if (!jobState.has(player.id)) {
            jobState.set(player.id, { lastLocation: -1, queue: [] });
        }

        const jobVeh = Job.GetJobVehicle(player);
        if (!jobVeh || !mp.vehicles.exists(jobVeh)) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Nu ai masina de serviciu activa.']);
            return;
        }

        if (jobVeh.model !== CLEANER_VEHICLE_HASH) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Trebuie sa folosesti masina de serviciu de la job.']);
            return;
        }

        if (jobVeh.dimension !== player.dimension) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Nu esti in aceeasi dimensiune cu masina de serviciu.']);
            return;
        }

        const distToJobVeh = player.dist(jobVeh.position);

        if (distToJobVeh > MAX_REWARD_DISTANCE_TO_JOB_VEHICLE) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Trebuie sa fii aproape de masina de serviciu pentru a finaliza locatia.']);
            return;
        }

        if (player.vehicle && player.vehicle.id !== jobVeh.id) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Nu poti finaliza locatia din vehicul personal.']);
            return;
        }

        // Reward: Fixed 3000
        const reward = 3000;
        Job.RewardPlayer(player, reward);

        player.call('job:cleaner:finishInfo', [reward]);

        if (!mp.players.exists(player)) return;
        if (!jobState.has(player.id)) return;

        // No cooldown between locations: issue next location immediately.
        startCleanerLoop(player);
    } catch (e) {
        console.error('[CLEANER] Failed to finish location:', e);
        if (mp.players.exists(player)) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'A aparut o eroare la finalizarea locatiei. Incearca din nou.']);
        }
    }
});

Job.Register({
    name: 'Servicii de curatenie',
    description: 'Treaba ta este sa te ocupi de curatenia companiilor care te cauta. Ai primit un apel, mergi sa faci curatenie',
    color: 'text-cyan-400',
    requiredHours: 0,
    features: [
        { name: 'Salariu', icon: 'fa-solid fa-dollar-sign', color: 'green-400', value: 'Variabil' },
        { name: 'Vehicul', icon: 'fa-solid fa-car', color: 'red-500', value: 'Masina de serviciu' },
        { name: 'Rejucabilitate', icon: 'fa-solid fa-repeat', color: 'cyan-500', value: 'Foarte rejucabil' },
    ],
    blip: {
        sprite: 366,
        color: 3,
        scale: 1.0,
        shortRange: true,
        name: 'Servicii de curatenie'
    },
    async onStart(player: PlayerMp) {
        // --- Spawn blocking check ---
        const spawnPos = new mp.Vector3(902.6616821289062, -1024.447509765625, 34.98833084106445);
        const minSpawnDist = 3.0;
        let spawnBlocked = false;

        mp.vehicles.forEach(v => {
            if (spawnBlocked) return;
            if (v.dimension === player.dimension && v.dist(spawnPos) < minSpawnDist) {
                spawnBlocked = true;
            }
        });
        mp.players.forEach(p => {
            if (spawnBlocked) return;
            if (p.dimension === player.dimension && p.id !== player.id && p.dist(spawnPos) < minSpawnDist) {
                spawnBlocked = true;
            }
        });

        if (spawnBlocked) {
            player.call('Notifications:Show', ['error', 'Curatenie', 'Zona de spawn este ocupată! Mută vehiculele din zonă.']);
            Job.Stop(player);
            return;
        }

        const veh = mp.vehicles.new(mp.joaat('rumpo2'), spawnPos, {
            heading: 21.59,
            color: [[300, 300], [300, 300]],
            numberPlate: "CLEAN",
            dimension: player.dimension
        });
        veh.controller = player;

        Outfits.load(player, 'cleaner')

        await new Promise((resolve) => setTimeout(resolve, 300));
        player.putIntoVehicle(veh, 0);
        Job.SetJobVehicle(player, veh);

        player.call('job:cleaner:start', [veh.id]);

        // Init State
        jobState.set(player.id, { lastLocation: -1, queue: [] });

        // Delay first location to ensure client is ready
        setTimeout(() => {
            if (mp.players.exists(player) && jobState.has(player.id)) {
                startCleanerLoop(player);
            }
        }, 500);
    },
    async onStop(player: PlayerMp) {
        jobState.delete(player.id);
        Outfits.unload(player)

        player.call('job:cleaner:stop');
    },
    position: new mp.Vector3(891.8909912109375, -1039.0859375, 35.25155258178711),
})
