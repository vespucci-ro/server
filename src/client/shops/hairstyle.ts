import { NUI } from "@/nui/browser";
import { TextUI } from "@/nui/textui";
import { createCamera, destroyCamera } from "@/miscs/camera";
import { Chat } from "@/nui/chat";
import { PlayerData } from "@/players/data";
import { blipManager } from "../index";

// GTA 5 Barber Shop Locations
const shops: { name: string; coord: [number, number, number] }[] = [
    { name: "Frizerie", coord: [-814.3, -183.8, 37.6] }, // Vespucci Beach
    { name: "Frizerie", coord: [136.8, -1708.4, 29.3] }, // Davis
    { name: "Frizerie", coord: [-1282.6, -1116.8, 7.0] }, // Vespucci Canals
    { name: "Frizerie", coord: [1931.5, 3729.7, 32.8] }, // Sandy Shores
    { name: "Frizerie", coord: [1212.8, -472.9, 66.2] }, // Mirror Park
    { name: "Frizerie", coord: [-32.9, -152.3, 57.1] }, // Downtown
    { name: "Frizerie", coord: [-278.1, 6228.5, 31.7] }, // Paleto Bay
];

let inShopShape = false;

// Blips & Colshapes
mp.events.add('playerReady', () => {
    shops.forEach(shop => {
        blipManager.createBlip(
            shop.name,
            new mp.Vector3(shop.coord[0], shop.coord[1], shop.coord[2]),
            71,
            51,
            0.8,
            true
        );
    });
});
mp.events.add('render', () => {
    // mp.game.graphics.drawMarker(
    //         2,
    //         m.position.x,
    //         m.position.y,
    //         m.position.z,
    //         0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
    //         255, 50, 81, 200,
    //         true, false, 2, false, null, null, false
    //     );

    shops.forEach(shop => {
        let dist = mp.game.system.vdist(mp.players.local.position.x, mp.players.local.position.y, mp.players.local.position.z, shop.coord[0], shop.coord[1], shop.coord[2]);
        if (dist < 5) {
            mp.game.graphics.drawMarker(
                2,
                shop.coord[0],
                shop.coord[1],
                shop.coord[2],
                0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
                255, 50, 81, 200,
                true, false, 2, false, null, null, false
            );
        }
    })
})


// Colshapes

let inColShape = false;

shops.forEach(shop => {
    const colshape = mp.colshapes.newSphere(shop.coord[0], shop.coord[1], shop.coord[2], 2.0);
    (colshape as any).isHairstyleShop = true;
});

// Event Handlers for Proximity
mp.events.add('render', () => {
    if (inColShape) {
        TextUI.Show("E", "Apasa E pentru a accesa Frizeria");
    }
})

// Event Handlers for Proximity
mp.events.add('playerEnterColshape', (shape: any) => {
    if (shape.isHairstyleShop) {
        inShopShape = true;
        inColShape = true;
    }
});

mp.events.add('playerExitColshape', (shape: any) => {
    if (shape.isHairstyleShop) {
        inShopShape = false;
        inColShape = false;
    }
});


// Input Handler
mp.keys.bind(0x45, true, () => { // E Key
    if (inShopShape && !NUI.Focus) {
        OpenHairstyleShop();
    }
});

// Main Function to Open Shop
export async function OpenHairstyleShop() {
    createCamera(0); // Head view

    // Camera has 84deg offset, so we rotate player to face it initially
    const h = mp.players.local.getHeading();
    mp.players.local.setHeading(h + 180);
    mp.players.local.freezePosition(true);

    const gender = PlayerData.character?.gender || 'male';

    let snapshotStr = await mp.events.callRemoteProc('hairstyle:requestSnapshot');

    // Calculate Limits
    const maxHair = mp.players.local.getNumberOfDrawableVariations(2) - 1;
    const maxBeard = mp.game.invoke('0xCF1CE768BB43480E', 1) - 1; // GET_NUM_HEAD_OVERLAY_VALUES(1)
    const maxEyebrows = mp.game.invoke('0xCF1CE768BB43480E', 2) - 1; // GET_NUM_HEAD_OVERLAY_VALUES(2)

    const limits = {
        maxHair,
        maxBeard,
        maxEyebrows
    };

    const currentCash = PlayerData?.money?.cash ?? 0;
    NUI.call('showHairstyleShop', gender, snapshotStr, JSON.stringify(limits), currentCash);
    NUI.SetFocus(true, true);
    NUI.ToggleHud(false);
}

// Event from NUI when purchasing
mp.events.add('hairstyle:purchase', async (cost: number) => {
    try {
        const success = await mp.events.callRemoteProc('hairstyle:purchase', cost);
        if (success) {
            Chat.AddMessage(`Ai schimbat coafura pentru $${cost}.`, 'success');
            CloseHairstyleShop();
        } else {
            Chat.AddMessage(`Fonduri insuficiente! ($${cost})`, 'error');
            // Revert changes
            mp.events.callRemote('creation:loadClothes');
            CloseHairstyleShop();
        }
    } catch (e) {
        Chat.AddMessage('Eroare la procesarea tranzactiei.', 'error');
        CloseHairstyleShop();
    }
});

// Event from NUI when canceling
mp.events.add('hairstyle:close', () => {
    CloseHairstyleShop();
});

// Event from NUI when canceling without purchase - reload original appearance
mp.events.add('hairstyle:cancel', () => {
    // Reload clothes from server to restore original appearance
    mp.events.callRemote('Core:SetClothes');
    CloseHairstyleShop();
});

function CloseHairstyleShop() {
    destroyCamera();
    mp.players.local.freezePosition(false);
    NUI.SetFocus(false, false);
    NUI.ToggleHud(true);
    NUI.call('closeHairstyleShop');
}

// Local Preview Handlers (Instant feedback + Server Sync)
mp.events.add('hairstyle:previewHair', (drawable: number, texture: number) => {
    const player = mp.players.local;
    player.setComponentVariation(2, drawable, texture, 0);
    mp.events.callRemote('sv:updateComponent', 2, drawable, texture);
});

mp.events.add('hairstyle:previewHairColor', (primaryColor: number, highlightColor: number) => {
    const player = mp.players.local as any;
    if (player.setHairColor) {
        player.setHairColor(primaryColor, highlightColor);
    } else if (player.setHairColour) {
        player.setHairColour(primaryColor, highlightColor);
    }
    mp.events.callRemote('sv:updateHairColor', primaryColor, highlightColor);
});

mp.events.add('hairstyle:previewBeard', (style: number, opacity: number, color: number) => {
    const player = mp.players.local;
    player.setHeadOverlay(1, style, opacity, color, color);
    mp.events.callRemote('sv:updateAppearance', 1, style, opacity, color);
});

mp.events.add('hairstyle:previewEyebrows', (style: number, opacity: number, color: number) => {
    const player = mp.players.local;
    player.setHeadOverlay(2, style, opacity, color, color);
    mp.events.callRemote('sv:updateAppearance', 2, style, opacity, color);
});
