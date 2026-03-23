import { Chat } from "@/nui/chat";
import { Key } from '@/miscs/enums';
import { TextUI } from '@/nui/textui';
import { NUI } from '@/nui/browser';

const activePtfxByPlayer = new Map<number, number[]>();
let pendingSharedRequest: {
    fromPlayerId: number;
    fromName: string;
    emoteName: string;
    displayName: string;
    expiresAt: number;
} | null = null;
let sharedRequestTimeout: ReturnType<typeof setTimeout> | null = null;

function clearSharedPrompt() {
    TextUI.Hide();
    NUI.call('PauseMenu:SharedRequestClear');
    pendingSharedRequest = null;
    if (sharedRequestTimeout) {
        clearTimeout(sharedRequestTimeout);
        sharedRequestTimeout = null;
    }
}

async function respondSharedRequest(accepted: boolean) {
    if (!pendingSharedRequest) return;

    try {
        const result = await mp.events.callRemoteProc('Emotes:RespondShared', Boolean(accepted));
        const parsed = typeof result === 'string' ? JSON.parse(result) : result;
        if (!parsed?.success) {
            Chat.AddMessage(String(parsed?.message || 'Shared response failed'), 'error');
        }
    } catch (error) {
        console.error('[EMOTES] Failed responding to shared request:', error);
        Chat.AddMessage('Nu am putut raspunde la shared request.', 'error');
    } finally {
        clearSharedPrompt();
    }
}

/**
 * Robust helper to load animation dictionary with a timeout.
 */
async function requestAnimDict(dict: string): Promise<boolean> {
    if (mp.game.streaming.hasAnimDictLoaded(dict)) return true;

    mp.game.streaming.requestAnimDict(dict);

    let retries = 0;
    while (!mp.game.streaming.hasAnimDictLoaded(dict)) {
        if (retries > 50) return false;
        await mp.game.waitAsync(10);
        retries++;
    }
    return true;
}

/**
 * Receives the sync event from the server.
 */
mp.events.add('client:playSyncedAnimation', async (
    targetRemoteId: number,
    dict: string,
    name: string,
    speed: number,
    speedMultiplier: number,
    duration: number,
    flag: number,
    playbackRate: number,
    lockX: boolean,
    lockY: boolean,
    lockZ: boolean
) => {
    let targetPlayer = mp.players.atRemoteId(targetRemoteId);
    if (!targetPlayer || targetPlayer.handle === 0) return;

    const loaded = await requestAnimDict(dict);
    if (!loaded) return;

    targetPlayer = mp.players.atRemoteId(targetRemoteId);
    if (!targetPlayer || targetPlayer.handle === 0) return;

    targetPlayer.taskPlayAnim(
        dict, name, speed, speedMultiplier, duration, flag, playbackRate, lockX, lockY, lockZ
    );
});

/**
 * Receives the sync event from the server to stop animations.
 * Props are networked (server-side), so no local prop cleanup needed here.
 */
mp.events.add('client:stopSyncedAnimation', (targetRemoteId: number) => {
    const targetPlayer = mp.players.atRemoteId(targetRemoteId);

    if (targetPlayer && targetPlayer.handle !== 0) {
        targetPlayer.clearTasks();
    }

    const activeFx = activePtfxByPlayer.get(targetRemoteId);
    if (Array.isArray(activeFx)) {
        for (const fxHandle of activeFx) {
            try {
                mp.game.graphics.stopParticleFxLooped(Number(fxHandle), false);
            } catch {
                // ignore stop failures
            }
        }
    }
    activePtfxByPlayer.delete(targetRemoteId);
});

