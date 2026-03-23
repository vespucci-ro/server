import { InventoryManager } from "./manager";
import { Core } from "@/core";
import { isMemberOfFaction } from "@/factions";

const POLITIA_ROMANA_ALIASES = ['POLITIA ROMANA', 'Politia Romana', 'Politia Română'];
const InventoryOpenCache = new Map<number, { key: string, value: string, expiresAt: number }>();

const isPlayerInPolitiaRomana = async (player: PlayerMp): Promise<boolean> => {
    const playerData = await Core.GetPlayerData(player);
    const playerId = Number(playerData?.id ?? player.getVariable('dbid') ?? 0);

    if (!Number.isInteger(playerId) || playerId <= 0) {
        return false;
    }

    for (const factionName of POLITIA_ROMANA_ALIASES) {
        const result = await isMemberOfFaction(factionName, playerId);
        if (result?.isMember) {
            return true;
        }
    }

    return false;
};

mp.events.addProc('Inventory:GetInventory', async (player: PlayerMp, containerType?: string, containerId?: string) => {
    try {
        const cacheKey = `${String(containerType || '')}:${String(containerId || '')}`;
        const now = Date.now();
        const cached = InventoryOpenCache.get(player.id);
        if (cached && cached.key === cacheKey && cached.expiresAt > now) {
            return cached.value;
        }

        console.log(`[SERVER INVENTORY] GetInventory called for ${player.name} (type: ${containerType}, id: ${containerId})`);

        const inventory = await InventoryManager.loadPlayerInventory(player);
        if (!inventory) {
            console.error(`[SERVER INVENTORY] loadPlayerInventory returned null for ${player.name}`);
            return JSON.stringify({ error: 'LOAD_FAILED' });
        }

        const enrichedInventory = await InventoryManager.enrichInventoryForClient(inventory);
        console.log(`[SERVER INVENTORY] Enriched inventory for ${player.name}. Items: ${enrichedInventory.items.length}`);

        let secondaryInventory = null;

        if (containerType === 'vehicle' && containerId) {
            const cleanPlate = containerId.replace(/\s/g, '');
            // Find vehicle by plate
            const vehicle = mp.vehicles.toArray().find(v => v.numberPlate.replace(/\s/g, '') === cleanPlate);

            if (vehicle) {
                const dist = player.dist(vehicle.position);
                if (dist < 10.0) {
                    const vehInv = await InventoryManager.loadVehicleInventory(cleanPlate);

                    console.log(`[SERVER] Checking vehicle context. Player vehicle: ${player.vehicle ? player.vehicle.id : 'none'}, Target vehicle: ${vehicle.id}`);

                    if (player.vehicle && player.vehicle.id === vehicle.id) {
                        // Glovebox
                        secondaryInventory = {
                            type: 'vehicle_glovebox',
                            id: cleanPlate,
                            items: vehInv.gloveboxItems,
                            maxWeight: vehInv.maxGloveboxWeight,
                            currentWeight: vehInv.gloveboxWeight,
                            slots: 10, // Example slot count
                            allowRearrange: true
                        };
                    } else {
                        // Trunk
                        secondaryInventory = {
                            type: 'vehicle_trunk',
                            id: cleanPlate,
                            items: vehInv.trunkItems,
                            maxWeight: vehInv.maxTrunkWeight,
                            currentWeight: vehInv.trunkWeight,
                            slots: vehInv.trunkItems.length,
                            allowRearrange: true
                        };
                    }

                    // Enrich secondary items
                    if (secondaryInventory) {
                        const enrichedSecondary = await InventoryManager.enrichInventoryForClient({ items: secondaryInventory.items });
                        secondaryInventory.items = enrichedSecondary.items;
                    }
                }
            }
        }

        const payload = JSON.stringify({
            player: enrichedInventory,
            secondary: secondaryInventory
        });

        // Tiny TTL absorbs open/close spam without keeping stale state for long.
        InventoryOpenCache.set(player.id, {
            key: cacheKey,
            value: payload,
            expiresAt: now + 350
        });

        return payload;
    } catch (e: any) {
        console.error(`[SERVER INVENTORY] Error in GetInventory:`, e);
        return JSON.stringify({ error: e.message || String(e) });
    }
});

