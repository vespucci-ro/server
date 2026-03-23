import { InventoryManager } from '@/inventory/manager';

const TARGET_COOLDOWN_MS = 30 * 60 * 1000;
const DUMPSTER_SERVER_DEBUG = false;

function dumpsterServerDebug(message: string, data?: unknown): void {
    if (!DUMPSTER_SERVER_DEBUG) return;
    try {
        if (data === undefined) {
            console.log(`[DUMPSTER_SERVER_DEBUG] ${message}`);
        } else {
            console.log(`[DUMPSTER_SERVER_DEBUG] ${message}`, data as any);
        }
    } catch {
        // no-op
    }
}

const DUMPSTER_DROPS = [
    { item: 'metalscrap', min: 1, max: 3, chance: 28, label: 'Fier vechi' },
    { item: 'bullet_casings', min: 1, max: 3, chance: 22, label: 'Tuburi cartus' },
    { item: 'charcoal', min: 1, max: 2, chance: 20, label: 'Carbune' },
    { item: 'copper_wires', min: 1, max: 2, chance: 17, label: 'Fire cupru' },
    { item: 'rubber_parts', min: 1, max: 2, chance: 9, label: 'Componente cauciuc' },
    { item: 'heavy_wire', min: 1, max: 2, chance: 4, label: 'Cablu gros' }
];

const cooldownsByPlayer = new Map<number, Map<string, number>>();

function getPlayerCooldowns(player: PlayerMp): Map<string, number> {
    let map = cooldownsByPlayer.get(player.id);
    if (!map) {
        map = new Map<string, number>();
        cooldownsByPlayer.set(player.id, map);
    }
    return map;
}

function pickDumpsterDrop() {
    const totalChance = DUMPSTER_DROPS.reduce((sum, drop) => sum + drop.chance, 0);
    let randomRoll = Math.random() * totalChance;

    for (const drop of DUMPSTER_DROPS) {
        if (randomRoll < drop.chance) {
            return drop;
        }
        randomRoll -= drop.chance;
    }

    return DUMPSTER_DROPS[0];
}

mp.events.add('Eye:Dumpster:TryLoot', async (player: PlayerMp, dumpsterKeyRaw: string) => {
    const dumpsterKey = String(dumpsterKeyRaw || '').trim();
    if (!dumpsterKey) {
        dumpsterServerDebug('TryLoot ignored (empty dumpsterKey)', { playerId: player.id, playerName: player.name });
        return;
    }

    dumpsterServerDebug('TryLoot received', { playerId: player.id, playerName: player.name, dumpsterKey });

    const now = Date.now();
    const playerCooldowns = getPlayerCooldowns(player);
    const currentCooldownUntil = playerCooldowns.get(dumpsterKey) || 0;

    if (currentCooldownUntil > now) {
        dumpsterServerDebug('TryLoot rejected by cooldown', {
            playerId: player.id,
            dumpsterKey,
            cooldownUntil: currentCooldownUntil,
            remainingSeconds: Math.max(0, Math.floor((currentCooldownUntil - now) / 1000))
        });
        player.call('Eye:Dumpster:LootResult', [false, dumpsterKey, currentCooldownUntil, '']);
        player.call('Notifications:Show', ['info', 'Gunoi', 'Nu mai ai nimic de luat de aici momentan..']);
        return;
    }

    const selectedDrop = pickDumpsterDrop();
    const quantity = Math.floor(Math.random() * (selectedDrop.max - selectedDrop.min + 1)) + selectedDrop.min;
    dumpsterServerDebug('TryLoot selected drop', {
        playerId: player.id,
        dumpsterKey,
        item: selectedDrop.item,
        quantity
    });
    const added = await InventoryManager.addItem(player, selectedDrop.item, quantity, {});

    if (!added) {
        dumpsterServerDebug('TryLoot failed to add item', {
            playerId: player.id,
            dumpsterKey,
            item: selectedDrop.item,
            quantity
        });
        player.call('Eye:Dumpster:LootResult', [false, dumpsterKey, 0, selectedDrop.item]);
        player.call('Notifications:Show', ['error', 'Gunoi', 'Nu ai suficient loc in inventar pentru loot.']);
        return;
    }

    const cooldownUntil = now + TARGET_COOLDOWN_MS;
    playerCooldowns.set(dumpsterKey, cooldownUntil);
    dumpsterServerDebug('TryLoot success, cooldown applied', {
        playerId: player.id,
        dumpsterKey,
        item: selectedDrop.item,
        quantity,
        cooldownUntil
    });

    player.call('Eye:Dumpster:LootResult', [true, dumpsterKey, cooldownUntil, selectedDrop.item]);
    player.call('Notifications:Show', ['success', 'Gunoi', `Ai gasit ${quantity}x ${selectedDrop.label}.`]);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    cooldownsByPlayer.delete(player.id);
});
