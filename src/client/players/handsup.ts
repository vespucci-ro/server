// Client-side Hands Up System
// Adapted to use the server's synced animation system

import { playSyncedAnimation, stopAnim } from '@/miscs/animation';

// State variable
let isHandsup = false;

// Export state access (if other modules need to check this state)
export const HandsUpState = {
    get isHandsup() {
        return isHandsup;
    },
    set isHandsup(value: boolean) {
        isHandsup = value;
    },
};

// Helper to check if player is being carried or carrying someone
function getIsCarriedOrCarrying(): boolean {
    const player = mp.players.local;
    if (!player) return false;

    // Check if carrying someone (Lift or Carry)
    const carryTarget = player.getVariable('carryTarget');
    const liftTarget = player.getVariable('liftTarget');

    // Check if being carried
    const carriedBy = player.getVariable('carriedBy');
    const liftedBy = player.getVariable('liftedBy');

    return carryTarget != null || liftTarget != null || carriedBy != null || liftedBy != null;
}

// Helper to check if player is cuffed
function isCuffed(): boolean {
    const player = mp.players.local;
    if (!player) return false;

    return !!(player.getVariable('cuffed') || player.getVariable('handcuffed'));
}

// Main Handsup Logic
let wasKeyDown = false;

function handleHandsUp() {
    const player = mp.players.local;
    if (!player) return;

    const keyDown = mp.keys.isDown(0x58);

    // 1. Check guards: Do not allow hands up if being carried/carrying someone or cuffed
    if (getIsCarriedOrCarrying()) {
        // If we were doing hands up and now we're being carried, stop it
        if (isHandsup) {
            isHandsup = false;
            stopAnim();
        }
        wasKeyDown = false;
        return;
    }

    // Don't allow hands up if cuffed
    if (isCuffed()) {
        if (isHandsup) {
            isHandsup = false;
            stopAnim();
        }
        wasKeyDown = false;
        return;
    }

    // 2. Check Key Press (0x58 = 'X')
    // Only trigger when key transitions from up to down
    if (keyDown && !wasKeyDown && !isHandsup) {
        // Play the animation using synced system
        // Dictionary: "missminuteman_1ig_2", Name: "handsup_enter"
        // Flag 49 = Upper body only + loop
        playSyncedAnimation(
            player,
            "missminuteman_1ig_2",
            "handsup_enter",
            8.0,  // speed
            8.0,  // speedMultiplier
            -1,   // duration (-1 = loop)
            50,   // flag (upper body only + loop)
            0.0,  // playbackRate
            false, // lockX
            false, // lockY
            false  // lockZ
        );
        isHandsup = true;
    }
    // 3. Check Key Release
    // If key is released and we are currently doing the action
    else if (!keyDown && wasKeyDown && isHandsup) {
        isHandsup = false;
        stopAnim();
    }

    // Update previous key state
    wasKeyDown = keyDown;
}

// Render Loop
mp.events.add("render", () => {
    const player = mp.players.local;

    // Basic validation to ensure player exists before running logic
    if (!player) return;

    handleHandsUp();
});
