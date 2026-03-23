import { Inventory } from "@/database/models/Inventory";
import { VehicleInventory } from "@/database/models/VehicleInventory";
import { Chest } from "@/database/models/Chest";
import { createItem, getItemDefinition, generateItemId } from "./items";
import { Core } from "@/core";

export const PlayerInventories = new Map<number, any>();
export const VehicleInventories = new Map<string, any>();
export const PermanentChests = new Map<string, any>();
export const TemporaryChests = new Map<string, any>();

// Usable items registry
type ItemUseCallback = (player: PlayerMp, item: InventoryItem) => void | Promise<void>;
const UsableItems = new Map<string, ItemUseCallback>();
const weaponCooldowns = new Map<number, number>(); // Player ID -> Timestamp

export interface InventoryItem {
    id: string;
    name: string;
    label: string;
    quantity: number;
    weight: number;
    image: string;
    description?: string;
    metadata?: any;
    stackable: boolean;
    usable: boolean;
    maxStack?: number;
    slot?: number; // Added slot property for sparse storage
}

export class InventoryManager {
    // Helper to cleanup fast slots for an item
    private static cleanupFastSlots(inventory: any, itemId: string): boolean {
        if (!inventory || !inventory.fastSlots) return false;
        let changed = false;
        for (const slotNum in inventory.fastSlots) {
            if (inventory.fastSlots[slotNum] === itemId) {
                delete inventory.fastSlots[slotNum];
                changed = true;
            }
        }
        return changed;
    }

    private static syncFastSlots(inventory: any, slot: number) {
        if (!inventory || !inventory.fastSlots) return;
        // Slots 250-256 map to fast-slots 0-6
        if (slot >= 250 && slot <= 256) {
            const fastSlotId = slot - 250;
            const item = inventory.items[slot];
            if (item && item.id) {
                inventory.fastSlots[fastSlotId] = item.id;
                inventory.fastSlots[fastSlotId.toString()] = item.id;
            } else {
                delete inventory.fastSlots[fastSlotId];
                delete inventory.fastSlots[fastSlotId.toString()];
            }
        }
    }

    // Helper to serialize inventory for DB (remove nulls, add slot)
    private static serializeInventory(items: any[]): any[] {
        return items
            .map((item, index) => {
                if (!item) return null;
                return { ...item, slot: index };
            })
            .filter((item) => item !== null);
    }

    // Helper to deserialize inventory from DB (restore nulls based on slots)
    private static deserializeInventory(items: any[], maxSlots: number): any[] {
        const result = new Array(maxSlots).fill(null);
        if (!Array.isArray(items)) return result;

        items.forEach((item, index) => {
            if (!item) return;

            // Ensure consistent ID for fast slots
            if (!item.id) {
                item.id = generateItemId();
                console.log(`[INVENTORY] Assigned missing ID ${item.id} to item ${item.name}`);
            }

            if (typeof item.slot === 'number') {
                if (item.slot >= 0 && item.slot < maxSlots) {
                    result[item.slot] = item;
                }
            } else {
                // Legacy fallback: use array index
                if (index < maxSlots) {
                    result[index] = item;
                }
            }
        });

        return result;
    }

    static async loadPlayerInventory(player: PlayerMp): Promise<any> {
        const rgscid = parseInt(player.rgscId);

        if (PlayerInventories.has(rgscid)) {
            return PlayerInventories.get(rgscid);
        }

        let inventory = await Inventory.findOne({
            where: { rgscid: rgscid }
        });

        if (!inventory) {
            try {
                inventory = await Inventory.create({
                    rgscid: rgscid,
                    items: [],
                    fastSlots: {},
                    maxWeight: 50.0
                });
            } catch (createError: any) {
                const isUnique = createError?.name === 'SequelizeUniqueConstraintError';
                if (!isUnique) {
                    throw createError;
                }

                // Race-safe retry: another async join flow created inventory first.
                inventory = await Inventory.findOne({ where: { rgscid: rgscid } });
                if (!inventory) {
                    throw createError;
                }
            }
        }

        const inventoryData = inventory.get({ plain: true });
        // Deserialize items - Use 300 to support clothing virtual slots and fast slots
        inventoryData.items = this.deserializeInventory(inventoryData.items, 300);
        if (inventoryData.items.length < 300) inventoryData.items.length = 300;

        PlayerInventories.set(rgscid, inventoryData);
        return inventoryData;
    }

    static async savePlayerInventory(player: PlayerMp): Promise<void> {
        const rgscid = parseInt(player.rgscId);
        const inventoryData = PlayerInventories.get(rgscid);

        if (!inventoryData) return;

        // Synchronous ammo poll prior to any asynchronous destruction
        try {
            if (mp.players.exists(player)) {
                for (const item of inventoryData.items) {
                    if (item && item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
                        try {
                            const weaponHash = mp.joaat(item.name);
                            const currentAmmo = player.getWeaponAmmo(weaponHash);
                            item.metadata.ammo = currentAmmo;
                        } catch (e) {}
                    }
                }
            }
        } catch (e) {}

        // Only update the fields that should be saved (exclude id, createdAt, updatedAt, etc.)
        const dataToSave = {
            items: this.serializeInventory(inventoryData.items),
            fastSlots: inventoryData.fastSlots || {},
            equippedWeapons: inventoryData.equippedWeapons || []
        };

        await Inventory.update(dataToSave, {
            where: { rgscid: rgscid }
        });
    }

    static getPlayerInventory(player: PlayerMp): any {
        const rgscid = parseInt(player.rgscId);
        return PlayerInventories.get(rgscid);
    }

    static async updatePlayerInventory(player: PlayerMp, inventoryData: any): Promise<void> {
        const { Core } = await import('@/core');
        const rgscid = parseInt(player.rgscId);
        PlayerInventories.set(rgscid, inventoryData);
        Core.ConsoleLog(`[INVENTORY] Updating inventory for ${player.name} (${rgscid})`);

        // Enrich inventory for client
        const enrichedInventory = await this.enrichInventoryForClient(inventoryData);
        Core.ConsoleLog(`[INVENTORY] Enriched ${enrichedInventory.items.filter((i: any) => i).length} items`);

        player.call('Inventory:Update', [JSON.stringify(enrichedInventory)]);
        Core.ConsoleLog('[INVENTORY] Sent Inventory:Update to client');

        // Save to database immediately
        await this.savePlayerInventory(player);
        Core.ConsoleLog('[INVENTORY] Saved to database');
    }

