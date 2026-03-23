import { NUI } from "@/nui/browser";
import { TextUI } from "@/nui/textui";
import { createCamera, destroyCamera } from "@/miscs/camera";
import { Chat } from "@/nui/chat";
import { blipManager } from "../index";

const shops: { name: string; coord: [number, number, number] }[] = [
    { name: "Salon Tatuaje", coord: [1322.6, -1651.9, 52.2] }, // El Burro Heights
    { name: "Salon Tatuaje", coord: [-1153.6, -1425.6, 4.9] }, // Vinewood
    { name: "Salon Tatuaje", coord: [322.2, 180.4, 103.5] }, // Downtown Vinewood
    { name: "Salon Tatuaje", coord: [-3170.0, 1075.0, 20.8] }, // Vespucci
    { name: "Salon Tatuaje", coord: [186.4, 6500.5, 31.9] } // Paleto Bay
];

let inShopShape = false;

mp.events.add('playerReady', () => {
    shops.forEach(shop => {
        blipManager.createBlip(
            shop.name,
            new mp.Vector3(shop.coord[0], shop.coord[1], shop.coord[2]),
            75, // Tattoo Marker blip id
            1,
            0.8,
            true
        );
    });
});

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
    });
});

// Colshapes
shops.forEach(shop => {
    const colshape = mp.colshapes.newSphere(shop.coord[0], shop.coord[1], shop.coord[2], 2.0);
    (colshape as any).isTattooShop = true;
});

let inColShape = false;

// Event Handlers for Proximity
mp.events.add('render', () => {
    if (inColShape) {
        TextUI.Show("E", "Apasa E pentru a accesa Salonul de Tatuaje");
    }
})

// Event Handlers for Proximity
mp.events.add('playerEnterColshape', (shape: any) => {
    if (shape.isTattooShop) {
        inShopShape = true;
        inColShape = true;
    }
});

mp.events.add('playerExitColshape', (shape: any) => {
    if (shape.isTattooShop) {
        inShopShape = false;
        inColShape = false;
    }
});


// Session-based clothing save
const sessionClothes = new Map<number, { drawable: number, texture: number, palette: number }>();

// Input Handler
mp.keys.bind(0x45, true, () => {
    if (inShopShape && !NUI.Focus) {
        OpenTattooShop();
    }
});

export async function OpenTattooShop() {
    const player = mp.players.local;

    // Save current outfit for the session
    sessionClothes.clear();
    const components = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // Core clothing slots
    components.forEach(id => {
        sessionClothes.set(id, {
            drawable: player.getDrawableVariation(id),
            texture: player.getTextureVariation(id),
            palette: player.getPaletteVariation(id)
        });
    });

    createCamera(0); // Optional: change focus to body, but for tattoos leaving default works 

    const h = mp.players.local.getHeading();
    mp.players.local.setHeading(h + 180);
    mp.players.local.freezePosition(true);

    const genderHash = mp.players.local.model;

    // Send the actual hash model
    NUI.call('showTattooShop', genderHash);
    NUI.SetFocus(true, true);
    NUI.ToggleHud(false);
}

function CloseTattooShop() {
    // Restore the session outfit
    sessionClothes.forEach((data, id) => {
        mp.events.callRemote("sv:updateComponent", id, data.drawable, data.texture, data.palette);
    });
    sessionClothes.clear();

    destroyCamera();
    mp.players.local.freezePosition(false);
    NUI.SetFocus(false, false);
    NUI.ToggleHud(true);
    NUI.call('hideTattooShop');
}

mp.events.add('tattoo:purchase', async (tattoosJson: string, cost: number) => {
    try {
        const success = await mp.events.callRemoteProc('tattoo:purchase', tattoosJson, cost);
        if (success) {
            Chat.AddMessage(`Ai cumparat tatuajele dorite pentru $${cost}.`, 'success');
            CloseTattooShop();
        } else {
            Chat.AddMessage(`Fonduri insuficiente! ($${cost})`, 'error');
            mp.events.callRemote('tattoo:reload');
            CloseTattooShop();
        }
    } catch (e) {
        Chat.AddMessage('Eroare la procesarea tranzactiei.', 'error');
        CloseTattooShop();
    }
});

// Cancel handles reload from server
mp.events.add('tattoo:cancel', () => {
    mp.events.callRemote('tattoo:reload');
    CloseTattooShop();
});

// Local Preview
mp.events.add('tattoo:preview', (payloadStr: string, zoneStr?: string) => {
    const payload = JSON.parse(payloadStr);

    mp.events.callRemote('tattoo:previewApply', JSON.stringify(payload));

    // Restore all core components to their session state first
    sessionClothes.forEach((data, id) => {
        mp.events.callRemote("sv:updateComponent", id, data.drawable, data.texture, data.palette);
    });

    if (zoneStr) {
        if (zoneStr === 'Torso') {
            mp.events.callRemote("sv:updateComponent", 11, 15, 0); // Tops
            mp.events.callRemote("sv:updateComponent", 8, 15, 0);  // Undershirt
            mp.events.callRemote("sv:updateComponent", 3, 15, 0);  // Torso
        } else if (zoneStr === 'Left Arm' || zoneStr === 'Right Arm') {
            mp.events.callRemote("sv:updateComponent", 11, 15, 0);
            mp.events.callRemote("sv:updateComponent", 3, 15, 0);
        } else if (zoneStr === 'Left Leg' || zoneStr === 'Right Leg') {
            mp.events.callRemote("sv:updateComponent", 4, 14, 0); // Legs - 14 is naked legs for most models
        }
    }
});

// Camera controls
mp.events.add('tattoo:zoomCamera', (delta: number) => {
    mp.events.call('adjustCameraZoom', delta);
});

mp.events.add('tattoo:rotateCamera', (deltaX: number) => {
    const speed = 0.5;
    mp.players.local.setHeading(mp.players.local.getHeading() - deltaX * speed);
});

mp.events.add('tattoo:adjustCameraHeight', (deltaY: number) => {
    mp.events.call('moveCameraVertical', deltaY);
});
