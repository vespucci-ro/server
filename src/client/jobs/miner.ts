import { Eye } from "@/eye";
import { playSyncedScenario, stopAnim } from "@/miscs/animation";
import { Notifications } from "@/nui/notifications";
import { hasItemLocally } from "../inventory";
import { SkillTask } from "@/nui/skillcheck";

const MINING_POSITIONS: Vector3[] = [
    new mp.Vector3(2940.532470703125, 2782.14990234375, 39.68515396118164),
    new mp.Vector3(2947.876953125, 2777.398681640625, 39.572933197021484),
    new mp.Vector3(2950.29443359375, 2771.926513671875, 39.286354064941406),
    new mp.Vector3(2938.818359375, 2778.26806640625, 40.22697448730469),
    new mp.Vector3(2939.089599609375, 2772.99951171875, 40.43877410888672),
    new mp.Vector3(2945.7333984375, 2776.424072265625, 39.87519836425781),
    new mp.Vector3(2946.1142578125, 2773.5546875, 40.29804611206055),
    new mp.Vector3(2849.646484375, 2715.0048828125, 39.80916213989258),
    new mp.Vector3(2858.845703125, 2691.621337890625, 39.10344314575195),
    new mp.Vector3(2858.841796875, 2686.269287109375, 39.20025634765625),
    new mp.Vector3(2859.849609375, 2680.81640625, 39.34307861328125),
    new mp.Vector3(2861.621826171875, 2677.530517578125, 39.47166442871094),
    new mp.Vector3(2861.320068359375, 2675.98486328125, 39.5439338684082),
    new mp.Vector3(2831.621826171875, 2673.761962890625, 38.26364517211914),
    new mp.Vector3(2830.8515625, 2669.19189453125, 38.730594635009766),
    new mp.Vector3(2825.996337890625, 2667.76123046875, 38.800933837890625),
    new mp.Vector3(2824.3525390625, 2672.8681640625, 38.91838836669922),
    new mp.Vector3(2825.341064453125, 2662.391845703125, 38.63529968261719),
    new mp.Vector3(2829.916015625, 2660.740478515625, 38.69246292114258),
    new mp.Vector3(2830.800048828125, 2657.6142578125, 38.82594299316406),
    new mp.Vector3(2831.2001953125, 2648.929443359375, 39.675086975097656),
    new mp.Vector3(2820.474609375, 2627.96484375, 40.420780181884766),
    new mp.Vector3(2822.58642578125, 2608.163818359375, 41.79975509643555),
    new mp.Vector3(2812.628173828125, 2596.553955078125, 43.10871505737305),
    new mp.Vector3(2785.43896484375, 2541.796630859375, 48.00653076171875),
    new mp.Vector3(2784.541015625, 2539.506591796875, 48.46615219116211),
    new mp.Vector3(2776.579833984375, 2543.22607421875, 47.87498092651367),
    new mp.Vector3(2819.5458984375, 2758.8505859375, 39.40349197387695)
];

const PICKAXE_SCENARIO = "WORLD_HUMAN_PICKAXE";
const MINING_DISTANCE = 2.0;

let isMining = false;
function getDistance3D(a: Vector3, b: Vector3): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function tryMineAtPosition(position: Vector3): void {
    if (isMining) return;

    const playerPos = mp.players.local.position;
    const distance = getDistance3D(playerPos, position);
    if (distance > MINING_DISTANCE) {
        Notifications.show('error', 'Eroare', 'Trebuie sa fii mai aproape de roca.', 3500);
        return;
    }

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
}

for (const position of MINING_POSITIONS) {
    Eye.RegisterTargetPosition(position, {
        maxDistance: 2.5,
        marginDegrees: 9,
        menu: [
            {
                id: 'mine_rock',
                name: 'Mineaza piatra',
                icon: 'fas fa-hammer',
                onSelect: () => tryMineAtPosition(position),
                isEnabled: () => !isMining
            }
        ]
    });
}

