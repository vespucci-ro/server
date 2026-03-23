
import { Core } from "../core";
import { OwnedVehicle } from "../database/models/OwnedVehicles";
import { finalizeFuelSaleForStation, getFuelAvailabilityForPumpContext, PumpContext } from "./gasstations";

function resolveVehicleByAnyId(vehicleId: number): VehicleMp | null {
    const direct = mp.vehicles.at(vehicleId);
    if (direct && mp.vehicles.exists(direct)) return direct;
    return null;
}

function round2(value: number) {
    return Number(value.toFixed(2));
}

function parsePumpContext(input?: string): PumpContext | undefined {
    if (!input || typeof input !== 'string') return undefined;
    try {
        const parsed = JSON.parse(input);
        if (!parsed) return undefined;

        const context: PumpContext = {
            x: Number(parsed.x),
            y: Number(parsed.y),
            z: Number(parsed.z),
            model: parsed.model ? String(parsed.model) : undefined,
            dimension: typeof parsed.dimension === 'number' ? parsed.dimension : undefined
        };

        if (!Number.isFinite(context.x) || !Number.isFinite(context.y) || !Number.isFinite(context.z)) {
            return undefined;
        }

        return context;
    } catch (e) {
        return undefined;
    }
}

// Handle fuel purchase
mp.events.add("server:buyFuel", async (player: PlayerMp, vehicleId: number, litersAdded: number, classIdFromClient: number, paymentType: string, _isFull: boolean, _cost: number, pumpContextJson?: string) => {
    if (!player || !mp.players.exists(player)) return;

    const requestedLiters = Number(litersAdded) || 0;
    if (requestedLiters <= 0) return;

    const vehicle = resolveVehicleByAnyId(vehicleId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) {
        player.call('Notifications:Show', ['error', 'Error', 'Vehicul invalid.']);
        return;
    }

    // Distance check? (Disabled to allow filling while walking away)
    // const dist = player.dist(vehicle.position);
    // if (dist > 10) {
    //     player.call('Notifications:Show', ['error', 'Error', 'Esti prea departe de vehicul.']);
    //     return;
    // }

    const data = await Core.GetPlayerData(player);
    if (!data || !data.money) return;

    const classId = Number.isFinite(Number(classIdFromClient)) ? Number(classIdFromClient) : 1;
    const capacity = getVehicleCapacity(classId);
    const storedFuel = vehicle.getVariable('fuelLevel');
    // fuelLevel is stored as PERCENTAGE (0-100), convert to liters for calculation
    const currentPercent = typeof storedFuel === 'number' ? Math.max(0, Math.min(100, storedFuel)) : 100;
    const currentFuelLiters = (currentPercent / 100) * capacity;

    const pumpContext = parsePumpContext(pumpContextJson);
    if (pumpContext && typeof pumpContext.dimension !== 'number') {
        pumpContext.dimension = player.dimension;
    }

    const availability = getFuelAvailabilityForPumpContext(pumpContext);
    if (availability.maxLiters <= 0) {
        player.call('Notifications:Show', ['error', 'Fuel', 'Aceasta benzinarie nu mai are combustibil in stoc.']);
        return;
    }

    const unitPrice = Math.max(0.01, Number(availability.pricePerLiter || 0));
    const availableFunds = paymentType === 'CASH' ? Number(data.money.cash || 0) : Number(data.money.bank || 0);
    const litersAllowedByFunds = Math.max(0, availableFunds / unitPrice);
    if (litersAllowedByFunds <= 0) {
        if (paymentType === 'CASH') {
            player.call('Notifications:Show', ['error', 'Error', `Nu ai suficient cash pentru a plati combustibilul.`]);
        } else {
            player.call('Notifications:Show', ['error', 'Error', `Nu ai suficienti bani in banca pentru a plati combustibilul.`]);
        }
        return;
    }

    const litersRequestedByRules = Math.min(requestedLiters, availability.maxLiters, litersAllowedByFunds);
    const finalFuelLiters = Math.min(currentFuelLiters + litersRequestedByRules, capacity);
    const actualLiters = Math.max(0, finalFuelLiters - currentFuelLiters);
    if (actualLiters <= 0) {
        player.call('Notifications:Show', ['error', 'Fuel', 'Rezervorul este deja plin sau fonduri insuficiente.']);
        return;
    }

    const cost = round2(actualLiters * unitPrice);

    if (cost <= 0) {
        player.call('Notifications:Show', ['error', 'Fuel', 'Cost invalid.']);
        return;
    }

    if (paymentType === 'CASH') {
        if (data.money.cash < cost) {
            player.call('Notifications:Show', ['error', 'Error', `Nu ai suficient cash pentru a plati combustibilul ($${cost.toFixed(2)}).`]);
            return;
        }
        data.money.cash = round2(Number(data.money.cash || 0) - cost);
    } else {
        if (data.money.bank < cost) {
            player.call('Notifications:Show', ['error', 'Error', `Nu ai suficienti bani in banca pentru a plati combustibilul ($${cost.toFixed(2)}).`]);
            return;
        }
        data.money.bank = round2(Number(data.money.bank || 0) - cost);
    }

    data.money.bank = round2(Number(data.money.bank || 0));
    data.money.cash = round2(Number(data.money.cash || 0));

    const finalized = await finalizeFuelSaleForStation(
        availability.stationId,
        actualLiters,
        cost,
        Number(player.rgscId),
        {
            vehicleId: vehicle.id,
            paymentType,
            pumpContext: pumpContext || null
        }
    );

    if (!finalized.ok) {
        player.call('Notifications:Show', ['error', 'Fuel', finalized.error || 'Alimentarea a esuat.']);
        return;
    }

    // Update Player Money
    await Core.SavePlayer(player, data);
    await Core.SavePlayerToDatabase(player);

    player.call('client:banking:update', [round2(Number(data.money.bank || 0)), round2(Number(data.money.cash || 0))]);
    player.call('Notifications:Show', ['success', 'Fuel', `Ai alimentat ${actualLiters.toFixed(2)}L pentru $${cost.toFixed(2)}.`]);

    // Convert back to percentage for storage and client sync
    const finalPercent = (finalFuelLiters / capacity) * 100;

    // Update Vehicle Fuel (stored as percentage)
    vehicle.setVariable('fuelLevel', finalPercent);
    player.call('fuel:update', [finalPercent, capacity]);
    player.call('fuel:vehicleUpdate', [vehicle.id, finalPercent, capacity]);

    // Save to Database if Owned
    const dbId = vehicle.getVariable('ownedVehicleId');
    if (dbId) {
        try {
            await OwnedVehicle.update({ fuel: Math.round(finalPercent) }, { where: { id: dbId } });
        } catch (e) {
            console.error(`[FUEL] Failed to save fuel for vehicle ${dbId}:`, e);
        }
    }
});


