import { Notifications } from "@/nui/notifications";
import { isSeatbeltOn } from "./seatbelt";
import TrailerManager from "./trailer_sync";

interface Point {
    x: number;
    y: number;
    z: number;
}

const checkpoints: Point[] = [
    { x: 213.1356, y: -1362.9312, z: 30.1377 }, // Start Position
    { x: 222.1439, y: -1406.0358, z: 29.1526 },
    { x: 178.9183, y: -1402.1079, z: 28.9039 },
    { x: 72.8146, y: -1492.3752, z: 28.8919 },
    { x: -9.1042, y: -1587.6497, z: 28.9006 },
    { x: 27.7991, y: -1662.0367, z: 28.8441 },
    { x: 163.8537, y: -1607.8349, z: 28.9078 },
    { x: 83.2086, y: -1519.5566, z: 28.8984 },
    { x: 145.7255, y: -1419.9647, z: 28.8032 },
    { x: 222.0123, y: -1440.0113, z: 28.9028 },
    { x: 225.2863, y: -1404.8560, z: 29.4916 },
    { x: 240.6562, y: -1414.0911, z: 30.1479 } // Finish
];

const checkpointsA: Point[] = [
    { x: 206.9012, y: -1460.2297, z: 28.4938 },
    { x: 203.7571, y: -1463.4472, z: 28.4907 },
    { x: 200.1863, y: -1466.9525, z: 28.4907 },
    { x: 196.4361, y: -1469.9993, z: 28.4916 },
    { x: 193.4227, y: -1470.9101, z: 28.4899 },
    { x: 190.0760, y: -1471.6738, z: 28.4907 },
    { x: 185.8464, y: -1474.8322, z: 28.4905 },
    { x: 187.9137, y: -1478.4902, z: 28.4907 },
    { x: 186.4281, y: -1477.0039, z: 28.4916 },
    { x: 185.8828, y: -1474.0234, z: 28.4906 },
    { x: 188.6937, y: -1472.3013, z: 28.4921 },
    { x: 191.4816, y: -1471.6060, z: 28.4921 },
    { x: 194.2289, y: -1470.9520, z: 28.4918 },
    { x: 189.3783, y: -1465.4531, z: 28.4912 },
    { x: 192.0657, y: -1464.6499, z: 28.4910 },
    { x: 194.7548, y: -1462.7126, z: 28.4901 },
    { x: 197.1417, y: -1460.3919, z: 28.4883 },
    { x: 198.5892, y: -1458.0068, z: 28.4880 },
    { x: 200.4794, y: -1455.6562, z: 28.4881 },
    { x: 200.6278, y: -1451.9636, z: 28.4951 },
    { x: 200.3286, y: -1455.2839, z: 28.4875 },
    { x: 198.6311, y: -1457.9361, z: 28.4883 },
    { x: 197.0897, y: -1460.1278, z: 28.4885 },
    { x: 194.7177, y: -1462.5509, z: 28.4900 },
    { x: 192.4314, y: -1464.4556, z: 28.4908 },
    { x: 189.0933, y: -1465.0020, z: 28.4905 },
    { x: 186.3935, y: -1465.9226, z: 28.4910 },
    { x: 183.4904, y: -1466.5642, z: 28.4908 },
    { x: 183.7441, y: -1468.8073, z: 28.4916 },
    { x: 190.6958, y: -1469.4843, z: 28.4911 },
    { x: 194.8750, y: -1470.6743, z: 28.4902 },
    { x: 198.8588, y: -1468.0334, z: 28.4897 },
    { x: 202.3947, y: -1464.5930, z: 28.4902 },
    { x: 205.3015, y: -1461.4351, z: 28.4942 },
    { x: 208.3934, y: -1458.6602, z: 28.4977 }
];

