import { Keybinds } from "@/keybinds";
import { BlipManager } from "@/miscs/blipmanager";
import { Key } from "@/miscs/enums";
import { PlayerData } from "@/players/data";
import { getNearbyPumpConstraintsForFuel, getNearbyPumpContextForFuel } from "./gasstations";

// Per-vehicle fuel tracking
const vehicleFuelMap = new Map<number, { fuel: number; capacity: number }>();

let currentFuel = 0;
let pumpObj = null as any;
let attachedPump: any = null;

let tankCapacity = 50; // default, updated by server
let lastUpdate = Date.now();
let currentVehicleId: number | null = null;

const BASE_IDLE = 0.005; // L/s idle
const SPEED_FACTOR = 0.0002; // L/s per km/h
const CONSUMPTION_SMOOTH = 0.95; // smoothing for display
const LOW_FUEL_START_PERCENT = 20; // start progressive performance loss under this %
const MIN_LOW_FUEL_SPEED_KMH = 25; // near-empty top speed cap (before hard 0 fuel stop)
const NORMAL_MAX_SPEED_KMH = 1000; // reset cap when fuel is healthy

// for HUD
let avgConsumptionL100 = 0; // liters per 100 km (smoothed)
let distanceTravelled = 0;

// Track sputters & stalls without touching VehicleMp
const sputterUntil = new WeakMap<VehicleMp, number>();
const stallUntil = new WeakMap<VehicleMp, number>();

// Refueling state
let isRefueling = false;
let refuelStartTime = 0;
let refuelLitersPerSecond = 0.5; // Liters per second during refueling
let isHoldingNozzle = false;
let nozzleInVehicle = false;
let attachedVehicle: VehicleMp | null = null;
let nozzle: any = null;
let ropeId: any = null;
let totalCost = 0;

function getPlayerCashForRefuel(): number {
    const cash = Number(PlayerData?.money?.cash);
    return Number.isFinite(cash) ? Math.max(0, cash) : 0;
}

function getRefuelLimits(vehicleFuelData: { fuel: number; capacity: number }) {
    const constraints = getNearbyPumpConstraintsForFuel();
    const pricePerLiter = Math.max(0.01, Number(constraints.pricePerLiter || getPricePerLiter() || 1));
    const litersUntilTankFull = Math.max(0, vehicleFuelData.capacity - vehicleFuelData.fuel);
    const litersByCash = Math.max(0, getPlayerCashForRefuel() / pricePerLiter);
    const litersByStation = constraints.isLinked ? Math.max(0, Number(constraints.availableLiters || 0)) : Number.MAX_SAFE_INTEGER;
    const maxLiters = Math.max(0, Math.min(litersUntilTankFull, litersByCash, litersByStation));

    return {
        constraints,
        pricePerLiter,
        maxLiters
    };
}

// Helper functions for vehicle fuel tracking
function setVehicleFuel(vehicleId: number, fuel: number, capacity: number) {
    vehicleFuelMap.set(vehicleId, { fuel, capacity });
}

function getVehicleFuel(
    vehicleId: number
): { fuel: number; capacity: number } | null {
    return vehicleFuelMap.get(vehicleId) || null;
}

function getVehicleCapacityByClass(classId: number): number {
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

function updateCurrentVehicleFuel(fuel: number, capacity: number) {
    // Override capacity based on vehicle class if we are in a vehicle
    const veh = mp.players.local.vehicle;
    if (veh) {
        tankCapacity = getVehicleCapacityByClass(veh.getClass());
    } else {
        tankCapacity = capacity;
    }

    currentFuel = Math.min(fuel, tankCapacity);

    if (currentVehicleId !== null) {
        setVehicleFuel(currentVehicleId, currentFuel, tankCapacity);
    }
}

// ===== Events from server (fuel values are PERCENTAGE 0-100) =====
mp.events.add("fuel:update", (fuelPercent: number, cap: number) => {
    // Server sends percentage — convert to liters for internal use
    const veh = mp.players.local.vehicle;
    const capacity = veh ? getVehicleCapacityByClass(veh.getClass()) : cap;
    const fuelLiters = (fuelPercent / 100) * capacity;
    updateCurrentVehicleFuel(fuelLiters, capacity);
});

mp.events.add(
    "fuel:vehicleUpdate",
    (vehicleId: number, fuelPercent: number, cap: number) => {
        // Server sends percentage — convert to liters for internal use
        const fuelLiters = (fuelPercent / 100) * cap;
        setVehicleFuel(vehicleId, fuelLiters, cap);

        if (currentVehicleId === vehicleId) {
            updateCurrentVehicleFuel(fuelLiters, cap);
        }
    }
);

mp.events.add("playerEnterVehicle", (vehicle: VehicleMp, seat: number) => {
    currentVehicleId = vehicle.id;

    const cachedFuel = getVehicleFuel(vehicle.id);
    if (cachedFuel) {
        updateCurrentVehicleFuel(cachedFuel.fuel, cachedFuel.capacity);
    }

    if (seat === -1) {
        const vehClass = vehicle.getClass();
        mp.events.callRemote("fuel:registerClass", vehClass);
    }
    mp.events.callRemote("fuel:requestSync", vehicle.getClass());

    // If player enters vehicle holding nozzle, reset.
    // If nozzle is IN vehicle (pumping), allow it to continue.
    if (isHoldingNozzle) {
        resetNozzleState();
    }
});

mp.events.add("playerExitVehicle", (vehicle: VehicleMp, seat: number) => {
    if (currentVehicleId === vehicle.id) {
        setVehicleFuel(vehicle.id, currentFuel, tankCapacity);
        // Sync fuel PERCENTAGE to server immediately on exit
        // @ts-ignore
        mp.events.callRemote('fuel:updateLevel', vehicle, getFuelPercent());
        currentVehicleId = null;
    }
});

// Handle vehicle destruction
mp.events.add("entityDestroy", (entity: any) => {
    if (entity && entity.type === "vehicle") {
        // If the attached vehicle was destroyed, reset nozzle state
        if (attachedVehicle && entity.id === attachedVehicle.id) {
            resetNozzleState();
        }
        // Clean up fuel data for destroyed vehicle
        if (vehicleFuelMap.has(entity.id)) {
            vehicleFuelMap.delete(entity.id);
        }
    }
});

// ===== Main Simulation =====
mp.events.add("render", () => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    if (currentVehicleId !== veh.id) {
        currentVehicleId = veh.id;
        const cachedFuel = getVehicleFuel(veh.id);
        if (cachedFuel) {
            updateCurrentVehicleFuel(cachedFuel.fuel, cachedFuel.capacity);
        }
    }

    const now = Date.now();
    const dt = (now - lastUpdate) / 1000.0;
    lastUpdate = now;

    // Only process fuel consumption and effects if the local player is the driver
    const isDriver = veh.getPedInSeat(-1) === mp.players.local.handle;

    if (veh.getIsEngineRunning() && isDriver) {
        const speedMps = veh.getSpeed();
        const speedKmh = speedMps * 3.6;

        distanceTravelled += (speedMps * dt) / 1000.0;

        const consumption = (BASE_IDLE + SPEED_FACTOR * speedKmh) * dt;
        const newFuel = Math.max(0, currentFuel - consumption);
        updateCurrentVehicleFuel(newFuel, tankCapacity);

        if (speedKmh > 1) {
            const instL100 = (consumption * 100) / ((speedMps * dt) / 1000.0);
            if (!isNaN(instL100) && instL100 < 100) {
                avgConsumptionL100 =
                    avgConsumptionL100 * CONSUMPTION_SMOOTH +
                    instL100 * (1 - CONSUMPTION_SMOOTH);
            }
        }
    }

    // Process effects for the driver
    if (isDriver) {
        const safeCapacity = Math.max(1, tankCapacity);
        const fuelPercent = Math.max(0, Math.min(100, (currentFuel / safeCapacity) * 100));
        let targetTorqueMultiplier = 1.0;
        let targetMaxSpeedKmh = NORMAL_MAX_SPEED_KMH;

        // Progressive low-fuel performance degradation.
        if (fuelPercent > 0 && fuelPercent < LOW_FUEL_START_PERCENT) {
            const ratio = fuelPercent / LOW_FUEL_START_PERCENT; // 0..1
            targetTorqueMultiplier = Math.max(0.2, 0.2 + (0.8 * ratio));
            targetMaxSpeedKmh = Math.max(
                MIN_LOW_FUEL_SPEED_KMH,
                MIN_LOW_FUEL_SPEED_KMH + ((120 - MIN_LOW_FUEL_SPEED_KMH) * ratio)
            );
        }

        // Low fuel behavior
        if (currentFuel < tankCapacity * 0.1 && currentFuel > 0) {
            if (veh.getIsEngineRunning() && Math.random() < 0.15) playExhaustSmoke(veh, 1.0);
        }

        if (currentFuel < tankCapacity * 0.05 && currentFuel > 0) {
            if (veh.getIsEngineRunning() && Math.random() < 0.05) {
                mp.game.audio.playSoundFromEntity(
                    -1,
                    "Backfire",
                    veh.handle,
                    "DLC_HEISTS_BIOLAB_FINALE_SOUNDS",
                    false,
                    0
                );
                playBackfireFX(veh);
            }

            if (!sputterUntil.has(veh) || now > (sputterUntil.get(veh) || 0)) {
                if (Math.random() < 0.08) sputterUntil.set(veh, now + 1200);
            }
            
            if ((sputterUntil.get(veh) || 0) > now) {
                targetTorqueMultiplier = Math.min(targetTorqueMultiplier, 0.1); // Sputter effect by severely lowering torque
            }

            if (!stallUntil.has(veh) || now > (stallUntil.get(veh) || 0)) {
                if (veh.getIsEngineRunning() && Math.random() < 0.003) {
                    veh.setEngineOn(false, true, true);
                    stallUntil.set(veh, now + 5000);
                    mp.gui.chat.push("!{#ffcc00}Motorul da rateuri și se oprește subit!");
                }
            } else {
                if (!veh.getIsEngineRunning() && now > (stallUntil.get(veh) || 0)) {
                    // Try to restart automatically after stall period if we still have some fuel
                    if (currentFuel > 0) {
                        veh.setEngineOn(true, false, true);
                        mp.gui.chat.push("!{#66ff66}Motorul reporneste chinuit...");
                    }
                }
            }
        }

        // Extremely low or 0 fuel behavior
        if (currentFuel <= 0) {
            if (veh.getIsEngineRunning()) {
                veh.setEngineOn(false, true, true);
                mp.gui.chat.push("!{#ff3333}Ai ramas fara combustibil!");
            }

            // Hard lock when tank is empty: no acceleration and no engine output.
            veh.setEngineOn(false, true, true);
            targetTorqueMultiplier = 0.0;
            targetMaxSpeedKmh = 0;
            
            if (veh.getSpeed() < 0.5) {
                mp.game.controls.disableControlAction(0, 71, true); // Accelerate
                mp.game.controls.disableControlAction(0, 72, true); // Brake/Reverse
            } else {
                mp.game.controls.disableControlAction(0, 71, true); // Accelerate
            }
        }

        veh.setEngineTorqueMultiplier(targetTorqueMultiplier);
        veh.setMaxSpeed(targetMaxSpeedKmh / 3.6);
    }

    // Check if vehicle is driving away with nozzle attached
    // Old explosion logic removed. Now handled in render loop.
    if (nozzleInVehicle && attachedVehicle && attachedVehicle === veh) {
        // Reset state if player enters vehicle (safety, though we allow entering now if not moving)
        // Actually, we want to allow entering.
        // But if we are entering, we shouldn't reset immediately unless we want to stop refueling?
        // User asked for AUTO-FILL so we should NOT reset here.
        // Logic is now:
        // - If moving > 0.5 && > 50m from pump -> Explode (Render Loop)
        // - If walking away -> Continue (Auto-fill)

        // So this block might be unnecessary or should just be empty/removed to avoid conflict.
    }

    // Fuel is synced to HUD via speedometer.ts calling getFuelPercent()
});

