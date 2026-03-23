import { NUI } from '@/nui/browser';
import { Chat } from '@/nui/chat';
import { BlipManager } from '@/miscs/blipmanager';
import { Notifications } from '@/nui/notifications';

const blipManager = new BlipManager();

export const FactionClient = {
    openAdminTablet: async () => {
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        const doorsJson = await mp.events.callRemoteProc('getAllDoors');

        NUI.call('openFactionAdmin', factionsJson);
        NUI.call('faction:ui_receiveDoors', JSON.stringify(doorsJson));
        NUI.SetFocus(true, true);
        if (factionsJson) cachedFactions = JSON.parse(factionsJson);
    },

    syncBlips: (factions: any[]) => {
        blipManager.clearBlips();
        factions.forEach((faction) => {
            const factionName = String(faction?.name || '').toLowerCase();
            const isMafiaFaction = factionName === 'mafia' || factionName.includes('mafia');
            if (isMafiaFaction) {
                return;
            }

            if (faction.hq_pos && faction.blip) {
                blipManager.createBlip(
                    faction.name,
                    new mp.Vector3(faction.hq_pos.x, faction.hq_pos.y, faction.hq_pos.z),
                    faction.blip,
                    faction.blipColor || 1,
                    faction.blipScale || 1.0,
                    true
                );
            }

            // Add Garages
            if (faction.garages && Array.isArray(faction.garages)) {
                faction.garages.forEach((garage: any) => {
                    if (garage.position) {
                        blipManager.createBlip(
                            `${faction.name} Garage`,
                            new mp.Vector3(garage.position.x, garage.position.y, garage.position.z),
                            357, // Garage Sprite
                            faction.blipColor || 3, // Default to blue-ish
                            0.7, // Slightly smaller than HQ
                            true
                        );
                    }
                });
            }
        });
    }
};

Chat.RegisterCommand('fadmin', () => {
    FactionClient.openAdminTablet();
}, 4); // Admin level 4

// Initial load
mp.events.add('Core:PlayerReady', async () => {
    const factionsJson = await mp.events.callRemoteProc('faction:getAll');
    if (factionsJson) {
        const parsed = JSON.parse(factionsJson);
        FactionClient.syncBlips(parsed);
        cachedFactions = parsed;
    }
});

mp.events.add('faction:ui_requestPlayerPos', () => {
    const pos = mp.players.local.position;
    const heading = mp.players.local.getHeading();
    NUI.call('faction:ui_receivePlayerPos', JSON.stringify({ x: pos.x, y: pos.y, z: pos.z, h: heading }));
});

mp.events.add('faction:closeAdmin', () => {
    NUI.SetFocus(false, false);
});

mp.events.add('faction:refreshAdmin', async () => {
    const factionsJson = await mp.events.callRemoteProc('faction:getAll');
    const doorsJson = await mp.events.callRemoteProc('getAllDoors');

    NUI.call('setFactionAdminData', factionsJson);
    NUI.call('faction:ui_receiveDoors', JSON.stringify(doorsJson));

    if (factionsJson) {
        const parsed = JSON.parse(factionsJson);
        FactionClient.syncBlips(parsed);
        cachedFactions = parsed;
    }
});

let cachedFactions: any[] = [];

// Chest Handling
mp.events.add('render', () => {
    if (!cachedFactions || cachedFactions.length === 0) return;
    const playerPos = mp.players.local.position;

    for (const faction of cachedFactions) {
        // Chests
        if (faction.chests) {
            for (const chest of faction.chests) {
                if (!chest.position) continue;
                const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, chest.position.x, chest.position.y, chest.position.z);
                if (dist < 3.0) {
                    mp.game.graphics.drawText(`${chest.name}\n~g~[E]~w~ Open Chest`, [chest.position.x, chest.position.y, chest.position.z], {
                        font: 4,
                        color: [255, 255, 255, 255],
                        scale: [0.35, 0.35],
                        outline: true,
                        centre: true
                    });
                }
            }
        }

        // Garages
        if (faction.garages) {
            for (const garage of faction.garages) {
                if (!garage.position) continue;
                const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, garage.position.x, garage.position.y, garage.position.z);
                if (dist < 3.0) {
                    mp.game.graphics.drawText(`${garage.name || 'Faction Garage'}\n~g~[E]~w~ Access Garage`, [garage.position.x, garage.position.y, garage.position.z], {
                        font: 4,
                        color: [255, 255, 255, 255],
                        scale: [0.35, 0.35],
                        outline: true,
                        centre: true
                    });
                }
            }
        }
    }
});

