import { Item } from "./models/Items";
import { CraftingRecipe } from "./models/CraftingRecipe";

interface SeedItem {
    name: string;
    label: string;
    weight: number;
    type: 'food' | 'drink' | 'item';
    foodReward: number;
    drinkReward: number;
    description: string;
    price: number;
}

const RAW_MATERIAL_ITEMS = new Set<string>([
    'ironore',
    'copperore',
    'goldore',
    'silverore',
    'ironingot',
    'goldingot',
    'charcoal',
    'gunpowder',
    'bullet_casings',
    'rubber_parts',
    'metalscrap',
    'steel_ingot',
    'copper_wires',
    'lead_ingot',
    'scanduri',
    'heavy_wire',
    'kevlar_fibre',
    'industrial_rope',
    'sulphur',
    'mechanical_components',
    'tobbaco_seeds',
    'tobacco'
]);

const FORCE_USABLE_ITEMS = new Set<string>([
    'tobbaco_seeds'
]);

interface RecipeMaterialSeed {
    name: string;
    quantity: number;
}

interface CraftingRecipeSeed {
    tableType: string;
    label: string;
    description: string;
    image: string;
    time: number;
    craftCost: number;
    materials: RecipeMaterialSeed[];
    result: { name: string; quantity: number };
    category: string;
}

