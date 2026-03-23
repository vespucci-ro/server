import { Chat } from '@/chat';
import { TobaccoPlant, PlantNeedType } from '@/database/models/TobaccoPlants';
import { InventoryManager } from '@/inventory';

const TOBACCO_MODEL_STAGE_1 = 'ecl_tobacco_1';
const TOBACCO_MODEL_STAGE_2 = 'ecl_tobacco_2';

const PLANT_INTERACTION_DISTANCE = 2.0;
const PLANT_UI_DISTANCE = 3.0;
const MIN_PLANT_DISTANCE = 2.0;

const NEED_INTERVAL_MIN_MS = 10 * 60 * 1000;
const NEED_INTERVAL_MAX_MS = 20 * 60 * 1000;
const NEED_DEATH_TIMEOUT_MS = 20 * 60 * 1000;

const GROWTH_TICK_MS = 30 * 1000;
const GROWTH_PER_TICK = 0.9;
const NEED_BLOCK_MULTIPLIER = 0.2;

const ACTION_DURATION_MS = 5000;
const PLANTING_ACTION_DURATION_MS = 10000;

type PlantRuntime = {
    id: string;
    ownerRgscId: number | null;
    position: { x: number; y: number; z: number };
    dimension: number;
    progress: number;
    stage: number;
    isDead: boolean;
    readyToHarvest: boolean;
    activeNeedType: PlantNeedType | null;
    needDeadlineAt: Date | null;
    nextNeedAt: Date;
    lastWateredAt: Date | null;
    lastFertilizedAt: Date | null;
    plantedAt: Date;
    metadata: any;
    object: ObjectMp | null;
    dirty: boolean;
    lockByPlayerId: number | null;
};

type PendingTreatment = {
    plantId: string;
    type: PlantNeedType;
    itemName: 'watering_can_full' | 'farm_fertilizer';
};

type PendingPlanting = {
    itemId: string;
    startPosition: { x: number; y: number; z: number };
    dimension: number;
};

const ActivePlants = new Map<string, PlantRuntime>();
const PendingTreatments = new Map<number, PendingTreatment>();
const PendingPlantings = new Map<number, PendingPlanting>();
const ActionObjects = new Map<number, ObjectMp>();

const TOBACCO_ZONES: Array<{ points: Array<{ x: number; y: number }>; minZ: number; maxZ: number }> = [
    {
        points: [
            { x: 1829.84, y: 4809.39 }, { x: 1891.60, y: 4869.24 }, { x: 1900.99, y: 4889.02 },
            { x: 1928.03, y: 4917.29 }, { x: 1931.48, y: 4920.99 }, { x: 1933.39, y: 4920.81 },
            { x: 1937.14, y: 4917.65 }, { x: 1960.37, y: 4893.76 }, { x: 1982.46, y: 4870.56 },
            { x: 1984.79, y: 4866.73 }, { x: 1947.22, y: 4828.31 }, { x: 1910.44, y: 4791.95 },
            { x: 1885.86, y: 4775.02 }, { x: 1876.62, y: 4768.71 }, { x: 1874.56, y: 4767.01 }
        ],
        minZ: 40.96,
        maxZ: 62.96,
    },
    {
        points: [
            { x: 2076.09, y: 5184.32 }, { x: 2084.48, y: 5199.05 }, { x: 2092.25, y: 5203.54 },
            { x: 2108.92, y: 5210.50 }, { x: 2130.49, y: 5213.61 }, { x: 2152.51, y: 5215.56 },
            { x: 2170.04, y: 5211.05 }, { x: 2192.81, y: 5204.65 }, { x: 2221.32, y: 5193.87 },
            { x: 2229.23, y: 5189.43 }, { x: 2256.29, y: 5176.83 }, { x: 2275.90, y: 5171.86 },
            { x: 2289.62, y: 5170.48 }, { x: 2298.47, y: 5171.95 }, { x: 2304.57, y: 5169.95 },
            { x: 2309.71, y: 5163.23 }, { x: 2320.25, y: 5149.80 }, { x: 2330.48, y: 5142.16 },
            { x: 2346.67, y: 5125.48 }, { x: 2356.32, y: 5115.63 }, { x: 2345.99, y: 5104.74 },
            { x: 2324.71, y: 5087.41 }, { x: 2291.95, y: 5054.90 }, { x: 2266.96, y: 5033.04 },
            { x: 2257.36, y: 5025.37 }, { x: 2245.43, y: 5038.30 }, { x: 2225.01, y: 5021.19 }
        ],
        minZ: 11.59,
        maxZ: 216.59,
    }
];