// Register vehicle class usage
mp.events.add("fuel:registerClass", (_player: PlayerMp, _vehClass: number) => {
    // This could be used for anti-cheat verification or metrics in future
});

// Periodic saving is no longer needed — fuel is saved to DB on every client sync (fuel:updateLevel)
// and on vehicle park (storeVehicleDirect).

// Event to update fuel level from client (called every 5s by driver)
mp.events.add("fuel:updateLevel", (player: PlayerMp, vehicle: VehicleMp, fuelLevel: number) => {
    if (!vehicle || !mp.vehicles.exists(vehicle)) return;

    // Only the driver can update fuel
    if (player.vehicle === vehicle && player.seat === 0) {
        const safeFuel = Math.max(0, Math.min(100, Number(fuelLevel) || 0));
        vehicle.setVariable('fuelLevel', safeFuel);

        if (safeFuel <= 0) {
            vehicle.setVariable('engine', false);
            vehicle.setVariable('engineState', false);
            mp.players.callInRange(vehicle.position, 100, 'client:vehicle:setEngine', [vehicle.id, false]);
        }

        // OPTIMIZATION: Removed immediate DB update every 5 seconds.
        // Fuel is saved on vehicle park and via periodic staggered save.
    }
});

// Staggered periodic save for all spawned vehicles every 10 minutes
setInterval(() => {
    const vehicles = mp.vehicles.toArray().filter(v => v.getVariable('ownedVehicleId'));
    if (vehicles.length === 0) return;

    const delayInterval = (5 * 60 * 1000) / vehicles.length; // Spread over 5 minutes

    vehicles.forEach((vehicle, index) => {
        setTimeout(async () => {
            if (!mp.vehicles.exists(vehicle)) return;
            const dbId = vehicle.getVariable('ownedVehicleId');
            const fuel = vehicle.getVariable('fuelLevel');
            if (dbId && typeof fuel === 'number') {
                try {
                    await OwnedVehicle.update({ fuel: Math.round(fuel) }, { where: { id: dbId } });
                } catch (e) {}
            }
        }, index * delayInterval);
    });
}, 10 * 60 * 1000);

// Helper to get fuel capacity by class
function getVehicleCapacity(classId: number): number {
    switch (classId) {
        case 0: return 45;  // Compacts
        case 1: return 60;  // Sedans
        case 2: return 75;  // SUVs
        case 3: return 60;  // Coupes
        case 4: return 70;  // Muscle
        case 5: return 60;  // Sports Classics
        case 6: return 65;  // Sports
        case 7: return 80;  // Super
        case 8: return 15;  // Motorcycles
        case 9: return 80;  // Off-road
        case 10: return 100; // Industrial
        case 11: return 80;  // Utility
        case 12: return 70;  // Vans
        case 13: return 0;   // Cycles
        case 14: return 200; // Boats
        case 15: return 300; // Helicopters
        case 16: return 400; // Planes
        case 17: return 60;  // Service
        case 18: return 70;  // Emergency
        case 19: return 150; // Military
        case 20: return 120; // Commercial
        case 21: return 0;   // Trains
        default: return 60;
    }
}

// Sync request when entering vehicle
mp.events.add("fuel:requestSync", (player: PlayerMp, classId?: number) => {
    const vehicle = player.vehicle;
    if (vehicle) {
        const capacity = (typeof classId === 'number') ? getVehicleCapacity(classId) : 60;
        const fuel = vehicle.getVariable('fuelLevel');

        // fuelLevel is stored as PERCENTAGE (0-100)
        let safeFuel = typeof fuel === 'number' ? fuel : 100;
        if (safeFuel > 100) safeFuel = 100;
        if (safeFuel < 0) safeFuel = 0;

        player.call('fuel:update', [safeFuel, capacity]);
    }
});