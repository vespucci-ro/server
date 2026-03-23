import { Core } from '@/core';
import { Players } from '@/players/livecache';
import { getMembers, isMemberOfFaction } from '@/factions/index';
import {
    ROBBABLE_STORES,
    ROBBERY_ALARM_CHANCE,
    ROBBERY_BACKUP_CODE,
    ROBBERY_COOLDOWN_MS,
    ROBBERY_DURATION_MS,
    type RobbableStoreDefinition
} from '../../shared/robbery/stores';
import { playNetworkedSound, stopNetworkedSound } from './sounds';

const ROBBERY_ALARM_SOUND_NAME = 'STORE_ALARM.mp3';
const ROBBERY_ALARM_TOTAL_MS = 5 * 60 * 1000;

type ActiveRobbery = {
    playerDbId: number;
    startedAt: number;
    alarmTriggered: boolean;
    alarmTimeout: NodeJS.Timeout | null;
};

type RobbableStoreState = {
    definition: RobbableStoreDefinition;
    ped: PedMp | null;
    cooldownUntil: number;
    activeRobbery: ActiveRobbery | null;
    activeAlarmSoundId: string | null;
    activeAlarmStopTimeout: NodeJS.Timeout | null;
};

const stores = new Map<number, RobbableStoreState>();

const toStorePayload = (store: RobbableStoreState) => ({
    id: store.definition.id,
    name: store.definition.name,
    model: store.definition.model,
    reward: store.definition.reward,
    position: store.definition.position,
    pedRemoteId: store.ped ? Number(store.ped.id) : -1,
    cooldownUntil: store.cooldownUntil,
    isActive: Boolean(store.activeRobbery),
    activeStartedAt: store.activeRobbery ? store.activeRobbery.startedAt : 0
});

const notifyRobber = (player: PlayerMp, title: string, message: string, type: string = 'info') => {
    Core.Notification(player, type, title, message);
};

const getActorName = (player: PlayerMp, playerData?: ReturnType<typeof Players.get>) => {
    if (playerData && playerData.name) return playerData.name;
    return player.name;
};

const stopActiveRobbery = (store: RobbableStoreState, silentAbort: boolean) => {
    if (!store.activeRobbery) return;

    if (store.activeRobbery.alarmTimeout) {
        clearTimeout(store.activeRobbery.alarmTimeout);
    }

    store.activeRobbery = null;

    if (!silentAbort) {
        mp.players.forEach((target) => {
            target.call('Robbery:Client:SequenceAbort', [store.definition.id]);
        });
    }
};

const startStoreAlarm = (store: RobbableStoreState, robberyStartedAt: number) => {
    if (store.activeAlarmStopTimeout) {
        clearTimeout(store.activeAlarmStopTimeout);
        store.activeAlarmStopTimeout = null;
    }

    if (store.activeAlarmSoundId) {
        stopNetworkedSound(store.activeAlarmSoundId);
        store.activeAlarmSoundId = null;
    }

    const remainingMs = Math.max(0, robberyStartedAt + ROBBERY_ALARM_TOTAL_MS - Date.now());
    if (remainingMs <= 0) return;

    const soundId = playNetworkedSound({
        name: ROBBERY_ALARM_SOUND_NAME,
        position: {
            x: store.definition.position.x,
            y: store.definition.position.y,
            z: store.definition.position.z
        },
        volume: 0.6,
        radius: 50,
        duration: 0,
        loop: true
    });

    if (!soundId) return;
    store.activeAlarmSoundId = soundId;

    store.activeAlarmStopTimeout = setTimeout(() => {
        if (!store.activeAlarmSoundId) return;
        stopNetworkedSound(store.activeAlarmSoundId);
        store.activeAlarmSoundId = null;
        store.activeAlarmStopTimeout = null;
    }, remainingMs);
};

const triggerEscalation = async (store: RobbableStoreState, actorName: string, force: boolean = false) => {
    if (!store.activeRobbery) return;
    if (store.activeRobbery.alarmTriggered) return;

    if (!force && Math.random() > ROBBERY_ALARM_CHANCE) {
        return;
    }

    store.activeRobbery.alarmTriggered = true;
    startStoreAlarm(store, store.activeRobbery.startedAt);
    await tryBroadcastPoliceBackup(store, actorName);
};