function randomNeedIntervalMs(): number {
    return Math.floor(Math.random() * (NEED_INTERVAL_MAX_MS - NEED_INTERVAL_MIN_MS + 1)) + NEED_INTERVAL_MIN_MS;
}

function pointInPolygon(x: number, y: number, points: Array<{ x: number; y: number }>): boolean {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const xi = points[i].x;
        const yi = points[i].y;
        const xj = points[j].x;
        const yj = points[j].y;

        const intersect = ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-7) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

function isInsideTobaccoZone(position: Vector3): boolean {
    return TOBACCO_ZONES.some((zone) => {
        if (position.z < zone.minZ || position.z > zone.maxZ) return false;
        return pointInPolygon(position.x, position.y, zone.points);
    });
}

function playerDistanceToPlant(player: PlayerMp, plant: PlantRuntime): number {
    return player.dist(new mp.Vector3(plant.position.x, plant.position.y, plant.position.z));
}

function serializePlant(plant: PlantRuntime) {
    const requires: Record<string, number> = {};
    if (plant.activeNeedType === 'water') requires.watering_can_full = 1;
    if (plant.activeNeedType === 'fertilizer') requires.farm_fertilizer = 1;

    return {
        id: plant.id,
        label: 'Tutun',
        name: 'tobacco',
        description: plant.isDead
            ? 'Planta a murit. O poti distruge.'
            : plant.readyToHarvest
                ? 'Planta este gata de recoltat.'
                : 'O planta de tutun in crestere.',
        progress: Math.max(0, Math.min(100, Math.round(plant.progress))),
        requires,
        done: !!plant.readyToHarvest && !plant.isDead,
        dead: !!plant.isDead,
        canDestroy: !!plant.isDead,
        action: plant.isDead ? 'destroy' : 'harvest',
        position: plant.position,
        dimension: plant.dimension,
        uiDistance: PLANT_UI_DISTANCE,
        interactionDistance: PLANT_INTERACTION_DISTANCE,
    };
}

function markPlantDirty(plant: PlantRuntime): void {
    plant.dirty = true;
}

function getPlantModelName(plant: PlantRuntime): string {
    if (plant.readyToHarvest || plant.stage >= 2 || plant.isDead) return TOBACCO_MODEL_STAGE_2;
    return TOBACCO_MODEL_STAGE_1;
}

function destroyPlantObject(plant: PlantRuntime): void {
    if (plant.object && mp.objects.exists(plant.object)) {
        plant.object.destroy();
    }
    plant.object = null;
}

function spawnPlantObject(plant: PlantRuntime): void {
    destroyPlantObject(plant);

    const object = mp.objects.new(mp.joaat(getPlantModelName(plant)), new mp.Vector3(
        plant.position.x,
        plant.position.y,
        plant.position.z
    ), {
        dimension: plant.dimension,
        alpha: 255,
    });

    plant.object = object;

    setTimeout(() => {
        if (!plant.object || !mp.objects.exists(plant.object)) return;
        const obj = plant.object;
        const pushDownForFinalStage = plant.readyToHarvest || plant.stage >= 2 || plant.isDead;
        mp.players.callInRange(
            new mp.Vector3(plant.position.x, plant.position.y, plant.position.z),
            200,
            'plants:client:finalizeObjectPlacement',
            [obj.id, pushDownForFinalStage]
        );
    }, 300);
}

