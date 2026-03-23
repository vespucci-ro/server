// ============================================================
// Utility Truck Crane - RageMP Client Side (TypeScript)
// ============================================================

import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { TextUI } from "@/nui/textui";

interface MovementEntry {
    dict: string;
    anim: string;
}

const MOVEMENT: MovementEntry[] = [
    { dict: "va_utillitruck", anim: "crane" },
    { dict: "v_boomtruck", anim: "rotate_crane_base" },
];

const SOUND = {
    ambient: "Crane",
    script: "Container_Lifter",
    scene: "DOCKS_HEIST_USING_CRANE",
    name: "Move_U_D",
    ref: "CRANE_SOUNDS",
} as const;

// Configuration
const CTRL_UP = 27;
const CTRL_DOWN = 173;
const CTRL_LEFT = 174;
const CTRL_RIGHT = 175;
const CRANE_MODEL: number = mp.game.joaat("utillitruck4");

// Speed Settings
const MOVE_SPEED = 0.25;
const ROTATE_SPEED = 0.25;

// Anim Bounds
const ANIM_MIN = 0.001;
// Populated dynamically from getAnimTotalTime once we have the crane vehicle handle
let animMaxV: number = 0.8;
let animMaxH: number = 0.8;
let animTimesResolved: boolean = false;

// ── Local Driver State ───────────────────────────────────────
let craneVehicle: VehicleMp | null = null;
let craneState: boolean = false;

let switchMode: number = 0;
let animsInitialized: boolean = false;
let lockFrames: number = 0;
let wasMoving: boolean = false;

let savedTimeV: number = 0.0;
let savedTimeH: number = 0.0;

let lastSyncedV: number = 0.0;
let lastSyncedH: number = 0.0;
let lastCraneSync: number = 0;

let soundId: number = -1;
let craneLoopActive: boolean = false;
let craneHandlerActive: boolean = false;

// ── Attachment & Observer State ──────────────────────────────
interface ObserverState {
    switchMode: number;
    lastPlayedMode: number;
    initialized: boolean;
    lastV: number;
    lastH: number;
    targetV: number;
    targetH: number;
}
const observers = new Map<number, ObserverState>();
const craneBoneCache = new Map<number, number>();
const bucketPlayers = new Map<number, VehicleMp>();
let lastBucketToggle = 0;
let foundNearbyBucket: VehicleMp | null = null; // Global reference for Keybind access
let instructionScaleform: number = 0;

// ── Helpers ──────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function f(n: number): number {
    return Number.isInteger(n) ? n + 0.000001 : n;
}

function getSavedTime(mode: number): number {
    return mode === 0 ? savedTimeV : savedTimeH;
}

function setSavedTime(mode: number, t: number): void {
    if (mode === 0) savedTimeV = t;
    else savedTimeH = t;
}

async function loadAnimDicts(): Promise<void> {
    for (const m of MOVEMENT) {
        mp.game.streaming.requestAnimDict(m.dict);
        while (!mp.game.streaming.hasAnimDictLoaded(m.dict)) {
            await sleep(10);
        }
    }
}

function requestAmbientAndScript(): void {
    mp.game.audio.requestAmbientAudioBank(SOUND.ambient, false, 0);
    try {
        mp.game.audio.requestScriptAudioBank(SOUND.script, false, 0);
    } catch (_) { }
}

function drawSubtitle(text: string): void {
    mp.game.hud.beginTextCommandPrint("STRING");
    mp.game.hud.addTextComponentItemString(text);
    mp.game.hud.endTextCommandPrint(500, true);
}

function drawText3D(text: string, x: number, y: number, z: number, scale: number = 0.3): void {
    mp.game.graphics.drawText(text, [x, y, z], {
        font: 0,
        outline: false,
        color: [255, 255, 255, 255],
        scale: [scale, scale],
    });
}

// ── Instructional Scaleform ──────────────────────────────────

function ensureInstructionScaleform(): boolean {
    if (instructionScaleform === 0 || !mp.game.graphics.hasScaleformMovieLoaded(instructionScaleform)) {
        instructionScaleform = mp.game.graphics.requestScaleformMovie("INSTRUCTIONAL_BUTTONS");
        return false;
    }
    return true;
}