const tryBroadcastPoliceBackup = async (store: RobbableStoreState, actorName: string) => {
    const allOfficers = await getMembers('Politia Romana');
    const onlineOfficers = mp.players.toArray().filter((p) => {
        const playerData = Players.get(parseInt(p.rgscId));
        if (!playerData) return false;
        return allOfficers.some((officer: any) => officer.id === playerData.id);
    });

    const payload = {
        title: ROBBERY_BACKUP_CODE,
        message: `Jaf in desfasurare la ${store.definition.name}`,
        officer: actorName,
        priority: 'URGENT',
        hasLocation: true,
        location: {
            x: store.definition.position.x,
            y: store.definition.position.y,
            z: store.definition.position.z
        },
        time: Date.now()
    };

    onlineOfficers.forEach((officer) => {
        officer.call('mdt:backup:receive', [JSON.stringify(payload)]);
    });
};

const createRobbablePed = (definition: RobbableStoreDefinition): RobbableStoreState => {
    const ped = mp.peds.new(mp.joaat(definition.model), new mp.Vector3(definition.position.x, definition.position.y, definition.position.z), {
        heading: definition.position.heading,
        dimension: 0,
        dynamic: false,
        invincible: true
    });

    return {
        definition,
        ped,
        cooldownUntil: 0,
        activeRobbery: null,
        activeAlarmSoundId: null,
        activeAlarmStopTimeout: null
    };
};

const spawnAllStores = () => {
    ROBBABLE_STORES.forEach((definition) => {
        stores.set(definition.id, createRobbablePed(definition));
    });
};

const ensureSpawnedPeds = () => {
    stores.forEach((store) => {
        if (store.ped && mp.peds.exists(store.ped)) return;
        store.ped = createRobbablePed(store.definition).ped;
    });
};

const getDistanceToStore = (player: PlayerMp, store: RobbableStoreState) => {
    const position = store.definition.position;
    return player.dist(new mp.Vector3(position.x, position.y, position.z));
};

const findOnlinePlayerByDbId = (dbId: number): PlayerMp | null => {
    for (const player of mp.players.toArray()) {
        const playerData = Players.get(parseInt(player.rgscId));
        if (!playerData) continue;
        if (playerData.id === dbId) {
            return player;
        }
    }

    return null;
};

const beginRobbery = async (player: PlayerMp, store: RobbableStoreState) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    const startedAt = Date.now();
    store.activeRobbery = {
        playerDbId: playerData.id,
        startedAt,
        alarmTriggered: false,
        alarmTimeout: null
    };

    mp.players.forEach((target) => {
        target.call('Robbery:Client:SequenceStart', [
            store.definition.id,
            store.ped ? Number(store.ped.id) : -1,
            startedAt
        ]);
    });

    player.call('Robbery:Client:StartProgress', [store.definition.id, ROBBERY_DURATION_MS]);

    const alarmTimeout = setTimeout(async () => {
        if (!store.activeRobbery) return;
        if (store.activeRobbery.startedAt !== startedAt) return;

        await triggerEscalation(store, 'Vanzator/Alarma magazin', false);
    }, 5500);

    store.activeRobbery.alarmTimeout = alarmTimeout;
};

mp.events.addProc('Robbery:GetStoresState', () => {
    const payload = Array.from(stores.values()).map((store) => toStorePayload(store));
    return JSON.stringify(payload);
});

mp.events.addProc('Robbery:AttemptStart', async (player: PlayerMp, storeIdRaw: number) => {
    const storeId = Number(storeIdRaw);
    const store = stores.get(storeId);
    if (!store) {
        return JSON.stringify({ success: false, message: 'Magazin invalid.' });
    }

    if (!store.ped || !mp.peds.exists(store.ped)) {
        return JSON.stringify({ success: false, message: 'Casier indisponibil.' });
    }

    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) {
        return JSON.stringify({ success: false, message: 'Date jucator indisponibile.' });
    }

    const policeCheck = await isMemberOfFaction('Politia Romana', playerData.id);
    if (policeCheck.isMember) {
        return
    }

    if (store.activeRobbery) {
        return
    }

    if (Date.now() < store.cooldownUntil) {
        return
    }

    if (player.dimension !== 0) {
        return
    }

    if (getDistanceToStore(player, store) > 8) {
        return
    }

    await beginRobbery(player, store);

    return JSON.stringify({ success: true, storeId: store.definition.id });
});