mp.events.addProc('inventory:isPoliceOfficer', async (player: PlayerMp) => {
    try {
        const isPolice = await isPlayerInPolitiaRomana(player);
        return JSON.stringify({ isPolice });
    } catch (e) {
        console.error('[SERVER INVENTORY] inventory:isPoliceOfficer failed:', e);
        return JSON.stringify({ isPolice: false });
    }
});

mp.events.add('Inventory:UseItem', async (player: PlayerMp, itemId: string) => {
    const item = await InventoryManager.getItem(player, itemId);
    if (!item) return;

    // Call registered use callback
    const used = await InventoryManager.useItem(player, item);

    if (used) {
        mp.events.call('Inventory:OnUseItem', player, item);
    }
});

mp.events.add('Inventory:UnloadAmmo', async (player: PlayerMp, itemId: string) => {
    console.log(`[SERVER] Inventory:UnloadAmmo called for player: ${player.name}, itemId: ${itemId}`);
    const item = await InventoryManager.getItem(player, itemId);
    if (!item || !item.name.startsWith('weapon_')) {
        console.log(`[SERVER] Inventory:UnloadAmmo - Item not found or not a weapon: ${item ? item.name : 'null'}`);
        return;
    }

    const weaponHash = mp.joaat(item.name);
    let currentAmmo = 0;

    if (item.metadata?.equipped) {
        currentAmmo = player.getWeaponAmmo(weaponHash);
        console.log(`[SERVER] Inventory:UnloadAmmo - Weapon equipped. Using player.getWeaponAmmo: ${currentAmmo}`);
    } else {
        currentAmmo = item.metadata?.ammo ?? 0;
        console.log(`[SERVER] Inventory:UnloadAmmo - Weapon not equipped. Using metadata.ammo: ${currentAmmo}`);
    }

    if (currentAmmo <= 0) {
        console.log(`[SERVER] Inventory:UnloadAmmo - No ammo found to unload.`);
        player.outputChatBox('!{red}Această armă nu are gloanțe.');
        return;
    }

    const ammoType = InventoryManager.getAmmoTypeForWeapon(item.name);
    console.log(`[SERVER] Inventory:UnloadAmmo - Resolved ammoType: ${ammoType}`);
    if (!ammoType) {
        player.outputChatBox('!{red}Nu se poate scoate muniția pentru această armă.');
        return;
    }

    console.log(`[SERVER] Inventory:UnloadAmmo - Attempting to add ${currentAmmo} of ${ammoType} to player inventory.`);
    const success = await InventoryManager.addItem(player, ammoType, currentAmmo, {});

    if (success) {
        console.log(`[SERVER] Inventory:UnloadAmmo - AddItem successful. Resetting weapon ammo state.`);
        if (item.metadata?.equipped) {
            player.setWeaponAmmo(weaponHash, 0);
        }

        if (!item.metadata) item.metadata = {};
        item.metadata.ammo = 0;

        await InventoryManager.updateItemMetadata(player, itemId, item.metadata);

        player.outputChatBox(`!{green}Ai scos ${currentAmmo}x ${ammoType} din armă.`);

        const inventory = await InventoryManager.loadPlayerInventory(player);
        const enrichedInventory = await InventoryManager.enrichInventoryForClient(inventory);
        player.call('Inventory:Update', [JSON.stringify({ player: enrichedInventory })]);
        console.log(`[SERVER] Inventory:UnloadAmmo - Inventory update broadcast sent.`);
    } else {
        console.log(`[SERVER] Inventory:UnloadAmmo - AddItem failed (inventory full?).`);
        player.outputChatBox('!{red}Nu ai suficient loc în inventar pentru a stoca gloanțele.');
    }
});