    static async unequipAllWeapons(player: PlayerMp): Promise<void> {
        const inventory = await this.loadPlayerInventory(player);
        if (!inventory || !inventory.items) return;

        let changed = false;
        for (const item of inventory.items) {
            if (item && item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
                item.metadata.equipped = false;
                changed = true;
            }
        }

        if (changed) {
            await this.updatePlayerInventory(player, inventory);
        }
    }

    static async saveEquippedWeaponAmmo(player: PlayerMp): Promise<void> {
        const { Core } = await import('@/core');
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return;

        for (const item of inventory.items) {
            if (item && item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
                const weaponHash = mp.joaat(item.name);
                const currentAmmo = player.getWeaponAmmo(weaponHash);
                if (!item.metadata) item.metadata = {};
                item.metadata.ammo = currentAmmo;
                Core.ConsoleLog(`[INVENTORY] saveEquippedWeaponAmmo: Saved ${currentAmmo} ammo for ${item.name} on death.`);
            }
        }

        await this.updatePlayerInventory(player, inventory);
    }

    static async restoreWeapons(player: PlayerMp): Promise<void> {
        const { Core } = await import('@/core');
        // Ensure inventory is loaded
        let inventory = this.getPlayerInventory(player);
        if (!inventory) {
            inventory = await this.loadPlayerInventory(player);
        }

        if (!inventory) {
            Core.ConsoleLog(`[INVENTORY] No inventory found for player ${player.name} to restore weapons.`);
            return;
        }

        // Clear current weapons first
        player.removeAllWeapons();

        // Initialize weapon components structure
        if (!(player as any).__weaponComponents) (player as any).__weaponComponents = {};
        const store = (player as any).__weaponComponents as Record<number, Set<string>>;

        for (const item of inventory.items) {
            if (item && item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
                const weaponHash = mp.joaat(item.name);
                const ammo = item.metadata.ammo !== undefined ? item.metadata.ammo : 0;

                Core.ConsoleLog(`[INVENTORY] Restoring equipped weapon ${item.name} for ${player.name}. Ammo: ${ammo}`);
                player.giveWeapon(weaponHash, 1);
                player.setWeaponAmmo(weaponHash, ammo);

                // Restore weapon attachments to server-side structure
                if (item.metadata.components && Array.isArray(item.metadata.components) && item.metadata.components.length > 0) {
                    Core.ConsoleLog(`[INVENTORY] Restoring ${item.metadata.components.length} attachments for ${item.name}`);
                    store[weaponHash] = new Set(item.metadata.components);

                    // Only set variable if this is the current weapon
                    if (player.weapon === weaponHash) {
                        player.setVariable("currentWeaponComponents", item.metadata.components.join("|"));
                    }
                }
            }
        }
    }

    static async addItem(player: PlayerMp, itemName: string, quantity: number = 1, metadata: any = {}): Promise<boolean> {
        const { Core } = await import('@/core');
        Core.ConsoleLog(`[INVENTORY] addItem called - Player: ${player.name}, Item: ${itemName}, Qty: ${quantity}`);

        const inventory = this.getPlayerInventory(player);
        if (!inventory) {
            Core.ConsoleLog('[INVENTORY] No inventory found for player');
            return false;
        }
        Core.ConsoleLog('[INVENTORY] Player inventory found');

        const itemDef = await getItemDefinition(itemName);
        if (!itemDef) {
            Core.ConsoleLog(`[INVENTORY] Item definition not found for: ${itemName}`);
            return false;
        }
        Core.ConsoleLog(`[INVENTORY] Item definition found: ${itemDef.label}`);

        // Calculate total weight with item definition
        const totalWeight = await this.calculateTotalWeight(inventory.items);
        const newWeight = itemDef.weight * quantity;
        Core.ConsoleLog(`[INVENTORY] Weight check - Current: ${totalWeight}, New: ${newWeight}, Max: ${inventory.maxWeight}`);

        if (totalWeight + newWeight > inventory.maxWeight) {
            Core.ConsoleLog('[INVENTORY] Inventory full (weight limit)');
            return false;
        }

        const isWeapon = itemName.startsWith('weapon_');
        const isStackable = isWeapon ? false : itemDef.stackable;

        if (isStackable) {
            Core.ConsoleLog('[INVENTORY] Item is stackable, checking for existing stack');
            // Find existing item with same name and metadata
            const existingItem = inventory.items.find((item: any) =>
                item && item.name === itemName && JSON.stringify(item.metadata || {}) === JSON.stringify(metadata)
            );

            if (existingItem) {
                Core.ConsoleLog(`[INVENTORY] Found existing stack with ${existingItem.quantity} items`);
                const maxStack = itemDef.maxStack || 999999;
                const canAdd = Math.min(quantity, maxStack - existingItem.quantity);
                existingItem.quantity += canAdd;
                Core.ConsoleLog(`[INVENTORY] Added ${canAdd} to existing stack, new quantity: ${existingItem.quantity}`);

                if (canAdd < quantity) {
                    Core.ConsoleLog('[INVENTORY] Could not add all items (stack limit reached)');
                    return false;
                }
            } else {
                Core.ConsoleLog('[INVENTORY] No existing stack found, creating new item');
                const newItem = await createItem(itemName, quantity, metadata);
                if (!newItem) {
                    Core.ConsoleLog('[INVENTORY] Failed to create item');
                    return false;
                }

                // Find first empty slot (only 0-41 for regular inventory)
                const emptySlotIndex = inventory.items.findIndex((slot: any, idx: number) => !slot && idx < 42);
                if (emptySlotIndex !== -1) {
                    inventory.items[emptySlotIndex] = newItem;
                    Core.ConsoleLog(`[INVENTORY] Added to empty slot ${emptySlotIndex}`);
                } else {
                    Core.ConsoleLog('[INVENTORY] No empty slot available (0-41) for stackable item');
                    return false;
                }
            }
        } else {
            Core.ConsoleLog('[INVENTORY] Item is not stackable, creating individual items');
            // Non-stackable items
            for (let i = 0; i < quantity; i++) {
                const newItem = await createItem(itemName, 1, metadata);
                if (!newItem) {
                    Core.ConsoleLog(`[INVENTORY] Failed to create item ${i + 1}`);
                    return false;
                }

                const emptySlotIndex = inventory.items.findIndex((slot: any, idx: number) => !slot && idx < 42);
                if (emptySlotIndex !== -1) {
                    inventory.items[emptySlotIndex] = newItem;
                } else {
                    Core.ConsoleLog('[INVENTORY] No empty slot available (0-41) for non-stackable item');
                    return false;
                }
            }
            Core.ConsoleLog(`[INVENTORY] Created ${quantity} non-stackable items`);
        }

        Core.ConsoleLog('[INVENTORY] Updating player inventory...');
        await this.updatePlayerInventory(player, inventory);
        Core.ConsoleLog('[INVENTORY] addItem completed successfully');
        return true;
    }

