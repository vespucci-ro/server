import { NUI } from "@/nui/browser";
import { Keybinds } from "@/keybinds";
import { Notifications } from '@/nui/notifications';
import { PlayerData } from '@/players/data';

// --- Type Definitions for Intellisense ---

export interface RadialMenuItem {
    /** Unique identifier for the item in the menu */
    id: string;
    /** The display title of the item */
    title: string;
    /** Optional description (unused in current Vue implementation but reserved) */
    description?: string;
    /** FontAwesome icon class (e.g., 'fa-car' or 'fas fa-car') */
    icon: string;
    /** Callback function to execute when the item is selected */
    action?: (menu: RadialMenuInstance) => void;
    /** If true, clicking this item will NOT keep the menu open. Defaults to closing menu. */
    keepOpen?: boolean;
    /** Optional submenu to open when clicked (alternative to action) */
    submenu?: RadialMenuDefinition;
}

export interface RadialMenuDefinition {
    /** Unique identifier for the menu */
    id: string;
    /** Title of the menu (displayed in center?) */
    title?: string;
    /** Subtitle of the menu */
    subtitle?: string;
    /** Array of items in this menu */
    items: RadialMenuItem[];
    /** Callback executed when this menu is opened */
    onOpen?: () => void;
    /** Callback executed when this menu is closed */
    onClose?: () => void;
}

/**
 * Public API for interaction with an active Radial Menu instance.
 */
export interface RadialMenuInstance {
    /** Close the entire radial menu */
    close: () => void;
    /** Navigate back to the previous menu (if any) */
    back: () => void;
    /** Open a specific submenu (must be registered or defined) */
    openSubmenu: (menu: RadialMenuDefinition) => void;
    /** Refresh/Redraw the current menu items */
    refresh: () => void;
}

// --- Internal State ---

const parseVehicleWindowState = (value: any): boolean => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
        if (normalized === 'false' || normalized === '0' || normalized === 'no' || normalized === '') return false;
    }
    return Boolean(value);
};

const setVehicleWindowDownState = (vehicle: VehicleMp, windowIndex: number, isDown: boolean) => {
    if (isDown) {
        vehicle.rollDownWindow(windowIndex);
    } else {
        vehicle.rollUpWindow(windowIndex);
    }

    mp.events.callRemote('vehicle:setVariable', vehicle.remoteId, `window_${windowIndex}_down`, isDown);
};

const toggleVehicleWindow = (vehicle: VehicleMp, windowIndex: number) => {
    const current = parseVehicleWindowState(vehicle.getVariable(`window_${windowIndex}_down`));
    const next = !current;
    setVehicleWindowDownState(vehicle, windowIndex, next);
    return next;
};

const setAllVehicleWindows = (vehicle: VehicleMp, isDown: boolean) => {
    for (let i = 0; i < 4; i++) {
        setVehicleWindowDownState(vehicle, i, isDown);
    }
};

const normalizeFactionName = (value: any): string => {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();
};

const hasLocalPoliceHint = (): boolean => {
    const factionCandidates = [
        PlayerData?.factionName,
        PlayerData?.faction,
        PlayerData?.faction_name,
        PlayerData?.job,
        PlayerData?.jobName,
        PlayerData?.department
    ];

    return factionCandidates.some((entry) => normalizeFactionName(entry).includes('politia romana'));
};

let cachedPoliceStatus = false;
let cachedPoliceStatusUntil = 0;

const canUsePoliceRadialActions = async (): Promise<boolean> => {
    if (hasLocalPoliceHint()) {
        cachedPoliceStatus = true;
        cachedPoliceStatusUntil = Date.now() + 3000;
        return true;
    }

    if (Date.now() < cachedPoliceStatusUntil) {
        return cachedPoliceStatus;
    }

    try {
        const raw = await mp.events.callRemoteProc('inventory:isPoliceOfficer');
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        cachedPoliceStatus = Boolean(parsed?.isPolice);
    } catch {
        cachedPoliceStatus = false;
    }

    cachedPoliceStatusUntil = Date.now() + 3000;
    return cachedPoliceStatus;
};

