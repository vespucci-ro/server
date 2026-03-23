import { playSyncedAnimation, startCarryBox, stopAnim, stopCarryBox } from "@/miscs/animation";
import { curierPickups } from "./curierPickups";
import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { Notifications } from "@/nui/notifications";
import { Core } from "@/core";
import { curierLocations } from "./curierLocations";
import { blipManager, ProgressBar } from "..";

let hasBoxInHand = false;
let lastPickupPos = new mp.Vector3(0, 0, 0);
let currentTargetPickup = null as Vector3 | null;
let requiredToLoad = 0;
let loaded = 0;
let jobVeh = null as VehicleMp | null;
let lastRoute = null as any;
let currentRoute = null as any;
let blips = [] as BlipMp[];
let onwayback = false;
let delivered = 0;
let lastInteractAt = 0;
let deliveryInProgress = false;
let deliveryAnimStopTimeout: ReturnType<typeof setTimeout> | null = null;

const clearDeliveryAnimation = () => {
    if (deliveryAnimStopTimeout) {
        clearTimeout(deliveryAnimStopTimeout);
        deliveryAnimStopTimeout = null;
    }
    stopAnim();
};

// Helper to get a random pickup
const getNextPickup = () => {
    let pickup = curierPickups[Math.floor(Math.random() * curierPickups.length)];
    const pickupVec = new mp.Vector3(pickup.x, pickup.y, pickup.z);

    if (lastPickupPos && pickupVec.subtract(lastPickupPos).length() < 1.0) {
        return getNextPickup();
    }
    return pickupVec;
}

// Helper to set a new delivery route
const pickNewRoute = () => {
    let pickedRoute = curierLocations[Math.floor(Math.random() * curierLocations.length)];
    if (lastRoute) {
        while (pickedRoute.x === lastRoute.x && pickedRoute.y === lastRoute.y && pickedRoute.z === lastRoute.z) {
            pickedRoute = curierLocations[Math.floor(Math.random() * curierLocations.length)];
        }
    }
    lastRoute = pickedRoute;
    currentRoute = new mp.Vector3(pickedRoute.x, pickedRoute.y, pickedRoute.z);

    blips.forEach(blip => blip.destroy());
    blips = [];

    let blip = blipManager.createBlip('Livrare', currentRoute, 525, 41, 0.8, true);
    blips.push(blip);
    blip.setRoute(true);
    blip.setRouteColour(41);
};

mp.events.add('Curier:Start', async (vehicleId: number) => {
    const vehicle = mp.vehicles.atRemoteId(vehicleId);
    if (!vehicle) return;

    jobVeh = vehicle;
    hasBoxInHand = false;
    loaded = 0;
    requiredToLoad = Core.Random(6, 12);
    onwayback = false;
    delivered = 0;
    currentRoute = null;
    blips.forEach(blip => blip.destroy());
    blips = [];

    currentTargetPickup = getNextPickup();

    setTimeout(() => {
        if (mp.vehicles.exists(vehicle)) {
            vehicle.setDoorOpen(2, false, false);
            vehicle.setDoorOpen(3, false, false);
        }
    }, 3000);

    Notifications.show('info', `Curier`, `Incarca masina. Mai ai ${requiredToLoad - loaded} colete.`);
});