    static async removeItem(player: PlayerMp, itemIdOrName: string, quantity: number = 1): Promise<boolean> {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        let remainingToRemove = quantity;

        // Loop to handle multiple stacks if necessary
        while (remainingToRemove > 0) {
            // Try to find by ID first, then by name
            let itemIndex = inventory.items.findIndex((item: InventoryItem) => item && item.id === itemIdOrName);
            if (itemIndex === -1) {
                itemIndex = inventory.items.findIndex((item: InventoryItem) => item && item.name === itemIdOrName);
            }

            if (itemIndex === -1) break; // No more items found

            const item = inventory.items[itemIndex];
            const canTake = Math.min(item.quantity, remainingToRemove);

            if (item.quantity > canTake) {
                item.quantity -= canTake;
                remainingToRemove -= canTake;
            } else {
                remainingToRemove -= item.quantity;
                inventory.items[itemIndex] = null;
                this.cleanupFastSlots(inventory, item.id);
            }
        }

        const success = remainingToRemove === 0;
        if (success || remainingToRemove < quantity) {
            await this.updatePlayerInventory(player, inventory);
        }
        
        return success;
    }

    static hasItem(player: PlayerMp, itemName: string, quantity: number = 1): boolean {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        const items = inventory.items.filter((item: InventoryItem) => item && item.name === itemName);
        const totalQuantity = items.reduce((sum: number, item: InventoryItem) => sum + item.quantity, 0);

        return totalQuantity >= quantity;
    }

    static async getItem(player: PlayerMp, itemId: string): Promise<any | null> {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return null;

        const item = inventory.items.find((i: any) => i && i.id === itemId);
        if (!item) return null;

        // Enrich item with definition data
        const itemDef = await getItemDefinition(item.name);
        if (!itemDef) return null;

        return {
            ...item,
            label: itemDef.label,
            weight: itemDef.weight,
            stackable: itemDef.stackable,
            usable: itemDef.usable,
            description: item.metadata?.description || itemDef.description,
            maxStack: itemDef.maxStack
        };
    }

    static async updateItemMetadata(player: PlayerMp, itemId: string, metadata: any): Promise<boolean> {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        const item = inventory.items.find((i: any) => i && i.id === itemId);
        if (!item) return false;

        item.metadata = metadata;
        await this.updatePlayerInventory(player, inventory);
        return true;
    }

    static async calculateTotalWeight(items: any[]): Promise<number> {
        let total = 0;
        for (const item of items) {
            if (item) {
                const itemDef = await getItemDefinition(item.name);
                if (itemDef) {
                    total += itemDef.weight * item.quantity;
                }
            }
        }
        return total;
    }

    static async moveItem(player: PlayerMp, fromSlot: number, toSlot: number): Promise<boolean> {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        if (!Number.isInteger(fromSlot) || !Number.isInteger(toSlot)) return false;
        if (fromSlot < 0 || toSlot < 0) return false;

        // Expansion: Inventory slots run 0-41 (42 total). 
        // ClothingLeft slots map to 100-106. ClothingRight slots map to 200-206. 
        // We ensure array can handle up to 300 to store equipped state.
        if (fromSlot >= 300 || toSlot >= 300) return false;

        // Ensure array is large enough to hold virtual slots
        if (inventory.items.length < 300) {
            inventory.items.length = 300;
        }

        const fromItem = inventory.items[fromSlot];
        const toItem = inventory.items[toSlot];

        if (!fromItem) return false;

        // Stacking logic
        if (toItem && fromItem.name === toItem.name) {
            const itemDef = await getItemDefinition(fromItem.name);
            if (itemDef && itemDef.stackable) {
                const maxStack = itemDef.maxStack || 999;
                const canAdd = maxStack - toItem.quantity;

                if (canAdd > 0) {
                    const toAdd = Math.min(canAdd, fromItem.quantity);
                    toItem.quantity += toAdd;
                    fromItem.quantity -= toAdd;

                    if (fromItem.quantity <= 0) {
                        inventory.items[fromSlot] = null;
                        this.cleanupFastSlots(inventory, fromItem.id);
                    }

                    await this.updatePlayerInventory(player, inventory);
                    return true;
                }
            }
        }

        // Default: Swap items
        inventory.items[fromSlot] = toItem || null;
        inventory.items[toSlot] = fromItem || null;

        // Cleanup any old fast-slot associations for these items before re-syncing
        if (fromItem) this.cleanupFastSlots(inventory, fromItem.id);
        if (toItem) this.cleanupFastSlots(inventory, toItem.id);

        // Sync fast slots if either slot is in the reserved range
        this.syncFastSlots(inventory, fromSlot);
        this.syncFastSlots(inventory, toSlot);

        await this.updatePlayerInventory(player, inventory);
        return true;
    }

    static async splitItem(player: PlayerMp, itemId: string, amount: number): Promise<boolean> {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        const itemIndex = inventory.items.findIndex((item: any) => item && item.id === itemId);
        if (itemIndex === -1) return false;

        const item = inventory.items[itemIndex];
        const itemDef = await getItemDefinition(item.name);

        if (!itemDef || !itemDef.stackable || item.quantity <= amount) return false;

        item.quantity -= amount;
        const newItem = await createItem(item.name, amount, item.metadata);
        if (!newItem) return false;

        const emptySlot = inventory.items.findIndex((slot: any) => !slot);
        if (emptySlot !== -1) {
            inventory.items[emptySlot] = newItem;
        } else {
            return false;
        }

        await this.updatePlayerInventory(player, inventory);
        return true;
    }

    static async enrichInventoryForClient(inventory: any): Promise<any> {
        const enrichedItems = [];

        // Use standard for loop to track index
        for (let i = 0; i < inventory.items.length; i++) {
            const item = inventory.items[i];

            if (!item) {
                enrichedItems.push(null);
                continue;
            }

            const itemDef = await getItemDefinition(item.name);
            if (!itemDef) {
                enrichedItems.push(null);
                continue;
            }

            enrichedItems.push({
                ...item,
                slot: i, // Force slot to match index (0-based)
                label: itemDef.label,
                weight: itemDef.weight,
                stackable: itemDef.stackable,
                usable: itemDef.usable,
                description: item.metadata?.description || itemDef.description,
                maxStack: itemDef.maxStack,
                type: itemDef.type,
                propOrComponent: itemDef.propOrComponent,
                componentid: itemDef.componentid,
                drawable: itemDef.drawable,
                textureid: itemDef.textureid
            });
        }

        const currentWeight = await InventoryManager.calculateTotalWeight(inventory.items);

        return {
            ...inventory,
            items: enrichedItems,
            current_weight: currentWeight,
            max_weight: inventory.maxWeight
        };
    }

