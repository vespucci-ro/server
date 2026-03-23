import { Core } from "@/core";
import { CraftingTable } from "@/database/models/CraftingTable";
import { CraftingRecipe } from "@/database/models/CraftingRecipe";
import { InventoryManager } from "./manager";

interface MapCraftingTable {
    id: string;
    name: string;
    type: string;
    position: { x: number, y: number, z: number };
    requiredHours?: number;
}

// ── Config ───────────────────────────────────────────────────────────────────
export const CRAFTING_REQUIRED_HOURS = 100; // configurable: min hours to use any crafting table

export const ActiveCraftingTables = new Map<string, MapCraftingTable>();

export async function initializeCraftingSystem() {
    try {
        const dbTables = await CraftingTable.findAll();
        for (const table of dbTables) {
            const data = table.get({ plain: true });
            ActiveCraftingTables.set(data.id, {
                id: data.id,
                name: data.name,
                type: data.type,
                position: data.position,
                requiredHours: data.requiredHours ?? 0
            });
        }
        Core.ConsoleLog(`[Crafting] Loaded ${ActiveCraftingTables.size} crafting tables.`);
    } catch (e) {
        console.error('[Crafting] Failed to initialize tables:', e);
    }
}

// Client requests sync
mp.events.add('server:crafting:requestSync', (player: PlayerMp) => {
    const list = Array.from(ActiveCraftingTables.values());
    player.call('client:crafting:syncAll', [JSON.stringify(list)]);
});

// Admin CRUD for Tables
mp.events.add('server:crafting:createTable', async (player: PlayerMp, configStr: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    try {
        const config = JSON.parse(configStr);
        const id = `table_${Date.now()}`;
        const pos = player.position;

        await CraftingTable.create({
            id: id,
            name: config.name || 'Crafting Table',
            type: config.type || 'general',
            position: { x: pos.x, y: pos.y, z: pos.z },
            requiredHours: config.requiredHours ?? 0
        });

        const newTable = {
            id: id,
            name: config.name || 'Crafting Table',
            type: config.type || 'general',
            position: { x: pos.x, y: pos.y, z: pos.z },
            requiredHours: config.requiredHours ?? 0
        };

        ActiveCraftingTables.set(id, newTable);
        mp.players.call('client:crafting:syncAdd', [JSON.stringify(newTable)]);
        player.call('craftingadmin:updateTableList', [JSON.stringify(Array.from(ActiveCraftingTables.values()))]);
    } catch (e) {
        console.error('[Crafting] Error creating table:', e);
    }
});

mp.events.add('server:crafting:deleteTable', async (player: PlayerMp, id: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    if (ActiveCraftingTables.has(id)) {
        ActiveCraftingTables.delete(id);
        await CraftingTable.destroy({ where: { id: id } });
        mp.players.call('client:crafting:syncAll', [JSON.stringify(Array.from(ActiveCraftingTables.values()))]);
        player.call('craftingadmin:updateTableList', [JSON.stringify(Array.from(ActiveCraftingTables.values()))]);
    }
});

// Admin CRUD for Recipes
mp.events.add('server:crafting:saveRecipe', async (player: PlayerMp, recipeStr: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    try {
        const data = JSON.parse(recipeStr);
        if (data.id) {
            await CraftingRecipe.update(data, { where: { id: data.id } });
        } else {
            await CraftingRecipe.create(data);
        }

        const allRecipes = await CraftingRecipe.findAll();
        player.call('craftingadmin:updateRecipeList', [JSON.stringify(allRecipes)]);
    } catch (e) {
        console.error('[Crafting] Error saving recipe:', e);
    }
});

mp.events.add('server:crafting:deleteRecipe', async (player: PlayerMp, id: number) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    await CraftingRecipe.destroy({ where: { id: id } });
    const allRecipes = await CraftingRecipe.findAll();
    player.call('craftingadmin:updateRecipeList', [JSON.stringify(allRecipes)]);
});

mp.events.add('server:crafting:requestAdminData', async (player: PlayerMp) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    const tables = Array.from(ActiveCraftingTables.values());
    const recipes = await CraftingRecipe.findAll();
    player.call('client:crafting:openAdmin', [JSON.stringify(tables), JSON.stringify(recipes)]);
});

