// Client-side Player List handler
import { Keybinds } from '@/keybinds';
import { NUI } from '@/nui/browser';

let isPlayerListOpen = false;
let lastToggleTime = 0;
const TOGGLE_DEBOUNCE = 300; // 300ms debounce

// Register F4 keybind to toggle player list
Keybinds.register('Player List', true, () => {
    const now = Date.now();
    if (now - lastToggleTime < TOGGLE_DEBOUNCE) {
        return; // Ignore rapid toggles
    }
    lastToggleTime = now;

    if (isPlayerListOpen) {
        closePlayerList();
    } else {
        // Request player list from server
        mp.events.callRemote('playerlist:request');
    }
}, 0x73, true); // F4 key

// Handle player list open from server
mp.events.add('playerlist:open', (dataJson: string) => {
    isPlayerListOpen = true;
    NUI.call('playerlist:open', dataJson);
});

// Handle player list close
mp.events.add('playerlist:close', () => {
    closePlayerList();
});

function closePlayerList() {
    if (!isPlayerListOpen) return;
    isPlayerListOpen = false;
    NUI.call('playerlist:close');
}

// Handle admin actions from CEF
mp.events.add('playerlist:adminAction', (action: string, targetId: number) => {
    mp.events.callRemote('playerlist:adminAction', action, targetId);
});

// Handle player details request from CEF
mp.events.add('playerlist:requestDetails', (playerId: number) => {
    mp.events.callRemote('playerlist:requestDetails', playerId);
});

// Handle player details response from server
mp.events.add('playerlist:showDetails', (detailsJson: string) => {
    NUI.call('playerlist:showDetails', detailsJson);
});
