import { Outfits } from "@/players/outfits";
import { Job } from "./index";

const FIRETRUK_HASH = mp.joaat('firetruk');
const MAX_REWARD_DISTANCE_TO_TRUCK = 60.0;

Job.Register({
    name: "Pompier",
    description: "Stinge incendiile si protejeaza cetatenii.",
    color: "text-red-500",
    requiredHours: 0,
    features: [
        { name: "Salariu", icon: "fa-solid fa-dollar-sign", color: "green-400", value: "Variabil" },
        { name: "Vehicul", icon: "fa-solid fa-truck-medical", color: "red-500", value: "Autospeciala" }
    ],
    blip: {
        sprite: 436,
        color: 1,
        scale: 1.0,
        shortRange: true,
        name: "Statie Pompieri"
    },
    position: new mp.Vector3(214.93, -1651.13, 29.80),

    onStart: async (player) => {
        // --- Spawn blocking check ---
        const spawnPos = new mp.Vector3(217.65, -1639.91, 29.55);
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
            player.call('Notifications:Show', ['error', 'Pompier', 'Zona de spawn este ocupată! Mută vehiculele din zonă.']);
            Job.Stop(player);
            return;
        }

        // Spawn Vehicle at specified location
        const veh = mp.vehicles.new(mp.joaat('firetruk'), spawnPos, {
            heading: 21.59,
            color: [[300, 300], [300, 300]],
            numberPlate: "FIRE",
            dimension: player.dimension
        });
        veh.controller = player;

        Outfits.load(player, 'pompier')

        player.putIntoVehicle(veh, 0);
        Job.SetJobVehicle(player, veh);

        // Spawn first fire immediately
        spawnRandomFire(player);

        // Start vehicle existence check interval (every 5 seconds)
        const vehicleCheckInterval = setInterval(() => {
            if (!mp.players.exists(player)) {
                clearInterval(vehicleCheckInterval);
                return;
            }

            // Check if vehicle still exists
            if (!mp.vehicles.exists(veh)) {
                console.log(`[Fireman] Vehicle destroyed for player ${player.name}, stopping job`);
                clearInterval(vehicleCheckInterval);
                Job.Stop(player);
            }
        }, 5000); // Check every 5 seconds

        // Store interval to clear on stop
        (player as any).firemanVehicleCheck = vehicleCheckInterval;
    },

    onStop: (player) => {
        // Clear any pending fire timeout
        if ((player as any).firemanTimeout) {
            clearTimeout((player as any).firemanTimeout);
            delete (player as any).firemanTimeout;
        }

        Outfits.unload(player)

        // Clear vehicle check interval
        if ((player as any).firemanVehicleCheck) {
            clearInterval((player as any).firemanVehicleCheck);
            delete (player as any).firemanVehicleCheck;
        }
    }
});

