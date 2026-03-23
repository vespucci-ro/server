import { NUI } from "@/nui/browser";
import { isSeatbeltOn } from "./seatbelt";
import { getFuelPercent } from "./fuel";
import { Chat } from "@/nui/chat";

// ESP & ABS toggle flags
let espDisabled = false;
let absDisabled = false;

// Commands
mp.events.add('command:esp', () => {
    espDisabled = !espDisabled;
});

mp.events.add('command:abs', () => {
    absDisabled = !absDisabled;
});


Chat.RegisterCommand('esp', () => {
    mp.events.call('command:esp');
}, 0)
Chat.RegisterCommand('abs', () => {
    mp.events.call('command:abs');
}, 0)

// Drift reward handling
mp.events.add('drift:claimReward', (reward: number) => {
    const rewardAmount = Math.round(parseInt(reward as any));
    if (isNaN(rewardAmount) || rewardAmount <= 0) return;
    mp.events.callRemote('server:drift:giveReward', rewardAmount);
});

// ... inside event
const UPDATE_INTERVAL = 50;

// Disable car jacking - prevent entering vehicles with drivers
// Disable car jacking - prevent entering vehicles with drivers (REMOVED)
// mp.events.add('render', () => {
//    ...
// });

// ESP & ABS State tracking
let espActive = false;
let espFlashState = false;
let lastEspFlash = 0;

let absActive = false;
let absFlashState = false;
let lastAbsFlash = 0;
let lastBrakeLightToggle = 0;
let brakeLightState = false;
let lastSpeed = 0;
let lastBrakePress = 0;

// Drift failure tracking
let lastVehicleHealth = 1000;
let lastRotation = { x: 0, y: 0, z: 0 };

// Launch control tracking
let handbrakeReleaseTime = 0;
let wasHandbrakeEngaged = false;