    static clearInventory(player: PlayerMp): void {
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return;

        inventory.items = [];
        inventory.fastSlots = {};
        this.updatePlayerInventory(player, inventory);
    }

    /**
     * Register a usable item with a callback that executes when the item is used
     * @param itemName - The name of the item (e.g., 'bandage', 'water')
     * @param callback - Function to execute when item is used
     */
    static registerUsableItem(itemName: string, callback: ItemUseCallback): void {
        UsableItems.set(itemName, callback);
    }

    /**
     * Use an item and execute its registered callback
     * @param player - The player using the item
     * @param item - The item being used
     * @returns true if item was used successfully, false otherwise
     */
    static async useItem(player: PlayerMp, item: InventoryItem): Promise<boolean> {
        if (item.name.startsWith('weapon_')) {
            return await this.handleWeaponUse(player, item);
        }

        if (item.name.endsWith('_ammo')) {
            return await this.handleAmmoUse(player, item);
        }

        const callback = UsableItems.get(item.name);
        const itemDef = await getItemDefinition(item.name);

        // If no callback AND not a food/drink item, reject
        if (!callback && (!itemDef || (itemDef.type !== 'food' && itemDef.type !== 'drink'))) {
            console.log(`[INVENTORY] No use callback registered for item: ${item.name}`);
            return false;
        }

        try {
            let pData = await Core.GetPlayerData(player);
            if (pData.isDead) {
                return false;
            }

            // Execute registered callback if any
            if (callback) {
                await callback(player, item);
            }

            // Handle Food / Drink consumption
            if (itemDef && (itemDef.type === 'food' || itemDef.type === 'drink')) {
                const currentHunger = pData.hunger !== undefined && pData.hunger !== null ? pData.hunger : 100;
                const currentThirst = pData.thirst !== undefined && pData.thirst !== null ? pData.thirst : 100;

                if (itemDef.type === 'food' && currentHunger >= 100) {
                    player.outputChatBox("!{red}Esti deja complet satul.");
                    return false;
                }

                if (itemDef.type === 'drink' && currentThirst >= 100) {
                    player.outputChatBox("!{red}Esti deja complet hidratat.");
                    return false;
                }

                // Play eat/drink animation (synced to nearby players)
                if (itemDef.type === 'food') {
                    mp.events.call('server:playSyncedAnimation', player, player.id,
                        'mp_player_inteat@burger', 'mp_player_int_eat_burger',
                        8.0, 8.0, 3000, 49, 0.0, false, false, false);
                } else {
                    mp.events.call('server:playSyncedAnimation', player, player.id,
                        'mp_player_intdrink', 'loop_bottle',
                        8.0, 8.0, 3000, 49, 0.0, false, false, false);
                }

                if (itemDef.type === 'food' && itemDef.foodReward > 0) {
                    pData.hunger = Math.min(100, currentHunger + itemDef.foodReward);
                }
                if (itemDef.type === 'drink' && itemDef.drinkReward > 0) {
                    pData.thirst = Math.min(100, currentThirst + itemDef.drinkReward);
                }

                await Core.SavePlayer(player, pData);
                await Core.SavePlayerToDatabase(player);

                // Notify client of updated values
                player.call('needs:update', [JSON.stringify({ hunger: pData.hunger, thirst: pData.thirst })]);

                // Remove 1 quantity of the consumed item
                await this.removeItem(player, item.id, 1);

                return true;
            }

            // Handle Durability Logic (non-food/drink items)
            if (itemDef && itemDef.shouldDecrease) {
                // Determine current durability (metadata overrides default)
                let currentDurability = item.metadata?.durability !== undefined ? item.metadata.durability : itemDef.durability;

                // Decrease durability
                currentDurability -= itemDef.durabilityDecrease;

                // Update metadata
                if (!item.metadata) item.metadata = {};
                item.metadata.durability = currentDurability;

                const { Core } = await import('@/core');
                Core.ConsoleLog(`[INVENTORY] Used ${item.name}. Durability: ${currentDurability}`);

                if (currentDurability <= 0) {
                    player.outputChatBox("The item broke.");
                    await this.removeItem(player, item.id, 1);
                } else {
                    // Update the item in the inventory (metadata change)
                    const inventory = this.getPlayerInventory(player);
                    const itemIndex = inventory.items.findIndex((i: any) => i && i.id === item.id);
                    if (itemIndex !== -1) {
                        inventory.items[itemIndex] = item;
                        await this.updatePlayerInventory(player, inventory);
                    }
                }
            }

            return true;
        } catch (error) {
            console.error(`[INVENTORY] Error using item ${item.name}:`, error);
            return false;
        }
    }