mp.events.add('Inventory:ShareKey', async (player: PlayerMp, itemId: string, keyIndex: number) => {
    const item = await InventoryManager.getItem(player, itemId);
    if (!item || item.name !== 'keyring') {
        player.outputChatBox('Invalid item');
        return;
    }

    if (!item.metadata || !item.metadata.keys || !item.metadata.keys[keyIndex]) {
        player.outputChatBox('Key not found');
        return;
    }

    // Find closest player
    let closestPlayer: PlayerMp | null = null;
    let minDist = 3.0;
    mp.players.forEachInRange(player.position, 3.0, (p) => {
        if (p !== player) {
            const dist = p.dist(player.position);
            if (dist < minDist) {
                minDist = dist;
                closestPlayer = p;
            }
        }
    });

    if (!closestPlayer) {
        player.outputChatBox('No player nearby to give key to');
        return;
    }

    // Type assertion after null check
    const targetPlayer: PlayerMp = closestPlayer;
    const keyToShare = item.metadata.keys[keyIndex];
    const targetInventory = InventoryManager.getPlayerInventory(targetPlayer);
    if (!targetInventory) {
        player.outputChatBox('Target player has no inventory');
        return;
    }

    // Check if target already has this key
    const targetKeyring = targetInventory.items.find((i: any) => i && i.name === 'keyring');
    if (targetKeyring && targetKeyring.metadata && targetKeyring.metadata.keys) {
        const hasKey = targetKeyring.metadata.keys.some((k: any) => k.plate === keyToShare.plate);
        if (hasKey) {
            player.outputChatBox(`${targetPlayer.name} already has this key`);
            return;
        }
    }

    // Add to target's keyring or create one
    if (targetKeyring) {
        const keys = targetKeyring.metadata?.keys || [];
        keys.push(keyToShare);
        await InventoryManager.updateItemMetadata(targetPlayer, targetKeyring.id, {
            ...targetKeyring.metadata,
            keys,
            description: `Breloc cu ${keys.length} cheie${keys.length > 1 ? 'i' : ''}`
        });
    } else {
        await InventoryManager.addItem(targetPlayer, 'keyring', 1, {
            keys: [keyToShare],
            description: 'Breloc cu 1 cheie'
        });
    }

    player.outputChatBox(`You gave the key for ${keyToShare.plate} to ${targetPlayer.name}`);
    targetPlayer.outputChatBox(`You received the key for ${keyToShare.plate} from ${player.name}`);
});

mp.events.add('Inventory:DropItem', async (player: PlayerMp, itemId: string, quantity: number) => {
    console.log(`[SERVER] Inventory:DropItem - Player: ${player.name}, ItemId: ${itemId}, Quantity: ${quantity}`);
    const item = await InventoryManager.getItem(player, itemId);
    if (!item) {
        console.log(`[SERVER] Inventory:DropItem - Item not found: ${itemId}`);
        return;
    }

    const NON_DROPPABLE_ID_ITEMS = new Set(['id_card', 'id_card_driver_license', 'id_card_medics', 'id_card_police']);
    if (NON_DROPPABLE_ID_ITEMS.has(String(item.name))) {
        player.outputChatBox('!{red}Acest act nu poate fi aruncat.');
        return;
    }

    console.log(`[SERVER] Inventory:DropItem - Found item: ${item.name}, current quantity: ${item.quantity}`);

    // If equipped, unequip first to save ammo and remove from hands
    if (item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
        await InventoryManager.unequipItem(player, item);
    }

    const actualQuantity = Math.min(quantity, item.quantity);

    if (await InventoryManager.removeItem(player, itemId, actualQuantity)) {
        const position = player.position;
        const droppedItem = {
            name: item.name,
            label: item.label,
            quantity: actualQuantity,
            position: { x: position.x, y: position.y, z: position.z },
            metadata: item.metadata
        };

        mp.events.call('Inventory:OnDropItem', player, droppedItem);
        player.outputChatBox(`You dropped ${actualQuantity}x ${item.label}`);
        console.log(`[SERVER] Inventory:DropItem - Successfully dropped ${actualQuantity}x ${item.label}`);
    } else {
        console.log(`[SERVER] Inventory:DropItem - Failed to remove item`);
    }
});