mp.events.add('render', () => {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    if (vehicle) {
        const speedInKm = Math.floor(vehicle.getSpeed() * 3.6);
        const rpm = vehicle.rpm;
        const now = Date.now();

        // Track handbrake state for launch control
        const isHandbrakePressed = mp.keys.isDown(0x20); // Space key
        if (isHandbrakePressed && speedInKm < 5) {
            wasHandbrakeEngaged = true;
            handbrakeReleaseTime = 0; // Reset while engaged
        } else if (wasHandbrakeEngaged && !isHandbrakePressed) {
            handbrakeReleaseTime = now;
            wasHandbrakeEngaged = false;
        }

        // Launch control grace period (2 seconds after handbrake release from standstill)
        const isLaunchControlActive = handbrakeReleaseTime > 0 && (now - handbrakeReleaseTime) < 2000;

        // Clear launch control after grace period
        if (handbrakeReleaseTime > 0 && (now - handbrakeReleaseTime) >= 2000) {
            handbrakeReleaseTime = 0;
        }

        // ESP LOGIC - Enhanced wheel spin/drift detection
        espActive = false;

        // Get vehicle velocity and rotation
        const velocity = vehicle.getVelocity();
        const forwardVector = vehicle.getForwardVector();

        // Calculate if vehicle is sliding (lateral movement)
        const lateralVelocity = Math.abs(velocity.x * forwardVector.y - velocity.y * forwardVector.x);
        const isDrifting = lateralVelocity > 4.5 && speedInKm > 10;

        // Calculate acceleration (speed change)
        const acceleration = speedInKm - lastSpeed;

        // Only check for wheel spin in very extreme conditions
        // Must have: Extreme RPM, virtually no speed gain, and specific gear range
        const gear = vehicle.gear;
        const isHighGear = gear > 2; // Only check in 3rd gear and above
        const isWheelSpinning = rpm > 0.92 && acceleration < 0.2 && speedInKm < 8 && !isLaunchControlActive && speedInKm > 2 && isHighGear;

        // Detect loss of traction only at very high speeds with extreme RPM difference
        // This should only trigger during actual burnouts or extreme acceleration loss
        const isAccelerating = mp.keys.isDown(0x57);
        const highRpmLowAccel = rpm > 0.95 && acceleration < 0.3 && speedInKm > 25 && speedInKm < 70 && isAccelerating && !isLaunchControlActive && isHighGear;

        if (isDrifting || isWheelSpinning || highRpmLowAccel) {
            if (!espDisabled) {
                espActive = true;
                mp.game.controls.disableControlAction(0, 71, true); // Throttle
            }
        }

        // ABS LOGIC - Advanced wheel lock detection and brake modulation
        absActive = false;
        const isBraking = mp.game.controls.isControlPressed(0, 72); // Brake control

        if (isBraking && speedInKm > 3) {
            // Calculate deceleration rate
            const deceleration = lastSpeed - speedInKm;

            // ABS should activate on ANY significant braking at moderate to high speeds
            // Detect any braking above 30 km/h
            const isModerateSpeedBraking = speedInKm > 30 && deceleration > 0.3;

            // Detect hard braking (very sensitive)
            const isHardBraking = deceleration > 0.8 && speedInKm > 20;

            // Detect wheel lock (very sensitive thresholds)
            const isWheelLocking = deceleration > 1.5 || lateralVelocity > 1.0;

            // Detect if braking on slippery surface
            const isSlipperyBraking = deceleration > 0.5 && lateralVelocity > 0.5;

            // Detect very slow deceleration (wheel locked but sliding)
            const isSlowDeceleration = deceleration < 0.5 && deceleration > 0.05 && speedInKm > 8;

            // Track any sustained braking at speed
            const isSustainedBraking = (now - lastBrakePress) > 300 && speedInKm > 15 && deceleration > 0.2;

            // Emergency braking from high speed
            const isEmergencyBraking = speedInKm > 60 && deceleration > 0.5;

            if (isModerateSpeedBraking || isHardBraking || isWheelLocking || isSlipperyBraking || isSlowDeceleration || isSustainedBraking || isEmergencyBraking) {
                absActive = true;

                if (!absDisabled) {
                    // ABS brake light pulsing (slower 4Hz for visibility)
                    if (now - lastBrakeLightToggle > 250) {
                        brakeLightState = !brakeLightState;
                        lastBrakeLightToggle = now;

                        // Pulse brake lights by releasing brake momentarily
                        if (!brakeLightState) {
                            mp.game.controls.disableControlAction(0, 72, true);
                        }
                    }

                    // Prevent total wheel lock by modulating brake pressure
                    if (deceleration > 4) {
                        mp.game.controls.disableControlAction(0, 72, true);
                    }
                }
            }

            lastBrakePress = now;
        } else {
            // Reset brake light state when not braking
            brakeLightState = false;
        }

        // ESP & ABS flash logic (slower 3Hz for better visibility)
        if (now - lastEspFlash > 333) {
            espFlashState = !espFlashState;
            lastEspFlash = now;
        }

        if (now - lastAbsFlash > 333) {
            absFlashState = !absFlashState;
            lastAbsFlash = now;
        }

        lastSpeed = speedInKm;

        const engine = vehicle.getIsEngineRunning();
        const lightsOn = mp.game.vehicle.getLightsState(vehicle.handle);

        // Detect drift failure (collision or spin)
        const currentBodyHealth = vehicle.getBodyHealth();
        const rotation = vehicle.getRotation(0);

        // Calculate rotation delta (spin detection) - only care about pitch and roll for flips
        const pitchDelta = Math.abs(rotation.x - lastRotation.x);
        const rollDelta = Math.abs(rotation.y - lastRotation.y);

        // Normalize rotation deltas to handle wraparound (e.g., 359 to 1 degree = 2, not 358)
        const normalizedPitch = pitchDelta > 180 ? 360 - pitchDelta : pitchDelta;
        const normalizedRoll = rollDelta > 180 ? 360 - rollDelta : rollDelta;

        // Drift fails on collision (body health loss) or complete flip/roll
        // Collision: Body health decreased from last check
        const hasCollision = currentBodyHealth < lastVehicleHealth && speedInKm > 20;

        // Spin/Flip: Extreme pitch or roll change (full flip = ~180 degrees in one axis)
        // Only trigger on actual flips, not direction changes
        const hasFlip = (normalizedPitch > 90 || normalizedRoll > 90) && speedInKm > 20;

        const driftFailure = hasCollision || hasFlip;

        lastVehicleHealth = currentBodyHealth;

        // Get vehicle health data
        const engineData = vehicle.getVariable('engine_data');
        const hasErrors = engineData?.errors?.length > 0 || false;
        const brakeHealth = engineData?.brakePadsHealth !== undefined ? engineData.brakePadsHealth : 100;
        const brakeWorn = brakeHealth < 30;

        NUI.call('speedometer', {
            speedInKm,
            rpm,
            gear,
            fuel: getFuelPercent(),
            seatbelt: isSeatbeltOn,
            engine,
            doorsLocked: vehicle.getDoorLockStatus() === 2,
            lightsOn,
            hasErrors,
            brakeWorn,
            espActive,
            espFlash: espFlashState,
            absActive,
            absFlash: absFlashState,
            isDrifting: isDrifting,
            lateralVelocity: lateralVelocity,
            driftFailure: driftFailure
        });
    }
});

mp.events.add('playerLeaveVehicle', () => { NUI.call('speedometerOff') });

