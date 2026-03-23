
// Configuration
const carryConfig = {
    personCarrying: {
        animDict: "missfinale_c2mcs_1",
        anim: "fin_c2_mcs_1_camman",
        flag: 49,
    },
    personCarried: {
        animDict: "nm",
        anim: "firemans_carry",
        attachX: 0.27,
        attachY: 0.15,
        attachZ: 0.63,
        flag: 33,
    },
};

// Local State
let currentCarry = {
    inProgress: false,
    type: null as 'carrying' | 'beingcarried' | null,
    carrierId: null as number | null,
    targetId: null as number | null,
};

let carryCooldownUntil = 0;
const CLIENT_CARRY_COOLDOWN_MS = 3000;

// Global Attachment Tracking (For sync on all clients)
const activeCarryAttachments = new Map<number, number>(); // targetRemoteId -> carrierRemoteId

// Helper to check state (can be exported if needed)
export function getIsCarrying() {
    return currentCarry.inProgress && currentCarry.type === 'carrying';
}
export function getIsBeingCarried() {
    return currentCarry.inProgress && currentCarry.type === 'beingcarried';
}

// --- Event Handlers ---

// 1. Sync Attachment (All Clients)
mp.events.add('carry:attachPair', (carrierRemoteId: number, targetRemoteId: number) => {
    const carrier = mp.players.atRemoteId(carrierRemoteId);
    const target = mp.players.atRemoteId(targetRemoteId);

    // If entities are not streamed in yet, we can't attach visually right now, 
    // but we should track it so 'entityStreamIn' can handle it (handled below).
    // Actually, the server sets Shared Variables, so 'entityStreamIn' below handles late joiners.
    // This event is for immediate action for players already in range.

    if (carrier && target && carrier.handle && target.handle) {
        performAttach(carrier, target, carrierRemoteId, targetRemoteId);
    }
});

// 2. Sync Detach (All Clients)
mp.events.add('carry:detachPair', (carrierRemoteId: number, targetRemoteId: number) => {
    const target = mp.players.atRemoteId(targetRemoteId);

    // If we were tracking this pair, stop tracking
    if (activeCarryAttachments.get(targetRemoteId) === carrierRemoteId) {
        activeCarryAttachments.delete(targetRemoteId);
    }

    if (target && target.handle) {
        target.detach(false, false);
        target.clearTasks(); // Stop animation
    }
});

// 3. Local Player: Carry Started
mp.events.add('carry:started', (targetRemoteId: number) => {
    currentCarry.inProgress = true;
    currentCarry.type = 'carrying';
    currentCarry.targetId = targetRemoteId;

    // Animation handled by server:playSyncedAnimation for robust sync
});

// 4. Local Player: Being Carried
mp.events.add('carry:beingCarried', (carrierRemoteId: number) => {
    currentCarry.inProgress = true;
    currentCarry.type = 'beingcarried';
    currentCarry.carrierId = carrierRemoteId;

    // Animation handled by server:playSyncedAnimation for robust sync
});

// 5. Local Player: Carry Stopped (Both roles)
mp.events.add('carry:stopped', () => {
    currentCarry.inProgress = false;
    currentCarry.type = null;
    currentCarry.carrierId = null;
    currentCarry.targetId = null;

    mp.players.local.clearTasks();
    mp.players.local.detach(false, false);

    carryCooldownUntil = Date.now() + CLIENT_CARRY_COOLDOWN_MS;
});


// --- Helper Functions ---

function performAttach(carrier: PlayerMp, target: PlayerMp, carrierRemoteId: number, targetRemoteId: number) {
    try {
        if (activeCarryAttachments.get(targetRemoteId) === carrierRemoteId) return; // Already attached locally

        // Detach first to be safe
        target.detach(false, false);
        target.clearTasks();

        // Native Attach
        target.attachTo(
            carrier.handle,
            0, // SKEL_ROOT
            carryConfig.personCarried.attachX,
            carryConfig.personCarried.attachY,
            carryConfig.personCarried.attachZ,
            0.0, 0.0, 0.0, // Rot
            true, // p9 (invincible?) usually false
            false, // useSoftPinning
            false, // collision
            false, // isPed
            2, // vertexIndex
            true // fixedRot
        );

        activeCarryAttachments.set(targetRemoteId, carrierRemoteId);
    } catch (e) {
        mp.console.logInfo(`[Carry] Attach Error: ${e}`);
    }
}
// playAnimEx Removed as server handles it.



