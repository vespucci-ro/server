import { Chat } from "@/nui/chat";
import { setNoClip } from "@/features/noclip";
import { NUI } from "@/nui/browser";

// This interface defines the structure of data required to create a PolyZone.
export interface PolyZoneOptions {
    preventEnter?: boolean;
    preventExit?: boolean;
    safezone?: boolean;
    speedLimit?: number;
    noVehicles?: boolean;
    noFlyZone?: boolean;
    noRunning?: boolean;
}

export interface PolyZoneData {
    id: string;
    name: string;
    points: Vector3[];
    color: [number, number, number, number];
    minZ: number;
    maxZ: number;
    options?: PolyZoneOptions;
}

// Define the types for our event listeners for better type-safety.
type ZoneEvent = 'enter' | 'exit' | 'entered' | 'exited';
type CanonicalZoneEvent = 'enter' | 'exit';
type ZoneEventListener = () => void;

// Export the PolyZone class so it can be imported and used in other scripts.
export class PolyZone {
    // ===================================================================
    //      STATIC REGISTRY AND DEBUG MODE
    // ===================================================================
    public static zones: PolyZone[] = [];
    public static debugMode: boolean = false;

    // ===================================================================
    //      INSTANCE PROPERTIES
    // ===================================================================
    id: string;
    name: string;
    points: Vector3[];
    color: [number, number, number, number];
    minZ: number;
    maxZ: number;
    options: PolyZoneOptions;
    fromDb: boolean = false;

    private listeners: { [event in CanonicalZoneEvent]?: ZoneEventListener[] } = {};
    public isPlayerInside: boolean = false;


    constructor(data: PolyZoneData) {
        this.id = data.id;
        this.name = data.name;
        this.points = this.ensureWinding(data.points);
        this.color = data.color;
        this.minZ = data.minZ;
        this.maxZ = data.maxZ;
        this.options = data.options || {};

        PolyZone.zones.push(this);
    }

    // ===================================================================
    //      EVENT EMITTER SYSTEM
    // ===================================================================
    private normalizeEvent(event: ZoneEvent): CanonicalZoneEvent {
        if (event === 'entered' || event === 'enter') return 'enter';
        return 'exit';
    }

    public on(event: ZoneEvent, callback: ZoneEventListener): void {
        const canonicalEvent = this.normalizeEvent(event);
        if (!this.listeners[canonicalEvent]) {
            this.listeners[canonicalEvent] = [];
        }
        this.listeners[canonicalEvent]?.push(callback);
    }

    public fire(event: ZoneEvent): void {
        const canonicalEvent = this.normalizeEvent(event);
        if (this.listeners[canonicalEvent]) {
            this.listeners[canonicalEvent]?.forEach(callback => callback());
        }
    }