// Make targetId optional in signature? Or handle if it's passed as undefined or check logic.
mp.events.add('Inventory:GiveItem', async (player: PlayerMp, itemId: string, quantity: number, targetId?: number) => {
    const item = await InventoryManager.getItem(player, itemId);
    if (!item) return;

    // If equipped, unequip first
    if (item.name.startsWith('weapon_') && item.metadata && item.metadata.equipped) {
        await InventoryManager.unequipItem(player, item);
    }

    let targetPlayer: PlayerMp | undefined;

    if (targetId !== undefined && targetId !== null) {
        targetPlayer = mp.players.at(targetId);
    } else {
        // Find closest player
        let closestPlayer: PlayerMp | null = null;
        let minDist = 3.0;
        mp.players.forEachInRange(player.position, 3.0, (p) => {
            if (p !== player) {
                const dist = p.dist(player.position);
                if (dist < minDist) {
                    minDist = dist;
                    closestPlayer = p;
                }
            }
        });
        if (closestPlayer) targetPlayer = closestPlayer;
    }

    if (!targetPlayer || targetPlayer === player) {
        player.outputChatBox('No player nearby to give item to.');
        return;
    }

    const distance = player.position.subtract(targetPlayer.position).length();
    if (distance > 3.0) {
        player.outputChatBox('Target player is too far away');
        return;
    }

    const actualQuantity = Math.min(quantity, item.quantity);

    if (await InventoryManager.removeItem(player, itemId, actualQuantity)) {
        if (await InventoryManager.addItem(targetPlayer, item.name, actualQuantity, item.metadata)) {
            player.outputChatBox(`You gave ${actualQuantity}x ${item.label} to ${targetPlayer.name}`);
            targetPlayer.outputChatBox(`You received ${actualQuantity}x ${item.label} from ${player.name}`);

            // Play animations for both players
            mp.events.call('server:playSyncedAnimation', player, player.id, 'mp_common', 'givetake1_a', 4.0, 4.0, 2000, 49, 0, false, false, false);
            mp.events.call('server:playSyncedAnimation', targetPlayer, targetPlayer.id, 'mp_common', 'givetake1_b', 4.0, 4.0, 2000, 49, 0, false, false, false);
        } else {
            await InventoryManager.addItem(player, item.name, actualQuantity, item.metadata);
            player.outputChatBox('Target player inventory is full');
        }
    }
});

mp.events.add('Inventory:SplitItem', async (player: PlayerMp, itemId: string, amount: number) => {
    if (await InventoryManager.splitItem(player, itemId, amount)) {
        player.outputChatBox('Item split successfully');
    } else {
        player.outputChatBox('Failed to split item');
    }
});

mp.events.add('Inventory:MoveItem', async (player: PlayerMp, fromSlot: number, toSlot: number) => {
    const parsedFromSlot = Number(fromSlot);
    const parsedToSlot = Number(toSlot);

    if (!Number.isInteger(parsedFromSlot) || !Number.isInteger(parsedToSlot) || parsedFromSlot < 0 || parsedToSlot < 0) {
        console.error(`[SERVER] MoveItem invalid params from ${player.name}: ${fromSlot} -> ${toSlot}`);
        return;
    }

    console.log(`[SERVER] MoveItem: Player ${player.name} moving slot ${parsedFromSlot} -> ${parsedToSlot}`);
    await InventoryManager.moveItem(player, parsedFromSlot, parsedToSlot);
});

mp.events.add('Inventory:Rearrange', async (player: PlayerMp, containerType: string, _containerId: string, items: any) => {
    // Validate request
    let parsedItems = items;
    if (typeof items === 'string') {
        try {
            parsedItems = JSON.parse(items);
        } catch (e) {
            console.error(`[SERVER] Error parsing Rearrange items: ${e}`);
            return;
        }
    }

    if (!Array.isArray(parsedItems)) return;

    // Check permissions/ownership
    // For now assume player inventory or accessible container

    if (containerType === 'inventory' || !containerType) {
        await InventoryManager.rearrangePlayerInventory(player, parsedItems);
    } else if (containerType.startsWith('chest_') || containerType.startsWith('vehicle')) {
        // Implement for secondary if needed
        // await InventoryManager.rearrangeSecondary(containerId, items);
    }
});

// Map to store player's current open chest permissions
const PlayerChestSessions = new Map<number, { id: string, type: string, allowPut: boolean, allowTake: boolean, allowRearrange: boolean }>();

const buildSecondarySnapshot = async (
    player: PlayerMp,
    type: string,
    id: string,
    session?: { id: string, type: string, allowPut: boolean, allowTake: boolean, allowRearrange: boolean }
) => {
    const container = await InventoryManager.getContainer(player, type, id);
    if (!container) return null;

    const enrichedSecondary = await InventoryManager.enrichInventoryForClient({ items: container.items });
    const currentWeight = await InventoryManager.calculateTotalWeight(container.items || []);

    const permissions = {
        allowPut: session ? session.allowPut : true,
        allowTake: session ? session.allowTake : true,
        allowRearrange: session ? session.allowRearrange : true
    };

    return {
        type,
        id,
        items: enrichedSecondary.items,
        maxWeight: container.maxWeight,
        currentWeight,
        slots: Array.isArray(container.items) ? container.items.length : 300,
        ...permissions
    };
};