// Player Interaction: Open Table
mp.events.add('server:crafting:openTable', async (player: PlayerMp, tableId: string) => {
    const table = ActiveCraftingTables.get(tableId);
    if (!table) return;

    if (player.dist(new mp.Vector3(table.position.x, table.position.y, table.position.z)) > 5.0) return;

    // --- Hours requirement check ---
    const requiredHours = table.requiredHours ?? CRAFTING_REQUIRED_HOURS;
    if (requiredHours > 0) {
        const pData = await Core.GetPlayerData(player);
        const playerHours = Math.floor(pData?.hours ?? 0);
        if (playerHours < requiredHours) {
            player.call('Notifications:Show', [
                'error',
                'Crafting blocat',
                `Ai nevoie de cel puțin ${requiredHours} ore jucate pentru a folosi masa de crafting. (Ai: ${playerHours} ore)`,
                6000
            ]);
            return;
        }
    }

    const recipes = await CraftingRecipe.findAll({ where: { tableType: table.type } });
    const inventory = InventoryManager.getPlayerInventory(player);

    // Map existing inventory quantities to matching recipe materials
    const materialsInInventory: Record<string, number> = {};
    if (inventory && inventory.items) {
        inventory.items.forEach((item: any) => {
            if (item) {
                materialsInInventory[item.name] = (materialsInInventory[item.name] || 0) + item.quantity;
            }
        });
    }

    const payloadRecipes = recipes.map(r => {
        const plain = r.get({ plain: true });
        return {
            ...plain,
            materials: plain.materials.map((m: any) => ({
                ...m,
                current: materialsInInventory[m.name] || 0
            }))
        };
    });

    const payload = {
        inventoryCount: inventory?.items?.filter((i: any) => i).length || 0,
        recipes: payloadRecipes
    };

    player.call('client:crafting:openUI', [JSON.stringify(payload)]);
});

// Crafting Logic
mp.events.add('CraftingTable:Start', async (player: PlayerMp, recipeId: number) => {
    const recipe = await CraftingRecipe.findByPk(recipeId);
    if (!recipe) {
        player.call('Notifications:Show', ['error', 'Crafting', 'Reteta invalida!', 4000]);
        return;
    }

    const pData = await Core.GetPlayerData(player);
    if (!pData) return;

    const craftCostRaw = typeof (recipe as any).get === 'function'
        ? (recipe as any).get('craftCost')
        : (recipe as any).craftCost;
    const craftCost = Math.max(0, Number(craftCostRaw || 0));
    const cash = Number(pData.money?.cash || 0);
    const bank = Number(pData.money?.bank || 0);
    let deductedCash = 0;
    let deductedBank = 0;

    if (craftCost > 0 && cash + bank < craftCost) {
        player.call('Notifications:Show', ['error', 'Crafting', `Nu ai suficienti bani pentru crafting (cost: $${craftCost}).`, 5000]);
        player.call('CraftingTable:Cancel');
        return;
    }

    // Check materials
    for (const mat of recipe.materials) {
        if (!InventoryManager.hasItem(player, mat.name, mat.quantity)) {
            player.call('Notifications:Show', ['error', 'Crafting', `Lipsesc materiale: ${mat.label}`, 5000]);
            player.call('CraftingTable:Cancel'); // tell UI to cancel progress
            return;
        }
    }

    if (craftCost > 0) {
        if (cash >= craftCost) {
            pData.money.cash = cash - craftCost;
            deductedCash = craftCost;
        } else {
            const neededFromBank = craftCost - cash;
            pData.money.cash = 0;
            pData.money.bank = bank - neededFromBank;
            deductedCash = cash;
            deductedBank = neededFromBank;
        }

        // Keep runtime player state in sync immediately after payment.
        await Core.SavePlayer(player, pData);
    }

    // Remove materials & save to DB immediately
    for (const mat of recipe.materials) {
        await InventoryManager.removeItem(player, mat.name, mat.quantity);
    }
    // Persist inventory after removal
    await Core.SavePlayerToDatabase(player);

    // Wait for crafting time (server-authoritative timer)
    setTimeout(async () => {
        if (!mp.players.exists(player)) return;

        // Give Result
        const success = await InventoryManager.addItem(player, recipe.result.name, recipe.result.quantity, {});

        if (success) {
            // Persist inventory after giving item
            await Core.SavePlayerToDatabase(player);
            player.call('CraftingTable:Finish');
            player.call('Notifications:Show', ['success', 'Crafting', `Ai construit: ${recipe.label}${craftCost > 0 ? ` (cost: $${craftCost})` : ''}`, 5000]);
        } else {
            // Inventory full — return materials
            for (const mat of recipe.materials) {
                await InventoryManager.addItem(player, mat.name, mat.quantity, {});
            }

            if (deductedCash > 0) pData.money.cash = Number(pData.money.cash || 0) + deductedCash;
            if (deductedBank > 0) pData.money.bank = Number(pData.money.bank || 0) + deductedBank;

            // Reflect refund in live player state before DB flush.
            await Core.SavePlayer(player, pData);

            await Core.SavePlayerToDatabase(player);
            player.call('CraftingTable:Cancel');
            player.call('Notifications:Show', ['error', 'Crafting', 'Nu ai destul loc in inventar! Materialele si costul au fost returnate.', 5000]);
        }
    }, recipe.time);
});