// Periodic sync to server (every 5s for accurate garage/DB values)
// Sends PERCENTAGE (0-100) not liters
setInterval(() => {
    const veh = mp.players.local.vehicle;
    if (veh && veh.getPedInSeat(-1) === mp.players.local.handle) {
        // @ts-ignore
        mp.events.callRemote('fuel:updateLevel', veh, getFuelPercent());
    }
}, 5000);

// ===== Particle Helpers =====
function ensurePtfxDict(dict: string) {
    if (!mp.game.streaming.hasNamedPtfxAssetLoaded(dict)) {
        mp.game.streaming.requestNamedPtfxAsset(dict);
    }
}

function playBackfireFX(veh: VehicleMp) {
    ensurePtfxDict("core");
    mp.game.graphics.setPtfxAssetNextCall("core");
    const pos = veh.getWorldPositionOfBone(veh.getBoneIndexByName("exhaust"));
    mp.game.graphics.startParticleFxNonLoopedAtCoord(
        "veh_backfire",
        pos.x,
        pos.y,
        pos.z,
        0,
        0,
        0,
        1.5,
        false,
        false,
        false
    );
}

function playExhaustSmoke(veh: VehicleMp, intensity: number) {
    ensurePtfxDict("core");
    mp.game.graphics.setPtfxAssetNextCall("core");
    const pos = veh.getWorldPositionOfBone(veh.getBoneIndexByName("exhaust"));
    mp.game.graphics.startParticleFxNonLoopedAtCoord(
        "exp_grd_bzgas_smoke",
        pos.x,
        pos.y,
        pos.z,
        0,
        0,
        0,
        0.5 + intensity,
        false,
        false,
        false
    );
}

export function getFuelLevel(): number {
    return currentFuel;
}

export function getTankCapacity(): number {
    return tankCapacity;
}

export function getFuelPercent(): number {
    return (currentFuel / tankCapacity) * 100;
}

export function getVehicleFuelData(
    vehicleId: number
): { fuel: number; capacity: number } | null {
    return getVehicleFuel(vehicleId);
}

export function getPricePerLiter(): number {
    const context = getNearbyPumpContextForFuel();
    if (!context) return 1.5;
    return Number(context.pricePerLiter) || 1.5;
}