    static async handleWeaponUse(player: PlayerMp, item: InventoryItem): Promise<boolean> {
        const now = Date.now();
        const lastUse = weaponCooldowns.get(player.id) || 0;
        if (now - lastUse < 3000) {
            player.outputChatBox("Please wait before switching weapons again.");
            return false;
        }
        weaponCooldowns.set(player.id, now);

        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        // Find the actual item object in the inventory array to modify it
        const inventoryItem = inventory.items.find((i: any) => i && i.id === item.id);
        if (!inventoryItem) return false;

        // Check if THIS weapon is currently equipped
        if (inventoryItem.metadata && inventoryItem.metadata.equipped) {
            player.call('Inventory:PlayAnim', ['reaction@intimidation@1h', 'outro', 1500, 49]);
            await new Promise(r => setTimeout(r, 1500));
            if (!mp.players.exists(player)) return false;

            await this.unequipItem(player, inventoryItem);
            player.outputChatBox(`Unequipped ${item.label}`);
            return true;
        }

        // If NOT equipped, we want to equip it.
        // First, check if ANY other weapon is equipped and unequip it
        const equippedItem = inventory.items.find((i: any) => i && i.name.startsWith('weapon_') && i.metadata && i.metadata.equipped);

        if (equippedItem) {
            player.call('Inventory:PlayAnim', ['reaction@intimidation@1h', 'outro', 1500, 49]);
            await new Promise(r => setTimeout(r, 1500));
            if (!mp.players.exists(player)) return false;
            await this.unequipItem(player, equippedItem);
        }

        player.call('Inventory:PlayAnim', ['reaction@intimidation@1h', 'intro', 1500, 49]);
        await new Promise(r => setTimeout(r, 1500));
        if (!mp.players.exists(player)) return false;

        // Equip the new weapon
        const weaponHash = mp.joaat(inventoryItem.name);
        let ammoToLoad = inventoryItem.metadata && inventoryItem.metadata.ammo !== undefined ? inventoryItem.metadata.ammo : 0;

        // Give weapon - Enforce strict state
        const { Core } = await import('@/core');
        Core.ConsoleLog(`[INVENTORY] Equipping ${inventoryItem.name}. Loading Ammo: ${ammoToLoad}`);

        // Remove first to ensure no additive ammo
        player.removeWeapon(weaponHash);
        player.giveWeapon(weaponHash, 1); // Give with 1 ammo to ensure it exists
        player.setWeaponAmmo(weaponHash, ammoToLoad); // Force set correct ammo

        // Update metadata
        if (!inventoryItem.metadata) inventoryItem.metadata = {};
        inventoryItem.metadata.equipped = true;

        // Load weapon attachments if they exist
        if (inventoryItem.metadata.components && Array.isArray(inventoryItem.metadata.components)) {
            Core.ConsoleLog(`[INVENTORY] Loading ${inventoryItem.metadata.components.length} attachments for ${inventoryItem.name}`);

            // Store in server-side per-weapon structure
            if (!(player as any).__weaponComponents) (player as any).__weaponComponents = {};
            const store = (player as any).__weaponComponents as Record<number, Set<string>>;
            store[weaponHash] = new Set(inventoryItem.metadata.components);

            // Set player variable for client
            player.setVariable("currentWeaponComponents", inventoryItem.metadata.components.join("|"));
        } else {
            // No components, clear variable
            player.setVariable("currentWeaponComponents", "");
        }

        await this.updatePlayerInventory(player, inventory);
        player.outputChatBox(`Equipped ${item.label}`);
        return true;
    }

    static async unequipItem(player: PlayerMp, item: any): Promise<void> {
        const { Core } = await import('@/core');
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return;

        // Find the REAL item in inventory
        const inventoryItem = inventory.items.find((i: any) => i && i.id === item.id);
        if (!inventoryItem) {
            Core.ConsoleLog(`[INVENTORY] unequipItem: Item ${item.id} not found in inventory.`);
            return;
        }

        const weaponHash = mp.joaat(inventoryItem.name);
        const currentAmmo = player.getWeaponAmmo(weaponHash);

        Core.ConsoleLog(`[INVENTORY] Unequipping ${inventoryItem.name}. Current Ammo: ${currentAmmo}`);

        if (!inventoryItem.metadata) inventoryItem.metadata = {};
        inventoryItem.metadata.equipped = false;
        inventoryItem.metadata.ammo = currentAmmo;

        // Save weapon attachments
        const componentsData = player.getVariable("currentWeaponComponents");
        if (componentsData && typeof componentsData === 'string' && componentsData.length > 0) {
            inventoryItem.metadata.components = componentsData.split("|");
            Core.ConsoleLog(`[INVENTORY] Saved ${inventoryItem.metadata.components.length} attachments for ${inventoryItem.name}`);
        } else {
            inventoryItem.metadata.components = [];
        }

        player.removeWeapon(weaponHash);

        // Save inventory to persist unequip state and ammo
        await this.updatePlayerInventory(player, inventory);
    }

    static async handleAmmoUse(player: PlayerMp, item: InventoryItem): Promise<boolean> {
        const MAX_WEAPON_AMMO = 250;
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return false;

        // Find the equipped weapon
        const equippedWeapon = inventory.items.find((i: any) => i && i.name.startsWith('weapon_') && i.metadata && i.metadata.equipped);

        if (!equippedWeapon) {
            player.outputChatBox("You don't have a weapon equipped to load this ammo into.");
            return false;
        }

        // Check compatibility
        const requiredAmmoType = this.getAmmoTypeForWeapon(equippedWeapon.name);
        if (requiredAmmoType !== item.name) {
            player.outputChatBox(`This ammo is not compatible with your equipped ${equippedWeapon.label}.`);
            return false;
        }

        // Check current ammo against cap
        const weaponHash = mp.joaat(equippedWeapon.name);
        const currentAmmo = player.getWeaponAmmo(weaponHash);

        if (currentAmmo >= MAX_WEAPON_AMMO) {
            player.outputChatBox(`Arma ta are deja ${MAX_WEAPON_AMMO} gloante. Nu poti incarca mai mult.`);
            return false;
        }

        // Calculate how much ammo can actually be loaded (cap at 250)
        const roomLeft = MAX_WEAPON_AMMO - currentAmmo;
        const amountToAdd = Math.min(item.quantity, roomLeft);

        if (amountToAdd <= 0) {
            player.outputChatBox(`Arma ta are deja ${MAX_WEAPON_AMMO} gloante. Nu poti incarca mai mult.`);
            return false;
        }

        // Add ammo to player weapon
        player.setWeaponAmmo(weaponHash, currentAmmo + amountToAdd);

        // Remove used ammo from inventory (partial or full)
        const itemIndex = inventory.items.findIndex((i: any) => i && i.id === item.id);
        if (itemIndex !== -1) {
            const leftover = item.quantity - amountToAdd;
            if (leftover <= 0) {
                // Used entire stack
                inventory.items[itemIndex] = null;
            } else {
                // Partial use — keep the remainder in inventory
                inventory.items[itemIndex].quantity = leftover;
            }
        }

        await this.updatePlayerInventory(player, inventory);
        player.outputChatBox(`Ai incarcat ${amountToAdd} gloante in ${equippedWeapon.label}. (${currentAmmo + amountToAdd}/${MAX_WEAPON_AMMO})`);
        return true;
    }

    static getAmmoTypeForWeapon(weaponName: string): string | null {
        if (weaponName.includes('sniper')) return 'sniper_ammo';
        if (weaponName.includes('rifle')) return 'rifle_ammo';
        if (weaponName.includes('pistol')) return 'pistol_ammo';
        if (weaponName.includes('shotgun')) return 'shotgun_ammo';
        if (weaponName.includes('smg')) return 'smg_ammo';
        if (weaponName.includes('mg')) return 'mg_ammo';
        return null;
    }