function drawCraneInstructions(): void {
    if (!ensureInstructionScaleform()) return;
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "CLEAR_ALL");
    mp.game.graphics.endScaleformMovieMethod();
    const btns = [
        { ctrl: CTRL_UP, label: "Ridica cos" },
        { ctrl: CTRL_DOWN, label: "Coboara cos" },
        { ctrl: CTRL_LEFT, label: "Roteste stanga" },
        { ctrl: CTRL_RIGHT, label: "Roteste dreapta" },
    ];
    for (let i = 0; i < btns.length; i++) {
        mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "SET_DATA_SLOT");
        mp.game.graphics.scaleformMovieMethodAddParamInt(i);
        mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(
            mp.game.controls.getControlInstructionalButton(2, btns[i].ctrl, true)
        );
        mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(btns[i].label);
        mp.game.graphics.endScaleformMovieMethod();
    }
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "DRAW_INSTRUCTIONAL_BUTTONS");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.drawScaleformMovieFullscreen(instructionScaleform, 255, 255, 255, 255, 0);
}

function drawIdleInstruction(): void {
    if (!ensureInstructionScaleform()) return;
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "CLEAR_ALL");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "SET_DATA_SLOT");
    mp.game.graphics.scaleformMovieMethodAddParamInt(0);
    // Control 74 = INPUT_VEH_HORN → H key in vehicle
    mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(
        mp.game.controls.getControlInstructionalButton(2, 74, true)
    );
    mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString("Tine apasat H pentru a intra in modul macara");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "DRAW_INSTRUCTIONAL_BUTTONS");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.drawScaleformMovieFullscreen(instructionScaleform, 255, 255, 255, 255, 0);
}

function drawBucketInstruction(mode: 'enter' | 'exit'): void {
    if (!ensureInstructionScaleform()) return;
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "CLEAR_ALL");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "SET_DATA_SLOT");
    mp.game.graphics.scaleformMovieMethodAddParamInt(0);
    // Control 38 = INPUT_PICKUP → E key
    mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(
        mp.game.controls.getControlInstructionalButton(2, 38, true)
    );
    mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(
        mode === 'exit' ? "Paraseste cosul" : "Urca in cosul macaralei"
    );
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.beginScaleformMovieMethod(instructionScaleform, "DRAW_INSTRUCTIONAL_BUTTONS");
    mp.game.graphics.endScaleformMovieMethod();
    mp.game.graphics.drawScaleformMovieFullscreen(instructionScaleform, 255, 255, 255, 255, 0);
}

// ── Sound ────────────────────────────────────────────────────

function playSound(): void {
    if (!mp.game.audio.isAudioSceneActive(SOUND.scene)) {
        mp.game.audio.startAudioScene(SOUND.scene);
    }
    soundId = mp.game.audio.getSoundId();
    if (mp.game.audio.hasSoundFinished(soundId) && craneVehicle !== null && mp.vehicles.exists(craneVehicle)) {
        mp.game.audio.playSoundFromEntity(soundId, SOUND.name, craneVehicle.handle, SOUND.ref, false, 0);
    }
}

function stopSound(): void {
    if (soundId === -1) return;
    mp.game.audio.stopSound(soundId);
    mp.game.audio.releaseSoundId(soundId);
    soundId = -1;
}

// ── Events ───────────────────────────────────────────────────

mp.events.add("entityStreamOut", (entity: EntityMp) => {
    if (entity.type === "player") bucketPlayers.delete(entity.id);
    if (entity.type === "vehicle" && entity.model === CRANE_MODEL) {
        craneBoneCache.delete(entity.id);
        observers.delete(entity.id);
    }
});

