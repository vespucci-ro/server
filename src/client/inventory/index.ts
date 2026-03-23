import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { NUI } from "@/nui/browser";
import { Notifications } from "@/nui/notifications";
import { PlayerData } from "@/players/data";
import './chest';
import './crafting';


export function hasItemLocally(itemName: string, quantity: number = 1): boolean {
    if (!currentInventory || !currentInventory.items) return false;
    const items = currentInventory.items.filter((i: any) => i && i.name === itemName);
    const sum = items.reduce((acc: number, item: any) => acc + item.quantity, 0);
    return sum >= quantity;
}

let inventoryOpen = false;
let currentInventory: any = null;
let currentSecondaryInventory: any = null; // Track secondary inventory details
let activeTrunkVehicle: VehicleMp | null = null;

mp.events.add('Inventory:Toggle', (targetVehicle?: VehicleMp) => {
    if (inventoryOpen) {
        closeInventory();
    } else {
        openInventory(targetVehicle);
    }
});

mp.events.add('Inventory:Close', () => {
    closeInventory();
});

async function openInventory(forcedVehicle?: VehicleMp) {
    if (inventoryOpen) return; // Prevent double-opening

    try {
        // Set state immediately to prevent double keypresses
        inventoryOpen = true;
        NUI.SetFocus(true, true);

        console.log('[CLIENT INVENTORY] Opening inventory...');

        let containerType = undefined;
        let containerId = undefined;
        const player = mp.players.local;

        let targetVehicle: VehicleMp | null = forcedVehicle || null;
        if (player.vehicle) {
            containerType = 'vehicle';
            targetVehicle = player.vehicle as VehicleMp;
            containerId = targetVehicle.getNumberPlateText();
        } else if (forcedVehicle && mp.vehicles.exists(forcedVehicle)) {
            containerType = 'vehicle';
            containerId = forcedVehicle.getNumberPlateText();
            activeTrunkVehicle = forcedVehicle;
        }

        const inventoryData = await mp.events.callRemoteProc('Inventory:GetInventory', containerType, containerId);
        console.log('[CLIENT INVENTORY] Received data from server. Type of data:', typeof inventoryData);

        const parsedData = typeof inventoryData === 'string' ? JSON.parse(inventoryData) : inventoryData;
        console.log('[CLIENT INVENTORY] Parsed data successfully. Player items:', parsedData?.player?.items?.length || parsedData?.items?.length);

        // Update local cache
        if (parsedData.player) {
            currentInventory = parsedData.player;
            currentSecondaryInventory = parsedData.secondary;
        } else {
            currentInventory = parsedData;
            currentSecondaryInventory = null;
        }

        NUI.call('showInventory', JSON.stringify(parsedData));
        console.log('[CLIENT INVENTORY] NUI showInventory called');
    } catch (error: any) {
        console.error('[CLIENT INVENTORY] Failed to open inventory:', error);
        mp.console.logInfo(`[CLIENT INVENTORY] Failed to open inventory: ${error}`)
        if (error.stack) console.error(error.stack);
        inventoryOpen = false;
        NUI.SetFocus(false, false);
    }
}

function closeInventory() {
    inventoryOpen = false;
    NUI.SetFocus(false, false);

    NUI.call('raisen');

    // Auto-close trunk logic
    if (activeTrunkVehicle && mp.vehicles.exists(activeTrunkVehicle)) {
        const angle = activeTrunkVehicle.getDoorAngleRatio(5);
        if (angle > 0.1) {
            activeTrunkVehicle.setDoorShut(5, false);
        }
    }

    mp.events.callRemote('server:stopSyncedAnimation', mp.players.local.remoteId);

    // Clear references
    // currentInventory = null; // Don't clear player inventory cache, needed for fast slots!
    currentSecondaryInventory = null;
    activeTrunkVehicle = null;
}

