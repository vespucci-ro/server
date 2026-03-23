import { Keybinds } from "@/keybinds";
import { Key } from '../miscs/enums';
import { ProgressBar } from "@/miscs/progressbar";
import { player, PlayerData } from "@/players/data";
import { Config } from "@shared/config";
import { playSyncedAnimation, stopAnim } from '@/miscs/animation';
import { Core } from "@/core";

let selectedPlayer: PlayerMp | null = null;
let currentlyUsing = false as boolean | string;
let availableTargets: PlayerMp[] = [];
let currentTargetIndex: number = 0;
let isUncuffing = false;
let cuffedTargetIds: number[] = [];
let medicalProgressActive = false;

const getPlayerByRemoteId = (remoteId: number): PlayerMp | null => {
    const playersAny = mp.players;
    if (playersAny.atRemoteId) {
        return playersAny.atRemoteId(remoteId) as PlayerMp;
    }
    let found: PlayerMp | null = null;
    mp.players.forEach((p: PlayerMp) => {
        if (p.remoteId === remoteId) {
            found = p;
        }
    });
    return found;
};

// --- Medical System ---

mp.events.add('medical:use', (item: string) => {
    switch (item) {
        case 'bandage': {
            currentlyUsing = 'bandage';
            startTargetSelection();
            break;
        }
        case 'medkit': {
            currentlyUsing = 'medkit';
            startTargetSelection();
            break;
        }
    }
})

// --- Armor System ---
mp.events.add('armor:use', () => {
    playSyncedAnimation(mp.players.local, "clothingtie", "try_tie_neutral_a", 8.0, 8.0, -1, 48, 0, false, false, false);
    ProgressBar.start('Pui vesta antiglonț', 2000, (success: boolean) => {
        player.clearTasks();
        if (success) {
            mp.events.callRemote('armor:use', 'armor');
        }
    }, true)
})

// --- Handcuffs System Events ---

mp.events.add('handcuffs:use', async () => {
    currentlyUsing = 'handcuffs';
    startTargetSelection();
})

mp.events.add('handcuffs:useKey', async () => {
    // Request list of valid cuffed targets from server to ensure sync
    const result = await mp.events.callRemoteProc('handcuffs:getCuffedTargets');
    const ids = typeof result === 'string' ? JSON.parse(result) : result;
    cuffedTargetIds = Array.isArray(ids) ? ids : [];

    if (cuffedTargetIds.length === 0) {
        mp.events.call('notification:show', 'Niciun jucator incatusat in apropiere.', 'error');
        return;
    }

    currentlyUsing = 'handcuff_key';
    startTargetSelection();
})

// --- Helper to Reset & Start Render ---
function startTargetSelection() {
    selectedPlayer = null;
    currentTargetIndex = 0;
    availableTargets = [];
    mp.events.remove('render', selectPlayerRender);
    mp.events.add('render', selectPlayerRender);
}

// --- Target Selection Render Logic ---

