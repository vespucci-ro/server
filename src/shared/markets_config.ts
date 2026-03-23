import { BLACKMARKET_ITEMS } from './blackmarket_config';

export interface MarketItem {
    name: string;
    label: string;
    description: string;
    price: number;
}

export interface MarketCategory {
    name: string;
    items: MarketItem[];
}

export interface MarketConfig {
    id: number;
    name: string;
    position: { x: number, y: number, z: number };
    blipSprite: number;
    blipColor: number;
    blipScale: number;
    markerColor: { r: number, g: number, b: number, a: number };
    categories: MarketCategory[];
}

// ── Shared item lists ──────────────────────────────────────
const foodItems: MarketItem[] = [
    { name: 'burger', label: 'Burger', description: 'Un burger suculent', price: 15 },
    { name: 'cheeseburger', label: 'Cheeseburger', description: 'Burger cu brânză topită', price: 18 },
    { name: 'hotdog', label: 'Hot Dog', description: 'Hot dog clasic', price: 10 },
    { name: 'margherita', label: 'Pizza Margherita', description: 'Pizza cu mozzarella și busuioc', price: 22 },
    { name: 'sandwich', label: 'Sandviș', description: 'Sandviș proaspăt', price: 12 },
    { name: 'burrito', label: 'Burrito', description: 'Burrito umplut cu carne și legume', price: 16 },
    { name: 'taco', label: 'Taco', description: 'Taco crocant cu carne', price: 10 },
    { name: 'donut', label: 'Gogoașă', description: 'Gogoașă dulce glazurată', price: 5 },
    { name: 'fries', label: 'Cartofi Prăjiți', description: 'Porție de cartofi prăjiți', price: 8 },
    { name: 'nuggets', label: 'Nuggets', description: 'Bucăți de pui pane', price: 12 },
    { name: 'kebab', label: 'Kebab', description: 'Kebab cu carne la grătar', price: 15 },
    { name: 'nachos', label: 'Nachos', description: 'Nachos cu sos', price: 9 },
    { name: 'pancakes', label: 'Clătite', description: 'Clătite pufoase cu sirop', price: 10 },
    { name: 'croissant', label: 'Croissant', description: 'Croissant cu unt', price: 7 },
    { name: 'bagel', label: 'Covrig', description: 'Covrig proaspăt', price: 6 },
    { name: 'apple_red', label: 'Măr Roșu', description: 'Un măr roșu crocant', price: 3 },
    { name: 'banana', label: 'Banană', description: 'O banană coaptă', price: 3 },
    { name: 'chocolate', label: 'Ciocolată', description: 'Tablă de ciocolată', price: 5 },
    { name: 'cookie', label: 'Fursec', description: 'Fursec cu ciocolată', price: 4 },
    { name: 'chips', label: 'Chips', description: 'Pungă de chips-uri', price: 4 },
    { name: 'muffin', label: 'Brioșă', description: 'Brioșă cu afine', price: 6 },
    { name: 'cupcake', label: 'Prăjitură', description: 'Prăjitură cu cremă', price: 6 },
    { name: 'cake_slice1', label: 'Felie de Tort', description: 'O felie de tort delicios', price: 8 },
    { name: 'lasagna', label: 'Lasagna', description: 'Lasagna cu carne și brânză', price: 20 },
    { name: 'noodles', label: 'Tăiței', description: 'Tăiței cu legume', price: 14 },
    { name: 'sushi', label: 'Sushi', description: 'Platou de sushi proaspăt', price: 18 },
    { name: 'steak', label: 'Friptură', description: 'Friptură la grătar', price: 30 },
    { name: 'chicken_breast', label: 'Piept de Pui', description: 'Piept de pui la grătar', price: 20 },
    { name: 'salad', label: 'Salată', description: 'Salată verde proaspătă', price: 8 },
    { name: 'bread', label: 'Pâine', description: 'Pâine proaspăt coaptă', price: 3 },
];

