import { NUI } from '@/nui/browser';
import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';

/**
 * Callback context passed to eye menu actions.
 */
export interface EyeActionContext {
    /** Registered target id that produced this menu click. */
    targetId: number;
    /** Item id selected from the target menu. */
    itemId: string;
    /** Player local position at click time. */
    playerPosition: Vector3;
    /** Entity handle for entity targets; undefined for position targets. */
    entity?: EntityMp | PedMp | VehicleMp | ObjectMp;
    /** Native entity handle when target resolves through object-handle flow. */
    entityHandle?: number;
    /** Native entity world position when available. */
    entityPosition?: Vector3;
    /** Native entity model hash when available. */
    entityModelHash?: number;
    /** Static world position for position targets; undefined for entity targets. */
    position?: Vector3;
}

/**
 * One clickable option in the eye menu.
 */
export interface EyeMenuItem {
    /** Unique id within this target menu. */
    id: string;
    /** Text shown in UI. */
    name: string;
    /** FontAwesome class, e.g. "fas fa-hand-back-fist". */
    icon: string;
    /**
     * Action called on click.
     * Define this as a client-side function so all game logic stays in TS.
     */
    onSelect: (ctx: EyeActionContext) => void;
    /** Optional short helper text for future UI use. */
    description?: string;
    /**
     * Return false to hide this item for the current frame.
     * Evaluated client-side before state is sent to CEF.
     */
    isVisible?: () => boolean;
    /**
     * Return false to show disabled style and block callback execution.
     * Evaluated on click and when serializing menu state.
     */
    isEnabled?: () => boolean;
    /**
     * If true (default), eye menu closes after this action.
     */
    closeOnSelect?: boolean;
}

/**
 * Shared options for position/entity targets.
 */
export interface EyeTargetOptions {
    /** Max distance between camera/player and target before it can be considered. */
    maxDistance?: number;
    /** Menu items rendered when this target is active. */
    menu: EyeMenuItem[];
    /**
     * Return false to fully hide this target from eye detection and UI.
     * Useful for cooldown locks or custom per-target conditions.
     */
    isTargetVisible?: () => boolean;
}

/**
 * Options for static world-position targets.
 */
export interface EyePositionTargetOptions extends EyeTargetOptions {
    /**
     * Allowed camera angle error in degrees.
     * Lower value = stricter "exactly looking at" behavior.
     */
    marginDegrees?: number;
}

/**
 * Options for dynamic entity targets.
 */
export interface EyeEntityTargetOptions extends EyeTargetOptions {
    /** Raycast distance used to detect looked-at entity. */
    raycastDistance?: number;
}

/**
 * Options for prop-model targets resolved via raycast.
 */
export interface EyePropModelTargetOptions extends EyeTargetOptions {
    /** Raycast distance used to detect looked-at prop model. */
    raycastDistance?: number;
    /**
     * Return false to hide this specific prop instance.
     * Useful for per-prop cooldowns.
     */
    isPropVisible?: (prop: { handle: number; position: Vector3; modelHash: number }) => boolean;
}

type PropEntityMatch = {
    handle: number;
    position: Vector3;
    modelHash: number;
};

type PositionTarget = {
    id: number;
    type: 'position';
    position: Vector3;
    maxDistance: number;
    marginDegrees: number;
    menu: EyeMenuItem[];
    isTargetVisible?: () => boolean;
};

type EntityTarget = {
    id: number;
    type: 'entity';
    entity: EntityMp | PedMp | VehicleMp;
    maxDistance: number;
    raycastDistance: number;
    menu: EyeMenuItem[];
    isTargetVisible?: () => boolean;
};

type PropModelTarget = {
    id: number;
    type: 'propModel';
    modelHashes: Set<number>;
    maxDistance: number;
    raycastDistance: number;
    menu: EyeMenuItem[];
    isTargetVisible?: () => boolean;
    isPropVisible?: (prop: PropEntityMatch) => boolean;
};

type EyeTarget = PositionTarget | EntityTarget | PropModelTarget;

type EyeUiMenuItem = {
    id: string;
    name: string;
    icon: string;
    enabled: boolean;
    description?: string;
};

