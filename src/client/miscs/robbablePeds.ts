import { ProgressBar } from '@/miscs/progressbar';
import { Vector4 } from '@/miscs/talktonpc';

type RobbablePedConfig = {
    id: number;
    model: string;
    position: Vector4;
    reward: number;
};

type ServerStoreState = {
    id: number;
    name: string;
    model: string;
    reward: number;
    position: { x: number; y: number; z: number; heading: number };
    pedRemoteId: number;
    cooldownUntil: number;
    isActive: boolean;
    activeStartedAt: number;
};

const stores = new Map<number, RobbablePedConfig>();
const states = new Map<number, ServerStoreState>();
const lastStabilizedAtByPed = new Map<number, number>();

let aimingStoreId: number | null = null;
let aimingSince = 0;
let pendingAttempt = false;
let currentProgressStoreId: number | null = null;
let fetchingStates = false;
const runningSequenceByStore = new Map<number, number>();
let localStoreCounter = 100000;

const cancelCurrentRobberyProgress = (reason: 'aim_lost' | 'distance') => {
    if (currentProgressStoreId === null) return;

    const failedStoreId = currentProgressStoreId;
    currentProgressStoreId = null;
    ProgressBar.stop();
    mp.events.callRemote('Robbery:Fail', failedStoreId, reason);
};

export const CreateRobbablePed = (model: string, position: Vector4, reward: number, id?: number) => {
    const resolvedId = typeof id === 'number' ? id : localStoreCounter++;
    stores.set(resolvedId, { id: resolvedId, model, position, reward });
};

const drawWorldText = (text: string, x: number, y: number, z: number) => {
    mp.game.graphics.drawText(text, [x, y, z], {
        font: 0,
        color: [255, 255, 255, 255],
        scale: [0.3, 0.3],
        outline: false,
        centre: true
    });
};

const isLocalPlayerFreeAimingAtPed = (ped: PedMp): boolean => {
    const isFreeAiming = Boolean(mp.game.invoke('0x2E397FD2ECD37C87', 0));
    if (!isFreeAiming) return false;

    return Boolean(mp.game.invoke('0x3C06B5C839B38F7B', 0, ped.handle));
};

const formatCooldownText = (cooldownUntil: number) => {
    const remainingSeconds = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    return `Acest magazin poate fi jefuit dinnou in ${minutes} minut(e), sau in ${seconds} secunda(e)`;
};

const resolvePedFromState = (state: ServerStoreState): PedMp | null => {
    if (state.pedRemoteId < 0) return null;
    const ped = mp.peds.atRemoteId(state.pedRemoteId);
    if (!ped || !mp.peds.exists(ped)) return null;
    return ped;
};

const stabilizePedBehavior = (ped: PedMp) => {
    if (!ped || !mp.peds.exists(ped)) return;

    const pedId = Number(ped.remoteId);
    const now = Date.now();
    const lastAppliedAt = lastStabilizedAtByPed.get(pedId) || 0;
    if (now - lastAppliedAt < 1500) return;

    // Apply persistent non-reactive behavior (no task clears, so robbery anims stay intact).
    mp.game.invoke('0x9F8AA94D6D97DBF4', ped.handle, true); // SET_BLOCKING_OF_NON_TEMPORARY_EVENTS
    mp.game.invoke('0x971D38760FBC02EF', ped.handle, true); // SET_PED_KEEP_TASK
    mp.game.invoke('0x70A2D1137C8ED7C9', ped.handle, 0, false); // SET_PED_FLEE_ATTRIBUTES

    // Disable reaction systems so weapon aiming cannot push clerk into flee/combat states.
    mp.game.invoke('0x9F7794730795E019', ped.handle, 46, true); // SET_PED_COMBAT_ATTRIBUTES (AlwaysFight disabled reaction profile)
    mp.game.invoke('0x6B7A646C242A7059', ped.handle, false); // SET_PED_CAN_EVASIVE_DIVE
    mp.game.invoke('0xB128377056A54E2A', ped.handle, false); // SET_PED_CAN_RAGDOLL
    mp.game.invoke('0xEBD76F2359F190AC', ped.handle, false); // SET_PED_SUFFERS_CRITICAL_HITS
    mp.game.invoke('0x5BA7919BED300023', ped.handle, false); // SET_PED_DIES_WHEN_INJURED
    mp.game.invoke('0xDBA71115ED9941A6', ped.handle, 0); // SET_PED_ALERTNESS
    mp.game.invoke('0xC7622C0D36B2FDA8', ped.handle, 0); // SET_PED_COMBAT_ABILITY
    mp.game.invoke('0x4D9CA1009AFBD057', ped.handle, 0); // SET_PED_COMBAT_MOVEMENT
    mp.game.invoke('0x3C606747B23E497B', ped.handle, 0); // SET_PED_COMBAT_RANGE

    lastStabilizedAtByPed.set(pedId, now);
};