    // Vehicle Inventory Management
    static async loadVehicleInventory(plate: string): Promise<any> {
        const cleanPlate = plate.replace(/\s/g, '');

        if (VehicleInventories.has(cleanPlate)) {
            return VehicleInventories.get(cleanPlate);
        }

        const { OwnedVehicle } = await import('../database/models/OwnedVehicles');
        const ownedVeh: any = await OwnedVehicle.findOne({ where: { plate: cleanPlate } });
        const trunkSize = ownedVeh ? ownedVeh.trunk : 50;

        let inventory = await VehicleInventory.findOne({
            where: { plate: cleanPlate }
        });

        if (!inventory) {
            inventory = await VehicleInventory.create({
                plate: cleanPlate,
                trunkItems: [],
                gloveboxItems: [],
                trunkWeight: 0.0,
                gloveboxWeight: 0.0,
                maxTrunkWeight: trunkSize,
                maxGloveboxWeight: 10.0
            });
        } else if (inventory.maxTrunkWeight !== trunkSize) {
            inventory.maxTrunkWeight = trunkSize;
            await inventory.save();
        }

        const invData = inventory.get({ plain: true });
        // Deserialize
        invData.trunkItems = this.deserializeInventory(invData.trunkItems, trunkSize); // dynamic slots trunk
        invData.gloveboxItems = this.deserializeInventory(invData.gloveboxItems, 10); // 10 slots glovebox

        VehicleInventories.set(cleanPlate, invData);
        return invData;
    }

    static async saveVehicleInventory(plate: string): Promise<void> {
        const cleanPlate = plate.replace(/\s/g, '');
        const data = VehicleInventories.get(cleanPlate);

        if (!data) return;

        const dataToSave = { ...data };
        dataToSave.trunkItems = this.serializeInventory(data.trunkItems);
        dataToSave.gloveboxItems = this.serializeInventory(data.gloveboxItems);

        await VehicleInventory.update(dataToSave, {
            where: { plate: cleanPlate }
        });
    }

    static getVehicleInventory(plate: string): any {
        const cleanPlate = plate.replace(/\s/g, '');
        return VehicleInventories.get(cleanPlate);
    }

    static async updateVehicleInventory(plate: string, inventoryData: any): Promise<void> {
        const cleanPlate = plate.replace(/\s/g, '');
        VehicleInventories.set(cleanPlate, inventoryData);

        // Save to database
        await this.saveVehicleInventory(cleanPlate);
    }

    // Chest Management
    static async loadChest(id: string, type: 'permanent' | 'temporary'): Promise<any> {
        if (type === 'temporary') {
            if (!TemporaryChests.has(id)) {
                TemporaryChests.set(id, {
                    id,
                    items: new Array(20).fill(null), // Temp chests in memory use full array
                    maxWeight: 100.0,
                    slots: 20
                });
            }
            return TemporaryChests.get(id);
        } else {
            // Permanent
            if (PermanentChests.has(id)) {
                return PermanentChests.get(id);
            }

            let chest = await Chest.findOne({ where: { id } });
            if (!chest) {
                chest = await Chest.create({
                    id,
                    items: [],
                    maxWeight: 100.0,
                    slots: 20
                });
            }

            const chestData = chest.get({ plain: true });
            // Deserialize
            chestData.items = this.deserializeInventory(chestData.items, chestData.slots);

            PermanentChests.set(id, chestData);
            return chestData;
        }
    }

    static async saveChest(id: string, type: 'permanent' | 'temporary'): Promise<void> {
        if (type === 'temporary') return;

        const chestData = PermanentChests.get(id);
        if (!chestData) return;

        const dataToSave = { ...chestData };
        dataToSave.items = this.serializeInventory(chestData.items);

        await Chest.update(dataToSave, { where: { id } });
    }

    static async updateChest(id: string, type: 'permanent' | 'temporary', data: any): Promise<void> {
        if (type === 'temporary') {
            TemporaryChests.set(id, data);
        } else {
            PermanentChests.set(id, data);
            await this.saveChest(id, type);
        }
    }

    static async createChestWithItems(id: string, type: 'permanent' | 'temporary', itemsData: { name: string, quantity: number, metadata?: any }[]): Promise<void> {
        const chest = await this.loadChest(id, type);
        const { createItem } = await import('./items');

        const items = [];
        for (const data of itemsData) {
            const newItem = await createItem(data.name, data.quantity, data.metadata);
            if (newItem) {
                items.push(newItem);
            }
        }

        // Fill chest slots
        // Since we loaded the chest, chest.items is already a full array (deserialized)
        // We can just overwrite slots
        const chestItems = new Array(chest.slots).fill(null);
        items.forEach((item, index) => {
            if (index < chestItems.length) {
                chestItems[index] = item;
            }
        });

        chest.items = chestItems;
        await this.updateChest(id, type, chest);
    }

