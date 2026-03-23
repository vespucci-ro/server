import { NUI } from "../nui/browser";

let armInjury = false;
let lowHealthEffectActive = false;
let wasAiming = false;

mp.events.add('Client:ApplyLimping', () => {
    // 1.0 is the movement flag, sets movement style
    mp.players.local.setMovementClipset('move_m@injured', 1.0);
    console.log("[Injuries] Applied limping clipset.");
});

mp.events.add('Client:ApplyArmInjury', () => {
    armInjury = true;
    console.log("[Injuries] Applied arm injury.");
});

mp.events.add('Client:ClearInjuryEffects', () => {
    mp.players.local.resetMovementClipset(0.0);
    mp.players.local.clearBloodDamage();
    armInjury = false;
    if (lowHealthEffectActive) {
        mp.game.graphics.stopScreenEffect('ChopVision');
        NUI.call('heartbeat:toggle', false);
        lowHealthEffectActive = false;
    }
    if (wasAiming) {
        mp.game.cam.stopGameplayCamShaking(true);
        wasAiming = false;
    }
    console.log("[Injuries] Cleared all injury effects.");
});

mp.events.add('Client:ShowBleedEffect', () => {
    // Just add random blood decals onto the player or drop on ground
    mp.players.local.applyDamageDecal(
        1, // p1
        0.5, // p2
        0.5, // p3
        0.0, // p4
        1.0, // p5
        1.0, // p6
        1.0, // p7
        false, // p8
        '' // p9
    );
});

mp.events.add('Client:StopBleeding', () => {
    mp.players.local.clearBloodDamage();
});

mp.events.add('Client:ScreenFlash', () => {
    mp.game.graphics.startScreenEffect('Damage', 500, false);
});

mp.events.add('render', () => {
    const hp = mp.players.local.getHealth();
    // Low Health Pulse Effect
    if (hp > 0 && hp <= 30) {
        if (!lowHealthEffectActive) {
            mp.game.graphics.startScreenEffect('ChopVision', 0, true);
            NUI.call('heartbeat:toggle', true);
            lowHealthEffectActive = true;
        }
    } else {
        if (lowHealthEffectActive) {
            mp.game.graphics.stopScreenEffect('ChopVision');
            NUI.call('heartbeat:toggle', false);
            lowHealthEffectActive = false;
        }
    }

    // Arm Injury Heavy Sway When Aiming
    if (armInjury) {
        const isAiming = mp.game.player.isFreeAiming();
        if (isAiming && !wasAiming) {
            mp.game.cam.shakeGameplayCam("HAND_SHAKE", 2.5); // Heavy shake when aiming
            wasAiming = true;
        } else if (!isAiming && wasAiming) {
            mp.game.cam.stopGameplayCamShaking(true);
            wasAiming = false;
        }
    } else if (wasAiming) {
        mp.game.cam.stopGameplayCamShaking(true);
        wasAiming = false;
    }
});
