import { Chat } from "@/nui/chat";
import { ProgressBar } from "@/miscs/progressbar";
import { Sounds } from "@/miscs/sounds";
import { CAYO_REQUESTED_IPLS } from "@/miscs/cayoIpls";

const hudComponents = {
    HUD: 0,
    HUD_WANTED_STARS: 1,
    HUD_WEAPON_ICON: 2,
    HUD_CASH: 3,
    HUD_MP_CASH: 4,
    HUD_MP_MESSAGE: 5,
    HUD_VEHICLE_NAME: 6,
    HUD_AREA_NAME: 7,
    HUD_VEHICLE_CLASS: 8,
    HUD_STREET_NAME: 9,
    HUD_HELP_TEXT: 10,
    HUD_FLOATING_HELP_TEXT_1: 11,
    HUD_FLOATING_HELP_TEXT_2: 12,
    HUD_CASH_CHANGE: 13,
    HUD_RETICLE: 14,
    HUD_SUBTITLE_TEXT: 15,
    HUD_RADIO_STATIONS: 16,
    HUD_SAVING_GAME: 17,
    HUD_GAME_STREAM: 18,
    HUD_WEAPON_WHEEL: 19,
    HUD_WEAPON_WHEEL_STATS: 20,
    MAX_HUD_COMPONENTS: 21,
    MAX_HUD_WEAPONS: 22,
    MAX_SCRIPTED_HUD_COMPONENTS: 141
};
const componentsToHide = Object.values(hudComponents);

mp.events.add('render', () => {
    // 3. Loop through and hide them every frame
    for (const id of componentsToHide) {
        mp.game.ui.hideHudComponentThisFrame(id);
    }
});
//hide hud components
mp.game.hud.setShowHudComponentsThisFrameBatch(false, Object.values(hudComponents))
mp.events.add('render', () => {
    mp.game.hud.applyShowHudComponentsThisFrameBatch();

    // Disable weapon wheel (control 37 = SELECT_WEAPON)
    mp.game.controls.disableControlAction(0, 37, true);

    if (minimapHandle && mp.game.graphics.hasScaleformMovieLoaded(minimapHandle)) {
        mp.game.graphics.beginScaleformMovieMethod(minimapHandle, "SETUP_HEALTH_ARMOUR");
        mp.game.graphics.scaleformMovieMethodAddParamInt(3); // 3 = GOLF / hidden bars
        mp.game.graphics.endScaleformMovieMethod();
    }
});

mp.events.add('render', () => {
    mp.game.controls.disableControlAction(0, 37, true);
    if (mp.players.local.vehicle) {
        mp.game.audio.setRadioToStationName("OFF");
        mp.game.audio.setUserRadioControlEnabled(false);
    }
})

let minimapHandle: number;

async function setupMinimap() {
    minimapHandle = mp.game.graphics.requestScaleformMovie("minimap");
    while (!mp.game.graphics.hasScaleformMovieLoaded(minimapHandle)) {
        await mp.game.waitAsync(0);
    }
    mp.game.ui.setRadarBigmapEnabled(true, false);
    await mp.game.waitAsync(0);
    mp.game.ui.setRadarBigmapEnabled(false, false);
}

setupMinimap();


async function initMinimap() {
    let minimapHandle = mp.game.graphics.requestScaleformMovie("minimap");
    // wait until loaded
    while (!mp.game.graphics.hasScaleformMovieLoaded(minimapHandle)) {
        await mp.game.waitAsync(0);
    }

    // quick toggle to avoid breaking other minimap parts (community trick)
    mp.game.ui.setRadarBigmapEnabled(true, false);
    await mp.game.waitAsync(0);
    mp.game.ui.setRadarBigmapEnabled(false, false);
}

mp.events.add('render', () => {
    // Set radar zoom (same for both on foot and in vehicle)
    mp.game.audio.startAudioScene("CHARACTER_CHANGE_IN_SKY_SCENE");
    mp.game.ui.setRadarZoom(1200);
    mp.game.audio.setAudioFlag("DisableFlightMusic", true);
});

initMinimap();

let currentScreenshotObject = 'head';
const components = [
    { id: 0, name: 'Head' },
    { id: 1, name: 'Masks' },
    { id: 2, name: 'Hair Styles' },
    { id: 3, name: 'Torsos' },
    { id: 4, name: 'Legs' },
    { id: 5, name: 'Bags and Parachutes' },
    { id: 6, name: 'Shoes' },
    { id: 7, name: 'Accessories' },
    { id: 8, name: 'Undershirts' },
    { id: 9, name: 'Body Armors' },
    { id: 10, name: 'Decals' },
    { id: 11, name: 'Tops' }
];
const props = [
    { id: 0, name: 'Hats' },
    { id: 1, name: 'Glasses' },
    { id: 2, name: 'Ears' },
    { id: 6, name: 'Watches' },
    { id: 7, name: 'Bracelets' },
];

const invisible_drawable = -1
const invisible_texture = 1

// --- Screenshot Tool Logic ---
let spawnedPed: PedMp | null = null;
let cam: CameraMp | null = null;
let currentView = 0;

// New Configuration provided by user
const CAMERA_SETTINGS: any = {
    "CLOTHING": {
        "1": { fov: 30, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.65 }, // Masks
        "3": { fov: 55, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.3 },  // Torsos
        "4": { fov: 60, rotation: { x: 0, y: 0, z: 0 }, zPos: -0.46 }, // Legs
        "5": { fov: 40, rotation: { x: 0, y: 0, z: 180 }, zPos: 0.3 },  // Bags
        "6": { fov: 40, rotation: { x: 0, y: 0, z: 0 }, zPos: -0.85 }, // Shoes
        "7": { fov: 45, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.3 },  // Accessories
        "8": { fov: 45, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.3 },  // Undershirts
        "9": { fov: 45, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.3 },  // Body Armors
        "11": { fov: 55, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.26 } // Tops
    },
    "PROPS": {
        "0": { fov: 30, rotation: { x: 0, y: 0, z: 120 }, zPos: 0.75 }, // Hats
        "1": { fov: 20, rotation: { x: 0, y: 0, z: 0 }, zPos: 0.7 },  // Glasses
        "2": { fov: 20, rotation: { x: 0, y: 0, z: 237.5 }, zPos: 0.675 }, // Ears
        "6": { fov: 20, rotation: { x: 0, y: 0, z: 59 }, zPos: 0.03 },   // Watches
        "7": { fov: 20, rotation: { x: 0, y: 0, z: 250 }, zPos: 0.03 }   // Bracelets
    }
};

