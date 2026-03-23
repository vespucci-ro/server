export type RobberyVector4 = {
    x: number;
    y: number;
    z: number;
    heading: number;
};

export type RobbableStoreDefinition = {
    id: number;
    name: string;
    model: string;
    reward: number;
    position: RobberyVector4;
};

export const ROBBERY_DURATION_MS = 20000;
export const ROBBERY_COOLDOWN_MS = 60 * 60 * 1000; // 1 ora
export const ROBBERY_BACKUP_CODE = '10-30';
export const ROBBERY_ALARM_CHANCE = 1;

const DEFAULT_MODEL = 'mp_m_shopkeep_01';
const DEFAULT_REWARD = 5000;

export const ROBBABLE_STORES: RobbableStoreDefinition[] = [
    { id: 1, name: 'Magazin 1', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -46.7369499206543, y: -1757.8876953125, z: 29.421003341674805, heading: 52.643775939941406 } },
    { id: 2, name: 'Magazin 2', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 24.49196434020996, y: -1347.1983642578125, z: 29.497032165527344, heading: -91.81034088134766 } },
    { id: 3, name: 'Magazin 3', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 1134.133056640625, y: -982.4287109375, z: 46.415809631347656, heading: -87.11781311035156 } },
    { id: 4, name: 'Magazin 4', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -1221.96826171875, y: -908.3462524414062, z: 12.326348304748535, heading: 28.613927841186523 } },
    { id: 5, name: 'Magazin 5', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -706.093994140625, y: -913.611328125, z: 19.215599060058594, heading: 89.25003814697266 } },
    { id: 6, name: 'Magazin 6', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -1486.2388916015625, y: -378.0859680175781, z: 40.163429260253906, heading: 137.70509338378906 } },
    { id: 7, name: 'Magazin 7', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 372.5657958984375, y: 326.4599304199219, z: 103.5663833618164, heading: -108.75843048095703 } },
    { id: 8, name: 'Magazin 8', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 2557.202880859375, y: 380.7832336425781, z: 108.6229476928711, heading: -4.124874114990234 } },
    { id: 9, name: 'Magazin 9', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -1820.1334228515625, y: 794.192138671875, z: 138.08912658691406, heading: 130.64625549316406 } },
    { id: 10, name: 'Magazin 10', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -2966.4189453125, y: 390.9429016113281, z: 15.043312072753906, heading: 85.14765930175781 } },
    { id: 11, name: 'Magazin 11', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -3038.994140625, y: 584.5543212890625, z: 7.908934116363525, heading: 16.84537696838379 } },
    { id: 12, name: 'Magazin 12', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: -3242.17919921875, y: 999.9657592773438, z: 12.830711364746094, heading: -4.3655290603637695 } },
    { id: 13, name: 'Magazin 13', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 549.0775756835938, y: 2671.376220703125, z: 42.156532287597656, heading: 100.48001098632812 } },
    { id: 14, name: 'Magazin 14', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 2678.010009765625, y: 3279.420654296875, z: 55.24113082885742, heading: -29.776193618774414 } },
    { id: 15, name: 'Magazin 15', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 1960.1259765625, y: 3739.99267578125, z: 32.343746185302734, heading: -59.673133850097656 } },
    { id: 16, name: 'Magazin 16', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 1698.10498046875, y: 4922.83642578125, z: 42.06366729736328, heading: -38.0783576965332 } },
    { id: 17, name: 'Magazin 17', model: DEFAULT_MODEL, reward: DEFAULT_REWARD, position: { x: 1727.763916015625, y: 6415.21337890625, z: 35.037227630615234, heading: -119.42118072509766 } }
];
