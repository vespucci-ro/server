import { Item } from "@/database/models/Items";

export interface ItemDefinition {
    name: string;
    label: string;
    weight: number;
    stackable: boolean;
    usable: boolean;
    description?: string;
    maxStack?: number;
    durability: number;
    shouldDecrease: boolean;
    durabilityDecrease: number;
    type: string;
    foodReward: number;
    drinkReward: number;
    propOrComponent?: string;
    componentid?: number;
    drawable?: number;
    textureid?: number;
}

export interface InventoryItem {
    id: string;
    name: string;
    quantity: number;
    metadata?: any;
}

const itemCache = new Map<string, ItemDefinition>();

export async function getItemDefinition(itemName: string): Promise<ItemDefinition | null> {
    if (itemCache.has(itemName)) {
        return itemCache.get(itemName)!;
    }

    const item = await Item.findOne({
        where: { name: itemName }
    });

    if (!item) return null;

    const itemData = item.get({ plain: true }) as ItemDefinition;
    itemCache.set(itemName, itemData);
    return itemData;
}

export async function createItem(itemName: string, quantity: number = 1, metadata: any = {}): Promise<InventoryItem | null> {
    const definition = await getItemDefinition(itemName);
    if (!definition) return null;

    return {
        id: generateItemId(),
        name: itemName,
        quantity: quantity,
        metadata: metadata
    };
}

export async function getAllItems(): Promise<ItemDefinition[]> {
    const items = await Item.findAll();
    return items.map(item => item.get({ plain: true }) as ItemDefinition);
}



let itemIdCounter = 1;
export function generateItemId(): string {
    return `item_${Date.now()}_${itemIdCounter++}`;
}