const checkpointsC: Point[] = [
    { x: -16.6488, y: -2420.6232, z: 6.0669 },
    { x: 29.9444, y: -2452.8295, z: 6.0651 },
    { x: 24.3048, y: -2476.4257, z: 6.0700 },
    { x: 2.4321, y: -2503.7587, z: 6.0639 },
    { x: 6.4255, y: -2536.9616, z: 6.1147 },
    { x: 83.2928, y: -2555.2543, z: 6.0434 },
    { x: 149.8635, y: -2555.8803, z: 6.0420 },
    { x: 272.6266, y: -2535.3811, z: 5.8873 },
    { x: 411.8240, y: -2505.9348, z: 13.3719 },
    { x: 599.5498, y: -2505.7890, z: 16.9978 },
    { x: 667.5909, y: -2504.9294, z: 19.2667 },
    { x: 724.0230, y: -2579.4536, z: 18.6946 },
    { x: 722.2744, y: -2701.6477, z: 7.8001 },
    { x: 717.7045, y: -2837.3935, z: 6.2790 },
    { x: 714.2294, y: -2925.0075, z: 6.2948 },
    { x: 708.7499, y: -3027.3500, z: 6.2955 },
    { x: 758.1608, y: -3104.4851, z: 6.3121 },
    { x: 762.0156, y: -3028.6406, z: 5.9721 },
    { x: 763.1331, y: -2955.5251, z: 5.8451 },
    { x: 796.8036, y: -2933.6555, z: 5.9196 },
    { x: 829.3490, y: -2983.5241, z: 5.9488 },
    { x: 873.2712, y: -3010.5407, z: 5.9585 },
    { x: 869.16650390625, y: -2990.2529296875, z: 6.130791664123535 }
];

const failPos = { x: 215.7417, y: -1399.0122, z: 30.5835, h: 128.4747 };

let currentCheckpoint = 1; // Start with the second point as target
let checkpointHandle: any = null;
let blipHandle: BlipMp | null = null;
let isDoingExamen = false;
let currentExamCategory = '';
let penalties = 0;
let lastSpeedWarning = 0;
let lastSeatbeltWarning = 0;
let examVehId: number = -1;
let startedMovingWithoutSeatbelt = false;
let attachMarker: any = null;
let notifiedToDetach = false;
let playerEnteredExamVeh = false;
let currentParkingColorStr = ''; // Used to prevent flickering when recreating checkpoint
let lastRouteNotificationTime = 0;

function cleanup() {
    isDoingExamen = false;
    currentExamCategory = '';
    currentCheckpoint = 1;
    penalties = 0;
    examVehId = -1;
    startedMovingWithoutSeatbelt = false;
    notifiedToDetach = false;
    playerEnteredExamVeh = false;
    currentParkingColorStr = '';
    lastRouteNotificationTime = 0;
    if (attachMarker !== null && mp.markers.exists(attachMarker)) {
        attachMarker.destroy();
        attachMarker = null;
    }
    if (checkpointHandle !== null && mp.checkpoints.exists(checkpointHandle)) {
        checkpointHandle.destroy();
        checkpointHandle = null;
    }
    if (blipHandle && mp.blips.exists(blipHandle)) {
        blipHandle.destroy();
        blipHandle = null;
    }
}

function failExam(reason: string) {
    mp.events.callRemote('DrivingSchool:FinishPractical', false, currentExamCategory);

    // Teleport
    const player = mp.players.local;
    let fPos = failPos;
    if (currentExamCategory === 'A') fPos = { x: 206.9012, y: -1460.2297, z: 28.4938, h: 131.74 };
    else if (currentExamCategory === 'C') fPos = { x: -119.98, y: -2389.28, z: 6.0, h: 88.28 };

    player.position = new mp.Vector3(fPos.x, fPos.y, fPos.z);
    player.setHeading(fPos.h);

    Notifications.show('error', 'Examen Picat', reason);
    cleanup();
}