let gasStations = [
    {
        coordinates: {
            X: 49.418720245361328,
            Y: 2778.79296875,
            Z: 58.043949127197266,
        },
        pumps: [
            {
                X: 49.499210357666016,
                Y: 2778.912109375,
                Z: 58.043991088867188,
            },
        ],
    },
    {
        coordinates: {
            X: 263.8948974609375,
            Y: 2606.462890625,
            Z: 44.983390808105469,
        },
        pumps: [
            {
                X: 263.17318725585938,
                Y: 2606.514892578125,
                Z: 44.9852409362793,
            },
            {
                X: 265.07391357421875,
                Y: 2606.89990234375,
                Z: 44.9852409362793,
            },
        ],
    },
    {
        coordinates: {
            X: 1039.9580078125,
            Y: 2671.134033203125,
            Z: 39.550910949707031,
        },
        pumps: [
            {
                X: 1043.2860107421875,
                Y: 2668.31591796875,
                Z: 39.6953010559082,
            },
            {
                X: 1035.779052734375,
                Y: 2667.884033203125,
                Z: 39.598419189453125,
            },
            {
                X: 1035.363037109375,
                Y: 2674.14599609375,
                Z: 39.6953010559082,
            },
            {
                X: 1043.22802734375,
                Y: 2674.72705078125,
                Z: 39.692588806152344,
            },
        ],
    },
    {
        coordinates: {
            X: 1207.260009765625,
            Y: 2660.175048828125,
            Z: 37.899959564208984,
        },
        pumps: [
            {
                X: 1208.802978515625,
                Y: 2659.409912109375,
                Z: 38.292949676513672,
            },
            {
                X: 1209.3819580078125,
                Y: 2658.550048828125,
                Z: 38.292961120605469,
            },
            {
                X: 1206.1639404296875,
                Y: 2662.242919921875,
                Z: 38.292961120605469,
            },
        ],
    },
    {
        coordinates: {
            X: 2539.68505859375,
            Y: 2594.19189453125,
            Z: 37.944881439208984,
        },
        pumps: [
            {
                X: 2540.0458984375,
                Y: 2594.929931640625,
                Z: 37.941139221191406,
            },
        ],
    },
    {
        coordinates: {
            X: 2679.85791015625,
            Y: 3263.946044921875,
            Z: 55.240570068359375,
        },
        pumps: [
            {
                X: 2680.89208984375,
                Y: 3266.343994140625,
                Z: 55.156509399414062,
            },
            {
                X: 2678.446044921875,
                Y: 3262.31201171875,
                Z: 55.156818389892578,
            },
        ],
    },
    {
        coordinates: {
            X: 2005.0550537109375,
            Y: 3773.886962890625,
            Z: 32.4039306640625,
        },
        pumps: [
            {
                X: 2009.2080078125,
                Y: 3776.83203125,
                Z: 32.147579193115234,
            },
            {
                X: 2006.240966796875,
                Y: 3775.010009765625,
                Z: 32.1514892578125,
            },
            {
                X: 2003.9210205078125,
                Y: 3773.583984375,
                Z: 32.14501953125,
            },
            {
                X: 2001.4840087890625,
                Y: 3772.196044921875,
                Z: 32.146701812744141,
            },
        ],
    },
    {
        coordinates: {
            X: 1687.156005859375,
            Y: 4929.39208984375,
            Z: 42.078090667724609,
        },
        pumps: [
            {
                X: 1684.635986328125,
                Y: 4931.69580078125,
                Z: 41.929531097412109,
            },
            {
                X: 1690.1689453125,
                Y: 4927.81591796875,
                Z: 41.919490814208984,
            },
        ],
    },
    {
        coordinates: {
            X: 1701.31396484375,
            Y: 6416.02783203125,
            Z: 32.763950347900391,
        },
        pumps: [
            {
                X: 1701.72900390625,
                Y: 6416.4228515625,
                Z: 32.988300323486328,
            },
            {
                X: 1697.7020263671875,
                Y: 6418.27587890625,
                Z: 32.396610260009766,
            },
            {
                X: 1705.75,
                Y: 6414.47607421875,
                Z: 32.471309661865234,
            },
        ],
    },
    {
        coordinates: {
            X: 179.8572998046875,
            Y: 6602.8388671875,
            Z: 31.8681697845459,
        },
        pumps: [
            {
                X: 172.11669921875,
                Y: 6603.4599609375,
                Z: 31.767589569091797,
            },
            {
                X: 179.74920654296875,
                Y: 6604.9619140625,
                Z: 31.750480651855469,
            },
            {
                X: 187.04389953613281,
                Y: 6606.25390625,
                Z: 31.751010894775391,
            },
        ],
    },
    {
        coordinates: {
            X: -94.461990356445312,
            Y: 6419.59423828125,
            Z: 31.489519119262695,
        },
        pumps: [
            {
                X: -97.033683776855469,
                Y: 6416.826171875,
                Z: 31.386800765991211,
            },
            {
                X: -91.3159408569336,
                Y: 6422.505859375,
                Z: 31.342670440673828,
            },
        ],
    },
    {
        coordinates: {
            X: -2554.99609375,
            Y: 2334.402099609375,
            Z: 33.078029632568359,
        },
        pumps: [
            {
                X: -2551.4208984375,
                Y: 2327.216064453125,
                Z: 33.017440795898438,
            },
            {
                X: -2558.01806640625,
                Y: 2327.195068359375,
                Z: 33.078041076660156,
            },
            {
                X: -2558.60791015625,
                Y: 2334.410888671875,
                Z: 32.963539123535156,
            },
            {
                X: -2552.719970703125,
                Y: 2334.7060546875,
                Z: 32.972648620605469,
            },
            {
                X: -2552.409912109375,
                Y: 2341.948974609375,
                Z: 33.005199432373047,
            },
            {
                X: -2558.843017578125,
                Y: 2340.989013671875,
                Z: 33.010990142822266,
            },
        ],
    },
    {
        coordinates: {
            X: -1800.375,
            Y: 803.66192626953125,
            Z: 138.65119934082031,
        },
        pumps: [
            {
                X: -1796.2939453125,
                Y: 811.601806640625,
                Z: 138.50579833984375,
            },
            {
                X: -1790.8709716796875,
                Y: 806.37408447265625,
                Z: 138.20289611816406,
            },
            {
                X: -1797.1510009765625,
                Y: 800.720703125,
                Z: 138.38909912109375,
            },
            {
                X: -1802.280029296875,
                Y: 806.30792236328125,
                Z: 138.37510681152344,
            },
            {
                X: -1808.656982421875,
                Y: 799.99041748046875,
                Z: 138.427001953125,
            },
            {
                X: -1803.636962890625,
                Y: 794.51141357421875,
                Z: 138.40969848632813,
            },
        ],
    },
    {
        coordinates: {
            X: -1437.6219482421875,
            Y: -276.74758911132812,
            Z: 46.207710266113281,
        },
        pumps: [
            {
                X: -1444.3399658203125,
                Y: -274.1885986328125,
                Z: 46.119308471679688,
            },
            {
                X: -1435.3900146484375,
                Y: -284.62548828125,
                Z: 46.122360229492188,
            },
            {
                X: -1428.98095703125,
                Y: -278.96749877929688,
                Z: 46.108089447021484,
            },
            {
                X: -1438.0030517578125,
                Y: -268.39871215820312,
                Z: 46.075351715087891,
            },
        ],
    },
    {
        coordinates: {
            X: -2096.242919921875,
            Y: -320.28671264648438,
            Z: 13.168569564819336,
        },
        pumps: [
            {
                X: -2089.239990234375,
                Y: -327.372802734375,
                Z: 13.028949737548828,
            },
            {
                X: -2088.4560546875,
                Y: -320.83160400390625,
                Z: 12.974220275878906,
            },
            {
                X: -2087.032958984375,
                Y: -312.79739379882812,
                Z: 12.906490325927734,
            },
            {
                X: -2095.93310546875,
                Y: -311.92739868164062,
                Z: 12.90725040435791,
            },
            {
                X: -2096.466064453125,
                Y: -320.41830444335938,
                Z: 13.028849601745606,
            },
            {
                X: -2097.3359375,
                Y: -326.397705078125,
                Z: 12.88916015625,
            },
            {
                X: -2105.950927734375,
                Y: -325.5889892578125,
                Z: 12.935210227966309,
            },
            {
                X: -2105.10302734375,
                Y: -319.01840209960938,
                Z: 12.877900123596191,
            },
            {
                X: -2104.419921875,
                Y: -311.00900268554688,
                Z: 12.933449745178223,
            },
        ],
    },
    {
        coordinates: {
            X: -724.61920166015625,
            Y: -935.1630859375,
            Z: 19.213859558105469,
        },
        pumps: [
            {
                X: -715.043212890625,
                Y: -932.56378173828125,
                Z: 19.07505989074707,
            },
            {
                X: -715.4774169921875,
                Y: -939.2255859375,
                Z: 19.350490570068359,
            },
            {
                X: -723.8599853515625,
                Y: -939.2935791015625,
                Z: 18.862829208374023,
            },
            {
                X: -723.7554931640625,
                Y: -932.4473876953125,
                Z: 19.402450561523438,
            },
            {
                X: -732.39312744140625,
                Y: -932.56280517578125,
                Z: 19.413459777832031,
            },
            {
                X: -732.469970703125,
                Y: -939.54620361328125,
                Z: 18.945060729980469,
            },
        ],
    },
    {
        coordinates: {
            X: -526.019775390625,
            Y: -1211.0030517578125,
            Z: 18.184829711914062,
        },
        pumps: [
            {
                X: -518.49932861328125,
                Y: -1209.4429931640625,
                Z: 18.077829360961914,
            },
            {
                X: -521.27471923828125,
                Y: -1208.4019775390625,
                Z: 18.061979293823242,
            },
            {
                X: -526.128173828125,
                Y: -1206.4019775390625,
                Z: 18.068170547485352,
            },
            {
                X: -528.5460205078125,
                Y: -1204.93798828125,
                Z: 18.089929580688477,
            },
            {
                X: -532.3411865234375,
                Y: -1212.7740478515625,
                Z: 18.075939178466797,
            },
            {
                X: -529.4605712890625,
                Y: -1213.782958984375,
                Z: 18.075889587402344,
            },
            {
                X: -524.92578125,
                Y: -1216.4420166015625,
                Z: 18.039810180664062,
            },
            {
                X: -522.18072509765625,
                Y: -1217.3709716796875,
                Z: 18.076009750366211,
            },
        ],
    },
    {
        coordinates: {
            X: -70.21484375,
            Y: -1761.7919921875,
            Z: 29.534019470214844,
        },
        pumps: [
            {
                X: -63.784229278564453,
                Y: -1767.8070068359375,
                Z: 29.5849609375,
            },
            {
                X: -61.2121696472168,
                Y: -1760.782958984375,
                Z: 29.573970794677734,
            },
            {
                X: -69.465591430664062,
                Y: -1758.156982421875,
                Z: 29.255090713500977,
            },
            {
                X: -72.028778076171875,
                Y: -1765.1300048828125,
                Z: 29.238740921020508,
            },
            {
                X: -80.310966491699219,
                Y: -1762.1650390625,
                Z: 29.508279800415039,
            },
            {
                X: -77.669830322265625,
                Y: -1755.0770263671875,
                Z: 29.527690887451172,
            },
        ],
    },
    {
        coordinates: {
            X: 265.64840698242188,
            Y: -1261.3089599609375,
            Z: 29.292940139770508,
        },
        pumps: [
            {
                X: 273.88919067382812,
                Y: -1268.60595703125,
                Z: 29.508960723876953,
            },
            {
                X: 273.91018676757812,
                Y: -1261.3409423828125,
                Z: 29.458410263061523,
            },
            {
                X: 273.9552001953125,
                Y: -1253.5550537109375,
                Z: 29.004629135131836,
            },
            {
                X: 265.08810424804688,
                Y: -1253.458984375,
                Z: 29.534889221191406,
            },
            {
                X: 264.59759521484375,
                Y: -1261.260986328125,
                Z: 29.443119049072266,
            },
            {
                X: 265.19259643554688,
                Y: -1268.5030517578125,
                Z: 29.069480895996094,
            },
            {
                X: 256.46160888671875,
                Y: -1268.6259765625,
                Z: 29.551509857177734,
            },
            {
                X: 256.51739501953125,
                Y: -1261.2869873046875,
                Z: 28.948049545288086,
            },
            {
                X: 256.47250366210938,
                Y: -1253.448974609375,
                Z: 29.557689666748047,
            },
        ],
    },
    {
        coordinates: {
            X: 819.65380859375,
            Y: -1028.845947265625,
            Z: 26.403419494628906,
        },
        pumps: [
            {
                X: 826.75128173828125,
                Y: -1026.1650390625,
                Z: 26.357280731201172,
            },
            {
                X: 826.7982177734375,
                Y: -1030.967041015625,
                Z: 26.429569244384766,
            },
            {
                X: 819.14111328125,
                Y: -1030.9969482421875,
                Z: 26.229820251464844,
            },
            {
                X: 819.15008544921875,
                Y: -1026.3690185546875,
                Z: 26.181209564208984,
            },
            {
                X: 810.82037353515625,
                Y: -1026.366943359375,
                Z: 26.151189804077148,
            },
            {
                X: 810.8690185546875,
                Y: -1031.196044921875,
                Z: 26.158199310302734,
            },
        ],
    },
    {
        coordinates: {
            X: 1208.9510498046875,
            Y: -1402.5670166015625,
            Z: 35.224189758300781,
        },
        pumps: [
            {
                X: 1210.22705078125,
                Y: -1407.06494140625,
                Z: 35.114448547363281,
            },
            {
                X: 1213.0069580078125,
                Y: -1404.0789794921875,
                Z: 35.095840454101562,
            },
            {
                X: 1207.0810546875,
                Y: -1398.2960205078125,
                Z: 35.157279968261719,
            },
            {
                X: 1204.208984375,
                Y: -1401.1009521484375,
                Z: 35.131858825683594,
            },
        ],
    },
    {
        coordinates: {
            X: 1181.3809814453125,
            Y: -330.84710693359375,
            Z: 69.316513061523438,
        },
        pumps: [
            {
                X: 1186.4560546875,
                Y: -338.14840698242188,
                Z: 69.5254135131836,
            },
            {
                X: 1179.0550537109375,
                Y: -339.394287109375,
                Z: 69.6856689453125,
            },
            {
                X: 1177.467041015625,
                Y: -331.177490234375,
                Z: 68.971786499023438,
            },
            {
                X: 1184.803955078125,
                Y: -329.97158813476562,
                Z: 69.489906311035156,
            },
            {
                X: 1183.2239990234375,
                Y: -321.36898803710938,
                Z: 69.195938110351562,
            },
            {
                X: 1175.6429443359375,
                Y: -322.26959228515625,
                Z: 68.982192993164062,
            },
        ],
    },
    {
        coordinates: {
            X: 620.8433837890625,
            Y: 269.10089111328125,
            Z: 103.08950042724609,
        },
        pumps: [
            {
                X: 629.555419921875,
                Y: 263.85690307617188,
                Z: 103.02239990234375,
            },
            {
                X: 629.37908935546875,
                Y: 273.95458984375,
                Z: 102.99870300292969,
            },
            {
                X: 620.789794921875,
                Y: 273.88861083984375,
                Z: 102.99880218505859,
            },
            {
                X: 612.34820556640625,
                Y: 274.08468627929688,
                Z: 103.00430297851563,
            },
            {
                X: 612.27130126953125,
                Y: 263.88848876953125,
                Z: 102.99179840087891,
            },
            {
                X: 620.9271240234375,
                Y: 263.83108520507812,
                Z: 103.02510070800781,
            },
        ],
    },
    {
        coordinates: {
            X: 2581.321044921875,
            Y: 362.039306640625,
            Z: 108.46880340576172,
        },
        pumps: [
            {
                X: 2588.462890625,
                Y: 358.53900146484375,
                Z: 108.39579772949219,
            },
            {
                X: 2589.12890625,
                Y: 363.90438842773438,
                Z: 108.39949798583984,
            },
            {
                X: 2581.26611328125,
                Y: 364.24551391601562,
                Z: 108.39980316162109,
            },
            {
                X: 2581.087890625,
                Y: 358.8944091796875,
                Z: 108.37239837646484,
            },
            {
                X: 2573.717041015625,
                Y: 359.02780151367188,
                Z: 108.36150360107422,
            },
            {
                X: 2573.843994140625,
                Y: 364.69720458984375,
                Z: 108.39579772949219,
            },
        ],
    },
    {
        coordinates: {
            X: 1785.363037109375,
            Y: 3330.3720703125,
            Z: 41.381881713867188,
        },
        pumps: [
            {
                X: 1785.89501953125,
                Y: 3330.16796875,
                Z: 41.345619201660156,
            },
            {
                X: 1785.14501953125,
                Y: 3331.251953125,
                Z: 41.381229400634766,
            },
        ],
    },
    {
        coordinates: {
            X: -319.69000244140625,
            Y: -1471.6099853515625,
            Z: 30.030000686645508,
        },
        pumps: [
            {
                X: -310.3699951171875,
                Y: -1472.030029296875,
                Z: 30.719999313354492,
            },
            {
                X: -315.45999145507812,
                Y: -1463.27001953125,
                Z: 30.719999313354492,
            },
            {
                X: -321.79998779296875,
                Y: -1467.030029296875,
                Z: 30.719999313354492,
            },
            {
                X: -316.67999267578125,
                Y: -1475.93994140625,
                Z: 30.719999313354492,
            },
            {
                X: -324.22000122070312,
                Y: -1480.1700439453125,
                Z: 30.719999313354492,
            },
            {
                X: -329.30999755859375,
                Y: -1471.3499755859375,
                Z: 30.719999313354492,
            },
        ],
    },
    {
        coordinates: {
            X: 174.8800048828125,
            Y: -1562.449951171875,
            Z: 28.739999771118164,
        },
        pumps: [
            {
                X: 169.64999389648438,
                Y: -1562.6800537109375,
                Z: 29.319999694824219,
            },
            {
                X: 176.41999816894531,
                Y: -1556.280029296875,
                Z: 29.319999694824219,
            },
            {
                X: 181.38999938964844,
                Y: -1561.56005859375,
                Z: 29.319999694824219,
            },
            {
                X: 174.63999938964844,
                Y: -1567.68994140625,
                Z: 29.319999694824219,
            },
        ],
    },
    {
        coordinates: {
            X: 1246.47998046875,
            Y: -1485.449951171875,
            Z: 34.900001525878906,
        },
        pumps: [
            {
                X: 1246.1600341796875,
                Y: -1488.1500244140625,
                Z: 34.900001525878906,
            },
            {
                X: 1246.47998046875,
                Y: -1482.760009765625,
                Z: 34.900001525878906,
            },
        ],
    },
    {
        coordinates: {
            X: -66.330001831054688,
            Y: -2532.570068359375,
            Z: 6.1399998664855957,
        },
        pumps: [
            {
                X: -64.25,
                Y: -2533.89990234375,
                Z: 6.1399998664855957,
            },
            {
                X: -68.720001220703125,
                Y: -2530.7099609375,
                Z: 6.1399998664855957,
            },
        ],
    },
];