function selectPlayerRender() {
    if (!currentlyUsing) {
        mp.events.remove('render', selectPlayerRender);
        return;
    }

    availableTargets = [];

    // Filter Targets
    if (currentlyUsing === 'handcuff_key') {
        cuffedTargetIds.forEach((remoteId) => {
            const target = getPlayerByRemoteId(remoteId);
            if (target) availableTargets.push(target);
        });
    } else if (currentlyUsing === 'medkit' || currentlyUsing === 'bandage') {
        availableTargets.push(mp.players.local);
        mp.players.forEachInRange(mp.players.local.position, 8, (target: PlayerMp) => {
            if (target !== mp.players.local && target.handle && target.handle !== 0) availableTargets.push(target);
        });
    } else if (currentlyUsing === 'handcuffs') {
        mp.players.forEachInRange(mp.players.local.position, 5, (target: PlayerMp) => {
            if (target !== mp.players.local) availableTargets.push(target);
        });
    }

    if (availableTargets.length === 0) {
        selectedPlayer = null;
        return;
    }

    if (currentTargetIndex >= availableTargets.length) {
        currentTargetIndex = 0;
    }

    const currentTarget = availableTargets[currentTargetIndex];
    selectedPlayer = currentTarget;

    if (currentTarget) {
        const isSelf = currentTarget === mp.players.local;
        const targetIndexStr = `(${currentTargetIndex + 1}/${availableTargets.length})`;

        // Visual Marker
        const markerColor = currentlyUsing === 'handcuff_key' ? [50, 255, 100, 200] :
            currentlyUsing === 'handcuffs' ? [200, 200, 0, 200] :
                [255, 255, 255, 200];

        mp.game.graphics.drawMarker(
            2, currentTarget.position.x, currentTarget.position.y, currentTarget.position.z + 1.0,
            0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
            markerColor[0], markerColor[1], markerColor[2], markerColor[3],
            true, false, 2, false, null, null, false
        );

        let targetText = "";
        switch (currentlyUsing) {
            case 'bandage':
                targetText = isSelf ? `~r~[ENTER]~w~ Foloseste bandajul pe tine~n~~w~[TAB/SAGETI]~w~ Schimba tinta` : `~r~[ENTER]~w~ Foloseste bandajul~n~~w~[TAB/SAGETI]~w~ Schimba tinta ${targetIndexStr}`;
                break;
            case 'medkit':
                targetText = isSelf ? `~c~[ENTER]~w~ Nu poti folosi trusa pe tine~n~~w~[TAB/SAGETI]~w~ Schimba tinta ${targetIndexStr}` : `~b~[ENTER]~w~ Foloseste trusa medicala~n~~w~[TAB/SAGETI]~w~ Schimba tinta ${targetIndexStr}`;
                break;
            case 'handcuffs':
                targetText = isSelf ? "" : `~y~[ENTER]~w~ Pune catuse~n~~w~[TAB/SAGETI]~w~ Schimba tinta ${targetIndexStr}`;
                break;
            case 'handcuff_key':
                targetText = `~g~[ENTER]~w~ Descatusa~n~~w~[TAB/SAGETI]~w~ Schimba tinta ${targetIndexStr}`;
                break;
        }

        if (targetText) {
            mp.game.graphics.drawText(targetText, [currentTarget.position.x, currentTarget.position.y, currentTarget.position.z + 0.9], {
                font: 0, color: [255, 255, 255, 255], scale: [0.3, 0.3], outline: true
            });
        }
    }
}

// --- Keybinds ---

Keybinds.register('medicaluseconfirm', true, () => {
    if (!currentlyUsing || !selectedPlayer) return;

    switch (currentlyUsing) {
        case 'bandage':
        case 'medkit': {
            const target = selectedPlayer;
            const type = currentlyUsing as string;
            closeSelectionMode();
            medicalProgressActive = true;

            const isMedkit = type === 'medkit';
            const duration = isMedkit ? 5000 : 3000;
            const label = isMedkit ? 'Aplici trusa medicala' : 'Aplici bandajul';

            if (isMedkit) {
                playSyncedAnimation(player, 'mini@cpr@char_a@cpr_str', 'cpr_pumpchest', 8.0, 8.0, -1, 1, 0, false, false, false);
            } else {
                playSyncedAnimation(player, 'missmic4', 'michael_tux_fidget', 8.0, 8.0, -1, 48, 0, false, false, false);
            }
            ProgressBar.start(label, duration, (success: boolean) => {
                medicalProgressActive = false;
                player.clearTasks();
                stopAnim();
                if (success) {
                    mp.events.callRemote('medical:use', type, target.remoteId);
                }
            }, true);
            break;
        }
        case 'handcuffs':
            if (selectedPlayer !== mp.players.local) {
                mp.events.callRemote('handcuffs:apply', selectedPlayer.remoteId);
                closeSelectionMode();
            } else {
                mp.events.call('notification:show', 'Nu iti poti pune catuse singur.', 'error');
            }
            break;
        case 'handcuff_key':
            if (cuffedTargetIds.includes(selectedPlayer.remoteId)) {
                mp.events.callRemote('handcuffs:remove', selectedPlayer.remoteId);
                closeSelectionMode();
            } else {
                mp.events.call('notification:show', 'Acest jucator nu este incatusat.', 'error');
            }
            break;
    }
}, Key.ENTER, false)

