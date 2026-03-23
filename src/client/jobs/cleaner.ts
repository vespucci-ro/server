import { Locations } from './cleaningLocations';
import { playSyncedScenario, stopAnim } from '../miscs/animation';

let isJobActive = false;
let activeLocationIndex = -1;
let currentBlip: BlipMp | null = null;
let tasks: { type: 'broom' | 'window', pos: Vector3, heading: number, marker: MarkerMp }[] = [];
let totalTasks = 0;
let isWorking = false;
let interactionIdx = -1; // Index of task player is inside
let finishSubtitleEnd = 0;
let finishRewardAmount = 0;
let lastCheck = 0;

// Cleanup function
function clearJobData() {
    if (currentBlip && mp.blips.exists(currentBlip)) {
        currentBlip.destroy();
        currentBlip = null;
    }

    tasks.forEach(task => {
        if (task.marker && mp.markers.exists(task.marker)) task.marker.destroy();
    });
    tasks = [];
    activeLocationIndex = -1;
    interactionIdx = -1;
    isWorking = false;
    lastCheck = 0;
}

mp.events.add('job:cleaner:start', () => {
    isJobActive = true;
    mp.events.call('showJobUI', false); // Close Job UI if open
    mp.gui.chat.push("Ai inceput jobul de curatenie! Asteapta locatia...");
});

mp.events.add('job:cleaner:stop', () => {
    isJobActive = false;
    clearJobData();
    mp.gui.chat.push("Ai incheiat jobul de curatenie.");
});

mp.events.add('job:cleaner:finishInfo', (reward: number) => {
    finishRewardAmount = reward;
    finishSubtitleEnd = Date.now() + 5000; // Show for 5 seconds
});

mp.events.add('job:cleaner:newLocation', (locationIdx: number) => {
    if (!isJobActive) return;

    clearJobData();
    finishRewardAmount = 0;
    finishSubtitleEnd = 0;
    activeLocationIndex = locationIdx;
    const loc = Locations[locationIdx];

    if (!loc) return;

    // Waypoint
    mp.game.ui.setNewWaypoint(loc.brooming[0].x, loc.brooming[0].y);

    // Create Tasks
    // Brooming
    loc.brooming.forEach(p => {
        const marker = mp.markers.new(1, new mp.Vector3(p.x, p.y, p.z - 1.0), 1.0,
            { color: [255, 165, 0, 150], dimension: mp.players.local.dimension, visible: true });

        tasks.push({ type: 'broom', pos: new mp.Vector3(p.x, p.y, p.z), heading: p.heading, marker });
    });

    // Windows
    loc.windows.forEach(p => {
        const marker = mp.markers.new(1, new mp.Vector3(p.x, p.y, p.z - 1.0), 1.0,
            { color: [0, 191, 255, 150], dimension: mp.players.local.dimension, visible: true });

        tasks.push({ type: 'window', pos: new mp.Vector3(p.x, p.y, p.z), heading: p.heading, marker });
    });

    totalTasks = tasks.length;

    // Blip
    currentBlip = mp.blips.new(1, new mp.Vector3(loc.brooming[0].x, loc.brooming[0].y, loc.brooming[0].z), {
        name: `Curatenie: ${loc.name}`,
        color: 66,
        shortRange: false,
        scale: 1.0
    });
    currentBlip.setRoute(true);
});

// Key Bind
mp.keys.bind(0x45, true, async () => { // E key
    if (!isJobActive || isWorking || interactionIdx === -1) return;

    const task = tasks[interactionIdx];
    if (!task) return;

    isWorking = true;
    interactionIdx = -1; // Hide prompt
    mp.players.local.freezePosition(true);
    mp.players.local.setHeading(task.heading);

    // Play Scenario
    if (task.type === 'broom') {
        playSyncedScenario(mp.players.local, 'WORLD_HUMAN_BROOMING');
    } else {
        playSyncedScenario(mp.players.local, 'WORLD_HUMAN_MAID_CLEAN');
    }

    // Wait 10s
    await new Promise(r => setTimeout(r, 10000));

    if (!isJobActive) return; // check if job stopped

    stopAnim();
    mp.players.local.freezePosition(false);
    isWorking = false;

    // Remove Task
    if (task.marker && mp.markers.exists(task.marker)) task.marker.destroy();

    // Find index in tasks array again (it might have shifted if async things happened, unlikely but safe)
    const currentIdx = tasks.indexOf(task);
    if (currentIdx !== -1) {
        tasks.splice(currentIdx, 1);
    }

    // Check Completion
    if (tasks.length === 0) {
        if (currentBlip) currentBlip.destroy();
        activeLocationIndex = -1;
        mp.events.callRemote('server:cleaner:locationFinished');
    }
});

// UI Render & Logic Loop
mp.events.add('render', () => {
    if (!isJobActive) return;

    // Interaction Check Loop (every 200ms)
    const now = Date.now();
    if (now - lastCheck > 200 && !isWorking) {
        lastCheck = now;
        interactionIdx = -1;

        if (activeLocationIndex !== -1) {
            const playerPos = mp.players.local.position;
            // Find closest task within 2.0m
            for (let i = 0; i < tasks.length; i++) {
                const t = tasks[i];
                const dist = mp.game.system.vdist(t.pos.x, t.pos.y, t.pos.z, playerPos.x, playerPos.y, playerPos.z);
                if (dist <= 2.0) {
                    interactionIdx = i;
                    break;
                }
            }
        }
    }

    // Interaction Prompt
    if (interactionIdx !== -1 && !isWorking) {
        mp.game.graphics.drawText("Apasa ~b~E~w~ pentru a curata.", [0.5, 0.8], {
            font: 4,
            color: [255, 255, 255, 255],
            scale: [0.5, 0.5],
            outline: true
        });
    }

    // Finish Subtitle
    if (Date.now() < finishSubtitleEnd) {
        if (finishRewardAmount === 0) {
            mp.game.graphics.drawText(`~w~Ai terminat munca! Se calculeaza recompensa...`, [0.5, 0.95], {
                font: 0,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });
        } else {
            mp.game.graphics.drawText(`~w~Ai terminat munca si ai fost rasplatit cu ~g~$${finishRewardAmount}~w~!`, [0.5, 0.95], {
                font: 0,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });
        }
        return;
    }

    if (activeLocationIndex === -1) return;
    const loc = Locations[activeLocationIndex];
    if (!loc) return;

    // Main status text
    const text = `~w~${loc.name}: Mai ai ~b~${tasks.length}/${totalTasks}~w~ tasks de facut.`;

    mp.game.graphics.drawText(text, [0.5, 0.95], {
        font: 0,
        color: [255, 255, 255, 255],
        scale: [0.4, 0.4],
        outline: true
    });
});