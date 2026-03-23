import { NUI } from "@/nui/browser";
import { TextUI } from "@/nui/textui";
import { createCamera, destroyCamera } from "@/miscs/camera";
import { Chat } from "@/nui/chat";
import { blipManager } from "../index";
import { PlayerData } from '@/players/data';

const shops: { name: string; coord: [number, number, number] }[] = [
    { name: "Magazin Haine", coord: [1695.568359375, 4828.7114257813, 42.063140869141] },
    { name: "Magazin Haine", coord: [-712.215881, -155.352982, 37.4151268] },
    { name: "Magazin Haine", coord: [-1192.94495, -772.688965, 17.3255997] },
    { name: "Magazin Haine", coord: [428.084716796875, -800.3571166992188, 29.491138458251953] },
    { name: "Magazin Haine", coord: [-162.658, -303.397, 38.733] },
    { name: "Magazin Haine", coord: [75.95, -1392.891, 28.376] },
    { name: "Magazin Haine", coord: [-822.194, -1074.134, 10.328] },
    { name: "Magazin Haine", coord: [-1450.711, -236.83, 48.809] },
    { name: "Magazin Haine", coord: [4.254, 6512.813, 30.877] },
    { name: "Magazin Haine", coord: [615.18, 2762.933, 41.088] },
    { name: "Magazin Haine", coord: [1196.785, 2709.558, 37.222] },
    { name: "Magazin Haine", coord: [-3171.453, 1043.857, 19.863] },
    { name: "Magazin Haine", coord: [-1100.959, 2710.211, 18.107] },
    { name: "Magazin Haine", coord: [121.76, -224.6, 53.56] },
    { name: "Magazin Haine", coord: [-663.55004882812, 322.19396972656, 92.744300842285] },
    { name: "Magazin Haine", coord: [298.70059204102, -597.72766113281, 43.284507751465] },
    { name: "Magazin Haine", coord: [329.31210327148, 427.15618896484, 145.60592651367] },
    { name: "Magazin Haine", coord: [898.28045654297, -3129.5439453125, -97.123565673828] },
    { name: "Magazin Haine", coord: [447.5813293457, -995.27337646484, 35.062381744385] },
];

let inShopShape = false;
let costsMoney = true;

// Blips & Colshapes
mp.events.add('playerReady', () => {
    shops.forEach(shop => {
        blipManager.createBlip(
            shop.name,
            new mp.Vector3(shop.coord[0], shop.coord[1], shop.coord[2]),
            73,
            4,
            1,
            true
        );
    });
});

// Colshapes
shops.forEach(shop => {
    const colshape = mp.colshapes.newSphere(shop.coord[0], shop.coord[1], shop.coord[2], 2.0);
    (colshape as any).isClothingShop = true;
});

let inColShape = false;

mp.events.add('render', () => {
    if (inColShape) {
        TextUI.Show("E", "Apasa E pentru a accesa Magazinul de Haine");
    }
})

// Event Handlers for Proximity
mp.events.add('playerEnterColshape', (shape: any) => {
    if (shape.isClothingShop) {
        inShopShape = true;
        inColShape = true;
    }
});

mp.events.add('playerExitColshape', (shape: any) => {
    if (shape.isClothingShop) {
        inShopShape = false;
        inColShape = false;
    }
});

// Input Handler
mp.keys.bind(0x45, true, () => { // E Key
    if (inShopShape && !NUI.Focus) {
        OpenClothing(true);
    }
});

