import { PlantDefinition } from './types';

export const PlantDefinitions: PlantDefinition[] = [
    {
        id: 'tobacco',
        label: 'Tutun',
        name: 'tobacco',
        description: 'O planta de tutun in crestere.',
        seedItem: 'tobbaco_seeds',
        harvestItem: 'tobacco',
        harvestMin: 3,
        harvestMax: 6,
        models: {
            stage1: 'ecl_tobacco_1',
            stage2: 'ecl_tobacco_2',
        },
        allowedFieldIds: ['camptutun1', 'camptutun2', 'camptutun3'],
        minPlantDistance: 2.0,
        uiDistance: 3.0,
        interactionDistance: 2.0,
        growthPerTick: 0.9,
        needBlockMultiplier: 0.2,
        needIntervalMinMs: 10 * 60 * 1000,
        needIntervalMaxMs: 20 * 60 * 1000,
        needDeathTimeoutMs: 20 * 60 * 1000,
        wateringBoost: 7,
        fertilizingBoost: 7,
        wrongTreatmentBoost: 2,
        plantingDurationMs: 10000,
        treatmentDurationMs: 5000,
    },

    // Example template for a future plant type:
    // {
    //     id: 'corn',
    //     label: 'Porumb',
    //     name: 'corn',
    //     description: 'Un lan de porumb in crestere.',
    //     seedItem: 'corn_seeds',
    //     harvestItem: 'corn',
    //     harvestMin: 2,
    //     harvestMax: 5,
    //     models: {
    //         stage1: 'prop_veg_crop_03_cab',
    //         stage2: 'prop_veg_crop_03_pump',
    //     },
    //     allowedFieldIds: ['your_field_id_here'],
    //     minPlantDistance: 2.0,
    //     uiDistance: 3.0,
    //     interactionDistance: 2.0,
    //     growthPerTick: 1.0,
    //     needBlockMultiplier: 0.2,
    //     needIntervalMinMs: 8 * 60 * 1000,
    //     needIntervalMaxMs: 18 * 60 * 1000,
    //     needDeathTimeoutMs: 20 * 60 * 1000,
    //     wateringBoost: 6,
    //     fertilizingBoost: 6,
    //     wrongTreatmentBoost: 2,
    //     plantingDurationMs: 9000,
    //     treatmentDurationMs: 5000,
    // },
];

export const PlantDefinitionsById: Record<string, PlantDefinition> = Object.fromEntries(
    PlantDefinitions.map((def) => [def.id, def])
);

export const PlantDefinitionsBySeedItem: Record<string, PlantDefinition> = Object.fromEntries(
    PlantDefinitions.map((def) => [def.seedItem, def])
);