type EyeUiState = {
    visible: boolean;
    menuOpen: boolean;
    canOpenMenu: boolean;
    targetId: number | null;
    hoveredTargetId: number | null;
    items: EyeUiMenuItem[];
};

type EyeNearbyTarget = {
    targetId: number;
    x: number;
    y: number;
    z: number;
};

type EyeScreenMarker = {
    targetId: number;
    screenX: number;
    screenY: number;
    hovered: boolean;
};

const DEFAULT_POSITION_MARGIN_DEGREES = 4;
const DEFAULT_POSITION_MAX_DISTANCE = 4;
const DEFAULT_ENTITY_MAX_DISTANCE = 5;
const DEFAULT_ENTITY_RAYCAST_DISTANCE = 7;
const NEARBY_MARKER_DISTANCE = 6;
const HOVER_SCREEN_RADIUS = 0.025;
const PROP_FOCUS_SCREEN_RADIUS = HOVER_SCREEN_RADIUS * 1.8;

let nextTargetId = 1;
let isAltHeld = false;
let menuOpen = false;
let activeTargetId: number | null = null;
let hoveredTargetId: number | null = null;
let lastUiStateSerialized = '';
let lastScreenMarkersSerialized = '';

const targets = new Map<number, EyeTarget>();
const propMatchByTargetId = new Map<number, PropEntityMatch>();

function getDistance3D(a: Vector3, b: Vector3): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function normalize(v: Vector3): Vector3 {
    const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    if (len <= 0.00001) return new mp.Vector3(0, 0, 0);
    return new mp.Vector3(v.x / len, v.y / len, v.z / len);
}

function getGameplayCameraForward(): Vector3 {
    const rot = mp.game.cam.getGameplayCamRot(2);
    const pitch = rot.x * (Math.PI / 180.0);
    const yaw = rot.z * (Math.PI / 180.0);

    const cosPitch = Math.cos(pitch);
    return new mp.Vector3(
        -Math.sin(yaw) * cosPitch,
        Math.cos(yaw) * cosPitch,
        Math.sin(pitch)
    );
}

function isEntityValid(entity: EntityMp | PedMp | VehicleMp): boolean {
    if (!entity || typeof entity.handle !== 'number' || entity.handle === 0) return false;
    return mp.game.entity.doesExist(entity.handle);
}

function isLookingAtPosition(position: Vector3, marginDegrees: number, maxDistance: number): boolean {
    const camPos = mp.game.cam.getGameplayCoord();
    const toTarget = new mp.Vector3(position.x - camPos.x, position.y - camPos.y, position.z - camPos.z);
    const targetDistance = Math.sqrt(toTarget.x * toTarget.x + toTarget.y * toTarget.y + toTarget.z * toTarget.z);
    if (targetDistance > maxDistance || targetDistance <= 0.001) return false;

    const forward = normalize(getGameplayCameraForward());
    const toTargetDir = normalize(toTarget);
    const dot = (forward.x * toTargetDir.x) + (forward.y * toTargetDir.y) + (forward.z * toTargetDir.z);
    const dotThreshold = Math.cos((marginDegrees * Math.PI) / 180.0);
    if (dot < dotThreshold) return false;

    const localPlayer = mp.players.local;
    const hit = mp.raycasting.testPointToPoint(camPos, position, [localPlayer.handle], -1);
    if (!hit || !hit.position) return true;

    const hitDistance = getDistance3D(camPos, hit.position);
    return hitDistance + 0.2 >= targetDistance;
}

function isLookingAtEntity(entity: EntityMp | PedMp | VehicleMp, maxDistance: number, raycastDistance: number): boolean {
    if (!isEntityValid(entity)) return false;

    const localPlayer = mp.players.local;
    const camPos = mp.game.cam.getGameplayCoord();
    const playerPos = localPlayer.position;
    const entityPos = entity.position;

    if (getDistance3D(playerPos, entityPos) > maxDistance) return false;

    const forward = normalize(getGameplayCameraForward());
    const rayEnd = new mp.Vector3(
        camPos.x + forward.x * raycastDistance,
        camPos.y + forward.y * raycastDistance,
        camPos.z + forward.z * raycastDistance
    );

    const hit = mp.raycasting.testPointToPoint(camPos, rayEnd, [localPlayer.handle], -1);
    if (!hit || !hit.entity) return false;

    const hitHandle = typeof hit.entity === 'number' ? hit.entity : hit.entity.handle;
    return hitHandle === entity.handle;
}