function syncPlantAdd(plant: PlantRuntime): void {
    const payload = JSON.stringify(serializePlant(plant));
    mp.players.call('plants:add', [payload]);
}

function syncPlantUpdate(plant: PlantRuntime): void {
    const payload = JSON.stringify(serializePlant(plant));
    mp.players.call('plants:update', [payload]);
}

function syncPlantRemove(plantId: string): void {
    mp.players.call('plants:remove', [plantId]);
}

async function persistPlant(plant: PlantRuntime): Promise<void> {
    await TobaccoPlant.update({
        ownerRgscId: plant.ownerRgscId,
        position: plant.position,
        dimension: plant.dimension,
        progress: plant.progress,
        stage: plant.stage,
        isDead: plant.isDead,
        readyToHarvest: plant.readyToHarvest,
        activeNeedType: plant.activeNeedType,
        needDeadlineAt: plant.needDeadlineAt,
        nextNeedAt: plant.nextNeedAt,
        lastWateredAt: plant.lastWateredAt,
        lastFertilizedAt: plant.lastFertilizedAt,
        plantedAt: plant.plantedAt,
        metadata: plant.metadata || {},
    }, {
        where: { id: plant.id },
    });

    plant.dirty = false;
}

async function saveDirtyPlants(): Promise<void> {
    for (const plant of ActivePlants.values()) {
        if (!plant.dirty) continue;
        await persistPlant(plant);
    }
}

function clearPendingTreatmentForPlayer(playerId: number): void {
    PendingTreatments.delete(playerId);

    const actionObj = ActionObjects.get(playerId);
    if (actionObj && mp.objects.exists(actionObj)) {
        actionObj.destroy();
    }
    ActionObjects.delete(playerId);
}

function startSyncedTreatmentAnimation(player: PlayerMp, type: PlantNeedType): void {
    const modelName = type === 'water' ? 'prop_wateringcan' : 'prop_cs_sack_01';

    mp.events.call(
        'server:playSyncedAnimation',
        player,
        player.id,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        ACTION_DURATION_MS,
        49,
        0,
        false,
        false,
        false
    );

    let obj: ObjectMp | null = null;
    try {
        obj = mp.objects.new(mp.joaat(modelName), player.position, {
            dimension: player.dimension,
            alpha: 255,
        });
    } catch {
        obj = null;
    }

    if (!obj) return;

    ActionObjects.set(player.id, obj);

    setTimeout(() => {
        if (!mp.players.exists(player)) return;
        const currentObj = ActionObjects.get(player.id);
        if (!currentObj || currentObj.id !== obj.id || !mp.objects.exists(currentObj)) return;

        mp.players.callInRange(player.position, 120, 'client:attachScenarioObject', [
            player.id,
            currentObj.id,
            57005,
            0.12, 0.02, -0.02,
            280.0, 10.0, 360.0,
        ]);
    }, 200);

    setTimeout(() => {
        if (mp.players.exists(player)) {
            mp.events.call('server:stopSyncedAnimation', player, player.id);
        }
        const currentObj = ActionObjects.get(player.id);
        if (currentObj && mp.objects.exists(currentObj)) {
            currentObj.destroy();
        }
        ActionObjects.delete(player.id);
    }, ACTION_DURATION_MS + 200);
}

function findNearestPlantForPlayer(player: PlayerMp, maxDistance: number): PlantRuntime | null {
    let nearest: PlantRuntime | null = null;
    let minDist = maxDistance;

    for (const plant of ActivePlants.values()) {
        if (plant.dimension !== player.dimension) continue;
        const dist = playerDistanceToPlant(player, plant);
        if (dist <= minDist) {
            minDist = dist;
            nearest = plant;
        }
    }

    return nearest;
}

