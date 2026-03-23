import { Job } from ".";
import { taxiLocations, taxiPedModels, ped_scenarios } from "./taxidata";
import { Outfits } from "@/players/outfits";

// Track active rides per player
const activeRides = new Map<PlayerMp, {
    ped: PedMp | null;
    nextRideTimeout: NodeJS.Timeout | null;
}>();

Job.Register({
    name: "Taxi Cab Co",
    description: "Oamenii au nevoie sa se deplaseze dintr-o parte in alta, tu vei fi cel care va face asta posibil.",
    color: "text-yellow-500",
    requiredHours: 55,
    features: [
        { name: "Salariu", icon: "fa-solid fa-dollar-sign", color: "green-400", value: "Variabil" },
        { name: "Vehicul", icon: "fa-solid fa-car", color: "yellow-500", value: "Masina de lucru" }
    ],
    blip: {
        sprite: 198,
        color: 5,
        scale: 1.0,
        shortRange: true,
        name: "Taxi Cab Co"
    },
    position: new mp.Vector3(895.1392822265625, -179.26434326171875, 74.70037078857422),
    async onStart(player: PlayerMp) {
        let jobVeh = mp.vehicles.new('priustaxi', new mp.Vector3(903.9691772460938, -182.55845642089844, 74.01031494140625), {
            heading: 74.70037078857422,
            numberPlate: 'TAXI',
            color: [[300, 300], [300, 300]],
            dimension: player.dimension
        });
        jobVeh.controller = player;

        Outfits.load(player, 'taxi')

        await new Promise((resolve) => setTimeout(resolve, 300));

        player.putIntoVehicle(jobVeh, 0);
        Job.SetJobVehicle(player, jobVeh);

        player.call('job:taxi:start');

        // Initialize ride state
        activeRides.set(player, {
            ped: null,
            nextRideTimeout: null
        });

        // Spawn first customer after 2 seconds
        setTimeout(() => spawnCustomer(player), 2000);
    },
    onStop(player: PlayerMp) {
        const ride = activeRides.get(player);
        if (ride) {
            // Clean up ped
            if (ride.ped && mp.peds.exists(ride.ped)) {
                ride.ped.destroy();
            }
            // Clear timeout
            if (ride.nextRideTimeout) {
                clearTimeout(ride.nextRideTimeout);
            }
            activeRides.delete(player);
        }
        Outfits.unload(player)

        player.call('job:taxi:stop');
    }
});

// --- Spawn Customer ---
function spawnCustomer(player: PlayerMp) {
    if (!mp.players.exists(player)) return;

    const ride = activeRides.get(player);
    if (!ride) return;

    // Prevent spawning if player already has an active ride
    if (ride.ped && mp.peds.exists(ride.ped)) {
        return;
    }

    // Pick random location
    const location = taxiLocations[Math.floor(Math.random() * taxiLocations.length)];

    // Pick random ped model
    const pedModel = taxiPedModels[Math.floor(Math.random() * taxiPedModels.length)].model;

    // Pick random scenario
    const scenario = ped_scenarios[Math.floor(Math.random() * ped_scenarios.length)].scenario;

    // Spawn ped
    const ped = mp.peds.new(
        mp.joaat(pedModel),
        new mp.Vector3(location.x, location.y, location.z),
        {
            heading: location.heading,
            dimension: player.dimension
        }
    );

    ride.ped = ped;

    // After 300ms, send ped data to client
    setTimeout(() => {
        if (mp.players.exists(player) && mp.peds.exists(ped)) {
            player.call('taxi:spawnCustomer', [ped.id, location.x, location.y, location.z, location.heading, pedModel, scenario]);
        }
    }, 300);
}

// --- Request Destination ---
mp.events.add('taxi:requestDestination', (player: PlayerMp) => {
    const ride = activeRides.get(player);
    if (!ride || !ride.ped) return;

    // Pick random destination (different from pickup)
    let destination = taxiLocations[Math.floor(Math.random() * taxiLocations.length)];

    // Send to client
    player.call('taxi:setDestination', [destination.x, destination.y, destination.z]);
});

// --- Complete Ride ---
mp.events.add('taxi:completeRide', async (player: PlayerMp, fare: number) => {
    const ride = activeRides.get(player);
    if (!ride) return;

    // Clean up ped
    if (ride.ped && mp.peds.exists(ride.ped)) {
        setTimeout(() => {
            if (ride.ped && mp.peds.exists(ride.ped)) {
                ride.ped.destroy();
            }
        }, 5000); // Destroy after 5 seconds
        ride.ped = null;
    }

    // Pay player using Job.RewardPlayer to track earnings
    const success = await Job.RewardPlayer(player, fare);

    if (success) {
        player.outputChatBox(`~g~Taxi: ~w~Ai primit ~g~$${fare}~w~ pentru cursa!`);
    }

    // Schedule next ride (10-30 seconds)
    const delay = 10000 + Math.random() * 20000;

    ride.nextRideTimeout = setTimeout(() => {
        if (mp.players.exists(player)) {
            spawnCustomer(player);
        }
    }, delay);
});