const foodAndDrinkItems: SeedItem[] = [
    // ==================== OTHER ====================
    { name: 'laptop', label: 'Laptop Personal', weight: 2.0, type: 'item', foodReward: 0, drinkReward: 0, description: 'Un laptop de operare, accesibil pentru AlphaNet.', price: 1500 },
    // ==================== FOOD ====================
    { name: 'burger', label: 'Burger', weight: 0.3, type: 'food', foodReward: 35, drinkReward: 0, description: 'Un burger suculent', price: 15 },
    { name: 'cheeseburger', label: 'Cheeseburger', weight: 0.3, type: 'food', foodReward: 40, drinkReward: 0, description: 'Burger cu brânză topită', price: 18 },
    { name: 'hotdog', label: 'Hot Dog', weight: 0.2, type: 'food', foodReward: 25, drinkReward: 0, description: 'Hot dog clasic', price: 10 },
    { name: 'margherita', label: 'Pizza Margherita', weight: 0.5, type: 'food', foodReward: 45, drinkReward: 0, description: 'Pizza cu mozzarella și busuioc', price: 22 },
    { name: 'sandwich', label: 'Sandviș', weight: 0.2, type: 'food', foodReward: 30, drinkReward: 0, description: 'Sandviș proaspăt', price: 12 },
    { name: 'burrito', label: 'Burrito', weight: 0.4, type: 'food', foodReward: 40, drinkReward: 0, description: 'Burrito umplut cu carne și legume', price: 16 },
    { name: 'taco', label: 'Taco', weight: 0.2, type: 'food', foodReward: 25, drinkReward: 0, description: 'Taco crocant cu carne', price: 10 },
    { name: 'donut', label: 'Gogoașă', weight: 0.1, type: 'food', foodReward: 15, drinkReward: 0, description: 'Gogoașă dulce glazurată', price: 5 },
    { name: 'fries', label: 'Cartofi Prăjiți', weight: 0.2, type: 'food', foodReward: 20, drinkReward: 0, description: 'Porție de cartofi prăjiți', price: 8 },
    { name: 'nuggets', label: 'Nuggets', weight: 0.2, type: 'food', foodReward: 30, drinkReward: 0, description: 'Bucăți de pui pane', price: 12 },
    { name: 'kebab', label: 'Kebab', weight: 0.4, type: 'food', foodReward: 40, drinkReward: 0, description: 'Kebab cu carne la grătar', price: 15 },
    { name: 'nachos', label: 'Nachos', weight: 0.2, type: 'food', foodReward: 20, drinkReward: 0, description: 'Nachos cu sos', price: 9 },
    { name: 'pancakes', label: 'Clătite', weight: 0.3, type: 'food', foodReward: 25, drinkReward: 0, description: 'Clătite pufoase cu sirop', price: 10 },
    { name: 'croissant', label: 'Croissant', weight: 0.1, type: 'food', foodReward: 15, drinkReward: 0, description: 'Croissant cu unt', price: 7 },
    { name: 'bagel', label: 'Covrig', weight: 0.1, type: 'food', foodReward: 15, drinkReward: 0, description: 'Covrig proaspăt', price: 6 },
    { name: 'apple_red', label: 'Măr Roșu', weight: 0.1, type: 'food', foodReward: 10, drinkReward: 0, description: 'Un măr roșu crocant', price: 3 },
    { name: 'banana', label: 'Banană', weight: 0.1, type: 'food', foodReward: 10, drinkReward: 0, description: 'O banană coaptă', price: 3 },
    { name: 'chocolate', label: 'Ciocolată', weight: 0.1, type: 'food', foodReward: 12, drinkReward: 0, description: 'Tablă de ciocolată', price: 5 },
    { name: 'cookie', label: 'Fursec', weight: 0.1, type: 'food', foodReward: 10, drinkReward: 0, description: 'Fursec cu ciocolată', price: 4 },
    { name: 'chips', label: 'Chips', weight: 0.1, type: 'food', foodReward: 10, drinkReward: 0, description: 'Pungă de chips-uri', price: 4 },
    { name: 'muffin', label: 'Brioșă', weight: 0.1, type: 'food', foodReward: 15, drinkReward: 0, description: 'Brioșă cu afine', price: 6 },
    { name: 'cupcake', label: 'Prăjitură', weight: 0.1, type: 'food', foodReward: 15, drinkReward: 0, description: 'Prăjitură cu cremă', price: 6 },
    { name: 'cake_slice1', label: 'Felie de Tort', weight: 0.2, type: 'food', foodReward: 20, drinkReward: 0, description: 'O felie de tort delicios', price: 8 },
    { name: 'lasagna', label: 'Lasagna', weight: 0.5, type: 'food', foodReward: 45, drinkReward: 0, description: 'Lasagna cu carne și brânză', price: 20 },
    { name: 'noodles', label: 'Tăiței', weight: 0.3, type: 'food', foodReward: 35, drinkReward: 0, description: 'Tăiței cu legume', price: 14 },
    { name: 'sushi', label: 'Sushi', weight: 0.2, type: 'food', foodReward: 30, drinkReward: 0, description: 'Platou de sushi proaspăt', price: 18 },
    { name: 'steak', label: 'Friptură', weight: 0.4, type: 'food', foodReward: 50, drinkReward: 0, description: 'Friptură la grătar', price: 30 },
    { name: 'chicken_breast', label: 'Piept de Pui', weight: 0.3, type: 'food', foodReward: 40, drinkReward: 0, description: 'Piept de pui la grătar', price: 20 },
    { name: 'salad', label: 'Salată', weight: 0.2, type: 'food', foodReward: 15, drinkReward: 0, description: 'Salată verde proaspătă', price: 8 },
    { name: 'bread', label: 'Pâine', weight: 0.2, type: 'food', foodReward: 10, drinkReward: 0, description: 'Pâine proaspăt coaptă', price: 3 },

    // ==================== DRINKS ====================
    { name: 'water', label: 'Apă', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 25, description: 'Sticlă de apă minerală', price: 3 },
    { name: 'cola', label: 'Cola', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Doză de cola rece', price: 5 },
    { name: 'ecola', label: 'eCola', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Băutură răcoritoare eCola', price: 5 },
    { name: 'coffee', label: 'Cafea', weight: 0.2, type: 'drink', foodReward: 0, drinkReward: 15, description: 'Cafea fierbinte', price: 6 },
    { name: 'juice_apple', label: 'Suc de Mere', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Suc natural de mere', price: 6 },
    { name: 'juice_grape', label: 'Suc de Struguri', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Suc natural de struguri', price: 6 },
    { name: 'lemonade', label: 'Limonadă', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Limonadă proaspătă', price: 5 },
    { name: 'milk', label: 'Lapte', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 15, description: 'Sticlă de lapte proaspăt', price: 4 },
    { name: 'beer', label: 'Bere', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 15, description: 'Doză de bere rece', price: 8 },
    { name: 'champagne', label: 'Șampanie', weight: 0.5, type: 'drink', foodReward: 0, drinkReward: 10, description: 'Sticlă de șampanie', price: 25 },
    { name: 'sprunk', label: 'Sprunk', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Băutură răcoritoare Sprunk', price: 5 },
    { name: 'icedcoffee', label: 'Cafea Rece', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 18, description: 'Cafea rece cu gheață', price: 7 },
    { name: 'energy_drink', label: 'Energizant', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 25, description: 'Băutură energizantă', price: 8 },
    { name: 'smoothie', label: 'Smoothie', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Smoothie de fructe', price: 7 },
    { name: 'cocacola', label: 'Coca-Cola', weight: 0.3, type: 'drink', foodReward: 0, drinkReward: 20, description: 'Doză de Coca-Cola', price: 5 },
];

const tuningTickets: SeedItem[] = [
    { name: 'chameleon_ticket', label: 'Tichet Vopsea Cameleon', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite aplicarea unei vopsele cameleon.', price: 5000 },
    { name: 'camber_ticket', label: 'Tichet Camber', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite ajustarea camber-ului roților.', price: 3000 },
    { name: 'track_width_ticket', label: 'Tichet Distanțiere Roti', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite ajustarea lățimii punții (distanțiere).', price: 3000 },
    { name: 'neon_ticket', label: 'Tichet Neon', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite instalarea neoanelor pe vehicul.', price: 2500 },
    { name: 'xenon_ticket', label: 'Tichet Xenon', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite schimbarea culorii farurilor xenon.', price: 2000 },
    { name: 'engine_ticket', label: 'Tichet Motor Level 4', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite instalarea motorului de nivel 4.', price: 10000 },
    { name: 'wheels_ticket', label: 'Tichet Jante Speciale', weight: 0.1, type: 'item', foodReward: 0, drinkReward: 0, description: 'Permite instalarea jantelor speciale (peste index 51).', price: 5000 },
];

const craftingMaterials: SeedItem[] = [
    { name: 'ironore', label: 'Minereu Fier', weight: 1.20, type: 'item', foodReward: 0, drinkReward: 0, description: 'Minereu brut extras din cariere.', price: 38 },
    { name: 'copperore', label: 'Minereu Cupru', weight: 1.10, type: 'item', foodReward: 0, drinkReward: 0, description: 'Minereu brut cu continut ridicat de cupru.', price: 42 },
    { name: 'goldore', label: 'Minereu Aur', weight: 1.00, type: 'item', foodReward: 0, drinkReward: 0, description: 'Minereu rar cu particule de aur.', price: 65 },
    { name: 'silverore', label: 'Minereu Argint', weight: 1.00, type: 'item', foodReward: 0, drinkReward: 0, description: 'Minereu de argint folosit in rafinare fina.', price: 58 },
    { name: 'ironingot', label: 'Lingou Fier', weight: 1.55, type: 'item', foodReward: 0, drinkReward: 0, description: 'Lingou de fier obtinut prin rafinare.', price: 95 },
    { name: 'goldingot', label: 'Lingou Aur', weight: 1.45, type: 'item', foodReward: 0, drinkReward: 0, description: 'Lingou de aur valoros obtinut prin topire.', price: 180 },
    { name: 'charcoal', label: 'Carbune', weight: 0.25, type: 'item', foodReward: 0, drinkReward: 0, description: 'Material de ardere folosit in retete de crafting.', price: 20 },
    { name: 'gunpowder', label: 'Praf de Pusca', weight: 0.10, type: 'item', foodReward: 0, drinkReward: 0, description: 'Pulbere reactiva folosita la munitie.', price: 40 },
    { name: 'bullet_casings', label: 'Tuburi Cartus', weight: 0.08, type: 'item', foodReward: 0, drinkReward: 0, description: 'Tuburi goale pentru confectionarea gloantelor.', price: 18 },
    { name: 'rubber_parts', label: 'Componente Cauciuc', weight: 0.30, type: 'item', foodReward: 0, drinkReward: 0, description: 'Piese din cauciuc utilizate la componente industriale.', price: 35 },
    { name: 'metalscrap', label: 'Fier Vechi', weight: 0.80, type: 'item', foodReward: 0, drinkReward: 0, description: 'Resturi metalice reciclabile pentru prelucrare.', price: 30 },
    { name: 'steel_ingot', label: 'Lingou Otel', weight: 1.60, type: 'item', foodReward: 0, drinkReward: 0, description: 'Lingou greu de otel pentru piese rezistente.', price: 110 },
    { name: 'copper_wires', label: 'Fire Cupru', weight: 0.25, type: 'item', foodReward: 0, drinkReward: 0, description: 'Manunchi de fire de cupru pentru circuite.', price: 32 },
    { name: 'lead_ingot', label: 'Lingou Plumb', weight: 1.90, type: 'item', foodReward: 0, drinkReward: 0, description: 'Lingou de plumb folosit in retete de munitie.', price: 95 },
    { name: 'scanduri', label: 'Scanduri', weight: 1.20, type: 'item', foodReward: 0, drinkReward: 0, description: 'Scanduri de lemn pentru constructii si crafting.', price: 28 },
    { name: 'heavy_wire', label: 'Cablu Gros', weight: 0.70, type: 'item', foodReward: 0, drinkReward: 0, description: 'Cablu industrial pentru instalatii si asamblare.', price: 55 },
    { name: 'mechanical_components', label: 'Componente Mecanice', weight: 0.65, type: 'item', foodReward: 0, drinkReward: 0, description: 'Pachet de componente mecanice pentru asamblari de precizie.', price: 72 },
    { name: 'kevlar_fibre', label: 'Fibra Kevlar', weight: 0.20, type: 'item', foodReward: 0, drinkReward: 0, description: 'Fibra rezistenta pentru echipamente de protectie.', price: 85 },
    { name: 'industrial_rope', label: 'Franghie Industriala', weight: 0.90, type: 'item', foodReward: 0, drinkReward: 0, description: 'Franghie ranforsata pentru uz greu.', price: 45 },
    { name: 'sulphur', label: 'Sulf', weight: 0.22, type: 'item', foodReward: 0, drinkReward: 0, description: 'Compus chimic folosit in procese de crafting.', price: 26 },
    { name: 'tobbaco_seeds', label: 'Tobbaco Seeds', weight: 0.05, type: 'item', foodReward: 0, drinkReward: 0, description: 'Seminte de tutun pentru plantare.', price: 100 },
    { name: 'tobacco', label: 'Tutun', weight: 0.05, type: 'item', foodReward: 0, drinkReward: 0, description: 'Frunze de tutun recoltate din planta maturata.', price: 65 },
];

const materialMeta = {
    ironore: { label: 'Minereu Fier', image: '/assets/items/ironore.webp' },
    copperore: { label: 'Minereu Cupru', image: '/assets/items/copperore.webp' },
    goldore: { label: 'Minereu Aur', image: '/assets/items/goldore.webp' },
    silverore: { label: 'Minereu Argint', image: '/assets/items/silverore.webp' },
    ironingot: { label: 'Lingou Fier', image: '/assets/items/ironingot.webp' },
    goldingot: { label: 'Lingou Aur', image: '/assets/items/goldingot.webp' },
    charcoal: { label: 'Carbune', image: '/assets/items/charcoal.webp' },
    sulphur: { label: 'Sulf', image: '/assets/items/sulphur.webp' },
    gunpowder: { label: 'Praf de Pusca', image: '/assets/items/gunpowder.webp' },
    kevlar_fibre: { label: 'Fibra Kevlar', image: '/assets/items/kevlar_fibre.webp' },
    steel_ingot: { label: 'Lingou Otel', image: '/assets/items/steel_ingot.webp' },
    industrial_rope: { label: 'Franghie Industriala', image: '/assets/items/industrial_rope.webp' },
    rubber_parts: { label: 'Componente Cauciuc', image: '/assets/items/rubber_parts.webp' },
    lead_ingot: { label: 'Lingou Plumb', image: '/assets/items/lead_ingot.webp' },
    bullet_casings: { label: 'Tuburi Cartus', image: '/assets/items/bullet_casings.webp' },
    copper_wires: { label: 'Fire Cupru', image: '/assets/items/copper_wires.webp' },
    metalscrap: { label: 'Fier Vechi', image: '/assets/items/metalscrap.webp' },
    heavy_wire: { label: 'Cablu Gros', image: '/assets/items/heavy_wire.webp' },
    mechanical_components: { label: 'Componente Mecanice', image: '/assets/items/mechanical_components.png' },
    scanduri: { label: 'Scanduri', image: '/assets/items/scanduri.webp' },
} as const;

const craftingRecipesSeed: CraftingRecipeSeed[] = [
    {
        tableType: 'general',
        label: 'Praf de Pusca',
        description: 'Amestec exploziv folosit ca material pentru munitie.',
        image: '/assets/items/gunpowder.webp',
        time: 5000,
        craftCost: 120,
        category: 'material',
        materials: [
            { name: 'sulphur', quantity: 2 },
            { name: 'charcoal', quantity: 2 }
        ],
        result: { name: 'gunpowder', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Vesta Kevlar',
        description: 'Echipament de protectie fabricat din materiale rezistente.',
        image: '/assets/items/armor.webp',
        time: 15000,
        craftCost: 1800,
        category: 'armor',
        materials: [
            { name: 'kevlar_fibre', quantity: 3 },
            { name: 'steel_ingot', quantity: 2 },
            { name: 'industrial_rope', quantity: 1 },
            { name: 'rubber_parts', quantity: 2 }
        ],
        result: { name: 'armor', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Pachet Gloante Pistol (x30)',
        description: 'Munitie calibrata pentru pistoale standard.',
        image: '/assets/items/pistol_ammo.webp',
        time: 10000,
        craftCost: 600,
        category: 'ammo',
        materials: [
            { name: 'gunpowder', quantity: 1 },
            { name: 'lead_ingot', quantity: 2 },
            { name: 'bullet_casings', quantity: 10 }
        ],
        result: { name: 'pistol_ammo', quantity: 30 }
    },
    {
        tableType: 'general',
        label: 'Pachet Gloante Rifle (x30)',
        description: 'Munitie de rifle cu putere sporita.',
        image: '/assets/items/rifle_ammo.webp',
        time: 12000,
        craftCost: 850,
        category: 'ammo',
        materials: [
            { name: 'gunpowder', quantity: 3 },
            { name: 'copper_wires', quantity: 3 },
            { name: 'bullet_casings', quantity: 10 }
        ],
        result: { name: 'rifle_ammo', quantity: 30 }
    },
    {
        tableType: 'general',
        label: 'Pachet Cartuse Shotgun (x10)',
        description: 'Cartuse calibrate pentru shotgun.',
        image: '/assets/items/shotgun_ammo.webp',
        time: 10000,
        craftCost: 700,
        category: 'ammo',
        materials: [
            { name: 'gunpowder', quantity: 2 },
            { name: 'metalscrap', quantity: 3 },
            { name: 'rubber_parts', quantity: 5 }
        ],
        result: { name: 'shotgun_ammo', quantity: 10 }
    },
    {
        tableType: 'general',
        label: 'Pachet Gloante SMG (x30)',
        description: 'Munitie pentru arme de tip SMG.',
        image: '/assets/items/smg_ammo.webp',
        time: 11000,
        craftCost: 700,
        category: 'ammo',
        materials: [
            { name: 'gunpowder', quantity: 2 },
            { name: 'lead_ingot', quantity: 2 },
            { name: 'bullet_casings', quantity: 10 }
        ],
        result: { name: 'smg_ammo', quantity: 30 }
    },
    {
        tableType: 'general',
        label: 'Combat Pistol',
        description: 'Pistol de lupta compact si fiabil.',
        image: '/assets/items/WEAPON_COMBATPISTOL.webp',
        time: 20000,
        craftCost: 4500,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 3 },
            { name: 'mechanical_components', quantity: 1 },
            { name: 'rubber_parts', quantity: 1 }
        ],
        result: { name: 'weapon_combatpistol', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Pistol .50',
        description: 'Pistol greu cu putere mare de oprire.',
        image: '/assets/items/WEAPON_PISTOL50.webp',
        time: 25000,
        craftCost: 6500,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 5 },
            { name: 'mechanical_components', quantity: 2 }
        ],
        result: { name: 'weapon_pistol50', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Navy Revolver',
        description: 'Revolver puternic, precis si greu de controlat.',
        image: '/assets/items/WEAPON_NAVYREVOLVER.webp',
        time: 28000,
        craftCost: 7800,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 5 },
            { name: 'mechanical_components', quantity: 2 },
            { name: 'rubber_parts', quantity: 1 }
        ],
        result: { name: 'weapon_navyrevolver', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Machine Pistol (Tec-9)',
        description: 'Pistol automat compact, eficient la distanta scurta.',
        image: '/assets/items/WEAPON_MACHINEPISTOL.webp',
        time: 32000,
        craftCost: 9800,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 5 },
            { name: 'mechanical_components', quantity: 3 },
            { name: 'rubber_parts', quantity: 2 }
        ],
        result: { name: 'weapon_machinepistol', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Double-Barrel Shotgun',
        description: 'Shotgun cu doua tevi, puternic la distanta mica.',
        image: '/assets/items/WEAPON_DBSHOTGUN.webp',
        time: 30000,
        craftCost: 8200,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 4 },
            { name: 'mechanical_components', quantity: 1 },
            { name: 'scanduri', quantity: 3 }
        ],
        result: { name: 'weapon_dbshotgun', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Micro SMG',
        description: 'SMG compact, rapid si usor de manevrat.',
        image: '/assets/items/WEAPON_MICROSMG.webp',
        time: 30000,
        craftCost: 9000,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 4 },
            { name: 'mechanical_components', quantity: 2 },
            { name: 'rubber_parts', quantity: 1 }
        ],
        result: { name: 'weapon_microsmg', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'SMG',
        description: 'Arma automata de calibru mic.',
        image: '/assets/items/WEAPON_SMG.webp',
        time: 40000,
        craftCost: 11500,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 5 },
            { name: 'mechanical_components', quantity: 3 },
            { name: 'rubber_parts', quantity: 2 }
        ],
        result: { name: 'weapon_smg', quantity: 1 }
    },
    {
        tableType: 'general',
        label: 'Assault Rifle',
        description: 'Rifle de asalt pentru lupte la distanta medie.',
        image: '/assets/items/WEAPON_ASSAULTRIFLE.webp',
        time: 60000,
        craftCost: 16000,
        category: 'weapon',
        materials: [
            { name: 'steel_ingot', quantity: 7 },
            { name: 'mechanical_components', quantity: 4 },
            { name: 'scanduri', quantity: 2 }
        ],
        result: { name: 'weapon_assaultrifle', quantity: 1 }
    }
];

const CRAFTING_REQUIRED_MATERIALS = new Set<string>(
    craftingRecipesSeed.flatMap((recipe) => recipe.materials.map((material) => material.name))
);

function getSeedWeight(item: SeedItem): number {
    if (!CRAFTING_REQUIRED_MATERIALS.has(item.name)) {
        return item.weight;
    }

    return Number((item.weight / 5).toFixed(4));
}

export async function seedFoodAndDrinkItems() {
    console.log('[Seed] Seeding food & drink items...');

    for (const item of [...foodAndDrinkItems, ...tuningTickets, ...craftingMaterials]) {
        try {
            const seededWeight = getSeedWeight(item);

            const [seededItem, created] = await Item.findOrCreate({
                where: { name: item.name },
                defaults: {
                    name: item.name,
                    label: item.label,
                    weight: seededWeight,
                    stackable: true,
                    usable: item.type === 'food' || item.type === 'drink' || FORCE_USABLE_ITEMS.has(item.name),
                    maxStack: RAW_MATERIAL_ITEMS.has(item.name) ? 999 : 10,
                    description: item.description,
                    durability: 100,
                    shouldDecrease: false,
                    durabilityDecrease: 0,
                    type: item.type,
                    foodReward: item.foodReward,
                    drinkReward: item.drinkReward
                }
            });

            const currentWeight = Number(seededItem.getDataValue('weight') || 0);
            const currentUsable = Boolean(seededItem.getDataValue('usable'));

            if (!created && CRAFTING_REQUIRED_MATERIALS.has(item.name) && currentWeight !== seededWeight) {
                await seededItem.update({ weight: seededWeight });
            }

            if (!created && FORCE_USABLE_ITEMS.has(item.name) && !currentUsable) {
                await seededItem.update({ usable: true });
            }
        } catch (err) {
            console.error(`[Seed] Error seeding item ${item.name}:`, err);
        }
    }

    console.log(`[Seed] Finished seeding ${foodAndDrinkItems.length + tuningTickets.length + craftingMaterials.length} food, drink and material items.`);
}

import { AlphaNetItem } from "./models/AlphaNetItems";

export async function seedAlphaNetItems() {
    const defaultAlphaItems = [
        { item_id: 'weedbud_3', label: 'Weed Bud', seller: 'GreenThumb', description: 'High quality buds straight from the greenhouse. Good relaxant.', price: 200, category: 'drugs' },

        { item_id: 'gpu_rtx_2050', label: 'NVIDIA GTX 1060', seller: 'MineCo', description: 'Entry-level mining GPU.', price: 2500, category: 'pc_pieces' },
        { item_id: 'gpu_rtx_3050', label: 'NVIDIA RTX 3050', seller: 'MineCo', description: 'Modern starting logic board.', price: 8000, category: 'pc_pieces' },
        { item_id: 'gpu_rtx_4050', label: 'NVIDIA RTX 4050', seller: 'MineCo', description: 'High efficiency computational unit.', price: 18000, category: 'pc_pieces' },
    ];

    console.log('[Seed] Seeding AlphaNet items...');
    for (const item of defaultAlphaItems) {
        try {
            await AlphaNetItem.findOrCreate({
                where: { item_id: item.item_id },
                defaults: item
            });
        } catch (err) {
            console.error(`[Seed] Error seeding alphanet item ${item.item_id}:`, err);
        }
    }
    console.log(`[Seed] Finished seeding ${defaultAlphaItems.length} AlphaNet items.`);
}

export async function seedCraftingRecipes() {
    console.log('[Seed] Seeding crafting recipes...');

    for (const recipe of craftingRecipesSeed) {
        try {
            const isWeapon = recipe.category === 'weapon';

            const [seededItem, created] = await Item.findOrCreate({
                where: { name: recipe.result.name },
                defaults: {
                    name: recipe.result.name,
                    label: recipe.label,
                    weight: isWeapon ? 2.0 : 0.05,
                    stackable: !isWeapon,
                    usable: true,
                    maxStack: isWeapon ? 1 : 999,
                    description: recipe.description,
                    durability: 100,
                    shouldDecrease: false,
                    durabilityDecrease: 0,
                    type: 'item',
                    foodReward: 0,
                    drinkReward: 0,
                    price: recipe.craftCost
                }
            });

            const currentUsable = Boolean(seededItem.getDataValue('usable'));
            if (!created && !currentUsable) {
                await seededItem.update({ usable: true });
            }
        } catch (err) {
            console.error(`[Seed] Error seeding crafting result item ${recipe.result.name}:`, err);
        }
    }

    for (const recipe of craftingRecipesSeed) {
        try {
            const materials = recipe.materials.map((material) => {
                const meta = materialMeta[material.name as keyof typeof materialMeta];

                return {
                    name: material.name,
                    label: meta?.label || material.name,
                    quantity: material.quantity,
                    image: meta?.image || `/assets/items/${material.name}.webp`
                };
            });

            const payload = {
                tableType: recipe.tableType,
                label: recipe.label,
                description: recipe.description,
                image: recipe.image,
                time: recipe.time,
                craftCost: recipe.craftCost,
                category: recipe.category,
                materials,
                result: recipe.result
            };

            const existing = await CraftingRecipe.findOne({
                where: {
                    tableType: recipe.tableType,
                    label: recipe.label
                }
            });

            if (existing) {
                await existing.update(payload);
            } else {
                await CraftingRecipe.create(payload as any);
            }
        } catch (err) {
            console.error(`[Seed] Error seeding crafting recipe ${recipe.label}:`, err);
        }
    }

    console.log(`[Seed] Finished seeding ${craftingRecipesSeed.length} crafting recipes.`);
}

import { clothItems } from '../inventory/clothitems';

export async function seedClothingItems() {
    console.log('[Seed] Seeding clothing items...');

    for (const item of clothItems) {
        // Extract base name from image path (e.g. "/assets/clothitems/component-6-187-0-adidasi-flite-black.png")
        // The regex captures everything after the last slash and before the dot.
        const match = item.Image.match(/\/([^\/]+)\.png$/);
        const itemName = match ? match[1] : `cloth_${item.Category.toLowerCase()}_${item.Drawableid}_${item.Textureid}`;

        // Support both singular and plural: component- or components-
        const componentMatch = itemName.match(/^components?-(\d+)-/);
        const propMatch = itemName.match(/^props?-(\d+)-/);

        let componentId = null;
        let propOrComponent = null;

        if (componentMatch) {
            componentId = parseInt(componentMatch[1]);
            propOrComponent = 'component';
        } else if (propMatch) {
            componentId = parseInt(propMatch[1]);
            propOrComponent = 'prop';
        }

        try {
            await Item.upsert({
                name: itemName,
                label: item.Name,
                weight: 0.5,
                stackable: false,
                usable: false,
                maxStack: 1,
                description: `Articol vestimentar: ${item.Category}`,
                durability: 100,
                shouldDecrease: false,
                durabilityDecrease: 0,
                type: 'clothing',
                foodReward: 0,
                drinkReward: 0,
                drawable: item.Drawableid,
                textureid: item.Textureid,
                componentid: componentId,
                price: item.Price || 100,
                propOrComponent: propOrComponent
            });
        } catch (err) {
            console.error(`[Seed] Error seeding clothing item ${itemName}:`, err);
        }
    }

    console.log(`[Seed] Finished seeding ${clothItems.length} clothing items.`);
}
