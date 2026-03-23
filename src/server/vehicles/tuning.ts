import { OwnedVehicle } from "../database/models/OwnedVehicles";

import { Core } from "../core";
import { ModifiedVehicle } from "../database/models/ModifiedVehicle";
import { Chat } from "@/chat";
import { InventoryManager } from "../inventory/manager";

// Configuration
const RESYNC_RANGE = 150;

// Helper to get normalized plate
const getNormalizedPlate = (plate: string) => plate.replace(/\s/g, "") || "";

// Load tuning and set variable
export async function loadVehicleTuning(vehicle: VehicleMp) {
    if (!vehicle.numberPlate) return;

    // Skip loading tuning for admin vehicles - MODIFIED: We allow loading (empty) but prevent saving elsewhere
    const normalizedPlate = getNormalizedPlate(vehicle.numberPlate);
    // if (normalizedPlate === 'ADMIN') {
    //     vehicle.setVariable('tuning', {});
    //     return;
    // }

    // If it's a temporary vehicle or not owned, we might not have tuning.
    // However, if we want to support temporary tuning, we can just init empty.

    try {
        let tuningData: any = {};

        // Try ModifiedVehicle first
        const modData = await ModifiedVehicle.findOne({ where: { plate: normalizedPlate } });
        if (modData && modData.tuning) {
            tuningData = modData.tuning;
        } else {
            // Fallback to OwnedVehicle
            const vehicleData = await OwnedVehicle.findOne({
                where: { plate: normalizedPlate },
                attributes: ['tuning']
            });
            tuningData = vehicleData ? (vehicleData.getDataValue('tuning') || {}) : {};
        }

        // Ensure critical arrays exist if empty
        if (!tuningData.mods) tuningData.mods = [];
        if (!tuningData.paint) tuningData.paint = {};

        // Load suspension height and set it as vehicle variable
        if (typeof tuningData.suspensionHeight === 'number') {
            vehicle.setVariable('suspensionHeight', tuningData.suspensionHeight);
        }

        // Native sync for existing valid paint
        if (typeof tuningData.paint.primary === 'number' && typeof tuningData.paint.secondary === 'number') {
            vehicle.setColor(tuningData.paint.primary, tuningData.paint.secondary);
        }

        vehicle.setVariable('tuning', tuningData);
        // @ts-ignore
        vehicle.__tuningClean = JSON.parse(JSON.stringify(tuningData));
    } catch (error) {
        console.error(`[TUNING] Failed to load tuning for ${getNormalizedPlate(vehicle.numberPlate)}:`, error);
        vehicle.setVariable('tuning', {});
    }
}

// Ensure tuning is loaded on creation
mp.events.add('entityCreated', (entity) => {
    if (entity.type === 'vehicle') {
        loadVehicleTuning(entity as VehicleMp);
    }
});

// Also handling existing vehicles on script restart (dev)
mp.vehicles.forEach((veh: VehicleMp) => {
    loadVehicleTuning(veh);
});

mp.events.addProc("tuning:checkTicket", async (player: PlayerMp, itemName: string) => {
    return InventoryManager.hasItem(player, itemName, 1);
});