class RadialMenuController {
    private menus: Map<string, RadialMenuDefinition> = new Map();
    private activeMenuStack: string[] = [];
    private isVisible: boolean = false;
    private currentMenuId: string | null = null;

    public get ActiveMenuId() { return this.currentMenuId; }

    constructor() {
        mp.events.add('radialItemSelected', (menuId: string, itemId: string) => this.handleSelection(menuId, itemId));
        mp.events.add('radialBackRequested', () => this.goBack());
        mp.events.add('radialCloseRequested', () => this.close());
    }

    /**
     * Registers a menu definition.
     * @param menu The menu definition object
     */
    public registerMenu(menu: RadialMenuDefinition): void {
        this.menus.set(menu.id, menu);

        // Send creation payload to UI
        NUI.call('radial:message', {
            type: 'createMenu',
            menuId: menu.id,
            title: menu.title,
            subtitle: menu.subtitle
        });

        // Add items
        this.syncItems(menu);
    }

    /**
     * Updates an existing menu's items.
     * @param menuId The ID of the menu to update
     * @param items New list of items
     */
    public updateItems(menuId: string, items: RadialMenuItem[]): void {
        const menu = this.menus.get(menuId);
        if (menu) {
            menu.items = items;
            this.syncItems(menu);
        }
    }

    private syncItems(menu: RadialMenuDefinition) {
        // Clear existing in UI
        NUI.call('radial:message', { type: 'clearMenu', menuId: menu.id });

        // Add new items
        menu.items.forEach(item => {
            NUI.call('radial:message', {
                type: 'addMenuItem',
                menuId: menu.id,
                itemId: item.id,
                title: item.title,
                description: item.description,
                itemType: 'button',
                icon: item.icon
            });
        });
    }

    /**
     * Opens a registered menu by ID.
     * @param menuId The ID of the menu to open.
     */
    public open(menuId: string): void {
        const menu = this.menus.get(menuId);
        if (!menu) {
            console.error(`[RadialMenu] Menu definition not found: ${menuId}`);
            return;
        }

        this.activeMenuStack = [menuId];
        this.currentMenuId = menuId;
        this.isVisible = true;

        // mp.gui.cursor.visible = true; // Handled by NUI.SetFocus
        NUI.SetFocus(true, true);
        Keybinds.setFocussed(true);

        // Force Sync to Ensure UI has it (fixes startup race condition)
        NUI.call('radial:message', {
            type: 'createMenu',
            menuId: menu.id,
            title: menu.title,
            subtitle: menu.subtitle
        });
        this.syncItems(menu);

        NUI.call('radial:message', {
            type: 'openMenu',
            menuId: menuId,
            canGoBack: false
        });

        if (menu.onOpen) menu.onOpen();
    }

    /**
     * Closes the radial menu.
     */
    public close(): void {
        console.log('[RadialMenu] Close requested. Current visible state:', this.isVisible);
        // if (!this.isVisible) return; // Allow force close cleanup even if we think it's closed

        this.isVisible = false;
        this.activeMenuStack = [];
        this.currentMenuId = null;

        // mp.gui.cursor.visible = false; // Handled by NUI.SetFocus
        NUI.SetFocus(false, false);
        Keybinds.setFocussed(false);

        NUI.call('radial:message', { type: 'closeMenu' });
    }

    /**
     * Navigate to a submenu (internal or external definition).
     */
    private navigateTo(menu: RadialMenuDefinition) {
        if (!this.menus.has(menu.id)) {
            this.registerMenu(menu);
        }

        this.activeMenuStack.push(menu.id);
        this.currentMenuId = menu.id;

        // Force Sync items to UI
        NUI.call('radial:message', {
            type: 'createMenu',
            menuId: menu.id,
            title: menu.title,
            subtitle: menu.subtitle
        });
        this.syncItems(menu);

        NUI.call('radial:message', {
            type: 'navigateToMenu',
            menuId: menu.id,
            canGoBack: true
        });

        if (menu.onOpen) menu.onOpen();
    }

    public goBack(): void {
        if (this.activeMenuStack.length <= 1) {
            this.close();
            return;
        }

        this.activeMenuStack.pop();
        const prevId = this.activeMenuStack[this.activeMenuStack.length - 1];
        this.currentMenuId = prevId;

        NUI.call('radial:message', {
            type: 'navigateToMenu',
            menuId: prevId,
            canGoBack: this.activeMenuStack.length > 1
        });
    }