const requestStartRobbery = async (storeId: number) => {
    pendingAttempt = true;

    try {
        const raw = await mp.events.callRemoteProc('Robbery:AttemptStart', storeId);
        const response = JSON.parse(String(raw || '{}'));

        if (!response.success && response.message) {
            mp.events.call('Notifications:Show', 'error', 'Jaf', response.message);
        }
    } catch {
        mp.events.call('Notifications:Show', 'error', 'Jaf', 'Nu s-a putut porni jaful.');
    } finally {
        pendingAttempt = false;
        aimingStoreId = null;
        aimingSince = 0;
    }
};

const playSyncedSequence = async (ped: PedMp, sequenceStartedAt: number) => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const baseDict = 'mp_am_hold_up';
    const finalDict = 'oddjobs@shop_robbery@rob_till';

    mp.game.streaming.requestAnimDict(baseDict);
    mp.game.streaming.requestAnimDict(finalDict);
    while (!mp.game.streaming.hasAnimDictLoaded(baseDict) || !mp.game.streaming.hasAnimDictLoaded(finalDict)) {
        await wait(10);
        if (!ped || !mp.peds.exists(ped)) return;
    }

    const sequence = [
        { dict: baseDict, name: 'handsup_base', duration: 5000 },
        { dict: baseDict, name: 'cower_loop', duration: 5000 },
        { dict: baseDict, name: 'wary_loop', duration: 2000 },
        { dict: finalDict, name: 'loop', duration: 8000 }
    ];

    let elapsed = Math.max(0, Date.now() - sequenceStartedAt);
    let index = 0;

    while (index < sequence.length && elapsed >= sequence[index].duration) {
        elapsed -= sequence[index].duration;
        index++;
    }

    for (let i = index; i < sequence.length; i++) {
        if (!ped || !mp.peds.exists(ped)) return;

        const phase = sequence[i];
        ped.taskPlayAnim(phase.dict, phase.name, 2.0, -2.0, -1, 1, 1.0, false, false, false);

        if (i === index && elapsed > 0) {
            const progress = Math.min(0.999, Math.max(0, elapsed / phase.duration));
            mp.game.invoke('0x4487C259F0F70977', ped.handle, phase.dict, phase.name, progress);
            await wait(phase.duration - elapsed);
        } else {
            await wait(phase.duration);
        }

        elapsed = 0;
    }
};

const loadStates = async () => {
    if (fetchingStates) return;

    fetchingStates = true;
    try {
        const raw = await mp.events.callRemoteProc('Robbery:GetStoresState');
        const parsed = JSON.parse(String(raw || '[]'));
        if (!Array.isArray(parsed)) return;

        for (const state of parsed as ServerStoreState[]) {
            states.set(state.id, state);
            if (!stores.has(state.id)) {
                CreateRobbablePed(
                    state.model,
                    new Vector4(state.position.x, state.position.y, state.position.z, state.position.heading),
                    state.reward,
                    state.id
                );
            }

            const ped = resolvePedFromState(state);
            if (ped) {
                stabilizePedBehavior(ped);
            }

            if (!state.isActive) {
                runningSequenceByStore.delete(state.id);
                continue;
            }

            const alreadyRunningAt = runningSequenceByStore.get(state.id);
            if (alreadyRunningAt === state.activeStartedAt) continue;
            if (!ped) continue;

            runningSequenceByStore.set(state.id, state.activeStartedAt);
            playSyncedSequence(ped, state.activeStartedAt);
        }
    } catch {
        // ignore transient fetch errors
    } finally {
        fetchingStates = false;
    }
};

