// Client-side jail system
import { PlayerData } from '../players/data';

let isJailed = false;
let jailCheckpoints: any[] = [];
let currentCpIndex = 0;
let checkpoint: any = null;
let checkpointMarker: any = null;

// Random scenarios for jail activities
const JAIL_SCENARIOS = [
    'WORLD_HUMAN_PUSH_UPS',
    'WORLD_HUMAN_SIT_UPS',
    'WORLD_HUMAN_STAND_IMPATIENT',
    'WORLD_HUMAN_LEANING',
    'WORLD_HUMAN_SMOKING',
    'WORLD_HUMAN_AA_SMOKE',
    'WORLD_HUMAN_DRINKING',
    'WORLD_HUMAN_CLIPBOARD'
];

function getRandomScenario(): string {
    return JAIL_SCENARIOS[Math.floor(Math.random() * JAIL_SCENARIOS.length)];
}

// Check jail status on data update
mp.events.add('PlayerData:Updated', () => {
    if (!PlayerData || !PlayerData.jailed) return;

    const shouldBeJailed = PlayerData.jailed.checkpoints && PlayerData.jailed.checkpoints > 0;

    if (shouldBeJailed && !isJailed) {
        // Should be jailed but not currently - this handles reconnects
        isJailed = true;
        mp.game.ui.displayRadar(false);
    } else if (!shouldBeJailed && isJailed) {
        // Should not be jailed but currently is
        endJail();
    }
});

// Start jail mode
mp.events.add('Jail:Start', (checkpointsData: any) => {
    isJailed = true;
    jailCheckpoints = checkpointsData;
    currentCpIndex = 0;

    // Reset processing state (important for reconnects)
    isProcessingCheckpoint = false;

    // Ensure player is not frozen from previous session
    const player = mp.players.local;
    player.freezePosition(false);
    mp.game.controls.enableAllControlActions(0);

    // Create first checkpoint
    createCheckpoint();

    mp.game.ui.displayRadar(false);
});

// End jail mode
function endJail() {
    isJailed = false;

    // Destroy checkpoint
    if (checkpoint) {
        checkpoint.destroy();
        checkpoint = null;
    }

    if (checkpointMarker) {
        checkpointMarker.destroy();
        checkpointMarker = null;
    }

    mp.game.ui.displayRadar(true);
}

mp.events.add('Jail:End', () => {
    endJail();
});

function createCheckpoint() {
    if (!isJailed || jailCheckpoints.length === 0) return;

    const cp = jailCheckpoints[currentCpIndex];

    // Destroy old checkpoint
    if (checkpoint) {
        checkpoint.destroy();
    }
    if (checkpointMarker) {
        checkpointMarker.destroy();
    }

    // Create checkpoint
    checkpoint = mp.checkpoints.new(1, new mp.Vector3(cp.x, cp.y, cp.z - 1), 1.5, {
        color: [255, 165, 0, 200],
        visible: true,
        dimension: mp.players.local.dimension
    });

    // Create marker
    checkpointMarker = mp.markers.new(1, new mp.Vector3(cp.x, cp.y, cp.z - 1), 1.5, {
        color: [255, 165, 0, 100],
        visible: true,
        dimension: mp.players.local.dimension
    });
}

let isProcessingCheckpoint = false;

// Render event for control disabling and checkpoint checking
mp.events.add('render', () => {
    if (!isJailed) return;

    // Disable controls
    mp.game.controls.disableControlAction(0, 21, true); // Sprint
    mp.game.controls.disableControlAction(0, 22, true); // Jump
    mp.game.controls.disableControlAction(0, 24, true); // Attack
    mp.game.controls.disableControlAction(0, 25, true); // Aim
    mp.game.controls.disableControlAction(0, 140, true); // Melee attack light
    mp.game.controls.disableControlAction(0, 141, true); // Melee attack heavy
    mp.game.controls.disableControlAction(0, 142, true); // Melee attack alternate
    mp.game.controls.disableControlAction(0, 257, true); // Attack 2
    mp.game.controls.disableControlAction(0, 263, true); // Melee Attack 1
    mp.game.controls.disableControlAction(0, 264, true); // Melee Attack 2

    // Check for checkpoint entry
    if (!checkpoint || isProcessingCheckpoint) return;

    const player = mp.players.local;
    const cp = jailCheckpoints[currentCpIndex];
    const dist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, cp.x, cp.y, cp.z);

    if (dist < 1.5) {
        onCheckpointEnter();
    }
});

async function onCheckpointEnter() {
    if (isProcessingCheckpoint) return;
    isProcessingCheckpoint = true;

    const player = mp.players.local;

    // Freeze player
    mp.game.controls.disableAllControlActions(0);
    player.freezePosition(true);

    // Play random scenario
    const scenario = getRandomScenario();
    mp.game.streaming.requestAnimDict(scenario);

    // Wait a bit for animation to load
    await new Promise(resolve => setTimeout(resolve, 100));
    player.taskStartScenarioInPlace(scenario, 0, true)

    // Wait 5 seconds
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Clear scenario
    player.clearTasks();

    // Unfreeze
    player.freezePosition(false);
    mp.game.controls.enableAllControlActions(0);

    // Notify server
    mp.events.callRemote('Jail:CheckpointReached');

    // Move to next checkpoint
    currentCpIndex = (currentCpIndex + 1) % jailCheckpoints.length;
    createCheckpoint();

    isProcessingCheckpoint = false;
}

console.log('[JAIL] Client jail system loaded');