function setCameraView(type: string, id: number) {
    if (!spawnedPed || !spawnedPed.handle || !cam) return;

    // Resolve config
    let config = null;
    if (type === 'component') {
        config = CAMERA_SETTINGS.CLOTHING[id.toString()];
    } else {
        config = CAMERA_SETTINGS.PROPS[id.toString()];
    }

    // Default Fallback
    if (!config) {
        config = { fov: 30, rotation: { z: 180 }, zPos: 0 };
    }

    const pos = spawnedPed.position;
    const heading = spawnedPed.getHeading();

    // Math:
    // rotation.z is the angle offset from the ped's heading
    // Distance: Not provided, assuming 2.0m default
    const distance = 2.0;

    // Angle calculation:
    // Ped Heading (0=N, CW) + Config Rotation
    const totalAngle = (heading + config.rotation.z) % 360;
    const rad = totalAngle * Math.PI / 180;

    // In GTA: X = -sin(rad), Y = cos(rad) for a vector of that heading.
    const x = pos.x + (-Math.sin(rad) * distance);
    const y = pos.y + (Math.cos(rad) * distance);
    const z = pos.z + config.zPos;

    cam.setCoord(x, y, z);
    cam.pointAtCoord(pos.x, pos.y, pos.z + config.zPos);
    cam.setFov(config.fov);
}

let selectedType: string | null = null;
let selectedId: number = -1;

function getCurrentViewMaxValues(ped: PedMp) {
    if (!ped || !ped.handle || !selectedType || selectedId === -1) return null;

    const data: { drawables: Record<number, number> } = { drawables: {} };

    if (selectedType === 'component') {
        const count = ped.getNumberOfDrawableVariations(selectedId);
        // User wants object with drawables: { drawableMaxTextures: textures }
        for (let d = 0; d < count; d++) {
            const textureCount = ped.getNumberOfTextureVariations(selectedId, d);
            data.drawables[d] = textureCount;
        }
    } else if (selectedType === 'prop') {
        // Native: GET_NUMBER_OF_PED_PROP_DRAWABLE_VARIATIONS
        const count = ped.getNumberOfPropDrawableVariations(selectedId);
        for (let d = 0; d < count; d++) {
            // Native: GET_NUMBER_OF_PED_PROP_TEXTURE_VARIATIONS
            const textureCount = ped.getNumberOfPropTextureVariations(selectedId, d);
            data.drawables[d] = textureCount;
        }
    }

    return data;
}



mp.events.add('screenshotTool:select', (type: string, id: number) => {
    selectedType = type;
    selectedId = id;
    setCameraView(type, id);

    if (spawnedPed && mp.peds.exists(spawnedPed)) {
        // Determine which core body part is needed for the selected item
        let requiredCore: number[] = [];

        if (type === 'component') {
            // Check IDs.
            // Head-based: 1 (Masks)
            if ([1].includes(id)) requiredCore.push(0);

            // Torso-based: 3 (Torsos), 8 (Undershirts), 9 (Armor), 11 (Tops), 5 (Bags), 7 (Accessories)
            if ([3, 5, 7, 8, 9, 11].includes(id)) requiredCore.push(3);

            // Legs-based: 4 (Legs)
            if ([4].includes(id)) requiredCore.push(4);

            // Feet-based: 6 (Shoes)
            if ([6].includes(id)) requiredCore.push(6);

        } else if (type === 'prop') {
            // Head props: 0 (Hats), 1 (Glasses), 2 (Ears)
            if ([0, 1, 2].includes(id)) requiredCore.push(0);

            // Hand/Arm props: 6 (Watches), 7 (Bracelets)
            if ([6, 7].includes(id)) requiredCore.push(3);
        }

        // Always remove Hair (2) unless specifically needed?
        // If viewing head/mask, hair might clip or be desired.
        // Let's assume hair goes with Head.
        if (requiredCore.includes(0)) requiredCore.push(2);



        // Clear all others
        for (let i = 0; i < 12; i++) {
            if (type === 'component' && i === id) continue;

            if (requiredCore.includes(i)) {
                let drawableId = 0;
                // Use invisible arms (10) for props to hide hands, but keep structure valid
                if (type === 'prop' && i === 3) drawableId = 10;

                spawnedPed.setComponentVariation(i, drawableId, 0, 0); // Visible
            } else {
                spawnedPed.setComponentVariation(i, -1, 0, 0); // Hidden
            }
        }

        // Clear props
        for (let i = 0; i < 10; i++) {
            if (type === 'prop' && i === id) continue;
            spawnedPed.clearProp(i);
        }
    }
});

// State for screenshot process
let screenshotInterval: number | undefined;
let currentModelName: string = 'mp_m_freemode_01'; // Default

// Names for screenshot files
const CATEGORY_NAMES: any = {
    "component": {
        "1": "masks", "3": "torsos", "4": "legs", "5": "bags", "6": "shoes",
        "7": "accessories", "8": "undershirts", "9": "body_armors", "11": "tops"
    },
    "prop": {
        "0": "hats", "1": "glasses", "2": "ears", "6": "watches", "7": "bracelets"
    }
};

function spawnPedForScreenshot(modelName: string) {
    // Cleanup existing
    if (spawnedPed && mp.peds.exists(spawnedPed)) spawnedPed.destroy();

    currentModelName = modelName;

    // Spawn Ped
    const pos = mp.players.local.position;
    const heading = mp.players.local.getHeading();
    spawnedPed = mp.peds.new(mp.game.joaat(modelName), pos, heading, mp.players.local.dimension);
    spawnedPed.setComponentVariation(0, -1, 0, 0); // Faceless/Default

    // Setup Camera
    if (cam) cam.destroy();
    cam = mp.cameras.new('default', new mp.Vector3(pos.x, pos.y, pos.z), new mp.Vector3(0, 0, 0), 40);
    cam.setActive(true);
    mp.game.cam.renderScriptCams(true, false, 0, true, false);
    mp.players.local.setVisible(false, false)
    mp.players.local.setAlpha(0)

    // Initial View
    setCameraView('component', 3);
}

