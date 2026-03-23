import { PlayerData } from './data';
import { Core } from '@/core';

// ─── Receive hunger/thirst updates from server ───
mp.events.add('needs:update', (data: string) => {
    try {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        if (parsed.hunger !== undefined) PlayerData.hunger = parsed.hunger;
        if (parsed.thirst !== undefined) PlayerData.thirst = parsed.thirst;
    } catch (e) {
        // ignore parse errors
    }
});

let isInjuredWalkActive = false;
let clipsetLoaded = false;
const injuredClipset = 'move_m@injured';

// ─── Pre-load clipset on startup ───
const loadClipset = async () => {
    mp.game.streaming.requestClipSet(injuredClipset);
    while (!mp.game.streaming.hasClipSetLoaded(injuredClipset)) {
        await mp.game.waitAsync(100);
        mp.game.streaming.requestClipSet(injuredClipset); // Request again just in case
    }
    clipsetLoaded = true;
};
loadClipset();

// ─── Render Loop ───
mp.events.add('render', () => {
    const hunger = PlayerData.hunger ?? 100;
    const thirst = PlayerData.thirst ?? 100;

    // 1. Disable sprint when starving/dehydrated (<= 10%)
    if (hunger <= 10 || thirst <= 10) {
        mp.game.controls.disableControlAction(0, 21, true); // Sprint
    }

    // 2. Health drain when starving/dehydrated
    if (hunger <= 10 || thirst <= 10) {
        const currentHealth = mp.players.local.getHealth();
        // Drain until 140 raw HP (which is 40 displayed HP)
        if (currentHealth > 140) {
            mp.players.local.setHealth(currentHealth - 2);
        }
    }

    // 3. Low HP Logic (<= 30%)
    // GTA V health range: 100 (dead) to 200 (max)
    const rawHealth = mp.players.local.getHealth();
    const displayedHp = Math.max(0, rawHealth - 100);


    // If HP is low (but alive)
    if (rawHealth <= 30 && rawHealth > 0) {
        const local = mp.players.local;
        const isInAnyVehicle = Boolean(mp.game.ped.isInAnyVehicle(local.handle, false));
        const isEnteringVehicle = Boolean(mp.game.ped.isGettingIntoAVehicle(local.handle));
        const vehicleBlockedState = isInAnyVehicle || isEnteringVehicle || !!local.vehicle;

        // A. Disable Sprint & Jump
        mp.game.controls.disableControlAction(0, 21, true); // Sprint
        mp.game.controls.disableControlAction(0, 22, true); // Jump

        // B. Ragdoll if Jump (Space) is pressed
        if (!vehicleBlockedState && mp.game.controls.isDisabledControlJustPressed(0, 22)) {
            local.setToRagdoll(3000, 3000, 0, true, true, false);
        }

        // C. Apply Injured Walk Style
        if (!vehicleBlockedState && !isInjuredWalkActive && clipsetLoaded) {
            local.setMovementClipset(injuredClipset, 0.5);
            isInjuredWalkActive = true;
        } else if (vehicleBlockedState && isInjuredWalkActive) {
            local.resetMovementClipset(0.5);
            isInjuredWalkActive = false;
        }
    }
    // If HP is fine, reset walk style
    else {
        if (isInjuredWalkActive) {
            mp.players.local.resetMovementClipset(0.5);
            isInjuredWalkActive = false;
        }
    }
});

// ─── /me messages every 5 minutes when low ───
setInterval(() => {
    const hunger = PlayerData.hunger ?? 100;
    const thirst = PlayerData.thirst ?? 100;

    if (hunger <= 10) {
        Core.Me('Îi este foame');
    }
    if (thirst <= 10) {
        Core.Me('Este deshidratat');
    }
}, 300_000); // 5 minutes
