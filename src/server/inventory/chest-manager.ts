import { Core } from "@/core";
import { Chest } from "@/database/models/Chest";
import { InventoryManager, PermanentChests } from "./manager";
import { getItemDefinition } from "./items";
import { isMemberOfFactionId } from "../factions";

interface MapChest {
    id: string;
    name: string;
    position: { x: number, y: number, z: number };
    ownerId: number | null;
    factionId: number | null;
    permissions: { allowPut: boolean; allowTake: boolean; isDispenser?: boolean };
    predefinedItems: { name: string, amount: number }[];
    maxWeight: number;
    slots: number;
}

// Logic to convert predefined items list to actual inventory items
async function generatePredefinedItems(predefined: { name: string, amount: number }[], slots: number): Promise<any[]> {
    const items: any[] = new Array(slots).fill(null);
    if (!predefined || predefined.length === 0) return items;

    for (let i = 0; i < Math.min(predefined.length, slots); i++) {
        const pItem = predefined[i];
        if (!pItem.name) continue;

        const baseDef = await getItemDefinition(pItem.name);
        if (baseDef) {
            items[i] = {
                id: `item_${Date.now()}_${Math.floor(Math.random() * 1000)}_${i}`,
                name: pItem.name,
                quantity: pItem.amount,
                weight: baseDef.weight || 0.1,
                slot: i,
                metadata: {}
            };
        }
    }
    return items;
}

// Memory Cache mapping string IDs to literal chest objects for quick lookups
export const ActiveMapChests = new Map<string, MapChest>();

// Load all placeable chests from DB into memory
export async function initializeMapChests() {
    try {
        const dbChests = await Chest.findAll({
            where: {
                // If it has a position, it's considered a placed map chest
                // For Sequelize JSONB we can't do simple IS NOT NULL easily if not native JSON, but assuming string or json
            }
        });

        let loadedCount = 0;

        for (const chest of dbChests) {
            const data = chest.get({ plain: true });

            // Handle possibility of stringified JSONB column based on driver
            let positionObj = data.position;
            if (typeof positionObj === 'string') {
                try {
                    positionObj = JSON.parse(positionObj);
                } catch (e) { }
            }

            if (positionObj && positionObj.x !== undefined) {
                const mapChest: MapChest = {
                    id: data.id,
                    name: data.name || 'Chest',
                    position: { x: positionObj.x, y: positionObj.y, z: positionObj.z },
                    ownerId: data.ownerId || null,
                    factionId: data.factionId || null,
                    permissions: data.permissions || { allowPut: true, allowTake: true, isDispenser: false },
                    predefinedItems: data.predefinedItems || [],
                    maxWeight: data.maxWeight || 100.0,
                    slots: data.slots || 20
                };

                ActiveMapChests.set(data.id, mapChest);
                loadedCount++;
            }
        }

        Core.ConsoleLog(`[ChestAdmin] Pre-loaded ${loadedCount} physical chests into the world.`);
    } catch (e) {
        console.error('[ChestAdmin] Failed to load chests:', e);
    }
}

// Client request all chests on join
mp.events.add('server:chestadmin:requestSync', (player: PlayerMp) => {
    const list = Array.from(ActiveMapChests.values());
    player.call('client:chestadmin:syncAll', [JSON.stringify(list)]);
});

// Admin Creating a Chest via UI
mp.events.add('server:chestadmin:create', async (player: PlayerMp, configStr: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    try {
        const config = JSON.parse(configStr);
        const { name, maxWeight, slots, ownerId, factionId, permissions, predefinedItems } = config;

        // Generate a valid short ID based on timestamp
        const shortId = `chest_${Date.now()}`;
        const pos = player.position;

        // Build initial items array from predefined items
        const initialItems = await generatePredefinedItems(predefinedItems, parseInt(slots) || 20);

        // Create Database Entry directly
        await Chest.create({
            id: shortId,
            items: initialItems,
            maxWeight: parseFloat(maxWeight) || 100.0,
            slots: parseInt(slots) || 20,
            name: name || 'Cufăr',
            position: { x: pos.x, y: pos.y, z: pos.z },
            ownerId: parseInt(ownerId) || null,
            factionId: parseInt(factionId) || null,
            permissions: permissions || { allowPut: true, allowTake: true, isDispenser: false },
            predefinedItems: predefinedItems || []
        });

        // Initialize empty inventory state in manager
        await InventoryManager.loadChest(shortId, 'permanent');

        // Add to active maps
        const mapChest: MapChest = {
            id: shortId,
            name: name || 'Cufăr',
            position: pos,
            ownerId: parseInt(ownerId) || null,
            factionId: parseInt(factionId) || null,
            permissions: permissions || { allowPut: true, allowTake: true, isDispenser: false },
            predefinedItems: predefinedItems || [],
            maxWeight: parseFloat(maxWeight) || 100.0,
            slots: parseInt(slots) || 20
        };

        ActiveMapChests.set(shortId, mapChest);

        // Broadcast to clients so they draw markers
        mp.players.call('client:chestadmin:syncAdd', [JSON.stringify(mapChest)]);

        // Sync list back to the admin who created it
        player.call('chestadmin:updateList', [JSON.stringify(Array.from(ActiveMapChests.values()))]);
        player.call('Notifications:Show', ['success', 'ChestAdmin', `Cufăr creat: ${name} (ID: ${shortId})`, 5000]);

    } catch (error) {
        console.error('[ChestAdmin Create Error]:', error);
        player.call('Notifications:Show', ['error', 'ChestAdmin', 'Eroare la crearea cufărului.', 5000]);
    }
});