mp.keys.bind(0x45, true, () => { // E key
    if (mp.gui.cursor.visible) return; // Don't trigger if UI is open

    const playerPos = mp.players.local.position;
    // mp.console.logInfo(`[FactionClient] Checked Key E. CachedFactions: ${cachedFactions.length}`);

    for (const faction of cachedFactions) {
        // Chests
        if (faction.chests) {
            for (const chest of faction.chests) {
                if (!chest.position) continue;
                const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, chest.position.x, chest.position.y, chest.position.z);
                if (dist < 2.0) {
                    mp.console.logInfo(`[FactionClient] Triggering openChest for Faction ${faction.id}, Chest ID ${chest.id}`);
                    mp.events.callRemote('faction:openChest', faction.id, chest.id);
                    return;
                }
            }
        }

        // Garages
        if (faction.garages) {
            for (let i = 0; i < faction.garages.length; i++) {
                const garage = faction.garages[i];
                if (!garage.position) continue;
                const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, garage.position.x, garage.position.y, garage.position.z);
                if (dist < 2.0) {
                    mp.console.logInfo(`[FactionClient] Triggering enterGarage for Faction ${faction.id}, Garage index ${i}`);
                    mp.events.callRemote('faction:enterGarage', faction.id, i);
                    return;
                }
            }
        }
    }
});

mp.events.add('faction:ui_create', async (name: string) => {
    mp.console.logInfo(`[FactionClient] UI requested create for: ${name}`);
    const success = await mp.events.callRemoteProc('faction:create', name);
    mp.console.logInfo(`[FactionClient] Create response: ${success}`);
    if (success) {
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        const doorsJson = await mp.events.callRemoteProc('getAllDoors');

        NUI.call('setFactionAdminData', factionsJson);
        NUI.call('faction:ui_receiveDoors', JSON.stringify(doorsJson));
        const parsed = JSON.parse(factionsJson);
        FactionClient.syncBlips(parsed);
        cachedFactions = parsed;
    }
    return success;
});

mp.events.add('faction:ui_delete', async (id: number) => {
    mp.console.logInfo(`[FactionClient] UI requested delete for ID: ${id}`);
    const success = await mp.events.callRemoteProc('faction:delete', id);
    if (success) {
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        const doorsJson = await mp.events.callRemoteProc('getAllDoors');

        NUI.call('setFactionAdminData', factionsJson);
        NUI.call('faction:ui_receiveDoors', JSON.stringify(doorsJson));
        const parsed = JSON.parse(factionsJson);
        FactionClient.syncBlips(parsed);
        cachedFactions = parsed;
    }
    return success;
});

mp.events.add('faction:ui_update', async (id: number, data: string) => {
    mp.console.logInfo(`[FactionClient] UI requested update for ID: ${id}`);
    const success = await mp.events.callRemoteProc('faction:update', id, data);
    if (success) {
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        const doorsJson = await mp.events.callRemoteProc('getAllDoors');

        NUI.call('setFactionAdminData', factionsJson);
        NUI.call('faction:ui_receiveDoors', JSON.stringify(doorsJson));
        const parsed = JSON.parse(factionsJson);
        FactionClient.syncBlips(parsed);
        cachedFactions = parsed;
    }
    return success;
});

