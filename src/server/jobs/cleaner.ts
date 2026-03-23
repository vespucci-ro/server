import { Outfits } from "@/players/outfits";
import { Job } from ".";

const jobState = new Map<number, { lastLocation: number, queue: number[], timeout: any }>();
const LOCATION_COUNT = 4; // Synchronized with client Locations array size

function startCleanerLoop(player: PlayerMp) {
    if (!jobState.has(player.id)) {
        jobState.set(player.id, { lastLocation: -1, queue: [], timeout: null });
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
    state.timeout = null;

    player.call('job:cleaner:newLocation', [newLoc]);
}

mp.events.add('server:cleaner:locationFinished', (player: PlayerMp) => {
    if (!jobState.has(player.id)) return;

    // Reward: Fixed 3000
    const reward = 3000;
    Job.RewardPlayer(player, reward);

    player.call('job:cleaner:finishInfo', [reward]);

    // Wait 1-2 minutes before next location
    const delay = Math.floor(Math.random() * (120000 - 60000 + 1)) + 60000;

    const state = jobState.get(player.id)!;
    if (state.timeout) clearTimeout(state.timeout);

    state.timeout = setTimeout(() => {
        if (!mp.players.exists(player)) return;
        if (!jobState.has(player.id)) return; // Job stopped during wait

        startCleanerLoop(player);
    }, delay);
});

Job.Register({
    name: 'Servicii de curatenie',
    description: 'Treaba ta este sa te ocupi de curatenia companiilor care te cauta. Ai primit un apel, mergi sa faci curatenie',
    color: 'text-cyan-400',
    requiredHours: 80,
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

        player.call('job:cleaner:start');

        // Init State
        jobState.set(player.id, { lastLocation: -1, queue: [], timeout: null });

        // Delay first location to ensure client is ready
        setTimeout(() => {
            if (mp.players.exists(player) && jobState.has(player.id)) {
                startCleanerLoop(player);
            }
        }, 500);
    },
    async onStop(player: PlayerMp) {
        const state = jobState.get(player.id);
        if (state && state.timeout) {
            clearTimeout(state.timeout);
        }
        jobState.delete(player.id);
        Outfits.unload(player)

        player.call('job:cleaner:stop');
    },
    position: new mp.Vector3(891.8909912109375, -1039.0859375, 35.25155258178711),
})