export function getFuelStationTargets() {
    return gasStations.map((station: any, index: number) => ({
        index,
        x: Number(station?.coordinates?.X || 0),
        y: Number(station?.coordinates?.Y || 0),
        z: Number(station?.coordinates?.Z || 0)
    }));
}

mp.events.add("Core:PlayerReady", (player: PlayerMp) => {
    gasStations.forEach((station: any) => {
        let blipManager = new BlipManager()
        blipManager.createBlip('Gas Station', new mp.Vector3(station.coordinates.X, station.coordinates.Y, station.coordinates.Z), 361, 1, 0.7, true)


    });
});

const nozzleBasedOnClass: Record<number, number> = {
    0: 0.65,
    1: 0.65,
    2: 0.85,
    3: 0.6,
    4: 0.55,
    5: 0.6,
    6: 0.6,
    7: 0.55,
    8: 0.12,
    9: 0.8,
    10: 0.7,
    11: 0.6,
    12: 0.7,
    13: 0.0,
    14: 0.0,
    15: 0.0,
    16: 0.0,
    17: 0.6,
    18: 0.65,
    19: 0.65,
    20: 0.75,
    21: 0.0,
};

const electricVehicles: Record<number, boolean> = {
    [mp.game.joaat("voltic")]: true,
    [mp.game.joaat("neon")]: true,
};

