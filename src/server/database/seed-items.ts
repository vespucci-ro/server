import { Item } from "./models/Items";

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

export async function seedFoodAndDrinkItems() {
    console.log('[Seed] Seeding food & drink items...');

    for (const item of [...foodAndDrinkItems, ...tuningTickets]) {
        try {
            await Item.findOrCreate({
                where: { name: item.name },
                defaults: {
                    name: item.name,
                    label: item.label,
                    weight: item.weight,
                    stackable: true,
                    usable: item.type === 'food' || item.type === 'drink',
                    maxStack: 10,
                    description: item.description,
                    durability: 100,
                    shouldDecrease: false,
                    durabilityDecrease: 0,
                    type: item.type,
                    foodReward: item.foodReward,
                    drinkReward: item.drinkReward
                }
            });
        } catch (err) {
            console.error(`[Seed] Error seeding item ${item.name}:`, err);
        }
    }

    console.log(`[Seed] Finished seeding ${foodAndDrinkItems.length + tuningTickets.length} food & drink items.`);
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
