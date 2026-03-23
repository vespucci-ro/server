import { Locations } from './cleaningLocations';
import { playSyncedScenario, stopAnim } from '../miscs/animation';

let isJobActive = false;
let activeLocationIndex = -1;
let currentBlip: BlipMp | null = null;
let tasks: { type: 'broom' | 'window', pos: Vector3, heading: number, marker: MarkerMp | null }[] = [];
let totalTasks = 0;
let isWorking = false;
let interactionIdx = -1; // Index of task player is inside
let finishSubtitleEnd = 0;
let finishRewardAmount = 0;
let lastCheck = 0;
let jobVehicleRemoteId = -1;
const MAX_TASK_DISTANCE_FROM_JOB_VEHICLE = 100.0;
const HUD_SAFE_SUBTITLE_Y = 0.89;

function getJobVehicle(): VehicleMp | null {
    if (jobVehicleRemoteId === -1) return null;
    const veh = mp.vehicles.atRemoteId(jobVehicleRemoteId);
    if (!veh || !mp.vehicles.exists(veh)) return null;
    return veh;
}

function isNearJobVehicle(maxDistance: number): boolean {
    const jobVeh = getJobVehicle();
    if (!jobVeh) return false;

    const p = mp.players.local.position;
    const v = jobVeh.position;
    const dist = mp.game.system.vdist(p.x, p.y, p.z, v.x, v.y, v.z);
    return dist <= maxDistance;
}

// Cleanup function
function clearJobData(resetVehicle = false) {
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
    if (resetVehicle) {
        jobVehicleRemoteId = -1;
    }
}

mp.events.add('job:cleaner:start', (vehicleRemoteId: number) => {
    isJobActive = true;
    jobVehicleRemoteId = typeof vehicleRemoteId === 'number' ? vehicleRemoteId : -1;
    mp.events.call('showJobUI', false); // Close Job UI if open
    mp.gui.chat.push("Ai inceput jobul de curatenie! Asteapta locatia...");
});

mp.events.add('job:cleaner:stop', () => {
    isJobActive = false;
    clearJobData(true);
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

    // Create Tasks
    // Brooming
    loc.brooming.forEach(p => {
        const pos = new mp.Vector3(p.x, p.y, p.z);
        const marker = mp.markers.new(1, new mp.Vector3(pos.x, pos.y, pos.z - 1), 0.8, {
            color: [80, 180, 255, 120],
            visible: true,
            dimension: mp.players.local.dimension
        });

        tasks.push({ type: 'broom', pos, heading: p.heading, marker });
    });

    // Windows
    loc.windows.forEach(p => {
        const pos = new mp.Vector3(p.x, p.y, p.z);
        const marker = mp.markers.new(1, new mp.Vector3(pos.x, pos.y, pos.z - 1), 0.8, {
            color: [255, 200, 90, 120],
            visible: true,
            dimension: mp.players.local.dimension
        });

        tasks.push({ type: 'window', pos, heading: p.heading, marker });
    });

    totalTasks = tasks.length;

    const navTarget = loc.brooming[0] ?? loc.windows[0];
    if (navTarget) {
        const targetPos = new mp.Vector3(navTarget.x, navTarget.y, navTarget.z);
        currentBlip = mp.blips.new(1, targetPos, {
            name: `Curatenie: ${loc.name}`,
            color: 3,
            shortRange: false,
            scale: 0.85
        });

        if (currentBlip) {
            currentBlip.setRoute(true);
        }

        mp.game.ui.setNewWaypoint(navTarget.x, navTarget.y);
    }
});

// Key Bind
mp.keys.bind(0x45, true, async () => { // E key
    if (!isJobActive || isWorking || interactionIdx === -1) return;

    if (!isNearJobVehicle(MAX_TASK_DISTANCE_FROM_JOB_VEHICLE)) {
        mp.gui.chat.push('~r~Trebuie sa ai masina de serviciu aproape pentru a continua jobul.');
        return;
    }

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
        if (currentBlip && mp.blips.exists(currentBlip)) {
            currentBlip.destroy();
            currentBlip = null;
        }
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
        const canInteract = isNearJobVehicle(MAX_TASK_DISTANCE_FROM_JOB_VEHICLE);
        const promptText = canInteract
            ? "Apasa ~b~E~w~ pentru a curata."
            : "Adu ~b~masina de serviciu~w~ mai aproape ca sa cureti.";

        mp.game.graphics.drawText(promptText, [0.5, 0.8], {
            font: 4,
            color: [255, 255, 255, 255],
            scale: [0.5, 0.5],
            outline: true
        });
    }

    // Finish Subtitle
    if (Date.now() < finishSubtitleEnd) {
        if (finishRewardAmount === 0) {
            mp.game.graphics.drawText(`~w~Ai terminat munca! Se calculeaza recompensa...`, [0.5, HUD_SAFE_SUBTITLE_Y], {
                font: 0,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });
        } else {
            mp.game.graphics.drawText(`~w~Ai terminat munca si ai fost rasplatit cu ~g~$${finishRewardAmount}~w~!`, [0.5, HUD_SAFE_SUBTITLE_Y], {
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

    mp.game.graphics.drawText(text, [0.5, HUD_SAFE_SUBTITLE_Y], {
        font: 0,
        color: [255, 255, 255, 255],
        scale: [0.4, 0.4],
        outline: true
    });
});