mp.events.add('Inventory:Update', (data: string) => {
    // mp.console.logInfo(`[CLIENT] Received Inventory:Update: ${data}`);
    try {
        const parsedData = JSON.parse(data);

        // Handle new data structure { player: ..., secondary: ... }
        if (parsedData.player) {
            currentInventory = parsedData.player;
            if (parsedData.secondary) {
                currentSecondaryInventory = parsedData.secondary; // Update secondary if provided
            } else if (parsedData.secondary === null && !inventoryOpen) {
                // Only clear if inventory is closed or explicitly instructed to clear
                currentSecondaryInventory = null;
            }
        } else {
            currentInventory = parsedData;
            if (!inventoryOpen) {
                currentSecondaryInventory = null;
            }
        }

        if (parsedData.secondary) {
            mp.console.logInfo(`[CLIENT] Received secondary inventory: ${parsedData.secondary.type} (${parsedData.secondary.id})`);
        } else {
            mp.console.logInfo(`[CLIENT] No secondary inventory in update.`);
        }

        NUI.call('updateInventory', data);
    } catch (e) {
        mp.console.logError(`[CLIENT] Error parsing inventory update: ${e}`);
    }
});

mp.events.add('Inventory:ForceOpen', (data: string) => {
    try {
        const parsedData = JSON.parse(data);

        if (parsedData.player) {
            currentInventory = parsedData.player;
            currentSecondaryInventory = parsedData.secondary; // Update secondary
        } else {
            currentInventory = parsedData;
            currentSecondaryInventory = null;
        }

        NUI.call('showInventory', data);

        inventoryOpen = true;
        NUI.SetFocus(true, true)
    } catch (e) {
        mp.console.logError(`[CLIENT] Error forcing inventory open: ${e}`);
    }
});

mp.events.add('Inventory:UseItem', (itemId: string) => {
    // Show popup if inventory is closed and we're using from fast slot
    if (!inventoryOpen && currentInventory && currentInventory.items) {
        const item = currentInventory.items.find((i: any) => i && i.id === itemId);
        if (item) {
            NUI.call('inventory:showItemUsedPopup', item.name, item.image);
        }
    }

    mp.events.callRemote('Inventory:UseItem', itemId);
});

mp.events.add('Inventory:DropItem', (itemId: string, quantity: number) => {
    mp.events.callRemote('Inventory:DropItem', itemId, quantity);
});

mp.events.add('Inventory:GiveItem', (itemId: string, quantity: number, targetId: number) => {
    mp.events.callRemote('Inventory:GiveItem', itemId, quantity, targetId);
});

mp.events.add('Inventory:SplitItem', (itemId: string, amount: number) => {
    mp.events.callRemote('Inventory:SplitItem', itemId, amount);
});

mp.events.add('Inventory:MoveItem', (fromSlot: number, toSlot: number) => {
    mp.events.callRemote('Inventory:MoveItem', fromSlot, toSlot);
});

mp.events.add('Inventory:TransferItem', (fromType: string, fromId: string, fromSlot: number, toType: string, toId: string, toSlot: number, quantity: number) => {
    mp.events.callRemote('Inventory:TransferItem', fromType, fromId, fromSlot, toType, toId, toSlot, quantity);
});

mp.events.add('Inventory:UpdateFastSlot', (slotNumber: number, itemId: string | null) => {
    mp.events.callRemote('Inventory:UpdateFastSlot', slotNumber, itemId);
});