// Main Function to Open Shop
export function OpenClothing(shouldCostMoney: boolean) {
    costsMoney = shouldCostMoney;
    lastDrawable.component.clear();
    lastDrawable.prop.clear();
    createCamera(4); // View Whole Body

    // Camera has 84deg offset, so we rotate player to face it initially
    const h = mp.players.local.getHeading();
    mp.players.local.setHeading(h + 180);
    mp.players.local.freezePosition(true);

    // Collect valid clothing data for the current player model
    const player = mp.players.local;
    const clothingData: any[] = [];

    // Components to check (matching those in Vue)
    // 3: Torso, 4: Pants, 5: Bag, 6: Shoes, 7: Accessories, 8: Undershirt, 9: Body Armor, 10: Decals, 11: Tops
    const componentIds = [3, 4, 5, 6, 7, 8, 9, 10, 11];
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

    // Props to check
    // 0: Hat, 1: Glasses, 2: Ears, 6: Watches, 7: Bracelets
    const propIds = [0, 1, 2, 6, 7];
    propIds.forEach(id => {
        const currentDrawable = player.getPropIndex(id);
        const maxDrawable = player.getNumberOfPropDrawableVariations(id) - 1;

        // If no prop equipped (drawable is -1), max_texture should be 0
        const maxTexture = currentDrawable === -1 ? 0 : player.getNumberOfPropTextureVariations(id, currentDrawable) - 1;
        const currentTexture = currentDrawable === -1 ? 0 : player.getPropTextureIndex(id);

        clothingData.push({
            isProp: true,
            id: id,
            max_drawable: maxDrawable,
            current_drawable: currentDrawable,
            current_texture: currentTexture,
            max_texture: Math.max(0, maxTexture)
        });
    });

    // Determine gender
    const model = player.model;
    const isMale = model === mp.game.joaat("mp_m_freemode_01");
    const gender = isMale ? "male" : "female";
    const currentCash = PlayerData?.money?.cash ?? 0;

    NUI.call('showClothing', shouldCostMoney, JSON.stringify(clothingData), gender, "[]", currentCash);
    NUI.SetFocus(true, true);
    NUI.ToggleHud(false);
}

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
                shop.coord[2] + 1,
                0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
                255, 50, 81, 200,
                true, false, 2, false, null, null, false
            );
        }
    })
})

// Event from NUI when buying
mp.events.add('shop:buyClothing', async (cost: number, purchaseDataString: string) => {
    if (costsMoney && cost > 0) {
        try {
            const success = await mp.events.callRemoteProc('shop:purchaseClothing', cost, purchaseDataString);
            if (success) {
                Chat.AddMessage(`Ai cumparat haine in valoare de $${cost}.`, 'success');
                CloseClothing();
            } else {
                Chat.AddMessage(`Fonduri insuficiente! ($${cost})`, 'error');
                // Revert to server state
                mp.events.callRemote('creation:loadClothes');
                CloseClothing();
            }
        } catch (e) {
            Chat.AddMessage('Eroare la procesarea tranzactiei.', 'error');
            mp.events.callRemote('creation:loadClothes');
            CloseClothing();
        }
    } else {
        // Free or 0 cost
        await mp.events.callRemoteProc('shop:purchaseClothing', 0, purchaseDataString);
        Chat.AddMessage('Haine actualizate!', 'success');
        CloseClothing();
    }
});

export const lastDrawable = {
    component: new Map<number, number>(),
    prop: new Map<number, number>()
};

const refreshComponentTextureCount = (componentId: number, drawable: number) => {
    const player = mp.players.local;
    const maxTexture = mp.game.ped.getNumberOfTextureVariations(player.handle, componentId, drawable) - 1;
    NUI.call('updateMaxTexture', componentId, false, Math.max(0, maxTexture), drawable);
};

const refreshPropTextureCount = (propId: number, drawable: number) => {
    const player = mp.players.local;
    const maxTexture = mp.game.ped.getNumberOfPropTextureVariations(player.handle, propId, drawable) - 1;
    NUI.call('updateMaxTexture', propId, true, Math.max(0, maxTexture), drawable);
};

mp.events.add('shop:refreshTextureCount', (itemId: number, isProp: boolean, drawable: number) => {
    if (isProp) {
        if (drawable === -1) {
            lastDrawable.prop.set(itemId, -1);
            NUI.call('updateMaxTexture', itemId, true, 0, -1);
            return;
        }

        lastDrawable.prop.set(itemId, drawable);
        refreshPropTextureCount(itemId, drawable);
        return;
    }

    lastDrawable.component.set(itemId, drawable);
    refreshComponentTextureCount(itemId, drawable);
});

// Local Preview Handlers
mp.events.add('shop:updateComponent', (componentId: number, drawable: number, texture: number, palette: number = 0) => {
    const player = mp.players.local;
    player.setComponentVariation(componentId, drawable, texture, palette);
    mp.events.callRemote('sv:updateComponent', componentId, drawable, texture, palette);

    // Keep texture sliders synced in real-time for each drawable change.
    if (lastDrawable.component.get(componentId) !== drawable) {
        lastDrawable.component.set(componentId, drawable);
        refreshComponentTextureCount(componentId, drawable);
    }
});

