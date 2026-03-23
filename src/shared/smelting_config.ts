export interface SmeltingPosition {
    x: number;
    y: number;
    z: number;
    h: number;
}

export interface SmeltingRecipe {
    oreItem: string;
    outputItem: string;
    oreImage: string;
    outputImage: string;
    durationMs: number;
}

export const SMELTING_REFINERY_POSITION: SmeltingPosition = {
    x: 1112.39794921875,
    y: -2007.747802734375,
    z: 30.911746978759766,
    h: -150.22911071777344
};

export const SMELTING_INTERACT_RANGE = 2.0;
export const SMELTING_MARKER_RANGE = 5.0;

export const SMELTING_DEFAULT_DURATION_MS = 15000;

export const SMELTING_RECIPES: SmeltingRecipe[] = [
    {
        oreItem: 'ironore',
        outputItem: 'ironingot',
        oreImage: '/assets/items/ironore.webp',
        outputImage: '/assets/items/ironingot.webp',
        durationMs: SMELTING_DEFAULT_DURATION_MS
    },
    {
        oreItem: 'copperore',
        outputItem: 'copper_wires',
        oreImage: '/assets/items/copperore.webp',
        outputImage: '/assets/items/copper_wires.webp',
        durationMs: SMELTING_DEFAULT_DURATION_MS
    },
    {
        oreItem: 'goldore',
        outputItem: 'goldingot',
        oreImage: '/assets/items/goldore.webp',
        outputImage: '/assets/items/goldingot.webp',
        durationMs: SMELTING_DEFAULT_DURATION_MS
    },
    {
        oreItem: 'silverore',
        outputItem: 'steel_ingot',
        oreImage: '/assets/items/silverore.webp',
        outputImage: '/assets/items/steel_ingot.webp',
        durationMs: SMELTING_DEFAULT_DURATION_MS
    }
];
