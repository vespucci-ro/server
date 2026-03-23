import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { Notifications } from "@/nui/notifications";

// --- Configuration ---
const ENGINE_KEY = 0xA0; // VK_LSHIFT (160)

// --- Keybind ---
// --- Keybind ---
// LSHIFT ENGINE TOGGLE - RE-ENABLED FOR KEYS/ADMIN
Keybinds.register('Toggle Engine', true, async () => {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    if (!vehicle) return;
    if (vehicle.getPedInSeat(-1) !== player.handle) return;

    const speedKmh = vehicle.getSpeed() * 3.6;
    if (speedKmh > 10) {
        // Notifications.show('error', 'Motor', 'Nu poti porni/opri motorul peste 10 km/h.', 2500);
        return;
    }

    const result: any = await mp.events.callRemoteProc('vehicle:toggleEngine');
    if (result) {
        const type = result.message.includes('Pornit') || result.message.includes('ON') ? 'success' : 'info';
    }
}, Key.LEFT_SHIFT, true);

// --- Engine State Enforcement ---
mp.events.add('render', async () => {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    if (vehicle && vehicle.getPedInSeat(-1) === player.handle) {
        // Driver logic
        // We rely on the server-side 'engine' variable (native property synced automatically?)
        // Actually, RageMP vehicles have 'engine' property server-side which syncs to 'getIsEngineRunning' client side?
        // NO. Server 'engine' property needs to be manually synced or we check a variable?
        // RageMP syncs `vehicle.engine` automatically to `vehicle.getIsEngineRunning()` usually.
        // BUT, client can override it locally (hotwire, cheat, etc).
        // AND, entering a car often auto-starts it locally before server syncs.

        // We want to FORCE it to match what we expect.
        // If we trust the server 'engine' state, we should check it.
        // However, `vehicle.getIsEngineRunning()` IS the synced state if strictly managed.

        // Wait, user request: "keep the engine off until the corresponding key has been used"
        // Server side usables.ts sets `vehicle.engine = true/false`.
        // This syncs to client.

        // Validating mismatch:
        // const shouldBeRunning = vehicle.getIsEngineRunning();

        // Issue: 'vehicle.engine' from server IS 'getIsEngineRunning' on client?
        // Let's verify. Usually yes.
        // But if I enter a car, GTA auto-starts it. Client state becomes TRUE. Server state might be FALSE.
        // Does Rage auto-correct this? Sometimes there's a delay.

        // We force it OFF if we haven't explicitly turned it ON?
        // We cannot easily 'know' if the server thinks it is on without a variable if 'engine' property is bidirectional or laggy.
        // Best practice: Use a Shared Variable 'engineState' OR trust `getIsEngineRunning` but spam-fix it?

        // If I enter, `getIsEngineRunning` becomes true (GTA logic).
        // Server `vehicle.engine` might be false.
        // If they mismatch, we force it to the SERVER state?
        // We don't have direct access to "Server State" unless it's a shared variable or we assume 'engine' property syncs instantly.
        // Actually, let's assume `vehicle.getIsEngineRunning()` MIGHT be lying due to local auto-start.
        // But we can't distinguish "Server says ON" vs "GTA Auto-Started".

        // SOLUTION: The User's request implies we need to PREVENT the local auto-start.
        // We handle this via `vehicle.setEngineOn(false, ...)` in the render loop IF we think it should be off.
        // But how do we know it should be on?

        // We will assume the server sets a variable or we use the 'engine' property.
        // Note: RageMP `vehicle.engine` sync is usually authoritative but slow.
        // Let's rely on checking `vehicle.getIsEngineRunning()`.

        // WAIT, if I use the key, server sets `vehicle.engine = true`. Client sees `getIsEngineRunning()` = true.
        // If I enter, GTA sets `getIsEngineRunning()` = true.
        // We can't tell the difference!

        // We need a variable. Let's add 'engineStatus' variable check?
        // OR, we just use the `engine` property but we need to ensure local auto-start doesn't override it.
        // Actually, `vehicle.getIsEngineRunning()` returns the game's physical engine state.

        // Let's try forcing it OFF if the server variable 'engine' (if accessible?)
        // Since we didn't add a custom variable, we rely on standard sync.

        // Strategy:
        // 1. On Enter: Force OFF immediately (we already have this logic partially).
        // 2. In Render: If `vehicle.getIsEngineRunning()` is TRUE, but... wait, we need to know if we are ALLOWED to run.
        // The "Key Used" event is strictly server-side.

        // Let's add a variable `engineOn` to the vehicle when we toggle it server-side?
        // Standard `vehicle.engine` should cover it, but we need to fight GTA's auto-start.

        // Let's just enforce `vehicle.setEngineOn(vehicle.getIsEngineRunning(), true, true)`? No, that does nothing.

        // We can use `vehicle.getVariable('engineState')` if we had one.
        // Since we didn't add one, let's assume `vehicle.engine` server-side syncs to `vehicle.getIsEngineRunning()`.
        // The problem is local deviation.

        // If we assume standard Rage sync is working, then `getIsEngineRunning` IS the server state.
        // The only issue is the split second on entry.
        // `playerEnterVehicle` handles the initial OFF.

        // User asked for RENDER usage.
        // "make a 'render' event to keep the engine off until the corresponding key has been used"

        // To do this properly, we need a Shared Variable.
        // I will add `vehicle.setVariable('engineState', newState)` in the server USABLES.
        // And check `vehicle.getVariable('engineState')` here.

        const serverEngineState = vehicle.getVariable('engineState');
        const actualState = vehicle.getIsEngineRunning();

        // Only enforce engine OFF if server explicitly says player doesn't have keys
        if (serverEngineState === false && actualState) {
            // Player doesn't have keys, force engine OFF
            vehicle.setEngineOn(false, true, true);
        }
        // Otherwise, let GTA handle engine naturally (player has keys or admin)
    }
});

// We replace the old enter logic to just ensure we fetch variable
mp.events.add('playerEnterVehicle', () => {
    // Optional: Initial force off to prevent sound blip
    // if (seat === -1) { // Removed seat check as it was unused/imprecise for just resetting config
    // vehicle.setEngineOn(false, true, true);
    // Render loop will catch it instantly anyway.
    // But setting config flag is good practice.
    mp.players.local.setConfigFlag(429, false);
    // }
});