function hasPlantNearby(position: Vector3, dimension: number, minDistance: number): boolean {
    for (const plant of ActivePlants.values()) {
        if (plant.dimension !== dimension) continue;
        const dx = plant.position.x - position.x;
        const dy = plant.position.y - position.y;
        const dz = plant.position.z - position.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < minDistance) return true;
    }
    return false;
}

function getPlantingValidationError(position: Vector3, dimension: number): string | null {
    if (!isInsideTobaccoZone(position)) {
        return 'Nu poti planta aici. Mergi intr-o zona de tutun.';
    }

    if (hasPlantNearby(position, dimension, MIN_PLANT_DISTANCE)) {
        return 'Prea aproape de alta planta (minim 2m).';
    }

    return null;
}

function handleNeedAndGrowthTick(plant: PlantRuntime, now: number): void {
    if (plant.isDead || plant.readyToHarvest) return;

    if (plant.activeNeedType && plant.needDeadlineAt && now >= plant.needDeadlineAt.getTime()) {
        plant.isDead = true;
        plant.readyToHarvest = false;
        plant.stage = 2;
        markPlantDirty(plant);
        spawnPlantObject(plant);
        syncPlantUpdate(plant);
        return;
    }

    if (!plant.activeNeedType && now >= plant.nextNeedAt.getTime()) {
        plant.activeNeedType = Math.random() > 0.5 ? 'water' : 'fertilizer';
        plant.needDeadlineAt = new Date(now + NEED_DEATH_TIMEOUT_MS);
        markPlantDirty(plant);
        syncPlantUpdate(plant);
    }

    const growthMultiplier = plant.activeNeedType ? NEED_BLOCK_MULTIPLIER : 1.0;
    plant.progress = Math.min(100, plant.progress + (GROWTH_PER_TICK * growthMultiplier));

    if (plant.progress >= 100) {
        plant.progress = 100;
        plant.readyToHarvest = true;
        plant.stage = 2;
        plant.activeNeedType = null;
        plant.needDeadlineAt = null;
        plant.nextNeedAt = new Date(now + randomNeedIntervalMs());
        spawnPlantObject(plant);
    }

    markPlantDirty(plant);
    syncPlantUpdate(plant);
}

async function tickGrowthLoop(): Promise<void> {
    const now = Date.now();
    for (const plant of ActivePlants.values()) {
        handleNeedAndGrowthTick(plant, now);
    }
}

async function removePlant(plant: PlantRuntime): Promise<void> {
    destroyPlantObject(plant);
    ActivePlants.delete(plant.id);
    syncPlantRemove(plant.id);
    await TobaccoPlant.destroy({ where: { id: plant.id } });
}