const syncTransferSnapshot = async (
    player: PlayerMp,
    fromType: string,
    fromId: string,
    toType: string,
    toId: string,
    includePlayer: boolean = true
) => {
    const payload: any = {};

    if (includePlayer) {
        const playerInv = await InventoryManager.loadPlayerInventory(player);
        payload.player = await InventoryManager.enrichInventoryForClient(playerInv);
    }

    const preferredSecondaryType = fromType !== 'player' ? fromType : (toType !== 'player' ? toType : '');
    const preferredSecondaryId = fromType !== 'player' ? fromId : (toType !== 'player' ? toId : '');

    if (preferredSecondaryType && preferredSecondaryId) {
        const session = PlayerChestSessions.get(player.id);
        payload.secondary = await buildSecondarySnapshot(
            player,
            preferredSecondaryType,
            preferredSecondaryId,
            session && String(session.id).trim() === String(preferredSecondaryId).trim() ? session : undefined
        );
    }

    player.call('Inventory:Update', [JSON.stringify(payload)]);
};

mp.events.add('Inventory:Close', (player: PlayerMp) => {
    PlayerChestSessions.delete(player.id);
    InventoryOpenCache.delete(player.id);
});

mp.events.add('Inventory:OpenChest', async (player: PlayerMp, id: string, type: 'permanent' | 'temporary', allowPut: boolean = true, allowTake: boolean = true, allowRearrange: boolean = true) => {
    const normalizeBoolean = (value: unknown, fallback: boolean = true): boolean => {
        if (typeof value === 'boolean') return value;
        if (typeof value === 'number') return value !== 0;
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
            if (['false', '0', 'no', 'off'].includes(normalized)) return false;
        }
        return fallback;
    };

    const normalizedAllowPut = normalizeBoolean(allowPut, true);
    const normalizedAllowTake = normalizeBoolean(allowTake, true);
    const normalizedAllowRearrange = normalizeBoolean(allowRearrange, true);

    console.log(`[SERVER] Opening chest: ${id} (${type}) for ${player.name}`);
    const chest = await InventoryManager.loadChest(id, type);
    console.log(`[SERVER] Loaded chest data:`, JSON.stringify(chest));

    // Store session
    PlayerChestSessions.set(player.id, {
        id: String(id),
        type,
        allowPut: normalizedAllowPut,
        allowTake: normalizedAllowTake,
        allowRearrange: normalizedAllowRearrange
    });

    // Prepare data for client
    const enrichedChest = await InventoryManager.enrichInventoryForClient({ items: chest.items });
    const currentWeight = await InventoryManager.calculateTotalWeight(chest.items);

    const secondaryInventory = {
        type: `chest_${type}`,
        id: id,
        items: enrichedChest.items,
        maxWeight: chest.maxWeight,
        currentWeight: currentWeight,
        slots: chest.slots,
        allowPut: normalizedAllowPut,
        allowTake: normalizedAllowTake,
        allowRearrange: normalizedAllowRearrange
    };

    console.log(`[SERVER] Sending secondary inventory update:`, JSON.stringify(secondaryInventory));

    // Send full inventory update (Player + Chest)
    const playerInv = await InventoryManager.loadPlayerInventory(player);
    const enrichedPlayerInv = await InventoryManager.enrichInventoryForClient(playerInv);

    const updateData = {
        player: enrichedPlayerInv,
        secondary: secondaryInventory
    };

    player.call('Inventory:ForceOpen', [JSON.stringify(updateData)]);
});