function startScreenshotProcess(onComplete?: () => void) {
    if (screenshotInterval) clearInterval(screenshotInterval);

    mp.gui.chat.push(`!{00FF00}DEBUG: Starting screenshot process for ${selectedType} ${selectedId}...`);

    if (!spawnedPed) {
        mp.gui.chat.push("!{FF0000}ERROR: No ped found.");
        return;
    }
    const data = getCurrentViewMaxValues(spawnedPed);
    if (!data || !spawnedPed || !mp.peds.exists(spawnedPed)) {
        mp.gui.chat.push("!{FF0000}ERROR: No valid data or ped found.");
        if (onComplete) onComplete();
        return;
    }

    // Flatten steps
    const steps: { d: number, t: number }[] = [];
    for (const [drawableStr, textureCount] of Object.entries(data.drawables)) {
        const d = parseInt(drawableStr);
        for (let t = 0; t < (textureCount as number); t++) {
            steps.push({ d, t });
        }
    }

    if (steps.length === 0) {
        mp.gui.chat.push("!{FFFF00}WARN: No variations found to screenshot.");
        if (onComplete) onComplete();
        return;
    }

    let index = 0;
    screenshotInterval = setInterval(() => {
        if (index >= steps.length) {
            clearInterval(screenshotInterval);
            screenshotInterval = undefined;
            mp.gui.chat.push(`!{00FF00}DONE: Screenshot process finished for ${selectedType} ${selectedId}.`);
            if (onComplete) onComplete();
            return;
        }

        const step = steps[index];
        if (spawnedPed && mp.peds.exists(spawnedPed) && selectedType) {
            if (selectedType === 'component') {
                spawnedPed.setComponentVariation(selectedId, step.d, step.t, 0);
            } else if (selectedType === 'prop') {
                // Native: SET_PED_PROP_INDEX
                mp.game.invoke('0x93376B65A266EB5F', spawnedPed.handle, selectedId, step.d, step.t, true);
            }

            // Capture Screenshot
            const nameMap = CATEGORY_NAMES[selectedType];
            const catName = nameMap ? nameMap[selectedId.toString()] : "unknown";
            // Format: mp_m_masks_1_1 || mp_f_masks_1_1
            const prefix = currentModelName === 'mp_m_freemode_01' ? 'mp_m' : 'mp_f';
            const filename = `${prefix}_${catName}_${step.d}_${step.t}.png`;
            mp.gui.takeScreenshot(filename, 1, 100, 0);
        } else {
            clearInterval(screenshotInterval); // Ped gone
        }

        index++;
    }, 500) as unknown as number;
}

mp.events.add('screenshotTool:start', () => {
    startScreenshotProcess();
});

mp.events.add('screenshotTool:startAll', () => {
    const models = ['mp_m_freemode_01', 'mp_f_freemode_01'];

    function processModel(modelIndex: number) {
        if (modelIndex >= models.length) {
            mp.gui.chat.push("!{00FF00}DONE: ALL MODELS FINSISHED.");
            if (spawnedPed && mp.peds.exists(spawnedPed)) spawnedPed.destroy();
            return;
        }

        const model = models[modelIndex];
        mp.gui.chat.push(`!{00FF00}Info: Switching to model ${model}`);
        spawnPedForScreenshot(model);

        // Allow some time for spawn/render
        setTimeout(() => {
            startCategories(modelIndex);
        }, 1000);
    }

    function startCategories(modelIndex: number) {
        const queue: { type: string, id: number }[] = [];
        // Build Queue
        for (const [idStr, _] of Object.entries(CATEGORY_NAMES.component)) {
            queue.push({ type: 'component', id: parseInt(idStr) });
        }
        for (const [idStr, _] of Object.entries(CATEGORY_NAMES.prop)) {
            queue.push({ type: 'prop', id: parseInt(idStr) });
        }

        mp.gui.chat.push(`!{00FF00}DEBUG: Processing ${queue.length} categories for model ${models[modelIndex]}...`);

        function processNextCategory() {
            if (queue.length === 0) {
                mp.gui.chat.push(`!{00FF00}DONE: Model ${models[modelIndex]} finished.`);
                // Proceed to next model
                processModel(modelIndex + 1);
                return;
            }

            const item = queue.shift();
            if (item) {
                // Simulate selection
                mp.events.call('screenshotTool:select', item.type, item.id);

                setTimeout(() => {
                    startScreenshotProcess(processNextCategory);
                }, 500);
            }
        }
        processNextCategory();
    }

    // Start with first model
    processModel(0);
});

// Chat.RegisterCommand('ped', () => {
//     spawnPedForScreenshot('mp_m_freemode_01');
//     mp.gui.chat.show(false);
//     NUI.call('screenshotTool:toggle', true);

//     mp.events.add('render', () => {
//         if (spawnedPed && mp.peds.exists(spawnedPed)) {
//             const p = spawnedPed.position;
//             mp.game.graphics.drawMarker(43, p.x, p.y, p.z - 0.99, 0, 0, 0, 0, 0, 0, 100, 100, 1000, 0, 255, 0, 255, false, false, 0, false, null, null, false);
//         }
//     });

// }, 0);



mp.events.add('screenshotTool:close', () => {
    if (screenshotInterval) {
        clearInterval(screenshotInterval);
        screenshotInterval = undefined;
    }

    mp.gui.chat.show(true);
    if (cam) {
        cam.setActive(false);
        cam.destroy();
        cam = null;
    }
    mp.game.cam.renderScriptCams(false, false, 0, true, false);
    // Optional: Destroy ped? User didn't explicitly ask, but for cleanup it's good practice.
    // However, user might want to see the ped after closing tool. Leaving it for now.
});
let cayoPericoLoaded = false;
let cayoIplsRequested = false;
const CAYO_FAKE_MAP_HASH = mp.game.joaat('h4_fake_islandx');
const CAYO_MAP_CENTER_X = 4700.0;
const CAYO_MAP_CENTER_Y = -5145.0;
const CAYO_WORLD_CENTER = new mp.Vector3(4840.571, -5174.425, 2.0);
const CAYO_LOAD_DISTANCE = 2000;
const CAYO_UNLOAD_DISTANCE = 2000;