mp.events.add('faction:ui_addMember', async (factionId: number, targetId: number, rankJson: string) => {
    mp.console.logInfo(`[FactionClient] Adding member: factionId=${factionId}, targetId=${targetId}`);
    const success = await mp.events.callRemoteProc('faction:addMember', factionId, targetId, rankJson);
    mp.console.logInfo(`[FactionClient] AddMember success: ${success}`);
    if (success) {
        // Refresh the admin panel to show the new member
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        mp.console.logInfo(`[FactionClient] Refreshing UI with data: ${factionsJson?.substring(0, 100)}...`);
        NUI.call('setFactionAdminData', factionsJson);
        if (factionsJson) cachedFactions = JSON.parse(factionsJson);
    }
    return success;
});

mp.events.add('faction:ui_removeMember', async (factionId: number, targetId: number) => {
    const success = await mp.events.callRemoteProc('faction:removeMember', factionId, targetId);
    if (success) {
        // Refresh the admin panel
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        NUI.call('setFactionAdminData', factionsJson);
        if (factionsJson) cachedFactions = JSON.parse(factionsJson);
    }
    return success;
});

mp.events.add('faction:ui_updateRank', async (factionId: number, targetId: number, rankJson: string) => {
    const success = await mp.events.callRemoteProc('faction:updateRank', factionId, targetId, rankJson);
    if (success) {
        // Refresh the admin panel
        const factionsJson = await mp.events.callRemoteProc('faction:getAll');
        NUI.call('setFactionAdminData', factionsJson);
        if (factionsJson) cachedFactions = JSON.parse(factionsJson);
    }
    return success;
});

mp.events.add('Faction:Client:OpenChest', (id: string, type: string, allowPut: boolean, allowTake: boolean, allowRearrange: boolean) => {
    mp.console.logInfo(`[FactionClient] Received open permission for chest ${id}. Requesting Inventory Open...`);
    mp.events.callRemote('Inventory:OpenChest', id, type, allowPut, allowTake, allowRearrange);
});

// --- Faction Boss Menu Client Bridge ---

mp.events.add('Faction:Client:OpenMenu', (dataJson: string) => {
    // Open UI
    NUI.call('faction:ui_openMenu', dataJson);
    NUI.SetFocus(true, true);
});

mp.events.add('faction:ui_closeMenu', () => {
    NUI.SetFocus(false, false);
});

mp.events.add('faction:ui_deposit', async (factionId: number, amount: number) => {
    await mp.events.callRemoteProc('Faction:DepositMoney', factionId, amount);
});

mp.events.add('faction:ui_withdraw', async (factionId: number, amount: number) => {
    await mp.events.callRemoteProc('Faction:WithdrawMoney', factionId, amount);
});

mp.events.add('faction:ui_kick', async (factionId: number, targetId: number) => {
    mp.console.logInfo(`[FactionClient] UI requested kick: Faction=${factionId}, Target=${targetId}`);
    const result = await mp.events.callRemoteProc('Faction:Leader:KickMember', factionId, targetId);
    mp.console.logInfo(`[FactionClient] Kick result: ${result}`);
});

mp.events.add('faction:ui_invite', async (factionId: number, targetId: number) => {
    const result = await mp.events.callRemoteProc('Faction:Leader:Invite', factionId, targetId);
    if (result === true) {
        Notifications.show('success', 'Faction', 'Invitatia a fost trimisa cu succes.', 3500);
        return;
    }

    const message = typeof result === 'string' && result.length > 0 ? result : 'Invitatia a esuat.';
    Notifications.show('error', 'Faction', message, 4500);
});

mp.events.add('faction:ui_setRank', async (factionId: number, targetId: number, rankId: number) => {
    mp.console.logInfo(`[FactionClient] UI requested SetRank: Faction=${factionId}, Target=${targetId}, Rank=${rankId}`);
    const result = await mp.events.callRemoteProc('Faction:Leader:SetRank', factionId, targetId, rankId);
    mp.console.logInfo(`[FactionClient] SetRank result: ${result}`);
});