mp.events.add('Inventory:TransferItem', async (player: PlayerMp,
    fromType: string, fromId: string, fromSlot: number,
    toType: string, toId: string, toSlot: number,
    quantity: number = 1
) => {
    const parsedFromSlot = Number(fromSlot);
    const parsedToSlot = Number(toSlot);
    let parsedQuantity = Number(quantity);
    let normalizedFromType = String(fromType || '').trim();
    let normalizedToType = String(toType || '').trim();
    let normalizedFromId = String(fromId ?? '').trim();
    let normalizedToId = String(toId ?? '').trim();

    console.log(`[SERVER] TransferItem: Player ${player.name} - ${normalizedFromType}:${normalizedFromId}[${parsedFromSlot}] -> ${normalizedToType}:${normalizedToId}[${parsedToSlot}] x${parsedQuantity}`);

    // Validate inputs to prevent exploits
    if (!normalizedFromType || !normalizedToType || !Number.isInteger(parsedFromSlot) || !Number.isInteger(parsedToSlot) || parsedFromSlot < 0 || parsedToSlot < 0 || !Number.isFinite(parsedQuantity) || parsedQuantity < 1) {
        console.error(`[SERVER] Invalid TransferItem parameters from ${player.name}`);
        return;
    }

    // Check permissions if chest involved
    const session = PlayerChestSessions.get(player.id);

    const sessionContainerId = session ? String(session.id).trim() : '';
    const sessionContainerType = session
        ? (session.type === 'player_search' ? 'player_search' : `chest_${session.type}`)
        : '';

    if (session && sessionContainerId && normalizedFromId === sessionContainerId && normalizedFromType !== sessionContainerType) {
        normalizedFromType = sessionContainerType;
    }

    if (session && sessionContainerId && normalizedToId === sessionContainerId && normalizedToType !== sessionContainerType) {
        normalizedToType = sessionContainerType;
    }



    // Rearrange Context
    const isSecondaryType = (containerType: string) => containerType.startsWith('chest_') || containerType === 'player_search';
    const sameSessionContainer = (containerId: string) => !!session && sessionContainerId === String(containerId).trim();

    if (normalizedFromType === normalizedToType && normalizedFromId === normalizedToId && isSecondaryType(normalizedFromType)) {
        if (!session || !sameSessionContainer(normalizedFromId) || session.allowRearrange !== true) {
            player.outputChatBox("You cannot rearrange items here.");
            return;
        }
    } else {
        // Transfer Context
        if (isSecondaryType(normalizedToType)) {
            if (!session || !sameSessionContainer(normalizedToId) || session.allowPut !== true) {
                player.outputChatBox("You cannot put items here.");
                return;
            }
        }

        if (isSecondaryType(normalizedFromType)) {
            if (!session || !sameSessionContainer(normalizedFromId) || session.allowTake !== true) {
                player.outputChatBox("You cannot take items from here.");
                return;
            }
        }
    }

    // Payment Logic for Faction Infinite Chests
    let itemPrice = 0;
    if (normalizedFromType === 'chest_temporary' && normalizedFromId.startsWith('FAC_INF_')) {
        const chest = await InventoryManager.loadChest(normalizedFromId, 'temporary');
        if (chest && chest.items && chest.items[parsedFromSlot]) {
            const item = chest.items[parsedFromSlot];
            if (item && item.metadata && typeof item.metadata.price === 'number' && item.metadata.price > 0) {
                itemPrice = item.metadata.price;
                const cost = itemPrice * parsedQuantity;
                
                // Assuming player.data.money exists and is the source of truth
                if ((player as any).data.money < cost) {
                    const maxAffordable = Math.floor((player as any).data.money / itemPrice);
                    if (maxAffordable <= 0) {
                        player.outputChatBox(`!{red}Nu ai suficienți bani ($${itemPrice}/buc).`);
                        return;
                    }
                    // Cap the request based on their wallet affordability before transferring
                    parsedQuantity = Math.min(parsedQuantity, maxAffordable);
                }
            }
        }
    }

    console.log(`[SERVER] events.ts: calling InventoryManager.transferItem(player, ${normalizedFromType}, ${normalizedFromId}, ${parsedFromSlot}, ${normalizedToType}, ${normalizedToId}, ${parsedToSlot}, ${Math.floor(parsedQuantity)})`);

    let transferredQuantity = 0;
    try {
        transferredQuantity = await InventoryManager.transferItem(
            player,
            normalizedFromType,
            normalizedFromId,
            parsedFromSlot,
            normalizedToType,
            normalizedToId,
            parsedToSlot,
            Math.floor(parsedQuantity)
        );
    } catch (e) {
        console.error(`[SERVER] events.ts Exception during transferItem:`, e);
    }

    // Determine if we need to send updates to everyone involved
    const source = await InventoryManager.getContainer(player, normalizedFromType, normalizedFromId);
    const target = await InventoryManager.getContainer(player, normalizedToType, normalizedToId);

    if (transferredQuantity <= 0) {
        console.log(`[SERVER] TransferItem FAILED for ${player.name}: ${normalizedFromType}[${parsedFromSlot}] -> ${normalizedToType}[${parsedToSlot}]`);
        // Single compact sync to undo optimistic client updates.
        await syncTransferSnapshot(player, normalizedFromType, normalizedFromId, normalizedToType, normalizedToId, true);
        return;
    }

    console.log(`[SERVER] TransferItem SUCCESS for ${player.name}: ${normalizedFromType}[${parsedFromSlot}] -> ${normalizedToType}[${parsedToSlot}] (Qty: ${transferredQuantity})`);

    // Handle payments or notifications dynamically based on what was *actually* transferred
    if (itemPrice > 0) {
        const actualCost = itemPrice * transferredQuantity;
        (player as any).data.money -= actualCost;
        player.call('updateMoney', [(player as any).data.money]);
        player.outputChatBox(`!{green}Ai plătit $${actualCost} pentru ${transferredQuantity} buc.`);
    }

    if (transferredQuantity < Math.floor(parsedQuantity) && itemPrice <= 0) {
        player.outputChatBox(`!{orange}S-au putut transfera doar ${transferredQuantity} bucăți datorită limitelor.`);
    }

    // Single sync for acting player to avoid duplicate large packets.
    await syncTransferSnapshot(player, normalizedFromType, normalizedFromId, normalizedToType, normalizedToId, true);

    // If either container is a chest, update all other players viewing it
    const affectedContainers = [
        { type: normalizedFromType, id: normalizedFromId, container: source },
        { type: normalizedToType, id: normalizedToId, container: target }
    ];

    for (const entry of affectedContainers) {
        if (entry.type.startsWith('chest_') && entry.container) {
            PlayerChestSessions.forEach((session, playerId) => {
                if (playerId !== player.id && String(session.id).trim() === entry.id) {
                    const otherPlayer = mp.players.at(playerId);
                    if (otherPlayer && mp.players.exists(otherPlayer)) {
                        syncTransferSnapshot(otherPlayer, entry.type, entry.id, 'player', '', false);
                    }
                }
            });
        }
    }
});