export function setFuelLevel(fuel: number) {
    currentFuel = fuel;
}

function getVehicleInFront(): VehicleMp | null {
    const player = mp.players.local;
    const playerPos = player.position;
    const offset = player.getOffsetFromInWorldCoords(0.0, 2.0, 0.0);

    try {
        const rayHandle = mp.raycasting.testPointToPoint(
            new mp.Vector3(playerPos.x, playerPos.y, playerPos.z - 1.3),
            new mp.Vector3(offset.x, offset.y, offset.z),
            player.handle,
            10
        );

        if (
            rayHandle &&
            rayHandle.entity &&
            typeof rayHandle.entity !== "number" &&
            rayHandle.entity.type === "vehicle"
        ) {
            const vehicle = rayHandle.entity as VehicleMp;
            // Validate vehicle is still valid
            if (vehicle && vehicle.handle !== 0) {
                return vehicle;
            }
        }
    } catch (e) {
        // Silently handle raycasting errors
    }
    return null;
}

async function attachNozzleToVehicle(
    vehicle: VehicleMp,
    tankBone: number,
    isBike: boolean,
    nozzleModifiedPosition: { x: number; y: number; z: number }
) {
    if (!nozzle || !isHoldingNozzle || !vehicle || vehicle.handle === 0) return;

    try {
        nozzle.detach(false, false);
    } catch (e) {
        resetNozzleState();
        return;
    }

    const tankPosition = vehicle.getWorldPositionOfBone(tankBone);
    if (!tankPosition) return;

    if (isBike) {
        nozzle.attachTo(
            vehicle.handle,
            tankBone,
            0.0 + nozzleModifiedPosition.x,
            -0.2 + nozzleModifiedPosition.y,
            nozzleModifiedPosition.z,
            -80.0,
            0.0,
            0.0,
            true,
            true,
            false,
            false,
            1,
            true
        );
    } else {
        nozzle.attachTo(
            vehicle.handle,
            tankBone,
            -0.18 + nozzleModifiedPosition.x,
            0.0 + nozzleModifiedPosition.y,
            nozzleModifiedPosition.z + 0.5,
            -125.0,
            -90.0,
            -90.0,
            true,
            true,
            false,
            false,
            1,
            true
        );
    }

    const pumpObj = attachedPump;
    if (pumpObj) {
        try {
            const pumpPos = mp.game.entity.getCoords(pumpObj.handle, true);
            pumpPos.z = pumpPos.z + 1; // Adjust height to match nozzle
            mp.game.rope.detachRopeFromEntity(ropeId, nozzle.handle);
            const nozzlePos = nozzle.getOffsetFromInWorldCoords(0, -0.033, -0.195);
            mp.game.rope.attachEntitiesToRope(
                ropeId,
                pumpObj.handle,
                nozzle.handle,
                pumpPos.x,
                pumpPos.y,
                pumpPos.z + 1.45,
                nozzlePos.x,
                nozzlePos.y,
                nozzlePos.z,
                5.0,
                false,
                false
            );
        } catch (e) {
            resetNozzleState();
            return;
        }
    }

    nozzleInVehicle = true;
    attachedVehicle = vehicle;
    isHoldingNozzle = false;

    const vehicleFuelData = getVehicleFuel(vehicle.id) || {
        fuel: currentFuel,
        capacity: tankCapacity,
    };
    const refuelLimits = getRefuelLimits(vehicleFuelData);
    if (refuelLimits.constraints.isLinked && refuelLimits.constraints.availableLiters <= 0) {
        mp.events.call('Notifications:Show', 'error', 'Fuel', 'Aceasta benzinarie nu mai are combustibil in stoc.');
        return;
    }

    if (refuelLimits.maxLiters <= 0) {
        if (refuelLimits.constraints.isLinked && refuelLimits.constraints.availableLiters <= 0) {
            mp.events.call('Notifications:Show', 'error', 'Fuel', 'Aceasta benzinarie nu mai are combustibil in stoc.');
        } else if (vehicleFuelData.fuel >= vehicleFuelData.capacity) {
            mp.events.call('Notifications:Show', 'error', 'Fuel', 'Rezervorul este deja plin.');
        } else {
            mp.events.call('Notifications:Show', 'error', 'Fuel', 'Nu ai suficient cash pentru a alimenta.');
        }
        return;
    }

    // Start refueling
    isRefueling = true;
    refuelStartTime = Date.now();
    totalCost = 0;
}