function getRaycastHitEntity(rayDistance: number): EntityMp | PedMp | VehicleMp | ObjectMp | null {
    const localPlayer = mp.players.local;
    const camPos = mp.game.cam.getGameplayCoord();
    const forward = normalize(getGameplayCameraForward());
    const rayEnd = new mp.Vector3(
        camPos.x + forward.x * rayDistance,
        camPos.y + forward.y * rayDistance,
        camPos.z + forward.z * rayDistance
    );

    const hit = mp.raycasting.testPointToPoint(camPos, rayEnd, [localPlayer.handle], -1);
    if (!hit || !hit.entity) return null;

    return hit.entity as EntityMp | PedMp | VehicleMp | ObjectMp;
}

function isPropInCameraFocus(prop: PropEntityMatch): boolean {
    const probePos = new mp.Vector3(prop.position.x, prop.position.y, prop.position.z + 0.35);
    const screenPos = mp.game.graphics.world3dToScreen2d(probePos);
    if (!screenPos) return false;

    const dx = screenPos.x - 0.5;
    const dy = screenPos.y - 0.5;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= PROP_FOCUS_SCREEN_RADIUS;
}

function getClosestPropForTarget(target: PropModelTarget): PropEntityMatch | null {
    const localPlayer = mp.players.local;
    const playerPos = localPlayer.position;

    let bestProp: PropEntityMatch | null = null;
    let bestDistance = Number.MAX_SAFE_INTEGER;

    target.modelHashes.forEach((modelHash) => {
        const closestHandle = mp.game.object.getClosestObjectOfType(
            playerPos.x,
            playerPos.y,
            playerPos.z,
            target.maxDistance,
            modelHash,
            false,
            true,
            true
        );

        if (!closestHandle || Number(closestHandle) === 0) return;

        const handle = Number(closestHandle);
        if (!mp.game.entity.doesExist(handle)) return;

        const pos = mp.game.entity.getCoords(handle, true);
        const resolvedMatch: PropEntityMatch = {
            handle,
            position: new mp.Vector3(pos.x, pos.y, pos.z),
            modelHash
        };

        const distance = getDistance3D(playerPos, resolvedMatch.position);
        if (distance < bestDistance) {
            bestDistance = distance;
            bestProp = resolvedMatch;
        }
    });

    return bestProp;
}

function resolveLookedPropForTarget(target: PropModelTarget): PropEntityMatch | null {
    if (!isTargetVisible(target)) return null;

    const prop = getClosestPropForTarget(target);
    if (!prop) return null;

    const localPlayer = mp.players.local;
    const distance = getDistance3D(localPlayer.position, prop.position);
    if (distance > target.maxDistance) return null;

    if (target.isPropVisible && !target.isPropVisible(prop)) return null;

    const hitEntity = getRaycastHitEntity(target.raycastDistance);
    if (!hitEntity) {
        if (isPropInCameraFocus(prop)) {
            return prop;
        }
        return null;
    }

    const hitHandle = typeof hitEntity === 'number'
        ? Number(hitEntity)
        : (typeof (hitEntity as any).handle === 'number' ? Number((hitEntity as any).handle) : 0);
    if (hitHandle === 0 || hitHandle !== prop.handle) {
        if (isPropInCameraFocus(prop)) {
            return prop;
        }
        return null;
    }

    return prop;
}

function getTargetById(id: number | null): EyeTarget | null {
    if (id === null) return null;
    return targets.get(id) || null;
}

function isTargetVisible(target: EyeTarget): boolean {
    return target.isTargetVisible ? target.isTargetVisible() : true;
}

function getTargetWorldPosition(target: EyeTarget): Vector3 {
    if (target.type === 'position') return target.position;
    if (target.type === 'propModel') {
        const matchedProp = propMatchByTargetId.get(target.id);
        if (matchedProp && mp.game.entity.doesExist(matchedProp.handle)) return matchedProp.position;
        return mp.players.local.position;
    }
    return target.entity.position;
}

