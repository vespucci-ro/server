import { NUI } from "@/nui/browser";
import { TextUI } from "@/nui/textui";
import { createCamera, destroyCamera } from "@/miscs/camera";
import { Chat } from "@/nui/chat";
import { blipManager } from "../index";
import { lastDrawable } from "./clothing";
import { PlayerData } from '@/players/data';

const shops: { name: string; coord: [number, number, number] }[] = [
    { name: "Magazin Masti", coord: [-1337.4632568359375, -1278.68994140625, 4.86142110824585] } // Demo position (Vespucci masks)
];

let inShopShape = false;
let costsMoney = true;

// Blips & Colshapes
mp.events.add('playerReady', () => {
    shops.forEach(shop => {
        blipManager.createBlip(
            shop.name,
            new mp.Vector3(shop.coord[0], shop.coord[1], shop.coord[2]),
            362, // Mask shop blip sprite
            4,
            1,
            true
        );
    });
});

// Colshapes
shops.forEach(shop => {
    const colshape = mp.colshapes.newSphere(shop.coord[0], shop.coord[1], shop.coord[2], 2.0);
    (colshape as any).isMaskShop = true;
});

// Event Handlers for Proximity
let inColShape = false;

mp.events.add('render', () => {
    if (inColShape) {
        TextUI.Show("E", "Apasa E pentru a accesa Magazinul de Masti");
    }
})

// Event Handlers for Proximity
mp.events.add('playerEnterColshape', (shape: any) => {
    if (shape.isMaskShop) {
        inShopShape = true;
        inColShape = true;
    }
});

mp.events.add('playerExitColshape', (shape: any) => {
    if (shape.isMaskShop) {
        inShopShape = false;
        inColShape = false;
    }
});


// Input Handler
mp.keys.bind(0x45, true, () => { // E Key
    if (inShopShape && !NUI.Focus) {
        OpenMasks(true);
    }
});

// Main Function to Open Shop
export async function OpenMasks(shouldCostMoney: boolean) {
    costsMoney = shouldCostMoney;
    lastDrawable.component.clear();
    lastDrawable.prop.clear();
    createCamera(4); // View Face/Head

    // Camera has 84deg offset, so we rotate player to face it initially
    const h = mp.players.local.getHeading();
    mp.players.local.setHeading(h + 180);
    mp.players.local.freezePosition(true);

    // Collect valid clothing data for the current player model
    const player = mp.players.local;
    const clothingData: any[] = [];

    // Only masks (componentId = 1)
    const componentIds = [1];
    componentIds.forEach(id => {
        clothingData.push({
            isProp: false,
            id: id,
            max_drawable: player.getNumberOfDrawableVariations(id) - 1,
            current_drawable: player.getDrawableVariation(id),
            current_texture: player.getTextureVariation(id),
            max_texture: player.getNumberOfTextureVariations(id, player.getDrawableVariation(id)) - 1
        });
    });

    // Determine gender
    const model = player.model;
    const isMale = model === mp.game.joaat("mp_m_freemode_01");
    const gender = isMale ? "male" : "female";

    // Extract current face features from server database natively
    let currentFeatures = Array(20).fill(25);
    try {
        const floatFeatures = await mp.events.callRemoteProc('sv:getFaceFeatures');
        if (floatFeatures && Array.isArray(floatFeatures)) {
            currentFeatures = floatFeatures.map((val: number) => Math.round(val * 25 + 25));
        }
    } catch (e) {
        console.error("Failed to fetch initial face features: ", e);
    }

    const currentCash = PlayerData?.money?.cash ?? 0;
    NUI.call('showMasks', shouldCostMoney, JSON.stringify(clothingData), gender, JSON.stringify(currentFeatures), currentCash);
    NUI.SetFocus(true, true);
    NUI.ToggleHud(false);
}

mp.events.add('render', () => {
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

// Event from NUI when buying masks (we reuse shop:purchaseClothing on server-side)
mp.events.add('shop:buyMasks', async (cost: number, purchaseDataString: string, newFeaturesJson: string | null) => {
    if (costsMoney && cost > 0) {
        try {
            const success = await mp.events.callRemoteProc('shop:purchaseClothing', cost, purchaseDataString);
            if (success) {
                if (newFeaturesJson && newFeaturesJson !== 'null') {
                    mp.events.callRemote('sv:saveMaskFeatures', newFeaturesJson);
                }
                Chat.AddMessage(`Ai cumparat masti in valoare de $${cost}.`, 'success');
                CloseMasks();
            } else {
                Chat.AddMessage(`Fonduri insuficiente! ($${cost})`, 'error');
                // Revert to server state
                mp.events.callRemote('creation:loadClothes');
                CloseMasks();
            }
        } catch (e) {
            Chat.AddMessage('Eroare la procesarea tranzactiei.', 'error');
            mp.events.callRemote('creation:loadClothes');
            CloseMasks();
        }
    } else {
        // Free or 0 cost
        await mp.events.callRemoteProc('shop:purchaseClothing', 0, purchaseDataString);
        if (newFeaturesJson && newFeaturesJson !== 'null') {
            mp.events.callRemote('sv:saveMaskFeatures', newFeaturesJson);
        }
        Chat.AddMessage('Masti/Trasaturi actualizate!', 'success');
        CloseMasks();
    }
});

mp.events.add('shop:updateFeature', (featureId: number, value: number) => {
    mp.events.callRemote('sv:updateFeature', featureId, value);
});

// Event from NUI when valid cancel
mp.events.add('maskShop:close', () => {
    CloseMasks();
});

mp.events.add('maskShopCanceled', () => {
    mp.events.callRemote('creation:loadClothes');
    CloseMasks();
});

function CloseMasks() {
    destroyCamera();
    mp.players.local.freezePosition(false);
    NUI.SetFocus(false, false);
    NUI.ToggleHud(true);
}