async function grabExistingNozzle() {
    if (
        !nozzleInVehicle ||
        !nozzle ||
        !attachedVehicle ||
        attachedVehicle.handle === 0
    )
        return;

    // Stop refueling if active
    if (isRefueling) {
        stopRefueling();
    }

    try {
        nozzle.detach(false, false);
    } catch (e) {
        resetNozzleState();
        return;
    }
    const player = mp.players.local;
    nozzle.attachTo(
        player.handle,
        player.getBoneIndex(6286),
        0.06,
        0.04,
        0.02,
        174.0,
        137.0,
        70.0,
        true,
        false,
        false,
        false,
        2,
        true
    );

    const pumpObj = attachedPump;
    if (pumpObj) {
        try {
            const pumpPos = mp.game.entity.getCoords(pumpObj.handle, true);
            pumpPos.z = pumpPos.z + 1; // Adjust height to match nozzle
            mp.game.rope.detachRopeFromEntity(ropeId, nozzle.handle);
            const nozzlePos = nozzle.getOffsetFromInWorldCoords(0, -0.033, -0.195);
            mp.game.rope.attachEntitiesToRope(
                ropeId,
                pumpObj.handle,
                nozzle.handle,
                pumpPos.x,
                pumpPos.y,
                pumpPos.z + 1.45,
                nozzlePos.x,
                nozzlePos.y,
                nozzlePos.z,
                5.0,
                false,
                false
            );
        } catch (e) {
            resetNozzleState();
            return;
        }
    }

    nozzleInVehicle = false;
    attachedVehicle = null;
    isHoldingNozzle = true;
}

function stopRefueling(forcedLiters?: number) {
    if (!isRefueling) return;

    isRefueling = false;
    const elapsedLiters = ((Date.now() - refuelStartTime) / 1000) * refuelLitersPerSecond;

    if (attachedVehicle) {
        const vehicleFuelData = getVehicleFuel(attachedVehicle.id) || {
            fuel: currentFuel,
            capacity: tankCapacity,
        };
        const refuelLimits = getRefuelLimits(vehicleFuelData);
        const safeForcedLiters = Number.isFinite(Number(forcedLiters)) ? Math.max(0, Number(forcedLiters)) : Number.MAX_SAFE_INTEGER;
        const litersAdded = Math.max(0, Math.min(elapsedLiters, refuelLimits.maxLiters, safeForcedLiters));
        totalCost = Number((litersAdded * refuelLimits.pricePerLiter).toFixed(2));

        if (litersAdded <= 0 || totalCost <= 0) {
            return;
        }

        const newFuel = Math.min(
            vehicleFuelData.fuel + litersAdded,
            vehicleFuelData.capacity
        );
        setVehicleFuel(attachedVehicle.id, newFuel, vehicleFuelData.capacity);
        if (currentVehicleId === attachedVehicle.id) {
            updateCurrentVehicleFuel(newFuel, vehicleFuelData.capacity);
        }

        const pumpContext = getNearbyPumpContextForFuel();
        const pumpPayload = pumpContext
            ? JSON.stringify({
                x: pumpContext.x,
                y: pumpContext.y,
                z: pumpContext.z,
                model: pumpContext.model,
                dimension: pumpContext.dimension,
            })
            : '';

        // Send to server only when fueling completes or is interrupted
        mp.events.callRemote(
            "server:buyFuel",
            attachedVehicle.remoteId,
            litersAdded,
            attachedVehicle.getClass(),
            "CASH",
            false,
            totalCost,
            pumpPayload
        );

        if (litersAdded > 0.1) {
            // Only notify if actually refueled
        }
    }
}

function resetNozzleState() {
    if (isRefueling) {
        stopRefueling();
    }
    isHoldingNozzle = false;
    nozzleInVehicle = false;
    attachedVehicle = null;
    if (nozzle) {
        try {
            nozzle.destroy();
        } catch (e) {
            // Silently handle if already destroyed
        }
        nozzle = null;
    }
    if (ropeId) {
        try {
            mp.game.rope.deleteRope(ropeId);
        } catch (e) {
            // Silently handle if already deleted
        }
        ropeId = null;
    }
    totalCost = 0;
    attachedPump = null;
}

// All available fuel pump models
const gasPumpModels = [
    "prop_gas_pump_1d",
    "prop_gas_pump_old2",
    "prop_gas_pump_1c",
    "prop_gas_pump_old3",
    "prop_gas_pump_1a",
    "prop_gas_pump_1b",
];

const PUMP_TEXT_DISTANCE = 3.0;
const PUMP_INTERACT_DISTANCE = 1.6;

let closestPump: any = null;
let cachedNearestPumpForText: { handle: number; position: { x: number; y: number; z: number }; distance: number } | null = null;
let lastPumpScanAt = 0;
const PUMP_SCAN_INTERVAL_MS = 150;

function findClosestPumpCandidate(radius: number) {
    const player = mp.players.local;
    let best: { handle: number; position: { x: number; y: number; z: number }; distance: number } | null = null;

    for (const model of gasPumpModels) {
        const handle = mp.game.object.getClosestObjectOfType(
            player.position.x,
            player.position.y,
            player.position.z,
            radius,
            mp.game.joaat(model),
            false,
            false,
            false
        );

        if (!handle || handle === 0) continue;

        const pos = mp.game.entity.getCoords(handle, true);
        const dist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, pos.x, pos.y, pos.z);
        if (dist > radius) continue;

        if (!best || dist < best.distance) {
            best = {
                handle,
                position: { x: pos.x, y: pos.y, z: pos.z },
                distance: dist
            };
        }
    }

    return best;
}

function refreshPumpScanCache(force = false) {
    const now = Date.now();
    if (!force && now - lastPumpScanAt < PUMP_SCAN_INTERVAL_MS) return;
    lastPumpScanAt = now;

    cachedNearestPumpForText = findClosestPumpCandidate(PUMP_TEXT_DISTANCE);
}

mp.events.add("render", () => {
    refreshPumpScanCache();

    const pump = cachedNearestPumpForText;
    if (!pump || pump.distance > PUMP_TEXT_DISTANCE) return;

    const textZ = pump.position.z + 1;
    if (!isHoldingNozzle) {
        mp.game.graphics.drawText("~p~[E] ~w~Ia pompa", [pump.position.x, pump.position.y, textZ], {
            scale: [0.3, 0.3],
            color: [255, 255, 255, 255],
            font: 0,
        });
    } else {
        mp.game.graphics.drawText(
            "~p~[E] ~w~Pune pompa",
            [pump.position.x, pump.position.y, textZ],
            {
                scale: [0.3, 0.3],
                color: [255, 255, 255, 255],
                font: 0,
            }
        );
    }
});

function getClosestGasPump(): any {
    refreshPumpScanCache();
    const candidate = cachedNearestPumpForText;
    if (!candidate || candidate.distance > PUMP_INTERACT_DISTANCE) {
        closestPump = null;
        return null;
    }

    closestPump = { handle: candidate.handle };
    return closestPump;
}

