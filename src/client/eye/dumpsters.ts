import { Eye } from '@/eye';
import { playSyncedAnimation, stopAnim } from '@/miscs/animation';

const DUMPSTER_MODELS = [
    'prop_dumpster_01a',
    'prop_dumpster_02a',
    'prop_dumpster_02b',
    'prop_dumpster_3a',
    'prop_dumpster_4a',
    'prop_dumpster_4b'
];

const SEARCH_ANIMATION_MS = 5000;
const REQUIRED_INTERACT_DISTANCE = 1.5;

const lootedCooldownByDumpsterKey = new Map<string, number>();
let pendingDumpsterKey: string | null = null;
let pendingLootTimeout: ReturnType<typeof setTimeout> | null = null;

function getDistance3D(a: Vector3, b: Vector3): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function getDumpsterKey(modelHash: number, position: Vector3): string {
    const x = Number(position.x).toFixed(2);
    const y = Number(position.y).toFixed(2);
    const z = Number(position.z).toFixed(2);
    return `${modelHash}:${x}:${y}:${z}`;
}

function isOnCooldown(dumpsterKey: string): boolean {
    const until = lootedCooldownByDumpsterKey.get(dumpsterKey) || 0;
    return until > Date.now();
}

function clearPendingLootTimeout(): void {
    if (pendingLootTimeout === null) return;

    try {
        clearTimeout(pendingLootTimeout as any);
    } catch {
        // Ignore invalid/expired timer handles in RageMP runtime.
    }

    pendingLootTimeout = null;
}

function handleSearchTrash(modelHash: number, propPosition: Vector3): void {
    const dumpsterKey = getDumpsterKey(modelHash, propPosition);
    if (pendingDumpsterKey !== null) return;
    if (isOnCooldown(dumpsterKey)) {
        mp.events.call('Notifications:Show', 'info', 'Gunoi', 'Nu mai ai nimic de luat de aici momentan..');
        return;
    }

    const playerPos = mp.players.local.position;
    const distance = getDistance3D(playerPos, propPosition);
    if (distance >= REQUIRED_INTERACT_DISTANCE) {
        mp.events.call('Notifications:Show', 'error', 'Gunoi', 'Trebuie sa fii mai aproape de tomberon.');
        return;
    }

    pendingDumpsterKey = dumpsterKey;

    playSyncedAnimation(
        mp.players.local,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        SEARCH_ANIMATION_MS,
        1,
        0.0,
        false,
        false,
        false
    );

    pendingLootTimeout = setTimeout(() => {
        pendingLootTimeout = null;
        stopAnim();
        mp.events.callRemote('Eye:Dumpster:TryLoot', dumpsterKey);
    }, SEARCH_ANIMATION_MS);
}

Eye.RegisterTargetPropModel(DUMPSTER_MODELS, {
    maxDistance: 2.5,
    raycastDistance: 4,
    isPropVisible: (prop) => {
        const key = getDumpsterKey(prop.modelHash, prop.position);
        return !isOnCooldown(key);
    },
    menu: [
        {
            id: 'dumpster_search',
            name: 'Cauta in gunoi',
            icon: 'fas fa-hand-back-fist',
            onSelect: (ctx) => {
                if (!Number.isFinite(ctx.entityHandle)) return;
                if (!ctx.entityPosition) return;
                if (!Number.isFinite(ctx.entityModelHash)) return;

                const handle = Number(ctx.entityHandle);
                if (!mp.game.entity.doesExist(handle)) return;

                handleSearchTrash(Number(ctx.entityModelHash), ctx.entityPosition);
            },
            isEnabled: () => pendingDumpsterKey === null
        }
    ]
});

mp.events.add('Eye:Dumpster:LootResult', (successRaw: boolean, dumpsterKeyRaw: string, cooldownUntilRaw: number) => {
    const success = Boolean(successRaw);
    const dumpsterKey = String(dumpsterKeyRaw || '');
    const cooldownUntil = Number(cooldownUntilRaw || 0);

    clearPendingLootTimeout();

    if (pendingDumpsterKey === dumpsterKey) {
        pendingDumpsterKey = null;
    }

    if (!success || !dumpsterKey) return;
    lootedCooldownByDumpsterKey.set(dumpsterKey, cooldownUntil);
});
