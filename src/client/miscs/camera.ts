import { player } from "@/players/data";

let cam = null as any;
let camActive = false;
let currentView = 0;

// Fixed base heading (locked when camera is created)
let baseCameraHeading = 0; // This will be set once on createCamera()

// View configurations (angle is now relative offset from base heading)
const viewConfigs = {
    0: { // Head
        distance: 1.46,
        height: 0.7,
        angleOffset: 84,    // relative to base heading
        fov: 22,
        zOffset: -0.1,
        xOffset: 0,
        yOffset: 0,
    },
    1: { // Torso
        distance: 2.0,
        height: 0.25,
        angleOffset: 84,
        fov: 22,
        zOffset: -0.2,
        xOffset: 0,
        yOffset: 0,
    },
    2: { // Legs
        distance: 2.2,
        height: -0.4,
        angleOffset: 84,
        fov: 22,
        zOffset: -0.05,
        xOffset: 0,
        yOffset: 0,
    },
    3: { // Feet
        distance: 3.05,
        height: -0.5,
        angleOffset: 84,
        fov: 22,
        zOffset: 0.0,
        xOffset: 0,
        yOffset: 0,
    },
    4: { // Whole Body
        distance: 3.5,
        height: 0.5,
        angleOffset: 84,
        fov: 30,
        zOffset: 0,
        xOffset: 0,
        yOffset: 0,
    },
} as any;

// Current smooth values
let currentDistance = 2.0;
let currentHeight = 0.8;
let currentAngleOffset = 84;
let currentFov = 22;
let currentZOffset = -0.2;
let currentXOffset = 0;
let currentYOffset = 0;

// Smooth interpolation
function easeInOut(current: number, target: number, speed = 0.12) {
    return current + (target - current) * speed;
}

export function createCamera(view: number = 4) {
    if (camActive) return;

    currentView = view;

    // CRITICAL: Lock the base camera heading at creation time
    baseCameraHeading = (player.getHeading() + 180) % 360; // front-facing by default

    const config = viewConfigs[currentView];

    // Initialize smooth values
    currentDistance = config.distance;
    currentHeight = config.height;
    currentAngleOffset = config.angleOffset;
    currentFov = config.fov;
    currentZOffset = config.zOffset;
    currentXOffset = config.xOffset;
    currentYOffset = config.yOffset;

    // Initial camera position (fixed world direction)
    const pedPos = player.position;
    const totalHeading = (baseCameraHeading + config.angleOffset) % 360;
    const radians = totalHeading * Math.PI / 180;

    const camX = pedPos.x + Math.cos(radians) * config.distance + config.xOffset;
    const camY = pedPos.y + Math.sin(radians) * config.distance + config.yOffset;
    const camZ = pedPos.z + config.height + config.zOffset;

    const camPos = new mp.Vector3(camX, camY, camZ - 0.5);
    const lookAtPos = new mp.Vector3(pedPos.x, pedPos.y, pedPos.z + config.height);

    cam = mp.cameras.new("default", camPos, new mp.Vector3(0, 0, 0), config.fov);
    cam.pointAtCoord(lookAtPos.x, lookAtPos.y, lookAtPos.z);
    cam.setActive(true);
    mp.game.cam.renderScriptCams(true, true, 700, true, false, 0);

    camActive = true;
}

export function updateCameraPosition() {
    if (!cam || !camActive) return;

    const pedPos = player.position;
    const config = viewConfigs[currentView];

    // Smooth interpolation
    currentDistance = easeInOut(currentDistance, config.distance);
    currentHeight = easeInOut(currentHeight, config.height);
    currentAngleOffset = easeInOut(currentAngleOffset, config.angleOffset);
    currentFov = easeInOut(currentFov, config.fov);
    currentZOffset = easeInOut(currentZOffset, config.zOffset);
    currentXOffset = easeInOut(currentXOffset, config.xOffset);
    currentYOffset = easeInOut(currentYOffset, config.yOffset);

    // Use FIXED base heading + smooth offset
    const totalHeading = (baseCameraHeading + currentAngleOffset) % 360;
    const radians = totalHeading * Math.PI / 180;

    const camX = pedPos.x + Math.cos(radians) * currentDistance + currentXOffset;
    const camY = pedPos.y + Math.sin(radians) * currentDistance + currentYOffset;
    const camZ = pedPos.z + currentHeight + currentZOffset;

    const camPos = new mp.Vector3(camX, camY, camZ);
    const lookAtPos = new mp.Vector3(pedPos.x, pedPos.y, pedPos.z + currentHeight);

    cam.setCoord(camPos.x, camPos.y, camPos.z);
    cam.pointAtCoord(lookAtPos.x, lookAtPos.y, lookAtPos.z);
    cam.setFov(currentFov);
}

export function switchCameraView(view: number) {
    if (!camActive) return;
    currentView = view;
}


// 180° rotate button - flips the fixed camera side
mp.events.add("rotateCam180", () => {
    if (!camActive) return;

    // Toggle between front and back view
    baseCameraHeading = (baseCameraHeading + 180) % 360;
});

// Player rotation via drag (from Vue)
mp.events.add('rotatePlayer', (delta: number) => {
    if (!camActive) return;

    const current = player.getHeading();
    player.setHeading(current + delta);
});

export function destroyCamera() {
    if (!camActive || !cam) return;

    cam.setActive(false);
    mp.game.cam.renderScriptCams(false, false, 700, true, false, 0);
    cam.destroy();
    cam = null;
    camActive = false;
}

export function isCameraActive() {
    return camActive;
}

// Event listeners
mp.events.add("camHead", () => switchCameraView(0));
mp.events.add("camTorso", () => switchCameraView(1));
mp.events.add("camLegs", () => switchCameraView(2));
mp.events.add("camFeet", () => switchCameraView(3));
mp.events.add("camWhole", () => switchCameraView(4));

// Camera zoom event
mp.events.add('adjustCameraZoom', (delta: number) => {
    if (!camActive) return;

    const config = viewConfigs[currentView];
    const zoomSpeed = 0.2;
    const minDistance = 0.5;
    const maxDistance = 6.0;

    // Adjust the target distance in the config
    config.distance = Math.max(minDistance, Math.min(maxDistance, config.distance + (delta * zoomSpeed)));
});

// Vertical camera movement (drag up/down)
mp.events.add('moveCameraVertical', (deltaY: number) => {
    if (!camActive) return;

    const config = viewConfigs[currentView];
    const moveSpeed = 0.003;
    const minHeight = -1.0;
    const maxHeight = 2.0;

    // Adjust the camera height (inverted because dragging down should move camera down)
    config.height = Math.max(minHeight, Math.min(maxHeight, config.height - (deltaY * moveSpeed)));
});

// Main render loop
mp.events.add("render", () => {
    if (camActive) {
        updateCameraPosition();
    }
});