mp.events.add("render", () => {
    const player = mp.players.local;

    // Reset state if far from attached objects
    if (isHoldingNozzle && attachedPump) {
        try {
            const pumpPos = mp.game.entity.getCoords(attachedPump.handle, true);
            pumpPos.z = pumpPos.z + 1; // Adjust height to match nozzle
            const dist = mp.game.system.vdist(
                player.position.x,
                player.position.y,
                player.position.z,
                pumpPos.x,
                pumpPos.y,
                pumpPos.z
            );
            if (dist > 20) {
                resetNozzleState();
            }
        } catch (e) {
            resetNozzleState();
        }
    }
    if (nozzleInVehicle && attachedVehicle) {
        // Check if vehicle still exists and is valid
        if (!attachedVehicle || attachedVehicle.handle === 0) {
            resetNozzleState();
        } else {
            try {
                const vehPos = attachedVehicle.position;

                // Check if vehicle is moving away from the pump (driving away)
                const speedMps = attachedVehicle.getSpeed();
                if (speedMps > 0.5) {
                    // Check distance from pump to trigger explosion
                    if (attachedPump && mp.game.entity.doesExist(attachedPump.handle)) {
                        const pumpPos = mp.game.entity.getCoords(attachedPump.handle, true);
                        if (pumpPos) {
                            const distToPump = mp.game.system.vdist(
                                vehPos.x,
                                vehPos.y,
                                vehPos.z,
                                pumpPos.x,
                                pumpPos.y,
                                pumpPos.z
                            );

                            if (distToPump > 50) {
                                // Vehicle driven too far with nozzle attached
                                // Trigger Explosion at PUMP location
                                mp.game.fire.addExplosion(pumpPos.x, pumpPos.y, pumpPos.z, 2, 1.0, true, false, 1.0, false);

                                resetNozzleState();
                                mp.gui.chat.push("~r~You drove away with the nozzle attached!");
                            }
                        } else {
                            resetNozzleState();
                        }
                    } else {
                        // Pump entity handle invalid or lost
                        resetNozzleState();
                    }
                }
            } catch (e) {
                resetNozzleState();
            }
        }
    }

    // const pump = getClosestGasPump();
    // if (pump) {
    // 	try {
    // 		const pos = mp.game.object.getObjectCoords(pump.handle, true);
    // 		let dist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, pos.x, pos.y, pos.z);
    // 		if (dist <= 3.5) {
    // 			if (!isHoldingNozzle && !nozzleInVehicle) {
    // 				mp.game.graphics.drawText('~p~[E] ~w~Take Nozzle', [pos.x, pos.y, pos.z], {
    // 					scale: [0.3, 0.3],
    // 					color: [255, 255, 255, 255],
    // 					font: 0
    // 				});
    // 			} else if (isHoldingNozzle) {
    // 				mp.game.graphics.drawText('~p~[E] ~w~Return Nozzle', [pos.x, pos.y, pos.z], {
    // 					scale: [0.3, 0.3],
    // 					color: [255, 255, 255, 255],
    // 					font: 0
    // 				});
    // 			}
    // 		}
    // 	} catch (e) {
    // 		console.log('Error drawing text at pump:', e);
    // 	}
    // }

    const vehicle = getVehicleInFront();
    if (vehicle) {
        try {
            const vehClass = vehicle.getClass();
            const vehicleHash = vehicle.getModel();
            let tankBone = -1;
            let isBike = false;
            const nozzleModifiedPosition = { x: 0.0, y: 0.0, z: 0.0 };
            const textModifiedPosition = { x: 0.0, y: 0.0, z: 0.0 };

            if (vehClass === 8 && !electricVehicles[vehicleHash]) {
                tankBone = vehicle.getBoneIndexByName("petrolcap");
                if (tankBone === -1)
                    tankBone = vehicle.getBoneIndexByName("petroltank");
                if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("engine");
                isBike = true;
            } else if (
                vehClass !== 8 &&
                vehClass !== 13 &&
                !electricVehicles[vehicleHash]
            ) {
                tankBone = vehicle.getBoneIndexByName("petrolcap");
                if (tankBone === -1)
                    tankBone = vehicle.getBoneIndexByName("petroltank_l");
                if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("hub_lr");
                if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("taillight_l");
                if (tankBone === -1) {
                    tankBone = vehicle.getBoneIndexByName("handle_dside_r");
                    nozzleModifiedPosition.x = 0.1;
                    nozzleModifiedPosition.y = -0.5;
                    nozzleModifiedPosition.z = -0.6;
                    textModifiedPosition.x = 0.55;
                    textModifiedPosition.y = 0.1;
                    textModifiedPosition.z = -0.2;
                }
            }

            if (tankBone !== -1) {
                const tankPosition = vehicle.getWorldPositionOfBone(tankBone);
                if (tankPosition) {
                    const playerPos = player.position;
                    const distance = mp.game.system.vdist(
                        playerPos.x,
                        playerPos.y,
                        playerPos.z,
                        tankPosition.x,
                        tankPosition.y,
                        tankPosition.z
                    );
                    if (distance < 1.2) {
                        const zPos = nozzleBasedOnClass[vehClass] || 0.65;
                        if (!nozzleInVehicle && isHoldingNozzle) {
                            mp.game.graphics.drawText(
                                "~p~[H] ~w~Attach Nozzle",
                                [
                                    tankPosition.x + textModifiedPosition.x,
                                    tankPosition.y + textModifiedPosition.y,
                                    tankPosition.z + zPos + textModifiedPosition.z,
                                ],
                                {
                                    scale: [0.3, 0.3],
                                    color: [255, 255, 255, 255],
                                    font: 0,
                                }
                            );
                        } else if (
                            nozzleInVehicle &&
                            vehicle === attachedVehicle &&
                            vehicle.handle !== 0
                        ) {
                            mp.game.graphics.drawText(
                                "~p~[H] ~w~Take Nozzle",
                                [
                                    tankPosition.x + textModifiedPosition.x,
                                    tankPosition.y + textModifiedPosition.y,
                                    tankPosition.z + zPos + textModifiedPosition.z,
                                ],
                                {
                                    scale: [0.3, 0.3],
                                    color: [255, 255, 255, 255],
                                    font: 0,
                                }
                            );

                            // Always display fuel level when nozzle is attached
                            const litersAdded = isRefueling
                                ? ((Date.now() - refuelStartTime) / 1000) *
                                refuelLitersPerSecond
                                : 0;
                            const vehicleFuelData = getVehicleFuel(vehicle.id) || {
                                fuel: currentFuel,
                                capacity: tankCapacity,
                            };
                            const refuelLimits = getRefuelLimits(vehicleFuelData);
                            const effectiveLitersAdded = Math.min(litersAdded, refuelLimits.maxLiters);
                            const currentFuelLevel = Math.min(
                                vehicleFuelData.fuel + effectiveLitersAdded,
                                vehicleFuelData.capacity
                            );
                            const currentCost = effectiveLitersAdded * refuelLimits.pricePerLiter;
                            const maxAffordableText = isRefueling
                                ? `\nMax affordable: ${refuelLimits.maxLiters.toFixed(2)}L`
                                : "";

                            mp.game.graphics.drawText(
                                `Fuel: ${currentFuelLevel.toFixed(
                                    2
                                )}L / ${vehicleFuelData.capacity.toFixed(
                                    2
                                )}L\nCost: $${currentCost.toFixed(2)}${maxAffordableText}`,
                                [
                                    tankPosition.x + textModifiedPosition.x,
                                    tankPosition.y + textModifiedPosition.y,
                                    tankPosition.z + zPos + textModifiedPosition.z + 0.2,
                                ],
                                {
                                    scale: [0.3, 0.3],
                                    color: [255, 255, 255, 255],
                                    font: 0,
                                }
                            );

                            if (isRefueling && effectiveLitersAdded >= refuelLimits.maxLiters) {
                                stopRefueling(refuelLimits.maxLiters);
                            } else if (isRefueling && currentFuelLevel >= vehicleFuelData.capacity) {
                                stopRefueling(vehicleFuelData.capacity - vehicleFuelData.fuel);
                            }
                        }
                    }
                }
            }
        } catch (e) {
            // Silently handle vehicle interaction errors
            // This prevents crashes when vehicle becomes invalid
        }
    }
});