function makePlantId(): string {
    return `tobacco_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
}

async function createPlantAtPosition(player: PlayerMp, position: Vector3, dimension: number): Promise<boolean> {
    const validationError = getPlantingValidationError(position, dimension);
    if (validationError) {
        Chat.SendMessageToPlayer(player, validationError, 'error');
        return false;
    }

    const plantId = makePlantId();
    const now = new Date();
    const nextNeedAt = new Date(Date.now() + randomNeedIntervalMs());

    const plant: PlantRuntime = {
        id: plantId,
        ownerRgscId: Number(player.rgscId) || null,
        position: { x: position.x, y: position.y, z: position.z },
        dimension,
        progress: 0,
        stage: 1,
        isDead: false,
        readyToHarvest: false,
        activeNeedType: null,
        needDeadlineAt: null,
        nextNeedAt,
        lastWateredAt: null,
        lastFertilizedAt: null,
        plantedAt: now,
        metadata: {},
        object: null,
        dirty: false,
        lockByPlayerId: null,
    };

    await TobaccoPlant.create({
        id: plant.id,
        ownerRgscId: plant.ownerRgscId,
        position: plant.position,
        dimension: plant.dimension,
        progress: plant.progress,
        stage: plant.stage,
        isDead: plant.isDead,
        readyToHarvest: plant.readyToHarvest,
        activeNeedType: plant.activeNeedType,
        needDeadlineAt: plant.needDeadlineAt,
        nextNeedAt: plant.nextNeedAt,
        lastWateredAt: plant.lastWateredAt,
        lastFertilizedAt: plant.lastFertilizedAt,
        plantedAt: plant.plantedAt,
        metadata: plant.metadata,
    });

    ActivePlants.set(plant.id, plant);
    spawnPlantObject(plant);
    syncPlantAdd(plant);

    Chat.SendMessageToPlayer(player, 'Ai plantat cu succes semintele de tutun.', 'success');
    return true;
}

export async function useTobaccoSeeds(player: PlayerMp, item: any): Promise<void> {
    if (PendingPlantings.has(player.id)) {
        Chat.SendMessageToPlayer(player, 'Plantezi deja seminte.', 'error');
        return;
    }

    const validationError = getPlantingValidationError(player.position, player.dimension);
    if (validationError) {
        Chat.SendMessageToPlayer(player, validationError, 'error');
        return;
    }

    PendingPlantings.set(player.id, {
        itemId: String(item.id),
        startPosition: { x: player.position.x, y: player.position.y, z: player.position.z },
        dimension: player.dimension,
    });

    mp.events.call(
        'server:playSyncedAnimation',
        player,
        player.id,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        PLANTING_ACTION_DURATION_MS,
        49,
        0,
        false,
        false,
        false
    );

    player.call('plants:client:startPlanting', [PLANTING_ACTION_DURATION_MS]);
}

export async function usePlantTreatmentItem(
    player: PlayerMp,
    type: PlantNeedType,
    itemName: 'watering_can_full' | 'farm_fertilizer'
): Promise<void> {
    const plant = findNearestPlantForPlayer(player, PLANT_INTERACTION_DISTANCE);
    if (!plant) {
        Chat.SendMessageToPlayer(player, 'Nu este nicio planta in apropiere.', 'error');
        return;
    }

    if (plant.isDead) {
        Chat.SendMessageToPlayer(player, 'Planta este moarta.', 'error');
        return;
    }

    if (plant.lockByPlayerId && plant.lockByPlayerId !== player.id) {
        Chat.SendMessageToPlayer(player, 'Aceasta planta este deja actionata de altcineva.', 'error');
        return;
    }

    plant.lockByPlayerId = player.id;
    PendingTreatments.set(player.id, {
        plantId: plant.id,
        type,
        itemName,
    });

    startSyncedTreatmentAnimation(player, type);
    player.call('plants:client:startTreatment', [plant.id, type, ACTION_DURATION_MS]);
}

async function completeTreatment(player: PlayerMp, plantId: string, type: PlantNeedType): Promise<void> {
    const pending = PendingTreatments.get(player.id);
    if (!pending || pending.plantId !== plantId || pending.type !== type) {
        Chat.SendMessageToPlayer(player, 'Actiune invalida.', 'error');
        return;
    }

    const plant = ActivePlants.get(plantId);
    if (!plant) {
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    if (plant.lockByPlayerId && plant.lockByPlayerId !== player.id) {
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    if (playerDistanceToPlant(player, plant) > PLANT_INTERACTION_DISTANCE) {
        Chat.SendMessageToPlayer(player, 'Te-ai indepartat de planta.', 'error');
        plant.lockByPlayerId = null;
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    const removed = await InventoryManager.removeItem(player, pending.itemName, 1);
    if (!removed) {
        Chat.SendMessageToPlayer(player, 'Nu ai itemul necesar.', 'error');
        plant.lockByPlayerId = null;
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    const now = Date.now();

    if (type === 'water') {
        plant.lastWateredAt = new Date(now);
    } else {
        plant.lastFertilizedAt = new Date(now);
    }

    if (plant.activeNeedType === type) {
        plant.activeNeedType = null;
        plant.needDeadlineAt = null;
        plant.nextNeedAt = new Date(now + randomNeedIntervalMs());
        plant.progress = Math.min(100, plant.progress + 7);
        Chat.SendMessageToPlayer(player, type === 'water' ? 'Ai udat planta.' : 'Ai fertilizat planta.', 'success');
    } else {
        plant.progress = Math.min(100, plant.progress + 2);
        Chat.SendMessageToPlayer(player, 'Planta nu avea aceasta nevoie acum, dar ai ajutat-o putin.', 'info');
    }

    if (plant.progress >= 100 && !plant.isDead) {
        plant.progress = 100;
        plant.readyToHarvest = true;
        plant.stage = 2;
        spawnPlantObject(plant);
    }

    markPlantDirty(plant);
    syncPlantUpdate(plant);

    plant.lockByPlayerId = null;
    clearPendingTreatmentForPlayer(player.id);
}

function cancelTreatment(player: PlayerMp): void {
    const pending = PendingTreatments.get(player.id);
    if (pending) {
        const plant = ActivePlants.get(pending.plantId);
        if (plant && plant.lockByPlayerId === player.id) {
            plant.lockByPlayerId = null;
        }
    }

    clearPendingTreatmentForPlayer(player.id);
}

async function completePlanting(player: PlayerMp): Promise<void> {
    const pending = PendingPlantings.get(player.id);
    if (!pending) return;

    PendingPlantings.delete(player.id);
    mp.events.call('server:stopSyncedAnimation', player, player.id);

    if (player.dimension !== pending.dimension) {
        Chat.SendMessageToPlayer(player, 'Ai schimbat dimensiunea. Plantarea a fost anulata.', 'error');
        return;
    }

    const distToStart = player.dist(new mp.Vector3(
        pending.startPosition.x,
        pending.startPosition.y,
        pending.startPosition.z
    ));

    if (distToStart > 2.5) {
        Chat.SendMessageToPlayer(player, 'Te-ai indepartat prea mult. Plantarea a fost anulata.', 'error');
        return;
    }

    const removed = await InventoryManager.removeItem(player, pending.itemId, 1);
    if (!removed) {
        Chat.SendMessageToPlayer(player, 'Nu mai ai semintele necesare.', 'error');
        return;
    }

    await createPlantAtPosition(
        player,
        new mp.Vector3(pending.startPosition.x, pending.startPosition.y, pending.startPosition.z),
        pending.dimension
    );
}

function cancelPlanting(player: PlayerMp): void {
    if (!PendingPlantings.has(player.id)) return;

    PendingPlantings.delete(player.id);
    mp.events.call('server:stopSyncedAnimation', player, player.id);
}

async function handleUiAction(player: PlayerMp, plantId: string, action: string): Promise<void> {
    const plant = ActivePlants.get(plantId);
    if (!plant) return;

    if (player.dimension !== plant.dimension || playerDistanceToPlant(player, plant) > PLANT_INTERACTION_DISTANCE) {
        Chat.SendMessageToPlayer(player, 'Esti prea departe de planta.', 'error');
        return;
    }

    if (action === 'harvest') {
        if (plant.isDead) {
            Chat.SendMessageToPlayer(player, 'Planta este moarta.', 'error');
            return;
        }

        if (!plant.readyToHarvest) {
            Chat.SendMessageToPlayer(player, 'Planta nu este gata inca.', 'error');
            return;
        }

        const amount = Math.floor(Math.random() * 4) + 3;
        const added = await InventoryManager.addItem(player, 'tobacco', amount, {});
        if (!added) {
            Chat.SendMessageToPlayer(player, 'Nu ai loc in inventar.', 'error');
            return;
        }

        await removePlant(plant);
        Chat.SendMessageToPlayer(player, `Ai recoltat ${amount}x tobacco.`, 'success');
        return;
    }

    if (action === 'destroy') {
        if (!plant.isDead) {
            Chat.SendMessageToPlayer(player, 'Planta nu este moarta.', 'error');
            return;
        }

        await removePlant(plant);
        Chat.SendMessageToPlayer(player, 'Ai distrus planta moarta.', 'success');
    }
}

function serializeAllPlants(): string {
    return JSON.stringify(Array.from(ActivePlants.values()).map((plant) => serializePlant(plant)));
}

async function loadPlantsFromDatabase(): Promise<void> {
    const rows = await TobaccoPlant.findAll();

    for (const row of rows) {
        const data = row.get({ plain: true }) as any;

        const plant: PlantRuntime = {
            id: String(data.id),
            ownerRgscId: Number.isFinite(Number(data.ownerRgscId)) ? Number(data.ownerRgscId) : null,
            position: {
                x: Number(data.position?.x || 0),
                y: Number(data.position?.y || 0),
                z: Number(data.position?.z || 0),
            },
            dimension: Number(data.dimension || 0),
            progress: Number(data.progress || 0),
            stage: Number(data.stage || 1),
            isDead: Boolean(data.isDead),
            readyToHarvest: Boolean(data.readyToHarvest),
            activeNeedType: (data.activeNeedType || null) as PlantNeedType | null,
            needDeadlineAt: data.needDeadlineAt ? new Date(data.needDeadlineAt) : null,
            nextNeedAt: data.nextNeedAt ? new Date(data.nextNeedAt) : new Date(Date.now() + randomNeedIntervalMs()),
            lastWateredAt: data.lastWateredAt ? new Date(data.lastWateredAt) : null,
            lastFertilizedAt: data.lastFertilizedAt ? new Date(data.lastFertilizedAt) : null,
            plantedAt: data.plantedAt ? new Date(data.plantedAt) : new Date(),
            metadata: data.metadata || {},
            object: null,
            dirty: false,
            lockByPlayerId: null,
        };

        ActivePlants.set(plant.id, plant);
        spawnPlantObject(plant);
    }

    console.log(`[TOBACCO] Loaded ${ActivePlants.size} persistent plants.`);
}

let initialized = false;
export async function initializeTobaccoPlants(): Promise<void> {
    if (initialized) return;
    initialized = true;

    await loadPlantsFromDatabase();

    setInterval(() => {
        void tickGrowthLoop();
    }, GROWTH_TICK_MS);

    setInterval(() => {
        void saveDirtyPlants();
    }, 60 * 1000);

    console.log('[TOBACCO] System initialized.');
}

mp.events.add('plants:requestSync', (player: PlayerMp) => {
    player.call('plants:syncAll', [serializeAllPlants()]);

    // Re-apply object placement for reconnecting players so streamed plants are grounded client-side.
    setTimeout(() => {
        if (!mp.players.exists(player)) return;

        for (const plant of ActivePlants.values()) {
            if (!plant.object || !mp.objects.exists(plant.object)) continue;
            if (plant.dimension !== player.dimension) continue;

            const pushDownForFinalStage = plant.readyToHarvest || plant.stage >= 2 || plant.isDead;
            player.call('plants:client:finalizeObjectPlacement', [plant.object.id, pushDownForFinalStage]);
        }
    }, 500);
});

mp.events.add('plants:completeTreatment', (player: PlayerMp, plantId: string, type: PlantNeedType) => {
    void completeTreatment(player, String(plantId), type);
});

mp.events.add('plants:cancelTreatment', (player: PlayerMp) => {
    cancelTreatment(player);
});

mp.events.add('plants:completePlanting', (player: PlayerMp) => {
    void completePlanting(player);
});

mp.events.add('plants:cancelPlanting', (player: PlayerMp) => {
    cancelPlanting(player);
});

mp.events.add('plants:uiAction', (player: PlayerMp, plantId: string, action: string) => {
    void handleUiAction(player, String(plantId), String(action || ''));
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    cancelTreatment(player);
    cancelPlanting(player);
});