// --- Stream In Logic (Robust Sync) ---
mp.events.add('entityStreamIn', (entity: EntityMp) => {
    if (entity.type !== 'player') return;

    // A. Carry Logic (Shoulder)
    // If entity is being carried
    const carrierId = entity.getVariable('carriedBy');
    if (carrierId != null) {
        const carrier = mp.players.atRemoteId(carrierId as number);
        if (carrier && carrier.handle) {
            performAttach(carrier, entity as PlayerMp, carrierId as number, entity.remoteId);
        }
    }
    // If entity is carrying someone (and that person is also streamed in)
    const targetId = entity.getVariable('carryTarget');
    if (targetId != null) {
        const target = mp.players.atRemoteId(targetId as number);
        if (target && target.handle) {
            performAttach(entity as PlayerMp, target, entity.remoteId, targetId as number);
        }
    }

    // B. Lift Logic (Front)
    const lifterId = entity.getVariable('liftedBy');
    if (lifterId != null) {
        const lifter = mp.players.atRemoteId(lifterId as number);
        if (lifter && lifter.handle) {
            performAttachLift(lifter, entity as PlayerMp);
        }
    }
    const liftTargetId = entity.getVariable('liftTarget');
    if (liftTargetId != null) {
        const liftTarget = mp.players.atRemoteId(liftTargetId as number);
        if (liftTarget && liftTarget.handle) {
            performAttachLift(entity as PlayerMp, liftTarget);
        }
    }
});

// --- Sync Event Handlers for Lift ---
mp.events.add('client:attachLift', (targetRemoteId: number, carrierRemoteId: number) => {
    const carrier = mp.players.atRemoteId(carrierRemoteId);
    const target = mp.players.atRemoteId(targetRemoteId);
    if (carrier && target && carrier.handle && target.handle) {
        performAttachLift(carrier, target);
    }
});

mp.events.add('client:detachLift', (targetRemoteId: number, carrierRemoteId: number) => {
    const target = mp.players.atRemoteId(targetRemoteId);
    if (target && target.handle) {
        target.detach(false, false);
        target.clearTasks();
    }
});

function performAttachLift(carrier: PlayerMp, target: PlayerMp) {
    mp.game.invoke('0x6B9BBD38AB0796DF',
        target.handle,
        carrier.handle,
        0,
        0.0, 0.5, 0.5,     // Front
        0.0, 0.0, 0.0,
        false,
        false,
        false,
        true,
        2,
        true
    );
}

// --- Control Restrictions (Render Loop) ---
mp.events.add('render', () => {
    const player = mp.players.local;
    if (!player) return;

    // 1. CARRY LOGIC (Local State Optimized)
    if (currentCarry.inProgress) {
        if (currentCarry.type === 'carrying') {
            disableControlsCarrier();
        } else if (currentCarry.type === 'beingcarried') {
            disableControlsCarried();
        }
    }

    // 2. LIFT LOGIC (Variable State)
    // Carrier
    if (player.getVariable('liftTarget')) {
        disableControlsCarrier();
    }
    // Carried (Lifted)
    if (player.getVariable('liftedBy')) {
        disableControlsCarried();
    }
});

function disableControlsCarrier() {
    mp.game.controls.disableControlAction(0, 24, true);
    mp.game.controls.disableControlAction(0, 257, true);
    mp.game.controls.disableControlAction(0, 140, true);
    mp.game.controls.disableControlAction(0, 141, true);
    mp.game.controls.disableControlAction(0, 142, true);

    mp.game.controls.disableControlAction(0, 21, true);
    mp.game.controls.disableControlAction(0, 22, true);
}

function disableControlsCarried() {
    mp.game.controls.disableControlAction(0, 24, true);
    mp.game.controls.disableControlAction(0, 257, true);
    mp.game.controls.disableControlAction(0, 140, true);
    mp.game.controls.disableControlAction(0, 141, true);
    mp.game.controls.disableControlAction(0, 142, true);

    mp.game.controls.disableControlAction(0, 21, true);
    mp.game.controls.disableControlAction(0, 22, true);

    mp.game.controls.disableControlAction(0, 30, true);
    mp.game.controls.disableControlAction(0, 31, true);
    mp.game.controls.disableControlAction(0, 32, true);
    mp.game.controls.disableControlAction(0, 33, true);
    mp.game.controls.disableControlAction(0, 34, true);
    mp.game.controls.disableControlAction(0, 35, true);

    mp.game.controls.disableControlAction(0, 23, true);
    mp.game.controls.disableControlAction(0, 75, true);
}
