import { InventoryManager } from '@/inventory/manager';

const BLANE_LOOT_ITEM = 'scanduri';
const TARGET_COOLDOWN_MS = 30 * 60 * 1000;

const cooldownsByPlayer = new Map<number, Map<number, number>>();

function getPlayerCooldowns(player: PlayerMp): Map<number, number> {
    let map = cooldownsByPlayer.get(player.id);
    if (!map) {
        map = new Map<number, number>();
        cooldownsByPlayer.set(player.id, map);
    }
    return map;
}

mp.events.add('Eye:Blane:TryLoot', async (player: PlayerMp, targetIdRaw: number) => {
    const targetId = Number(targetIdRaw);
    if (!Number.isFinite(targetId) || targetId <= 0) return;

    const now = Date.now();
    const playerCooldowns = getPlayerCooldowns(player);
    const currentCooldownUntil = playerCooldowns.get(targetId) || 0;

    if (currentCooldownUntil > now) {
        player.call('Eye:Blane:LootResult', [false, targetId, currentCooldownUntil, 0]);
        player.call('Notifications:Show', ['info', 'Loot', 'Nu mai ai nimic de luat de aici momentan..']);
        return;
    }

    const quantity = Math.floor(Math.random() * 5) + 1;
    const added = await InventoryManager.addItem(player, BLANE_LOOT_ITEM, quantity, {});

    if (!added) {
        player.call('Eye:Blane:LootResult', [false, targetId, 0, 0]);
        player.call('Notifications:Show', ['error', 'Loot', 'Nu ai suficient loc in inventar pentru scanduri.']);
        return;
    }

    const cooldownUntil = now + TARGET_COOLDOWN_MS;
    playerCooldowns.set(targetId, cooldownUntil);

    player.call('Eye:Blane:LootResult', [true, targetId, cooldownUntil, quantity]);
    player.call('Notifications:Show', ['success', 'Loot', `Ai primit ${quantity}x scanduri.`]);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    cooldownsByPlayer.delete(player.id);
});
