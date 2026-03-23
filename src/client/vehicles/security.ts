import { Keybinds } from "@/keybinds";
import { Notifications } from '@/nui/notifications';

// --- Configuration ---
// (Lock configs preserved)

// --- State Tracking ---
let lastVehicle: VehicleMp | null = null;
let lastVehicleId: number | null = null;

// --- Keybind Registration ---

// 1. Lock Toggle (F7 = 0x76)
Keybinds.register('Toggle Vehicle Lock', true, async () => {
    if (mp.gui.cursor.visible) return;

    try {
        const result: any = await mp.events.callRemoteProc('vehicle:toggleLock');
        if (result) {
            if (result.success) {
                Notifications.show('success', 'Security', result.message);
            } else {
                Notifications.show('error', 'Security', `Error: ${result.message}`);
            }
        }
    } catch (e) {
        Notifications.show('error', 'Security', "Server timeout");
    }
}, 0x76, true);

// 2. Engine Toggle (F6 = 0x75)
Keybinds.register('Toggle Engine', true, async () => {
    if (mp.gui.cursor.visible) return;

    const player = mp.players.local;
    if (!player.vehicle) return;

    if (player.vehicle && player.vehicle.getVariable && player.vehicle.getVariable('engineProcessing')) return;

    try {
        const result: any = await mp.events.callRemoteProc('vehicle:toggleEngine');
        if (result) {
            const type = result.message.includes('Pornit') || result.message.includes('ON') ? 'success' : 'info';
            Notifications.show(type, 'Engine', result.message);
        }
    } catch (e) {
        Notifications.show('error', 'Engine', "Server timeout");
    }
}, 0x75, false);


// --- Event Handlers ---

// 1. Render Loop: The Enforcer
mp.events.add('render', () => {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    // --- Scenario A: We are driving a vehicle ---
    if (vehicle && vehicle.handle && vehicle.getPedInSeat(-1) === player.handle) {
        syncVehicleEngine(vehicle);
        lastVehicle = vehicle;
        try {
            lastVehicleId = vehicle.remoteId;
        } catch {
            lastVehicleId = null;
        }
    }
    // --- Scenario B: We just left a vehicle (keep it running if needed) ---
    else if (lastVehicle && lastVehicle.handle) {
        try {
            if (lastVehicle.remoteId === lastVehicleId) {
                syncVehicleEngine(lastVehicle);
            }
        } catch {
            lastVehicle = null;
            lastVehicleId = null;
        }
    }
});

// 2. Enter Vehicle
mp.events.add('playerEnterVehicle', (vehicle: VehicleMp, seat: number) => {
    if (!vehicle || !vehicle.handle) return;
    if (seat !== -1) return; // Only driver logic

    const isJobVehicle = !!vehicle.getVariable('isJobVehicle');

    if (isJobVehicle) {
        // Auto-start job vehicles: set the engine variable to true and force ON immediately
        // We call the server to officially set the state so all clients are in sync
        mp.events.callRemote('vehicle:autoStartJobVehicle', vehicle.remoteId);

        // Also force it on client-side instantly to avoid the flicker/off frame
        nativeEngineState(vehicle, true);
        mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true); // KEEP_ENGINE_ON_WHEN_ABANDONED
    } else {
        // For normal vehicles, sync to whatever the server says
        syncVehicleEngine(vehicle);
    }

    // Reset lights to normal just in case
    vehicle.setLights(0);
});

// 3. Leave Vehicle
mp.events.add('playerLeaveVehicle', (vehicle: VehicleMp, seat: number) => {
    if (!vehicle || !vehicle.handle) return;
    if (seat !== -1) return;

    const isJobVehicle = (vehicle && vehicle.getVariable) ? !!vehicle.getVariable('isJobVehicle') : false;

    // For job vehicles: always keep engine running when driver leaves
    if (isJobVehicle) {
        mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true);
        nativeEngineState(vehicle, true);
    } else {
        const serverEngineState = (vehicle && vehicle.getVariable) ? !!vehicle.getVariable('engine') : false;
        if (serverEngineState) {
            mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true);
        }
    }

    lastVehicle = vehicle;
    try {
        lastVehicleId = vehicle.remoteId;
    } catch {
        lastVehicleId = null;
    }
});

