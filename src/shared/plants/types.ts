export type PlantNeedType = 'water' | 'fertilizer';

export interface PlantPoint2D {
    x: number;
    y: number;
}

export interface PlantFieldZone {
    id: string;
    name: string;
    points: PlantPoint2D[];
    minZ: number;
    maxZ: number;
}

export interface PlantDefinition {
    id: string;
    label: string;
    name: string;
    description: string;
    seedItem: string;
    harvestItem: string;
    harvestMin: number;
    harvestMax: number;
    models: {
        stage1: string;
        stage2: string;
    };
    allowedFieldIds: string[];
    minPlantDistance: number;
    uiDistance: number;
    interactionDistance: number;
    growthPerTick: number;
    needBlockMultiplier: number;
    needIntervalMinMs: number;
    needIntervalMaxMs: number;
    needDeathTimeoutMs: number;
    wateringBoost: number;
    fertilizingBoost: number;
    wrongTreatmentBoost: number;
    plantingDurationMs: number;
    treatmentDurationMs: number;
}
