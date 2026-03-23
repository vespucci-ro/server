import type { SmeltingPosition } from './smelting_config';

export interface BlackMarketItem {
    name: string;
    label: string;
    description: string;
    price: number;
    image: string;
}

export interface BlackMarketShop {
    id: string;
    label: string;
    position: SmeltingPosition;
    items: BlackMarketItem[];
    allowedFactionName?: string;
}

const BLACKMARKET_DEFAULT_ITEMS: BlackMarketItem[] = [
    {
        name: 'mechanical_components',
        label: 'Componente Mecanice',
        description: 'Componente mecanice de precizie pentru arme.',
        price: 220,
        image: '/assets/items/mechanical_components.png'
    },
    {
        name: 'rubber_parts',
        label: 'Componente Cauciuc',
        description: 'Set de piese de cauciuc pentru asamblare.',
        price: 180,
        image: '/assets/items/rubber_parts.webp'
    },
    {
        name: 'bullet_casings',
        label: 'Tuburi Cartus',
        description: 'Tuburi goale pentru productie de munitie.',
        price: 210,
        image: '/assets/items/bullet_casings.webp'
    },
    {
        name: 'heavy_wire',
        label: 'Cablu Gros',
        description: 'Cablu industrial pentru mecanisme avansate.',
        price: 240,
        image: '/assets/items/heavy_wire.webp'
    },
    {
        name: 'industrial_rope',
        label: 'Franghie Industriala',
        description: 'Franghie ranforsata pentru utilizari tactice.',
        price: 190,
        image: '/assets/items/industrial_rope.webp'
    },
    {
        name: 'kevlar_fibre',
        label: 'Fibra Kevlar',
        description: 'Material premium pentru protectie balistica.',
        price: 360,
        image: '/assets/items/kevlar_fibre.webp'
    },
    {
        name: 'copper_wires',
        label: 'Fire Cupru',
        description: 'Fire fine de cupru pentru aplicatii de nisa.',
        price: 280,
        image: '/assets/items/copper_wires.webp'
    }
];

const BLACKMARKET_TOBBACO_ITEMS: BlackMarketItem[] = [
    {
        name: 'tobbaco_seeds',
        label: 'Tobbaco Seeds',
        description: 'Seminte de tutun pentru plantare si productie.',
        price: 100,
        image: '/assets/items/tobbaco_seeds.webp'
    }
];

const BLACKMARKET_BALLAS_WEAPONS: BlackMarketItem[] = [
    {
        name: 'weapon_navyrevolver',
        label: 'Navy Pistol',
        description: 'Pistol de calibru mic, compact si usor de ascuns.',
        price: 80000,
        image: '/assets/items/WEAPON_NAVYREVOLVER.webp'
    },
    {
        name: 'weapon_heavyrifle',
        label: 'Heavy Rifle',
        description: 'Pusca de asalt cu putere mare de foc.',
        price: 90000,
        image: '/assets/items/WEAPON_HEAVYRIFLE.webp'
    },
    {
        name: 'weapon_sawnoffshotgun',
        label: 'Sawed-Off Shotgun',
        description: 'Shotgun scurt, devastator la distanta mica.',
        price: 70000,
        image: '/assets/items/WEAPON_SAWNOFFSHOTGUN.webp'
    },
    //
     {
        name: 'pistol_ammo',
        label: 'Munitie Pistol',
        description: 'Munitie pentru pistol',
        price: 20,
        image: '/assets/items/pistol_ammo.webp'
    },
    {
        name: 'rifle_ammo',
        label: 'Rifle Ammo',
        description: 'Rifle Ammo',
        price: 20,
        image: '/assets/items/rifle_ammo.webp'
    },
    {
        name: 'shotgun_ammo',
        label: 'Shotgun Ammo',
        description: 'Munitie pentru shotgun',
        price: 20,
        image: '/assets/items/shotgun_ammo.webp'
    },
];

export const BLACKMARKET_SHOPS: BlackMarketShop[] = [
    {
        id: 'blackmarket_main',
        label: 'Black Market',
        position: {
            x: 1554.2314453125,
            y: 3600.158203125,
            z: 38.77516555786133,
            h: -111.02734375
        },
        items: BLACKMARKET_DEFAULT_ITEMS
    },
    {
        id: 'blackmarket_tobbaco',
        label: 'Tobbaco Dealer',
        position: {
            x: 4925.708984375,
            y: -5239.65283203125,
            z: 2.523646831512451,
            h: 171.54397583007812
        },
        items: BLACKMARKET_TOBBACO_ITEMS
    },
    {
        id: 'blackmarket_ballas_weapons',
        label: 'Ballas Weapons Dealer',
        position: {
            x: 1396.1641845703125,
            y: 1134.5826416015625,
            z: 114.3718032836914,
            h: -98.57123565673828
        },
        items: BLACKMARKET_BALLAS_WEAPONS,
        allowedFactionName: 'Mafia Ballas'
    }
];

export const BLACKMARKET_POSITIONS: SmeltingPosition[] = BLACKMARKET_SHOPS.map((shop) => shop.position);

export const BLACKMARKET_POSITION: SmeltingPosition = BLACKMARKET_POSITIONS[0];

export const BLACKMARKET_INTERACT_RANGE = 2.0;
export const BLACKMARKET_MARKER_RANGE = 5.0;

export const BLACKMARKET_ITEMS: BlackMarketItem[] = Array.from(
    new Map(
        BLACKMARKET_SHOPS
            .flatMap((shop) => shop.items)
            .map((item) => [item.name, item])
    ).values()
);

export function getBlackMarketShopById(shopId: string | null | undefined): BlackMarketShop {
    const normalized = String(shopId || '').trim().toLowerCase();
    return BLACKMARKET_SHOPS.find((shop) => shop.id.toLowerCase() === normalized) || BLACKMARKET_SHOPS[0];
}

export function getBlackMarketItemsForShop(shopId: string | null | undefined): BlackMarketItem[] {
    return getBlackMarketShopById(shopId).items;
}