// Process Purchase
mp.events.addProc("tuning:processPurchase", async (player: PlayerMp, cartJson: string, paymentMethod: "card" | "cash", usedTicketsJson: string, total: number) => {
    if (!player.vehicle) return { success: false, message: "No vehicle found" };

    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return { success: false, message: "Player data not found" };

    try {
        const cart = JSON.parse(cartJson);
        const usedTickets = JSON.parse(usedTicketsJson);
        if (!Array.isArray(cart) || cart.length === 0) {
            return { success: false, message: "Cosul este gol" };
        }

        // Never trust the raw client total; normalize and derive from cart for runtime consistency.
        const clientTotal = Number(total);
        const cartTotal = cart.reduce((sum: number, item: any) => sum + Number(item?.price || 0), 0);
        const finalTotal = Number.isFinite(clientTotal) && clientTotal > 0
            ? Math.max(clientTotal, cartTotal)
            : cartTotal;

        // Ticket Validation & Removal
        const ticketMap: Record<string, string> = {
            "Ticket Chameleon": "chameleon_ticket",
            "Ticket Camber": "camber_ticket",
            "Ticket Track Width": "track_width_ticket",
            "Ticket Xenon": "xenon_ticket",
            "Ticket Neon": "neon_ticket",
            "Ticket Engine": "engine_ticket",
            "Ticket Wheels": "wheels_ticket",
        };

        // Double check all tickets in cart are actually present in inventory
        for (const item of cart) {
            let requiredTicket = "";
            if (item.modId === 'chameleon') requiredTicket = "chameleon_ticket";
            if (item.modId === 'camber') requiredTicket = "camber_ticket";
            // Removed Track Width ticket requirement
            if (item.modId === 'neonLayout') requiredTicket = "neon_ticket";
            if (item.modId === 'headlightColor' || item.name === 'Culori Xenon') requiredTicket = "xenon_ticket";
            if (item.modId === 11 && item.modVal === 3) requiredTicket = "engine_ticket";
            if (item.modId === 23 && item.modVal > 51) requiredTicket = "wheels_ticket";

            if (requiredTicket && !InventoryManager.hasItem(player, requiredTicket, 1)) {
                // Check if it was already installed (not in cart but somehow triggered check?)
                // Usually the client handles this by showing "Owned" or not adding to cart if it's already there.
                // But if it's in cart, it's a new purchase.
                return { success: false, message: `Ai nevoie de un tichet pentru: ${item.name}` };
            }
        }

        // Money Check & Deduction
        if (finalTotal > 0) {
            if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

            if (paymentMethod === 'cash') {
                if ((playerData.money.cash || 0) < finalTotal) return { success: false, message: "Nu ai suficienti bani cash." };
                playerData.money.cash = Number(playerData.money.cash || 0) - finalTotal;
            } else {
                if ((playerData.money.bank || 0) < finalTotal) return { success: false, message: "Nu ai suficienti bani in banca." };
                playerData.money.bank = Number(playerData.money.bank || 0) - finalTotal;
            }

            await Core.SavePlayer(player, playerData);
            await Core.SavePlayerToDatabase(player);
            player.call('client:banking:update', [playerData.money.bank, playerData.money.cash]);
        }

        // Remove Tickets
        for (const item of cart) {
            let ticketToRemove = "";
            if (item.modId === 'chameleon') ticketToRemove = "chameleon_ticket";
            if (item.modId === 'camber') ticketToRemove = "camber_ticket";
            // Removed Track Width ticket requirement
            if (item.modId === 'neonLayout') ticketToRemove = "neon_ticket";
            if (item.modId === 'headlightColor' || item.name === 'Culori Xenon') ticketToRemove = "xenon_ticket";
            if (item.modId === 11 && item.modVal === 3) ticketToRemove = "engine_ticket";
            if (item.modId === 23 && item.modVal > 51) ticketToRemove = "wheels_ticket";

            if (ticketToRemove) {
                await InventoryManager.removeItem(player, ticketToRemove, 1);
            }
        }

        // Apply Tuning
        const vehicle = player.vehicle;
        const currentTuning = vehicle.getVariable('tuning') || {};

        // Capture current suspension height from vehicle variable before merge
        const currentSuspensionHeight = vehicle.getVariable('suspensionHeight');
        if (typeof currentSuspensionHeight === 'number') {
            currentTuning.suspensionHeight = currentSuspensionHeight;
        }

        // Merge logic
        const newTuning = mergeTuning(currentTuning, cart);

        // Preserve suspension height if it exists
        if (typeof currentTuning.suspensionHeight === 'number' && newTuning.suspensionHeight === undefined) {
            newTuning.suspensionHeight = currentTuning.suspensionHeight;
        }

        // Save to DB (ModifiedVehicle)
        const normalizedPlate = getNormalizedPlate(vehicle.numberPlate);

        // Check if exists in ModifiedVehicle, if so update, else create
        // Only save if NOT Admin
        if (normalizedPlate !== 'ADMIN') {
            const existingMod = await ModifiedVehicle.findOne({ where: { plate: normalizedPlate } });
            if (existingMod) {
                existingMod.tuning = newTuning;
                await existingMod.save();
            } else {
                await ModifiedVehicle.create({ plate: normalizedPlate, tuning: newTuning });
            }
        }

        // Update Variable (syncs to everyone)
        vehicle.setVariable('tuning', newTuning);
        // @ts-ignore
        vehicle.__tuningClean = JSON.parse(JSON.stringify(newTuning));

        return { success: true, message: "Purchase successful", tuning: newTuning };

    } catch (e) {
        console.error("[TUNING] Purchase error:", e);
        return { success: false, message: "Server error" };
    }
});