function requestCayoIpls() {
    if (cayoIplsRequested) return;
    cayoIplsRequested = true;

    for (let i = CAYO_REQUESTED_IPLS.length - 1; i >= 0; i--) {
        mp.game.streaming.requestIpl(CAYO_REQUESTED_IPLS[i]);
    }

    // Mirror FiveM script behavior to reduce ocean clipping around island.
    mp.game.invoke('0xA51C4B86B71652AE', 0.0);
}

function setCayoWorldState(enabled: boolean) {
    if (cayoPericoLoaded === enabled) return;
    cayoPericoLoaded = enabled;

    mp.game.invoke('0x9A9D1BA639675CF1', 'HeistIsland', enabled ? 1 : 0);
    mp.game.invoke('0xF74B1FFA4A15FBEA', enabled ? 1 : 0);

    mp.game.audio.setAmbientZoneListStatePersistent(
        'AZL_DLC_Hei4_Island_Zones',
        enabled,
        enabled
    );
    mp.game.audio.setAmbientZoneListStatePersistent(
        'AZL_DLC_Hei4_Island_Disabled_Zones',
        !enabled,
        enabled
    );
}

function updateCayoWorldStreaming() {
    requestCayoIpls();

    const playerPos = mp.players.local.position;
    const distance = playerPos.subtract(CAYO_WORLD_CENTER).length();

    if (!cayoPericoLoaded && distance <= CAYO_LOAD_DISTANCE) {
        setCayoWorldState(true);
        return;
    }

    if (cayoPericoLoaded && distance >= CAYO_UNLOAD_DISTANCE) {
        setCayoWorldState(false);
    }
}

function applyCayoPericoMapOverrideThisFrame() {
    // Keep Los Santos pause-map active so city never disappears.
    mp.game.invoke('0x5E1460624D194A38', false);

    if (!cayoPericoLoaded) return;

    mp.game.ui.setRadarAsExteriorThisFrame();
    mp.game.ui.setRadarAsInteriorThisFrame(
        CAYO_FAKE_MAP_HASH,
        CAYO_MAP_CENTER_X,
        CAYO_MAP_CENTER_Y,
        0,
        0
    );
}

mp.events.add('render', () => {
    applyCayoPericoMapOverrideThisFrame();
});

updateCayoWorldStreaming();
setInterval(updateCayoWorldStreaming, 5000);

mp.events.add('playerReady', () => {
    requestCayoIpls();
    updateCayoWorldStreaming();
});

Chat.RegisterCommand('ped', (args: string[]) => {
    let model = args[0] || 'ig_barry';
    mp.peds.new(mp.game.joaat(model), mp.players.local.position, 0, mp.players.local.dimension);
}, 0)

// ============= CASINO PENTHOUSE SYSTEM =============
/**
 *  Vector3: 976.636, 70.295, 115.164
 *  IPL: vw_casino_penthouse
 */
let penthouseInteriorId = 0;

interface PenthouseConfig {
    tint_color: number;
    interior: string;
    pattern: string;
    spa: string;
    media_bar: string;
    dealer: string;
    arcade: string;
    bar_clutter: string;
    clutter_variation: string;
    light: string;
    party: string;
}

// Define presets
const penthousePresets: { [key: string]: PenthouseConfig } = {
    "sharp": {
        tint_color: 3,
        interior: "Set_Pent_Tint_Shell",
        pattern: "Set_Pent_Pattern_01",
        spa: "Set_Pent_Spa_Bar_Open",
        media_bar: "Set_Pent_Media_Bar_Open",
        dealer: "Set_Pent_Dealer",
        arcade: "Set_Pent_Arcade_Modern",
        bar_clutter: "",
        clutter_variation: "",
        light: "set_pent_bar_light_02",
        party: "set_pent_bar_party_2"
    },
    "timeless": {
        tint_color: 1,
        interior: "Set_Pent_Tint_Shell",
        pattern: "Set_Pent_Pattern_02",
        spa: "Set_Pent_Spa_Bar_Open",
        media_bar: "Set_Pent_Media_Bar_Open",
        dealer: "Set_Pent_Dealer",
        arcade: "Set_Pent_Arcade_Retro",
        bar_clutter: "",
        clutter_variation: "",
        light: "set_pent_bar_light_01",
        party: "set_pent_bar_party_0"
    },
    "vibrant": {
        tint_color: 2,
        interior: "Set_Pent_Tint_Shell",
        pattern: "Set_Pent_Pattern_09",
        spa: "Set_Pent_Spa_Bar_Open",
        media_bar: "Set_Pent_Media_Bar_Open",
        dealer: "Set_Pent_Dealer",
        arcade: "Set_Pent_Arcade_Modern",
        bar_clutter: "",
        clutter_variation: "",
        light: "set_pent_bar_light_0",
        party: "set_pent_bar_party_1"
    },
    "party": {
        tint_color: 2,
        interior: "Set_Pent_Tint_Shell",
        pattern: "Set_Pent_Pattern_03",
        spa: "Set_Pent_Spa_Bar_Open",
        media_bar: "Set_Pent_Media_Bar_Open",
        dealer: "Set_Pent_Dealer",
        arcade: "Set_Pent_Arcade_Retro",
        bar_clutter: "Set_Pent_Bar_Clutter",
        clutter_variation: "",
        light: "set_pent_bar_light_0",
        party: "set_pent_bar_party_1"
    },
    "trashed": {
        tint_color: 3,
        interior: "Set_Pent_Tint_Shell",
        pattern: "Set_Pent_Pattern_01",
        spa: "Set_Pent_Spa_Bar_Open",
        media_bar: "Set_Pent_Media_Bar_Open",
        dealer: "Set_Pent_Dealer",
        arcade: "Set_Pent_Arcade_Modern",
        bar_clutter: "Set_Pent_Bar_Clutter",
        clutter_variation: "Set_Pent_Clutter_03",
        light: "set_pent_bar_light_02",
        party: "set_pent_bar_party_after"
    },
    "minimal": {
        tint_color: 3,
        interior: "Set_Pent_Tint_Shell",
        pattern: "",
        spa: "Set_Pent_Spa_Bar_Closed",
        media_bar: "Set_Pent_Media_Bar_Closed",
        dealer: "Set_Pent_NoDealer",
        arcade: "",
        bar_clutter: "",
        clutter_variation: "",
        light: "",
        party: ""
    }
};

