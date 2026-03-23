import { NUI } from "../nui/browser";
import { Core } from "../core";

// To toggle laptop
let laptopOpen = false;

// Delivery state
let deliveryActive = false;
let deliveryPed: PedMp | null = null;
let deliveryPos: Vector3 | null = null;
let deliveryTimeout: any = null;
let deliveryItem: string = '';

// Check interaction using interval
setInterval(() => {
    if (deliveryActive && deliveryPed && mp.peds.exists(deliveryPed)) {
        const pPos = mp.players.local.position;
        const dPos = deliveryPed.position;
        const dist = mp.game.system.vdist(pPos.x, pPos.y, pPos.z, dPos.x, dPos.y, dPos.z);
        if (dist <= 15.0) {
            mp.game.graphics.drawText("~w~[~g~E~w~] - Accepta item", [dPos.x, dPos.y, dPos.z + 1.0], {
                font: 4,
                color: [255, 255, 255, 255],
                scale: [0.4, 0.4],
                outline: true
            });

            if (dist <= 2.0 && mp.keys.isDown(69)) {
                // Key E
                acceptDelivery();
            }
        }
    }
}, 0);

const acceptDelivery = () => {
    if (!deliveryActive) return;
    deliveryActive = false;

    // Cleanup
    if (deliveryTimeout) clearTimeout(deliveryTimeout);
    if (deliveryPed && mp.peds.exists(deliveryPed)) {
        deliveryPed.destroy();
        deliveryPed = null;
    }
    mp.game.ui.setNewWaypoint(mp.players.local.position.x, mp.players.local.position.y); // Removes waypoint

    // Notify server
    mp.events.callRemote('Server:Laptop:FinishDelivery', deliveryItem);
};

mp.events.add('laptop:startDelivery', (item_id: string, x: number, y: number, z: number, heading: number) => {
    if (deliveryActive) return;
    deliveryActive = true;
    deliveryItem = item_id;
    deliveryPos = new mp.Vector3(x, y, z);

    // Get street name via native
    const getStreet = mp.game.pathfind.getStreetNameAtCoord(x, y, z);
    const streetName = mp.game.ui.getStreetNameFromHashKey(getStreet.streetName);

    // Set Map Waypoint
    mp.game.ui.setNewWaypoint(x, y);

    mp.events.callRemote('Server:Laptop:SendDeliveryMessage', streetName, JSON.stringify({ x, y, z }));

    // Wait slightly to make sure model loads
    const pedHash = mp.game.joaat('a_m_m_hasjew_01');
    mp.game.streaming.requestModel(pedHash);

    const spawnInterv = setInterval(() => {
        if (mp.game.streaming.hasModelLoaded(pedHash)) {
            clearInterval(spawnInterv);
            deliveryPed = mp.peds.new(pedHash, deliveryPos as Vector3, heading, mp.players.local.dimension);
        }
    }, 100);

    // 10 minutes timeout
    deliveryTimeout = setTimeout(() => {
        deliveryActive = false;
        if (deliveryPed && mp.peds.exists(deliveryPed)) {
            deliveryPed.destroy();
            deliveryPed = null;
        }
        mp.events.callRemote('Server:Laptop:DeliveryExpired');
    }, 10 * 60 * 1000);
});

mp.events.add('laptop:toggle', (itemsString: string, itemString: string) => {
    laptopOpen = !laptopOpen;

    if (laptopOpen) {
        let items = [];
        let laptopItem = null;
        try {
            if (itemsString) items = JSON.parse(itemsString);
            if (itemString) laptopItem = JSON.parse(itemString);
        } catch (e) { }

        NUI.SetFocus(true, true);
        NUI.call('laptop:show', {
            items,
            laptopItem
        });
        mp.events.call('ToggleHud', false);
    } else {
        NUI.SetFocus(false, false);
        NUI.call('laptop:hide');
        mp.events.call('ToggleHud', true);
    }
});

// Used from Vue Component when pressing Escape
mp.events.add('laptop:close', () => {
    if (!laptopOpen) return;
    laptopOpen = false;
    NUI.SetFocus(false, false);
    mp.events.call('ToggleHud', true);
});

// Emitted from Vue Component when a user tries to buy something
mp.events.add('laptop:buyBlackmarketItem', (itemId: string, laptopId?: number) => {
    // Forward to server to handle money check and give item
    mp.events.callRemote('Server:Laptop:BuyBlackmarketItem', itemId, laptopId);
});

// Emitted from Vue Component to sync mined coins
mp.events.add('laptop:syncCoins', (laptopId: number, coins: number) => {
    mp.events.callRemote('Server:Laptop:SyncCoins', laptopId, coins);
});

// Request Player Name for the Terminal UI
mp.events.add('CEF:RequestPlayerName', () => {
    // Basic fallback to local mp name if we don't have a character name fetcher
    mp.players.local.name ? NUI.call('laptop:updatePlayerName', mp.players.local.name) : null;
});
