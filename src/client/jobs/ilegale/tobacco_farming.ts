import { ProgressBar } from '@/miscs/progressbar';
import { playSyncedAnimation, stopAnim } from '@/miscs/animation';
import { NUI } from '@/nui/browser';

interface PlantUiState {
    id: string;
    label: string;
    name: string;
    description: string;
    progress: number;
    requires: Record<string, number>;
    done: boolean;
    dead: boolean;
    canDestroy: boolean;
    action: 'harvest' | 'destroy';
    position: { x: number; y: number; z: number };
    dimension: number;
    uiDistance?: number;
    interactionDistance?: number;
}

const plantsById = new Map<string, PlantUiState>();
let lastPlantsPayloadJson: string | null = null;
let actionInProgress = false;
const DEFAULT_UI_DISTANCE = 3.0;
const UI_WORLD_Z_OFFSET = 0.2;

function parsePlantPayload(raw: any): PlantUiState | null {
    try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!parsed || !parsed.id || !parsed.position) return null;
        return parsed as PlantUiState;
    } catch {
        return null;
    }
}

function sendProjectedPlantsToNui(payload: any[]): void {
    const payloadJson = JSON.stringify(payload);
    if (payloadJson === lastPlantsPayloadJson) return;

    lastPlantsPayloadJson = payloadJson;
    NUI.call('Hud:PlantsUpdate', payloadJson);
}

function collectProjectedPlants(): any[] {
    const player = mp.players.local;
    if (!player) return [];

    const projected: any[] = [];

    for (const plant of plantsById.values()) {
        if (Number(plant.dimension || 0) !== Number(player.dimension || 0)) continue;

        const uiDistance = Number(plant.uiDistance || DEFAULT_UI_DISTANCE);
        const dist = Math.hypot(
            player.position.x - plant.position.x,
            player.position.y - plant.position.y,
            player.position.z - plant.position.z
        );

        if (dist > uiDistance) continue;

        const worldPos = new mp.Vector3(plant.position.x, plant.position.y, plant.position.z + UI_WORLD_Z_OFFSET);
        const screenPos = mp.game.graphics.world3dToScreen2d(worldPos) as { x: number; y: number } | undefined;

        if (!screenPos || !Number.isFinite(screenPos.x) || !Number.isFinite(screenPos.y)) continue;
        if (screenPos.x <= 0 || screenPos.x >= 1 || screenPos.y <= 0 || screenPos.y >= 1) continue;

        projected.push({
            ...plant,
            screenX: screenPos.x,
            screenY: screenPos.y,
            distance: dist,
            canInteract: dist <= Number(plant.interactionDistance || 2.0),
        });
    }

    return projected;
}

function startTreatment(plantId: string, type: 'water' | 'fertilizer', durationMs: number): void {
    if (actionInProgress) return;
    actionInProgress = true;

    const label = type === 'water' ? 'Uzi planta' : 'Fertilizezi planta';

    playSyncedAnimation(
        mp.players.local,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        durationMs,
        49,
        0,
        false,
        false,
        false
    );

    ProgressBar.start(label, durationMs, (success: boolean) => {
        stopAnim();
        if (success) {
            mp.events.callRemote('plants:completeTreatment', plantId, type);
        } else {
            mp.events.callRemote('plants:cancelTreatment');
        }
        actionInProgress = false;
    }, true);
}

function startPlanting(durationMs: number): void {
    if (actionInProgress) return;
    actionInProgress = true;

    playSyncedAnimation(
        mp.players.local,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        durationMs,
        49,
        0,
        false,
        false,
        false
    );

    ProgressBar.start('Plantezi seminte de tutun', durationMs, (success: boolean) => {
        stopAnim();
        if (success) {
            mp.events.callRemote('plants:completePlanting');
        } else {
            mp.events.callRemote('plants:cancelPlanting');
        }
        actionInProgress = false;
    }, true);
}

async function forceObjectGroundPlacement(object: ObjectMp): Promise<void> {
    for (let i = 0; i < 8; i++) {
        try {
            if (object.handle !== 0) {
                mp.game.object.placeOnGroundProperly(object.handle);
            }

            if (typeof (object as any).setOnGroundProperly === 'function') {
                (object as any).setOnGroundProperly();
            }
        } catch {
            // keep trying on next frame
        }

        await mp.game.waitAsync(25);
    }
}

async function finalizeObjectPlacement(objectRemoteId: number, pushDownForFinalStage = false): Promise<void> {
    let object = mp.objects.atRemoteId(Number(objectRemoteId));
    let retries = 0;

    while ((!object || object.handle === 0) && retries < 50) {
        await mp.game.waitAsync(50);
        object = mp.objects.atRemoteId(Number(objectRemoteId));
        retries++;
    }

    if (!object || object.handle === 0) return;

    try {
        await forceObjectGroundPlacement(object);

        if (pushDownForFinalStage) {
            const pos = object.position;
            object.setCoordsNoOffset(pos.x, pos.y, pos.z - 1.0, false, false, false);
            await forceObjectGroundPlacement(object);
        }
    } catch (error) {
        mp.console.logWarning(`[TOBACCO] finalizeObjectPlacement failed: ${String(error)}`);
    }
}

mp.events.add('Core:PlayerReady', () => {
    mp.events.callRemote('plants:requestSync');
});

mp.events.add('plants:syncAll', (payload: string) => {
    try {
        const list = typeof payload === 'string' ? JSON.parse(payload) : payload;
        plantsById.clear();

        if (Array.isArray(list)) {
            for (const rawPlant of list) {
                const plant = parsePlantPayload(rawPlant);
                if (!plant) continue;
                plantsById.set(String(plant.id), plant);
            }
        }
    } catch {
        // ignore malformed sync payload
    }
});

mp.events.add('plants:add', (payload: string) => {
    const plant = parsePlantPayload(payload);
    if (!plant) return;
    plantsById.set(String(plant.id), plant);
});

mp.events.add('plants:update', (payload: string) => {
    const plant = parsePlantPayload(payload);
    if (!plant) return;
    plantsById.set(String(plant.id), plant);
});

mp.events.add('plants:remove', (plantId: string) => {
    plantsById.delete(String(plantId));
});

mp.events.add('plants:client:startTreatment', (plantId: string, type: 'water' | 'fertilizer', durationMs: number) => {
    startTreatment(String(plantId), type, Number(durationMs || 5000));
});

mp.events.add('plants:client:startPlanting', (durationMs: number) => {
    startPlanting(Number(durationMs || 10000));
});

mp.events.add('plants:client:finalizeObjectPlacement', (objectRemoteId: number, pushDownForFinalStage?: boolean) => {
    void finalizeObjectPlacement(Number(objectRemoteId), Boolean(pushDownForFinalStage));
});

mp.events.add('Plants:UiAction', (plantId: string, action: 'harvest' | 'destroy') => {
    mp.events.callRemote('plants:uiAction', String(plantId), String(action || ''));
});

mp.events.add('render', () => {
    sendProjectedPlantsToNui(collectProjectedPlants());
});