// 4. Server Update Event
mp.events.add('client:vehicle:setEngine', (vehicleId: number, state: boolean) => {
    const vehicle = mp.vehicles.atRemoteId(vehicleId);
    if (!vehicle || !vehicle.handle) return;

    nativeEngineState(vehicle, state);

    // If turning on, also set keep-alive flag
    if (state) {
        mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true);
    }
});


// --- Helper Functions ---

/**
 * Checks server variable and forces native game state to match.
 * For job vehicles with no 'engine' variable set, defaults to ON.
 */
function syncVehicleEngine(vehicle: VehicleMp) {
    if (!vehicle || !vehicle.handle) return;

    let engineVar = vehicle.getVariable('engine');
    const isJobVehicle = !!vehicle.getVariable('isJobVehicle');

    const plate = vehicle.getNumberPlateText()?.trim().toUpperCase();

    // Job vehicles and ADMIN plates default to engine ON if variable is not explicitly set
    if ((isJobVehicle || plate === 'ADMIN') && engineVar === undefined) {
        engineVar = true;
    }

    const serverState = !!engineVar;
    const actualState = vehicle.getIsEngineRunning();

    if (serverState !== actualState) {
        const now = Date.now();
        const lastLog = (vehicle as any).lastEngineLog || 0;

        if (now - lastLog > 1000) {
            mp.console.logInfo(`[CLIENT] SyncEngine - Forced State: ${serverState} (ServerVar: ${engineVar}) | Actual: ${actualState} | Plate: ${plate} | IsJob: ${isJobVehicle}`);
            (vehicle as any).lastEngineLog = now;
        }

        nativeEngineState(vehicle, serverState);

        // Always keep the "don't kill engine on exit" flag set if engine is meant to be on
        if (serverState) {
            mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true);
        }
    }
}

/**
 * Low level native caller
 */
function nativeEngineState(vehicle: VehicleMp, state: boolean) {
    // SET_VEHICLE_ENGINE_ON: handle, turnOn, instantly, disableAutoStart
    mp.game.invoke('0x2497C4717C8B881E', vehicle.handle, state, true, true);

    if (state) {
        mp.game.invoke('0x26D99D5A82FD18E8', vehicle.handle, true);
    }
}


// --- Effects Handler ---
mp.events.add('client:vehicleLockEffect', (vehicleId: number, isLocked: boolean) => {
    const vehicle = mp.vehicles.atRemoteId(vehicleId);
    if (!vehicle || !vehicle.handle) return;
    playLockEffect(vehicle, isLocked);
});

async function playLockEffect(vehicle: VehicleMp, isLocked: boolean) {
    if (isLocked) {
        vehicle.setIndicatorLights(1, true);
        vehicle.setIndicatorLights(0, true);
        mp.game.audio.playSoundFromEntity(-1, "Remote_Control_Close", vehicle.handle, "PI_Menu_Sounds", true, 0);
        vehicle.startHorn(50, mp.players.local.handle, false);

        setTimeout(() => {
            if (vehicle && vehicle.handle) {
                vehicle.setIndicatorLights(1, false);
                vehicle.setIndicatorLights(0, false);
            }
        }, 400);

    } else {
        vehicle.setLights(2);
        mp.game.audio.playSoundFromEntity(-1, "Remote_Control_Open", vehicle.handle, "PI_Menu_Sounds", true, 0);

        for (let i = 0; i < 3; i++) {
            if (!vehicle || !vehicle.handle) break;
            vehicle.setIndicatorLights(1, true);
            vehicle.setIndicatorLights(0, true);
            if (i < 2) vehicle.startHorn(50, mp.players.local.handle, false);
            await wait(300);

            if (!vehicle || !vehicle.handle) break;
            vehicle.setIndicatorLights(1, false);
            vehicle.setIndicatorLights(0, false);
            await wait(200);
        }

        if (!vehicle.getIsEngineRunning()) {
            setTimeout(() => {
                if (vehicle && vehicle.handle) {
                    if (!vehicle.getIsEngineRunning()) {
                        vehicle.setLights(0);
                    }
                }
            }, 10000);
        }
    }
}

function wait(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}