mp.events.add('faction:ui_updateVehicle', async (factionId: number, vehicleIdx: number, minRank: number) => {
    mp.console.logInfo(`[FactionClient] Update Vehicle: Faction=${factionId}, Idx=${vehicleIdx}, Rank=${minRank}`);
    const result = await mp.events.callRemoteProc('Faction:UpdateVehicleRank', factionId, vehicleIdx, minRank);
    mp.console.logInfo(`[FactionClient] Update Vehicle result: ${result}`);
});

// Global variables


// The Main Render Loop
// --- Elevator & Instructional Buttons System ---

// Constants
const MED_ELEVATOR_TOP = { x: 338.5963134765625, y: -583.8683471679688, z: 74.16181945800781, h: 63.615928649902344 }
const MED_ELEVATOR_BOTTOM = { x: 332.24371337890625, y: -595.9215698242188, z: 43.28404235839844, h: -33.775447845458984 }
const ELEVATOR_TRIGGER_DIST = 2.0;

const POL_ELEVATOR_BOTTOM = { x: -1069.77587890625, y: -833.6510620117188, z: 19.290630340576172, h: -40.19257354736328 }
const POL_ELEVATOR_TOP = { x: -1077.9117431640625, y: -828.7618408203125, z: 31.256288528442383, h: 130.01025390625 }

// State
let instructionalScaleform = mp.game.graphics.requestScaleformMovie("instructional_buttons");
let activeButtonsJSON = "";
let isTeleporting = false;

// Helpers
function getButtonIcon(controlId: number) {
    switch (controlId) {
        case 0: return "t_V";        // View/Camera
        case 22: return "t_SPACE";   // Jump
        case 23: return "t_F";       // Enter Vehicle
        case 24: return "t_LMB";     // Attack / Click
        case 25: return "t_RMB";     // Aim / Right Click
        case 49: return "t_F";       // Arrest
        case 51: return "t_E";       // Context / Interact
        case 52: return "t_Q";       // Context Secondary
        case 75: return "t_F";       // Exit Vehicle
        case 140: return "t_R";      // Melee Light
        case 172: return "t_UP";     // Arrow Up
        case 173: return "t_DOWN";   // Arrow Down
        case 174: return "t_LEFT";   // Arrow Left
        case 175: return "t_RIGHT";  // Arrow Right
        case 177: return "t_BACK";   // Backspace / Esc / Cancel
        case 201: return "t_ENTER";  // Enter / Accept
        case 202: return "t_BACK";   // Backspace / Cancel
        default: return "t_E";       // Fallback default
    }
}

function drawInstructionalButtons(buttons: { control: number, label: string }[]) {
    if (!buttons || buttons.length === 0) {
        activeButtonsJSON = "";
        return;
    }

    // Smart update: only rebuild scaleform if content changed
    const newJSON = JSON.stringify(buttons);
    if (activeButtonsJSON !== newJSON) {
        activeButtonsJSON = newJSON;

        if (instructionalScaleform && mp.game.graphics.hasScaleformMovieLoaded(instructionalScaleform)) {
            mp.game.graphics.beginScaleformMovieMethod(instructionalScaleform, "CLEAR_ALL");
            mp.game.graphics.endScaleformMovieMethod();

            mp.game.graphics.beginScaleformMovieMethod(instructionalScaleform, "SET_DATA_SLOT");
            buttons.forEach((btn, index) => {
                mp.game.graphics.scaleformMovieMethodAddParamInt(index);
                mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(getButtonIcon(btn.control));
                mp.game.graphics.scaleformMovieMethodAddParamPlayerNameString(btn.label);
            });
            mp.game.graphics.endScaleformMovieMethod();

            mp.game.graphics.beginScaleformMovieMethod(instructionalScaleform, "DRAW_INSTRUCTIONAL_BUTTONS");
            mp.game.graphics.endScaleformMovieMethod();
        }
    }

    // Always draw if active
    if (instructionalScaleform && mp.game.graphics.hasScaleformMovieLoaded(instructionalScaleform)) {
        mp.game.graphics.drawScaleformMovieFullscreen(instructionalScaleform, 255, 255, 255, 255, 0);
    }
}

