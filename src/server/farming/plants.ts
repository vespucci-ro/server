import { Chat } from '@/chat';
import { Plant } from '@/database/models/Plants';
import { InventoryManager } from '@/inventory';
import { getItemDefinition } from '@/inventory/items';
import { PlantDefinitions, PlantDefinitionsById, PlantDefinitionsBySeedItem } from '@shared/plants/definitions';
import { PlantFieldZonesById } from '@shared/plants/fields';
import { PlantDefinition, PlantNeedType } from '@shared/plants/types';

const GROWTH_TICK_MS = 30 * 1000;

type PlantRuntime = {
    id: string;
    plantType: string;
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
    seedItemName: string;
    startPosition: { x: number; y: number; z: number };
    dimension: number;
};

const ActivePlants = new Map<string, PlantRuntime>();
const PendingTreatments = new Map<number, PendingTreatment>();
const PendingPlantings = new Map<number, PendingPlanting>();
const ActionObjects = new Map<number, ObjectMp>();

function randomNeedIntervalMs(definition: PlantDefinition): number {
    return Math.floor(Math.random() * (definition.needIntervalMaxMs - definition.needIntervalMinMs + 1)) + definition.needIntervalMinMs;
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

function isInsideAllowedField(position: Vector3, definition: PlantDefinition): boolean {
    for (const fieldId of definition.allowedFieldIds) {
        const field = PlantFieldZonesById[fieldId];
        if (!field) continue;
        if (position.z < field.minZ || position.z > field.maxZ) continue;
        if (pointInPolygon(position.x, position.y, field.points)) return true;
    }

    return false;
}

function playerDistanceToPlant(player: PlayerMp, plant: PlantRuntime): number {
    return player.dist(new mp.Vector3(plant.position.x, plant.position.y, plant.position.z));
}

function resolvePlantDefinition(plant: PlantRuntime): PlantDefinition | null {
    return PlantDefinitionsById[plant.plantType] || null;
}

function serializePlant(plant: PlantRuntime) {
    const definition = resolvePlantDefinition(plant);
    if (!definition) return null;

    const requires: Record<string, number> = {};
    if (plant.activeNeedType === 'water') requires.watering_can_full = 1;
    if (plant.activeNeedType === 'fertilizer') requires.farm_fertilizer = 1;

    return {
        id: plant.id,
        plantType: plant.plantType,
        label: definition.label,
        name: definition.name,
        description: plant.isDead
            ? 'Planta a murit. O poti distruge.'
            : plant.readyToHarvest
                ? 'Planta este gata de recoltat.'
                : definition.description,
        progress: Math.max(0, Math.min(100, Math.round(plant.progress))),
        requires,
        done: !!plant.readyToHarvest && !plant.isDead,
        dead: !!plant.isDead,
        canDestroy: !!plant.isDead,
        action: plant.isDead ? 'destroy' : 'harvest',
        position: plant.position,
        dimension: plant.dimension,
        uiDistance: definition.uiDistance,
        interactionDistance: definition.interactionDistance,
    };
}

function markPlantDirty(plant: PlantRuntime): void {
    plant.dirty = true;
}

function getPlantModelName(plant: PlantRuntime): string | null {
    const definition = resolvePlantDefinition(plant);
    if (!definition) return null;
    if (plant.readyToHarvest || plant.stage >= 2 || plant.isDead) return definition.models.stage2;
    return definition.models.stage1;
}

function getFinalStageZOffset(plant: PlantRuntime): number {
    const isFinalStage = plant.readyToHarvest || plant.stage >= 2 || plant.isDead;
    if (!isFinalStage) return 0;

    // Only tobacco should be lowered to hide the visible pot at final stage.
    if (plant.plantType === 'tobacco') return 1.15;
    return 0;
}

function destroyPlantObject(plant: PlantRuntime): void {
    if (plant.object && mp.objects.exists(plant.object)) {
        plant.object.destroy();
    }
    plant.object = null;
}

function spawnPlantObject(plant: PlantRuntime): void {
    destroyPlantObject(plant);

    const modelName = getPlantModelName(plant);
    if (!modelName) return;

    const object = mp.objects.new(mp.joaat(modelName), new mp.Vector3(
        plant.position.x,
        plant.position.y,
        plant.position.z
    ), {
        dimension: plant.dimension,
        alpha: 255,
    });

    const finalStageZOffset = getFinalStageZOffset(plant);
    object.setVariable('isPlant', true);
    object.setVariable('plantZOffset', finalStageZOffset);

    plant.object = object;

    // Immediate instruct for nearby players (planter, etc.)
    setTimeout(() => {
        if (!plant.object || !mp.objects.exists(plant.object)) return;
        mp.players.callInRange(
            new mp.Vector3(plant.position.x, plant.position.y, plant.position.z),
            200,
            'plants:client:finalizeObjectPlacement',
            [object.id, finalStageZOffset]
        );
    }, 400); // 400ms to ensure object is synced
}

function syncPlantAdd(plant: PlantRuntime): void {
    const serialized = serializePlant(plant);
    if (!serialized) return;
    mp.players.call('plants:add', [JSON.stringify(serialized)]);
}

function syncPlantUpdate(plant: PlantRuntime): void {
    const serialized = serializePlant(plant);
    if (!serialized) return;
    mp.players.call('plants:update', [JSON.stringify(serialized)]);
}

function syncPlantRemove(plantId: string): void {
    mp.players.call('plants:remove', [plantId]);
}

async function persistPlant(plant: PlantRuntime): Promise<void> {
    await Plant.update({
        plantType: plant.plantType,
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

function startSyncedTreatmentAnimation(player: PlayerMp): void {
    const actionDurationMs = 5000;

    mp.events.call(
        'server:playSyncedAnimation',
        player,
        player.id,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        actionDurationMs,
        49,
        0,
        false,
        false,
        false
    );

    const pending = PendingTreatments.get(player.id);
    const modelName = pending?.type === 'fertilizer' ? 'prop_cs_sack_01' : 'prop_wateringcan';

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
    }, actionDurationMs + 200);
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

function getPlantingValidationError(position: Vector3, dimension: number, definition: PlantDefinition): string | null {
    if (!isInsideAllowedField(position, definition)) {
        return 'Nu poti planta aici. Mergi intr-o zona valida pentru aceasta planta.';
    }

    if (hasPlantNearby(position, dimension, definition.minPlantDistance)) {
        return `Prea aproape de alta planta (minim ${definition.minPlantDistance.toFixed(1)}m).`;
    }

    return null;
}

function handleNeedAndGrowthTick(plant: PlantRuntime, now: number): void {
    const definition = resolvePlantDefinition(plant);
    if (!definition) {
        ActivePlants.delete(plant.id);
        return;
    }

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
        plant.needDeadlineAt = new Date(now + definition.needDeathTimeoutMs);
        markPlantDirty(plant);
        syncPlantUpdate(plant);
    }

    const growthMultiplier = plant.activeNeedType ? definition.needBlockMultiplier : 1.0;
    plant.progress = Math.min(100, plant.progress + (definition.growthPerTick * growthMultiplier));

    if (plant.progress >= 100) {
        plant.progress = 100;
        plant.readyToHarvest = true;
        plant.stage = 2;
        plant.activeNeedType = null;
        plant.needDeadlineAt = null;
        plant.nextNeedAt = new Date(now + randomNeedIntervalMs(definition));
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
    await Plant.destroy({ where: { id: plant.id } });
}

function makePlantId(plantType: string): string {
    return `${plantType}_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
}

async function createPlantAtPosition(player: PlayerMp, definition: PlantDefinition, position: Vector3, dimension: number): Promise<boolean> {
    const validationError = getPlantingValidationError(position, dimension, definition);
    if (validationError) {
        Chat.SendMessageToPlayer(player, validationError, 'error');
        return false;
    }

    const plantId = makePlantId(definition.id);
    const now = new Date();
    const nextNeedAt = new Date(Date.now() + randomNeedIntervalMs(definition));

    const plant: PlantRuntime = {
        id: plantId,
        plantType: definition.id,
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

    await Plant.create({
        id: plant.id,
        plantType: plant.plantType,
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

    Chat.SendMessageToPlayer(player, `Ai plantat cu succes seminte de ${definition.label.toLowerCase()}.`, 'success');
    return true;
}

export async function usePlantSeedItem(player: PlayerMp, item: any): Promise<void> {
    const rawName = String(item?.name || '').trim();
    const rawId = String(item?.id || '').trim();

    const candidateSeedItemNames = Array.from(new Set([
        rawName,
        rawId,
        rawName.replace('tobacco_seeds', 'tobbaco_seeds'),
        rawId.replace('tobacco_seeds', 'tobbaco_seeds'),
        rawName.replace('tobbaco_seeds', 'tobacco_seeds'),
        rawId.replace('tobbaco_seeds', 'tobacco_seeds'),
    ].filter((value) => value.length > 0)));

    const seedItemName = candidateSeedItemNames.find((value) => !!PlantDefinitionsBySeedItem[value]) || '';
    const definition = seedItemName ? PlantDefinitionsBySeedItem[seedItemName] : null;

    if (!definition) {
        Chat.SendMessageToPlayer(player, 'Acest tip de seminte nu este configurat.', 'error');
        return;
    }

    if (PendingPlantings.has(player.id)) {
        Chat.SendMessageToPlayer(player, 'Plantezi deja seminte.', 'error');
        return;
    }

    const validationError = getPlantingValidationError(player.position, player.dimension, definition);
    if (validationError) {
        Chat.SendMessageToPlayer(player, validationError, 'error');
        return;
    }

    PendingPlantings.set(player.id, {
        seedItemName,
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
        definition.plantingDurationMs,
        49,
        0,
        false,
        false,
        false
    );

    player.call('plants:client:startPlanting', [definition.plantingDurationMs]);
}

export async function usePlantTreatmentItem(
    player: PlayerMp,
    type: PlantNeedType,
    itemName: 'watering_can_full' | 'farm_fertilizer'
): Promise<void> {
    const candidate = findNearestPlantForPlayer(player, 2.0);
    if (!candidate) {
        Chat.SendMessageToPlayer(player, 'Nu este nicio planta in apropiere.', 'error');
        return;
    }

    const definition = resolvePlantDefinition(candidate);
    if (!definition) {
        Chat.SendMessageToPlayer(player, 'Aceasta planta are configuratie invalida.', 'error');
        return;
    }

    if (candidate.isDead) {
        Chat.SendMessageToPlayer(player, 'Planta este moarta.', 'error');
        return;
    }

    if (playerDistanceToPlant(player, candidate) > definition.interactionDistance) {
        Chat.SendMessageToPlayer(player, 'Esti prea departe de planta.', 'error');
        return;
    }

    if (candidate.lockByPlayerId && candidate.lockByPlayerId !== player.id) {
        Chat.SendMessageToPlayer(player, 'Aceasta planta este deja actionata de altcineva.', 'error');
        return;
    }

    candidate.lockByPlayerId = player.id;
    PendingTreatments.set(player.id, {
        plantId: candidate.id,
        type,
        itemName,
    });

    startSyncedTreatmentAnimation(player);
    player.call('plants:client:startTreatment', [candidate.id, type, definition.treatmentDurationMs]);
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

    const definition = resolvePlantDefinition(plant);
    if (!definition) {
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    if (plant.lockByPlayerId && plant.lockByPlayerId !== player.id) {
        clearPendingTreatmentForPlayer(player.id);
        return;
    }

    if (playerDistanceToPlant(player, plant) > definition.interactionDistance) {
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
        plant.nextNeedAt = new Date(now + randomNeedIntervalMs(definition));

        if (type === 'water') {
            plant.progress = Math.min(100, plant.progress + definition.wateringBoost);
            Chat.SendMessageToPlayer(player, 'Ai udat planta.', 'success');
        } else {
            plant.progress = Math.min(100, plant.progress + definition.fertilizingBoost);
            Chat.SendMessageToPlayer(player, 'Ai fertilizat planta.', 'success');
        }
    } else {
        plant.progress = Math.min(100, plant.progress + definition.wrongTreatmentBoost);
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

    const definition = PlantDefinitionsBySeedItem[pending.seedItemName];
    if (!definition) {
        Chat.SendMessageToPlayer(player, 'Configuratia semintelor nu mai exista.', 'error');
        return;
    }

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

    const removed = await InventoryManager.removeItem(player, pending.seedItemName, 1);
    if (!removed) {
        Chat.SendMessageToPlayer(player, 'Nu mai ai semintele necesare.', 'error');
        return;
    }

    await createPlantAtPosition(
        player,
        definition,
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

    const definition = resolvePlantDefinition(plant);
    if (!definition) return;

    if (player.dimension !== plant.dimension || playerDistanceToPlant(player, plant) > definition.interactionDistance) {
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

        const harvestItemDef = await getItemDefinition(definition.harvestItem);
        if (!harvestItemDef) {
            Chat.SendMessageToPlayer(player, `Itemul de recolta (${definition.harvestItem}) nu este configurat.`, 'error');
            return;
        }

        const amount = Math.floor(Math.random() * (definition.harvestMax - definition.harvestMin + 1)) + definition.harvestMin;
        const added = await InventoryManager.addItem(player, definition.harvestItem, amount, {});
        if (!added) {
            Chat.SendMessageToPlayer(player, 'Nu ai loc in inventar (greutate sau sloturi libere insuficiente).', 'error');
            return;
        }

        await removePlant(plant);
        Chat.SendMessageToPlayer(player, `Ai recoltat ${amount}x ${definition.harvestItem}.`, 'success');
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
    const serialized = Array.from(ActivePlants.values())
        .map((plant) => serializePlant(plant))
        .filter(Boolean);

    return JSON.stringify(serialized);
}

async function loadPlantsFromDatabase(): Promise<void> {
    const rows = await Plant.findAll();

    for (const row of rows) {
        const data = row.get({ plain: true }) as any;
        if (!PlantDefinitionsById[String(data.plantType || '')]) {
            continue;
        }

        const plant: PlantRuntime = {
            id: String(data.id),
            plantType: String(data.plantType),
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
            nextNeedAt: data.nextNeedAt ? new Date(data.nextNeedAt) : new Date(Date.now() + 10 * 60 * 1000),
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

    console.log(`[PLANTS] Loaded ${ActivePlants.size} persistent plants.`);
}

function serializeWizardPayload(): string {
    return JSON.stringify({
        definitions: PlantDefinitions,
        fields: Object.values(PlantFieldZonesById),
    });
}

Chat.RegisterCommand('plantwizard', (player: PlayerMp) => {
    player.call('PlantingWizard:Show', [serializeWizardPayload()]);
}, 5);

Chat.RegisterCommand('plantsreload', async (player: PlayerMp) => {
    player.call('PlantingWizard:Reloaded', [serializeWizardPayload()]);
    Chat.SendMessageToPlayer(player, 'Configuratia plantelor a fost reincarcata din fisierele TS.', 'success');
}, 5);

Chat.RegisterCommand('plantsdebug', async (player: PlayerMp, args: string[]) => {
    const mode = String(args[0] || '').toLowerCase();
    const enabled = mode === 'on' || mode === '1' || mode === 'true';

    player.call('plants:client:setDebug', [enabled]);
    Chat.SendMessageToPlayer(player, `Debug plante: ${enabled ? 'ON' : 'OFF'}.`, enabled ? 'success' : 'info');
}, 5);

mp.events.add('PlantingWizard:GenerateFieldSnippet', (player: PlayerMp, rawPayload: string) => {
    try {
        const payload = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload;
        const id = String(payload?.id || '').trim();
        const name = String(payload?.name || '').trim();
        const minZ = Number(payload?.minZ);
        const maxZ = Number(payload?.maxZ);
        const points = Array.isArray(payload?.points) ? payload.points : [];

        if (!id || !name || !Number.isFinite(minZ) || !Number.isFinite(maxZ) || points.length < 3) {
            Chat.SendMessageToPlayer(player, 'Date invalide pentru camp. Completeaza toate campurile.', 'error');
            return;
        }

        const normalizedPoints = points
            .map((point: any) => ({ x: Number(point?.x), y: Number(point?.y) }))
            .filter((point: any) => Number.isFinite(point.x) && Number.isFinite(point.y));

        if (normalizedPoints.length < 3) {
            Chat.SendMessageToPlayer(player, 'Campul trebuie sa aiba minim 3 puncte valide.', 'error');
            return;
        }

        const snippet = [
            '{',
            `    id: '${id}',`,
            `    name: '${name}',`,
            `    points: ${JSON.stringify(normalizedPoints)},`,
            `    minZ: ${minZ},`,
            `    maxZ: ${maxZ},`,
            '},',
        ].join('\n');

        player.call('PlantingWizard:FieldSnippet', [snippet]);
        Chat.SendMessageToPlayer(player, 'Snippet-ul campului a fost generat in wizard.', 'success');
    } catch {
        Chat.SendMessageToPlayer(player, 'Payload invalid pentru generare snippet.', 'error');
    }
});

mp.events.add('PlantingWizard:ReloadRequest', (player: PlayerMp) => {
    player.call('PlantingWizard:Reloaded', [serializeWizardPayload()]);
    Chat.SendMessageToPlayer(player, 'Wizard-ul a primit configuratia actualizata din fisierele TS.', 'success');
});

let initialized = false;
export async function initializePlants(): Promise<void> {
    if (initialized) return;
    initialized = true;

    await loadPlantsFromDatabase();

    setInterval(() => {
        void tickGrowthLoop();
    }, GROWTH_TICK_MS);

    setInterval(() => {
        void saveDirtyPlants();
    }, 60 * 1000);

    console.log('[PLANTS] System initialized.');
}

mp.events.add('plants:requestSync', (player: PlayerMp) => {
    player.call('plants:syncAll', [serializeAllPlants()]);

    setTimeout(() => {
        if (!mp.players.exists(player)) return;

        for (const plant of ActivePlants.values()) {
            if (!plant.object || !mp.objects.exists(plant.object)) continue;
            if (plant.dimension !== player.dimension) continue;

            const finalStageZOffset = getFinalStageZOffset(plant);
            player.call('plants:client:finalizeObjectPlacement', [plant.object.id, finalStageZOffset]);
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