function mergeTuning(current: any, cartItems: any[]): any {
    const next = JSON.parse(JSON.stringify(current)); // Deep clone

    // Ensure base objects exist
    if (!next.mods) next.mods = [];
    if (!next.paint) next.paint = {};
    if (!next.neon) next.neon = {};

    for (const item of cartItems) {
        if (item.modId === 'pearlescentColor') {
            next.paint.pearlescentColor = item.modVal;
            continue;
        }

        // Handle standard Mods (Body, Performance, Wheels, etc)
        // This includes wheel mods (23, 24) which are numeric modIds
        if (typeof item.modId === 'number' && item.modId >= 0 && item.modId < 50) {
            const idx = next.mods.findIndex((m: any) => m.modIndex === item.modId);
            if (idx >= 0) next.mods[idx] = { modIndex: item.modId, modValue: item.modVal };
            else next.mods.push({ modIndex: item.modId, modValue: item.modVal });
            continue;
        }

        // Handle Paint
        if (item.category === 'Vopsea') {
            if (item.modId === 'paintType') {
                next.paint.paintType = item.modVal;
                if (item.modVal !== 7) {
                    delete next.paint.chameleonIndex;
                }
            } else if (item.modId === 66) { // Primary
                if (String(item.modVal).startsWith('#')) {
                    next.paint.primaryRGB = hexToRgb(item.modVal);
                    delete next.paint.primary;
                } else {
                    next.paint.primary = item.modVal;
                    delete next.paint.primaryRGB;
                    delete next.paint.chameleonIndex;
                    // Reset paintType from chameleon (7) to normal when applying regular color
                    if (next.paint.paintType === 7) {
                        next.paint.paintType = 1; // Default to Metallic
                    }
                }
            } else if (item.modId === 67) { // Secondary
                if (String(item.modVal).startsWith('#')) {
                    next.paint.secondaryRGB = hexToRgb(item.modVal);
                    delete next.paint.secondary;
                } else {
                    next.paint.secondary = item.modVal;
                    delete next.paint.secondaryRGB;
                    delete next.paint.chameleonIndex;
                    // Reset paintType from chameleon (7) to normal when applying regular color
                    if (next.paint.paintType === 7) {
                        next.paint.paintType = 1; // Default to Metallic
                    }
                }
            } else if (item.modId === 'color') {
                // Combined primary/secondary update
                if (item.modVal && typeof item.modVal === 'object') {
                    if (typeof item.modVal.primary === 'number') {
                        next.paint.primary = item.modVal.primary;
                        delete next.paint.primaryRGB;
                    }
                    if (typeof item.modVal.secondary === 'number') {
                        next.paint.secondary = item.modVal.secondary;
                        delete next.paint.secondaryRGB;
                    }
                    delete next.paint.chameleonIndex;
                    // Reset paintType from chameleon (7) to normal when applying regular color
                    if (next.paint.paintType === 7) {
                        next.paint.paintType = 1; // Default to Metallic
                    }
                }
            } else if (item.modId === 'chameleon') {
                next.paint.chameleonIndex = item.modVal;
                next.paint.paintType = 7;
                delete next.paint.primaryRGB;
                delete next.paint.secondaryRGB;
            } else if (item.modId === 55) { // Window Tint
                next.windowTint = item.modVal;
            }
        }

        // Handle Lights
        if (item.category === 'Lumini') {
            if (item.modId === 22) { // Xenon
                const idx = next.mods.findIndex((m: any) => m.modIndex === 22);
                if (idx >= 0) next.mods[idx] = { modIndex: 22, modValue: item.modVal };
                else next.mods.push({ modIndex: 22, modValue: item.modVal });
            } else if (item.modId === 'headlightColor' || item.name === 'Culori Xenon' || item.name === 'Xenon Colors') {
                next.headlightColor = item.modVal;

                const xenonIdx = next.mods.findIndex((m: any) => m.modIndex === 22);
                if (xenonIdx < 0) {
                    next.mods.push({ modIndex: 22, modValue: 0 });
                }
            } else if (item.name === 'Culori Neon') {
                if (String(item.modVal).startsWith('#')) next.neon.colorRgb = hexToRgb(item.modVal);
            } else if (item.modId === 'neonColor') {
                if (String(item.modVal).startsWith('#')) next.neon.colorRgb = hexToRgb(item.modVal);
            } else if (item.modId === 'neonLayout') {
                if (!next.neon.enabled) next.neon.enabled = [false, false, false, false];
                // modVal is the index (0-3)
                if (typeof item.modVal === 'number' && item.modVal >= 0 && item.modVal <= 3) {
                    next.neon.enabled[item.modVal] = true;
                }
            }
        }

        // Handle Wheel Type (special case, not a standard mod)
        if (item.category === 'Roti' && (item.name === 'Tipuri Roti' || item.modId === 'wheelType')) {
            next.wheelType = item.modVal;
        }

        // Handle Wheel Color
        if (item.category === 'Roti' && (item.name === 'Culori Roata' || item.modId === 'wheelColor')) {
            next.wheelColor = item.modVal;
        }

        // Handle Plates
        if (item.category === 'Placi') {
            next.plateStyle = item.modVal;
        }

        // Handle Stance
        if (item.category === 'Stance') {
            if (item.modId === 'camber') {
                next.camber = item.modVal;
            } else if (item.modId === 'trackWidth') {
                next.trackWidth = item.modVal;
            } else if (item.modId === 'wheelRadius') {
                next.wheelRadius = item.modVal;
            } else if (item.modId === 'wheelWidth') {
                next.wheelWidth = item.modVal;
            }
        }
    }

    return next;
}