Keybinds.register(
    'Gas Pump',
    true,
    async () => {
        const player = mp.players.local;

        // Prevent taking/returning nozzle from inside vehicle
        if (player.vehicle) {
            return;
        }

        const pumpObj = getClosestGasPump();
        if (!pumpObj) return;

        try {
            const pumpPos = mp.game.entity.getCoords(pumpObj.handle, true);
            const dist = mp.game.system.vdist(
                player.position.x,
                player.position.y,
                player.position.z,
                pumpPos.x,
                pumpPos.y,
                pumpPos.z
            );
            if (dist > PUMP_INTERACT_DISTANCE) return;
        } catch (e) {
            return;
        }

        if (!isHoldingNozzle && !nozzleInVehicle) {
            isHoldingNozzle = true;
            attachedPump = pumpObj;
            try {
                const pumpPos = mp.game.entity.getCoords(pumpObj.handle, true);
                pumpPos.z = pumpPos.z + 1; // Adjust height to match nozzle

                const nozzleHash = mp.game.joaat("prop_cs_fuel_nozle");

                nozzle = mp.objects.new(nozzleHash, player.position, { dimension: 0 });
                await mp.game.waitAsync(200);

                nozzle.attachTo(
                    player.handle,
                    player.getBoneIndex(6286),
                    0.06,
                    0.04,
                    0.02,
                    174.0,
                    137.0,
                    70.0,
                    true,
                    false,
                    false,
                    false,
                    2,
                    true
                );

                mp.game.invoke("0x9B9039DBF2D258C1");
                while (!mp.game.invoke("0xF2D0E6A75CC05597")) {
                    mp.game.invoke("0x9B9039DBF2D258C1");
                    await mp.game.waitAsync(0);
                }
                mp.game.invoke("0x9B9039DBF2D258C1");
                mp.game.invoke("0x710311ADF0E20730");

                ropeId = mp.game.physics.addRope(
                    Number(pumpPos.x), // Ensure number
                    Number(pumpPos.y),
                    Number(pumpPos.z),
                    0,
                    0,
                    0,
                    3.0,
                    3,
                    1000.0,
                    0.0,
                    1.0,
                    false,
                    false,
                    false,
                    10,
                    true
                ).result;
                const nozzlePos = nozzle.getOffsetFromInWorldCoords(0, -0.033, -0.195);
                mp.game.rope.attachEntitiesToRope(
                    ropeId,
                    pumpObj.handle,
                    nozzle.handle,
                    pumpPos.x,
                    pumpPos.y,
                    pumpPos.z + 1.45,
                    nozzlePos.x,
                    nozzlePos.y,
                    nozzlePos.z,
                    5.0,
                    false,
                    false
                );
            } catch (e) {
                resetNozzleState();
            }
        } else if (isHoldingNozzle) {
            isHoldingNozzle = false;
            try {
                mp.game.rope.deleteRope(ropeId);
            } catch (e) {
                // Silently handle errors
            }
            try {
                nozzle.destroy();
            } catch (e) {
                // Silently handle errors
            }
            nozzle = null;
            ropeId = null;
            attachedPump = null;
        }
    },
    0x45,
); // E key for fuel pump interaction

Keybinds.register(
    'Gas Put',
    true,
    async () => {
        const player = mp.players.local;

        // Prevent attaching/detaching nozzle from inside vehicle
        if (player.vehicle) {
            return;
        }

        const vehicle = getVehicleInFront();
        if (!vehicle) return;

        const vehClass = vehicle.getClass();
        const vehicleHash = vehicle.getModel();
        let tankBone = -1;
        let isBike = false;
        const nozzleModifiedPosition = { x: 0.0, y: 0.0, z: 0.0 };

        if (vehClass === 8 && !electricVehicles[vehicleHash]) {
            tankBone = vehicle.getBoneIndexByName("petrolcap");
            if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("petroltank");
            if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("engine");
            isBike = true;
        } else if (
            vehClass !== 8 &&
            vehClass !== 13 &&
            !electricVehicles[vehicleHash]
        ) {
            tankBone = vehicle.getBoneIndexByName("petrolcap");
            if (tankBone === -1)
                tankBone = vehicle.getBoneIndexByName("petroltank_l");
            if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("hub_lr");
            if (tankBone === -1) tankBone = vehicle.getBoneIndexByName("taillight_l");
            if (tankBone === -1) {
                tankBone = vehicle.getBoneIndexByName("handle_dside_r");
                nozzleModifiedPosition.x = 0.1;
                nozzleModifiedPosition.y = -0.5;
                nozzleModifiedPosition.z = -0.6;
            }
        }

        if (tankBone === -1) return;

        const tankPosition = vehicle.getWorldPositionOfBone(tankBone);
        if (!tankPosition) return;

        const playerPos = player.position;
        const distance = mp.game.system.vdist(
            playerPos.x,
            playerPos.y,
            playerPos.z,
            tankPosition.x,
            tankPosition.y,
            tankPosition.z
        );
        if (distance >= 1.2) return;

        if (isHoldingNozzle && !nozzleInVehicle) {
            mp.game.streaming.requestAnimDict("timetable@gardener@filling_can");
            while (
                !mp.game.streaming.hasAnimDictLoaded("timetable@gardener@filling_can")
            ) {
                await mp.game.waitAsync(0);
            }
            mp.players.local.taskPlayAnim(
                "timetable@gardener@filling_can",
                "gar_ig_5_filling_can",
                2.0,
                8.0,
                -1,
                50,
                0,
                false,
                false,
                false
            );
            await mp.game.waitAsync(300);

            await attachNozzleToVehicle(
                vehicle,
                tankBone,
                isBike,
                nozzleModifiedPosition
            );

            await mp.game.waitAsync(300);
            mp.players.local.clearTasks();
        } else if (nozzleInVehicle && vehicle === attachedVehicle) {
            mp.game.streaming.requestAnimDict("timetable@gardener@filling_can");
            while (
                !mp.game.streaming.hasAnimDictLoaded("timetable@gardener@filling_can")
            ) {
                await mp.game.waitAsync(0);
            }
            mp.players.local.taskPlayAnim(
                "timetable@gardener@filling_can",
                "gar_ig_5_filling_can",
                2.0,
                8.0,
                -1,
                50,
                0,
                false,
                false,
                false
            );
            await mp.game.waitAsync(300);

            await grabExistingNozzle();

            await mp.game.waitAsync(300);
            mp.players.local.clearTasks();
        }
    },
    Key.H,
    false
); // H key for fuel nozzle

mp.events.add("fuel:clientDebug", () => {
    mp.gui.chat.push("=== Client Fuel Debug ===");
    mp.gui.chat.push(`Current vehicle ID: ${currentVehicleId}`);
    mp.gui.chat.push(`Current fuel: ${currentFuel}L / ${tankCapacity}L`);
    mp.gui.chat.push("Vehicle fuel map:");
    vehicleFuelMap.forEach((data, vehicleId) => {
        mp.gui.chat.push(
            `  Vehicle ${vehicleId}: ${data.fuel}L / ${data.capacity}L`
        );
    });
});

