// Client-side Keybinds Menu handler
import { Keybinds } from '@/keybinds';
import { NUI } from '@/nui/browser';

let isKeybindsMenuOpen = false;

// Register F3 keybind to toggle keybinds menu
Keybinds.register('Keybinds Menu', true, () => {
    if (isKeybindsMenuOpen) {
        closeKeybindsMenu();
    } else {
        openKeybindsMenu();
    }
}, 0x72, false); // F3 key, don't show in menu

function openKeybindsMenu() {
    // Get all keybinds that should be shown in menu
    const keybindsToShow = [];

    for (const [action, callbacks] of Object.entries(Keybinds.registeredActions)) {
        if (callbacks.showInMenu) {
            const keyCode = Keybinds.currentKeybinds[action];
            const defaultKeyCode = Keybinds.defaultKeybinds[action];
            if (keyCode !== undefined) {
                keybindsToShow.push({
                    action,
                    keyCode,
                    defaultKeyCode,
                    important: callbacks.important
                });
            }
        }
    }

    // Sort by action name
    keybindsToShow.sort((a, b) => a.action.localeCompare(b.action));

    isKeybindsMenuOpen = true;
    NUI.call('keybindsSettings:open', JSON.stringify(keybindsToShow));
}

function closeKeybindsMenu() {
    isKeybindsMenuOpen = false;
    NUI.call('keybindsSettings:close');
}

// Close on ESC or when menu is closed from CEF
mp.events.add('keybindsSettings:close', () => {
    isKeybindsMenuOpen = false;
});

// Update the keybind natively
mp.events.add('keybinds:update', (action: string, newKeyCode: number) => {
    Keybinds.change(action, newKeyCode);
});

// Toggle important status
mp.events.add('keybinds:toggleImportant', (action: string) => {
    Keybinds.toggleImportant(action);
});

// Reset single keybind
mp.events.add('keybinds:reset', (action: string) => {
    Keybinds.reset(action);
});

// Reset ALL keybinds
mp.events.add('keybinds:resetAll', () => {
    Keybinds.reset();
});