mp.events.add('client:playSyncedPtfx', async (
    targetRemoteId: number,
    asset: string,
    effectName: string,
    placementRaw: number[] | string,
    noProp: boolean,
    objectRemoteId?: number | null
) => {
    try {
        const targetPlayer = mp.players.atRemoteId(targetRemoteId);
        if (!targetPlayer || targetPlayer.handle === 0) return;

        const graphics: any = mp.game.graphics as any;
        if (!graphics || typeof graphics.useParticleFxAssetNextCall !== 'function') return;

        if (typeof graphics.hasNamedPtfxAssetLoaded === 'function' && typeof graphics.requestNamedPtfxAsset === 'function') {
            let retries = 0;
            while (!graphics.hasNamedPtfxAssetLoaded(asset) && retries < 120) {
                graphics.requestNamedPtfxAsset(asset);
                await mp.game.waitAsync(10);
                retries++;
            }
        }

        graphics.useParticleFxAssetNextCall(asset);

        const placement = Array.isArray(placementRaw)
            ? placementRaw.map((value) => Number(value || 0))
            : String(placementRaw || '')
                .split(',')
                .map((value) => Number(String(value).trim() || 0));

        const px = Number(placement[0] || 0);
        const py = Number(placement[1] || 0);
        const pz = Number(placement[2] || 0);
        const rx = Number(placement[3] || 0);
        const ry = Number(placement[4] || 0);
        const rz = Number(placement[5] || 0);
        const scale = Number(placement[6] || 1.0);

        let entityHandle = targetPlayer.handle;
        if (!noProp && Number(objectRemoteId || 0) > 0) {
            let object = mp.objects.atRemoteId(Number(objectRemoteId));
            let retries = 0;
            while ((!object || object.handle === 0) && retries < 50) {
                await mp.game.waitAsync(50);
                object = mp.objects.atRemoteId(Number(objectRemoteId));
                retries++;
            }
            if (object && object.handle !== 0) {
                entityHandle = object.handle;
            }
        }

        const fxHandle = graphics.startNetworkedParticleFxLoopedOnEntity(
            String(effectName || ''),
            entityHandle,
            px, py, pz, rx, ry, rz, scale, false, false, false
        );

        if (typeof fxHandle === 'number' && fxHandle > 0) {
            const existing = activePtfxByPlayer.get(targetRemoteId) || [];
            existing.push(fxHandle);
            activePtfxByPlayer.set(targetRemoteId, existing);
        }
    } catch (error) {
        console.error('[EMOTES] Failed playing synced ptfx:', error);
    }
});

mp.events.add('client:playSyncedExpression', (targetRemoteId: number, expressionName: string) => {
    const targetPlayer = mp.players.atRemoteId(targetRemoteId);
    if (!targetPlayer || targetPlayer.handle === 0) return;

    try {
        mp.game.invoke('0xFFC24B988B938B38', targetPlayer.handle, String(expressionName || ''), 0);
    } catch (error) {
        console.error('[EMOTES] Failed applying expression:', error);
    }
});

mp.events.add('client:applyWalkStyle', async (clipSet: string) => {
    const clipsetName = String(clipSet || '').trim();
    if (!clipsetName) return;

    try {
        mp.game.streaming.requestClipSet(clipsetName);

        let retries = 0;
        while (!mp.game.streaming.hasClipSetLoaded(clipsetName) && retries < 120) {
            await mp.game.waitAsync(10);
            retries++;
        }

        if (!mp.game.streaming.hasClipSetLoaded(clipsetName)) return;

        mp.players.local.setMovementClipset(clipsetName, 0.25);
    } catch (error) {
        console.error('[EMOTES] Failed applying walkstyle:', error);
    }
});

async function replayActiveStateFor(targetRemoteId: number) {
    if (!Number.isFinite(Number(targetRemoteId)) || targetRemoteId <= 0) return;

    try {
        const response = await mp.events.callRemoteProc('Emotes:GetActiveStateFor', Number(targetRemoteId));
        const result = typeof response === 'string' ? JSON.parse(response) : response;
        if (!result || !result.success || !result.state) return;

        const state = result.state;
        const dict = String(state.dict || '');
        const anim = String(state.anim || '');

        if (dict === 'Scenario' || dict === 'MaleScenario') {
            mp.events.call('client:playSyncedScenario', Number(targetRemoteId), anim);
        } else if (dict === 'Expression') {
            mp.events.call('client:playSyncedExpression', Number(targetRemoteId), anim);
        } else {
            mp.events.call(
                'client:playSyncedAnimation',
                Number(targetRemoteId),
                dict, anim,
                Number(state.speed || 8), Number(state.speedMultiplier || 8), Number(state.duration ?? -1),
                Number(state.flag || 1), Number(state.playbackRate || 0),
                Boolean(state.lockX), Boolean(state.lockY), Boolean(state.lockZ)
            );
        }

        const props = Array.isArray(state.props) ? state.props : [];
        for (const prop of props) {
            mp.events.call(
                'client:attachScenarioObject',
                Number(targetRemoteId), Number(prop.objectId || 0), Number(prop.bone || 60309),
                Number(prop.x || 0), Number(prop.y || 0), Number(prop.z || 0),
                Number(prop.rx || 0), Number(prop.ry || 0), Number(prop.rz || 0)
            );
        }

        if (state.ptfx && state.ptfx.asset && state.ptfx.name) {
            mp.events.call(
                'client:playSyncedPtfx',
                Number(targetRemoteId), String(state.ptfx.asset), String(state.ptfx.name),
                Array.isArray(state.ptfx.placement) ? state.ptfx.placement : [0, 0, 0, 0, 0, 0, 1],
                Boolean(state.ptfx.noProp), Number(state.ptfx.objectId || 0)
            );
        }
    } catch (error) {
        console.error('[EMOTES] Failed replaying active state:', error);
    }
}