function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16)
    ] : null;
}

// Live Mod Sync (Preview)
mp.events.add("tuning:syncPart", (player: PlayerMp, vehicleRemoteId: number, syncDataJson: string) => {
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle) return;

    try {
        const data = JSON.parse(syncDataJson);
        const currentTuning = vehicle.getVariable('tuning') || {};
        
        let ticketRequired = "";
        if (data.type === 'camber') ticketRequired = "camber_ticket";
        if (data.type === 'chameleon') ticketRequired = "chameleon_ticket";
        if (data.type === 'mod') {
            if (data.modIndex === 11 && data.modValue === 3) ticketRequired = "engine_ticket";
            if (data.modIndex === 23 && data.modValue > 51) ticketRequired = "wheels_ticket";
        }

        if (ticketRequired) {
            let alreadyOwned = false;
            if (data.type === 'camber') alreadyOwned = !!currentTuning.camber;
            if (data.type === 'chameleon') alreadyOwned = currentTuning.paint?.paintType === 7;
            if (data.type === 'mod') {
                alreadyOwned = currentTuning.mods?.some((m: any) => m.modIndex === data.modIndex && m.modValue === data.modValue);
            }

            if (!alreadyOwned && !InventoryManager.hasItem(player, ticketRequired, 1)) {
                // Return early so others don't see the preview either
                return;
            }
        }

        // Broadcast to OTHER players in range
        mp.players.forEachInRange(vehicle.position, RESYNC_RANGE, (p: PlayerMp) => {
            if (p !== player) {
                p.call("client:applySyncedPart", [vehicleRemoteId, syncDataJson]);
            }
        });

    } catch (e) {
        console.error("Error in tuning:syncPart", e);
    }
});

// Restore/Cancel Preview
mp.events.add("tuning:resetPreview", (player: PlayerMp) => {
    if (player.vehicle) {
        // Restore from clean state if available
        // @ts-ignore
        if (player.vehicle.__tuningClean) {
            // @ts-ignore
            const clean = player.vehicle.__tuningClean;
            player.vehicle.setVariable('tuning', clean);
            player.call('client:applyFullSync', [player.vehicle.id, JSON.stringify(clean)]);
            mp.players.callInRange(player.vehicle.position, RESYNC_RANGE, "client:applyFullSync", [player.vehicle.id, JSON.stringify(clean)]);
        } else {
            const tuning = player.vehicle.getVariable('tuning');
            player.call('client:applyFullSync', [player.vehicle.id, JSON.stringify(tuning)]);
            mp.players.callInRange(player.vehicle.position, RESYNC_RANGE, "client:applyFullSync", [player.vehicle.id, JSON.stringify(tuning)]);
        }
    }
});

Chat.RegisterCommand('ss', (player: PlayerMp, args: string[]) => {
    if (!player.vehicle) return;
    const height = parseFloat(args[0]);
    if (isNaN(height)) return;

    // Bounds check
    let h = Math.max(-0.25, Math.min(0.25, height));

    // Update variable for immediate sync
    player.vehicle.setVariable('suspensionHeight', h);

    // Update tuning state for persistence
    const currentTuning = player.vehicle.getVariable('tuning') || {};
    currentTuning.suspensionHeight = h;
    player.vehicle.setVariable('tuning', currentTuning);

    // Call client to apply
    player.call('suspension:set', [player.vehicle.id, h]);
}, 5)

// Save tuning to database (including suspension height)
async function saveTuningToDatabase(vehicle: VehicleMp) {
    if (!vehicle || !vehicle.numberPlate) return;

    const normalizedPlate = getNormalizedPlate(vehicle.numberPlate);
    if (normalizedPlate === 'ADMIN') return; // Don't save admin vehicles

    try {
        const tuningData = vehicle.getVariable('tuning');
        if (!tuningData) return;

        // Ensure suspension height is captured from variable
        const suspensionHeight = vehicle.getVariable('suspensionHeight');
        if (typeof suspensionHeight === 'number') {
            tuningData.suspensionHeight = suspensionHeight;
        }

        const existingMod = await ModifiedVehicle.findOne({ where: { plate: normalizedPlate } });
        if (existingMod) {
            existingMod.tuning = tuningData;
            await existingMod.save();
        } else {
            await ModifiedVehicle.create({ plate: normalizedPlate, tuning: tuningData });
        }
    } catch (error) {
        console.error(`[TUNING] Failed to save tuning for ${normalizedPlate}:`, error);
    }
}

// Auto-save tuning when player leaves vehicle
mp.events.add('playerExitVehicle', async (player: PlayerMp, vehicle: VehicleMp) => {
    await saveTuningToDatabase(vehicle);
});