mp.events.add("render", () => {
    // 1. LOCAL DRIVER LOGIC
    if (craneVehicle !== null) {
        if (!mp.vehicles.exists(craneVehicle) || craneVehicle.handle === 0) {
            craneState = false;
            craneVehicle = null;
            stopSound();
            return;
        }

        const veh = craneVehicle.handle;
        let speedMultiplier = 0.0;
        let desiredMode = switchMode;

        if (!craneState) drawIdleInstruction();
        if (craneState) {
            drawCraneInstructions();

            mp.game.controls.disableControlAction(0, CTRL_UP, true);
            mp.game.controls.disableControlAction(0, CTRL_DOWN, true);
            mp.game.controls.disableControlAction(0, CTRL_LEFT, true);
            mp.game.controls.disableControlAction(0, CTRL_RIGHT, true);
            // Prevent exiting the vehicle while crane is deployed
            mp.game.controls.disableControlAction(0, 75, true);  // INPUT_VEH_EXIT (F / E)

            if (mp.game.controls.isDisabledControlPressed(0, CTRL_UP)) { desiredMode = 0; speedMultiplier = MOVE_SPEED; }
            else if (mp.game.controls.isDisabledControlPressed(0, CTRL_DOWN)) { desiredMode = 0; speedMultiplier = -MOVE_SPEED; }
            else if (mp.game.controls.isDisabledControlPressed(0, CTRL_LEFT)) { desiredMode = 1; speedMultiplier = ROTATE_SPEED; }
            else if (mp.game.controls.isDisabledControlPressed(0, CTRL_RIGHT)) { desiredMode = 1; speedMultiplier = -ROTATE_SPEED; }
        }

        const isMoving = speedMultiplier !== 0.0;

        if (desiredMode !== switchMode || (isMoving && !wasMoving) || !animsInitialized) {
            switchMode = desiredMode;
            const { dict, anim } = MOVEMENT[switchMode];
            if (mp.game.streaming.hasAnimDictLoaded(dict)) {
                mp.game.entity.playAnim(veh, anim, dict, f(1000.0), true, true, false, f(0.0), 0);
                animsInitialized = true;
                lockFrames = 10;
            }
        }

        wasMoving = isMoving;

        // Resolve actual anim total times from the native once we have the vehicle
        if (!animTimesResolved && animsInitialized) {
            const tV = mp.game.entity.getAnimTotalTime(veh, MOVEMENT[0].dict, MOVEMENT[0].anim);
            const tH = mp.game.entity.getAnimTotalTime(veh, MOVEMENT[1].dict, MOVEMENT[1].anim);
            if (tV > 0) animMaxV = Math.min(tV, 0.8);
            if (tH > 0) animMaxH = Math.min(tH, 0.8);
            if (tV > 0 && tH > 0) animTimesResolved = true;
        }

        if (animsInitialized) {
            const { dict, anim } = MOVEMENT[switchMode];

            if (lockFrames === 0) {
                const curTime = mp.game.entity.getAnimCurrentTime(veh, dict, anim);
                if (typeof curTime === "number") {
                    if (switchMode === 1) {
                        // ROTATION: Hard clamp — no wrap-around, bounded by actual anim total time
                        if (speedMultiplier > 0 && curTime >= animMaxH) {
                            speedMultiplier = 0.0;
                            setSavedTime(switchMode, animMaxH);
                        } else if (speedMultiplier < 0 && curTime <= ANIM_MIN) {
                            speedMultiplier = 0.0;
                            setSavedTime(switchMode, ANIM_MIN);
                        } else {
                            setSavedTime(switchMode, curTime);
                        }
                    } else {
                        // HEIGHT: Hard clamp bounded by actual anim total time
                        if (speedMultiplier > 0 && curTime >= animMaxV) {
                            speedMultiplier = 0.0;
                            setSavedTime(switchMode, animMaxV);
                        } else if (speedMultiplier < 0 && curTime <= ANIM_MIN) {
                            speedMultiplier = 0.0;
                            setSavedTime(switchMode, ANIM_MIN);
                        } else {
                            setSavedTime(switchMode, curTime);
                        }
                    }
                }
            } else {
                lockFrames--;
            }

            mp.game.entity.setAnimSpeed(veh, dict, anim, f(speedMultiplier));

            if (lockFrames > 0 || speedMultiplier === 0.0) {
                // Force current time on stop or during lock frames
                mp.game.entity.setAnimCurrentTime(veh, dict, anim, f(getSavedTime(switchMode)));
            }

            const bgMode = switchMode === 0 ? 1 : 0;
            const { dict: bgDict, anim: bgAnim } = MOVEMENT[bgMode];
            mp.game.entity.setAnimSpeed(veh, bgDict, bgAnim, f(0.0));
            mp.game.entity.setAnimCurrentTime(veh, bgDict, bgAnim, f(getSavedTime(bgMode)));

            if (craneState) {
                const now = Date.now();
                // Sync every 50ms while moving — no diff threshold, always authoritative
                if (isMoving && now - lastCraneSync >= 50) {
                    mp.events.callRemote("Crane:Sync", savedTimeV, savedTimeH);
                    lastSyncedV = savedTimeV;
                    lastSyncedH = savedTimeH;
                    lastCraneSync = now;
                } else if (!isMoving && wasMoving) {
                    // Final authoritative sync on key release so observers land on exact position
                    mp.events.callRemote("Crane:Sync", savedTimeV, savedTimeH);
                    lastSyncedV = savedTimeV;
                    lastSyncedH = savedTimeH;
                    lastCraneSync = now;
                }
            }
        }
    }

    // 2. BYSTANDER & BUCKET LOGIC
    foundNearbyBucket = null;
    let closestDist = 2.5;
    const playerPos = mp.players.local.position;
    const isPedInAnyVehicle = mp.players.local.isInAnyVehicle(false);

    mp.players.streamed.forEach(p => {
        const targetVehId = p.getVariable("craneBucket") as number | null;
        const currentlyAttached = bucketPlayers.get(p.id);

        if (targetVehId != null) {
            const veh = mp.vehicles.atRemoteId(targetVehId);
            if (veh && veh.handle !== 0 && currentlyAttached !== veh) {
                const boneIndex = mp.game.entity.getBoneIndexByName(veh.handle, "bucket");
                mp.game.entity.attachToEntity(p.handle, veh.handle, boneIndex, 0.0, -0.15, 0.5, 0.0, 0.0, 0.0, false, false, false, false, 2, true);
                bucketPlayers.set(p.id, veh);
            }
        } else if (currentlyAttached) {
            p.detach(true, false);
            bucketPlayers.delete(p.id);
        }
    });

    const localBucketId = mp.players.local.getVariable("craneBucket") as number | undefined;

    // Re-enforce local player attachment every frame while in bucket
    if (localBucketId != null) {
        const bucketVeh = mp.vehicles.atRemoteId(localBucketId);
        if (bucketVeh && bucketVeh.handle !== 0 && mp.vehicles.exists(bucketVeh)) {
            const boneIndex = mp.game.entity.getBoneIndexByName(bucketVeh.handle, "bucket");
            mp.game.entity.attachToEntity(mp.players.local.handle, bucketVeh.handle, boneIndex, 0.0, -0.15, 0.5, 0.0, 0.0, 0.0, false, false, false, false, 2, true);
        }
    }

    mp.vehicles.streamed.forEach(veh => {
        if (veh.model !== CRANE_MODEL || veh.handle === 0 || !mp.vehicles.exists(veh)) return;

        if (!craneBoneCache.has(veh.id)) craneBoneCache.set(veh.id, mp.game.entity.getBoneIndexByName(veh.handle, "bucket"));

        // Request anim dicts for observer once per newly seen crane vehicle
        if (!observers.has(veh.id)) {
            for (const m of MOVEMENT) {
                if (!mp.game.streaming.hasAnimDictLoaded(m.dict)) mp.game.streaming.requestAnimDict(m.dict);
            }
        }

        if (!isPedInAnyVehicle && localBucketId == null) {
            const bucketBone = craneBoneCache.get(veh.id)!;
            const bPos = mp.game.entity.getWorldPositionOfBone(veh.handle, bucketBone);
            const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, bPos.x, bPos.y, bPos.z);
            if (dist < closestDist) { closestDist = dist; foundNearbyBucket = veh; }
        }

        if (veh === craneVehicle) return;

        const newTargetV = veh.getVariable("craneV") as number ?? 0.0;
        const newTargetH = veh.getVariable("craneH") as number ?? 0.0;

        let state = observers.get(veh.id);
        if (!state) {
            state = { switchMode: 0, lastPlayedMode: -1, initialized: false, lastV: newTargetV, lastH: newTargetH, targetV: newTargetV, targetH: newTargetH };
            observers.set(veh.id, state);
        }

        if (Math.abs(newTargetV - state.targetV) > 0.0001) { state.switchMode = 0; state.targetV = newTargetV; }
        else if (Math.abs(newTargetH - state.targetH) > 0.0001) { state.switchMode = 1; state.targetH = newTargetH; }

        if (!state.initialized || state.switchMode !== state.lastPlayedMode) {
            const { dict, anim } = MOVEMENT[state.switchMode];
            if (mp.game.streaming.hasAnimDictLoaded(dict)) {
                mp.game.entity.playAnim(veh.handle, anim, dict, f(1000.0), true, true, false, f(0.0), 0);
                state.initialized = true;
                state.lastPlayedMode = state.switchMode;
            }
        }

        const lerpSpeed = 0.55;
        const snapThreshold = 0.06;

        if (state.switchMode === 0) {
            // Vertical mode: lerp V, snap H to exact target
            const diffV = newTargetV - state.lastV;
            state.lastV = Math.abs(diffV) > snapThreshold ? state.lastV + diffV * lerpSpeed : newTargetV;
            state.lastH = newTargetH;
        } else {
            // Horizontal mode: lerp H directly (clamped, no wrap), snap V to exact target
            const diffH = newTargetH - state.lastH;
            state.lastH = Math.abs(diffH) > snapThreshold ? state.lastH + diffH * lerpSpeed : newTargetH;
            state.lastV = newTargetV;
        }

        const { dict, anim } = MOVEMENT[state.switchMode];
        mp.game.entity.setAnimCurrentTime(veh.handle, dict, anim, f(state.switchMode === 0 ? state.lastV : state.lastH));
        const bgMode = state.switchMode === 0 ? 1 : 0;
        const { dict: bgDict, anim: bgAnim } = MOVEMENT[bgMode];
        mp.game.entity.setAnimCurrentTime(veh.handle, bgDict, bgAnim, f(bgMode === 0 ? state.lastV : state.lastH));
    });

    // 3. BUCKET CONTROLS & SPEED ANTI-EXPLOIT
    if (localBucketId != null) {
        // Disable all on-foot movement/combat controls while in bucket
        mp.game.controls.disableAllControlActions(0);
        // Re-enable only the camera look so the player can look around
        mp.game.controls.enableControlAction(0, 1, true); // INPUT_LOOK_LR
        mp.game.controls.enableControlAction(0, 2, true); // INPUT_LOOK_UD
        mp.game.controls.enableControlAction(0, 106, true); // INPUT_VEH_MOUSE_CONTROL_OVERRIDE (free cam)

        const attachedVeh = mp.vehicles.atRemoteId(localBucketId);
        if (attachedVeh && mp.vehicles.exists(attachedVeh) && attachedVeh.handle !== 0) {
            const speedKmh = mp.game.entity.getSpeed(attachedVeh.handle) * 3.6;
            if (speedKmh > 200) {
                if (Date.now() - lastBucketToggle > 2000) {
                    mp.players.local.detach(true, false);
                    mp.players.local.setToRagdoll(2000, 2000, 0, false, false, false);
                    mp.events.callRemote("Crane:ToggleBucket", -1);
                    lastBucketToggle = Date.now();
                }
                drawSubtitle("~r~Ai cazut din cos, s-a miscat prea repede!");
            } else {
                drawBucketInstruction('exit');
            }
        }
    } else if (foundNearbyBucket) {
        //@ts-ignore
        const isCraneActive = foundNearbyBucket.getVariable("craneActive") as boolean ?? false;
        if (!isCraneActive) drawBucketInstruction('enter');
    }
});

