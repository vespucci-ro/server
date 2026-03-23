
// ================================================================
// RAGEMP SMOOTH NOCLIP SYSTEM (Camera-direction based)
// ================================================================

import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { PlayerData } from "@/players/data";
import { NUI } from "@/nui/browser";

let isNoClipping = false;
let noClippingEntity: any
let noclipInterval: any;

const NO_CLIP_NORMAL_SPEED = 0.5;
const NO_CLIP_FAST_SPEED = 2.5;      // Hold SHIFT
const NO_CLIP_VERY_LOW_SPEED = 0.05; // Hold LEFT ALT (precise movement)

let speed = NO_CLIP_NORMAL_SPEED;
const breakSpeed = 10.0;

const input = { x: 0, y: 0, z: 0 };
const previousVelocity = { x: 0, y: 0, z: 0 };

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

function isEntityValid(entity: any): boolean {
    try {
        return entity && entity.handle !== 0;
    } catch (e) {
        return false;
    }
}

function setNoClip(enabled: boolean): void {
    if (isNoClipping === enabled) return;

    // Determine entity (player or vehicle)
    noClippingEntity = mp.players.local.vehicle || mp.players.local;
    const isInVehicle = !!mp.players.local.vehicle;

    isNoClipping = enabled;

    if (enabled) {
        // Enable noclip
        mp.players.local.setInvincible(true);
        noClippingEntity.setAlpha(120); // Semi-transparent locally
        noClippingEntity.setCollision(false, false);
        mp.game.invoke('0x4A4722448F18EEF5', noClippingEntity.handle, false); // Gravity off
        // NUI.call('NoclipHUD:Toggle', true);

        // Sync invisibility to other players
        mp.events.callRemote('noclip:setVisible', false);

        if (!isInVehicle) {
            mp.game.invoke('0xADF692B254977C0C', mp.players.local.handle, mp.game.joaat('weapon_unarmed'), true); // Set unarmed to avoid weird weapon aiming freezes
        }

        // Main movement loop
        noclipInterval = setInterval(() => {
            if (!isNoClipping || !noClippingEntity) return;

            // Check if entity still exists (prevents "Expired multiplayer object" error)
            if (!isEntityValid(noClippingEntity)) {
                setNoClip(false);
                return;
            }

            // Keep entity semi-transparent locally every tick (streaming can reset alpha)
            noClippingEntity.setAlpha(120);

            // Set velocity to 0 constantly to freeze physics instead of freezing position (which causes T-pose)
            noClippingEntity.setVelocity(0, 0, 0);

            // === INPUT ===
            input.x = mp.keys.isDown(68) ? 1 : mp.keys.isDown(65) ? -1 : 0; // D / A
            input.y = mp.keys.isDown(83) ? 1 : mp.keys.isDown(87) ? -1 : 0; // S / W
            input.z = mp.keys.isDown(32) ? 1 : mp.keys.isDown(81) ? -1 : 0; // SPACE / Q

            // Speed modifiers
            if (mp.keys.isDown(18)) { // LEFT ALT → very slow (precision)
                speed = NO_CLIP_VERY_LOW_SPEED * (isInVehicle ? 2.75 : 1);
            } else {
                speed = (mp.keys.isDown(16) ? NO_CLIP_FAST_SPEED : NO_CLIP_NORMAL_SPEED) * (isInVehicle ? 2.75 : 1);
            }

            moveInNoClip();
        }, 0);
    } else {
        // Disable noclip
        if (noclipInterval) {
            clearInterval(noclipInterval);
            noclipInterval = null;
        }

        if (isEntityValid(noClippingEntity)) {
            noClippingEntity.freezePosition(false);
            mp.game.invoke('0x4A4722448F18EEF5', noClippingEntity.handle, true); // Gravity on
            noClippingEntity.setCollision(true, true);
            noClippingEntity.setVisible(true, false);
            noClippingEntity.resetAlpha();
        }


        mp.players.local.setInvincible(false);

        // Sync visibility back
        mp.events.callRemote('noclip:setVisible', true);
        // NUI.call('NoclipHUD:Toggle', false);

        noClippingEntity = null;
    }
}

function moveInNoClip(): void {
    if (!noClippingEntity || !isNoClipping) return;

    const camRot = mp.cameras.gameplay.getRot(2);
    const pitch = (camRot.x * Math.PI) / 180;
    const yaw = (camRot.z * Math.PI) / 180;

    // Direction vectors based on camera
    const forward = {
        x: -Math.sin(yaw) * Math.cos(pitch),
        y: Math.cos(yaw) * Math.cos(pitch),
        z: Math.sin(pitch),
    };

    const right = {
        x: Math.cos(yaw),
        y: Math.sin(yaw),
        z: 0,
    };

    const up = { x: 0, y: 0, z: 1 };

    // Target velocity from input
    const targetVelocity = {
        x: right.x * input.x * speed + up.x * -input.z * speed + forward.x * -input.y * speed,
        y: right.y * input.x * speed + up.y * -input.z * speed + forward.y * -input.y * speed,
        z: right.z * input.x * speed + up.z * -input.z * speed + forward.z * -input.y * speed,
    };

    // Smooth interpolation
    const frameTime = mp.game.gameplay.getFrameTime();
    previousVelocity.x = lerp(previousVelocity.x, targetVelocity.x, frameTime * breakSpeed);
    previousVelocity.y = lerp(previousVelocity.y, targetVelocity.y, frameTime * breakSpeed);
    previousVelocity.z = lerp(previousVelocity.z, targetVelocity.z, frameTime * breakSpeed);

    // Apply position
    const pos = noClippingEntity.position;
    const newPos = {
        x: pos.x + previousVelocity.x,
        y: pos.y + previousVelocity.y,
        z: pos.z + previousVelocity.z,
    };

    noClippingEntity.setCoordsNoOffset(newPos.x, newPos.y, newPos.z, false, false, false);
    noClippingEntity.setRotation(camRot.x, camRot.y, camRot.z, 2, false);
}

// ================================================================
// Public API / Events
// ================================================================

mp.events.add("admin:toggleNoclip", (enabled: boolean) => {
    setNoClip(enabled);
});

// Optional: Toggle via command (e.g. /nc)


// Optional: Keybind (default: INSERT key - change as needed)
Keybinds.register("Noclip", true, () => {
    if (!PlayerData || PlayerData.admin <= 0) return;
    setNoClip(!isNoClipping);
}, Key.F2)

// Cleanup on resource stop
mp.events.add("resourceStop", () => {
    if (isNoClipping) setNoClip(false);
});

export { setNoClip, isNoClipping };