mp.events.add('Robbery:Client:StartProgress', (storeId: number, duration: number) => {
    currentProgressStoreId = Number(storeId);

    ProgressBar.start('Robbing Register', duration, (success: boolean) => {
        if (currentProgressStoreId === null) return;

        mp.events.callRemote('Robbery:Complete', currentProgressStoreId, success);
        currentProgressStoreId = null;
    }, true);
});

mp.events.add('Robbery:Client:SequenceStart', (storeId: number, pedRemoteId: number, startedAt: number) => {
    const state = states.get(Number(storeId));
    if (state) {
        state.pedRemoteId = Number(pedRemoteId);
        state.isActive = true;
        state.activeStartedAt = Number(startedAt);
    }

    const ped = mp.peds.atRemoteId(Number(pedRemoteId));
    if (!ped || !mp.peds.exists(ped)) return;

    stabilizePedBehavior(ped);
    runningSequenceByStore.set(Number(storeId), Number(startedAt));
    playSyncedSequence(ped, Number(startedAt));
});

mp.events.add('Robbery:Client:SequenceAbort', (storeId: number) => {
    const state = states.get(Number(storeId));
    if (state) {
        state.isActive = false;
        state.activeStartedAt = 0;
    }

    runningSequenceByStore.delete(Number(storeId));

    const ped = state ? resolvePedFromState(state) : null;
    if (!ped) return;

    mp.game.ai.clearPedTasksImmediately(ped.handle);
    mp.game.ai.taskStandStill(ped.handle, -1);
    lastStabilizedAtByPed.delete(Number(ped.remoteId));
    stabilizePedBehavior(ped);
});

setInterval(() => {
    loadStates();
}, 1000);

mp.events.add('render', () => {
    const localPlayer = mp.players.local;
    if (!localPlayer) return;

    const localPos = localPlayer.position;

    for (const [storeId, state] of states.entries()) {
        const ped = resolvePedFromState(state);
        if (!ped) continue;

        stabilizePedBehavior(ped);

        const pedPos = ped.position;
        const dist = mp.game.system.vdist(localPos.x, localPos.y, localPos.z, pedPos.x, pedPos.y, pedPos.z);

        const isAimingAtPed = isLocalPlayerFreeAimingAtPed(ped);

        if (currentProgressStoreId !== null && currentProgressStoreId === storeId) {
            if (!isAimingAtPed) {
                cancelCurrentRobberyProgress('aim_lost');
                return;
            }

            if (dist > 8) {
                cancelCurrentRobberyProgress('distance');
                return;
            }
        }

        if (Date.now() < state.cooldownUntil && dist < 5 && isAimingAtPed) {
            drawWorldText(formatCooldownText(state.cooldownUntil), pedPos.x, pedPos.y, pedPos.z + 1.2);
            continue;
        }

        if (state.isActive) continue;
        if (pendingAttempt) continue;
        if (currentProgressStoreId !== null) continue;
        if (dist > 8) continue;

        if (isAimingAtPed) {
            if (aimingStoreId !== storeId) {
                aimingStoreId = storeId;
                aimingSince = Date.now();
            } else if (Date.now() - aimingSince >= 300) {
                requestStartRobbery(storeId);
            }
        } else if (aimingStoreId === storeId) {
            aimingStoreId = null;
            aimingSince = 0;
        }
    }
});

loadStates();