// ── Keybind Registration ──────────────────────────

Keybinds.register('Crane Bucket Interaction', true, () => {
    const now = Date.now();
    if (now - lastBucketToggle < 1000) return;

    const localBucketId = mp.players.local.getVariable("craneBucket") as number | undefined;

    if (localBucketId != null) {
        // Block exit while crane arm is raised
        const bucketVehForCheck = mp.vehicles.atRemoteId(localBucketId);
        const isCraneActive = bucketVehForCheck ? (bucketVehForCheck.getVariable("craneActive") as boolean ?? false) : false;
        if (isCraneActive) {
            drawSubtitle("~r~Nu poti parasi cosul cat timp brat macaralei este ridicat!");
            return;
        }
        // Exit Bucket
        lastBucketToggle = now;
        mp.players.local.detach(true, false);
        mp.events.callRemote("Crane:ToggleBucket", -1);
    } else if (foundNearbyBucket) {
        // Block entry while crane is deployed/active
        const isCraneActive = foundNearbyBucket.getVariable("craneActive") as boolean ?? false;
        if (isCraneActive) return;
        // Enter Bucket — attach locally immediately so it's instant
        lastBucketToggle = now;
        const boneIdx = mp.game.entity.getBoneIndexByName(foundNearbyBucket.handle, "bucket");
        mp.game.entity.attachToEntity(mp.players.local.handle, foundNearbyBucket.handle, boneIdx, 0.0, -0.15, 0.5, 0.0, 0.0, 0.0, false, false, false, false, 2, true);
        mp.events.callRemote("Crane:ToggleBucket", foundNearbyBucket.remoteId);
    }
}, Key.E, false);