const drinkItems: MarketItem[] = [
    { name: 'water', label: 'Apă', description: 'Sticlă de apă minerală', price: 3 },
    { name: 'cola', label: 'Cola', description: 'Doză de cola rece', price: 5 },
    { name: 'ecola', label: 'eCola', description: 'Băutură răcoritoare eCola', price: 5 },
    { name: 'coffee', label: 'Cafea', description: 'Cafea fierbinte', price: 6 },
    { name: 'juice_apple', label: 'Suc de Mere', description: 'Suc natural de mere', price: 6 },
    { name: 'juice_grape', label: 'Suc de Struguri', description: 'Suc natural de struguri', price: 6 },
    { name: 'lemonade', label: 'Limonadă', description: 'Limonadă proaspătă', price: 5 },
    { name: 'milk', label: 'Lapte', description: 'Sticlă de lapte proaspăt', price: 4 },
    { name: 'beer', label: 'Bere', description: 'Doză de bere rece', price: 8 },
    { name: 'champagne', label: 'Șampanie', description: 'Sticlă de șampanie', price: 25 },
    { name: 'sprunk', label: 'Sprunk', description: 'Băutură răcoritoare Sprunk', price: 5 },
    { name: 'icedcoffee', label: 'Cafea Rece', description: 'Cafea rece cu gheață', price: 7 },
    { name: 'energy_drink', label: 'Energizant', description: 'Băutură energizantă', price: 8 },
    { name: 'smoothie', label: 'Smoothie', description: 'Smoothie de fructe', price: 7 },
    { name: 'cocacola', label: 'Coca-Cola', description: 'Doză de Coca-Cola', price: 5 },
];

const electronicsItems: MarketItem[] = [
    { name: 'phone', label: 'Telefon', description: 'Telefon mobil', price: 2000 },
    { name: 'radio2', label: 'Statie Radio', description: 'Statie Radio', price: 3000 },
    //radio2
];

const medicalItems: MarketItem[] = [
    { name: 'bandage', label: 'Bandaj', description: 'Bandaj pentru răni', price: 300 },
];

const gratarItems: MarketItem[] = [
    { name: 'saccarbuni', label: 'Sac de Carbuni', description: 'Sac de carbuni pentru grătar', price: 300 },
];

const mecanicItems: MarketItem[] = [
    { name: 'toolbox', label: 'Kit de Reparații', description: 'Kit de reparații pentru vehicule', price: 4000 },
    { name: 'kevlar_fibre', label: 'Fibra Kevlar', description: 'Fibra rezistenta pentru echipamente de protectie.', price: 120 },
    { name: 'industrial_rope', label: 'Franghie Industriala', description: 'Franghie industriala pentru asamblare si crafting.', price: 70 },
];
const funItems: MarketItem[] = [
    { name: 'dices', label: 'Zaruri', description: 'Zaruri pentru jocuri', price: 100 },
];

function makeCategories(): MarketCategory[] {
    return [
        { name: "Mâncare", items: [...foodItems] },
        { name: "Băuturi", items: [...drinkItems] },
        { name: "Medical", items: [...medicalItems] },
        { name: "Mecanic", items: [...mecanicItems] },
        { name: "Distractie", items: [...funItems] },
        { name: "Gratar", items: [...gratarItems] },
    ];
}

function makeDigitalDenCategories(): MarketCategory[] {
    return [
        { name: "Electronice", items: [...electronicsItems] }
    ];
}

function makeMiningMarketCategories(): MarketCategory[] {
    return [
        {
            name: "Unelte",
            items: [
                { name: 'pickaxe', label: 'Tarnacop', description: 'Unealta necesara pentru minerit.', price: 500 }
            ]
        }
    ];
}

function makeBlackMarketCategories(): MarketCategory[] {
    return [
        {
            name: 'Black Market',
            items: BLACKMARKET_ITEMS.map((item) => ({
                name: item.name,
                label: item.label,
                description: item.description,
                price: item.price
            }))
        }
    ];
}