function closeSelectionMode() {
    currentlyUsing = false;
    selectedPlayer = null;
    availableTargets = [];
    currentTargetIndex = 0;
    mp.events.remove('render', selectPlayerRender);
}

Keybinds.register('medicalusecancel', true, () => {
    if (currentlyUsing) {
        closeSelectionMode();
        return;
    }

    if (medicalProgressActive) {
        medicalProgressActive = false;
        ProgressBar.stop();
        player.clearTasks();
        stopAnim();
    }
}, Key.ESCAPE, false)

Keybinds.register('medicalusecancelback', true, () => {
    if (currentlyUsing) {
        closeSelectionMode();
        return;
    }

    if (medicalProgressActive) {
        medicalProgressActive = false;
        ProgressBar.stop();
        player.clearTasks();
        stopAnim();
    }
}, Key.BACKSPACE, false)

Keybinds.register('medicalswitchright', true, () => {
    if (currentlyUsing && availableTargets.length > 0) {
        currentTargetIndex = (currentTargetIndex + 1) % availableTargets.length;
    }
}, Key.RIGHT, false)

Keybinds.register('medicalswitchleft', true, () => {
    if (currentlyUsing && availableTargets.length > 0) {
        currentTargetIndex = (currentTargetIndex - 1 + availableTargets.length) % availableTargets.length;
    }
}, Key.LEFT, false)

// --- Handcuff Loop / Sync Logic ---

let handcuffInterval: number | null = null;
let lastAnimCheck = 0;
let lastNetworkSync = 0;
const CHECK_INTERVAL = 500;
const NETWORK_SYNC_INTERVAL = 3000;

const requestSyncAnim = (dict: string, name: string, speed: number = 8.0, speedMultiplier: number = 8.0, duration: number = -1, flag: number = 1, playbackRate: number = 0.0, lockX: boolean = false, lockY: boolean = false, lockZ: boolean = false) => {
    playSyncedAnimation(mp.players.local, dict, name, speed, speedMultiplier, duration, flag, playbackRate, lockX, lockY, lockZ);
};

const startHandcuffInterval = () => {
    if (handcuffInterval) return;
    lastNetworkSync = 0;

    handcuffInterval = setInterval(() => {
        if (!PlayerData) return;

        // If we are in the process of uncuffing, do NOT enforce the loop
        if (isUncuffing) return;

        const cuffed = !!PlayerData.cuffed;

        if (cuffed) {
            const now = Date.now();
            mp.players.local.setEnableHandcuffs(true);
            mp.game.controls.disableControlAction(0, 21, true); // Sprint
            mp.game.controls.disableControlAction(0, 24, true); // Attack
            mp.game.controls.disableControlAction(1, 25, true); // Aim
            mp.game.controls.disableControlAction(1, 22, true); // Jump
            mp.game.controls.disableControlAction(0, 23, true); // Enter Vehicle (F)
            mp.game.controls.disableControlAction(0, 75, true); // Exit Vehicle (F)
            mp.game.controls.disableControlAction(0, 71, true); // Vehicle Accelerate
            mp.game.controls.disableControlAction(0, 72, true); // Vehicle Brake/Reverse
            mp.game.controls.disableControlAction(0, 59, true); // Vehicle Steering Left/Right
            mp.game.controls.disableControlAction(0, 60, true); // Vehicle Steering Up/Down
            mp.game.controls.disableControlAction(0, 76, true); // Handbrake
            mp.game.controls.disableControlAction(0, 86, true); // Vehicle Horn


            // 1. Physical Anim Check
            if (now - lastAnimCheck > CHECK_INTERVAL) {
                const isPlaying = mp.players.local.isPlayingAnim(
                    Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.dict,
                    Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.anim, 3
                );
                if (!isPlaying) {
                    requestSyncAnim(
                        Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.dict,
                        Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.anim,
                        8.0, 1.0, -1, 50, 0.0, false, false, false
                    );
                }
                lastAnimCheck = now;
            }
            // 2. Network Sync
            if (now - lastNetworkSync > NETWORK_SYNC_INTERVAL) {
                requestSyncAnim(
                    Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.dict,
                    Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.anim,
                    8.0, 1.0, -1, 50, 0.0, false, false, false
                );
                lastNetworkSync = now;
            }
        } else {
            // Not cuffed: Ensure cleanup
            cleanupHandcuffs();
        }
    }, 1);
};