let currentPenthouseConfig: PenthouseConfig = { ...penthousePresets.sharp };

function reloadPenthouse() {
    if (penthouseInteriorId === 0) {
        Chat.AddMessage("Penthouse not loaded. Use /phload first.", "error");
        return;
    }

    // Disable all current props first
    for (const value of Object.values(currentPenthouseConfig)) {
        if (value && typeof value === 'string') {
            mp.game.interior.disableInteriorProp(penthouseInteriorId, value);
        }
    }

    // Enable new configuration
    for (const [key, value] of Object.entries(currentPenthouseConfig)) {
        if (value && typeof value === 'string' && key !== 'tint_color') {
            mp.game.interior.enableInteriorProp(penthouseInteriorId, value);
            mp.game.invoke("0xC1F1920BAF281317", penthouseInteriorId, value, currentPenthouseConfig.tint_color);
        }
    }

    mp.game.interior.refreshInterior(penthouseInteriorId);
}

// Load penthouse
Chat.RegisterCommand('phload', () => {
    mp.game.streaming.requestIpl("vw_casino_penthouse");

    setTimeout(() => {
        if (mp.game.streaming.isIplActive("vw_casino_penthouse")) {
            penthouseInteriorId = mp.game.interior.getInteriorAtCoords(976.636, 70.295, 115.164);
            reloadPenthouse();
            Chat.AddMessage("Casino Penthouse loaded!", "success");
        } else {
            Chat.AddMessage("Failed to load penthouse IPL.", "error");
        }
    }, 500);
}, 0);

// Unload penthouse
Chat.RegisterCommand('phunload', () => {
    mp.game.streaming.removeIpl("vw_casino_penthouse");

    for (const value of Object.values(currentPenthouseConfig)) {
        if (value && typeof value === 'string') {
            mp.game.interior.disableInteriorProp(penthouseInteriorId, value);
        }
    }

    penthouseInteriorId = 0;
    Chat.AddMessage("Casino Penthouse unloaded!", "success");
}, 0);

// Switch presets
Chat.RegisterCommand('phpreset', (args: string[]) => {
    const presetName = args[0]?.toLowerCase();

    if (!presetName) {
        Chat.AddMessage("Available presets: sharp, timeless, vibrant, party, trashed, minimal", "system");
        return;
    }

    if (!penthousePresets[presetName]) {
        Chat.AddMessage(`Preset '${presetName}' not found!`, "error");
        return;
    }

    currentPenthouseConfig = { ...penthousePresets[presetName] };
    reloadPenthouse();
    Chat.AddMessage(`Switched to ${presetName} preset!`, "success");
}, 0);

// Individual property commands
Chat.RegisterCommand('phtint', (args: string[]) => {
    const tint = parseInt(args[0]);
    if (isNaN(tint) || tint < 0 || tint > 3) {
        Chat.AddMessage("Usage: /phtint [0-3] (0=Random, 1=Pink, 2=HotPink/Blue, 3=DarkBlue)", "system");
        return;
    }
    currentPenthouseConfig.tint_color = tint;
    reloadPenthouse();
    Chat.AddMessage(`Tint set to ${tint}`, "success");
}, 0);

Chat.RegisterCommand('phpattern', (args: string[]) => {
    const pattern = parseInt(args[0]);
    if (isNaN(pattern) || pattern < 1 || pattern > 9) {
        Chat.AddMessage("Usage: /phpattern [1-9]", "system");
        return;
    }

    if (currentPenthouseConfig.pattern) {
        mp.game.interior.disableInteriorProp(penthouseInteriorId, currentPenthouseConfig.pattern);
    }

    currentPenthouseConfig.pattern = `Set_Pent_Pattern_0${pattern}`;
    reloadPenthouse();
    Chat.AddMessage(`Pattern set to ${pattern}`, "success");
}, 0);

Chat.RegisterCommand('pharcade', (args: string[]) => {
    const type = args[0]?.toLowerCase();

    if (!type || (type !== 'modern' && type !== 'retro' && type !== 'off')) {
        Chat.AddMessage("Usage: /pharcade [modern/retro/off]", "system");
        return;
    }

    if (currentPenthouseConfig.arcade) {
        mp.game.interior.disableInteriorProp(penthouseInteriorId, currentPenthouseConfig.arcade);
    }

    currentPenthouseConfig.arcade = type === 'off' ? '' : `Set_Pent_Arcade_${type === 'modern' ? 'Modern' : 'Retro'}`;
    reloadPenthouse();
    Chat.AddMessage(`Arcade set to ${type}`, "success");
}, 0);

Chat.RegisterCommand('phparty', (args: string[]) => {
    const partyType = args[0]?.toLowerCase();

    if (!partyType || !['0', '1', '2', 'after', 'off'].includes(partyType)) {
        Chat.AddMessage("Usage: /phparty [0/1/2/after/off] (0=Pink, 1=Yellow, 2=Blue, after=Trashed)", "system");
        return;
    }

    if (currentPenthouseConfig.party) {
        mp.game.interior.disableInteriorProp(penthouseInteriorId, currentPenthouseConfig.party);
    }

    currentPenthouseConfig.party = partyType === 'off' ? '' : `set_pent_bar_party_${partyType}`;
    reloadPenthouse();
    Chat.AddMessage(`Party mode set to ${partyType}`, "success");
}, 0);

Chat.RegisterCommand('phlight', (args: string[]) => {
    const light = args[0]?.toLowerCase();

    if (!light || !['0', '01', '02', 'off'].includes(light)) {
        Chat.AddMessage("Usage: /phlight [0/01/02/off] (0=Yellow, 01=Pink, 02=Blue)", "system");
        return;
    }

    if (currentPenthouseConfig.light) {
        mp.game.interior.disableInteriorProp(penthouseInteriorId, currentPenthouseConfig.light);
    }

    currentPenthouseConfig.light = light === 'off' ? '' : `set_pent_bar_light_${light}`;
    reloadPenthouse();
    Chat.AddMessage(`Lights set to ${light}`, "success");
}, 0);