export const MarketsConfig: MarketConfig[] = [
    // --- 24/7 & Gas Stations (Los Santos & Blaine County) ---
    {
        id: 1,
        name: "Magazin 24/7",
        position: { x: 25.74, y: -1347.36, z: 29.5 }, // Innocence Blvd
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 2,
        name: "Magazin 24/7",
        position: { x: -48.52, y: -1757.51, z: 29.42 }, // Grove Street
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 3,
        name: "Magazin 24/7",
        position: { x: 1163.37, y: -323.8, z: 69.21 }, // Mirror Park
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 4,
        name: "Magazin 24/7",
        position: { x: 373.88, y: 325.89, z: 103.57 }, // Clinton Ave / Vinewood
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 5,
        name: "Magazin 24/7",
        position: { x: -1222.92, y: -906.98, z: 12.33 }, // Burger Shot / Vespucci
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 6,
        name: "Magazin 24/7",
        position: { x: -2968.24, y: 390.91, z: 15.04 }, // Great Ocean Hwy (Banham Canyon)
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 7,
        name: "Magazin 24/7",
        position: { x: -3038.94, y: 585.95, z: 7.91 }, // Chumash
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 8,
        name: "Magazin 24/7",
        position: { x: -3241.93, y: 1001.46, z: 12.83 }, // Route 1 Gas Station
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 9,
        name: "Magazin 24/7",
        position: { x: 1729.22, y: 6414.13, z: 35.04 }, // Paleto Bay (North)
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 10,
        name: "Magazin 24/7",
        position: { x: 1698.39, y: 4924.4, z: 42.06 }, // Grapeseed
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 11,
        name: "Magazin 24/7",
        position: { x: 1961.46, y: 3740.67, z: 32.34 }, // Sandy Shores (Main)
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 12,
        name: "Magazin 24/7",
        position: { x: 2678.92, y: 3280.67, z: 55.24 }, // Park View / Route 68
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 13,
        name: "Magazin 24/7",
        position: { x: 2557.46, y: 382.28, z: 108.62 }, // Palomino Fwy
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 14,
        name: "Magazin 24/7",
        position: { x: 547.43, y: 2671.71, z: 42.16 }, // Route 68 (Harmony)
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 15,
        name: "Magazin 24/7",
        position: { x: -1820.52, y: 792.52, z: 138.11 }, // Banham Canyon Dr (Liquor)
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 16,
        name: "Magazin 24/7",
        position: { x: -707.67, y: -914.22, z: 19.22 }, // Little Seoul
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 17,
        name: "Magazin 24/7",
        position: { x: -1487.55, y: -379.11, z: 40.16 }, // Morningwood Blvd
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 18,
        name: "Magazin 24/7",
        position: { x: 1135.81, y: -982.28, z: 46.42 }, // El Burro Heights
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },

    // --- Nightclubs (Functioning as Markets) ---
    {
        id: 19,
        name: "Magazin 24/7",
        position: { x: -1388.0, y: -616.0, z: 30.0 }, // Bahama Mamas
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 20,
        name: "Magazin 24/7",
        position: { x: 129.0, y: -1299.0, z: 29.0 }, // Vanilla Unicorn
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 21,
        name: "Magazin 24/7",
        position: { x: 757.0, y: -1332.0, z: 27.0 }, // La Mesa Nightclub
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 22,
        name: "Magazin 24/7",
        position: { x: 346.0, y: -978.0, z: 29.0 }, // Mission Row Nightclub
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 23,
        name: "Magazin 24/7",
        position: { x: -1604.0, y: -3012.0, z: 13.0 }, // LSIA Nightclub
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 24,
        name: "Magazin 24/7",
        position: { x: -1175.0, y: -1152.0, z: 5.0 }, // Vespucci Canals Nightclub
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    {
        id: 25,
        name: "Magazin 24/7",
        position: { x: -676.0, y: 575.0, z: 145.0 }, // West Vinewood Nightclub
        blipSprite: 52,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeCategories()
    },
    //{x: -656.8153686523438, y: -857.4747314453125, z: 24.490036010742188, h: 179.2158660888672}
    {
        id: 26,
        name: "Magazin DigitalDen",
        position: { x: -656.8153686523438, y: -857.4747314453125, z: 24.490036010742188 }, // Vespucci Canals Nightclub
        blipSprite: 521,
        blipColor: 50,
        blipScale: 0.8,
        markerColor: { r: 46, g: 204, b: 113, a: 100 },
        categories: makeDigitalDenCategories()
    },
    {
        id: 27,
        name: "Magazin Miner",
        position: { x: 2938.21044921875, y: 2786.6005859375, z: 39.82878112792969 },
        blipSprite: 52,
        blipColor: 5,
        blipScale: 0.8,
        markerColor: { r: 255, g: 165, b: 0, a: 100 },
        categories: makeMiningMarketCategories()
    },
    {
        id: 28,
        name: "Mafia Black Market",
        position: { x: 1554.2314453125, y: 3600.158203125, z: 38.77516555786133 },
        blipSprite: 0,
        blipColor: 0,
        blipScale: 0.8,
        markerColor: { r: 170, g: 20, b: 20, a: 110 },
        categories: makeBlackMarketCategories()
    }
];