// ── Outrigger Detection Loop ──────────────────────────

async function activateCrane(): Promise<void> {
    if (craneLoopActive) return;
    craneLoopActive = true;
    await loadAnimDicts();
    requestAmbientAndScript();
    playSound();
    while (craneState && craneVehicle !== null && mp.vehicles.exists(craneVehicle)) await sleep(200);
    stopSound();
    craneLoopActive = false;
}

async function craneHandler(): Promise<void> {
    if (craneHandlerActive) return;
    craneHandlerActive = true;
    let previousLegsState: boolean | null = null;
    while (craneVehicle !== null) {
        if (!mp.vehicles.exists(craneVehicle) || craneVehicle.handle === 0) {
            craneState = false; craneVehicle = null; stopSound(); break;
        }
        const currentLegsState: boolean = mp.game.invoke("0x3A9128352EAC9E85", (craneVehicle as VehicleMp).handle) as boolean;
        if (currentLegsState !== previousLegsState) {
            if (currentLegsState && !craneState) {
                craneState = true; animsInitialized = false; wasMoving = false; activateCrane();
                if (craneVehicle) mp.events.callRemote("Crane:SetActive", craneVehicle.remoteId, true);
            } else if (!currentLegsState && craneState) {
                craneState = false;
                if (craneVehicle) mp.events.callRemote("Crane:SetActive", craneVehicle.remoteId, false);
            }
            previousLegsState = currentLegsState;
        }
        await sleep(500);
    }
    craneHandlerActive = false;
}

mp.events.add("playerEnterVehicle", (vehicle: VehicleMp, seat: number) => {
    if (seat !== -1 || vehicle.model !== CRANE_MODEL) return;
    craneVehicle = vehicle;
    switchMode = 0;
    animsInitialized = false;
    savedTimeV = vehicle.getVariable("craneV") as number ?? 0.0;
    savedTimeH = vehicle.getVariable("craneH") as number ?? 0.0;
    craneHandler();
});

mp.events.add("playerLeaveVehicle", (vehicle: VehicleMp) => {
    if (!vehicle || vehicle !== craneVehicle) return;
    if (mp.vehicles.exists(vehicle)) {
        mp.events.callRemote("Crane:SetActive", vehicle.remoteId, false);
    }
    craneState = false; animsInitialized = false; animTimesResolved = false; stopSound(); craneVehicle = null;
});