Chat.RegisterCommand('phclutter', (args: string[]) => {
    const enabled = args[0]?.toLowerCase() === 'on';

    if (currentPenthouseConfig.bar_clutter) {
        mp.game.interior.disableInteriorProp(penthouseInteriorId, currentPenthouseConfig.bar_clutter);
    }

    currentPenthouseConfig.bar_clutter = enabled ? 'Set_Pent_Bar_Clutter' : '';
    reloadPenthouse();
    Chat.AddMessage(`Bar clutter ${enabled ? 'enabled' : 'disabled'}`, "success");
}, 0);

Chat.RegisterCommand('phhelp', () => {
    Chat.AddMessage("=== Penthouse Commands ===", "system");
    Chat.AddMessage("/phload - Load penthouse", "system");
    Chat.AddMessage("/phunload - Unload penthouse", "system");
    Chat.AddMessage("/phpreset [sharp/timeless/vibrant/party/trashed/minimal]", "system");
    Chat.AddMessage("/phtint [0-3] - Change color theme", "system");
    Chat.AddMessage("/phpattern [1-9] - Change carpet pattern", "system");
    Chat.AddMessage("/pharcade [modern/retro/off] - Toggle arcade", "system");
    Chat.AddMessage("/phparty [0/1/2/after/off] - Party decorations", "system");
    Chat.AddMessage("/phlight [0/01/02/off] - Bar lights", "system");
    Chat.AddMessage("/phclutter [on/off] - Bar clutter", "system");
}, 0);

// ============= END PENTHOUSE SYSTEM =============

async function loadCasinoPenthouseProps() {
    // 1. Get Interior ID
    const phIntID = mp.game.interior.getInteriorAtCoords(976.636, 70.295, 115.164);
    if (phIntID === 0) return;

    // 2. Load IPL
    mp.game.streaming.requestIpl("vw_casino_penthouse");

    // 3. Define Base Props
    const phPropList = [
        "Set_Pent_Tint_Shell",
        "Set_Pent_Spa_Bar_Open",
        "Set_Pent_Media_Bar_Open",
        "Set_Pent_Dealer",
        "Set_Pent_Arcade_Modern",
        "Set_Pent_Bar_Clutter",
        "Set_Pent_Clutter_03",
        "Set_Pent_TV_01"
    ];

    // 4. HARD RESET: Disable everything first
    // Important: We loop 1 to 9 to ensure NO conflicting wallpapers remain
    for (let i = 1; i <= 9; i++) {
        mp.game.interior.disableInteriorProp(phIntID, `Set_Pent_Pattern_0${i}`);
    }

    // Disable base props just to be safe
    for (const prop of phPropList) {
        mp.game.interior.disableInteriorProp(phIntID, prop);
    }

    // Refresh to clear the old state
    mp.game.interior.refreshInterior(phIntID);

    // 5. ENABLE Base Props
    for (const prop of phPropList) {
        mp.game.interior.enableInteriorProp(phIntID, prop);
    }

    // 6. APPLY THE SPECIFIC LOOK
    // Enable Contemporary pattern for clean beige look
    mp.game.interior.enableInteriorProp(phIntID, "Set_Pent_Pattern_01");

    // 7. Set Color Tint to Warm/Beige
    // Index 3 = Warm/Beige
    mp.game.invoke("0xC1F1920BAF281317", phIntID, "Set_Pent_Tint_Shell", 3);

    // 8. Final Refresh
    mp.game.interior.refreshInterior(phIntID);
}

loadCasinoPenthouseProps();

// List of all possible IPLs related to the Pillbox Hospital area
const pillboxIpls = [
    "rc12b_default",
    "rc12b_fixed",
    "rc12b_destroyed",
    "rc12b_hospitalinterior",
    "rc12b_hospitalinterior_lod"
];

const unloadPillbox = () => {
    // 1. Remove the IPLs
    pillboxIpls.forEach(ipl => {
        if (mp.game.streaming.isIplActive(ipl)) {
            mp.game.streaming.removeIpl(ipl);
        }
    });

    // 2. Clear the Interior State at the hospital coordinates
    const interiorID = mp.game.interior.getInteriorAtCoords(356.12, -585.34, 28.82);

    if (interiorID !== 0) {
        // Disabling common prop sets that cause flickering or double doors
        mp.game.interior.disableInteriorProp(interiorID, "hospitaldoorsanim");
        mp.game.interior.disableInteriorProp(interiorID, "hospitaldoorsfixed");

        // Force the engine to update the interior state
        mp.game.interior.refreshInterior(interiorID);
    }

    // Optional: Log for debugging
    // mp.gui.chat.push("Pillbox default IPLs unloaded.");
};

// Execute when the player is ready
mp.events.add("playerReady", () => {
    unloadPillbox();
    const stats = [
        "SP0_SHOOTING_ABILITY", "SP0_STAMINA", "SP0_STRENGTH",
        "SP0_STEALTH", "SP0_FLYING_ABILITY", "SP0_WHEELIE_ABILITY",
        "SP0_LUNG_CAPACITY"
    ];
    stats.forEach(stat => {
        mp.game.stats.statSetInt(mp.game.joaat(stat), 100, false);
    });
});

// If you are using a hot-reloader or changing maps mid-session,
// you can also call this via a custom event from server-side.
mp.events.add("client:unloadPillbox", () => {
    unloadPillbox();
});

mp.nametags.enabled = false;
let blip = mp.game.ui.getFirstBlipInfoId(5);

if (mp.game.ui.doesBlipExist(blip)) {
    // 0 = No display, 3 = No display on main map, but on minimap, etc.
    mp.game.ui.setBlipDisplay(blip, 0);
}


// Salvăm handle-ul ca număr pentru native
let localPropHandle: number | null = null;


const animDict = '17mov_garbage';
const animClip = 'prop_dumpster_01a_1'; // Animația tomberonului
const propModel = 'prop_dumpster_01a';

