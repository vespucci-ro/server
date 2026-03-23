import { Keybinds } from './keybinds';
import { NUI } from './nui/browser';
import { TextUI } from './nui/textui';
import {
    BLACKMARKET_SHOPS,
    BLACKMARKET_INTERACT_RANGE,
    BLACKMARKET_MARKER_RANGE,
} from '../shared/blackmarket_config';

let blackMarketOpen = false;
let nearBlackMarket = false;
let nearestBlackMarketShopId = '';

function getDistanceToBlackMarket() {
    const pos = mp.players.local.position;

    let nearest = Number.MAX_SAFE_INTEGER;
    let nearestShopId = '';

    for (const shop of BLACKMARKET_SHOPS) {
        const point = shop.position;
        const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, point.x, point.y, point.z);
        if (dist < nearest) {
            nearest = dist;
            nearestShopId = shop.id;
        }
    }

    nearestBlackMarketShopId = nearestShopId;

    return nearest;
}

function closeBlackMarketUi() {
    blackMarketOpen = false;
    NUI.call('blackmarket:forceClose');
    NUI.SetFocus(false, false);
}

mp.events.add('render', () => {
    const distance = getDistanceToBlackMarket();
    nearBlackMarket = distance <= BLACKMARKET_INTERACT_RANGE;

    for (const shop of BLACKMARKET_SHOPS) {
        const point = shop.position;
        const markerDistance = mp.game.system.vdist(
            mp.players.local.position.x,
            mp.players.local.position.y,
            mp.players.local.position.z,
            point.x,
            point.y,
            point.z
        );

        if (markerDistance > BLACKMARKET_MARKER_RANGE) continue;

        mp.game.graphics.drawMarker(
            2,
            point.x,
            point.y,
            point.z,
            0,
            0,
            0,
            180,
            0,
            0,
            0.33,
            0.33,
            0.33,
            180,
            20,
            20,
            210,
            true,
            false,
            2,
            false,
            null,
            null,
            false
        );
    }

    if (blackMarketOpen) {
        TextUI.Hide();
        return;
    }

    if (distance <= BLACKMARKET_MARKER_RANGE) {
    } else {
        TextUI.Hide();
    }
});

Keybinds.register('INTERACT_BLACKMARKET', true, () => {
    if (mp.gui.cursor.visible || blackMarketOpen || !nearBlackMarket || !nearestBlackMarketShopId) return;
    mp.events.callRemote('blackmarket:open', nearestBlackMarketShopId);
}, 0x45);

mp.events.add('blackmarket:open', (payload: string) => {
    blackMarketOpen = true;
    NUI.call('blackmarket:open', payload);
    NUI.SetFocus(true, true);
});

mp.events.add('blackmarket:result', (payload: string) => {
    NUI.call('blackmarket:result', payload);
});

mp.events.add('blackmarket:buy', (payload: string) => {
    mp.events.callRemote('blackmarket:buy', payload);
});

mp.events.add('blackmarket:close', () => {
    if (!blackMarketOpen) return;
    closeBlackMarketUi();
});
