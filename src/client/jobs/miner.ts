import { Keybinds } from "@/keybinds";
import { playSyncedScenario, stopAnim } from "@/miscs/animation";
import { Key } from "@/miscs/enums";
import { ProgressBar } from "@/miscs/progressbar";

import { Notifications } from "@/nui/notifications";
import { hasItemLocally } from "../inventory";
import { SkillTask } from "@/nui/skillcheck";

let LOCATIE_MINA = { x: 1355.579833984375, y: -264.4823303222656, z: 94.58647155761719, h: -92.52653503417969 }
let MINING_POSITIONS = [
    {
        "name": "minerfier",
        "x": 1407.9814453125,
        "y": -295.8508605957031,
        "z": 86.08816528320312,
        "heading": 148.70013427734375,
        "timestamp": "2026-03-01T15:13:29.992Z"
    },
    {
        "name": "minerfier",
        "x": 1404.724365234375,
        "y": -290.21234130859375,
        "z": 86.47531127929688,
        "heading": 59.255699157714844,
        "timestamp": "2026-03-01T15:13:34.726Z"
    },
    {
        "name": "minerfier",
        "x": 1407.8525390625,
        "y": -291.104248046875,
        "z": 86.18881225585938,
        "heading": -99.38484191894531,
        "timestamp": "2026-03-01T15:13:38.097Z"
    },
    {
        "name": "minerfier",
        "x": 1412.6363525390625,
        "y": -285.1605224609375,
        "z": 85.95861053466797,
        "heading": -53.53103256225586,
        "timestamp": "2026-03-01T15:13:41.324Z"
    },
    {
        "name": "minerfier",
        "x": 1406.52294921875,
        "y": -281.1020202636719,
        "z": 86.62322998046875,
        "heading": 16.22085189819336,
        "timestamp": "2026-03-01T15:13:45.145Z"
    },
    {
        "name": "minerfier",
        "x": 1403.992431640625,
        "y": -282.3519287109375,
        "z": 86.44274139404297,
        "heading": 39.43709945678711,
        "timestamp": "2026-03-01T15:13:54.276Z"
    },
    {
        "name": "minerfier",
        "x": 1480.8475341796875,
        "y": -228.09165954589844,
        "z": 87.1685562133789,
        "heading": 47.65904998779297,
        "timestamp": "2026-03-01T15:14:25.040Z"
    },
    {
        "name": "minerfier",
        "x": 1482.5771484375,
        "y": -226.89767456054688,
        "z": 87.084228515625,
        "heading": 10.54283332824707,
        "timestamp": "2026-03-01T15:14:26.968Z"
    },
    {
        "name": "minerfier",
        "x": 1486.480224609375,
        "y": -227.54608154296875,
        "z": 86.7323226928711,
        "heading": 54.070438385009766,
        "timestamp": "2026-03-01T15:14:34.666Z"
    },
    {
        "name": "minerfier",
        "x": 1484.552978515625,
        "y": -232.80227661132812,
        "z": 86.87274169921875,
        "heading": -173.54849243164062,
        "timestamp": "2026-03-01T15:14:37.929Z"
    },
    {
        "name": "minerfier",
        "x": 1487.8037109375,
        "y": -243.56297302246094,
        "z": 87.21650695800781,
        "heading": -96.72631072998047,
        "timestamp": "2026-03-01T15:14:44.307Z"
    },
    {
        "name": "minerfier",
        "x": 1477.632568359375,
        "y": -245.95028686523438,
        "z": 88.34991455078125,
        "heading": 153.4958038330078,
        "timestamp": "2026-03-01T15:14:54.463Z"
    },
    {
        "name": "minerfier",
        "x": 1473.871826171875,
        "y": -245.60348510742188,
        "z": 88.84778594970703,
        "heading": -170.82693481445312,
        "timestamp": "2026-03-01T15:15:00.532Z"
    }
]

let PICKAXE_SCENARIO = "WORLD_HUMAN_PICKAXE";
let MINING_DISTANCE = 2.0;
let PREVIEW_DISTANCE = 10.0;

let isMining = false;
let closeToRock = null as Vector3 | null;

mp.events.add('render', () => {
    const player = mp.players.local;
    if (!player) return;

    const pos = player.position;

    if (closeToRock) {
        let dist = Math.sqrt(
            Math.pow(pos.x - closeToRock.x, 2) +
            Math.pow(pos.y - closeToRock.y, 2) +
            Math.pow(pos.z - closeToRock.z, 2)
        );
        if (dist > MINING_DISTANCE) {
            closeToRock = null;
        }
    }

    for (const rock of MINING_POSITIONS) {
        // Calculate 3D distance
        const dx = pos.x - rock.x;
        const dy = pos.y - rock.y;
        const dz = pos.z - rock.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist <= PREVIEW_DISTANCE) {
            // Use 'undefined' for the texture arguments to prevent hashing crashes
            mp.game.graphics.drawMarker(
                1, // Type
                rock.x, rock.y, rock.z - 1.0, // Position
                0, 0, 0, // Direction
                0, 0, 0, // Rotation
                1.5, 1.5, 0.5, // Scale
                255, 165, 0, 150, // Color
                false, false, 2, false,
                null, null, false // <-- Pass undefined here
            );



            // Draw text safely by projecting 3D to 2D first
            if (dist <= MINING_DISTANCE) {
                closeToRock = new mp.Vector3(rock.x, rock.y, rock.z);
                const screenPos = mp.game.graphics.world3dToScreen2d(new mp.Vector3(rock.x, rock.y, rock.z));

                // screenPos will be undefined if the rock is behind the camera
                if (screenPos) {
                    mp.game.graphics.drawText(`~o~E~w~ - Mineaza piatra`, [screenPos.x, screenPos.y], {
                        outline: false,
                        font: 0,
                        color: [255, 255, 255, 255],
                        scale: [0.3, 0.3],
                    });
                }
            }
        }
    }
});

Keybinds.register('Mine', true, () => {
    if (!closeToRock) return;
    if (isMining) return;

    if (!hasItemLocally('pickaxe', 1)) {
        Notifications.show('error', 'Eroare', 'Ai nevoie de un târnăcop pentru a mina.', 5000);
        return;
    }

    isMining = true;
    playSyncedScenario(mp.players.local, PICKAXE_SCENARIO)

    SkillTask('Easy', 4).then((success: any) => {
        stopAnim()
        isMining = false;
        if (success) {
            mp.events.callRemote('server:mineRock')
        } else {
            Notifications.show('error', 'Fail!', 'Ai dat fail la minigame', 5000)
        }
    })
}, Key.E, false)

