// Client-side Weather and Time Sync
// Receives updates from server and applies them smoothly

interface WorldState {
    weather: string;
    hour: number;
    minute: number;
    frozen: boolean;
    serverEpochMs?: number;
}

let currentWeather: string = 'CLEAR';
let targetHour: number = 12;
let targetMinute: number = 0;
let isTransitioning: boolean = false;
let currentFrozen: boolean = true;
let isSnowy: boolean = false;
let lastServerEpochMs: number = Date.now();
let lastSyncLocalEpochMs: number = Date.now();

// Apply weather immediately
let applyWeather = (weather: string) => {
    currentWeather = weather;

    const lower = weather.toLowerCase();
    isSnowy = lower === 'xmas' || lower === 'snow' || lower === 'blizzard';

    mp.game.gameplay.setWeatherTypeNow(weather);
    mp.game.gameplay.setWeatherTypeNowPersist(weather);
}

// Apply time immediately
function applyClock(hour: number, minute: number) {
    mp.game.time.setClockTime(hour, minute, 0);
    mp.game.network.overrideClockTime(hour, minute, 0);
}

let applyTime = (hour: number, minute: number) => {
    targetHour = hour;
    targetMinute = minute;
    applyClock(hour, minute);
}

// Smooth time transition
function transitionTime(fromHour: number, fromMinute: number, toHour: number, toMinute: number, duration: number) {
    if (isTransitioning) return;

    isTransitioning = true;
    const startTime = Date.now();
    const fromTotalMinutes = fromHour * 60 + fromMinute;
    let toTotalMinutes = toHour * 60 + toMinute;

    // Handle day wrap-around - choose shorter path
    let diff = toTotalMinutes - fromTotalMinutes;
    if (diff > 720) {
        // Going forward would be more than 12 hours, go backward instead
        toTotalMinutes -= 1440;
    } else if (diff < -720) {
        // Going backward would be more than 12 hours, go forward instead
        toTotalMinutes += 1440;
    }

    const totalDiff = toTotalMinutes - fromTotalMinutes;

    const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-in-out cubic for smooth transition
        const eased = progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        const currentTotalMinutes = fromTotalMinutes + (totalDiff * eased);
        let currentMinutes = Math.round(currentTotalMinutes);

        // Normalize to 0-1439 range
        if (currentMinutes < 0) currentMinutes += 1440;
        if (currentMinutes >= 1440) currentMinutes -= 1440;

        const hour = Math.floor(currentMinutes / 60);
        const minute = currentMinutes % 60;

        applyClock(hour, minute);

        if (progress >= 1) {
            clearInterval(interval);
            isTransitioning = false;
            targetHour = toHour;
            targetMinute = toMinute;
            applyClock(toHour, toMinute);
        }
    }, 16); // ~60 FPS
}

// Receive full state sync from server
mp.events.add('world:syncState', (stateJson: string) => {
    try {
        const state: WorldState = JSON.parse(stateJson);

        lastServerEpochMs = Number(state.serverEpochMs ?? Date.now());
        lastSyncLocalEpochMs = Date.now();

        // Update frozen state
        currentFrozen = state.frozen ?? true;

        // Apply weather if changed
        if (state.weather !== currentWeather) {
            applyWeather(state.weather);
        }

        // Apply time if not transitioning and there's a difference
        if (!isTransitioning) {
            const currentTotalMinutes = targetHour * 60 + targetMinute;
            const newTotalMinutes = state.hour * 60 + state.minute;

            // Only update if difference is more than 1 minute (to avoid jitter from sync)
            if (Math.abs(newTotalMinutes - currentTotalMinutes) > 1) {
                applyTime(state.hour, state.minute);
            }
        }
    } catch (e) {
        // mp.console.logError('[WEATHER] Failed to parse world state:', e);
    }
});

// Receive time transition command from server
mp.events.add('world:setTimeTransition', (fromHour: number, fromMinute: number, toHour: number, toMinute: number, duration: number) => {
    transitionTime(fromHour, fromMinute, toHour, toMinute, duration);
});

const requestWorldSync = () => {
    try {
        mp.events.callRemote('world:requestSync');
    } catch (e) {
        // no-op
    }
};

mp.events.add('playerSpawn', () => {
    requestWorldSync();
});

mp.events.add('playerSpawned', () => {
    requestWorldSync();
});

mp.events.add('playerDeath', () => {
    requestWorldSync();
});

// Prevent time from auto-advancing (or allow if not frozen)
mp.events.add('render', () => {
    if (isSnowy) {
        mp.game.invoke('0x6E9EF3A33C8899F8', true)
        mp.game.invoke('0xAEEDAD1420C65CC0', true)
        mp.game.gameplay.setSnowLevel(1.0);
        mp.game.gameplay.enableSnow = true;
    } else {
        mp.game.invoke('0x6E9EF3A33C8899F8', false)
        mp.game.invoke('0xAEEDAD1420C65CC0', false)
        mp.game.gameplay.setSnowLevel(0.0);
        mp.game.gameplay.enableSnow = false;
    }

    // const veh = mp.players.local.vehicle;
    // if (veh && veh.handle) {
    //     if (isSnowy && !isLowGripActive) {
    //         mp.game.vehicle.setReduceGrip(veh.handle, true);
    //         mp.game.vehicle.setReduceTraction(veh.handle, 1);
    //         isLowGripActive = true;
    //     } else if (!isSnowy && isLowGripActive) {
    //         mp.game.vehicle.setReduceGrip(veh.handle, false);
    //         mp.game.vehicle.setReduceTraction(veh.handle, 0);
    //         isLowGripActive = false;
    //     }
    // } else if (isLowGripActive) {
    //     isLowGripActive = false;
    // }
    if (!isTransitioning) {
        // Lock time to target values if frozen
        if (currentFrozen) {
            applyClock(targetHour, targetMinute);
        } else {
            const elapsed = Date.now() - lastSyncLocalEpochMs;
            const estimatedServerNow = new Date(lastServerEpochMs + elapsed);
            applyClock(estimatedServerNow.getHours(), estimatedServerNow.getMinutes());
        }
        mp.game.time.pauseClock(currentFrozen);
    }
});

// Sync weather and time to HUD
let lastHudSync = 0;
function syncToHud() {
    const formattedHour = targetHour < 10 ? `0${targetHour}` : `${targetHour}`;
    const formattedMinute = targetMinute < 10 ? `0${targetMinute}` : `${targetMinute}`;

    NUI.call('Hud:WeatherUpdate', {
        weather: currentWeather,
        time: `${formattedHour}:${formattedMinute}`
    });
}

// Global NUI import might be needed if not available
import { NUI } from '../nui/browser';

setInterval(() => {
    const now = Date.now();
    if (now - lastHudSync >= 5000) {
        lastHudSync = now;
        syncToHud();
    }
}, 1000);

// We should also hook into applyWeather and applyTime for immediate updates
const originalApplyWeather = applyWeather;
applyWeather = (weather: string) => {
    originalApplyWeather(weather);
    syncToHud();
};

const originalApplyTime = applyTime;
applyTime = (hour: number, minute: number) => {
    originalApplyTime(hour, minute);
    syncToHud();
};

mp.console.logInfo('[WEATHER] Client-side weather and time sync initialized');