function buildUiMenuItems(target: EyeTarget | null): EyeUiMenuItem[] {
    if (!target) return [];
    if (!isTargetVisible(target)) return [];

    return target.menu
        .filter((item) => (item.isVisible ? item.isVisible() : true))
        .map((item) => ({
            id: item.id,
            name: item.name,
            icon: item.icon,
            enabled: item.isEnabled ? item.isEnabled() : true,
            description: item.description
        }));
}

function resolveActiveTargetId(): number | null {
    const localPlayer = mp.players.local;
    const playerPos = localPlayer.position;
    let bestId: number | null = null;
    let bestDistance = Number.MAX_SAFE_INTEGER;

    targets.forEach((target) => {
        if (!isTargetVisible(target)) return;

        if (target.type === 'position') {
            if (!isLookingAtPosition(target.position, target.marginDegrees, target.maxDistance)) return;
            const distance = getDistance3D(playerPos, target.position);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestId = target.id;
            }
            return;
        }

        if (target.type === 'propModel') {
            const matchedProp = resolveLookedPropForTarget(target);
            if (!matchedProp) {
                propMatchByTargetId.delete(target.id);
                return;
            }

            propMatchByTargetId.set(target.id, matchedProp);
            const distance = getDistance3D(playerPos, matchedProp.position);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestId = target.id;
            }
            return;
        }

        if (!isEntityValid(target.entity)) return;
        if (!isLookingAtEntity(target.entity, target.maxDistance, target.raycastDistance)) return;
        const distance = getDistance3D(playerPos, target.entity.position);
        if (distance < bestDistance) {
            bestDistance = distance;
            bestId = target.id;
        }
    });

    return bestId;
}

function collectNearbyTargetsForUi(): EyeNearbyTarget[] {
    const localPlayer = mp.players.local;
    const playerPos = localPlayer.position;
    const nearby: EyeNearbyTarget[] = [];

    targets.forEach((target) => {
        if (!isTargetVisible(target)) return;

        if (target.type === 'propModel') {
            const matchedProp = resolveLookedPropForTarget(target);
            if (!matchedProp) {
                propMatchByTargetId.delete(target.id);
                return;
            }

            propMatchByTargetId.set(target.id, matchedProp);
            const distance = getDistance3D(playerPos, matchedProp.position);
            if (distance > NEARBY_MARKER_DISTANCE) return;

            nearby.push({
                targetId: target.id,
                x: matchedProp.position.x,
                y: matchedProp.position.y,
                z: matchedProp.position.z
            });
            return;
        }

        if (target.type === 'entity' && !isEntityValid(target.entity)) return;

        const worldPos = getTargetWorldPosition(target);
        const distance = getDistance3D(playerPos, worldPos);
        if (distance > NEARBY_MARKER_DISTANCE) return;

        nearby.push({
            targetId: target.id,
            x: worldPos.x,
            y: worldPos.y,
            z: worldPos.z
        });
    });

    return nearby;
}

function collectProjectedMarkersForUi(): Array<{ targetId: number; screenX: number; screenY: number }> {
    if (!isAltHeld) return [];

    const markers: Array<{ targetId: number; screenX: number; screenY: number }> = [];
    const nearby = collectNearbyTargetsForUi();

    for (const target of nearby) {
        const screenPos = mp.game.graphics.world3dToScreen2d(new mp.Vector3(target.x, target.y, target.z + 0.25));
        if (!screenPos) continue;

        markers.push({
            targetId: target.targetId,
            screenX: screenPos.x,
            screenY: screenPos.y
        });
    }

    return markers;
}

function updateHoveredTargetFromProjectedMarkers(markers: Array<{ targetId: number; screenX: number; screenY: number }>): void {
    let nextHovered: number | null = null;
    let bestDistance = Number.MAX_SAFE_INTEGER;

    for (const marker of markers) {
        const dx = marker.screenX - 0.5;
        const dy = marker.screenY - 0.5;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= HOVER_SCREEN_RADIUS && distance < bestDistance) {
            bestDistance = distance;
            nextHovered = marker.targetId;
        }
    }

    if (hoveredTargetId !== nextHovered) {
        hoveredTargetId = nextHovered;
        pushUiState(true);
    }
}

