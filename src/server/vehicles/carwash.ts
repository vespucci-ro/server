import { Core } from "@/core";
import { Chat } from "@/chat";

// ═══════════════════════════════════════════════════
//  Car Wash System — Server Side
//  Manages sessions, payment, weapon, and sync
// ═══════════════════════════════════════════════════

// Presets (ID: 1, 2, 3)
const PRESETS: { [key: number]: { duration: number; price: number; label: string } } = {
    1: { duration: 30000, price: 200, label: 'Standard (30s)' },
    2: { duration: 60000, price: 500, label: 'Avansat (60s)' },
    3: { duration: 120000, price: 1000, label: 'Premium (120s)' }
};

// Active sessions: playerId → pumpId
const activeSessions = new Map<number, { pumpId: number; timeout: ReturnType<typeof setTimeout> }>();

// Check if a pump is already in use
function isPumpInUse(pumpId: number): boolean {
    for (const session of activeSessions.values()) {
        if (session.pumpId === pumpId) return true;
    }
    return false;
}

// ─── Wash Init (proc — returns response to client) ───
mp.events.addProc('washInit', async (player: PlayerMp, pumpId: number, presetId: number) => {
    // Already washing?
    if (activeSessions.has(player.id)) {
        return { type: 'error', message: 'Deja folosesti o pompa!' };
    }

    // Pump taken?
    if (isPumpInUse(pumpId)) {
        return { type: 'error', message: 'Aceasta pompa este deja folosita!' };
    }

    // Validate preset
    const preset = PRESETS[presetId];
    if (!preset) {
        return { type: 'error', message: 'Pachet invalid.' };
    }

    // Check money
    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return { type: 'error', message: 'Eroare la incarcarea datelor.' };

    if ((playerData.money?.cash || 0) < preset.price) {
        return { type: 'error', message: `Nu ai suficienti bani. Pret: ${preset.price}$` };
    }

    // Charge player
    playerData.money.cash -= preset.price;
    await Core.SavePlayer(player, playerData);
    await Core.SavePlayerToDatabase(player);

    // Give weapon (pressure washer visual)
    player.giveWeapon(mp.joaat('weapon_MINISHOTGUN'), 9999);
    player.setVariable('_havePumpEquiped', { leftButton: false, rightButton: false, mode: 1 });

    // Auto-expire timeout
    const timeout = setTimeout(() => {
        exitWash(player);
    }, preset.duration);

    activeSessions.set(player.id, { pumpId, timeout });

    // Broadcast pump creation to nearby players
    const pumpData = JSON.stringify({ id: player.id, pump: pumpId });
    mp.players.callInRange(player.position, 100, 'createStreamPump', [pumpData]);

    Chat.SendMessageToPlayer(player, `Ai platit ${preset.price}$ pentru ${preset.label}.`, 'success');
    return { type: 'success' };
});

// ─── Update Nozzle Status (button presses) ───
mp.events.add('updateNozzleStatus', (player: PlayerMp, dataJson: string) => {
    if (!activeSessions.has(player.id)) return;

    try {
        const data = JSON.parse(dataJson);
        const current = player.getVariable('_havePumpEquiped') || { leftButton: false, rightButton: false, mode: 1 };

        if (data.button === 'left') current.leftButton = data.state;
        else if (data.button === 'right') current.rightButton = data.state;
        else if (data.button === false) {
            current.leftButton = false;
            current.rightButton = false;
        }

        player.setVariable('_havePumpEquiped', current);
    } catch (e) {
        // ignore
    }
});

// ─── Update Nozzle Mode (toggle water/steam) ───
mp.events.add('updateNozzleMode', (player: PlayerMp) => {
    if (!activeSessions.has(player.id)) return;

    const current = player.getVariable('_havePumpEquiped') || { leftButton: false, rightButton: false, mode: 1 };
    current.mode = current.mode === 1 ? 2 : 1;
    player.setVariable('_havePumpEquiped', current);
});

// ─── Update Vehicle Dirt Level ───
mp.events.add('updateVehicleDirtLevel', (player: PlayerMp, vehicleRemoteId: number, currentDirtLevel: number) => {
    if (!activeSessions.has(player.id)) return;

    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) return;

    // Use provided dirt level or 0 if missing/invalid
    // Logic: dirt level reduces by 1.0 (slower than instant 0)
    // If client sent current level, user that.

    let oldLevel = typeof currentDirtLevel === 'number' ? currentDirtLevel : 15.0;
    // Since client sends it, trust it somewhat but clamp
    if (oldLevel < 0) oldLevel = 0;
    if (oldLevel > 15) oldLevel = 15;

    let newLevel = Math.max(0, oldLevel - 1.0);

    // Sync dirt level decrease to all clients near the vehicle
    mp.players.callInRange(vehicle.position, 50, 'client:setVehicleDirtLevel', [vehicle.id, newLevel]);
});

// ─── Exit Wash ───
function exitWash(player: PlayerMp) {
    if (!mp.players.exists(player)) {
        activeSessions.delete(player.id);
        return;
    }

    const session = activeSessions.get(player.id);
    if (!session) return;

    clearTimeout(session.timeout);
    activeSessions.delete(player.id);

    // Remove weapon & cleanup
    player.removeWeapon(mp.joaat('weapon_MINISHOTGUN'));
    player.setVariable('_havePumpEquiped', undefined);

    // Broadcast pump deletion
    const deleteData = JSON.stringify({ id: player.id });
    mp.players.callInRange(player.position, 100, 'deleteStreamPump', [deleteData]);

    // Notify client to clean up UI/state if needed
    player.call('washTimeExpired'); // Trigger client cleanup
}

mp.events.add('wash:exit', (player: PlayerMp) => {
    exitWash(player);
});

// Cleanup on disconnect
mp.events.add('playerQuit', (player: PlayerMp) => {
    if (activeSessions.has(player.id)) {
        const session = activeSessions.get(player.id)!;
        clearTimeout(session.timeout);
        activeSessions.delete(player.id);

        // Broadcast deletion to nearby players
        const deleteData = JSON.stringify({ id: player.id });
        try {
            mp.players.callInRange(player.position, 100, 'deleteStreamPump', [deleteData]);
        } catch (e) {
            // player already gone
        }
    }
});

console.log('[CarWash] Car wash system loaded (server).');
