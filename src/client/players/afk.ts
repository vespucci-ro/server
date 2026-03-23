import { NUI } from '../nui/browser';
import { Config } from '@shared/config';

// AFK Detection - Client Side
// Monitors player position/heading changes to detect idle state

let lastPosition = { x: 0, y: 0, z: 0 };
let lastHeading = 0;
let afkSeconds = 0;
let isAfk = false;
let maxAfkSeconds = 7200; // Default 2h, updated from server
let checkInterval: ReturnType<typeof setInterval> | null = null;

const MOVE_THRESHOLD = 0.5; // Minimum movement to count as "not AFK"
const CHECK_INTERVAL_MS = 5000; // Check every 5 seconds
const AFK_TRIGGER_SECONDS = Config.AFK.triggerSeconds || 60;

function getPlayerPos() {
    const p = mp.players.local;
    if (!p || !p.position) return { x: 0, y: 0, z: 0 };
    return { x: p.position.x, y: p.position.y, z: p.position.z };
}

function getPlayerHeading() {
    const p = mp.players.local;
    if (!p) return 0;
    return p.getHeading ? p.getHeading() : 0;
}

function hasMoved(oldPos: any, newPos: any, oldHeading: number, newHeading: number): boolean {
    const dx = Math.abs(newPos.x - oldPos.x);
    const dy = Math.abs(newPos.y - oldPos.y);
    const dz = Math.abs(newPos.z - oldPos.z);
    const dh = Math.abs(newHeading - oldHeading);
    return (dx + dy + dz) > MOVE_THRESHOLD || dh > 2;
}

function startAfkCheck() {
    if (checkInterval) return;

    lastPosition = getPlayerPos();
    lastHeading = getPlayerHeading();
    afkSeconds = 0;
    isAfk = false;

    checkInterval = setInterval(() => {
        const currentPos = getPlayerPos();
        const currentHeading = getPlayerHeading();

        if (hasMoved(lastPosition, currentPos, lastHeading, currentHeading)) {
            // Player moved - reset
            if (isAfk) {
                isAfk = false;
                afkSeconds = 0;
                NUI.call('AFK:Hide');
                mp.events.callRemote('AFK:PlayerReturned');
            }
            afkSeconds = 0;
        } else {
            // Player hasn't moved
            afkSeconds += CHECK_INTERVAL_MS / 1000;

            if (afkSeconds >= AFK_TRIGGER_SECONDS && !isAfk) {
                isAfk = true;
                mp.events.callRemote('AFK:PlayerIdle');
            }

            if (isAfk) {
                const remainingSeconds = Math.max(0, maxAfkSeconds - afkSeconds);
                NUI.call('AFK:Update', JSON.stringify({
                    visible: true,
                    remainingSeconds: Math.round(remainingSeconds),
                    totalSeconds: maxAfkSeconds,
                    elapsedSeconds: Math.round(afkSeconds)
                }));
            }
        }

        lastPosition = currentPos;
        lastHeading = currentHeading;
    }, CHECK_INTERVAL_MS);
}

function stopAfkCheck() {
    if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
    }
    isAfk = false;
    afkSeconds = 0;
    NUI.call('AFK:Hide');
}

// Server tells us the max AFK time for this player
mp.events.add('AFK:SetMaxTime', (maxSeconds: number) => {
    maxAfkSeconds = Number(maxSeconds) || 7200;
});

// Server tells us to kick (handled server-side, but we can show a final message)
mp.events.add('AFK:Kicked', () => {
    stopAfkCheck();
});

// Start monitoring when player spawns
mp.events.add('playerReady', () => {
    startAfkCheck();
});

// Also start on client load
startAfkCheck();

// ========================================
// 3D Text above AFK players (visible to all)
// Uses world3dToScreen2d like threedme.ts
// ========================================
function formatAfkDuration(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (hours > 0) {
        return hours + ' ' + (hours === 1 ? 'ora' : 'ore') + ' ' + minutes + ' ' + (minutes === 1 ? 'minut' : 'minute');
    }
    if (minutes > 0) {
        return minutes + ' ' + (minutes === 1 ? 'minut' : 'minute');
    }
    return seconds + ' ' + (seconds === 1 ? 'secunda' : 'secunde');
}

mp.events.add('render', () => {
    const localPlayer = mp.players.local;
    if (!localPlayer || !localPlayer.position) return;

    const afkLabels: Array<{ screenX: number; screenY: number; text: string }> = [];

    mp.players.forEachInStreamRange((player: any) => {
        if (!player || player.handle === 0) return;

        const afkSince = player.getVariable('afkSince');
        if (!afkSince || typeof afkSince !== 'number') return;

        const elapsed = Date.now() - afkSince;
        if (elapsed < 60000) return;

        const pos = player.position;
        if (!pos) return;

        // Only show within 2 meters
        const dist = mp.game.gameplay.getDistanceBetweenCoords(
            localPlayer.position.x, localPlayer.position.y, localPlayer.position.z,
            pos.x, pos.y, pos.z, true
        );
        if (dist > 2.0) return;

        const screenCoords = mp.game.graphics.world3dToScreen2d(new mp.Vector3(pos.x, pos.y, pos.z + 1.0));
        if (!screenCoords) return;

        afkLabels.push({
            screenX: screenCoords.x * 1920,
            screenY: screenCoords.y * 1080,
            text: formatAfkDuration(elapsed)
        });
    });

    NUI.call('AFK:Labels', JSON.stringify(afkLabels));
});