    private handleSelection(menuId: string, itemId: string) {
        const menu = this.menus.get(menuId);
        if (!menu) return;

        const item = menu.items.find(i => i.id === itemId);
        if (!item) return;

        // Perform action
        if (item.action) {
            item.action({
                close: () => this.close(),
                back: () => this.goBack(),
                openSubmenu: (def) => this.navigateTo(def),
                refresh: () => this.syncItems(menu)
            });
        }

        // Navigate to submenu if defined
        if (item.submenu) {
            this.navigateTo(item.submenu);
            return; // Don't close if opening submenu
        }

        // Handle keepOpen
        if (!item.keepOpen && !item.submenu) {
            this.close();
        }
    }
}

export const RadialMenu = new RadialMenuController();

// --- Demo / Example Implementation ---

// Example: Vehicle Control Menu
const VehicleMenuDef: RadialMenuDefinition = {
    id: 'vehicle_main',
    title: 'Control Vehicul',
    items: [
        {
            id: 'engine',
            title: 'Motor',
            icon: 'fa-power-off',
            action: async () => {
                const vehicle = mp.players.local.vehicle;
                if (!vehicle) return;

                try {
                    const result: any = await mp.events.callRemoteProc('vehicle:toggleEngine');
                    if (result) {
                        const type = result.message.includes('Pornit') || result.message.includes('ON') ? 'success' : 'info';
                    }
                } catch { Notifications.show('error', 'Sistem', "Eroare de server"); }
            },
            keepOpen: true
        },
        {
            id: 'lock',
            title: 'Închide/Deschide',
            icon: 'fa-lock',
            action: async () => {
                try {
                    const result: any = await mp.events.callRemoteProc('vehicle:toggleLock');
                    if (result) {
                        if (result.success) {
                            Notifications.show('success', 'Vehicul', result.message);
                        } else {
                            Notifications.show('error', 'Vehicul', result.message);
                        }
                    }
                } catch { Notifications.show('error', 'Vehicul', "Eroare de server"); }
            },
            keepOpen: true
        },
        {
            id: 'doors',
            title: 'Uși',
            icon: 'fa-door-open',
            submenu: {
                id: 'vehicle_doors',
                title: 'Control Uși',
                items: [
                    {
                        id: 'door_lf',
                        title: 'Față Stânga',
                        icon: 'fa-door-open',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(0);
                                if (angle > 0.1) {
                                    v.setDoorShut(0, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Față Stânga a fost închisă');
                                } else {
                                    v.setDoorOpen(0, false, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Față Stânga a fost deschisă');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_rf',
                        title: 'Față Dreapta',
                        icon: 'fa-door-open',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(1);
                                if (angle > 0.1) {
                                    v.setDoorShut(1, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Față Dreapta a fost închisă');
                                } else {
                                    v.setDoorOpen(1, false, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Față Dreapta a fost deschisă');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_lr',
                        title: 'Spate Stânga',
                        icon: 'fa-door-open',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(2);
                                if (angle > 0.1) {
                                    v.setDoorShut(2, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Spate Stânga a fost închisă');
                                } else {
                                    v.setDoorOpen(2, false, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Spate Stânga a fost deschisă');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_rr',
                        title: 'Spate Dreapta',
                        icon: 'fa-door-open',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(3);
                                if (angle > 0.1) {
                                    v.setDoorShut(3, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Spate Dreapta a fost închisă');
                                } else {
                                    v.setDoorOpen(3, false, false);
                                    Notifications.show('success', 'Ușă', 'Ușa Spate Dreapta a fost deschisă');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_hood',
                        title: 'Capotă',
                        icon: 'fa-car',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(4);
                                if (angle > 0.1) {
                                    v.setDoorShut(4, false);
                                    Notifications.show('success', 'Ușă', 'Capota a fost închisă');
                                } else {
                                    v.setDoorOpen(4, false, false);
                                    Notifications.show('success', 'Ușă', 'Capota a fost deschisă');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_trunk',
                        title: 'Portbagaj',
                        icon: 'fa-box-open',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const angle = v.getDoorAngleRatio(5);
                                if (angle > 0.1) {
                                    v.setDoorShut(5, false);
                                    Notifications.show('success', 'Ușă', 'Portbagajul a fost închis');
                                } else {
                                    v.setDoorOpen(5, false, false);
                                    Notifications.show('success', 'Ușă', 'Portbagajul a fost deschis');
                                }
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'door_open_all',
                        title: 'Deschide Tot',
                        icon: 'fa-door-open',
                        action: () => {
                            const veh = mp.players.local.vehicle;
                            if (veh) {
                                for (let i = 0; i < 6; i++) veh.setDoorOpen(i, false, false);
                                Notifications.show('success', 'Ușă', 'Toate ușile au fost deschise');
                            }
                        },
                        keepOpen: true
                    }
                ]
            }
        },
        {
            id: 'windows',
            title: 'Geamuri',
            icon: 'fa-window-maximize',
            submenu: {
                id: 'vehicle_windows',
                title: 'Control Geamuri',
                items: [
                    {
                        id: 'win_lf',
                        title: 'Față Stânga',
                        icon: 'fa-window-maximize',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isDown = toggleVehicleWindow(v, 0);
                                Notifications.show('success', 'Geam', isDown ? 'Geam Față Stânga Coborât' : 'Geam Față Stânga Ridicat');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'win_rf',
                        title: 'Față Dreapta',
                        icon: 'fa-window-maximize',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isDown = toggleVehicleWindow(v, 1);
                                Notifications.show('success', 'Geam', isDown ? 'Geam Față Dreapta Coborât' : 'Geam Față Dreapta Ridicat');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'win_lr',
                        title: 'Spate Stânga',
                        icon: 'fa-window-maximize',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isDown = toggleVehicleWindow(v, 2);
                                Notifications.show('success', 'Geam', isDown ? 'Geam Spate Stânga Coborât' : 'Geam Spate Stânga Ridicat');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'win_rr',
                        title: 'Spate Dreapta',
                        icon: 'fa-window-maximize',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isDown = toggleVehicleWindow(v, 3);
                                Notifications.show('success', 'Geam', isDown ? 'Geam Spate Dreapta Coborât' : 'Geam Spate Dreapta Ridicat');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'win_all_down',
                        title: 'Toate Jos',
                        icon: 'fa-arrow-down',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                setAllVehicleWindows(v, true);
                                Notifications.show('success', 'Geam', 'Toate Geamurile Coborâte');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'win_all_up',
                        title: 'Toate Sus',
                        icon: 'fa-arrow-up',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                setAllVehicleWindows(v, false);
                                Notifications.show('success', 'Geam', 'Toate Geamurile Ridicate');
                            }
                        },
                        keepOpen: true
                    }
                ]
            }
        },
        {
            id: 'lights',
            title: 'Lumini',
            icon: 'fa-lightbulb',
            submenu: {
                id: 'vehicle_lights',
                title: 'Control Lumini',
                items: [
                    {
                        id: 'lights_toggle',
                        title: 'Faruri',
                        icon: 'fa-lightbulb',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const currentState = mp.game.invoke('0x1FD09E7390A74D54', v.handle);
                                const newState = currentState === 2 ? 0 : 2;
                                v.setLights(newState);
                                Notifications.show(newState === 2 ? 'success' : 'info', 'Lumini', newState === 2 ? 'Faruri Aprinse' : 'Faruri Stinse');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'neon_toggle',
                        title: 'Neon',
                        icon: 'fa-sun',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isEnabled = v.isNeonLightEnabled(0);
                                for (let i = 0; i < 4; i++) {
                                    v.setNeonLightEnabled(i, !isEnabled);
                                }
                                Notifications.show(isEnabled ? 'info' : 'success', 'Neon', isEnabled ? 'Neon Off' : 'Neon On');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'interior_light',
                        title: 'Lumină Interior',
                        icon: 'fa-light-ceiling',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const currentState = v.getVariable('interiorLightOn') || false;
                                v.setInteriorlight(!currentState);
                                mp.events.callRemote('vehicle:setVariable', v.remoteId, 'interiorLightOn', !currentState);
                                Notifications.show(!currentState ? 'success' : 'info', 'Interior', !currentState ? 'Lumină Interior Aprinsă' : 'Lumină Interior Stinsă');
                            }
                        },
                        keepOpen: true
                    },
                    {
                        id: 'hazard_lights',
                        title: 'Avarii',
                        icon: 'fa-triangle-exclamation',
                        action: () => {
                            const v = mp.players.local.vehicle;
                            if (v) {
                                const isOn = v.getVariable('hazardLightsOn') || false;
                                v.setIndicatorLights(0, !isOn);
                                v.setIndicatorLights(1, !isOn);
                                mp.events.callRemote('vehicle:setVariable', v.remoteId, 'hazardLightsOn', !isOn);
                                Notifications.show(!isOn ? 'success' : 'info', 'Avarii', !isOn ? 'Lumini Avarii Aprinse' : 'Lumini Avarii Stinse');
                            }
                        },
                        keepOpen: true
                    }
                ]
            }
        },
        {
            id: 'extras',
            title: 'Extra',
            icon: 'fa-sliders',
            submenu: {
                id: 'vehicle_extras',
                title: 'Extra Vehicul',
                items: [
                    {
                        id: 'seatbelt',
                        title: 'Centură',
                        icon: 'fa-user-shield',
                        action: () => {
                            mp.events.call('client:toggleSeatbelt');
                        },
                        keepOpen: true
                    }
                ]
            }
        }
    ]
};

// Register the menu immediately (or lazily)
RadialMenu.registerMenu(VehicleMenuDef);

// --- Render Loop: 'G' Indicator ---
// --- Render Loop: 'G' Indicator ---
mp.events.add('render', () => {
    try {
        const player = mp.players.local;
        if (!player) return;
        if (player.vehicle) return; // Don't show if in vehicle
        if (mp.gui.cursor.visible) return; // Don't show if cursor is visible (menu open)

        const pos = player.position;
        let nearestVeh: VehicleMp | null = null;
        let minDist = 3.0;

        // mp.vehicles.forEachInStreamRange((veh) => {
        //     const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, veh.position.x, veh.position.y, veh.position.z);
        //     if (dist < minDist) {
        //         minDist = dist;
        //         nearestVeh = veh;
        //     }
        // });

        mp.vehicles.streamed.forEach((veh) => {
            const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, veh.position.x, veh.position.y, veh.position.z);
            if (dist < minDist) {
                minDist = dist;
                nearestVeh = veh;
            }
        });

        if (nearestVeh) {
            const veh = nearestVeh as VehicleMp;
            const vehPos = veh.position;
            const screen = mp.game.graphics.world3dToScreen2d(new mp.Vector3(vehPos.x, vehPos.y, vehPos.z));

            if (screen) {
                mp.game.graphics.drawText("G", [vehPos.x, vehPos.y, vehPos.z], {
                    font: 0,
                    color: [255, 255, 255, 255],
                    scale: [0.4, 0.4],
                    outline: true
                });
            }
        }

        // If no vehicle, check for players
        if (!nearestVeh) {
            let nearestPlayer: PlayerMp | null = null;
            let minPlayerDist = 1.5; // Stricter distance for players

            mp.players.forEachInStreamRange((p) => {
                if (p === player) return;
                const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, p.position.x, p.position.y, p.position.z);
                if (dist < minPlayerDist) {
                    minPlayerDist = dist;
                    nearestPlayer = p;
                }
            });

            if (nearestPlayer) {
                const p = nearestPlayer as PlayerMp;
                const pPos = p.position;
                // Draw slightly above head
                const screen = mp.game.graphics.world3dToScreen2d(new mp.Vector3(pPos.x, pPos.y, pPos.z));

                if (screen) {
                    mp.game.graphics.drawText("G", [pPos.x, pPos.y, pPos.z], {
                        font: 0,
                        color: [255, 255, 255, 255],
                        scale: [0.35, 0.35],
                        outline: true
                    });
                }
            }
        }
    } catch (e) {
        // Prevent crashing other render loops
    }
});

// Bind Key to Open (G = 0x47)
Keybinds.register('Open Radial Menu', true, async () => {
    // Prevent if cuffed
    if (mp.players.local.getVariable('cuffed') || mp.players.local.getVariable('handcuffed')) {
        return Notifications.show('error', 'Acțiune', "Nu poți face asta în timp ce ești încătușat.");
    }

    const player = mp.players.local;
    // 
    // Scenario A: In Vehicle
    if (player.vehicle) {
        // Prevent on exploded vehicles
        if (player.vehicle.isDead()) {
            return Notifications.show('error', 'Vehicul', 'Vehiculul este distrus.');
        }
        RadialMenu.open('vehicle_main');
        return;
    }

    // Scenario B: Outside Vehicle (Find nearest)
    let nearestVeh: VehicleMp | null = null;
    let minDist = 3.0;
    const pos = player.position;

    mp.vehicles.forEachInStreamRange((veh) => {
        const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, veh.position.x, veh.position.y, veh.position.z);
        if (dist < minDist) {
            minDist = dist;
            nearestVeh = veh;
        }
    });

    if (nearestVeh) {
        // Prevent on exploded vehicles
        if ((nearestVeh as VehicleMp).isDead()) {
            return Notifications.show('error', 'Vehicul', 'Vehiculul este distrus.');
        }
        // Build Dynamic Menu for Outside Vehicle Interaction
        const menuId = 'vehicle_interaction_outside';
        const items: RadialMenuItem[] = [];

        // 1. Check Ownership (for Lock/Unlock)
        const veh = nearestVeh as VehicleMp;
        const ownerRgscId = veh.getVariable('ownerRgscId');
        const myRgscId = player.getVariable('rgscId');
        // vehicleId removed as it was unused

        // ownedVehicleId is usually a number, let's just make sure we check strict equality if possible
        if (ownerRgscId !== undefined && myRgscId !== undefined && ownerRgscId === myRgscId) {
            items.push({
                id: 'lock_outside',
                title: 'Lock/Unlock',
                icon: 'fa-lock',
                action: async () => {
                    try {
                        const result: any = await mp.events.callRemoteProc('vehicle:toggleLock'); // Server uses nearest vehicle logic too
                        if (result) {
                            if (result.success) {
                                Notifications.show('success', 'Vehicul', result.message);
                            } else {
                                Notifications.show('error', 'Vehicul', result.message);
                            }
                        }
                    } catch { Notifications.show('error', 'Sistem', "Eroare de server"); }
                },
                keepOpen: true
            });
        }

        // 2. Trunk (Always available to try, server/inventory logic handles locks/access)
        items.push({
            id: 'trunk_outside',
            title: 'Trunk',
            icon: 'fa-box-open',
            action: async (menu) => {
                menu.close();

                let bootIndex = nearestVeh!.getBoneIndexByName('boot');
                if (bootIndex === -1) bootIndex = nearestVeh!.getBoneIndexByName('boot_dummy');
                if (bootIndex !== -1) {
                    const bootPos = nearestVeh!.getWorldPositionOfBone(bootIndex);
                    const distToBoot = mp.game.system.vdist(pos.x, pos.y, pos.z, bootPos.x, bootPos.y, bootPos.z);
                    if (distToBoot > 2.0) {
                        Notifications.show('error', 'Vehicul', 'Trebuie să fii în spatele vehiculului pentru a deschide portbagajul.');
                        return;
                    }
                }

                // Open Trunk Door Visually (Ensure Open)
                const currentAngle = nearestVeh!.getDoorAngleRatio(5);
                if (currentAngle < 0.1) {
                    nearestVeh!.setDoorOpen(5, false, false);
                }

                mp.events.callRemote('server:playSyncedAnimation', player.remoteId, 'mini@repair', 'fixing_a_player', 8.0, 8.0, -1, 1, 0.0, false, false, false);

                // Open Inventory UI
                mp.events.call('Inventory:Toggle', nearestVeh);
            },
            keepOpen: true
        });

        // 3. Put Carried Player in Vehicle (If Carrying/Lifting)
        const carryTargetId = player.getVariable('carryTarget');
        const liftTargetId = player.getVariable('liftTarget');
        if (carryTargetId != null || liftTargetId != null) {
            items.push({
                id: 'put_in_vehicle',
                title: 'Pune in masina',
                icon: 'fa-sign-in-alt',
                action: () => {
                    // nearestVeh is definitely valid here as we are in the if(nearestVeh) block
                    mp.events.callRemote('player:putInVehicle', nearestVeh!.remoteId);
                },
                keepOpen: false
            });
        }

        // 4. Pull Player Out (Always available if vehicle nearby)
        items.push({
            id: 'pull_out',
            title: 'Scoate din masina',
            icon: 'fa-sign-out-alt',
            action: () => {
                mp.events.callRemote('player:pullFromVehicle', nearestVeh!.remoteId);
            },
            keepOpen: false
        });

        // 5. Sell Vehicle
        if (ownerRgscId !== undefined && myRgscId !== undefined && ownerRgscId === myRgscId) {
            items.push({
                id: 'sell_vehicle',
                title: 'Sell Vehicle',
                icon: 'fa-money-bill-wave',
                keepOpen: true,
                action: () => {
                    mp.events.call('Contract:OpenVehicleSale', nearestVeh!.remoteId);
                    RadialMenu.close();
                }
            });
        }

        if (items.length > 0) {
            const menuDef: RadialMenuDefinition = {
                id: menuId,
                title: 'Interacțiune Vehicul',
                items: items
            };
            RadialMenu.registerMenu(menuDef);
            RadialMenu.open(menuId);
        } else {
            Notifications.show('warning', 'Meniu Radial', "Nicio acțiune disponibilă pentru acest vehicul.");
        }

    } else {
        // No vehicle found.
        const carryTargetId = mp.players.local.getVariable('carryTarget');
        const liftTargetId = mp.players.local.getVariable('liftTarget');

        const isCarrying = carryTargetId != null;
        const isLifting = liftTargetId != null;

        // Determine Target for new actions (if not already busy)
        let targetPlayer: PlayerMp | null = null;

        if (!isCarrying && !isLifting) {
            let minPlayerDist = 1.5;
            mp.players.forEachInStreamRange((p) => {
                if (p === player) return;
                const dist = mp.game.system.vdist(pos.x, pos.y, pos.z, p.position.x, p.position.y, p.position.z);
                if (dist < minPlayerDist) {
                    minPlayerDist = dist;
                    targetPlayer = p;
                }
            });
        }

        if (targetPlayer || isCarrying || isLifting) {
            const menuId = 'player_interaction';
            const items: RadialMenuItem[] = [];
            const canUsePoliceActions = await canUsePoliceRadialActions();

            // 1. Lift Action (Ia pe sus)
            if (isLifting) {
                items.push({
                    id: 'lift_toggle',
                    title: 'Lasa jos',
                    icon: 'fa-user-minus',
                    action: () => {
                        mp.events.callRemote('player:dropLift');
                    },
                    keepOpen: false
                });
            } else if (!isCarrying) {
                // Show Lift if not busy carrying
                items.push({
                    id: 'lift_toggle',
                    title: 'Ia pe sus',
                    icon: 'fa-user-plus',
                    action: () => {
                        if (targetPlayer) {
                            mp.events.callRemote('player:carryLift', targetPlayer.remoteId);
                        }
                    },
                    keepOpen: false
                });
            }

            // 2. Carry Action (Cara pe sus)
            if (isCarrying) {
                items.push({
                    id: 'carry_toggle',
                    title: 'Lasa jos',
                    icon: 'fa-user-minus',
                    action: () => {
                        mp.events.callRemote('carry:stop');
                    },
                    keepOpen: false
                });
            } else if (!isLifting) {
                // Show Carry if not busy lifting
                items.push({
                    id: 'carry_toggle',
                    title: 'Cara pe sus',
                    icon: 'fa-user-friends',
                    action: () => {
                        if (targetPlayer) {
                            mp.events.callRemote('carry:start', targetPlayer.remoteId);
                        }
                    },
                    keepOpen: false
                });
            }

            // 3. Search Action (Perhezitioneaza)
            if (targetPlayer) {
                const tPlayer = targetPlayer as PlayerMp;
                const isCuffed = tPlayer.getVariable('cuffed') || tPlayer.getVariable('handcuffed');
                if (isCuffed) {
                    items.push({
                        id: 'search_player',
                        title: 'Percheziționează',
                        icon: 'fa-search',
                        action: () => {
                            if (tPlayer) {
                                mp.events.callRemote('Inventory:SearchPlayer', tPlayer.remoteId);
                            }
                        },
                        keepOpen: false
                    });

                    if (canUsePoliceActions) {
                        items.push({
                            id: 'police_arrest',
                            title: 'Arestează',
                            icon: 'fa-gavel',
                            action: () => {
                                if (tPlayer) {
                                    // Open after radial closes so focus is not immediately reset by menu close.
                                    setTimeout(() => {
                                        NUI.call('jailClipboard:toggle', true, JSON.stringify({
                                            targetId: tPlayer.remoteId,
                                            targetName: tPlayer.name || `ID: ${tPlayer.remoteId}`
                                        }));
                                        NUI.SetFocus(true, true);
                                    }, 0);
                                }
                            },
                            keepOpen: false
                        });
                    }
                }

                if (canUsePoliceActions) {
                    items.push({
                        id: 'police_fine',
                        title: 'Amendează',
                        icon: 'fa-file-invoice-dollar',
                        action: () => {
                            if (tPlayer) {
                                // Open after radial closes so focus is not immediately reset by menu close.
                                setTimeout(() => {
                                    NUI.call('fine:openForm', tPlayer.remoteId);
                                    NUI.SetFocus(true, true);
                                }, 0);
                            }
                        },
                        keepOpen: false
                    });
                }

                // 4. Barbut Invite
                items.push({
                    id: 'invite_dice',
                    title: 'Invită la Barbut',
                    icon: 'fa-dice',
                    action: () => {
                        if (tPlayer) {
                            mp.events.call('diceGame:showInviteCreator', JSON.stringify({ 
                                targetId: tPlayer.remoteId, 
                                targetName: tPlayer.name 
                            }));
                        }
                    },
                    keepOpen: false
                });

                items.push({
                    id: 'offer_cash',
                    title: 'Ofera bani',
                    icon: 'fa-money-bill-wave',
                    action: () => {
                        if (!tPlayer || !mp.players.exists(tPlayer)) {
                            Notifications.show('warning', 'Meniu Radial', 'Jucatorul nu mai este in apropiere.');
                            return;
                        }

                        setTimeout(() => {
                            const currentCash = Number(PlayerData?.money?.cash || 0);
                            NUI.call('radial:message', {
                                type: 'openOfferCashPrompt',
                                targetId: tPlayer.remoteId,
                                targetName: tPlayer.name || `ID: ${tPlayer.remoteId}`,
                                currentCash
                            });
                            NUI.SetFocus(true, true);
                        }, 0);
                    },
                    keepOpen: false
                });
            }

            RadialMenu.registerMenu({ id: menuId, title: 'Acțiuni Jucător', items });
            RadialMenu.open(menuId);
        } else {
            Notifications.show('warning', 'Meniu Radial', "Nicio țintă găsită");
        }
    }
}, 0x47, true); // G Key

mp.events.add('radial:closeMenu', () => {
    RadialMenu.close();
})

mp.events.add('radial:offerCashSubmit', (targetRemoteIdRaw: any, amountRaw: any) => {
    const targetRemoteId = Number(targetRemoteIdRaw);
    const amount = Number(amountRaw);

    if (!Number.isInteger(targetRemoteId) || targetRemoteId < 0) {
        Notifications.show('error', 'Ofera bani', 'Tinta invalida.');
        NUI.call('radial:message', { type: 'closeOfferCashPrompt' });
        NUI.SetFocus(false, false);
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        Notifications.show('error', 'Ofera bani', 'Suma invalida.');
        return;
    }

    mp.events.callRemote('player:giveCash', targetRemoteId, Math.floor(amount));
    NUI.call('radial:message', { type: 'closeOfferCashPrompt' });
    NUI.SetFocus(false, false);
});

mp.events.add('radial:offerCashCancel', () => {
    NUI.call('radial:message', { type: 'closeOfferCashPrompt' });
    NUI.SetFocus(false, false);
});