function nextCheckpoint() {
    if (checkpointHandle !== null && mp.checkpoints.exists(checkpointHandle)) {
        checkpointHandle.destroy();
        checkpointHandle = null;
    }
    if (blipHandle && mp.blips.exists(blipHandle)) {
        blipHandle.destroy();
        blipHandle = null;
    }

    const activeCheckpoints = currentExamCategory === 'A' ? checkpointsA : (currentExamCategory === 'C' ? checkpointsC : checkpoints);

    if (currentCheckpoint >= activeCheckpoints.length) {
        mp.events.callRemote('DrivingSchool:FinishPractical', true, currentExamCategory);

        // Teleport
        const player = mp.players.local;
        let fPos = failPos;
        if (currentExamCategory === 'A') fPos = { x: 206.9012, y: -1460.2297, z: 28.4938, h: 131.74 };
        else if (currentExamCategory === 'C') fPos = { x: -119.98, y: -2389.28, z: 6.0, h: 88.28 };

        player.position = new mp.Vector3(fPos.x, fPos.y, fPos.z);
        player.setHeading(fPos.h);

        cleanup();
        return;
    }

    const pos = activeCheckpoints[currentCheckpoint];
    const nextPos = activeCheckpoints[currentCheckpoint + 1] || pos;
    const type = (currentCheckpoint === activeCheckpoints.length - 1) ? 4 : 1;
    let chkScale = currentExamCategory === 'A' ? 1.5 : 10.0;
    if (currentExamCategory === 'C') chkScale = 8.0;

    checkpointHandle = mp.checkpoints.new(type, new mp.Vector3(pos.x, pos.y, pos.z), chkScale, {
        direction: new mp.Vector3(nextPos.x, nextPos.y, nextPos.z),
        color: [255, 255, 0, 100],
        visible: true,
        dimension: mp.players.local.dimension
    });

    blipHandle = mp.blips.new(1, new mp.Vector3(pos.x, pos.y, pos.z), {
        color: 5,
        name: 'Checkpoint Examen'
    });
    blipHandle.setRoute(true);

    // Notifications logic
    if (currentCheckpoint === activeCheckpoints.length - 1) {
        if (currentExamCategory === 'C') {
            Notifications.show('info', 'Examen Auto', 'Acum trage pe dreapta la destinație, pune frână, decuplează remorca (H) și ai terminat.', 5000);
        } else {
            Notifications.show('info', 'Examen Auto', 'Acum trage pe dreapta la destinație pentru a finaliza examenul.', 5000);
        }
    } else if (currentCheckpoint > 0 && currentCheckpoint < activeCheckpoints.length - 1) {
        const p1 = activeCheckpoints[currentCheckpoint - 1];
        const p2 = activeCheckpoints[currentCheckpoint];
        const p3 = activeCheckpoints[currentCheckpoint + 1];

        if (p1 && p2 && p3) {
            const v1 = { x: p2.x - p1.x, y: p2.y - p1.y };
            const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };

            const cross = v1.x * v2.y - v1.y * v2.x;
            const dot = v1.x * v2.x + v1.y * v2.y;
            const len1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
            const len2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
            const cosAngle = dot / (len1 * len2);

            let steer = 'înainte';
            if (cosAngle <= 0.85) { // more than ~30 degrees
                steer = cross > 0 ? 'la stânga' : 'la dreapta';
            }

            const nextStreetHash = mp.game.pathfind.getStreetNameAtCoord(p3.x, p3.y, p3.z);
            const nextStreetName = mp.game.ui.getStreetNameFromHashKey(nextStreetHash.streetName) || 'strada următoare';

            if (Date.now() - lastRouteNotificationTime > 25000) {
                if (steer !== 'înainte') {
                    Notifications.show('info', 'Examen Auto', `La următorul marcaj, virează ${steer} pe ${nextStreetName}.`, 5000);
                } else {
                    Notifications.show('info', 'Examen Auto', `Ține direcția înainte pe ${nextStreetName}.`, 5000);
                }
                lastRouteNotificationTime = Date.now();
            }
        }
    }
}

import { NUI } from "../nui/browser";

mp.events.add('DrivingSchool:CheckStartPoint', (category: string) => {
    let spawnPos = new mp.Vector3(213.1356, -1362.9312, 30.1377);
    if (category === 'A') spawnPos = new mp.Vector3(206.9012, -1460.2297, 28.4938);
    if (category === 'C') spawnPos = new mp.Vector3(-119.98, -2389.28, 6.0);

    let isFree = true;

    // Local checks for vehicles, players, peds for A and B only
    if (category !== 'C') {
        mp.vehicles.forEachInRange(spawnPos, 5.0, () => { isFree = false; });
        if (isFree) mp.players.forEachInRange(spawnPos, 5.0, () => { isFree = false; });
        if (isFree) mp.peds.forEachInRange(spawnPos, 5.0, () => { isFree = false; });
    }

    if (!isFree) {
        NUI.call('DrivingSchool:CheckStartPointResponse', false);
        return;
    }

    // If locally free, ask server to double check and continue
    mp.events.callRemote('DrivingSchool:ServerCheckStartPoint', category);
});

mp.events.add('DrivingSchool:CheckStartPointResponse', (isFree: boolean) => {
    NUI.call('DrivingSchool:CheckStartPointResponse', isFree);
});

mp.events.add('DrivingSchool:StartPractical', (category: string) => {
    mp.events.callRemote('DrivingSchool:ServerStartPractical', category);
});

mp.events.add('DrivingSchool:Close', () => {
    NUI.SetFocus(false, false);
});

// Command to open the UI for testing
mp.events.add('client:scoala', () => {
    NUI.call('DrivingSchool:Show');
    NUI.SetFocus(true, true);
});

TrailerManager.on('attach', (_uid: string, vehicleId: number) => {
    if (isDoingExamen && currentExamCategory === 'C' && attachMarker) {
        if (examVehId === vehicleId) {
            attachMarker.destroy();
            attachMarker = null;
            nextCheckpoint(); // start the checkpoints!
        }
    }
});

