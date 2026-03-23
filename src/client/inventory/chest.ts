import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { NUI } from "@/nui/browser";

interface MapChest {
    id: string;
    name: string;
    position: { x: number, y: number, z: number };
    ownerId: number | null;
    factionId: number | null;
    permissions: { allowPut: boolean; allowTake: boolean };
    maxWeight: number;
    slots: number;
}

let activeChests: MapChest[] = [];
let isChestAdminOpen = false;
let lastEPress = 0;
const CHEST_DRAW_TEXT_RANGE = 8.0;

// Request sync on load
mp.events.add('Core:PlayerReady', () => {
    mp.events.callRemote('server:chestadmin:requestSync');
});

mp.events.add('client:chestadmin:syncAll', (dataStr: string) => {
    try {
        activeChests = JSON.parse(dataStr);
    } catch (e) {
        console.error('[ChestAdmin Sync Error]', e);
    }
});

mp.events.add('client:chestadmin:syncAdd', (dataStr: string) => {
    try {
        const chest: MapChest = JSON.parse(dataStr);
        const exists = activeChests.findIndex(c => c.id === chest.id);
        if (exists > -1) {
            activeChests[exists] = chest;
        } else {
            activeChests.push(chest);
        }
    } catch (e) {
        console.error('[ChestAdmin Add Error]', e);
    }
});

mp.events.add('client:chestadmin:openUI', (factionsStr: string) => {
    if (isChestAdminOpen) return;
    isChestAdminOpen = true;
    NUI.SetFocus(true, true);
    NUI.call('chestadmin:toggle', true, factionsStr, JSON.stringify(activeChests));
});

mp.events.add('chestadmin:edit', (payloadStr: string) => {
    mp.events.callRemote('server:chestadmin:edit', payloadStr);
});

mp.events.add('chestadmin:delete', (id: string) => {
    mp.events.callRemote('server:chestadmin:delete', id);
});

mp.events.add('chestadmin:teleport', (id: string) => {
    mp.events.callRemote('server:chestadmin:teleport', id);
});

mp.events.add('chestadmin:updateList', (chestsJson: string) => {
    NUI.call('chestadmin:updateList', chestsJson);
});

mp.events.add('chestadmin:close', () => {
    isChestAdminOpen = false;
    NUI.SetFocus(false, false);
});

// Submit creation
mp.events.add('chestadmin:submit', (configStr: string) => {
    mp.events.callRemote('server:chestadmin:create', configStr);
    isChestAdminOpen = false;
    NUI.SetFocus(false, false);
});

let closestChest: MapChest | null = null;

// Render logic for local chests
mp.events.add('render', () => {
    if (activeChests.length === 0) return;

    const playerPos = mp.players.local.position;
    if (closestChest) {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, closestChest.position.x, closestChest.position.y, closestChest.position.z);
        if (dist > CHEST_DRAW_TEXT_RANGE) closestChest = null;
    }
    activeChests.forEach(chest => {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, chest.position.x, chest.position.y, chest.position.z);

        if (dist < CHEST_DRAW_TEXT_RANGE) {
            // Draw floating text
            mp.game.graphics.drawText(`Cufar: ${chest.name}`, [chest.position.x, chest.position.y, chest.position.z + 0.5], {
                font: 4,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });

            // Draw a marker (cylinder/box)
            mp.game.graphics.drawMarker(
                1, // Cylinder
                chest.position.x, chest.position.y, chest.position.z - 1.0,
                0, 0, 0,
                0, 0, 0,
                1, 1, 0.5,
                255, 50, 81, 150, // Match the #ff3251 theme
                false, false, 2, false,
                null, null, false
            );

            if (dist < 1.5) {
                mp.game.graphics.drawText("Apasa ~r~E~w~ pentru a deschide", [chest.position.x, chest.position.y, chest.position.z + 0.3], {
                    font: 4,
                    color: [255, 255, 255, 255],
                    scale: [0.35, 0.35],
                    outline: true
                });

                closestChest = chest;
            }
        }
    });
});

Keybinds.register('chest', true, () => {
    if (!closestChest) return;
    mp.events.callRemote('server:chestadmin:open', closestChest.id);
}, Key.E, false)

// Called when NUI wants to force the normal inventory UI open with the chest secondary payload
mp.events.add('client:chestadmin:forceOpenInventory', (dataStr: string) => {
    // We let the central inventory script handle opening and caching
    mp.events.call('Inventory:ForceOpen', dataStr);
});