// Helper function to thoroughly clean up handcuff state
function cleanupHandcuffs() {
    mp.players.local.setEnableHandcuffs(false);

    // Explicitly enable controls again (just to be safe)
    mp.game.controls.enableControlAction(0, 21, true);
    mp.game.controls.enableControlAction(0, 24, true);
    mp.game.controls.enableControlAction(1, 25, true);
    mp.game.controls.enableControlAction(1, 22, true);

    stopAnim(); // Stops the looping animation (synced to all players)

    if (handcuffInterval) {
        clearInterval(handcuffInterval);
        handcuffInterval = null;
    }
}

mp.events.add('client:handcuffs:playAnimation', (targetId: number, officerId: number) => {
    if (mp.players.local.remoteId === targetId) {
        const anim = Config.ArrestData.arrest_animations.pairs[1].suspect;
        requestSyncAnim(Config.ArrestData.arrest_animations.dictionary, anim, 8.0, 8.0, 3000, 0, 0.0, false, false, false);
        Core.Me('Este incatusat..');

        // Ensure flag is reset just in case
        isUncuffing = false;

        ProgressBar.start('Esti incatusat', 3000, () => {
            // Only start interval if we weren't uncuffed during the progress bar (rare edge case)
            if (!isUncuffing) {
                startHandcuffInterval();
            }
        }, false);
    } else if (mp.players.local.remoteId === officerId) {
        const anim = Config.ArrestData.arrest_animations.pairs[1].officer;
        requestSyncAnim(Config.ArrestData.arrest_animations.dictionary, anim, 8.0, 8.0, 3000, 0, 0.0, false, false, false);
        Core.Me('Pune catusele..');
        ProgressBar.start('Pui catusele', 3000, () => { }, false);
    }
});

mp.events.add('client:handcuffs:startLoop', (targetId: number) => {
    if (mp.players.local.remoteId === targetId) {
        requestSyncAnim(
            Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.dict,
            Config.ArrestData.arrest_animations.looping_states.suspect_cuffed_idle.anim,
            8.0, 1.0, -1, 50, 0.0, false, false, false
        );
        startHandcuffInterval();
    }
});

mp.events.add('client:handcuffs:playRemoveAnimation', (targetId: number, officerId: number) => {
    if (mp.players.local.remoteId === targetId) {
        // 1. Flag as uncuffing immediately to pause the interval logic
        isUncuffing = true;

        // 2. Force local variable update immediately for UI reactivity
        if (PlayerData) PlayerData.cuffed = false;

        const uncuffAnim = Config.UnCuff.uncuff_animations.suspect;

        // Play the uncuff animation
        requestSyncAnim(uncuffAnim.dict, uncuffAnim.anim, 8.0, 8.0, 3000, 0, 0.0, false, false, false);

        ProgressBar.start('Esti descatusat', 3000, () => {
            // 3. COMPLETE CLEANUP
            isUncuffing = false;
            cleanupHandcuffs();
        }, false);

    } else if (mp.players.local.remoteId === officerId) {
        const uncuffAnim = Config.UnCuff.uncuff_animations.officer;
        requestSyncAnim(uncuffAnim.dict, uncuffAnim.anim, 8.0, 8.0, 3000, 0, 0.0, false, false, false);
        Core.Me('Scoate catusele persoanei..')
        ProgressBar.start('Scoti catusele', 3000, () => { }, false);
    }
});

mp.events.add('Core:PlayerReady', () => {
    startHandcuffInterval();
})

// --- Toolbox (Vehicle Repair) System ---

let selectedVehicle: VehicleMp | null = null;
let availableVehicles: VehicleMp[] = [];
let currentVehicleIndex = 0;
let isToolboxActive = false;
let toolboxItemId: number | null = null;

mp.events.add('toolbox:use', (itemId: number) => {
    if(mp.players.local.vehicle) return;
    toolboxItemId = itemId;
    selectedVehicle = null;
    currentVehicleIndex = 0;
    availableVehicles = [];
    isToolboxActive = true;
});