mp.events.add('entityStreamIn', (entity: EntityMp) => {
    if (!entity || entity.type !== 'player') return;

    const target = entity as PlayerMp;
    if (!target || !target.remoteId || target.remoteId === mp.players.local.remoteId) return;
    void replayActiveStateFor(target.remoteId);
});

mp.events.add('Client:Emotes:OpenMenu', () => {
    mp.events.call('pausemenu:open');
    mp.events.call('PauseMenu:OpenEmotes');
});

mp.events.add('Client:Emotes:SharedRequest', (payload: string) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        pendingSharedRequest = {
            fromPlayerId: Number(data.fromPlayerId || 0),
            fromName: String(data.fromName || 'Unknown'),
            emoteName: String(data.emoteName || ''),
            displayName: String(data.displayName || 'Shared Emote'),
            expiresAt: Date.now() + Math.max(1000, Number(data.expiresInMs || 15000))
        };

        NUI.call('PauseMenu:SharedRequest', JSON.stringify(pendingSharedRequest));

        if (sharedRequestTimeout) {
            clearTimeout(sharedRequestTimeout);
        }

        sharedRequestTimeout = setTimeout(() => {
            if (pendingSharedRequest && Date.now() >= pendingSharedRequest.expiresAt) {
                clearSharedPrompt();
            }
        }, Math.max(1000, Number(data.expiresInMs || 15000) + 100));
    } catch (error) {
        console.error('[EMOTES] Failed parsing shared request payload:', error);
    }
});

mp.keys.bind(Key.Y, true, () => {
    if (!pendingSharedRequest || Chat.IsOpen) return;
    void respondSharedRequest(true);
});

mp.keys.bind(Key.N, true, () => {
    if (!pendingSharedRequest || Chat.IsOpen) return;
    void respondSharedRequest(false);
});


// --- Exported Helpers ---

export function playSyncedAnimation(
    targetPlayer: PlayerMp, dict: string, name: string,
    speed: number = 8.0, speedMultiplier: number = 8.0, duration: number = -1,
    flag: number = 1, playbackRate: number = 0.0,
    lockX: boolean = false, lockY: boolean = false, lockZ: boolean = false
) {
    if (!mp.players.local) return;
    mp.events.callRemote('server:playSyncedAnimation',
        targetPlayer.remoteId, dict, name, speed, speedMultiplier, duration,
        flag, playbackRate, lockX, lockY, lockZ
    );
}

export function playAnim(
    dict: string, name: string, speed: number = 8.0, speedMultiplier: number = 8.0,
    duration: number = -1, flag: number = 1, playbackRate: number = 0.0,
    lockX: boolean = false, lockY: boolean = false, lockZ: boolean = false
) {
    playSyncedAnimation(mp.players.local, dict, name, speed, speedMultiplier, duration, flag, playbackRate, lockX, lockY, lockZ);
}

export function playAnimOnPlayer(targetPlayer: PlayerMp, dict: string, name: string, ...args: any[]) {
    playSyncedAnimation(targetPlayer, dict, name, ...args as [number, number, number, number, number, boolean, boolean, boolean]);
}

export function stopAnim() {
    if (!mp.players.local) return;
    mp.events.callRemote('server:stopSyncedAnimation', mp.players.local.remoteId);
}

export function stopAnimForPlayer(targetPlayer: PlayerMp) {
    if (!mp.players.local) return;
    mp.events.callRemote('server:stopSyncedAnimation', targetPlayer.remoteId);
}

/**
 * Receives the sync event from the server to play a scenario.
 */