mp.events.add('shop:updateProp', (propId: number, drawable: number, texture: number) => {
    const player = mp.players.local;
    if (drawable === -1) {
        player.clearProp(propId);
        mp.events.callRemote('sv:updateProp', propId, -1, 0);
        lastDrawable.prop.set(propId, -1);
        NUI.call('updateMaxTexture', propId, true, 0, -1);
        return;
    }

    player.setPropIndex(propId, drawable, texture, true);
    mp.events.callRemote('sv:updateProp', propId, drawable, texture);

    // Only update max texture if drawable changed
    if (lastDrawable.prop.get(propId) !== drawable) {
        lastDrawable.prop.set(propId, drawable);
        refreshPropTextureCount(propId, drawable);
    }
});


// Event from NUI when valid cancel
mp.events.add('clothing:close', () => {
    CloseClothing();
});

mp.events.add('clothingCanceled', () => {
    mp.events.callRemote('creation:loadClothes');
    CloseClothing();
});

function CloseClothing() {
    destroyCamera();
    mp.players.local.freezePosition(false);
    NUI.SetFocus(false, false);
    NUI.ToggleHud(true);
}

// Outfit Relay Events
mp.events.add('outfits:fetch', async () => {
    try {
        const outfits = await mp.events.callRemoteProc('outfits:fetch');
        NUI.call('outfits:set', JSON.stringify(outfits));
    } catch (e) {
        console.error('[OUTFITS] Error fetching outfits:', e);
    }
});

mp.events.add('outfits:save', async (name: string) => {
    try {
        const success = await mp.events.callRemoteProc('outfits:save', name);
        if (success) {
            const outfits = await mp.events.callRemoteProc('outfits:fetch');
            NUI.call('outfits:set', JSON.stringify(outfits));
        }
    } catch (e) {
        console.error('[OUTFITS] Error saving outfit:', e);
    }
});

mp.events.add('outfits:delete', async (name: string) => {
    try {
        const success = await mp.events.callRemoteProc('outfits:delete', name);
        if (success) {
            const outfits = await mp.events.callRemoteProc('outfits:fetch');
            NUI.call('outfits:set', JSON.stringify(outfits));
        }
    } catch (e) {
        console.error('[OUTFITS] Error deleting outfit:', e);
    }
});

mp.events.add('outfits:apply', (outfitJson: string) => {
    try {
        const outfit = JSON.parse(outfitJson);
        const clothingData = outfit.clothingData;
        const player = mp.players.local;

        if (clothingData.components) {
            clothingData.components.forEach((comp: any) => {
                player.setComponentVariation(comp.componentId, comp.drawable, comp.texture, comp.palette);
                mp.events.callRemote('sv:updateComponent', comp.componentId, comp.drawable, comp.texture, comp.palette);
            });
        }

        if (clothingData.props) {
            clothingData.props.forEach((prop: any) => {
                if (prop.drawable === -1) {
                    player.clearProp(prop.propId);
                    mp.events.callRemote('sv:updateProp', prop.propId, -1, 0);
                } else {
                    player.setPropIndex(prop.propId, prop.drawable, prop.texture, true);
                    mp.events.callRemote('sv:updateProp', prop.propId, prop.drawable, prop.texture);
                }
            });
        }

        // Notify UI to update previews with the current state
        const updatedData: any[] = [];
        const componentIds = [3, 4, 5, 6, 7, 8, 9, 10, 11];
        componentIds.forEach(id => {
            updatedData.push({
                isProp: false,
                id: id,
                current_drawable: player.getDrawableVariation(id),
                current_texture: player.getTextureVariation(id),
                max_texture: player.getNumberOfTextureVariations(id, player.getDrawableVariation(id)) - 1
            });
        });

        const propIds = [0, 1, 2, 6, 7];
        propIds.forEach(id => {
            const currentDrawable = player.getPropIndex(id);
            const maxTexture = currentDrawable === -1 ? 0 : player.getNumberOfPropTextureVariations(id, currentDrawable) - 1;
            updatedData.push({
                isProp: true,
                id: id,
                current_drawable: currentDrawable,
                current_texture: currentDrawable === -1 ? 0 : player.getPropTextureIndex(id),
                max_texture: Math.max(0, maxTexture)
            });
        });

        NUI.call('outfits:applied', JSON.stringify(updatedData));
    } catch (e) {
        console.error('[OUTFITS] Error applying outfit:', e);
    }
});

// Local Preview Handlers