mp.events.add('nui:inventory:action', (action: string, ...args: any[]) => {
    mp.console.logInfo(`[CLIENT] NUI Action: ${action} - Args: ${JSON.stringify(args)}`);

    switch (action) {
        case 'moveItem': {
            const [fromId, fromSlot, toId, toSlot, amount] = args;

            // Helper to determine container type based on identifier
            const getContainerInfo = (id: any) => {
                const normalizeId = (value: any) => {
                    if (value === null || value === undefined) return '';
                    return String(value).trim();
                };

                const normalizedId = normalizeId(id);
                const playerInvId = normalizeId(currentInventory?.id || currentInventory?.identifier);
                const secondaryInvId = normalizeId(currentSecondaryInventory?.id || currentSecondaryInventory?.identifier);

                console.log(`[CLIENT] getContainerInfo: id=${normalizedId}, playerInvId=${playerInvId}, secondaryInvId=${secondaryInvId}`);

                // Check if it matches player inventory
                if (playerInvId && normalizedId === playerInvId) {
                    return { type: 'player', id: playerInvId };
                }

                // Check if it matches secondary inventory
                if (secondaryInvId && normalizedId === secondaryInvId) {
                    return {
                        type: currentSecondaryInventory.type,
                        id: secondaryInvId
                    };
                }

                // Fallback: try to infer from ID format
                if (normalizedId.startsWith('FAC_INF_')) return { type: 'chest_temporary', id: normalizedId };
                if (normalizedId.startsWith('FAC_') || normalizedId.startsWith('SEARCH_')) {
                    if (currentSecondaryInventory?.type) {
                        return { type: currentSecondaryInventory.type, id: normalizedId };
                    }
                }

                // Default to player if we can't determine (safest bet for regular moves)
                console.log(`[CLIENT] getContainerInfo: DEFAULTING to player for ID ${normalizedId}`);
                return { type: 'player', id: playerInvId || 'player' };
            };

            const fromContainer = getContainerInfo(fromId);
            const toContainer = getContainerInfo(toId);
            const qty = amount || 1;

            mp.console.logInfo(`[CLIENT] MoveItem Request: ${fromContainer.type}(${fromId})[${fromSlot}] -> ${toContainer.type}(${toId})[${toSlot}] x${qty}`);

            // Both are player inventory - use simple MoveItem
            if (fromContainer.type === 'player' && toContainer.type === 'player' && fromContainer.id === toContainer.id) {
                mp.events.callRemote('Inventory:MoveItem', fromSlot, toSlot);
            } else {
                // Cross-container transfer - use TransferItem
                mp.events.callRemote('Inventory:TransferItem',
                    fromContainer.type, fromContainer.id, fromSlot,
                    toContainer.type, toContainer.id, toSlot,
                    qty
                );
            }
            break;
        }
        case 'rearrange': {
            const [type, id, payload] = args;
            mp.events.callRemote('Inventory:Rearrange', type, id, JSON.stringify(payload));
            break;
        }
        case 'useItem': {
            const [, itemId] = args;
            mp.events.callRemote('Inventory:UseItem', itemId);
            break;
        }
        case 'unloadAmmo': {
            const [, itemId] = args;
            mp.console.logInfo(`[CLIENT] unloadAmmo - Item ID: ${itemId}`);
            mp.events.callRemote('Inventory:UnloadAmmo', itemId);
            break;
        }
        case 'dropItem': {
            const [itemId, quantity] = args;
            mp.console.logInfo(`[CLIENT] dropItem - Item ID: ${itemId}, Quantity: ${quantity}`);
            mp.events.callRemote('Inventory:DropItem', itemId, quantity);
            break;
        }
        case 'splitItem': {
            const [itemId, amount] = args;
            mp.console.logInfo(`[CLIENT] splitItem - Item ID: ${itemId}, Amount: ${amount}`);
            mp.events.callRemote('Inventory:SplitItem', itemId, amount);
            break;
        }
        case 'offerItem': {
            const [itemId, amount] = args;
            mp.console.logInfo(`[CLIENT] offerItem - Item ID: ${itemId}, Amount: ${amount}`);
            mp.events.callRemote('Inventory:GiveItem', itemId, amount);
            break;
        }
        case 'craftItem': {
            const [recipeId, amount] = args;
            mp.events.callRemote('Inventory:CraftItem', recipeId, amount);
            break;
        }
        case 'updateFastSlot': {
            const [slotNumber, itemId] = args;
            mp.events.callRemote('Inventory:UpdateFastSlot', slotNumber, itemId ?? null);
            break;
        }
    }
});

Keybinds.register('Deschide Inventar', true, () => {
    if (PlayerData && PlayerData.cuffed) return Notifications.show('error', 'Eroare', 'Nu poți deschide inventarul fiind încătușat!', 5000);
    mp.events.call('Inventory:Toggle');
}, Key.I, true);

const numKeys = [Key.NUM_1, Key.NUM_2, Key.NUM_3, Key.NUM_4];
for (let i = 1; i <= 4; i++) {
    Keybinds.register(`fast_slot_${i}`, true, () => {
        if (PlayerData && PlayerData.cuffed) return Notifications.show('error', 'Eroare', 'Nu poți deschide inventarul fiind încătușat!', 5000);
        if (currentInventory && currentInventory.fastSlots && currentInventory.fastSlots[i]) {
            mp.events.call('Inventory:UseItem', currentInventory.fastSlots[i]);
        }
    }, numKeys[i - 1]);
}