// Helper to pick random location
function spawnRandomFire(player: PlayerMp) {
    const fireLocations = [
        {
            "name": "pompier",
            "x": 347.5411682128906,
            "y": -413.9260559082031,
            "z": 45.22175216674805,
            "heading": -13.830790519714355,
            "timestamp": "2026-02-13T22:08:07.087Z"
        },
        {
            "name": "pompier",
            "x": 217.93850708007812,
            "y": -19.590789794921875,
            "z": 69.8963851928711,
            "heading": 1.5302082300186157,
            "timestamp": "2026-02-13T22:08:17.271Z"
        },
        {
            "name": "pompier",
            "x": 1318.8533935546875,
            "y": -1528.0340576171875,
            "z": 51.410274505615234,
            "heading": -132.45596313476562,
            "timestamp": "2026-02-13T22:08:38.473Z"
        },
        {
            "name": "pompier",
            "x": -1512.8121337890625,
            "y": -209.1322784423828,
            "z": 52.80668640136719,
            "heading": -84.31604766845703,
            "timestamp": "2026-02-13T22:09:08.513Z"
        },
        {
            "name": "pompier",
            "x": -163.91424560546875,
            "y": 285.4097900390625,
            "z": 93.76380920410156,
            "heading": 9.74643325805664,
            "timestamp": "2026-02-13T22:09:23.989Z"
        },
        {
            "name": "pompier",
            "x": 878.1392211914062,
            "y": -801.74365234375,
            "z": 41.62355041503906,
            "heading": 0.0519777350127697,
            "timestamp": "2026-02-13T22:09:36.998Z"
        },
        {
            "name": "pompier",
            "x": 1388.9769287109375,
            "y": -569.4497680664062,
            "z": 74.49650573730469,
            "heading": -72.04902648925781,
            "timestamp": "2026-02-13T22:09:44.803Z"
        },
        {
            "name": "pompier",
            "x": -99.37628936767578,
            "y": -285.6965637207031,
            "z": 42.847904205322266,
            "heading": -174.2360382080078,
            "timestamp": "2026-02-13T22:10:00.458Z"
        },
        {
            "name": "pompier",
            "x": -545.7796630859375,
            "y": -745.1061401367188,
            "z": 32.5767822265625,
            "heading": 175.63487243652344,
            "timestamp": "2026-02-13T22:10:07.667Z"
        },
        {
            "name": "pompier",
            "x": -1254.87548828125,
            "y": -1372.11279296875,
            "z": 4.035980701446533,
            "heading": 137.1436004638672,
            "timestamp": "2026-02-13T22:10:21.107Z"
        },
        {
            "name": "pompier",
            "x": -1126.1212158203125,
            "y": -1279.2105712890625,
            "z": 7.20602560043335,
            "heading": 33.186126708984375,
            "timestamp": "2026-02-13T22:10:28.078Z"
        },
        {
            "name": "pompier",
            "x": -1058.4053955078125,
            "y": -1007.3232421875,
            "z": 2.1760406494140625,
            "heading": -59.30644607543945,
            "timestamp": "2026-02-13T22:10:37.323Z"
        },
        {
            "name": "pompier",
            "x": -1827.8162841796875,
            "y": 79.91070556640625,
            "z": 74.63298034667969,
            "heading": -145.08395385742188,
            "timestamp": "2026-02-13T22:10:49.492Z"
        },
        {
            "name": "pompier",
            "x": -1188.159912109375,
            "y": 414.0216979980469,
            "z": 75.3122329711914,
            "heading": 28.665496826171875,
            "timestamp": "2026-02-13T22:10:57.387Z"
        },
        {
            "name": "pompier",
            "x": -216.5322265625,
            "y": 186.53688049316406,
            "z": 79.42430114746094,
            "heading": -103.46429443359375,
            "timestamp": "2026-02-13T22:11:06.341Z"
        },
        {
            "name": "pompier",
            "x": -197.89361572265625,
            "y": 86.24015045166016,
            "z": 69.75653839111328,
            "heading": 179.11846923828125,
            "timestamp": "2026-02-13T22:11:11.603Z"
        },
        {
            "name": "pompier",
            "x": 328.13677978515625,
            "y": -424.9894714355469,
            "z": 44.64522933959961,
            "heading": -109.74391174316406,
            "timestamp": "2026-02-13T22:11:18.234Z"
        },
        {
            "name": "pompier",
            "x": 658.8648681640625,
            "y": -927.4229736328125,
            "z": 21.870777130126953,
            "heading": 28.304534912109375,
            "timestamp": "2026-02-13T22:11:25.925Z"
        },
        {
            "name": "pompier",
            "x": 1142.3555908203125,
            "y": -982.1732177734375,
            "z": 46.131507873535156,
            "heading": 147.49693298339844,
            "timestamp": "2026-02-13T22:11:37.103Z"
        },
        {
            "name": "pompier",
            "x": 1256.446533203125,
            "y": -1395.9473876953125,
            "z": 35.5207405090332,
            "heading": -133.475830078125,
            "timestamp": "2026-02-13T22:11:42.461Z"
        }
    ];

    const randomLoc = fireLocations[Math.floor(Math.random() * fireLocations.length)];

    // Send event to client
    player.call('fireman:requestFire', [JSON.stringify(randomLoc)]);
}

// Event handler for fire extinguished
mp.events.add('fireman:fireExtinguished', async (player: PlayerMp, _clientReward: number) => {
    try {
        const jobVeh = Job.GetJobVehicle(player);
        if (!jobVeh || !mp.vehicles.exists(jobVeh)) {
            player.call('Notifications:Show', ['error', 'Pompier', 'Nu ai autospeciala activa.']);
            return;
        }

        if (jobVeh.model !== FIRETRUK_HASH) {
            player.call('Notifications:Show', ['error', 'Pompier', 'Trebuie sa folosesti autospeciala pompierilor.']);
            return;
        }

        if (jobVeh.dimension !== player.dimension) {
            player.call('Notifications:Show', ['error', 'Pompier', 'Nu esti in aceeasi dimensiune cu autospeciala.']);
            return;
        }

        const distToTruck = player.dist(jobVeh.position);
        const canReceiveReward = distToTruck <= MAX_REWARD_DISTANCE_TO_TRUCK;

        if (canReceiveReward) {
            // Override whatever the client requested
            await Job.RewardPlayer(player, 700);
        } else {
            player.call('Notifications:Show', ['warning', 'Pompier', 'Ai stins incendiul, dar esti prea departe de autospeciala pentru recompensa.']);
        }

        // Always continue the loop immediately, without cooldown.
        if (mp.players.exists(player)) {
            spawnRandomFire(player);
        }
    } catch (error) {
        console.error(`[Fireman] Error in fireman:fireExtinguished for ${player.name}:`, error);
        if (mp.players.exists(player)) {
            player.call('Notifications:Show', ['error', 'Pompier', 'A aparut o eroare la validarea incendiului stins.']);
        }
    }
});
