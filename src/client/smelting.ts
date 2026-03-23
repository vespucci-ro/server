import { Keybinds } from './keybinds';
import { TextUI } from './nui/textui';
import { NUI } from './nui/browser';
import {
    SMELTING_INTERACT_RANGE,
    SMELTING_MARKER_RANGE,
    SMELTING_REFINERY_POSITION
} from '../shared/smelting_config';

let smeltingUiOpen = false;
let nearRefinery = false;

function getDistanceToRefinery() {
    const pos = mp.players.local.position;
    return mp.game.system.vdist(
        pos.x,
        pos.y,
        pos.z,
        SMELTING_REFINERY_POSITION.x,
        SMELTING_REFINERY_POSITION.y,
        SMELTING_REFINERY_POSITION.z
    );
}

function closeLocalSmeltingUi() {
    smeltingUiOpen = false;
    NUI.call('smelting:forceClose');
    NUI.SetFocus(false, false);
}

mp.events.add('render', () => {
    const distance = getDistanceToRefinery();

    mp.game.graphics.drawMarker(
        2,
        SMELTING_REFINERY_POSITION.x,
        SMELTING_REFINERY_POSITION.y,
        SMELTING_REFINERY_POSITION.z,
        0,
        0,
        0,
        180,
        0,
        0,
        0.28,
        0.28,
        0.28,
        255,
        120,
        40,
        190,
        true,
        false,
        2,
        false,
        null,
        null,
        false
    );

    nearRefinery = distance <= SMELTING_INTERACT_RANGE;

    if (smeltingUiOpen) {
        TextUI.Hide();
        return;
    }

    if (distance <= SMELTING_MARKER_RANGE) {

    } else {
        TextUI.Hide();
    }
});

Keybinds.register('INTERACT_SMELTING', true, () => {
    if (mp.gui.cursor.visible || smeltingUiOpen || !nearRefinery) return;
    mp.events.callRemote('smelting:open');
}, 0x45);

mp.events.add('smelting:open', (payload: string) => {
    smeltingUiOpen = true;
    NUI.call('smelting:open', payload);
    NUI.SetFocus(true, true);
});

mp.events.add('smelting:update', (payload: string) => {
    NUI.call('smelting:update', payload);
});

mp.events.add('smelting:started', (payload: string) => {
    NUI.call('smelting:started', payload);
});

mp.events.add('smelting:result', (payload: string) => {
    NUI.call('smelting:result', payload);
});

mp.events.add('smelting:start', (oreItem: string) => {
    if (!smeltingUiOpen) return;
    mp.events.callRemote('smelting:start', oreItem);
});

mp.events.add('smelting:close', () => {
    if (!smeltingUiOpen) return;

    closeLocalSmeltingUi();
    mp.events.callRemote('smelting:close');
});

mp.events.add('smelting:serverClose', () => {
    if (!smeltingUiOpen) return;
    closeLocalSmeltingUi();
});