mp.events.add('render', () => {
    if (!jobVeh || !mp.vehicles.exists(jobVeh)) return;

    const playerPos = mp.players.local.position;
    const isDeliveringPhase = loaded >= requiredToLoad && !onwayback;

    // --- PHASE 1: LOADING ---
    if (loaded < requiredToLoad) {
        if (!hasBoxInHand && currentTargetPickup) {
            let dist = playerPos.subtract(currentTargetPickup).length();
            if (dist < 15) {
                mp.game.graphics.drawMarker(1, currentTargetPickup.x, currentTargetPickup.y, currentTargetPickup.z - 1.0, 0, 0, 0, 0, 0, 0, 1.0, 1.0, 1.0, 108, 66, 245, 150, false, false, 2, false, null, null, false);
            }
            if (dist < 2.0) {
                mp.game.graphics.drawText(`~p~Colet~n~~w~[~p~E~w~] Ridica`, [currentTargetPickup.x, currentTargetPickup.y, currentTargetPickup.z], {
                    font: 0, scale: [0.35, 0.35], outline: true, centre: true, color: [255, 255, 255, 255]
                });
            }
        } else if (hasBoxInHand) {
            let bones = ['door_dside_r', 'door_pside_r'];
            if (Core.IsCloseToVehicleBone(jobVeh, bones)) {
                mp.game.graphics.drawText(`~p~Masina~n~~w~[~p~E~w~] Incarca`, [jobVeh.position.x, jobVeh.position.y, jobVeh.position.z + 0.5], {
                    font: 0, scale: [0.35, 0.35], outline: true, centre: true, color: [255, 255, 255, 255]
                });
            }
        }
    }

    // --- PHASE 2: DELIVERING ---
    if (isDeliveringPhase) {
        // Must take from car first
        if (!hasBoxInHand) {
            let bones = ['door_dside_r', 'door_pside_r'];
            if (Core.IsCloseToVehicleBone(jobVeh, bones)) {
                mp.game.graphics.drawText(`~p~Masina~n~~w~[~p~E~w~] Ia Colet`, [jobVeh.position.x, jobVeh.position.y, jobVeh.position.z + 0.5], {
                    font: 0, scale: [0.35, 0.35], outline: true, centre: true, color: [255, 255, 255, 255]
                });
            }
        }
        // Has box, go to door
        else if (currentRoute) {
            let dist = Math.sqrt(mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, currentRoute.x, currentRoute.y, currentRoute.z));
            if (dist < 15) {
                mp.game.graphics.drawMarker(1, currentRoute.x, currentRoute.y, currentRoute.z - 1.0, 0, 0, 0, 0, 0, 0, 1.0, 1.0, 1.0, 108, 66, 245, 150, false, false, 2, false, null, null, false);
            }
            if (dist < 2.0) {
                mp.game.graphics.drawText(`~p~Livrare~n~~w~[~p~E~w~] Livreaza`, [currentRoute.x, currentRoute.y, currentRoute.z], {
                    font: 0, scale: [0.35, 0.35], outline: true, centre: true, color: [255, 255, 255, 255]
                });
            }
        }
    }

    // --- PHASE 3: RETURNING ---
    if (onwayback && currentRoute) {
        let dist = Math.sqrt(mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, currentRoute.x, currentRoute.y, currentRoute.z));
        if (dist < 15) {
            mp.game.graphics.drawMarker(1, currentRoute.x, currentRoute.y, currentRoute.z - 1.0, 0, 0, 0, 0, 0, 0, 1.0, 1.0, 1.0, 108, 66, 245, 150, false, false, 2, false, null, null, false);
        }
        if (dist < 2.0) {
            mp.game.graphics.drawText(`~p~Sediu~n~~w~[~p~E~w~] Termina job`, [currentRoute.x, currentRoute.y, currentRoute.z], {
                font: 0, scale: [0.35, 0.35], outline: true, centre: true, color: [255, 255, 255, 255]
            });
        }
    }
});