    static async getContainer(player: PlayerMp, type: string, id: string) {
        const noOp = (_slot: number) => { };

        if (type === 'player' || type === 'inventory') {
            const inv = await this.loadPlayerInventory(player);
            return {
                items: inv.items,
                maxWeight: inv.maxWeight,
                save: async () => await this.savePlayerInventory(player),
                sync: async (p: PlayerMp) => {
                    await this.updatePlayerInventory(p, inv);
                },
                syncFastSlot: (slot: number) => this.syncFastSlots(inv, slot),
                isVehicle: false
            };
        } else if (type === 'vehicle_trunk') {
            const inv = await this.loadVehicleInventory(id);
            return {
                items: inv.trunkItems,
                maxWeight: inv.maxTrunkWeight,
                save: async () => await this.updateVehicleInventory(id, inv),
                sync: async (p: PlayerMp) => {
                    const enriched = await this.enrichInventoryForClient({ items: inv.trunkItems });
                    p.call('Inventory:Update', [JSON.stringify({
                        player: await this.enrichInventoryForClient(await this.loadPlayerInventory(p)),
                        secondary: {
                            type: 'vehicle_trunk',
                            id: id,
                            items: enriched.items,
                            maxWeight: inv.maxTrunkWeight,
                            currentWeight: await this.calculateTotalWeight(inv.trunkItems),
                            slots: inv.trunkItems.length,
                            allowRearrange: true
                        }
                    })]);
                },
                syncFastSlot: noOp,
                isVehicle: true
            };
        } else if (type === 'vehicle_glovebox') {
            const inv = await this.loadVehicleInventory(id);
            return {
                items: inv.gloveboxItems,
                maxWeight: inv.maxGloveboxWeight,
                save: async () => await this.updateVehicleInventory(id, inv),
                sync: async (p: PlayerMp) => {
                    const enriched = await this.enrichInventoryForClient({ items: inv.gloveboxItems });
                    p.call('Inventory:Update', [JSON.stringify({
                        player: await this.enrichInventoryForClient(await this.loadPlayerInventory(p)),
                        secondary: {
                            type: 'vehicle_glovebox',
                            id: id,
                            items: enriched.items,
                            maxWeight: inv.maxGloveboxWeight,
                            currentWeight: await this.calculateTotalWeight(inv.gloveboxItems),
                            slots: 10,
                            allowRearrange: true
                        }
                    })]);
                },
                syncFastSlot: noOp,
                isVehicle: true
            };
        } else if (type === 'chest_permanent' || type === 'chest_temporary') {
            const chestType = type === 'chest_permanent' ? 'permanent' : 'temporary';
            const inv = await this.loadChest(id, chestType);
            return {
                items: inv.items,
                maxWeight: inv.maxWeight,
                isDispenser: inv.permissions?.isDispenser === true,
                save: async () => await this.updateChest(id, chestType, inv),
                sync: async (p: PlayerMp) => {
                    const enriched = await this.enrichInventoryForClient({ items: inv.items });
                    p.call('Inventory:Update', [JSON.stringify({
                        player: await this.enrichInventoryForClient(await this.loadPlayerInventory(p)),
                        secondary: {
                            type: type,
                            id: id,
                            items: enriched.items,
                            maxWeight: inv.maxWeight,
                            currentWeight: await this.calculateTotalWeight(inv.items),
                            slots: inv.slots,
                            allowPut: true,
                            allowTake: true,
                            allowRearrange: true
                        }
                    })]);
                },
                syncFastSlot: noOp,
                isVehicle: false
            };
        } else if (type === 'player_search') {
            const match = String(id || '').match(/^SEARCH_(\d+)$/);
            const targetRemoteId = match ? Number(match[1]) : NaN;

            if (!Number.isInteger(targetRemoteId)) {
                return null;
            }

            const targetPlayer = mp.players.at(targetRemoteId);
            if (!targetPlayer || !mp.players.exists(targetPlayer)) {
                return null;
            }

            const inv = await this.loadPlayerInventory(targetPlayer);

            return {
                items: inv.items,
                maxWeight: inv.maxWeight,
                save: async () => await this.savePlayerInventory(targetPlayer),
                sync: async (searcher: PlayerMp) => {
                    const enrichedTarget = await this.enrichInventoryForClient(inv);

                    searcher.call('Inventory:Update', [JSON.stringify({
                        player: await this.enrichInventoryForClient(await this.loadPlayerInventory(searcher)),
                        secondary: {
                            type: 'player_search',
                            id,
                            items: enrichedTarget.items,
                            maxWeight: inv.maxWeight,
                            currentWeight: await this.calculateTotalWeight(inv.items),
                            slots: 300,
                            allowPut: false,
                            allowTake: true,
                            allowRearrange: false
                        }
                    })]);

                    targetPlayer.call('Inventory:Update', [JSON.stringify(await this.enrichInventoryForClient(inv))]);
                },
                syncFastSlot: noOp,
                isVehicle: false
            };
        }

        return null;
    }