    // ===================================================================
    //      CORE FUNCTIONALITY & DRAWING
    // ===================================================================
    private ensureWinding(points: Vector3[]): Vector3[] {
        let sum = 0;
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            sum += (p2.x - p1.x) * (p2.y + p1.y);
        }
        if (sum > 0) return points.reverse();
        return points;
    }

    draw() {
        if (!PolyZone.debugMode) return;
        const [r, g, b, a] = this.color;

        for (let i = 0; i < this.points.length; i++) {
            const p1 = this.points[i];
            const p2 = this.points[(i + 1) % this.points.length];
            this.drawWall(p1, p2, r, g, b, a);
        }

        this.drawCap(this.points, this.minZ, r, g, b, a);
        this.drawCap(this.points, this.maxZ, r, g, b, a);
    }

    private drawWall(p1: Vector3, p2: Vector3, r: number, g: number, b: number, a: number) {
        const v1 = new mp.Vector3(p1.x, p1.y, this.minZ);
        const v2 = new mp.Vector3(p2.x, p2.y, this.minZ);
        const v3 = new mp.Vector3(p2.x, p2.y, this.maxZ);
        const v4 = new mp.Vector3(p1.x, p1.y, this.maxZ);

        mp.game.graphics.drawPoly(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z, r, g, b, a);
        mp.game.graphics.drawPoly(v1.x, v1.y, v1.z, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z, r, g, b, a);
        mp.game.graphics.drawPoly(v3.x, v3.y, v3.z, v2.x, v2.y, v2.z, v1.x, v1.y, v1.z, r, g, b, a);
        mp.game.graphics.drawPoly(v4.x, v4.y, v4.z, v3.x, v3.y, v3.z, v1.x, v1.y, v1.z, r, g, b, a);
    }

    private drawCap(points: Vector3[], z: number, r: number, g: number, b: number, a: number) {
        if (points.length < 3) return;
        const origin = points[0];
        for (let i = 1; i < points.length - 1; i++) {
            const v1 = new mp.Vector3(origin.x, origin.y, z);
            const v2 = new mp.Vector3(points[i].x, points[i].y, z);
            const v3 = new mp.Vector3(points[i + 1].x, points[i + 1].y, z);

            mp.game.graphics.drawPoly(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z, r, g, b, a);
            mp.game.graphics.drawPoly(v3.x, v3.y, v3.z, v2.x, v2.y, v2.z, v1.x, v1.y, v1.z, r, g, b, a);
        }
    }

    isPointInside(pos: Vector3, ignoreZ: boolean = false): boolean {
        if (!ignoreZ) {
            if (pos.z < this.minZ || pos.z > this.maxZ) return false;
        }
        let inside = false;
        for (let i = 0, j = this.points.length - 1; i < this.points.length; j = i++) {
            const xi = this.points[i].x, yi = this.points[i].y;
            const xj = this.points[j].x, yj = this.points[j].y;
            const intersect = ((yi > pos.y) !== (yj > pos.y)) &&
                (pos.x < (xj - xi) * (pos.y - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    public isInside(): boolean {
        return this.isPlayerInside;
    }
}

// ===================================================================
//      IN-GAME CREATION & DEBUG TOOLS (WIZARD)
// ===================================================================
let isCreatingPolyZone = false;
let creationPoints: Vector3[] = [];
let zoneConfig: PolyZoneData = {
    id: "pz_new",
    name: "pz_new",
    points: [],
    color: [0, 200, 255, 120],
    minZ: 0,
    maxZ: 50,
    options: {}
};

let lastValidPosition: Vector3 | null = null;
let lastInsidePosition: Vector3 | null = null;
const KEY_E = 69;
const KEY_BACKSPACE = 8;
let keyCooldown = 0;


Chat.RegisterCommand('pz', () => {
    if (isCreatingPolyZone) {
        closeWizard();
        return;
    }

    isCreatingPolyZone = true;
    PolyZone.debugMode = true;
    creationPoints = [];
    zoneConfig = {
        id: "pz_new",
        name: "pz_new",
        points: [],
        color: [0, 200, 255, 120],
        minZ: mp.players.local.position.z - 2,
        maxZ: mp.players.local.position.z + 20,
        options: { preventEnter: false, preventExit: false, safezone: false, speedLimit: 0, noVehicles: false, noFlyZone: false, noRunning: false }
    };

    setNoClip(true); // Auto enable noclip

    // NUI calls
    mp.gui.cursor.show(true, true);
    NUI.call('PolyZoneWizard:Open', JSON.stringify(zoneConfig), JSON.stringify(creationPoints));
}, 5);

Chat.RegisterCommand('pzedit', (args: string[]) => {
    if (args.length === 0) {
        Chat.AddMessage(`~r~Usage: /pzedit [zone_name]`, 'system');
        return;
    }

    if (isCreatingPolyZone) {
        closeWizard();
        return;
    }

    const zoneId = args[0];
    const existingZone = PolyZone.zones.find(z => z.id === zoneId || z.name === zoneId);

    if (!existingZone) {
        Chat.AddMessage(`~r~PolyZone '${zoneId}' not found.`, 'system');
        return;
    }

    isCreatingPolyZone = true;
    PolyZone.debugMode = true;

    // Load existing points into creation buffer
    creationPoints = existingZone.points.map(p => new mp.Vector3(p.x, p.y, p.z || 0));

    // Load config
    zoneConfig = {
        id: existingZone.id,
        name: existingZone.name || existingZone.id,
        points: existingZone.points,
        color: existingZone.color || [0, 200, 255, 120],
        minZ: existingZone.minZ,
        maxZ: existingZone.maxZ,
        options: { ...existingZone.options }
    };

    setNoClip(true); // Auto enable noclip
    mp.gui.cursor.show(true, true);

    // Send full data to UI
    NUI.call('PolyZoneWizard:Open', JSON.stringify(zoneConfig), JSON.stringify(creationPoints));
}, 5);

// Functions to handle logic
function closeWizard() {
    isCreatingPolyZone = false;
    creationPoints = [];
    PolyZone.debugMode = false;

    setNoClip(false);
    mp.gui.cursor.show(false, false);
    NUI.call('PolyZoneWizard:Close');
}

function syncConfigToUI() {
    NUI.call('PolyZoneWizard:SyncZ', 'min', zoneConfig.minZ.toString());
    NUI.call('PolyZoneWizard:SyncZ', 'max', zoneConfig.maxZ.toString());
    // (Other config is synced via reactive states in Vue, but we enforce Z bounds)
}

function syncPointsToUI() {
    NUI.call('PolyZoneWizard:SyncPoints', JSON.stringify(creationPoints.map(p => ({ x: p.x, y: p.y, z: p.z }))));
}

function addPointAt(pos: Vector3) {
    if (Date.now() < keyCooldown) return;
    keyCooldown = Date.now() + 500;

    creationPoints.push(new mp.Vector3(pos.x, pos.y, pos.z));
    syncPointsToUI();
    mp.game.audio.playSoundFrontend(-1, "NAV_UP_DOWN", "HUD_FRONTEND_DEFAULT_SOUNDSET", true);
}

function removeLastPoint() {
    if (Date.now() < keyCooldown) return;
    keyCooldown = Date.now() + 500;

    if (creationPoints.length > 0) {
        creationPoints.pop();
        syncPointsToUI();
        mp.game.audio.playSoundFrontend(-1, "CANCEL", "HUD_FRONTEND_DEFAULT_SOUNDSET", true);
    }
}

// NUI Events
mp.events.add('PolyZoneWizard:UpdateConfig', (configStr: string) => {
    try {
        const config = JSON.parse(configStr);
        zoneConfig.name = config.name;
        zoneConfig.minZ = config.minZ;
        zoneConfig.maxZ = config.maxZ;
        zoneConfig.color = config.color;
        zoneConfig.options = config.options;
    } catch { }
});

mp.events.add('PolyZoneWizard:RequestZ', (type: string) => {
    const pZ = mp.players.local.position.z;
    if (type === 'min') zoneConfig.minZ = pZ;
    if (type === 'max') zoneConfig.maxZ = pZ;
    syncConfigToUI();
});

mp.events.add('PolyZoneWizard:Finish', (configStr: string, _pointsStr: string, saveToDbRaw?: boolean | string | number) => {
    try {
        const config = JSON.parse(configStr);
        const saveToDb = saveToDbRaw === undefined ? true : Boolean(saveToDbRaw);

        // Use creationPoints directly — it's the authoritative source on the client.
        // The NUI sends back JSON.stringify(points.value) as the second arg, but that
        // Vue-managed array can be stale/empty if the sync round-trip missed a tick.
        const pts = creationPoints.map(p => ({ x: p.x, y: p.y, z: p.z }));

        if (!pts.length) {
            Chat.AddMessage(`~r~PolyZone export failed: no points recorded.`, 'system');
            return;
        }

        // Send structured data to server — server will build the code string.
        // We do NOT build the code string on the client because when there are many
        // points the resulting string can exceed RAGE:MP's event argument size limit,
        // causing silent truncation mid-way through the points array.
        mp.events.callRemote('PolyZone:ExportCodeToFile', JSON.stringify({
            name: config.name,
            points: pts,
            color: config.color,
            minZ: config.minZ,
            maxZ: config.maxZ,
            options: config.options
        }));
        Chat.AddMessage(`~g~PolyZone export requested (server file).`, 'system');

        if (saveToDb) {
            // Send to server to save directly
            mp.events.callRemote('PolyZone:SaveToDB', JSON.stringify({
                id: config.id || config.name,
                name: config.name,
                points: pts,
                color: config.color,
                minZ: config.minZ,
                maxZ: config.maxZ,
                options: config.options
            }));
        } else {
            Chat.AddMessage(`~b~Export only: DB save skipped.`, 'system');
        }

        closeWizard();
    } catch { }
});

mp.events.add('PolyZoneWizard:Cancel', () => {
    closeWizard();
});

mp.events.add('PolyZoneWizard:RemovePoint', (idx: number) => {
    if (idx >= 0 && idx < creationPoints.length) {
        creationPoints.splice(idx, 1);
        syncPointsToUI();
    }
});

mp.events.add('PolyZoneWizard:Delete', (zoneId: string) => {
    // Send to server to delete from DB
    mp.events.callRemote('PolyZone:DeleteDB', zoneId);
    closeWizard();
});

// Calculate crosshair target in world
function getCrosshairWorldPosition(): Vector3 {
    const camPos = mp.cameras.gameplay.getCoord();
    const rot = mp.cameras.gameplay.getRot(2);

    // Convert degrees to radians
    const pitch = rot.x * (Math.PI / 180);
    const yaw = rot.z * (Math.PI / 180);

    // Direction vector using standard GTA V rotation system
    const dir = new mp.Vector3(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.cos(yaw) * Math.cos(pitch),
        Math.sin(pitch)
    );

    const distance = 1000.0;
    const targetPos = new mp.Vector3(
        camPos.x + dir.x * distance,
        camPos.y + dir.y * distance,
        camPos.z + dir.z * distance
    );

    const raycast = mp.raycasting.testPointToPoint(camPos, targetPos, mp.players.local.handle, 17); // 17 intercepts map/world

    if (raycast && raycast.position) {
        return raycast.position;
    }

    // Fallback if pointing to the sky
    return targetPos;
}

// Removed unused click event as it's handled in the render loop

// Hotkeys for E and Backspace
mp.keys.bind(KEY_E, true, () => {
    if (isCreatingPolyZone) {
        addPointAt(mp.players.local.position);
    }
});

mp.keys.bind(KEY_BACKSPACE, true, () => {
    if (isCreatingPolyZone) {
        removeLastPoint();
    }
});


// ===================================================================
//      DATABASE SYNC EVENTS
// ===================================================================

mp.events.add('PolyZone:LoadInitial', (zonesStr: string) => {
    try {
        const zones: PolyZoneData[] = JSON.parse(zonesStr);
        // Only remove DB-loaded zones — preserve hardcoded zones created in code
        PolyZone.zones = PolyZone.zones.filter(z => !z.fromDb);
        zones.forEach(data => {
            const zone = new PolyZone(data);
            zone.fromDb = true;
        });
        mp.console.logInfo(`Loaded ${zones.length} PolyZones from Database.`);
    } catch { }
});

mp.events.add('PolyZone:ReceiveNew', (zoneStr: string) => {
    try {
        const data: PolyZoneData = JSON.parse(zoneStr);
        // Check if updating existing
        const existingIdx = PolyZone.zones.findIndex(z => z.id === data.id);
        if (existingIdx !== -1) {
            PolyZone.zones.splice(existingIdx, 1);
        }
        const zone = new PolyZone(data);
        zone.fromDb = true;
    } catch { }
});

mp.events.add('PolyZone:Remove', (zoneId: string) => {
    const existingIdx = PolyZone.zones.findIndex(z => z.id === zoneId);
    if (existingIdx !== -1) {
        PolyZone.zones.splice(existingIdx, 1);
    }
});

// UI Focus block
let isTypingInUI = false;

mp.events.add('PolyZoneWizard:SetFocus', (state: boolean) => {
    isTypingInUI = state;
    // Activate/deactivate chat so typing doesn't leak into chat inputs
    mp.gui.chat.activate(!state);
});

// ===================================================================
//      UNIFIED GLOBAL RENDER LOOP
// ===================================================================
const player = mp.players.local;

mp.events.add("render", () => {
    if (isTypingInUI) {
        // Disable all controls to prevent WASD flying or running around while typing zone name
        mp.game.controls.disableAllControlActions(0);
        mp.game.controls.disableAllControlActions(1);
    }

    const playerPos = player.position;
    const vehicle = player.vehicle;
    let inSafezone = false;
    let noRunning = false;
    let targetSpeedCap = -1;
    let restrictZone: PolyZone | null = null;
    let pushType: 'out' | 'in' | null = null; // 'out' for preventEnter, 'in' for preventExit

    PolyZone.zones.forEach(zone => {
        zone.draw();

        const isCurrentlyInside = zone.isPointInside(playerPos, false); // Consider Z now

        // ------------------
        // Prevent Logic (Barriers)
        // ------------------
        if (zone.options.preventEnter) {
            // Push them out if they cross the line, EXCEPT if they teleported far
            if (isCurrentlyInside && !zone.isPlayerInside) {
                let isTeleport = false;
                if (lastValidPosition) {
                    const dist = mp.game.gameplay.getDistanceBetweenCoords(
                        playerPos.x, playerPos.y, playerPos.z,
                        lastValidPosition.x, lastValidPosition.y, lastValidPosition.z,
                        true
                    );
                    if (dist > 15.0) {
                        isTeleport = true;
                    }
                }

                if (!isTeleport) {
                    restrictZone = zone;
                    pushType = 'out';
                }
            }
        }

        if (zone.options.preventExit) {
            // Push them in if they cross the line, EXCEPT if they teleported far
            if (!isCurrentlyInside && zone.isPlayerInside) {
                let isTeleport = false;
                if (lastInsidePosition) {
                    const dist = mp.game.gameplay.getDistanceBetweenCoords(
                        playerPos.x, playerPos.y, playerPos.z,
                        lastInsidePosition.x, lastInsidePosition.y, lastInsidePosition.z,
                        true
                    );
                    if (dist > 15.0) {
                        isTeleport = true;
                    }
                }

                if (!isTeleport) {
                    restrictZone = zone;
                    pushType = 'in';
                }
            }
        }

        // ------------------
        // Events & State Update
        // ------------------
        if (isCurrentlyInside && !zone.isPlayerInside) {
            // Only update if we didn't restrict them from entering!
            if (restrictZone !== zone || pushType !== 'out') {
                zone.isPlayerInside = true;
                zone.fire('entered');
            }
        } else if (!isCurrentlyInside && zone.isPlayerInside) {
            // Only update if we didn't restrict them from exiting!
            if (restrictZone !== zone || pushType !== 'in') {
                zone.isPlayerInside = false;
                zone.fire('exited');
            }
        }

        // ------------------
        // Features (Inside specific)
        // ------------------
        if (zone.isPlayerInside) {
            if (zone.options.safezone) inSafezone = true;
            if (zone.options.noRunning) noRunning = true;

            if (vehicle) {
                if (zone.options.noVehicles) {
                    player.clearTasksImmediately();
                } else if (zone.options.noFlyZone) {
                    const vClass = vehicle.getClass();
                    if (vClass === 15 || vClass === 16) { // 15=Helicopters, 16=Planes
                        vehicle.setEngineHealth(0);
                    }
                }
            }

            if (zone.options.speedLimit && zone.options.speedLimit > 0) {
                if (targetSpeedCap === -1 || zone.options.speedLimit < targetSpeedCap) {
                    targetSpeedCap = zone.options.speedLimit;
                }
            }
        }
    });

    // ------------------
    // Apply Push Settings
    // ------------------
    if (restrictZone && pushType) {
        // The player violated a boundary! Force them back.
        if (pushType === 'out' && lastValidPosition) {
            // Push out (Player tried to enter a preventEnter zone)
            if (vehicle) {
                vehicle.position = lastValidPosition;
                vehicle.setVelocity(0, 0, 0);
            } else {
                player.position = lastValidPosition;
            }
        } else if (pushType === 'in' && lastInsidePosition) {
            // Push in (Player tried to exit a preventExit zone)
            if (vehicle) {
                vehicle.position = lastInsidePosition;
                vehicle.setVelocity(0, 0, 0);
            } else {
                player.position = lastInsidePosition;
            }
        }
    } else {
        // If we didn't violate any rules, update our valid positions
        // Update last inside position for ALL zones we are currently in
        PolyZone.zones.forEach(zone => {
            if (zone.isPlayerInside && zone.isPointInside(playerPos, false)) {
                lastInsidePosition = new mp.Vector3(playerPos.x, playerPos.y, playerPos.z);
            }
        });

        // Update last valid exterior position (only if we are NOT inside ANY preventEnter zone)
        let inAnyPreventEnter = false;
        for (const zone of PolyZone.zones) {
            if (zone.options.preventEnter && zone.isPointInside(playerPos, false)) {
                inAnyPreventEnter = true;
                break;
            }
        }
        if (!inAnyPreventEnter) {
            lastValidPosition = new mp.Vector3(playerPos.x, playerPos.y, playerPos.z);
        }
    }


    // ------------------
    // Apply Safezone & Constraints
    // ------------------
    if (noRunning) {
        mp.game.controls.disableControlAction(0, 21, true); // Sprint
        mp.game.controls.disableControlAction(0, 22, true); // Jump
    }

    if (inSafezone) {
        player.setStealthMovement(false, "0");
        mp.game.controls.disableControlAction(0, 24, true); // INPUT_ATTACK
        mp.game.controls.disableControlAction(0, 25, true); // INPUT_AIM
        mp.game.controls.disableControlAction(0, 47, true); // INPUT_DETONATE
        mp.game.controls.disableControlAction(0, 58, true); // INPUT_THROW_GRENADE
        mp.game.controls.disableControlAction(0, 140, true); // INPUT_MELEE_ATTACK_LIGHT
        mp.game.controls.disableControlAction(0, 141, true); // INPUT_MELEE_ATTACK_HEAVY
        mp.game.controls.disableControlAction(0, 142, true); // INPUT_MELEE_ATTACK_ALTERNATE
        mp.game.controls.disableControlAction(0, 143, true); // INPUT_MELEE_BLOCK
        mp.game.controls.disableControlAction(0, 263, true); // INPUT_MELEE_ATTACK1
        mp.game.controls.disableControlAction(0, 264, true); // INPUT_MELEE_ATTACK2
        mp.game.controls.disableControlAction(0, 257, true); // INPUT_ATTACK2
    }

    // ------------------
    // Handle Clicking for Crosshair Add
    // ------------------
    if (isCreatingPolyZone) {
        // Disable attack/fire control so we don't shoot while clicking
        mp.game.controls.disableControlAction(0, 24, true);

        // If DisabledControl is just pressed this frame, add point
        if (mp.game.controls.isDisabledControlJustPressed(0, 24)) {
            // We only care if the mouse is visually on the left side of the screen
            const x = mp.game.controls.getDisabledControlNormal(0, 239); // 239 is cursor X (0.0 to 1.0)
            if (x < 0.6) { // Left 60% of screen
                const pos = getCrosshairWorldPosition();
                addPointAt(pos);
            }
        }
    }

    if (vehicle) {
        if (targetSpeedCap > 0) {
            // Convert km/h to m/s
            const maxSpeedMs = targetSpeedCap / 3.6;
            vehicle.setMaxSpeed(maxSpeedMs);
        } else {
            // Reset to default (high number)
            vehicle.setMaxSpeed(999.0);
        }
    }

    // ------------------
    // Draw Wizard Preview
    // ------------------
    if (isCreatingPolyZone && creationPoints.length > 0) {
        const [r, g, b, a] = zoneConfig.color;
        const previewMinZ = zoneConfig.minZ;
        const previewMaxZ = zoneConfig.maxZ;

        for (let i = 0; i < creationPoints.length; i++) {
            const start = creationPoints[i];
            const end = (i === creationPoints.length - 1) ? creationPoints[0] : creationPoints[i + 1];

            mp.game.graphics.drawLine(start.x, start.y, previewMaxZ, end.x, end.y, previewMaxZ, r, g, b, a);
            mp.game.graphics.drawLine(start.x, start.y, previewMinZ, end.x, end.y, previewMinZ, r, g, b, a);
            mp.game.graphics.drawLine(start.x, start.y, previewMinZ, start.x, start.y, previewMaxZ, r, g, b, a);
        }

        if (creationPoints.length >= 2) {
            for (let i = 0; i < creationPoints.length; i++) {
                const p1 = creationPoints[i];
                const p2 = creationPoints[(i + 1) % creationPoints.length];

                if (i < creationPoints.length - 1 || creationPoints.length >= 3) {
                    const v1 = new mp.Vector3(p1.x, p1.y, previewMinZ);
                    const v2 = new mp.Vector3(p2.x, p2.y, previewMinZ);
                    const v3 = new mp.Vector3(p2.x, p2.y, previewMaxZ);
                    const v4 = new mp.Vector3(p1.x, p1.y, previewMaxZ);

                    mp.game.graphics.drawPoly(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z, r, g, b, 60);
                    mp.game.graphics.drawPoly(v1.x, v1.y, v1.z, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z, r, g, b, 60);
                    mp.game.graphics.drawPoly(v3.x, v3.y, v3.z, v2.x, v2.y, v2.z, v1.x, v1.y, v1.z, r, g, b, 60);
                    mp.game.graphics.drawPoly(v4.x, v4.y, v4.z, v3.x, v3.y, v3.z, v1.x, v1.y, v1.z, r, g, b, 60);
                }
            }
        }
    }
});