mp.events.add('client:playSyncedScenario', async (targetRemoteId: number, scenarioName: string) => {
    let targetPlayer: PlayerMp | undefined;
    targetPlayer = mp.players.atRemoteId(targetRemoteId);

    if (!targetPlayer || targetPlayer.handle === 0) return;

    if (scenarioName === 'WORLD_HUMAN_BROOMING') {
        const dict = 'amb@world_human_janitor@male@idle_a';
        const anim = 'idle_a';

        const loadedAnim = await requestAnimDict(dict);
        if (!loadedAnim) return;

        targetPlayer = mp.players.atRemoteId(targetRemoteId);
        if (!targetPlayer || targetPlayer.handle === 0) return;

        targetPlayer.taskPlayAnim(dict, anim, 8.0, -8.0, -1, 1, 0, false, false, false);
        return;
    }

    if (scenarioName === 'METAL_DETECTOR') {
        const dict = 'mini@golfai';
        const anim = 'wood_idle_a';

        const loadedAnim = await requestAnimDict(dict);
        if (!loadedAnim) return;

        targetPlayer = mp.players.atRemoteId(targetRemoteId);
        if (!targetPlayer || targetPlayer.handle === 0) return;

        targetPlayer.taskPlayAnim(dict, anim, 8.0, -8.0, -1, 3, 0, false, false, false);
        return;
    }

    if (scenarioName === 'WORLD_HUMAN_PICKAXE') {
        const dict = 'melee@large_wpn@streamed_core';
        const anim = 'ground_attack_on_spot';

        const loadedAnim = await requestAnimDict(dict);
        if (!loadedAnim) return;

        targetPlayer = mp.players.atRemoteId(targetRemoteId);
        if (!targetPlayer || targetPlayer.handle === 0) return;

        targetPlayer.taskPlayAnim(dict, anim, 8.0, -8.0, -1, 1, 0, false, false, false);
        return;
    }

    if (scenarioName === 'WORLD_HUMAN_CARRY_BOX') {
        const dict = 'anim@heists@box_carry@';
        const anim = 'idle';

        const loadedAnim = await requestAnimDict(dict);
        if (!loadedAnim) return;

        targetPlayer = mp.players.atRemoteId(targetRemoteId);
        if (!targetPlayer || targetPlayer.handle === 0) return;

        // Flag breakdown:
        //   1  = Loop
        //   2  = Allow player movement while playing (FIXES can't walk issue)
        //  16  = Allow upper body
        //  32  = Interruptible by player
        // Total: 51
        targetPlayer.taskPlayAnim(dict, anim, 8.0, -8.0, -1, 51, 0, false, false, false);

        // NOTE: Box prop is created server-side as a networked object.
        // It gets attached via client:attachScenarioObject (same pattern as BROOMING).
        // No local prop creation here — that was the crash source.
        return;
    }

    // Play Native Scenario
    targetPlayer.taskStartScenarioInPlace(scenarioName, 0, true);
});

/**
 * Receives instruction to attach a synced scenario object.
 */
mp.events.add('client:attachScenarioObject', async (
    targetRemoteId: number,
    objectRemoteId: number,
    boneIndex: number,
    x: number, y: number, z: number,
    rx: number, ry: number, rz: number
) => {
    let targetPlayer: PlayerMp | undefined;
    targetPlayer = mp.players.atRemoteId(targetRemoteId);
    if (!targetPlayer || targetPlayer.handle === 0) return;

    let object: ObjectMp = mp.objects.atRemoteId(objectRemoteId);
    let retries = 0;

    while ((!object || object.handle === 0) && retries < 50) {
        await mp.game.waitAsync(50);
        object = mp.objects.atRemoteId(objectRemoteId);
        retries++;
    }

    if (!object || object.handle === 0) return;

    targetPlayer = mp.players.atRemoteId(targetRemoteId);
    if (!targetPlayer || targetPlayer.handle === 0) return;

    object.attachTo(
        targetPlayer.handle,
        targetPlayer.getBoneIndex(Math.trunc(Number(boneIndex)) | 0),
        x, y, z, rx, ry, rz,
        false, false, false, true, -1, true
    );
});

export function playSyncedScenario(targetPlayer: PlayerMp, scenarioName: string) {
    if (!mp.players.local) return;
    mp.events.callRemote('server:playSyncedScenario', targetPlayer.remoteId, scenarioName);
}

export async function startCarryBox(): Promise<void> {
    playSyncedScenario(mp.players.local, 'WORLD_HUMAN_CARRY_BOX');
}

export function stopCarryBox(): void {
    stopAnimForPlayer(mp.players.local);
    if (mp.players.local) mp.players.local.freezePosition(false);
}

Chat.RegisterCommand('scenario', (args: string[]) => {
    playSyncedScenario(mp.players.local, args[0]);
}, 6);

Chat.RegisterCommand('stop', () => {
    stopAnim();
}, 6);

Chat.RegisterCommand('anim', (args: string[]) => {
    let dict = args[0];
    let anim = args[1];
    let flag = args[2];
    if (!dict || !anim || !flag) return;
    mp.players.local.taskPlayAnim(dict, anim, 8.0, -8.0, -1, Number(flag), 0, false, false, false);
}, 6);