Keybinds.register('Curier:Interact', true, async () => {
    if (!jobVeh || !mp.vehicles.exists(jobVeh) || !mp.players.local) return;
    
    const now = Date.now();
    if (now - lastInteractAt < 1000) return;
    lastInteractAt = now;

    const playerPos = mp.players.local.position;
    const isDeliveringPhase = loaded >= requiredToLoad && !onwayback;

    // Handle Ground Pickup (Loading Phase)
    if (loaded < requiredToLoad && !hasBoxInHand && currentTargetPickup) {
        if (playerPos.subtract(currentTargetPickup).length() < 2.0) {
            await startCarryBox();
            hasBoxInHand = true;
            lastPickupPos = currentTargetPickup;
            currentTargetPickup = null;
            Notifications.show('info', 'Curier', 'Mergi la spatele masinii.');
            return;
        }
    }

    // Handle Loading into car (Loading Phase)
    if (loaded < requiredToLoad && hasBoxInHand) {
        let bones = ['door_dside_r', 'door_pside_r'];
        if (Core.IsCloseToVehicleBone(jobVeh, bones)) {
            stopCarryBox();
            hasBoxInHand = false;
            loaded++;

            if (loaded >= requiredToLoad) {
                Notifications.show('success', 'Curier', 'Masina este plina! Incepe livrarea.');
                jobVeh.setDoorShut(2, false);
                jobVeh.setDoorShut(3, false);

                // Note: We don't set onwayback = true here anymore. That was the text overlap bug.
                pickNewRoute();
            } else {
                currentTargetPickup = getNextPickup();
                Notifications.show('info', 'Curier', `Incarcat! Mai ai ${requiredToLoad - loaded} colete.`);
            }
            return;
        }
    }

    // Handle taking from car (Delivery Phase)
    if (isDeliveringPhase && !hasBoxInHand) {
        let bones = ['door_dside_r', 'door_pside_r'];
        if (Core.IsCloseToVehicleBone(jobVeh, bones)) {
            await startCarryBox();
            hasBoxInHand = true;
            Notifications.show('info', 'Curier', 'Du coletul la usa de livrare.');
            return;
        }
    }
}, Key.E, false);

Keybinds.register('Curier:Deliver', true, async () => {
    const isDeliveringPhase = loaded >= requiredToLoad && !onwayback;
    if (!isDeliveringPhase || !currentRoute || !hasBoxInHand || deliveryInProgress) return;

    const playerPos = mp.players.local.position;
    let dist = Math.sqrt(mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, currentRoute.x, currentRoute.y, currentRoute.z));

    if (dist < 1.0) {
        deliveryInProgress = true;
        // Step 1: Delete box
        stopCarryBox();
        hasBoxInHand = false;

        // Step 2: Play animation
        clearDeliveryAnimation();
        playSyncedAnimation(mp.players.local, "timetable@jimmy@doorknock@", "knockdoor_idle", 8.0, -8.0, -1, 1, 0, false, false, false);
        // Failsafe: ensure the synced animation is stopped even if progress callback is interrupted.
        deliveryAnimStopTimeout = setTimeout(() => {
            clearDeliveryAnimation();
            deliveryInProgress = false;
        }, 11500);

        // Step 3: Show progress bar
        ProgressBar.start('Livrezi coletul', 10000, (success: boolean) => {
            // Step 4: Clear animation on finish
            clearDeliveryAnimation();
            deliveryInProgress = false;

            if (!success) {
                Notifications.show('warning', 'Curier', 'Livrarea a fost anulata.');
                return;
            }
            delivered++;

            if (delivered >= requiredToLoad) {
                Notifications.show('success', 'Curier', 'Ai livrat toate coletele, intoarce-te la sediu!');
                onwayback = true;

                blips.forEach(blip => blip.destroy());
                blips = [];

                currentRoute = new mp.Vector3(61.823158264160156, 125.14859008789062, 79.1109848022461);
                let nb = blipManager.createBlip('Sediu', currentRoute, 525, 41, 0.8, true);
                nb.setRoute(true);
                nb.setRouteColour(41);
                blips.push(nb);
            } else {
                // Route to next delivery
                Notifications.show('info', 'Curier', `Ai livrat coletul! Mai ai ${requiredToLoad - delivered} de livrat.`);
                pickNewRoute();
            }
        });
    }
}, Key.E, false);

Keybinds.register('Curier:BackToSediu', true, async () => {
    if (!onwayback || !currentRoute) return;
    const playerPos = mp.players.local.position;
    let dist = Math.sqrt(mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, currentRoute.x, currentRoute.y, currentRoute.z));

    if (dist < 2.0) {
        mp.events.callRemote('Curier:BackToSediu', delivered);
    }
}, Key.E, false);

mp.events.add('job:stopped', () => {
    jobVeh = null;
    hasBoxInHand = false;
    currentTargetPickup = null;
    deliveryInProgress = false;
    stopCarryBox();
    clearDeliveryAnimation();
    onwayback = false;
    delivered = 0;
    currentRoute = null;
    blips.forEach(blip => blip.destroy());
    blips = [];
});