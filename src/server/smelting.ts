import { Core } from './core';
import { Faction } from './database/models/Factions';
import { InventoryManager } from './inventory/manager';
import { getItemDefinition } from './inventory/items';
import {
    SMELTING_DEFAULT_DURATION_MS,
    SMELTING_RECIPES,
    type SmeltingRecipe
} from '../shared/smelting_config';

type ActiveSmelt = {
    timeout: NodeJS.Timeout;
    recipe: SmeltingRecipe;
};

const activeSmelts = new Map<number, ActiveSmelt>();

function getInventoryItemCount(player: PlayerMp, itemName: string): number {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !Array.isArray(inventory.items)) return 0;

    return inventory.items.reduce((sum: number, item: any) => {
        if (!item || item.name !== itemName) return sum;
        return sum + Number(item.quantity || 0);
    }, 0);
}

async function isMafiaMember(player: PlayerMp): Promise<boolean> {
    const pData = await Core.GetPlayerData(player);
    if (!pData) return false;

    const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
    const isNumericId = (value: unknown) => {
        if (typeof value === 'number') return Number.isFinite(value);
        if (typeof value !== 'string') return false;
        return /^\d+$/.test(value.trim());
    };

    let factionName = '';

    if (typeof pData.factionName === 'string' && pData.factionName.trim().length > 0) {
        factionName = pData.factionName;
    }

    if (!factionName && pData.faction) {
        if (isNumericId(pData.faction)) {
            const faction = await Faction.findByPk(Number(pData.faction));
            if (faction) {
                factionName = String((faction as any).name || '');
            }
        } else if (typeof pData.faction === 'string') {
            factionName = pData.faction;
        }
    }

    if (!factionName && pData.id) {
        const factions = await Faction.findAll();
        for (const faction of factions) {
            const members = (faction as any).members || [];
            const isMember = members.some((member: any) => Number(member?.id) === Number(pData.id));
            if (isMember) {
                factionName = String((faction as any).name || '');
                break;
            }
        }
    }

    return normalize(factionName).startsWith('mafia');
}

async function canReceiveItem(player: PlayerMp, itemName: string, quantity: number): Promise<boolean> {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !Array.isArray(inventory.items)) return false;

    const itemDef = await getItemDefinition(itemName);
    if (!itemDef) return false;

    const totalWeight = await InventoryManager.calculateTotalWeight(inventory.items);
    const newWeight = Number(itemDef.weight || 0) * quantity;
    if (totalWeight + newWeight > Number(inventory.maxWeight || 0)) {
        return false;
    }

    if (!itemDef.stackable) {
        let emptySlots = 0;
        for (let i = 0; i < 42; i++) {
            if (!inventory.items[i]) emptySlots += 1;
        }
        return emptySlots >= quantity;
    }

    const sameStack = inventory.items.find((item: any) => item && item.name === itemName);
    if (sameStack) {
        const maxStack = Number(itemDef.maxStack || 999999);
        return Number(sameStack.quantity || 0) + quantity <= maxStack;
    }

    for (let i = 0; i < 42; i++) {
        if (!inventory.items[i]) return true;
    }

    return false;
}

async function buildSmeltingPayload(player: PlayerMp) {
    const recipes = await Promise.all(
        SMELTING_RECIPES.map(async (recipe) => {
            const oreDef = await getItemDefinition(recipe.oreItem);
            const outputDef = await getItemDefinition(recipe.outputItem);

            return {
                ...recipe,
                oreCount: getInventoryItemCount(player, recipe.oreItem),
                oreLabel: oreDef?.label || recipe.oreItem,
                outputLabel: outputDef?.label || recipe.outputItem
            };
        })
    );

    return {
        defaultDurationMs: SMELTING_DEFAULT_DURATION_MS,
        recipes
    };
}

async function emitSmeltingUpdate(player: PlayerMp) {
    const payload = await buildSmeltingPayload(player);
    player.call('smelting:update', [JSON.stringify(payload)]);
}

function cleanupSmelt(playerId: number) {
    const active = activeSmelts.get(playerId);
    if (!active) return;

    clearTimeout(active.timeout);
    activeSmelts.delete(playerId);
}

mp.events.add('smelting:open', async (player: PlayerMp) => {
    if (!(await isMafiaMember(player))) {
        player.call('Notifications:Show', ['error', 'Rafinator', 'Doar membrii unei factiuni Mafia pot folosi rafinatorul.']);
        return;
    }

    const payload = await buildSmeltingPayload(player);
    player.call('smelting:open', [JSON.stringify(payload)]);
});

mp.events.add('smelting:start', async (player: PlayerMp, oreItemRaw: string) => {
    if (!(await isMafiaMember(player))) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Acces interzis.' })]);
        return;
    }

    if (activeSmelts.has(player.id)) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Ai deja un proces activ.' })]);
        return;
    }

    const oreItem = String(oreItemRaw || '').toLowerCase();
    const recipe = SMELTING_RECIPES.find((entry) => entry.oreItem === oreItem);
    if (!recipe) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Reteta invalida.' })]);
        return;
    }

    if (!InventoryManager.hasItem(player, recipe.oreItem, 1)) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Nu ai minereu suficient.' })]);
        return;
    }

    const canReceive = await canReceiveItem(player, recipe.outputItem, 1);
    if (!canReceive) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Inventar plin pentru produsul final.' })]);
        return;
    }

    const removed = await InventoryManager.removeItem(player, recipe.oreItem, 1);
    if (!removed) {
        player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Nu s-a putut consuma minereul.' })]);
        return;
    }

    const durationMs = Number(recipe.durationMs || SMELTING_DEFAULT_DURATION_MS);
    player.call('smelting:started', [JSON.stringify({
        oreItem: recipe.oreItem,
        outputItem: recipe.outputItem,
        durationMs
    })]);

    await emitSmeltingUpdate(player);

    const timeout = setTimeout(async () => {
        activeSmelts.delete(player.id);

        const added = await InventoryManager.addItem(player, recipe.outputItem, 1, {});
        if (!added) {
            await InventoryManager.addItem(player, recipe.oreItem, 1, {});
            player.call('smelting:result', [JSON.stringify({ ok: false, message: 'Inventar plin. Minereul a fost returnat.' })]);
            await emitSmeltingUpdate(player);
            return;
        }

        player.call('smelting:result', [JSON.stringify({
            ok: true,
            message: 'Smelting finalizat cu succes.',
            outputItem: recipe.outputItem,
            amount: 1
        })]);

        await emitSmeltingUpdate(player);
    }, durationMs);

    activeSmelts.set(player.id, { timeout, recipe });
});

mp.events.add('smelting:close', async (player: PlayerMp) => {
    const active = activeSmelts.get(player.id);
    if (!active) return;

    cleanupSmelt(player.id);
    await InventoryManager.addItem(player, active.recipe.oreItem, 1, {});
    player.call('smelting:result', [JSON.stringify({ ok: false, cancelled: true, message: 'Proces anulat. Minereul a fost returnat.' })]);
    await emitSmeltingUpdate(player);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    cleanupSmelt(player.id);
});