function collectScreenMarkersForUi(): EyeScreenMarker[] {
    const projected = collectProjectedMarkersForUi();
    updateHoveredTargetFromProjectedMarkers(projected);

    return projected.map((marker) => ({
        targetId: marker.targetId,
        screenX: marker.screenX,
        screenY: marker.screenY,
        hovered: marker.targetId === hoveredTargetId
    }));
}

function pushScreenMarkers(force = false): void {
    const payload = collectScreenMarkersForUi();
    const serialized = JSON.stringify(payload);

    if (!force && serialized === lastScreenMarkersSerialized) return;
    lastScreenMarkersSerialized = serialized;
    NUI.call('Eye:ScreenMarkers', serialized);
}

function pushUiState(force = false): void {
    const target = getTargetById(activeTargetId);
    const items = buildUiMenuItems(target);
    const uiState: EyeUiState = {
        visible: isAltHeld,
        menuOpen,
        canOpenMenu: !!target && items.length > 0,
        targetId: target ? target.id : null,
        hoveredTargetId,
        items
    };

    const serialized = JSON.stringify(uiState);
    if (!force && serialized === lastUiStateSerialized) return;

    lastUiStateSerialized = serialized;
    NUI.call('Eye:State', serialized);
}

function setMenuOpen(value: boolean): void {
    if (menuOpen === value) return;
    menuOpen = value;

    if (menuOpen) {
        NUI.SetFocus(true, true);
    } else {
        NUI.SetFocus(false, false);
    }

    pushUiState(true);
}

function onAltPressed(): void {
    if (isAltHeld) return;
    isAltHeld = true;
    activeTargetId = resolveActiveTargetId();
    pushUiState(true);
    pushScreenMarkers(true);
}

function onAltReleased(): void {
    if (!isAltHeld && !menuOpen) return;
    isAltHeld = false;
    activeTargetId = null;
    hoveredTargetId = null;
    setMenuOpen(false);
    pushUiState(true);
    pushScreenMarkers(true);
}

function isLeftAltPhysicallyDown(): boolean {
    return mp.keys.isDown(Key.LEFT_ALT) || mp.keys.isDown(Key.ALT);
}

function handleMenuItemSelected(targetIdRaw: string | number, itemIdRaw: string): void {
    const targetId = Number(targetIdRaw);
    if (!Number.isFinite(targetId)) return;

    const target = targets.get(targetId);
    if (!target) return;

    const item = target.menu.find((it) => it.id === itemIdRaw);
    if (!item) return;

    const enabled = item.isEnabled ? item.isEnabled() : true;
    if (!enabled) return;

    const context: EyeActionContext = {
        targetId,
        itemId: item.id,
        playerPosition: mp.players.local.position,
        entity: target.type === 'entity' ? target.entity : undefined,
        entityHandle: target.type === 'propModel' ? propMatchByTargetId.get(target.id)?.handle : undefined,
        entityPosition: target.type === 'propModel' ? propMatchByTargetId.get(target.id)?.position : undefined,
        entityModelHash: target.type === 'propModel' ? propMatchByTargetId.get(target.id)?.modelHash : undefined,
        position: target.type === 'position' ? target.position : undefined
    };

    item.onSelect(context);

    if (item.closeOnSelect !== false) {
        setMenuOpen(false);
    }
}

function onRenderTick(): void {
    if (isAltHeld && !isLeftAltPhysicallyDown()) {
        onAltReleased();
        return;
    }

    if (!isAltHeld) return;

    pushScreenMarkers();

    if (!menuOpen) {
        const resolved = resolveActiveTargetId();
        if (activeTargetId !== resolved) {
            activeTargetId = resolved;
            pushUiState();
        }

        const isRightClick = mp.game.controls.isControlJustPressed(0, 25);
        if (isRightClick && hoveredTargetId !== null) {
            activeTargetId = hoveredTargetId;
            setMenuOpen(true);
        }
    }
}

/**
 * Eye targeting API.
 *
 * Usage:
 * 1) register targets in client modules;
 * 2) define menu callbacks as normal TS functions;
 * 3) hold LEFTALT and look at target;
 * 4) right click to focus/open the menu.
 */
