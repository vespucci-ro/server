// Removed unused Core import
import { playSyncedScenario, stopAnim } from "@/miscs/animation";
import { NPC, Vector4 } from "@/miscs/talktonpc";
import { Notifications } from "@/nui/notifications";
import { PlayerData } from "@/players/data";
import { NUI } from "@/nui/browser";
let JAIL_TASKS = [
    {
        "name": "puscarie",
        "x": 1578.14111328125,
        "y": 2561.153564453125,
        "z": 45.9881477355957,
        "heading": 22.689546585083008,
        "timestamp": "2026-03-01T18:06:05.597Z"
    },
    {
        "name": "puscarie",
        "x": 1583.1484375,
        "y": 2550.809326171875,
        "z": 45.9881477355957,
        "heading": -173.19898986816406,
        "timestamp": "2026-03-01T18:06:10.377Z"
    },
    {
        "name": "puscarie",
        "x": 1578.2510986328125,
        "y": 2543.70361328125,
        "z": 45.9881477355957,
        "heading": 104.55375671386719,
        "timestamp": "2026-03-01T18:06:14.126Z"
    },
    {
        "name": "puscarie",
        "x": 1575.4014892578125,
        "y": 2560.76025390625,
        "z": 45.9881591796875,
        "heading": -5.752084255218506,
        "timestamp": "2026-03-01T18:06:28.549Z"
    },
    {
        "name": "puscarie",
        "x": 1577.5413818359375,
        "y": 2569.861083984375,
        "z": 45.98796844482422,
        "heading": -39.997764587402344,
        "timestamp": "2026-03-01T18:06:32.452Z"
    }
]

const JAIL_SCENARIOS = [
    'WORLD_HUMAN_BROOMING',
];

let isDoingTasks = false as boolean;

NPC.create('Paznic', 'mp_s_m_armoured_01', new Vector4(1580.86279296875, 2566.148681640625, 45.9881477355957, 179.43360900878906), 'Alege sa faci task-uri ca sa iesi mai repede', 'JAIL', [
    {
        id: 1,
        text: 'Vreau sa fac taskuri',
        callback: () => {
            if (!PlayerData || !PlayerData.policejail || PlayerData.policejail.time <= 0) return Notifications.show('error', 'Eroare', 'Nu esti la inchisoare', 5000)

            isDoingTasks = true;

        }
    }

])

import { ProgressBar } from "@/miscs/progressbar";
import { Key } from "@/miscs/enums";

let isDoingAnim = false; // Prevent overlapping anims
let lastTaskIndex = -1; // Prevent doing the same task twice in a row

mp.events.add('render', () => {
    if (!isDoingTasks || !PlayerData || !PlayerData.policejail || PlayerData.policejail.time <= 0) return;

    // Auto-disable if not in jail
    if (PlayerData.policejail.time <= 0 && isDoingTasks) {
        isDoingTasks = false;
        return;
    }

    const playerPos = mp.players.local.position;

    JAIL_TASKS.forEach((task, index) => {
        // Skip rendering or interacting with the last completed task index
        if (index === lastTaskIndex) return;

        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, task.x, task.y, task.z);
        if (dist < 10 && !isDoingAnim) {
            // Draw marker
            mp.game.graphics.drawMarker(
                1, // Type
                task.x, task.y, task.z - 1.0, // Position
                0, 0, 0, // Direction
                0, 0, 0, // Rotation
                1, 1, 1, // Scale
                255, 234, 8, 100, // Color
                false, false, 2, false,
                null, null, false // Texture params undefined/null
            );

            if (dist < 1.0) {
                mp.game.graphics.drawText("Apasa ~y~E~w~ pentru a curata", [task.x, task.y, task.z], {
                    font: 4,
                    color: [255, 255, 255, 255],
                    scale: [0.4, 0.4],
                    outline: true
                });

                if (mp.keys.isDown(Key.E)) {
                    isDoingAnim = true;
                    playSyncedScenario(mp.players.local, JAIL_SCENARIOS[Math.floor(Math.random() * JAIL_SCENARIOS.length)]);

                    ProgressBar.start('Curata', 10000, (success: boolean) => {
                        stopAnim();
                        isDoingAnim = false;
                        if (success) {
                            lastTaskIndex = index; // Log the task as the last completed one
                            mp.events.callRemote('server:jailTaskComplete', 1);
                        }
                    }, false); // prevent cancelling so they must sit through it
                }
            }
        }
    });
});

// CEF Listeners
mp.events.add('jailClipboard:close', () => {
    NUI.SetFocus(false, false);
    mp.events.call('jailClipboard:toggle', false);
});

mp.events.add('jailClipboard:submit', (dataStr: string) => {
    NUI.SetFocus(false, false);
    mp.events.call('jailClipboard:toggle', false);
    try {
        const data = JSON.parse(dataStr);
        mp.events.callRemote('server:jailPlayer', data.targetId, data.months, data.reason);
    } catch (e) {
        console.error('[JailClipboard] Error parsing submit:', e);
    }
});

// Anti-Escape System
const JAIL_SPAWN = new mp.Vector3(1570.9345703125, 2546.26171875, 45.9881477355957);
const MAX_ESCAPE_DISTANCE = 100.0;

mp.events.add('render', () => {
    if (!PlayerData || !PlayerData.policejail || PlayerData.policejail.time <= 0) return;

    const player = mp.players.local;
    if (!player) return;

    const pos = player.position;
    const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, JAIL_SPAWN.x, JAIL_SPAWN.y, JAIL_SPAWN.z);

    if (dist > MAX_ESCAPE_DISTANCE) {
        // Player is escaping, teleport back and ragdoll
        player.setCoordsNoOffset(JAIL_SPAWN.x, JAIL_SPAWN.y, JAIL_SPAWN.z, false, false, false);
        Notifications.show('error', 'Evadare', 'Nu poti evada din inchisoare!', 5000);
    }
});