// Comanda 1: Spawn
Chat.RegisterCommand(
    'spawndumpster',
    async (args: string[]) => {
        // Curățăm prop-ul vechi dacă există
        if (localPropHandle !== null && mp.game.entity.doesExist(localPropHandle)) {
            // Îl trimitem sub mapă (SET_ENTITY_COORDS) pentru că delete-ul nativ face uneori figuri
            mp.game.invoke('0x06843DA7060A026B', localPropHandle, 0.0, 0.0, -100.0, false, false, false);
            localPropHandle = null;
        }

        const player = mp.players.local;
        const pos = player.position;
        const heading = player.getHeading();

        // Poziție la 2 metri în fața ta
        const x = pos.x + Math.sin((-heading * Math.PI) / 180.0) * 2.0;
        const y = pos.y + Math.cos((-heading * Math.PI) / 180.0) * 2.0;
        const z = pos.z - 1.0;

        const modelHash = mp.game.joaat(propModel);

        // Încărcare Model
        mp.game.streaming.requestModel(modelHash);
        let waitModel = 0;
        while (!mp.game.streaming.hasModelLoaded(modelHash) && waitModel < 100) {
            await mp.game.waitAsync(10);
            waitModel++;
        }

        if (!mp.game.streaming.hasModelLoaded(modelHash)) {
            return mp.gui.chat.push('!{red}[Eroare] Modelul nu s-a încărcat. Verifică DLC-ul!');
        }

        // CREATE_OBJECT nativ (isNetwork=false, scriptHost=true, dynamic=true)
        localPropHandle = mp.game.invoke('0x509D5878EB39E842', modelHash, x, y, z, false, true, true);

        // Setăm rotația (SET_ENTITY_HEADING)
        mp.game.invoke('0x8E2530AA8ADA980E', localPropHandle, 0.0, 0.0, heading, 2, true);

        // Freeze (FREEZE_ENTITY_POSITION)
        mp.game.invoke('0x428CA6DBD1094446', localPropHandle, true);

        mp.gui.chat.push(`!{green}Spawnat cu succes! Handle nativ: ${localPropHandle}`);
    },
    0 // Permission level
);


// Comanda 2: Animație
Chat.RegisterCommand(
    'startpropanim',
    async (args: string[]) => {
        if (localPropHandle === null || !mp.game.entity.doesExist(localPropHandle)) {
            return mp.gui.chat.push('!{red}Trebuie să folosești /spawndumpster mai întâi!');
        }

        // Încărcare Dicționar Animație
        mp.game.streaming.requestAnimDict(animDict);
        let waitAnim = 0;
        while (!mp.game.streaming.hasAnimDictLoaded(animDict) && waitAnim < 100) {
            await mp.game.waitAsync(10);
            waitAnim++;
        }

        if (!mp.game.streaming.hasAnimDictLoaded(animDict)) {
            return mp.gui.chat.push('!{red}[Eroare] AnimDict nu există pe client! RageMP nu a descărcat .ycd-ul.');
        }

        // Verificăm dacă animația chiar există în dicționar
        // GET_ANIM_DURATION(char* animDict, char* animName)
        const animDuration = mp.game.invokeFloat('0xFEDDF04D62B8D790', animDict, animClip);
        mp.gui.chat.push(`!{yellow}Durată Animație citită: ${animDuration} secunde.`);

        if (animDuration <= 0) {
            return mp.gui.chat.push('!{red}[Eroare] Numele animației e greșit SAU nu se potrivește cu modelul tomberonului!');
        }

        // PLAY_ENTITY_ANIM
        mp.game.invoke(
            '0x7FB218262B810701',
            localPropHandle,
            animClip,
            animDict,
            2.0,     // blend in
            false,   // loop
            false,   // stayInAnim
            false,   // p6
            0.0,     // delta
            0        // bitset
        );

        mp.gui.chat.push('!{green}PLAY_ENTITY_ANIM a fost trimis către motorul GTA.');

        // După jumătate de secundă, forțăm animația la 50% să vedem dacă sare brusc
        setTimeout(() => {
            if (localPropHandle && mp.game.entity.doesExist(localPropHandle)) {
                // SET_ENTITY_ANIM_CURRENT_TIME
                mp.game.invoke('0x4487C259F0F70977', localPropHandle, animDict, animClip, 0.5);
                mp.gui.chat.push('!{yellow}Am forțat animația manual la 50%. A sărit capacul?');
            }
        }, 500);
    },
    0 // Permission level
);

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const ROBBERY_DURATION_MS = 20000;
const ROBBERY_ALARM_CHANCE = 1;
const ROBBERY_ALARM_SOUND_NAME = 'STORE_ALARM.mp3';

async function playStoreAlarmSequenceAt(ped: PedMp, durationMs: number = 9000) {
    if (!ped || !mp.peds.exists(ped)) return;

    const pos = ped.position;
    Sounds.playNetworked(
        ROBBERY_ALARM_SOUND_NAME,
        { x: pos.x, y: pos.y, z: pos.z },
        0.3,
        50,
        0,
        true
    )
}

async function setClerkHandsUpState(ped: PedMp) {
    if (!ped || !mp.peds.exists(ped)) return;

    const dict = 'mp_am_hold_up';
    mp.game.streaming.requestAnimDict(dict);
    while (!mp.game.streaming.hasAnimDictLoaded(dict)) {
        await wait(10);
        if (!ped || !mp.peds.exists(ped)) return;
    }

    mp.game.invoke('0x9F8AA94D6D97DBF4', ped.handle, true); // SET_BLOCKING_OF_NON_TEMPORARY_EVENTS
    mp.game.invoke('0x971D38760FBC02EF', ped.handle, true); // SET_PED_KEEP_TASK
    ped.taskPlayAnim(dict, 'handsup_base', 2.0, -2.0, -1, 1, 1.0, false, false, false);
}

function playClerkRobberyVoice(ped: PedMp) {
    if (!ped || !mp.peds.exists(ped)) return;

    // Typical frightened store-clerk voice style during hold-ups.
    mp.game.audio.playPedAmbientSpeechNative(ped.handle, 'SHOP_SCARED', 'SPEECH_PARAMS_FORCE_SHOUTED', 0);

    // Fallback style line shortly after, in case this model voice pack lacks SHOP_SCARED.
    setTimeout(() => {
        if (!ped || !mp.peds.exists(ped)) return;
        mp.game.audio.playPedAmbientSpeechNative(ped.handle, 'GENERIC_FRIGHTENED_HIGH', 'SPEECH_PARAMS_FORCE_SHOUTED', 0);
    }, 1200);
}