// Register render once — guard with isToolboxActive
mp.events.add('render', toolboxVehicleRender);

function toolboxVehicleRender() {
    if (!isToolboxActive) return;
    availableVehicles = [];
    mp.vehicles.forEachInRange(mp.players.local.position, 10, (veh: VehicleMp) => {
        if (veh && veh.handle) availableVehicles.push(veh);
    });

    if (availableVehicles.length === 0) {
        selectedVehicle = null;
        return;
    }

    if (currentVehicleIndex >= availableVehicles.length) currentVehicleIndex = 0;
    selectedVehicle = availableVehicles[currentVehicleIndex];
    if (!selectedVehicle || !selectedVehicle.handle) return;

    const vehPos = selectedVehicle.position;
    const indexStr = `(${currentVehicleIndex + 1}/${availableVehicles.length})`;

    mp.game.graphics.drawMarker(
        2, vehPos.x, vehPos.y, vehPos.z + 1.5,
        0, 0, 0, 180, 0, 0, 0.4, 0.4, 0.4,
        255, 165, 0, 200,
        true, false, 2, false, null, null, false
    );

    mp.game.graphics.drawText(
        `~y~[ENTER]~w~ Repara vehiculul~n~~w~[SAGETI]~w~ Schimba vehiculul ${indexStr}`,
        [vehPos.x, vehPos.y, vehPos.z + 1.5],
        { font: 0, color: [255, 255, 255, 255], scale: [0.3, 0.3], outline: true }
    );
}

function closeToolboxMode() {
    isToolboxActive = false;
    selectedVehicle = null;
    toolboxItemId = null;
    availableVehicles = [];
}

Keybinds.register('toolboxconfirm', true, () => {
    if (!isToolboxActive || !selectedVehicle || !selectedVehicle.handle) return;

    const vehicle = selectedVehicle;
    const itemId = toolboxItemId;
    closeToolboxMode();

    // Teleport player in front of vehicle using vehicle-local coords (Y+ = front, X- = left)
    const vehPos = vehicle.position;
    const frontPos = mp.game.entity.getOffsetFromInWorldCoords(vehicle.handle, 0, 3.0, 0);

    player.position = new mp.Vector3(frontPos.x, frontPos.y, vehPos.z);

    // Face the vehicle center from the offset position
    const dx = vehPos.x - frontPos.x;
    const dy = vehPos.y - frontPos.y;
    player.heading = (Math.atan2(dx, dy) * (180 / Math.PI) + 180 + 360) % 360;

    // Play repair animation
    playSyncedAnimation(player, 'mini@repair', 'fixing_a_player', 8.0, 8.0, -1, 1, 0.0, false, false, false);

    // Open bonnet (door index 4 = hood in GTA V)
    mp.game.invoke('0x7AD9E6CE657D69E3', vehicle.handle, 4, false, false); // SET_VEHICLE_DOOR_OPEN

    // Progress bar
    ProgressBar.start('Repari vehiculul', 8000, (success: boolean) => {
        player.clearTasks();
        mp.game.invoke('0x93D9BD300D7789E5', vehicle.handle, 4, false); // SET_VEHICLE_DOOR_SHUT
        if (success) {
            mp.events.callRemote('toolbox:repair', vehicle.remoteId, itemId);
        }
    }, true);
}, Key.ENTER, false);

Keybinds.register('toolboxcancel', true, () => {
    if (isToolboxActive) closeToolboxMode();
}, Key.ESCAPE, false);

Keybinds.register('toolboxcancelback', true, () => {
    if (isToolboxActive) closeToolboxMode();
}, Key.BACKSPACE, false);

Keybinds.register('toolboxnext', true, () => {
    if (!isToolboxActive || availableVehicles.length === 0) return;
    currentVehicleIndex = (currentVehicleIndex + 1) % availableVehicles.length;
}, Key.RIGHT, false);

Keybinds.register('toolboxprev', true, () => {
    if (!isToolboxActive || availableVehicles.length === 0) return;
    currentVehicleIndex = (currentVehicleIndex - 1 + availableVehicles.length) % availableVehicles.length;
}, Key.LEFT, false);
