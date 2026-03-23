import { InventoryManager } from "../inventory/manager";

const MINING_ITEMS_POSSIBLE = [
    { item: 'ironore', name: 'Minereu de fier', chance: 40 },
    { item: 'copper', name: 'Cupru', chance: 15 },
    { item: 'goldore', name: 'Minereu de aur', chance: 7 },
    { item: 'aluminum', name: 'Aluminiu', chance: 3 }
];

const MINING_COOLDOWN = 5000; // 5 seconds between mining attempts
const miningCooldowns = new Map<number, number>();

mp.events.add('server:mineRock', async (player: PlayerMp) => {
    // Server-side cooldown to prevent E-spam / packet spam
    const now = Date.now();
    const lastMine = miningCooldowns.get(player.id) || 0;
    if (now - lastMine < MINING_COOLDOWN) return;
    miningCooldowns.set(player.id, now);

    if (!InventoryManager.hasItem(player, 'pickaxe', 1)) {
        player.outputChatBox('!{red}Eroare: Ai nevoie de un târnăcop (pickaxe).');
        return;
    }

    if (Math.random() < 0.01) {
        await InventoryManager.removeItem(player, 'pickaxe', 1);
        player.call('Notifications:Show', ['error', 'Miner', 'Târnăcopul s-a rupt în timp ce minai!']);
    }

    // Calculate total weights (should be 100 based on new array, but keeping it dynamic)
    const totalWeight = MINING_ITEMS_POSSIBLE.reduce((sum, item) => sum + item.chance, 0);
    let randomNum = Math.random() * totalWeight;
    let selectedItem = MINING_ITEMS_POSSIBLE[0];

    for (const drop of MINING_ITEMS_POSSIBLE) {
        if (randomNum < drop.chance) {
            selectedItem = drop;
            break;
        }
        randomNum -= drop.chance;
    }

    const success = await InventoryManager.addItem(player, selectedItem.item, 1, {});

    if (success) {
        player.call('Notifications:Show', ['success', 'Miner', 'Ai minat o bucată de ' + selectedItem.name])
    } else {
        player.call('Notifications:Show', ['error', 'Miner', 'Nu ai suficient loc în inventar pentru a colecta piatra.'])
    }
});

// Clean up cooldown on disconnect
mp.events.add('playerQuit', (player: PlayerMp) => {
    miningCooldowns.delete(player.id);
});