mp.events.add('Robbery:Complete', async (player: PlayerMp, storeIdRaw: number, successRaw: boolean) => {
    const storeId = Number(storeIdRaw);
    const success = Boolean(successRaw);

    const store = stores.get(storeId);
    if (!store || !store.activeRobbery) return;

    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    if (store.activeRobbery.playerDbId !== playerData.id) {
        return;
    }

    const elapsed = Date.now() - store.activeRobbery.startedAt;
    const completedSuccessfully = success && elapsed >= ROBBERY_DURATION_MS - 1000;

    if (!completedSuccessfully) {
        await triggerEscalation(store, getActorName(player, playerData), true);
        store.cooldownUntil = Date.now() + ROBBERY_COOLDOWN_MS;
        stopActiveRobbery(store, false);
        notifyRobber(player, 'Jaf esuat', 'Jaful a fost anulat.', 'error');
        return;
    }

    const liveData = await Core.GetPlayerData(player);
    if (!liveData) {
        stopActiveRobbery(store, false);
        return;
    }

    if (!liveData.money) {
        liveData.money = { cash: 0, bank: 0 };
    }

    if (!liveData.money.cash) {
        liveData.money.cash = 0;
    }

    liveData.money.cash += Number(store.definition.reward);

    await Core.SavePlayer(player, liveData);
    await Core.SavePlayerToDatabase(player);

    store.cooldownUntil = Date.now() + ROBBERY_COOLDOWN_MS;
    stopActiveRobbery(store, false);

    notifyRobber(player, 'Jaf reusit', `Ai primit $${store.definition.reward} cash.`, 'success');
});

mp.events.add('Robbery:Fail', async (player: PlayerMp, storeIdRaw: number, reasonRaw: string) => {
    const storeId = Number(storeIdRaw);
    const reason = String(reasonRaw || 'cancelled');

    const store = stores.get(storeId);
    if (!store || !store.activeRobbery) return;

    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    if (store.activeRobbery.playerDbId !== playerData.id) {
        return;
    }

    await triggerEscalation(store, getActorName(player, playerData), true);
    store.cooldownUntil = Date.now() + ROBBERY_COOLDOWN_MS;
    stopActiveRobbery(store, false);

    if (reason === 'aim_lost') {
        notifyRobber(player, 'Jaf esuat', 'Nu mai tintesti casierul.', 'error');
        return;
    }

    if (reason === 'distance') {
        notifyRobber(player, 'Jaf esuat', 'Te-ai indepartat prea mult de magazin.', 'error');
        return;
    }

    notifyRobber(player, 'Jaf esuat', 'Jaful a fost anulat.', 'error');
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    stores.forEach((store) => {
        if (!store.activeRobbery) return;
        if (store.activeRobbery.playerDbId !== playerData.id) return;
        stopActiveRobbery(store, false);
    });
});

spawnAllStores();
setInterval(ensureSpawnedPeds, 5000);

setInterval(async () => {
    for (const store of stores.values()) {
        if (!store.activeRobbery) continue;

        const robber = findOnlinePlayerByDbId(store.activeRobbery.playerDbId);
        if (!robber) continue;

        if (getDistanceToStore(robber, store) <= 8) continue;

        const playerData = Players.get(parseInt(robber.rgscId));
        await triggerEscalation(store, getActorName(robber, playerData), true);
        store.cooldownUntil = Date.now() + ROBBERY_COOLDOWN_MS;
        stopActiveRobbery(store, false);
        notifyRobber(robber, 'Jaf esuat', 'Te-ai indepartat prea mult de magazin.', 'error');
    }
}, 500);

console.log(`[ROBBERY] Loaded ${stores.size} robbable stores.`);
