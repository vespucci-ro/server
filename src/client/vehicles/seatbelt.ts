import { Keybinds } from "@/keybinds";
import { NUI } from "@/nui/browser";
import { Notifications } from "@/nui/notifications";

export let isSeatbeltOn = false;
let vehicleSafetyApplied = false;

// --- Configuration ---
// const MIN_SPEED_FOR_EJECT = 40; // km/h (approx 11 m/s)
// --- Configuration ---
// const MIN_SPEED_FOR_EJECT = 40; // km/h (approx 11 m/s)
// const EJECT_VELOCITY_DIFF = 15; // Velocity change threshold (Delta V)

// --- Helper ---
function isMotorcycle(veh: VehicleMp) {
    if (!veh) return false;
    const vClass = veh.getClass();
    return vClass === 8 || vClass === 13; // 8: Motorcycles, 13: Cycles
}

function updateSeatbeltConfig(player: PlayerMp, enabled: boolean) {
    // Keep seatbelt state for UI/controls only.
    // Physical anti-eject safety is handled in render while inside vehicles.
    if (!player || !player.handle) return;
    if (enabled) return;
}

function applyVehicleSafety(player: PlayerMp) {
    if (vehicleSafetyApplied) return;
    player.setCanBeKnockedOffVehicle(0);
    mp.game.ped.setConfigFlag(player.handle, 32, false); // CAN_FLY_THRU_WINDSCREEN = false
    vehicleSafetyApplied = true;
}

function clearVehicleSafety(player: PlayerMp) {
    if (!vehicleSafetyApplied) return;
    player.setCanBeKnockedOffVehicle(1);
    mp.game.ped.setConfigFlag(player.handle, 32, true);
    vehicleSafetyApplied = false;
}

// --- Keybind ---
Keybinds.register('Toggle Seatbelt', true, () => {
    const player = mp.players.local;
    if (!player.vehicle || isMotorcycle(player.vehicle)) return;

    isSeatbeltOn = !isSeatbeltOn;
    NUI.call('seatbelt:buckle');

    // Play Sound / notification
    if (isSeatbeltOn) {
        mp.game.audio.playSoundFrontend(-1, "Confirm_Beeper", "CELEBRATION_SOUNDSET", true);
        Notifications.show('success', 'Centura', 'ON', 1000);
    } else {
        mp.game.audio.playSoundFrontend(-1, "Cancel", "HUD_LIQUOR_STORE_SOUNDS", true);
        Notifications.show('error', 'Centura', 'OFF', 1000);
    }

    updateSeatbeltConfig(player, isSeatbeltOn);

    // Trigger HUD update immediately via Event (or let periodic speedometer handle it)
    // We'll let speedometer handle it, but maybe force a refresh?
}, 0x4B, true); // 'K' Key

setInterval(() => {
    const player = mp.players.local;
    if (!player.vehicle || isMotorcycle(player.vehicle)) {
        NUI.call('seatbelt:updatestatus', true); // Safe (No chime)
        return;
    }

    const isMovingFast = player.vehicle.getSpeed() * 3.6 > 15;

    // Logic: Status is TRUE (Safe) if belted OR slow. Status is FALSE (Warning) if fast and unbelted.
    if (isMovingFast && !isSeatbeltOn) {
        NUI.call('seatbelt:updatestatus', false); // Unequipped warning
    } else {
        NUI.call('seatbelt:updatestatus', true); // Equipped or Safe speed
    }
}, 1000);

// --- Event handler for radial menu ---
mp.events.add('client:toggleSeatbelt', () => {
    const player = mp.players.local;
    if (!player.vehicle || isMotorcycle(player.vehicle)) return;

    isSeatbeltOn = !isSeatbeltOn;
    NUI.call('seatbelt:buckle');

    // Play Sound / notification
    if (isSeatbeltOn) {
        mp.game.audio.playSoundFrontend(-1, "Confirm_Beeper", "CELEBRATION_SOUNDSET", true);
        Notifications.show('success', 'Centura', 'ON', 1000);
    } else {
        mp.game.audio.playSoundFrontend(-1, "Cancel", "HUD_LIQUOR_STORE_SOUNDS", true);
        Notifications.show('error', 'Centura', 'OFF', 1000);
    }

    updateSeatbeltConfig(player, isSeatbeltOn);
});


// --- Physics Loop ---
mp.events.add('render', () => {
    // Custom ejection logic removed in favor of native behavior (Flag 32)
    // DISABLE F TO EXIT CAR WHILE SEATBELT IS ON
    const player = mp.players.local;
    if (!player.vehicle) {
        clearVehicleSafety(player);
        return;
    }

    if (isMotorcycle(player.vehicle)) {
        // Never protect from bike ejection via seatbelt logic.
        clearVehicleSafety(player);
        player.setCanBeKnockedOffVehicle(2);
        return;
    }

    // Keep safety flags stable while inside closed vehicles to prevent random desync ejections.
    applyVehicleSafety(player);

    if (isSeatbeltOn) {
        mp.game.controls.disableControlAction(0, 75, true); // Disable F key (INPUT_VEH_EXIT)
    }
});

// Reset on enter
mp.events.add('playerEnterVehicle', () => {
    isSeatbeltOn = false;
    // Safety gets applied by render once we're in a valid vehicle.
    updateSeatbeltConfig(mp.players.local, false);
});

mp.events.add('playerLeaveVehicle', () => {
    clearVehicleSafety(mp.players.local);
});
