import { NUI } from "@/nui/browser";
import { Chat } from "@/nui/chat";

interface KeybindCallbacks {
    onDown?: () => void;
    onUp?: () => void;
}

interface KeybindsModule {
    currentKeybinds: { [action: string]: number }; // action -> keyCode
    registeredActions: { [action: string]: KeybindCallbacks & { showInMenu: boolean, important: boolean } }; // action -> callbacks & meta
    boundNativeKeys: Map<number, { down?: () => void, up?: () => void }>; // keyCode -> native handlers
    defaultKeybinds: { [action: string]: number }; // action -> default keyCode

    register(action: string, isDown: boolean, callback: () => void, defaultKey?: number, showInMenu?: boolean, important?: boolean): void;
    change(action: string, newKeyCode: number): void;
    toggleImportant(action: string): void;
    unbind(action: string): void;
    reset(action?: string): void;
    getAll(): { [action: string]: number };
    get(action: string): number | undefined;
    save(): void;

    // Internal methods
    rebindAll(): void;
    updateHud(): void;
    setFocussed(focused: boolean): void;
    isFocussed?: boolean;
}

export const Keybinds: KeybindsModule = {
    currentKeybinds: {},
    registeredActions: {},
    boundNativeKeys: new Map(),
    defaultKeybinds: {},
    isFocussed: false,

    register(action: string, isDown: boolean, callback: () => void, defaultKey?: number, showInMenu?: boolean, important?: boolean) {
        if (!this.registeredActions[action]) {
            this.registeredActions[action] = { showInMenu: true, important: false } as any;
        }

        if (isDown) {
            this.registeredActions[action].onDown = callback;
        } else {
            this.registeredActions[action].onUp = callback;
        }

        if (showInMenu !== undefined) {
            this.registeredActions[action].showInMenu = showInMenu;
        } else if (this.registeredActions[action].showInMenu === undefined) {
            this.registeredActions[action].showInMenu = false;
        }

        if (important !== undefined) {
            this.registeredActions[action].important = important;
        }

        if (defaultKey !== undefined && this.defaultKeybinds[action] === undefined) {
            this.defaultKeybinds[action] = defaultKey;
        }
    },

    change(action: string, newKeyCode: number) {
        console.log(`[KEYBINDS] Changing ${action} to key ${newKeyCode}`);
        this.currentKeybinds[action] = newKeyCode;

        // Rebuild all binds so actions grouped on the same key are properly mapped
        this.rebindAll();
        this.save();
        this.updateHud();
    },

    toggleImportant(action: string) {
        if (this.registeredActions[action]) {
            this.registeredActions[action].important = !this.registeredActions[action].important;
            this.updateHud();

            // Collect all important actions to save
            const importantActions = Object.entries(this.registeredActions)
                .filter(([_, meta]) => meta.important)
                .map(([name, _]) => name);

            mp.events.callRemote('Keybinds:SaveImportant', JSON.stringify(importantActions));
        }
    },

    unbind(action: string) {
        console.log(`[KEYBINDS] Unbinding ${action}`);

        if (this.currentKeybinds[action] !== undefined) {
            delete this.currentKeybinds[action];

            // Rebuild all binds to cleanly remove the action
            this.rebindAll();
            this.save();
            this.updateHud();
        }
    },

    reset(action?: string) {
        console.log(`[KEYBINDS] Resetting ${action || 'all keybinds'}`);
        mp.events.callRemote('Keybinds:Reset', action);
    },

    getAll() {
        return { ...this.currentKeybinds };
    },

    get(action: string) {
        return this.currentKeybinds[action];
    },

    save() {
        mp.events.callRemote('Keybinds:Save', JSON.stringify(this.currentKeybinds));
    },

    rebindAll() {
        // 1. Cleanly unbind all existing native keys using their exact function references
        this.boundNativeKeys.forEach((handlers, keyCode) => {
            if (handlers.down) mp.keys.unbind(keyCode, true, handlers.down);
            if (handlers.up) mp.keys.unbind(keyCode, false, handlers.up);
        });
        this.boundNativeKeys.clear();

        // 2. Group actions by keyCode
        const keysToActions = new Map<number, Set<string>>();
        for (const [action, keyCode] of Object.entries(this.currentKeybinds)) {
            if (!keysToActions.has(keyCode)) {
                keysToActions.set(keyCode, new Set());
            }
            keysToActions.get(keyCode)!.add(action);
        }

        // 3. Create ONE native bind per keyCode that handles all grouped actions
        keysToActions.forEach((actions, keyCode) => {
            const downHandler = () => {
                if (Chat.IsOpen || NUI.Focus || this.isFocussed) return;
                actions.forEach(action => {
                    const callbacks = this.registeredActions[action];
                    if (callbacks && callbacks.onDown) callbacks.onDown();
                });
            };

            const upHandler = () => {
                if (Chat.IsOpen || NUI.Focus || this.isFocussed) return;
                actions.forEach(action => {
                    const callbacks = this.registeredActions[action];
                    if (callbacks && callbacks.onUp) callbacks.onUp();
                });
            };

            mp.keys.bind(keyCode, true, downHandler);
            mp.keys.bind(keyCode, false, upHandler);

            // Store the handlers so we can cleanly unbind them later
            this.boundNativeKeys.set(keyCode, { down: downHandler, up: upHandler });
        });
    },

    updateHud() {
        const importantKeybinds = [];
        const getKeyName = (keyCode: number) => {
            // Simplified name mapping just for HUD
            const names: { [k: number]: string } = { 13: 'ENT', 16: 'SHFT', 17: 'CTRL', 18: 'ALT', 32: 'SPC', 8: 'BCK' };
            if (keyCode >= 112 && keyCode <= 123) return `F${keyCode - 111}`;
            if (keyCode >= 48 && keyCode <= 57) return String.fromCharCode(keyCode);
            if (keyCode >= 65 && keyCode <= 90) return String.fromCharCode(keyCode);
            return names[keyCode] || `K${keyCode}`;
        };

        for (const [action, meta] of Object.entries(this.registeredActions)) {
            if (meta.important) {
                const keyCode = this.currentKeybinds[action];
                if (keyCode !== undefined) {
                    importantKeybinds.push({
                        text: action,
                        key: getKeyName(keyCode)
                    });
                }
            }
        }

        NUI.call('Hud:UpdateKeybinds', JSON.stringify(importantKeybinds));
    },

    setFocussed(focused: boolean) {
        this.isFocussed = focused;
    }
};

// Load keybinds when player is ready
mp.events.add("Core:PlayerReady", () => {
    console.log('[KEYBINDS] Player ready, loading keybinds...');
    mp.events.callRemote('Keybinds:Load');
});

// Receive keybinds from server
mp.events.add('Keybinds:Set', (keybindsJson: string) => {
    console.log('[KEYBINDS] Received keybinds from server');
    const keybinds = JSON.parse(keybindsJson);

    let hasNewDefaults = false;

    // Merge with registered default keybinds
    for (const [action, defaultKey] of Object.entries(Keybinds.defaultKeybinds)) {
        if (keybinds[action] === undefined) {
            keybinds[action] = defaultKey;
            hasNewDefaults = true;
        }
    }

    Keybinds.currentKeybinds = keybinds;
    Keybinds.rebindAll();

    // Save merged keybinds if we added new defaults
    if (hasNewDefaults) {
        console.log('[KEYBINDS] Saving new default keybinds to database');
        Keybinds.save();
    }

    console.log('[KEYBINDS] Loaded keybinds:', keybinds);
});