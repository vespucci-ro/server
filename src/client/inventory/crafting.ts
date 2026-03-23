import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { NUI } from "@/nui/browser";

interface MapCraftingTable {
    id: string;
    name: string;
    type: string;
    position: { x: number, y: number, z: number };
}

let activeTables: MapCraftingTable[] = [];
let isCraftingAdminOpen = false;
let isCraftingUIOpen = false;

// Request sync on load
mp.events.add('Core:PlayerReady', () => {
    mp.events.callRemote('server:crafting:requestSync');
});

mp.events.add('client:crafting:syncAll', (dataStr: string) => {
    try {
        activeTables = JSON.parse(dataStr);
    } catch (e) {
        console.error('[Crafting Sync Error]', e);
    }
});

mp.events.add('client:crafting:syncAdd', (dataStr: string) => {
    try {
        const table: MapCraftingTable = JSON.parse(dataStr);
        const exists = activeTables.findIndex(t => t.id === table.id);
        if (exists > -1) {
            activeTables[exists] = table;
        } else {
            activeTables.push(table);
        }
    } catch (e) {
        console.error('[Crafting Add Error]', e);
    }
});

// Player Crafting UI
mp.events.add('client:crafting:openUI', (dataStr: string) => {
    isCraftingUIOpen = true;
    NUI.SetFocus(true, true);
    NUI.call('CraftingTable:Open', dataStr);
});

mp.events.add('CraftingTable:Close', () => {
    isCraftingUIOpen = false;
    NUI.SetFocus(false, false);
    mp.events.callRemote('server:crafting:close'); // Inform server
});

mp.events.add('CraftingTable:Start', (recipeId: number) => {
    mp.events.callRemote('CraftingTable:Start', recipeId);
});

// Bridge events from server to NUI
mp.events.add('CraftingTable:UpdateMaterials', (data: string) => {
    NUI.call('CraftingTable:UpdateMaterials', data);
});

mp.events.add('CraftingTable:Finish', () => {
    NUI.call('CraftingTable:Finish');
});

mp.events.add('CraftingTable:Cancel', () => {
    NUI.call('CraftingTable:Cancel');
});

// Admin Dashboard
mp.events.add('client:crafting:openAdmin', (tablesStr: string, recipesStr: string) => {
    if (isCraftingAdminOpen) return;
    isCraftingAdminOpen = true;
    NUI.SetFocus(true, true);
    NUI.call('craftingadmin:toggle', true, tablesStr, recipesStr);
});

mp.events.add('craftingadmin:close', () => {
    isCraftingAdminOpen = false;
    NUI.SetFocus(false, false);
});

mp.events.add('craftingadmin:saveTable', (configStr: string) => {
    mp.events.callRemote('server:crafting:createTable', configStr);
});

mp.events.add('craftingadmin:deleteTable', (id: string) => {
    mp.events.callRemote('server:crafting:deleteTable', id);
});

mp.events.add('craftingadmin:updateTableList', (tablesStr: string) => {
    NUI.call('craftingadmin:updateTableList', tablesStr);
});

mp.events.add('craftingadmin:saveRecipe', (recipeStr: string) => {
    mp.events.callRemote('server:crafting:saveRecipe', recipeStr);
});

mp.events.add('craftingadmin:deleteRecipe', (id: number) => {
    mp.events.callRemote('server:crafting:deleteRecipe', id);
});

mp.events.add('craftingadmin:updateRecipeList', (recipesStr: string) => {
    NUI.call('craftingadmin:updateRecipeList', recipesStr);
});


let closestTable: MapCraftingTable | null = null;

// Render logic
mp.events.add('render', () => {
    if (activeTables.length === 0) return;

    const playerPos = mp.players.local.position;
    if (closestTable) {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, closestTable.position.x, closestTable.position.y, closestTable.position.z);
        if (dist > 15.0) closestTable = null;
    }

    activeTables.forEach(table => {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, table.position.x, table.position.y, table.position.z);

        if (dist < 15.0) {
            // Draw floating text
            mp.game.graphics.drawText(`Masa de Crafting (${table.type})`, [table.position.x, table.position.y, table.position.z + 0.5], {
                font: 4,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });

            // Draw a marker
            mp.game.graphics.drawMarker(
                21, // Upside down cone/marker
                table.position.x, table.position.y, table.position.z,
                0, 0, 0,
                0, 180, 0,
                0.8, 0.8, 0.8,
                255, 50, 81, 150,
                true, false, 2, false,
                null, null, false
            );

            if (dist < 2.0) {
                mp.game.graphics.drawText("Apasa ~r~E~w~ pentru a crafta", [table.position.x, table.position.y, table.position.z + 0.3], {
                    font: 4,
                    color: [255, 255, 255, 255],
                    scale: [0.35, 0.35],
                    outline: true
                });

                closestTable = table;
            }
        }
    });
});

Keybinds.register('crafting', true, () => {
    if (!closestTable || isCraftingUIOpen || isCraftingAdminOpen) return;
    mp.events.callRemote('server:crafting:openTable', closestTable.id);
}, Key.E, false);