TrailerManager.on('detach', (_uid: string) => {
    if (isDoingExamen && currentExamCategory === 'C') {
        const activeCheckpoints = checkpointsC;
        if (currentCheckpoint >= activeCheckpoints.length - 1) {
            mp.game.audio.playSoundFrontend(-1, "GET_CHECKPOINT", "HUD_MINI_GAME_SOUNDSET", true);
            currentCheckpoint++;
            nextCheckpoint();
        } else {
            failExam('Ai decuplat remorca prea devreme!');
        }
    }
});

mp.events.add('DrivingSchool:PracticalStarted', (vehicleId: number, category: string) => {
    examVehId = vehicleId;
    isDoingExamen = true;
    playerEnteredExamVeh = false;
    currentExamCategory = category;
    currentCheckpoint = 0; // use 0 for C, so currentCheckpoint points to the first point
    if (category !== 'C') currentCheckpoint = 1;
    penalties = 0;
    currentParkingColorStr = '';

    if (category === 'C') {
        Notifications.show('info', 'Examen Auto', 'Cuplează remorca marcată cu markerul deasupra ei. Limita de viteză este 90 km/h.');
        attachMarker = mp.markers.new(20, new mp.Vector3(-128.4950408935547, -2419.369140625, 5.999997615814209 + 3.0), 3.0, {
            direction: new mp.Vector3(0, 0, 0),
            rotation: new mp.Vector3(180, 0, 0), // flipped horizontally, pointing down
            color: [255, 255, 0, 150],
            visible: true,
            bobUpAndDown: true,
            dimension: mp.players.local.dimension
        });
    } else {
        Notifications.show('info', 'Examen Auto', 'Urmează checkpoint-urile și instrucțiunile viitoare. Ai grijă la viteză, nu depăși 50 km/h și pune-ți centura!');
        nextCheckpoint();
    }
});

mp.events.add('render', () => {
    if (!isDoingExamen) return;

    const player = mp.players.local;
    const veh = player.vehicle;

    if (!playerEnteredExamVeh) {
        if (veh && veh.remoteId === examVehId) {
            playerEnteredExamVeh = true;
        } else {
            return;
        }
    } else {
        if (!veh || veh.remoteId !== examVehId) {
            failExam('Ai părăsit vehiculul de examen.');
            return;
        }
    }

    // Checkpoint proximity
    const activeCheckpoints = currentExamCategory === 'A' ? checkpointsA : (currentExamCategory === 'C' ? checkpointsC : checkpoints);
    const pos = activeCheckpoints[currentCheckpoint];
    if (pos) {
        const dist = mp.game.system.vdist(player.position.x, player.position.y, player.position.z, pos.x, pos.y, pos.z);
        const checkDist = currentExamCategory === 'A' ? 0.8 : (currentExamCategory === 'C' ? 8.0 : 4.0);

        if (dist < checkDist) {
            if (currentExamCategory === 'C' && currentCheckpoint === activeCheckpoints.length - 1) {
                // Wait for detach, just proximity check is enough now
            } else {
                currentCheckpoint++;
                mp.game.audio.playSoundFrontend(-1, "GET_CHECKPOINT", "HUD_MINI_GAME_SOUNDSET", true);
                nextCheckpoint();
            }
        }
    }

    // Speed check
    const speed = veh.getSpeed() * 3.6;
    const maxSpeed = currentExamCategory === 'C' ? 90 : 50;
    if (speed > maxSpeed + 5) { // 5km/h tolerance
        const now = Date.now();
        if (now - lastSpeedWarning > 5000) {
            penalties++;
            lastSpeedWarning = now;
            Notifications.show('warning', 'Penalizare', `Viteză prea mare! (${speed.toFixed(0)} km/h). Limita este ${maxSpeed} km/h. Penalizări: ${penalties}/4`, 4000);
            if (penalties >= 4) {
                failExam('Ai acumulat prea multe penalizări de viteză.');
            }
        }
    }

    // Seatbelt check
    if (currentExamCategory !== 'A') {
        const isMoving = speed > 5;
        const now = Date.now();
        if (isMoving) {
            if (!isSeatbeltOn) {
                if (!startedMovingWithoutSeatbelt) {
                    startedMovingWithoutSeatbelt = true;
                    Notifications.show('warning', 'Examen Auto', 'Ai plecat de pe loc fără centură!', 3000);
                } else if (now - lastSeatbeltWarning > 30000) {
                    lastSeatbeltWarning = now;
                    Notifications.show('warning', 'Atenție', 'Pune-ți centura de siguranță!', 3000);
                }
            }
        } else {
            startedMovingWithoutSeatbelt = false;
        }
    }
});