    static async transferItem(player: PlayerMp,
        fromType: string, fromId: string, fromSlot: number,
        toType: string, toId: string, toSlot: number,
        quantity: number = 1
    ): Promise<number> {
        console.log(`[INVENTORY] Starting transferItem. fromType=${fromType}, fromId=${fromId}, toType=${toType}, toId=${toId}`);
        console.log(`[INVENTORY] TransferItem: ${fromType}:${fromId}[${fromSlot}] -> ${toType}:${toId}[${toSlot}] (Qty: ${quantity})`);

        const source = await this.getContainer(player, fromType, fromId);
        const target = await this.getContainer(player, toType, toId);

        if (!source || !target) {
            console.log(`[INVENTORY] Transfer FAILED: source or target missing (${fromType}:${fromId} -> ${toType}:${toId})`);
            return 0;
        }
        if (!Number.isInteger(fromSlot) || !Number.isInteger(toSlot)) {
            console.log(`[INVENTORY] Transfer FAILED: Invalid slot type`);
            return 0;
        }
        if (fromSlot < 0 || toSlot < 0) {
            console.log(`[INVENTORY] Transfer FAILED: Negative slots`);
            return 0;
        }

        // Expand arrays if needed for virtual slots
        if (fromSlot >= source.items.length && fromSlot < 300) {
            source.items.length = 300;
        }
        if (toSlot >= target.items.length && toSlot < 300) {
            target.items.length = 300;
        }

        if (fromSlot >= source.items.length || toSlot >= target.items.length) {
            console.log(`[INVENTORY] Transfer FAILED: Slot out of bounds. ${fromSlot} >= ${source.items.length} or ${toSlot} >= ${target.items.length}`);
            return 0;
        }

        const item = source.items[fromSlot];
        if (!item) {
            console.log(`[INVENTORY] Transfer FAILED: Item not found at source slot ${fromSlot}`);
            return 0;
        }

        // If moving an equipped weapon, unequip it first
        if (fromType === 'player' && item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
            await this.unequipItem(player, item);
            // Save source inventory immediately to persist unequip state
            await source.save();
        }

        // If moving to same slot in same container, do nothing
        if (fromType === toType && fromId === toId && fromSlot === toSlot) return quantity;

        // Check target slot
        const targetItemRaw = target.items[toSlot];
        console.log(`[INVENTORY] Target Slot ${toSlot} Raw Content: ${JSON.stringify(targetItemRaw)} (Type: ${typeof targetItemRaw})`);
        const targetItem = (targetItemRaw && targetItemRaw.name) ? targetItemRaw : null;
        console.log(`[INVENTORY] targetItem evaluation: ${targetItem ? 'Exists' : 'Null/Empty'}`);
        const isCrossContainer = fromType !== toType || fromId !== toId;

        // Calculate weight if moving to different container
        if (isCrossContainer) {
            const itemDef = await getItemDefinition(item.name);
            if (!itemDef) {
                console.log(`[INVENTORY] Transfer FAILED: Item Def not found for '${item.name}'`);
                return 0;
            }

            const weightToAdd = itemDef.weight * quantity;
            const currentTargetWeight = await this.calculateTotalWeight(target.items);

            if (currentTargetWeight + weightToAdd > target.maxWeight) {
                if (itemDef.weight > 0) {
                    const remainingWeight = target.maxWeight - currentTargetWeight;
                    const maxAllowedQuantity = Math.floor(remainingWeight / itemDef.weight);

                    if (maxAllowedQuantity > 0) {
                        quantity = Math.min(quantity, maxAllowedQuantity);
                        console.log(`[INVENTORY] Transfer Truncated: Payload scaled down to ${quantity} to avoid weight limits.`);
                    } else {
                        player.outputChatBox("!{red}Target inventory is full.");
                        console.log(`[INVENTORY] Transfer FAILED: Weight Limit Exceeded. ${currentTargetWeight} + ${weightToAdd} > ${target.maxWeight}`);
                        return 0;
                    }
                } else {
                    player.outputChatBox("!{red}Target inventory is full.");
                    console.log(`[INVENTORY] Transfer FAILED: Weight Limit Exceeded.`);
                    return 0;
                }
            }
        }

        console.log(`[INVENTORY] Logic Check: quantity=${quantity}, item.quantity=${item.quantity}, source.isDispenser=${(source as any).isDispenser}`);

        // Handle stacking/swapping
        if (targetItem) {
            // If same item and stackable, try to stack
            if (targetItem.name === item.name &&
                JSON.stringify(targetItem.metadata) === JSON.stringify(item.metadata)) {

                const itemDef = await getItemDefinition(item.name);
                if (itemDef && itemDef.stackable) {
                    const maxStack = itemDef.maxStack || 999999;
                    const canAdd = Math.min(quantity, maxStack - targetItem.quantity);

                    if (canAdd > 0) {
                        targetItem.quantity += canAdd;

                        // Dispenser Bypass
                        if (!(source as any).isDispenser) {
                            item.quantity -= canAdd;

                            if (item.quantity <= 0) {
                                source.items[fromSlot] = null;
                                if (fromType === 'player' || fromType === 'inventory') {
                                    this.cleanupFastSlots(this.getPlayerInventory(player), item.id);
                                }
                                source.syncFastSlot(fromSlot);
                            }
                        }

                        target.syncFastSlot(toSlot);

                        await source.save();
                        await target.save();
                        return canAdd;
                    }
                }
            }


            // Swap items (only if full quantity move and not a dispenser)
            if (quantity >= item.quantity && !(source as any).isDispenser) {
                console.log(`[INVENTORY] Transfer Swap/Full: ${fromType}[${fromSlot}] -> ${toType}[${toSlot}]`);

                // Deep copy if boundaries crossed
                if (fromType !== toType || fromId !== toId) {
                    console.log(`[INVENTORY] Deep copying items due to container change.`);
                    // Use targetItem? It might be null.
                    source.items[fromSlot] = targetItem ? JSON.parse(JSON.stringify(targetItem)) : null;
                    target.items[toSlot] = JSON.parse(JSON.stringify(item));
                } else {
                    source.items[fromSlot] = targetItem;
                    target.items[toSlot] = item;
                }

                source.syncFastSlot(fromSlot);
                target.syncFastSlot(toSlot);

                await source.save();
                await target.save();
                return quantity;
            }
        } else {
            // Move to empty slot
            if (quantity >= item.quantity && !(source as any).isDispenser) {
                console.log(`[INVENTORY] Transfer Move Full: ${fromType}[${fromSlot}] -> ${toType}[${toSlot}] (Slot Empty)`);
                // Move entire stack
                if (fromType !== toType || fromId !== toId) {
                    console.log(`[INVENTORY] Deep copying item to target.`);
                    target.items[toSlot] = JSON.parse(JSON.stringify(item));
                } else {
                    target.items[toSlot] = item;
                }

                console.log(`[INVENTORY] Clearing source slot ${fromSlot}`);
                source.items[fromSlot] = null;

                if (fromType === 'player' || fromType === 'inventory') {
                    this.cleanupFastSlots(this.getPlayerInventory(player), item.id);
                }

                source.syncFastSlot(fromSlot);
                target.syncFastSlot(toSlot);
            } else {
                // Split stack (or full copy if dispenser)
                const moveQty = quantity;
                console.log(`[INVENTORY] Transfer Split/Dispense: ${fromType}[${fromSlot}] -> ${toType}[${toSlot}] (Qty: ${moveQty})`);

                if (!(source as any).isDispenser) {
                    item.quantity -= moveQty;
                    console.log(`[INVENTORY] Decreased source quantity to ${item.quantity}`);

                    if (item.quantity <= 0) {
                        console.log(`[INVENTORY] Source quantity is 0 or less, clearing slot ${fromSlot}`);
                        source.items[fromSlot] = null;
                        if (fromType === 'player' || fromType === 'inventory') {
                            this.cleanupFastSlots(this.getPlayerInventory(player), item.id);
                        }
                    }
                } else {
                    console.log(`[INVENTORY] Source is DISPENSER, not decreasing quantity.`);
                }

                // Create new item for target
                const newItem = { ...item, quantity: moveQty };
                if (fromType !== toType || fromId !== toId) {
                    target.items[toSlot] = JSON.parse(JSON.stringify(newItem));
                } else {
                    target.items[toSlot] = newItem;
                }

                source.syncFastSlot(fromSlot);
                target.syncFastSlot(toSlot);
            }

            await source.save();
            await target.save();
            return quantity;
        }

        console.log(`[INVENTORY] Transfer FAILED: end of function reached without true return.`);
        return 0;
    }

    static async rearrangePlayerInventory(player: PlayerMp, items: { id: string, slot: number }[]): Promise<void> {
        const { Core } = await import('@/core');
        const inventory = this.getPlayerInventory(player);
        if (!inventory) return;

        const currentItems = inventory.items;
        // Use 300 slots to support virtual slots (clothing, fast slots)
        const newItems = new Array(300).fill(null);
        const processedIds = new Set<string>();

        // Place items from payload
        for (const payloadItem of items) {
            if (payloadItem.slot < 0 || payloadItem.slot >= 300) continue;

            const existingItem = currentItems.find((i: any) => i && i.id === payloadItem.id);
            if (existingItem) {
                newItems[payloadItem.slot] = existingItem;
                processedIds.add(existingItem.id);
            }
        }

        // Place remaining items (safety fallback)
        for (const item of currentItems) {
            if (item && !processedIds.has(item.id)) {
                Core.ConsoleLog(`[INVENTORY] Item ${item.name} missing from rearrange payload, restoring to empty slot.`);
                // Find empty slot (0-41 for regular items, keep them out of virtual slots)
                for (let i = 0; i < 42; i++) {
                    if (!newItems[i]) {
                        newItems[i] = item;
                        break;
                    }
                }
            }
        }

        inventory.items = newItems;

        // CRITICAL: Update fast slots mapping based on new item positions
        for (let i = 250; i <= 256; i++) {
            this.syncFastSlots(inventory, i);
        }

        await this.updatePlayerInventory(player, inventory);
    }
}