mp.events.add('Inventory:UpdateFastSlot', async (player: PlayerMp, slotNumber: number, itemId: string | null) => {
    console.log(`[SERVER] UpdateFastSlot: Player ${player.name}, Slot ${slotNumber}, ItemID ${itemId}`);
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory) return;

    // Ensure slotNumber is a number
    const sNum = Number(slotNumber);
    if (isNaN(sNum) || sNum < 1 || sNum > 4) return;

    const isClear = itemId == null || (itemId as any) === 0 || itemId === '0' || itemId === 'null' || itemId === '';

    if (isClear) {
        const fastSlotIdx = 250 + sNum;
        const currentItem = inventory.items[fastSlotIdx];

        if (currentItem) {
            // Find empty slot in main inventory (0-41)
            const emptySlot = inventory.items.findIndex((slot: any, idx: number) => !slot && idx < 42);
            if (emptySlot !== -1) {
                await InventoryManager.moveItem(player, fastSlotIdx, emptySlot);
            } else {
                inventory.items[fastSlotIdx] = null;
            }
        }

        // ALWAYS clear the mapping if we are clearing the slot
        if (inventory.fastSlots) {
            delete inventory.fastSlots[sNum];
            delete inventory.fastSlots[sNum.toString()];
        }

        await InventoryManager.updatePlayerInventory(player, inventory);
    } else {
        // Find item in any slot
        const itemIndex = inventory.items.findIndex((i: any) => i && i.id === itemId);
        if (itemIndex === -1) {
            // Safety: If item is not in items array but ID is in fastSlots, clear it
            if (inventory.fastSlots) {
                delete inventory.fastSlots[sNum];
            }
            await InventoryManager.updatePlayerInventory(player, inventory);
            return;
        }

        const toSlot = 250 + sNum;

        // Remove this item from any OTHER fast slots first to avoid duplicates
        if (inventory.fastSlots) {
            for (const key in inventory.fastSlots) {
                if (inventory.fastSlots[key] === itemId) {
                    delete inventory.fastSlots[key];
                }
            }
        }

        // Use moveItem to handle the movement and fast-slot sync
        await InventoryManager.moveItem(player, itemIndex, toSlot);
    }
});

