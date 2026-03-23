import { Eye } from '@/eye';
import { playSyncedAnimation, stopAnim } from '@/miscs/animation';

const BLANE_POSITIONS: Vector3[] = [
    new mp.Vector3(-514.71484375, -1698.0618896484375, 19.36800193786621),
    new mp.Vector3(-511.2789001464844, -1700.172607421875, 19.318782806396484),
    new mp.Vector3(-532.8548583984375, -1697.0609130859375, 19.272409439086914),
    new mp.Vector3(-531.8573608398438, -1694.6275634765625, 19.214231491088867),
    new mp.Vector3(-530.8462524414062, -1700.721435546875, 19.29697608947754),
    new mp.Vector3(-468.0525817871094, -1665.440185546875, 18.955568313598633),
    new mp.Vector3(-447.25604248046875, -1679.1505126953125, 19.02906036376953),
    new mp.Vector3(-452.454833984375, -1676.6943359375, 19.022846221923828),
    new mp.Vector3(-447.1894836425781, -1721.0760498046875, 18.637479782104492),
    new mp.Vector3(-426.7979431152344, -1701.468505859375, 19.076305389404297),
    new mp.Vector3(-421.6709289550781, -1696.7506103515625, 19.028533935546875),
    new mp.Vector3(-585.6148681640625, -1678.5625, 19.7230281829834),
    new mp.Vector3(-564.9339599609375, -1665.885498046875, 19.188840866088867),
    new mp.Vector3(-555.706787109375, -1640.9544677734375, 19.069486618041992),
    new mp.Vector3(-555.7548217773438, -1645.6912841796875, 19.12392234802246),
    new mp.Vector3(-537.3764038085938, -1621.6419677734375, 17.797834396362305),
    new mp.Vector3(-541.2214965820312, -1622.348388671875, 17.797840118408203),
    new mp.Vector3(-503.1019287109375, -1638.4146728515625, 17.797637939453125),
    new mp.Vector3(-500.879150390625, -1636.9091796875, 17.797773361206055),
    new mp.Vector3(-497.6068420410156, -1635.1453857421875, 17.797773361206055),
    new mp.Vector3(-503.42498779296875, -1631.6051025390625, 17.797780990600586)
];

const LOOT_ANIMATION_MS = 5000;
const REQUIRED_INTERACT_DISTANCE = 1.1;

const lootedCooldownByTarget = new Map<number, number>();
const targetPositionById = new Map<number, Vector3>();
let pendingLootTargetId: number | null = null;
let pendingLootTimeout: ReturnType<typeof setTimeout> | null = null;

function getDistance3D(a: Vector3, b: Vector3): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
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

function isOnCooldown(targetId: number): boolean {
    const until = lootedCooldownByTarget.get(targetId) || 0;
    return until > Date.now();
}

function handleRupeDezmembreaza(targetId: number): void {
    if (pendingLootTargetId !== null) return;
    if (isOnCooldown(targetId)) return;

    const targetPosition = targetPositionById.get(targetId);
    if (!targetPosition) return;

    const playerPosition = mp.players.local.position;
    const distance = getDistance3D(playerPosition, targetPosition);
    if (distance >= REQUIRED_INTERACT_DISTANCE) {
        mp.events.call('Notifications:Show', 'error', 'Loot', 'Trebuie sa fii mai aproape pentru a rupe/dezmembra.');
        return;
    }

    pendingLootTargetId = targetId;

    playSyncedAnimation(
        mp.players.local,
        'mini@repair',
        'fixing_a_player',
        8.0,
        8.0,
        LOOT_ANIMATION_MS,
        1,
        0.0,
        false,
        false,
        false
    );

    pendingLootTimeout = setTimeout(() => {
        // Mark as consumed before remote callback so response handler won't clear an expired handle.
        pendingLootTimeout = null;
        stopAnim();
        mp.events.callRemote('Eye:Blane:TryLoot', targetId);
    }, LOOT_ANIMATION_MS);
}

for (const position of BLANE_POSITIONS) {
    let registeredTargetId = -1;

    registeredTargetId = Eye.RegisterTargetPosition(position, {
        maxDistance: 2.5,
        marginDegrees: 8,
        isTargetVisible: () => !isOnCooldown(registeredTargetId),
        menu: [
            {
                id: 'blane_rupe_dezmembreaza',
                name: 'Rupe/Dezmembreaza',
                icon: 'fas fa-hand-back-fist',
                onSelect: () => handleRupeDezmembreaza(registeredTargetId),
                isEnabled: () => pendingLootTargetId === null && !isOnCooldown(registeredTargetId)
            }
        ]
    });

    targetPositionById.set(registeredTargetId, position);
}

mp.events.add('Eye:Blane:LootResult', (successRaw: boolean, targetIdRaw: number, cooldownUntilRaw: number) => {
    const success = Boolean(successRaw);
    const targetId = Number(targetIdRaw);
    const cooldownUntil = Number(cooldownUntilRaw || 0);

    clearPendingLootTimeout();

    if (pendingLootTargetId === targetId) {
        pendingLootTargetId = null;
    }

    if (!success || !Number.isFinite(targetId)) return;

    lootedCooldownByTarget.set(targetId, cooldownUntil);
});