// Admin Deleting a Chest
mp.events.add('server:chestadmin:delete', async (player: PlayerMp, id: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    if (ActiveMapChests.has(id)) {
        ActiveMapChests.delete(id);
        PermanentChests.delete(id);
        await Chest.destroy({ where: { id: id } });
        // Instead of syncing "remove" strictly, we can just syncAll to everyone nearby ideally, 
        // but for now re-syncing the full list to clients works or they can handle remove events.
        mp.players.call('client:chestadmin:syncAll', [JSON.stringify(Array.from(ActiveMapChests.values()))]);
        player.call('Notifications:Show', ['success', 'ChestAdmin', `Cufăr sters: ${id}`, 5000]);
    }
});

// Admin Teleporting to Chest
mp.events.add('server:chestadmin:teleport', async (player: PlayerMp, id: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    const chest = ActiveMapChests.get(id);
    if (chest) {
        player.position = new mp.Vector3(chest.position.x, chest.position.y, chest.position.z);
        player.call('Notifications:Show', ['info', 'ChestAdmin', `Te-ai teleportat la cufărul ${chest.name}.`, 3000]);
    }
});

// Admin Editing a Chest
mp.events.add('server:chestadmin:edit', async (player: PlayerMp, configStr: string) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData || adminData.admin < 5) return;

    try {
        const config = JSON.parse(configStr);
        const { id, name, maxWeight, slots, ownerId, factionId, permissions, predefinedItems } = config;

        if (!ActiveMapChests.has(id)) return;

        const updatedChest = await Chest.findOne({ where: { id: id } });
        if (updatedChest) {
            updatedChest.name = name;
            updatedChest.maxWeight = maxWeight;
            updatedChest.slots = slots;
            updatedChest.ownerId = parseInt(ownerId) || null;
            updatedChest.factionId = parseInt(factionId) || null;
            updatedChest.permissions = permissions;
            updatedChest.predefinedItems = predefinedItems || [];

            // If it's a dispenser, we always sync items with predefined list
            if (permissions?.isDispenser) {
                updatedChest.items = await generatePredefinedItems(predefinedItems || [], updatedChest.slots);
            } else {
                // For regular chests, if it was empty, we can populate it now
                const currentItems = Array.isArray(updatedChest.items) ? updatedChest.items.filter(i => i !== null) : [];
                if (currentItems.length === 0 && predefinedItems && predefinedItems.length > 0) {
                    updatedChest.items = await generatePredefinedItems(predefinedItems, updatedChest.slots);
                }
            }

            await updatedChest.save();

            // Sync with central inventory cache
            PermanentChests.delete(id);

            const cData = ActiveMapChests.get(id)!;
            cData.name = name;
            cData.maxWeight = maxWeight;
            cData.slots = slots;
            cData.ownerId = updatedChest.ownerId;
            cData.factionId = updatedChest.factionId;
            cData.permissions = permissions;
            cData.predefinedItems = predefinedItems || [];

            mp.players.call('client:chestadmin:syncAll', [JSON.stringify(Array.from(ActiveMapChests.values()))]);
            player.call('chestadmin:updateList', [JSON.stringify(Array.from(ActiveMapChests.values()))]);
            player.call('Notifications:Show', ['success', 'ChestAdmin', `Cufăr actualizat: ${name}`, 5000]);
        }
    } catch (e) {
        player.call('Notifications:Show', ['error', 'ChestAdmin', 'Eroare la actualizarea cufărului.', 5000]);
    }
});

// User Opening a Chest via E
mp.events.add('server:chestadmin:open', async (player: PlayerMp, chestId: string) => {
    const chestData = ActiveMapChests.get(chestId);
    if (!chestData) return player.call('Notifications:Show', ['error', 'Cufăr', 'Acest cufăr nu există.', 5000]);

    // Anti-cheat distance
    if (player.dist(new mp.Vector3(chestData.position.x, chestData.position.y, chestData.position.z)) > 5.0) return;

    // Check Access Restrictions
    const pData = await Core.GetPlayerData(player);
    if (!pData) return;

    let hasAccess = false;
    let bypassedAsAdmin = false;

    if (!chestData.ownerId && !chestData.factionId) {
        // Public Chest
        hasAccess = true;
    } else if (chestData.ownerId === pData.id) {
        // Owner matched
        hasAccess = true;
    } else if (chestData.factionId) {
        // Faction matched
        const isMember = await isMemberOfFactionId(chestData.factionId, pData.id);
        if (isMember) hasAccess = true;
    }

    // Admins bypass if they weren't natively granted access
    if (!hasAccess && pData.admin >= 5) {
        hasAccess = true;
        bypassedAsAdmin = true;
    }

    if (!hasAccess) {
        return player.call('Notifications:Show', ['error', 'Acces Interzis', 'Nu ai acces la acest cufăr.', 5000]);
    }

    if (bypassedAsAdmin) {
        player.call('Notifications:Show', ['info', 'Admin Bypass', 'Ai deschis acest cufăr folosind accesul de Administrator.', 5000]);
    }

    // Call the central inventory system to handle session tracking and UI dispatching
    mp.events.call(
        'Inventory:OpenChest',
        player,
        chestId,
        'permanent',
        chestData.permissions.allowPut,
        chestData.permissions.allowTake,
        true
    );
});
