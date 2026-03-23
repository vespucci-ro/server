import axios from 'axios';

interface WorldState {
    weather: string;
    hour: number;
    minute: number;
    frozen: boolean;
    serverEpochMs?: number;
}

export const WEATHER_TYPES = [
    'EXTRASUNNY', 'CLEAR', 'CLOUDS', 'SMOG', 'FOGGY', 'OVERCAST',
    'RAIN', 'THUNDER', 'CLEARING', 'NEUTRAL', 'SNOW', 'BLIZZARD',
    'SNOWLIGHT', 'XMAS', 'HALLOWEEN'
] as const;

const WEATHER_API_KEY = process.env.WEATHER_API_KEY || 'f433af445cbc49bc87c134432232504';
const WEATHER_API_LOCATION = process.env.WEATHER_API_LOCATION || 'Bucharest';
const WORLD_SYNC_MIN_MS = 10_000;
const WORLD_SYNC_MAX_MS = 20_000;
const WEATHER_REFRESH_MS = 10 * 60 * 1000;

const worldState: WorldState = {
    weather: 'CLEAR',
    hour: 12,
    minute: 0,
    frozen: false,
    serverEpochMs: Date.now()
};

const randomInterval = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function updateTimeFromNow(): void {
    if (worldState.frozen) return;

    const nowMs = Date.now();
    const now = new Date(nowMs);
    worldState.hour = now.getHours();
    worldState.minute = now.getMinutes();
    worldState.serverEpochMs = nowMs;
}

function mapWeatherApiToGta(conditionText: string, isDay: number): string {
    const value = String(conditionText || '').toLowerCase();

    if (value.includes('thunder') || value.includes('storm')) return 'THUNDER';
    if (value.includes('blizzard')) return 'BLIZZARD';
    if (value.includes('snow')) return isDay ? 'SNOW' : 'XMAS';
    if (value.includes('sleet') || value.includes('ice pellet') || value.includes('freezing')) return 'SNOWLIGHT';
    if (value.includes('rain') || value.includes('drizzle') || value.includes('shower')) return 'RAIN';
    if (value.includes('fog') || value.includes('mist')) return 'FOGGY';
    if (value.includes('smoke') || value.includes('haze')) return 'SMOG';
    if (value.includes('overcast') || value.includes('cloud')) return 'CLOUDS';
    if (value.includes('clear') || value.includes('sunny')) return isDay ? 'EXTRASUNNY' : 'CLEAR';

    return 'CLEAR';
}

function broadcastWorldState(): void {
    updateTimeFromNow();
    const payload = JSON.stringify(worldState);

    mp.players.forEach((player: PlayerMp) => {
        if (!mp.players.exists(player)) return;
        player.call('world:syncState', [payload]);
    });
}

export function syncPlayerWorldState(player: PlayerMp): void {
    if (!mp.players.exists(player)) return;
    updateTimeFromNow();
    player.call('world:syncState', [JSON.stringify(worldState)]);
}

async function refreshWeatherFromApi(): Promise<void> {
    if (worldState.frozen) return;

    if (!WEATHER_API_KEY) {
        console.log('[WEATHER] WeatherAPI key missing, skipping weather refresh.');
        return;
    }

    try {
        const response = await axios.get('https://api.weatherapi.com/v1/current.json', {
            params: {
                key: WEATHER_API_KEY,
                q: WEATHER_API_LOCATION,
                aqi: 'no'
            },
            timeout: 8000
        });

        const conditionText = response?.data?.current?.condition?.text || '';
        const isDay = Number(response?.data?.current?.is_day ?? 1);
        const nextWeather = mapWeatherApiToGta(conditionText, isDay);

        if (!WEATHER_TYPES.includes(nextWeather as any)) {
            return;
        }

        if (worldState.weather !== nextWeather) {
            worldState.weather = nextWeather;
            console.log(`[WEATHER] API weather -> ${nextWeather} (${conditionText})`);
            broadcastWorldState();
        }
    } catch (error) {
        console.log(`[WEATHER] Failed API refresh: ${String(error)}`);
    }
}

function scheduleWorldSync(): void {
    const nextDelay = randomInterval(WORLD_SYNC_MIN_MS, WORLD_SYNC_MAX_MS);
    setTimeout(() => {
        broadcastWorldState();
        scheduleWorldSync();
    }, nextDelay);
}

function scheduleWeatherRefresh(): void {
    setTimeout(async () => {
        await refreshWeatherFromApi();
        scheduleWeatherRefresh();
    }, WEATHER_REFRESH_MS);
}

export function setWeather(weather: string, freeze: boolean = true): boolean {
    const upperWeather = String(weather || '').toUpperCase();
    if (!WEATHER_TYPES.includes(upperWeather as any)) {
        return false;
    }

    worldState.weather = upperWeather;
    worldState.frozen = freeze;
    broadcastWorldState();
    console.log(`[WEATHER] Weather changed to: ${upperWeather} (Frozen: ${freeze})`);
    return true;
}

export function setTime(hour: number, minute: number = 0, freeze: boolean = false): boolean {
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return false;
    }

    const oldHour = worldState.hour;
    const oldMinute = worldState.minute;

    worldState.hour = hour;
    worldState.minute = minute;
    worldState.frozen = freeze;

    const oldTotalMinutes = oldHour * 60 + oldMinute;
    const newTotalMinutes = hour * 60 + minute;
    let diff = Math.abs(newTotalMinutes - oldTotalMinutes);
    if (diff > 720) diff = 1440 - diff;

    const transitionDuration = Math.max(2000, Math.min(diff * 100, 10000));

    mp.players.forEach((player: PlayerMp) => {
        if (!mp.players.exists(player)) return;
        player.call('world:setTimeTransition', [oldHour, oldMinute, hour, minute, transitionDuration]);
        player.call('world:syncState', [JSON.stringify(worldState)]);
    });

    console.log(`[WEATHER] Time changed from ${oldHour}:${oldMinute.toString().padStart(2, '0')} to ${hour}:${minute.toString().padStart(2, '0')} (${transitionDuration}ms transition)`);
    return true;
}

export function getWorldState(): WorldState {
    updateTimeFromNow();
    return { ...worldState };
}

function forceSyncPlayer(player: PlayerMp): void {
    if (!player || !mp.players.exists(player)) return;
    syncPlayerWorldState(player);
}

function initializeWorldState(): void {
    updateTimeFromNow();
    worldState.frozen = false;
    console.log(`[WEATHER] Initialized - Time: ${worldState.hour}:${worldState.minute.toString().padStart(2, '0')}, Weather: ${worldState.weather}, Frozen: ${worldState.frozen}`);
}

mp.events.add('playerJoin', (player: PlayerMp) => {
    setTimeout(() => {
        forceSyncPlayer(player);
    }, 1000);
});

mp.events.add('playerSpawn', (player: PlayerMp) => {
    forceSyncPlayer(player);
});

mp.events.add('playerDeath', (player: PlayerMp) => {
    forceSyncPlayer(player);
});

mp.events.add('playerSpawned', (player: PlayerMp) => {
    forceSyncPlayer(player);
});

mp.events.add('world:requestSync', (player: PlayerMp) => {
    forceSyncPlayer(player);
});

initializeWorldState();
broadcastWorldState();
scheduleWorldSync();
scheduleWeatherRefresh();
refreshWeatherFromApi();

console.log('[WEATHER] Weather and time sync initialized (real-time + API + 10-20s sync)');