export const Eye = {
    /**
     * Registers a world-position target.
     * The target is active only while camera direction is inside `marginDegrees` and in `maxDistance`.
     */
    RegisterTargetPosition(position: Vector3, options: EyePositionTargetOptions): number {
        const id = nextTargetId++;
        const target: PositionTarget = {
            id,
            type: 'position',
            position,
            menu: options.menu,
            marginDegrees: options.marginDegrees ?? DEFAULT_POSITION_MARGIN_DEGREES,
            maxDistance: options.maxDistance ?? DEFAULT_POSITION_MAX_DISTANCE,
            isTargetVisible: options.isTargetVisible
        };

        targets.set(id, target);
        return id;
    },

    /**
     * Registers an entity target (EntityMp, PedMp, VehicleMp).
     * Detection uses camera raycast each frame.
     */
    RegisterTargetEntity(entity: EntityMp | PedMp | VehicleMp, options: EyeEntityTargetOptions): number {
        const id = nextTargetId++;
        const target: EntityTarget = {
            id,
            type: 'entity',
            entity,
            menu: options.menu,
            maxDistance: options.maxDistance ?? DEFAULT_ENTITY_MAX_DISTANCE,
            raycastDistance: options.raycastDistance ?? DEFAULT_ENTITY_RAYCAST_DISTANCE,
            isTargetVisible: options.isTargetVisible
        };

        targets.set(id, target);
        return id;
    },

    /**
     * Registers one or more prop models as a raycast-driven target.
     * The target becomes active only when looking directly at a matching prop model.
     */
    RegisterTargetPropModel(models: string | number | Array<string | number>, options: EyePropModelTargetOptions): number {
        const id = nextTargetId++;
        const modelList = Array.isArray(models) ? models : [models];
        const modelHashes = new Set<number>();

        modelList.forEach((model) => {
            const hash = typeof model === 'number' ? Number(model) : Number(mp.game.joaat(String(model)));
            modelHashes.add(hash >>> 0);
        });

        const target: PropModelTarget = {
            id,
            type: 'propModel',
            modelHashes,
            menu: options.menu,
            maxDistance: options.maxDistance ?? DEFAULT_ENTITY_MAX_DISTANCE,
            raycastDistance: options.raycastDistance ?? DEFAULT_ENTITY_RAYCAST_DISTANCE,
            isTargetVisible: options.isTargetVisible,
            isPropVisible: options.isPropVisible
        };

        targets.set(id, target);
        return id;
    },

    /** Remove a single target by id. */
    UnregisterTarget(targetId: number): void {
        targets.delete(targetId);
        propMatchByTargetId.delete(targetId);
        if (activeTargetId === targetId) {
            activeTargetId = null;
            setMenuOpen(false);
            pushUiState(true);
        }
        pushScreenMarkers(true);
    },

    /** Replace menu items for an existing target. */
    SetTargetMenu(targetId: number, menu: EyeMenuItem[]): void {
        const target = targets.get(targetId);
        if (!target) return;
        target.menu = menu;
        pushUiState(true);
    },

    /** Remove all targets and close eye UI if open. */
    ClearTargets(): void {
        targets.clear();
        propMatchByTargetId.clear();
        activeTargetId = null;
        setMenuOpen(false);
        pushUiState(true);
        pushScreenMarkers(true);
    },

    /** Programmatically close the eye menu and cursor focus. */
    CloseMenu(): void {
        setMenuOpen(false);
    },

    /** Returns whether eye mode is currently active by LEFTALT hold. */
    IsHoldingEyeKey(): boolean {
        return isAltHeld;
    },

    /** Returns current active target id or null if none is looked at. */
    GetActiveTargetId(): number | null {
        return activeTargetId;
    }
};

// LEFTALT hold lifecycle via existing keybinds API.
Keybinds.register('Eye Target Hold', true, onAltPressed, Key.LEFT_ALT, false, false);
Keybinds.register('Eye Target Hold', false, onAltReleased, undefined, false, false);

// CEF -> client callback for menu item clicks.
mp.events.add('Eye:UI:SelectItem', handleMenuItemSelected);

// Keep eye state synchronized with look direction and key release.
mp.events.add('render', onRenderTick);

// Ensure UI starts hidden.
pushUiState(true);