function performElevatorTeleport(target: { x: number, y: number, z: number, h: number }) {
    if (isTeleporting) return;
    isTeleporting = true;

    mp.game.cam.doScreenFadeOut(500);
    setTimeout(() => {
        mp.players.local.position = new mp.Vector3(target.x, target.y, target.z);
        mp.players.local.setHeading(target.h);

        // Wait a brief moment for world to load properly
        setTimeout(() => {
            mp.game.cam.doScreenFadeIn(500);
            isTeleporting = false;
        }, 100);
    }, 600);
}

// Main Render Loop
mp.events.add('render', () => {
    if (isTeleporting) return; // Disable interaction while teleporting

    const playerPos = mp.players.local.position;

    // Calculate distances
    // Top Floor
    const distToTop = Math.sqrt(
        Math.pow(playerPos.x - MED_ELEVATOR_TOP.x, 2) +
        Math.pow(playerPos.y - MED_ELEVATOR_TOP.y, 2) +
        Math.pow(playerPos.z - MED_ELEVATOR_TOP.z, 2)
    );

    // Bottom Floor
    const distToBottom = Math.sqrt(
        Math.pow(playerPos.x - MED_ELEVATOR_BOTTOM.x, 2) +
        Math.pow(playerPos.y - MED_ELEVATOR_BOTTOM.y, 2) +
        Math.pow(playerPos.z - MED_ELEVATOR_BOTTOM.z, 2)
    );

    let buttonsToDraw: { control: number, label: string }[] = [];
    let nearby = false;

    if (distToTop < ELEVATOR_TRIGGER_DIST) {
        nearby = true;
        buttonsToDraw = [{ control: 51, label: "Coboara cu liftul" }];

        if (mp.game.controls.isControlJustPressed(0, 51)) {
            performElevatorTeleport(MED_ELEVATOR_BOTTOM);
        }
    } else if (distToBottom < ELEVATOR_TRIGGER_DIST) {
        nearby = true;
        buttonsToDraw = [{ control: 51, label: "Urca cu liftul" }];

        if (mp.game.controls.isControlJustPressed(0, 51)) {
            performElevatorTeleport(MED_ELEVATOR_TOP);
        }
    }

    let distToPolTop = Math.sqrt(
        Math.pow(playerPos.x - POL_ELEVATOR_TOP.x, 2) +
        Math.pow(playerPos.y - POL_ELEVATOR_TOP.y, 2) +
        Math.pow(playerPos.z - POL_ELEVATOR_TOP.z, 2)
    );

    let distToPolBottom = Math.sqrt(
        Math.pow(playerPos.x - POL_ELEVATOR_BOTTOM.x, 2) +
        Math.pow(playerPos.y - POL_ELEVATOR_BOTTOM.y, 2) +
        Math.pow(playerPos.z - POL_ELEVATOR_BOTTOM.z, 2)
    );

    if (distToPolTop < ELEVATOR_TRIGGER_DIST) {
        nearby = true;
        buttonsToDraw = [{ control: 51, label: "Coboara cu liftul" }];

        if (mp.game.controls.isControlJustPressed(0, 51)) {
            performElevatorTeleport(POL_ELEVATOR_BOTTOM);
        }
    } else if (distToPolBottom < ELEVATOR_TRIGGER_DIST) {
        nearby = true;
        buttonsToDraw = [{ control: 51, label: "Urca cu liftul" }];

        if (mp.game.controls.isControlJustPressed(0, 51)) {
            performElevatorTeleport(POL_ELEVATOR_TOP);
        }
    }

    // Draw buttons if nearby (or clear them if not)
    drawInstructionalButtons(buttonsToDraw);
});