mp.events.add('playerQuit', async (player: PlayerMp) => {
    PlayerChestSessions.delete(player.id);
    InventoryOpenCache.delete(player.id);
    await InventoryManager.savePlayerInventory(player);
});

setInterval(() => {
    mp.players.forEach(async (player) => {
        await InventoryManager.savePlayerInventory(player);
    });
}, 300000);

mp.events.add('playerJoin', async (player: PlayerMp) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) {
            return;
        }

        await InventoryManager.unequipAllWeapons(player);
    } catch (e) {
        console.error(`[SERVER INVENTORY] playerJoin inventory init failed for ${player.name}:`, e);
    }
});

mp.events.add('playerSpawn', async (player: PlayerMp) => {
    await InventoryManager.restoreWeapons(player);

    // Sync inventory to client so fast slots work immediately
    const inventory = await InventoryManager.loadPlayerInventory(player);
    const enrichedInventory = await InventoryManager.enrichInventoryForClient(inventory);

    player.call('Inventory:Update', [JSON.stringify({
        player: enrichedInventory,
        secondary: null
    })]);

    // Check if player is cuffed and restore state
    const playerData = await Core.GetPlayerData(player);
    if (playerData && playerData.cuffed) {
        player.setVariable('cuffed', true);
        player.call('client:checkCuffedState');
    }
});

mp.events.add('Inventory:SearchPlayer', async (player: PlayerMp, targetRemoteId: number) => {
    const targetPlayer = mp.players.at(targetRemoteId);

    if (!targetPlayer || !mp.players.exists(targetPlayer)) {
        return player.outputChatBox("!{red}Player not found or disconnected.");
    }

    if (player.dist(targetPlayer.position) > 3.0) {
        return player.outputChatBox("!{red}Player is too far away.");
    }

    const isCuffed = targetPlayer.getVariable('cuffed') || targetPlayer.getVariable('handcuffed');
    if (!isCuffed) {
        return player.outputChatBox("!{red}Player is not restricted.");
    }

    const canTakeItems = await isPlayerInPolitiaRomana(player);

    console.log(`[SERVER] ${player.name} is searching ${targetPlayer.name}`);

    // Load Target Inventory
    const targetInventory = await InventoryManager.loadPlayerInventory(targetPlayer);
    const enrichedTargetInventory = await InventoryManager.enrichInventoryForClient(targetInventory);

    // Calculate weight if not available in inventory object (it should be)
    // If enrichedTargetInventory has stats, use them. Otherwise calculate.
    // Based on manager.ts usage, we might need to calculate or it's in playerData.

    const targetPlayerData = await Core.GetPlayerData(targetPlayer);
    const maxWeight = targetPlayerData.max_weight || 40.0;
    const currentWeight = targetPlayerData.current_weight || await InventoryManager.calculateTotalWeight(targetInventory.items);

    // Prepare Secondary Inventory Object (Read-Only)
    const secondaryInventory = {
        type: 'player_search',
        id: `SEARCH_${targetPlayer.id}`,
        items: enrichedTargetInventory.items,
        maxWeight: maxWeight,
        currentWeight: currentWeight,
        slots: 300,
        allowPut: false,
        allowTake: canTakeItems,
        allowRearrange: false
    };

    // Store Session to enforce permissions on server-side logic (TransferItem, etc)
    // We reuse PlayerChestSessions logic or we might need to handle 'player_search' type specifically in TransferItem.
    // For now, let's treat it like a chest session with ID matching the one we sent.
    PlayerChestSessions.set(player.id, {
        id: secondaryInventory.id,
        type: 'player_search',
        allowPut: false,
        allowTake: canTakeItems,
        allowRearrange: false
    });

    // Prepare Player's Own Inventory
    const playerInventory = await InventoryManager.loadPlayerInventory(player);
    const enrichedPlayerInventory = await InventoryManager.enrichInventoryForClient(playerInventory);

    const updateData = {
        player: enrichedPlayerInventory,
        secondary: secondaryInventory
    };

    player.call('Inventory:ForceOpen', [JSON.stringify(updateData)]);
});