function isLocalPlayerFreeAimingAtPed(ped: PedMp): boolean {
    if (!ped || !mp.peds.exists(ped)) return false;

    const isFreeAiming = Boolean(mp.game.invoke('0x2E397FD2ECD37C87', 0)); // IS_PLAYER_FREE_AIMING (local player)
    if (!isFreeAiming) return false;

    return Boolean(mp.game.invoke('0x3C06B5C839B38F7B', 0, ped.handle)); // IS_PLAYER_FREE_AIMING_AT_ENTITY
}

async function waitForAimAtPed(ped: PedMp, holdMs: number = 300, timeoutMs: number = 30000): Promise<boolean> {
    const startAt = Date.now();
    let aimingSince = 0;

    while (Date.now() - startAt < timeoutMs) {
        if (!ped || !mp.peds.exists(ped)) return false;

        if (isLocalPlayerFreeAimingAtPed(ped)) {
            if (aimingSince === 0) aimingSince = Date.now();
            if (Date.now() - aimingSince >= holdMs) {
                return true;
            }
        } else {
            aimingSince = 0;
        }

        await wait(50);
    }

    return false;
}


async function executeRobberySequence(clerkPed: any) {
    const baseDict = "mp_am_hold_up";
    const finalDict = "oddjobs@shop_robbery@rob_till";

    // 1. Încărcăm dicționarele
    mp.game.streaming.requestAnimDict(baseDict);
    mp.game.streaming.requestAnimDict(finalDict);

    while (!mp.game.streaming.hasAnimDictLoaded(baseDict) || !mp.game.streaming.hasAnimDictLoaded(finalDict)) {
        await wait(10);
    }

    if (!clerkPed || !mp.peds.exists(clerkPed)) return;

    // Keep the ped locked in scripted behavior so ambient AI does not cancel animations.
    mp.game.invoke('0x9F8AA94D6D97DBF4', clerkPed.handle, true); // SET_BLOCKING_OF_NON_TEMPORARY_EVENTS
    mp.game.invoke('0x971D38760FBC02EF', clerkPed.handle, true); // SET_PED_KEEP_TASK
    mp.game.ai.clearPedTasksImmediately(clerkPed.handle);

    const playSequenceAnim = async (dict: string, name: string, duration: number, flag: number, rate: number = 1.0) => {
        if (!clerkPed || !mp.peds.exists(clerkPed)) return false;

        // Use slower blend to make transitions smoother and less forced.
        clerkPed.taskPlayAnim(dict, name, 2.0, -2.0, -1, flag, rate, false, false, false);

        // Wait a short time for task scheduler to start the animation.
        for (let i = 0; i < 8; i++) {
            if (!clerkPed || !mp.peds.exists(clerkPed)) return false;
            const isPlaying = Boolean(mp.game.invoke('0x1F0B79228E461EC9', clerkPed.handle, dict, name, 3)); // IS_ENTITY_PLAYING_ANIM
            if (isPlaying) {
                break;
            }
            await wait(50);
        }

        await wait(duration);
        return true;
    };

    // 20s total to match progressbar duration.
    const panicSequence = [
        { dict: baseDict, name: "handsup_base", flag: 1, duration: 5000, rate: 1.0 },
        { dict: baseDict, name: "cower_loop", flag: 1, duration: 5000, rate: 1.0 },
        { dict: baseDict, name: "wary_loop", flag: 1, duration: 2000, rate: 1.0 },
        { dict: finalDict, name: "loop", flag: 1, duration: 8000, rate: 1.0 }
    ];

    // 3. Execute animations sequentially for a synced robbery timeline.
    let checkedAlarmChance = false;
    for (const anim of panicSequence) {
        if (!checkedAlarmChance && anim.name === 'cower_loop') {
            checkedAlarmChance = true;
            if (Math.random() < ROBBERY_ALARM_CHANCE) {
                mp.gui.chat.push('!{ff5555}Casierul a apasat butonul de alarma!');
                playStoreAlarmSequenceAt(clerkPed, 9000);
            }
        }

        const ok = await playSequenceAnim(anim.dict, anim.name, anim.duration, anim.flag, anim.rate);
        if (!ok) return;
    }
}

Chat.RegisterCommand('spawnrobped', async (args: string[]) => {
    const player = mp.players.local;
    const pos = player.position;
    const heading = player.getHeading();

    // Poziție la 2 metri în fața ta
    const x = pos.x + Math.sin((-heading * Math.PI) / 180.0) * 2.0;
    const y = pos.y + Math.cos((-heading * Math.PI) / 180.0) * 2.0;
    const z = pos.z;

    // Spawnăm un casier de magazin pentru comportament apropiat de robbery-urile GTA.
    const clerkModel = mp.game.joaat("mp_m_shopkeep_01");
    mp.game.streaming.requestModel(clerkModel);
    while (!mp.game.streaming.hasModelLoaded(clerkModel)) {
        await wait(10);
    }

    const clerkPed = mp.peds.new(clerkModel, new mp.Vector3(x, y, z), heading, mp.players.local.dimension);
    await wait(500);

    mp.gui.chat.push('!{ffaa00}Tintește casierul pentru a începe jaful...');

    const started = await waitForAimAtPed(clerkPed, 300, 30000);
    if (!started) {
        mp.gui.chat.push('!{ff4444}Jaful a fost anulat: nu ai țintit casierul la timp.');
        return;
    }

    ProgressBar.start('Robbing Register', ROBBERY_DURATION_MS, (success: boolean) => {
        if (!clerkPed || !mp.peds.exists(clerkPed)) return;

        if (!success) {
            mp.game.ai.clearPedTasksImmediately(clerkPed.handle);
            mp.gui.chat.push('!{ff4444}Jaful a fost anulat.');
            return;
        }

        setClerkHandsUpState(clerkPed);
        mp.gui.chat.push('!{00ff88}Jaful s-a încheiat.');
    }, true);

    playClerkRobberyVoice(clerkPed);
    executeRobberySequence(clerkPed);
}, 5);
