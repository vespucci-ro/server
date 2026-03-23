import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { NUI } from "@/nui/browser";
import { TextUI } from "@/nui/textui";
import { blipManager } from "..";
import { Notifications } from "@/nui/notifications";
import { player } from "@/players/data";

// --- Types ---
interface TuningState {
    paint?: { paintType?: number; primary?: number; secondary?: number; chameleonIndex?: number; primaryRGB?: number[]; secondaryRGB?: number[]; pearlescentColor?: number };
    wheelType?: number;
    mods?: Array<{ modIndex: number; modValue: number }>;
    camber?: { front: number; rear: number };
    neon?: { enabled?: boolean[]; colorRgb?: number[]; };
    headlightColor?: number;
    trackWidth?: number[];
    wheelRadius?: number;
    wheelWidth?: number;
    windowTint?: number;
    plateStyle?: number;
    wheelColor?: number;
}

// --- Data ---
const vTuning = [
    { modIndex: 0, name: 'Spoilere', priceStep: 500, mods: [] },
    { modIndex: 1, name: 'Bara Fata', priceStep: 500, mods: [] },
    { modIndex: 2, name: 'Bara Spate', priceStep: 500, mods: [] },
    { modIndex: 3, name: 'Praguri Laterale', priceStep: 500, mods: [] },
    { modIndex: 4, name: 'Toba', priceStep: 500, mods: [] },
    { modIndex: 5, name: 'Cadru', priceStep: 500, mods: [] },
    { modIndex: 6, name: 'Grila', priceStep: 500, mods: [] },
    { modIndex: 7, name: 'Capota', priceStep: 500, mods: [] },
    { modIndex: 8, name: 'Aripa', priceStep: 500, mods: [] },
    { modIndex: 9, name: 'Aripa Dreapta', priceStep: 500, mods: [] },
    { modIndex: 10, name: 'Plafon', priceStep: 500, mods: [] },
    { modIndex: 11, name: 'Motor', priceStep: 1000, mods: [] },
    { modIndex: 12, name: 'Frane', priceStep: 800, mods: [] },
    { modIndex: 13, name: 'Transmisie', priceStep: 900, mods: [] },
    { modIndex: 14, name: 'Claxoane', priceStep: 300, mods: [] },
    { modIndex: 15, name: 'Suspensie', priceStep: 700, mods: [] },
    { modIndex: 16, name: 'Armura', priceStep: 1200, mods: [] },
    { modIndex: 18, name: 'Turbo', priceStep: 1500, mods: [] },
    { modIndex: 22, name: 'Faruri Xenon', priceStep: 400, tag: 'Ticket Xenon', mods: [] },
    { modIndex: 23, name: 'Roti Fata', priceStep: 600, mods: [] },
    { modIndex: 24, name: 'Roti Spate', priceStep: 600, mods: [] },
    { modIndex: 25, name: 'Suport Numar', priceStep: 200, mods: [] },
    { modIndex: 27, name: 'Design Interior', priceStep: 300, mods: [] },
    { modIndex: 28, name: 'Ornamente', priceStep: 300, mods: [] },
    { modIndex: 30, name: 'Design Bord', priceStep: 300, mods: [] },
    { modIndex: 33, name: 'Volan', priceStep: 300, mods: [] },
    { modIndex: 34, name: 'Schimbator', priceStep: 300, mods: [] },
    { modIndex: 35, name: 'Plachete', priceStep: 300, mods: [] },
    { modIndex: 38, name: 'Hidraulica', priceStep: 2000, mods: [] },
    { modIndex: 40, name: 'Boost', priceStep: 2000, mods: [] },
    { modIndex: 48, name: 'Decaluri', priceStep: 500, mods: [] },
    { modIndex: 66, name: 'Culoare 1', priceStep: 400, mods: [] },
    { modIndex: 67, name: 'Culoare 2', priceStep: 400, mods: [] },
    { modIndex: 26, name: 'Placi Personalizate', priceStep: 200, mods: [] },
    { modIndex: 29, name: 'Bord', priceStep: 300, mods: [] },
    { modIndex: 31, name: 'Difuzor Usa', priceStep: 300, mods: [] },
    { modIndex: 32, name: 'Scaune', priceStep: 300, mods: [] },
    { modIndex: 36, name: 'Difuzoare', priceStep: 300, mods: [] },
    { modIndex: 37, name: 'Portbagaj', priceStep: 300, mods: [] },
    { modIndex: 39, name: 'Bloc Motor', priceStep: 500, mods: [] },
    { modIndex: 41, name: 'Biele', priceStep: 300, mods: [] },
    { modIndex: 42, name: 'Capac Aripa', priceStep: 300, mods: [] },
    { modIndex: 43, name: 'Antene', priceStep: 300, mods: [] },
    { modIndex: 44, name: 'Finisaj', priceStep: 300, mods: [] },
    { modIndex: 45, name: 'Rezervor', priceStep: 300, mods: [] },
    { modIndex: 46, name: 'Geamuri', priceStep: 300, mods: [] },
];

const paintTypes = [
    { index: 0, name: 'Normal (Clasic)', price: 1000 },
    { index: 1, name: 'Metalic', price: 1200 },
    { index: 3, name: 'Mat', price: 1500 },
    { index: 4, name: 'Metal', price: 1700 },
    { index: 5, name: 'Crom', price: 2000 },
    { index: 7, name: 'Cameleon', price: 3000, tag: 'Ticket Chameleon' },
];

const chameleonPaints = [
    { index: 161, name: 'Anodized Red' },
    { index: 162, name: 'Anodized Wine' },
    { index: 163, name: 'Anodized Purple' },
    { index: 164, name: 'Anodized Blue' },
    { index: 165, name: 'Anodized Green' },
    { index: 166, name: 'Anodized Lime' },
    { index: 167, name: 'Anodized Copper' },
    { index: 168, name: 'Anodized Bronze' },
    { index: 169, name: 'Anodized Champagne' },
    { index: 170, name: 'Anodized Gold' },
    { index: 171, name: 'Green Blue Flip' },
    { index: 172, name: 'Green Red Flip' },
    { index: 173, name: 'Green Brown Flip' },
    { index: 174, name: 'Green Turquoise Flip' },
    { index: 175, name: 'Green Purple Flip' },
    { index: 176, name: 'Teal Purple Flip' },
    { index: 177, name: 'Turquoise Red Flip' },
    { index: 178, name: 'Turquoise Purple Flip' },
    { index: 179, name: 'Cyan Purple Flip' },
    { index: 180, name: 'Blue Pink Flip' },
    { index: 181, name: 'Blue Green Flip' },
    { index: 182, name: 'Purple Red Flip' },
    { index: 183, name: 'Purple Green Flip' },
    { index: 184, name: 'Magenta Green Flip' },
    { index: 185, name: 'Magenta Yellow Flip' },
    { index: 186, name: 'Burgundy Green Flip' },
    { index: 187, name: 'Magenta Cyan Flip' },
    { index: 188, name: 'Copper Purple Flip' },
    { index: 189, name: 'Magenta Orange Flip' },
    { index: 190, name: 'Red Orange Flip' },
    { index: 191, name: 'Orange Purple Flip' },
    { index: 192, name: 'Orange Blue Flip' },
    { index: 193, name: 'White Purple Flip' },
    { index: 194, name: 'Red Rainbow Flip' },
    { index: 195, name: 'Blue Rainbow Flip' },
    { index: 196, name: 'Dark Green Pearl' },
    { index: 197, name: 'Dark Teal Pearl' },
    { index: 198, name: 'Dark Blue Pearl' },
    { index: 199, name: 'Dark Purple Pearl' },
    { index: 200, name: 'Oil Slick Pearl' },
    { index: 201, name: 'Light Green Pearl' },
    { index: 202, name: 'Light Blue Pearl' },
    { index: 203, name: 'Light Purple Pearl' },
    { index: 204, name: 'Light Pink Pearl' },
    { index: 205, name: 'Off White Prisma' },
    { index: 206, name: 'Pink Pearl' },
    { index: 207, name: 'Yellow Pearl' },
    { index: 208, name: 'Green Pearl' },
    { index: 209, name: 'Blue Pearl' },
    { index: 210, name: 'Cream Pearl' },
    { index: 211, name: 'White Prisma' },
    { index: 212, name: 'Graphite Prisma' },
    { index: 213, name: 'Dark Blue Prisma' },
    { index: 214, name: 'Dark Purple Prisma' },
    { index: 215, name: 'Hot Pink Prisma' },
    { index: 216, name: 'Red Prisma' },
    { index: 217, name: 'Green Prisma' },
    { index: 218, name: 'Black Prisma' },
    { index: 219, name: 'Oil Slick Prisma' },
    { index: 220, name: 'Rainbow Prisma' },
    { index: 221, name: 'Black Holo' },
    { index: 222, name: 'White Holo' },
    { index: 223, name: 'YKTA Monochrome' },
    { index: 224, name: 'YKTA Nite Day' },
    { index: 225, name: 'YKTA Verlierer2' },
    { index: 226, name: 'YKTA Sprunk EX' },
    { index: 227, name: 'YKTA Vice City' },
    { index: 228, name: 'YKTA Synthwave' },
    { index: 229, name: 'YKTA Four Season' },
    { index: 230, name: 'YKTA M9 Throwback' },
    { index: 231, name: 'YKTA Bubblegum' },
    { index: 232, name: 'YKTA Full Rainbow' },
    { index: 233, name: 'YKTA Sunsets' },
    { index: 234, name: 'YKTA The Seven' },
    { index: 235, name: 'YKTA Kamen Rider' },
    { index: 236, name: 'YKTA Chromabera' },
    { index: 237, name: 'YKTA Christmas' },
    { index: 238, name: 'YKTA Temperatur' },
    { index: 239, name: 'YKTA HSW' },
    { index: 240, name: 'YKTA Electro' },
    { index: 241, name: 'YKTA Monika' },
    { index: 242, name: 'YKTA Fubuki' },
].map(p => ({ ...p, price: 3000 }));

const wheelTypes = [
    { index: -1, name: 'Standard', wheelCount: 0 },
    { index: 0, name: 'Sport', wheelCount: 300 },
    { index: 1, name: 'Muscle', wheelCount: 300 },
    { index: 2, name: 'Lowrider', wheelCount: 300 },
    { index: 3, name: 'SUV', wheelCount: 300 },
    { index: 4, name: 'Offroad', wheelCount: 300 },
    { index: 5, name: 'Tuner', wheelCount: 300 },
    { index: 6, name: 'Roti Moto', wheelCount: 300 },
    { index: 7, name: 'Premium', wheelCount: 300 },
    { index: 8, name: "Benny's Original", wheelCount: 300 },
    { index: 9, name: "Benny's Bespoke", wheelCount: 300 },
    { index: 10, name: 'Roti Descoperite', wheelCount: 300 },
    { index: 11, name: 'Strada', wheelCount: 300 },
    { index: 12, name: 'Pista', wheelCount: 300 },
];

// Static wheel mod counts per wheel type (GTA V doesn't update getNumMods dynamically)
const getWheelCountForType = (wheelTypeIndex: number): number => {
    const found = wheelTypes.find(wt => wt.index === wheelTypeIndex);
    return found ? found.wheelCount : 0;
};

const xenonColors = [
    { index: 255, name: 'Alb Standard', price: 100 }, { index: 0, name: 'Alb', price: 200 }, { index: 1, name: 'Albastru', price: 200 },
    { index: 2, name: 'Albastru Electric', price: 200 }, { index: 3, name: 'Verde', price: 200 }, { index: 4, name: 'Verde Lime', price: 250 },
    { index: 5, name: 'Galben', price: 250 }, { index: 6, name: 'Auriu', price: 300 }, { index: 7, name: 'Portocaliu', price: 300 },
    { index: 8, name: 'Rosu', price: 300 }, { index: 9, name: 'Roz', price: 350 }, { index: 10, name: 'Roz Intens', price: 350 },
    { index: 11, name: 'Mov', price: 350 }, { index: 12, name: 'Negru Luminos', price: 400 },
];

const wheelColors = Array.from({ length: 160 }, (_, i) => ({ index: i, name: `Culoare ${i}`, price: 200 }));
const pearlescentColors = Array.from({ length: 160 }, (_, i) => ({ index: i, name: `Perlat ${i}`, price: 350 }));

const GTA_ONLINE_NEON_COLORS = [
    { name: 'Alb', rgb: [222, 222, 255] }, { name: 'Albastru', rgb: [2, 21, 255] }, { name: 'Albastru Electric', rgb: [3, 83, 255] },
    { name: 'Verde Menta', rgb: [0, 255, 140] }, { name: 'Verde Lime', rgb: [94, 255, 1] }, { name: 'Galben', rgb: [255, 255, 0] },
    { name: 'Auriu', rgb: [255, 150, 0] }, { name: 'Portocaliu', rgb: [255, 62, 0] }, { name: 'Rosu', rgb: [255, 1, 1] },
    { name: 'Roz', rgb: [255, 50, 100] }, { name: 'Roz Intens', rgb: [255, 5, 190] }, { name: 'Mov', rgb: [35, 1, 255] },
    { name: 'Negru Luminos', rgb: [15, 3, 255] },
];

const windowTints = [
    { index: 0, name: 'Fara', price: 0 }, { index: -1, name: 'Standard', price: 0 }, { index: 1, name: 'Negru Total', price: 600 },
    { index: 2, name: 'Fumuriu Inchis', price: 450 }, { index: 3, name: 'Fumuriu Deschis', price: 400 },
    { index: 5, name: 'Limuzina', price: 500 }, { index: 6, name: 'Verde', price: 350 },
];

const plateStyles = [
    { index: 0, name: 'Albastru pe Alb 1', price: 250 }, { index: 1, name: 'Galben pe Negru', price: 250 },
    { index: 2, name: 'Galben pe Albastru', price: 250 }, { index: 3, name: 'Albastru pe Alb 2', price: 250 },
    { index: 4, name: 'Albastru pe Alb 3', price: 250 },
];


// --- Local State ---
const vehicleTuningStates = new Map<number, TuningState>();
let tuningMenuOpen = false;
let initialTuningState: TuningState | null = null;
let closestTuning: any = null;

// --- Tuning Application Logic ---
function applyTuning(vehicle: VehicleMp, data: TuningState) {
    if (!vehicle || !vehicle.handle) return;

    // Safety check: If data is completely empty/null, stop here to avoid resetting vehicle to defaults
    if (!data || Object.keys(data).length === 0) return;

    // Cache the state for physics loop
    vehicleTuningStates.set(vehicle.remoteId, data);

    const { paint, wheelType, mods, neon, headlightColor, windowTint, plateStyle, wheelColor } = data;

    // ModKit Safety Logic:
    // Only set ModKit 0 if we actually have data that requires it (visual mods, paint config, or wheel type).
    // Setting ModKit 0 blindly on a fresh spawn resets the random variation colors to stock.
    const hasVisualMods = (mods && mods.length > 0) || (typeof wheelType === 'number') || !!paint;

    if (hasVisualMods && vehicle.getNumModKits() > 0) {
        // Only set if not already set to prevent flicker
        if (vehicle.getModKit() !== 0) {
            vehicle.setModKit(0);
        }
    }

    // Apply wheel type FIRST (must be after modkit, before wheel mods)
    const finalWheelType = typeof wheelType === 'number' ? wheelType : -1;
    // Only change wheel type if it is explicitly in the data
    if (typeof wheelType === 'number') {
        vehicle.setWheelType(finalWheelType);
    }

    const vAny = vehicle as any;

    if (paint) {
        const { primary, secondary, paintType, chameleonIndex, primaryRGB, secondaryRGB, pearlescentColor } = paint;
        const extra = vehicle.getExtraColours(0, 0);
        const currentPearl = extra.pearlescentColor;
        const currentWheelColor = extra.wheelColor;
        const finalPearlescent = typeof pearlescentColor === 'number' ? pearlescentColor : currentPearl;

        if (typeof chameleonIndex === 'number') {
            // Apply Chameleon
            // IMPORTANT: Clear RGB overrides when applying chameleon to prevent conflict
            if (vAny.clearCustomPrimaryColour) vAny.clearCustomPrimaryColour();
            if (vAny.clearCustomSecondaryColour) vAny.clearCustomSecondaryColour();

            vehicle.setColours(chameleonIndex, chameleonIndex);
            // Use '7' as the magic paint type for chameleon support
            vehicle.setModColor1(7, chameleonIndex, finalPearlescent);
            vehicle.setModColor2(7, chameleonIndex);
        } else {
            // Standard Paint or RGB
            if (typeof primary === 'number' && typeof secondary === 'number') vehicle.setColours(primary, secondary);
            if (typeof paintType === 'number') {
                vehicle.setModColor1(paintType, primary || 0, finalPearlescent);
                vehicle.setModColor2(paintType, secondary || 0);
            }
            // RGB Overrides
            if (primaryRGB) vehicle.setCustomPrimaryColour(primaryRGB[0], primaryRGB[1], primaryRGB[2]);
            if (secondaryRGB) vehicle.setCustomSecondaryColour(secondaryRGB[0], secondaryRGB[1], secondaryRGB[2]);
        }

        // FIX: Moved inside 'if (paint)' block.
        // Only clear custom colors if we are actively managing paint AND they are missing from the data.
        // If 'paint' is undefined (fresh spawn without tuning), we do NOT want to clear the spawn colors.
        if (!primaryRGB && !chameleonIndex && vAny.clearCustomPrimaryColour) vAny.clearCustomPrimaryColour();
        if (!secondaryRGB && !chameleonIndex && vAny.clearCustomSecondaryColour) vAny.clearCustomSecondaryColour();

        // Keep pearlescent synced independently of wheel color changes.
        if (typeof finalPearlescent === 'number') {
            vehicle.setExtraColours(finalPearlescent, currentWheelColor);
        }
    }

    // Apply Wheel Color if present, preserving Pearlescent
    if (typeof wheelColor === 'number') {
        const { pearlescentColor } = vehicle.getExtraColours(0, 0);
        vehicle.setExtraColours(pearlescentColor, wheelColor);
    }

    // Apply mods - separate wheel mods from others
    const wheelMods: any[] = [];
    const otherMods: any[] = [];

    if (Array.isArray(mods)) {
        mods.forEach(m => {
            if (m.modIndex === 23 || m.modIndex === 24) {
                wheelMods.push(m);
            } else {
                otherMods.push(m);
            }
        });
    }

    // Apply non-wheel mods first
    otherMods.forEach(m => {
        if (m.modIndex === 22) return; // Skip Xenon here, handled via toggleMod below
        try { vehicle.setMod(m.modIndex, m.modValue); } catch { }
    });

    // Apply wheel mods LAST
    wheelMods.forEach(m => {
        try {
            // Ensure wheel type is set before modding wheels
            vehicle.setWheelType(finalWheelType);
            vehicle.setMod(m.modIndex, m.modValue);
        } catch { }
    });

    if (neon) {
        if (neon.enabled) neon.enabled.forEach((s, i) => vehicle.setNeonLightEnabled(i, !!s));
        if (neon.colorRgb) vehicle.setNeonLightsColour(neon.colorRgb[0], neon.colorRgb[1], neon.colorRgb[2]);
    }

    if (typeof headlightColor === 'number') {
        vehicle.toggleMod(22, true);
        mp.game.invoke("0xE41033B25D003A07", vehicle.handle, headlightColor);
    }

    if (typeof windowTint === 'number') {
        vehicle.setWindowTint(windowTint === -1 ? 4 : windowTint);
    }

    if (typeof plateStyle === 'number') {
        vehicle.setNumberPlateTextIndex(plateStyle);
    }

    applyPhysicsMods(vehicle, data);
}
function applyPhysicsMods(vehicle: VehicleMp, data: TuningState) {
    if (data.camber) {
        vehicle.setHandling('fCamberFront', data.camber.front || 0);
        vehicle.setHandling('fCamberRear', data.camber.rear || 0);

        // Visual camber
        if (data.camber.front) {
            vehicle.setWheelCamber(0, data.camber.front);
            vehicle.setWheelCamber(1, -data.camber.front);
        }
        if (data.camber.rear) {
            vehicle.setWheelCamber(2, data.camber.rear);
            vehicle.setWheelCamber(3, -data.camber.rear);
        }
    }

    if (data.trackWidth) {
        data.trackWidth.forEach((w, i) => {
            let val = w || 0;
            // Enforce sign: Left (0, 2) must be Negative. Right (1, 3) must be Positive.
            // Using absolute value of input to ensure user's slider magnitude is respected irrespective of sign.
            const absVal = Math.abs(val);
            if (i === 0 || i === 2) {
                // Left
                vehicle.setWheelTrackWidth(i, -absVal);
            } else {
                // Right
                vehicle.setWheelTrackWidth(i, absVal);
            }
        });
    }

    if (typeof data.wheelRadius === 'number') {
        vehicle.setWheelRadius(data.wheelRadius);
    }

    if (typeof data.wheelWidth === 'number') {
        vehicle.setWheelWidth(data.wheelWidth);
    }
}

function applyPhysicsModsLoop() {
    // Loop through all known states and apply physics if vehicle is streamed in
    vehicleTuningStates.forEach((state, remoteId) => {
        const vehicle = mp.vehicles.atRemoteId(remoteId);
        if (vehicle && vehicle.handle) {
            applyPhysicsMods(vehicle, state);
        }
    });
}

// --- Locations & Render ---
const tuningLocations = [
    { name: 'Tuning', position: new mp.Vector3(-340.17, -139.14, 39.01) },
    { name: 'Tuning', position: new mp.Vector3(731.36, -1088.70, 22.17) },
    { name: 'Tuning', position: new mp.Vector3(1768.27, 3329.99, 41.44) },
    { name: 'Tuning', position: new mp.Vector3(-1156.75, -2005.31, 13.18) },
    { name: 'Tuning', position: new mp.Vector3(1174.53, 2640.74, 37.76) },
    { name: 'Tuning', position: new mp.Vector3(110.08, 6626.95, 31.79) },
    { name: 'Tuning', position: new mp.Vector3(-212.07, -1324.57, 30.89) },
    { name: 'Tuning', position: new mp.Vector3(480.54, -1318.00, 29.20) },
    { name: 'Tuning', position: new mp.Vector3(-3205.14, 842.53, 8.93) },
    { name: 'Tuning', position: new mp.Vector3(-1077.06, -846.93, 4.88) },
    { name: 'Tuning', position: new mp.Vector3(-34.91, -1052.16, 28.40) },
    { name: 'Tuning', position: new mp.Vector3(965.26, -108.64, 74.36) },
    { name: 'Tuning', position: new mp.Vector3(548.63, -199.30, 54.49) },
    { name: 'Tuning', position: new mp.Vector3(2523.07, 4104.94, 38.64) },
    // { name: 'Tuning', position: new mp.Vector3(-1022.24, -1430.90, 4.59) }
    //{x: -1022.48095703125, y: -1430.98583984375, z: 5.426576614379883, h: -123.07090759277344}
    //{x: -1612.5755615234375, y: -834.025146484375, z: 10.065543174743652, h: -49.199462890625}
    { name: 'Tuning', position: new mp.Vector3(-1612.5755615234375, -834.025146484375, 10.065543174743652) }
];

mp.events.add('Core:PlayerReady', () => {
    // Blips can be created here
    tuningLocations.forEach(loc => {
        // BlipManager.create(...)
        blipManager.createBlip('Tuning', loc.position, 72, 0, 0.8, true)
    });
});

mp.events.add('render', () => {
    if (!closestTuning) return
    let dist = Math.sqrt(mp.game.system.vdist(closestTuning.position.x, closestTuning.position.y, closestTuning.position.z, player.position.x, player.position.y, player.position.z))
    if (dist < 10) {
        mp.game.graphics.drawMarker(44, closestTuning.position.x, closestTuning.position.y, closestTuning.position.z, 0, 0, 0, 0, 0, 0, 1.2, 1.2, 1.2, 255, 255, 255, 100, true, true, 0, true, null, null, false)
    }
})

mp.events.add('render', () => {
    const player = mp.players.local;
    if (!closestTuning) {
        tuningLocations.forEach(loc => {
            if (mp.game.system.vdist(loc.position.x, loc.position.y, loc.position.z, player.position.x, player.position.y, player.position.z) < 20) {
                closestTuning = loc;
            }
        });
    } else {
        const dist = mp.game.system.vdist(closestTuning.position.x, closestTuning.position.y, closestTuning.position.z, player.position.x, player.position.y, player.position.z);
        //if dist < 10 draw marker

        if (dist < 2) {
            TextUI.Show('E', 'Open Tuning');
        } else {
            closestTuning = null;
            closeTuningMenu();
        }
    }
    // Watchdog logic integrated into render for smoothness - Run ALWAYS
    applyPhysicsModsLoop();

    if (tuningMenuOpen) return;

    const now = Date.now();
    mp.vehicles.forEach((vehicle: VehicleMp) => {
        if (!vehicle.handle) return;
        const data = vehicle.getVariable('tuning');

        // Skip if data is null/undefined to save resources
        if (!data) return;

        const last = vehicleResyncAt.get(vehicle.remoteId) || 0;
        if (!vehicleTuningStates.has(vehicle.remoteId) || now - last > 5000) {
            applyTuning(vehicle, data);
            vehicleResyncAt.set(vehicle.remoteId, now);
        }
    });



});

function closeTuningMenu() {
    if (tuningMenuOpen) {
        mp.events.callRemote('tuning:resetPreview');
        NUI.call('closeTuning');
        NUI.SetFocus(false, false);
        tuningMenuOpen = false;
    }
}

// Periodic Sync Implementation to fix reconnect issues
const vehicleResyncAt = new Map<number, number>();


Keybinds.register("Tuning", false, () => {
    if (closestTuning && !tuningMenuOpen && mp.players.local.vehicle) {
        openTuningMenu();
    }
}, Key.E, false);

// --- Sync Handlers ---
mp.events.add('client:applySyncedPart', (vehicleRemoteId, syncDataJson) => {
    const vehicle = mp.vehicles.atRemoteId(vehicleRemoteId);
    if (!vehicle) return;

    const part = JSON.parse(syncDataJson);
    const state = vehicleTuningStates.get(vehicleRemoteId) || {};

    // Update local state partially
    if (part.type === 'camber') state.camber = { front: part.front, rear: part.rear };
    if (part.type === 'trackWidth') {
        if (!state.trackWidth) state.trackWidth = [0, 0, 0, 0];
        state.trackWidth[part.index] = part.width;
    }
    if (part.type === 'wheelRadius') {
        state.wheelRadius = part.radius;
    }
    if (part.type === 'wheelWidth') {
        state.wheelWidth = part.width;
    }

    // RGB Updates
    if (part.type === 'colorRGB') {
        if (!state.paint) state.paint = {};
        if (part.modIndex === 66) state.paint.primaryRGB = [part.r, part.g, part.b];
        else if (part.modIndex === 67) state.paint.secondaryRGB = [part.r, part.g, part.b];

        // Remove chameleon if RGB is applied
        delete state.paint.chameleonIndex;
    }

    if (part.type === 'wheelColor') {
        state.wheelColor = part.value;
    }

    if (part.type === 'pearlescentColor') {
        if (!state.paint) state.paint = {};
        state.paint.pearlescentColor = part.value;
    }

    if (part.type === 'neonColorRGB') {
        if (!state.neon) state.neon = {};
        state.neon.colorRgb = [part.r, part.g, part.b];
    }

    if (part.type === 'neonEnabled') {
        if (!state.neon) state.neon = { enabled: [false, false, false, false] };
        if (!state.neon.enabled) state.neon.enabled = [false, false, false, false];
        state.neon.enabled[part.index] = part.status;
    }

    // Chameleon State Update
    if (part.type === 'chameleon') {
        if (!state.paint) state.paint = {};
        state.paint.chameleonIndex = part.index;
        // Clean up other paint props that might conflict
        delete state.paint.primaryRGB;
        delete state.paint.secondaryRGB;
        delete state.paint.paintType;
    }

    // Paint Type State Update
    if (part.type === 'paintType') {
        if (!state.paint) state.paint = {};
        state.paint.paintType = part.paintType;
        // Clean up chameleon
        delete state.paint.chameleonIndex;
    }

    if (part.type === 'color') {
        if (!state.paint) state.paint = {};
        state.paint.primary = part.primary;
        state.paint.secondary = part.secondary;
    }

    // Apply immediate visual
    if (part.type === 'mod') {
        if (typeof part.modIndex === 'number' && typeof part.modValue === 'number' && part.modIndex >= 0) {
            if (part.modIndex === 23 || part.modIndex === 24) {
                // For wheel mods, ensure wheel type from state is applied first
                const wheelTypeToUse = state.wheelType !== undefined ? state.wheelType : vehicle.getWheelType();
                vehicle.setWheelType(wheelTypeToUse);
                vehicle.setMod(part.modIndex, part.modValue);
            } else if (part.modIndex === 18 || part.modIndex === 22) {
                // Toggle mods (Turbo/Xenon)
                vehicle.toggleMod(part.modIndex, part.modValue > -1);
            } else {
                vehicle.setMod(part.modIndex, part.modValue);
            }
        }
    }

    vehicleTuningStates.set(vehicleRemoteId, state);

    // Logic from old applySyncedPart for completeness:
    switch (part.type) {
        case 'color':
            vehicle.setColours(typeof part.primary === 'number' ? part.primary : 0, typeof part.secondary === 'number' ? part.secondary : 0);
            break;
        case 'colorRGB':
            if (part.modIndex === 66) vehicle.setCustomPrimaryColour(part.r, part.g, part.b);
            else if (part.modIndex === 67) vehicle.setCustomSecondaryColour(part.r, part.g, part.b);
            break;
        case 'paintType':
            {
                vehicle.setModKit(0);
                const { pearlescentColor, wheelColor } = vehicle.getExtraColours(0, 0);
                const pearl = typeof state.paint?.pearlescentColor === 'number' ? state.paint.pearlescentColor : pearlescentColor;
                vehicle.setModColor1(part.paintType, 0, pearl);
                vehicle.setModColor2(part.paintType, 0);
                vehicle.setExtraColours(pearl, wheelColor);
                if (state.paint?.primaryRGB) vehicle.setCustomPrimaryColour(state.paint.primaryRGB[0], state.paint.primaryRGB[1], state.paint.primaryRGB[2]);
                if (state.paint?.secondaryRGB) vehicle.setCustomSecondaryColour(state.paint.secondaryRGB[0], state.paint.secondaryRGB[1], state.paint.secondaryRGB[2]);
                // Restore wheel type from state after setModKit
                if (state.wheelType !== undefined) vehicle.setWheelType(state.wheelType);
            }
            break;
        case 'chameleon':
            {
                vehicle.setModKit(0);
                const pearl = typeof part.pearlescent === 'number' ? part.pearlescent : 0;
                vehicle.setColours(part.index, part.index);
                vehicle.setModColor1(7, part.index, pearl);
                vehicle.setModColor2(7, part.index);
                // Restore wheel type from state after setModKit
                if (state.wheelType !== undefined) vehicle.setWheelType(state.wheelType);
            }
            break;
        case 'wheelColor':
            {
                const { pearlescentColor } = vehicle.getExtraColours(0, 0);
                vehicle.setExtraColours(pearlescentColor, part.value);
            }
            break;
        case 'pearlescentColor':
            {
                const { wheelColor } = vehicle.getExtraColours(0, 0);
                vehicle.setExtraColours(part.value, wheelColor);

                if (state.paint?.chameleonIndex !== undefined) {
                    vehicle.setModKit(0);
                    vehicle.setModColor1(7, state.paint.chameleonIndex, part.value);
                } else if (typeof state.paint?.paintType === 'number') {
                    const { colorPrimary } = vehicle.getColours(0, 0);
                    vehicle.setModKit(0);
                    vehicle.setModColor1(state.paint.paintType, colorPrimary, part.value);
                }
            }
            break;
        case 'wheelType':
            if (typeof part.wheelType === 'number') {
                state.wheelType = part.wheelType;
                vehicle.setModKit(0);
                vehicle.setWheelType(part.wheelType);
            }
            break;
        case 'windowTint': if (typeof part.value === 'number') vehicle.setWindowTint(part.value); break;
        case 'plateStyle': if (typeof part.value === 'number') vehicle.setNumberPlateTextIndex(part.value); break;
        case 'neonEnabled': vehicle.setNeonLightEnabled(part.index, part.status); break;
        case 'neonColor': vehicle.setNeonLightsColour(part.r, part.g, part.b); break;
        case 'neonColorRGB': vehicle.setNeonLightsColour(part.r, part.g, part.b); break;
        case 'headlightsColor':
            vehicle.toggleMod(22, true);
            mp.game.invoke("0xE41033B25D003A07", vehicle.handle, part.color);
            break;
    }

    // Apply physics immediately
    applyPhysicsMods(vehicle, state);
});

mp.events.add('client:applyFullSync', (vehicleId, dataJson) => {
    const veh = mp.vehicles.atRemoteId(vehicleId);
    if (!veh) return;
    try {
        const data = JSON.parse(dataJson);
        applyTuning(veh, data);
    } catch (e) {
        console.error("[TUNING] Failed to parse applyFullSync data:", e);
    }
});

// Data Handler - Main Sync Point
mp.events.addDataHandler('tuning', (entity: EntityMp, value: any) => {
    if (entity.type === 'vehicle') {
        // Prevent jitter if we are currently tuning THIS vehicle
        if (tuningMenuOpen && mp.players.local.vehicle && entity === mp.players.local.vehicle) {
            return;
        }
        applyTuning(entity as VehicleMp, value);
    }
});

mp.events.add('entityStreamIn', (entity) => {
    if (entity.type === 'vehicle') {
        const tuning = entity.getVariable('tuning');
        if (tuning) {
            vehicleResyncAt.set(entity.remoteId, 0);
            applyTuning(entity as VehicleMp, tuning);
        }
    }
});

mp.events.add('tuning:purchaseComplete', (vehicleRemoteId) => {
    const veh = mp.vehicles.atRemoteId(vehicleRemoteId);
    if (veh) {
        const tuning = veh.getVariable('tuning');
        if (tuning) applyTuning(veh, tuning);
    }
    tuningMenuOpen = false;
    NUI.SetFocus(false, false);
});

// Events linked to Vue
mp.events.add('tuning:close', () => {
    tuningMenuOpen = false;
    NUI.SetFocus(false, false);
    NUI.call('tuning:hide');
    mp.events.callRemote('tuning:resetPreview');
});

// Debounce timers
let modChangeTimeout: number | null = null;
let visualModChangeTimeout: number | null = null;
let pendingModChange: { modIndex: any, modValue: any } | null = null;

mp.events.add('tuning:previewMod', (modIndex, modValue) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    const remoteId = veh.remoteId;

    if (modIndex === 'paintType') {
        const state = vehicleTuningStates.get(remoteId) || {};
        if (!state.paint) state.paint = {};
        state.paint.paintType = modValue;
        delete state.paint.chameleonIndex;
        vehicleTuningStates.set(remoteId, state);

        const { colorPrimary, colorSecondary } = veh.getColours(0, 0);
        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'paintType', paintType: modValue, primary: colorPrimary, secondary: colorSecondary }));
        return;
    }

    if (modIndex === 'chameleon') {
        const state = vehicleTuningStates.get(remoteId) || {};
        if (!state.paint) state.paint = {};
        state.paint.chameleonIndex = modValue;
        delete state.paint.primaryRGB;
        delete state.paint.secondaryRGB;
        delete state.paint.paintType;
        vehicleTuningStates.set(remoteId, state);

        // Apply instantly for local preview (hover) instead of waiting for persisted sync.
        const { pearlescentColor } = veh.getExtraColours(0, 0);
        veh.setModKit(0);
        const vAny = veh as any;
        if (vAny.clearCustomPrimaryColour) vAny.clearCustomPrimaryColour();
        if (vAny.clearCustomSecondaryColour) vAny.clearCustomSecondaryColour();
        veh.setColours(modValue, modValue);
        veh.setModColor1(7, modValue, pearlescentColor);
        veh.setModColor2(7, modValue);

        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'chameleon', index: modValue, pearlescent: pearlescentColor }));
        return;
    }

    if (modIndex === 'wheelType') {
        const state = vehicleTuningStates.get(remoteId) || {};
        state.wheelType = modValue;
        vehicleTuningStates.set(remoteId, state);
        veh.setModKit(0);
        veh.setWheelType(modValue);
        applyPhysicsMods(veh, state);
        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'wheelType', wheelType: modValue }));
        return;
    }

    if (modIndex === 'wheelColor') {
        const { pearlescentColor } = veh.getExtraColours(0, 0);
        veh.setExtraColours(pearlescentColor, modValue);
        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'wheelColor', value: modValue, pearlescent: pearlescentColor }));
        return;
    }

    if (modIndex === 'pearlescentColor') {
        const { wheelColor } = veh.getExtraColours(0, 0);
        veh.setExtraColours(modValue, wheelColor);

        const state = vehicleTuningStates.get(remoteId) || {};
        if (!state.paint) state.paint = {};
        state.paint.pearlescentColor = modValue;
        vehicleTuningStates.set(remoteId, state);

        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'pearlescentColor', value: modValue }));
        return;
    }

    if (modIndex === 'headlightColor' || modIndex === 22) {
        veh.toggleMod(22, true);
        mp.game.invoke("0xE41033B25D003A07", veh.handle, modValue);
        const state = vehicleTuningStates.get(remoteId) || {};
        state.headlightColor = modValue;
        vehicleTuningStates.set(remoteId, state);
        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'headlightsColor', color: modValue }));
        return;
    }

    if (typeof modIndex === 'number' && modIndex >= 0 && modIndex < 50) {
        try {
            if (modIndex === 23 || modIndex === 24) {
                const state = vehicleTuningStates.get(remoteId);
                if (state && state.wheelType !== undefined) veh.setWheelType(state.wheelType);
            }
            veh.setMod(modIndex, modValue);
        } catch { }

        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({
            type: 'mod',
            modIndex,
            modValue
        }));
    }
});

mp.events.add('tuning:applyMod', async (modIndex, modValue) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    // Ticket Check
    const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
    if (modIndex === 11 && modValue === 3) {
        const owned = currentTuning.mods?.some(m => m.modIndex === 11 && m.modValue === 3);
        if (!owned && !(await checkTicket('Ticket Engine'))) return;
    }
    if (modIndex === 23 && modValue > 51) {
        const owned = currentTuning.mods?.some(m => m.modIndex === 23 && m.modValue === modValue);
        if (!owned && !(await checkTicket('Ticket Wheels'))) return;
    }

    const remoteId = veh.remoteId;

    // Explicitly handle special strings that might come from UI 'standard mod' handler
    if (modIndex === 'paintType') {
        mp.events.call('tuning:changePaintType', modValue);
        return;
    } else if (modIndex === 'chameleon') {
        mp.events.call('tuning:changeChameleonPaint', modValue);
        return;
    } else if (modIndex === 'wheelType') {
        mp.events.call('tuning:changeWheelType', modValue);
        return;
    } else if (modIndex === 'wheelColor') {
        mp.events.call('tuning:changeWheelColor', modValue);
        return;
    } else if (modIndex === 'pearlescentColor') {
        mp.events.call('tuning:changePearlescentColor', modValue);
        return;
    } else if (modIndex === 55) { // Window Tint
        mp.events.call('tuning:changeWindowTint', modValue); // Use local event to handle preview
        return;
    } else if (modIndex === 'plateStyle') { // Plate Style
        veh.setNumberPlateTextIndex(modValue);
        mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({ type: 'plateStyle', value: modValue }));
        return;
    }

    // Debounce visual application to prevent crashes on spam
    if (typeof modIndex === 'number' && modIndex >= 0 && modIndex < 50) {
        if (visualModChangeTimeout) {
            clearTimeout(visualModChangeTimeout);
        }

        visualModChangeTimeout = setTimeout(() => {
            try {
                if (modIndex === 23 || modIndex === 24) {
                    const state = vehicleTuningStates.get(veh.remoteId);
                    // Ensure wheel type is preserved
                    if (state && state.wheelType !== undefined) veh.setWheelType(state.wheelType);
                }

                veh.setMod(modIndex, modValue);

                if (modIndex === 23 || modIndex === 24) {
                    // Wheel changed: Reset state width/radius logic
                    const state = vehicleTuningStates.get(veh.remoteId);
                    if (state) {
                        state.wheelWidth = 0.50;
                        state.wheelRadius = 0.69;
                        vehicleTuningStates.set(veh.remoteId, state);

                        // Reset native values to defaults
                        resetWheelStats(veh);

                        // Re-apply physics with new safe defaults
                        applyPhysicsMods(veh, state);
                    }
                } else if (modIndex === 55) {
                    // Window Tint is special? Handled above... wait logic here handles visual only
                    // Typically tint is separate but if handled via setMod too...
                } else {
                    // Other visual mods might trigger physics reset? Unlikely.
                    // But re-applying physics loop ensures consistency.
                    // const state = vehicleTuningStates.get(veh.remoteId);
                    // if (state) applyPhysicsMods(veh, state);
                }
            } catch { }
            visualModChangeTimeout = null;
        }, 50); // 50ms buffer for visual updates
    }

    // Debounce regular mod changes for server sync
    pendingModChange = { modIndex, modValue };

    if (modChangeTimeout) {
        clearTimeout(modChangeTimeout);
    }

    modChangeTimeout = setTimeout(() => {
        if (pendingModChange) {
            mp.events.callRemote('tuning:syncPart', remoteId, JSON.stringify({
                type: 'mod',
                modIndex: pendingModChange.modIndex,
                modValue: pendingModChange.modValue
            }));
            pendingModChange = null;
        }
        modChangeTimeout = null;
    }, 100);
});

let camberChangeTimeout: number | null = null;
let trackWidthChangeTimeout: number | null = null;

mp.events.add('tuning:changeCamber', async (axis, val) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
    const alreadyHasCamber = currentTuning.camber && (currentTuning.camber.front !== 0 || currentTuning.camber.rear !== 0);
    if (!alreadyHasCamber && !(await checkTicket('Ticket Camber'))) return;

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    const currentCamber = state.camber || { front: 0, rear: 0 };
    if (axis === 0) currentCamber.front = val;
    else currentCamber.rear = val;

    state.camber = currentCamber;
    vehicleTuningStates.set(veh.remoteId, state);

    // Apply immediately for visual feedback
    applyPhysicsMods(veh, state);

    // Debounce server sync
    if (camberChangeTimeout) clearTimeout(camberChangeTimeout);
    camberChangeTimeout = setTimeout(() => {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'camber', front: currentCamber.front, rear: currentCamber.rear }));
        camberChangeTimeout = null;
    }, 200);
});

mp.events.add('tuning:changeTrackWidth', (wheelIndex, width) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;
    const state = vehicleTuningStates.get(veh.remoteId) || {};
    const trackWidth = state.trackWidth || [0, 0, 0, 0];

    // Clamping Logic: +/- 0.15 from Base
    // Clamping Logic: Match UI Slider Range (-1.10 to 1.10)
    // We removed the relative clamp (base +/- 0.15) as it was confusing users and restricting valid values.
    let finalWidth = Math.max(-1.10, Math.min(1.10, width));

    /*
    if (initialTuningState && initialTuningState.trackWidth && typeof initialTuningState.trackWidth[wheelIndex] === 'number') {
        const base = initialTuningState.trackWidth[wheelIndex];
        const min = base - 0.15;
        const max = base + 0.15;
        // Clamp
        finalWidth = Math.max(min, Math.min(max, width));
    }
    */

    trackWidth[wheelIndex] = finalWidth;

    state.trackWidth = trackWidth;
    vehicleTuningStates.set(veh.remoteId, state);

    // Apply immediately for visual feedback
    applyPhysicsMods(veh, state);

    // Debounce server sync
    if (trackWidthChangeTimeout) clearTimeout(trackWidthChangeTimeout);
    trackWidthChangeTimeout = setTimeout(() => {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'trackWidth', index: wheelIndex, width: finalWidth }));
        trackWidthChangeTimeout = null;
    }, 200);
});

let wheelRadiusChangeTimeout: number | null = null;
let wheelWidthChangeTimeout: number | null = null;

mp.events.add('tuning:changeWheelRadius', (radius) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;
    const state = vehicleTuningStates.get(veh.remoteId) || {};

    // Clamping Logic: Removed to allow lower values (0.40)
    let finalRadius = radius;
    // if (initialTuningState && typeof initialTuningState.wheelRadius === 'number') {
    //     if (finalRadius < initialTuningState.wheelRadius) {
    //         finalRadius = initialTuningState.wheelRadius;
    //     }
    // }

    state.wheelRadius = finalRadius;
    vehicleTuningStates.set(veh.remoteId, state);

    // Apply immediately for visual feedback
    applyPhysicsMods(veh, state);

    // Debounce server sync
    if (wheelRadiusChangeTimeout) clearTimeout(wheelRadiusChangeTimeout);
    wheelRadiusChangeTimeout = setTimeout(() => {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'wheelRadius', radius: finalRadius }));
        wheelRadiusChangeTimeout = null;
    }, 200);
});

mp.events.add('tuning:changeWheelWidth', (width) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;
    const state = vehicleTuningStates.get(veh.remoteId) || {};

    state.wheelWidth = width;
    vehicleTuningStates.set(veh.remoteId, state);

    // Apply immediately for visual feedback
    applyPhysicsMods(veh, state);

    // Debounce server sync
    if (wheelWidthChangeTimeout) clearTimeout(wheelWidthChangeTimeout);
    wheelWidthChangeTimeout = setTimeout(() => {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'wheelWidth', width }));
        wheelWidthChangeTimeout = null;
    }, 200);
});

mp.events.add('tuning:setRGB', (modIndex, r, g, b) => {
    const veh = mp.players.local.vehicle;
    if (modIndex === 66) veh.setCustomPrimaryColour(r, g, b);
    else if (modIndex === 67) veh.setCustomSecondaryColour(r, g, b);

    // Update state to remove chameleon if setting RGB
    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.paint) state.paint = {};
    if (modIndex === 66) state.paint.primaryRGB = [r, g, b];
    else if (modIndex === 67) state.paint.secondaryRGB = [r, g, b];
    delete state.paint.chameleonIndex;
    vehicleTuningStates.set(veh.remoteId, state);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'colorRGB', modIndex, r, g, b }));
});

mp.events.add('tuning:changeNeonColorRGB', (r, g, b) => {
    mp.players.local.vehicle.setNeonLightsColour(r, g, b);
    mp.events.callRemote('tuning:syncPart', mp.players.local.vehicle.remoteId, JSON.stringify({ type: 'neonColorRGB', r, g, b }));
});

mp.events.add('tuning:changeColor', (modIndex, colorValue) => {
    const veh = mp.players.local.vehicle;
    const { colorPrimary, colorSecondary } = veh.getColours(0, 0);

    // Update state locally
    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.paint) state.paint = {};
    if (modIndex === 66) state.paint.primary = colorValue;
    else state.paint.secondary = colorValue;
    delete state.paint.chameleonIndex; // Clear chameleon
    vehicleTuningStates.set(veh.remoteId, state);

    if (modIndex === 66) {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'color', primary: colorValue, secondary: colorSecondary }));
    } else {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'color', primary: colorPrimary, secondary: colorValue }));
    }
});

mp.events.add('tuning:changePaintType', async (paintType) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    if (paintType === 7) {
        const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
        const owned = currentTuning.paint?.paintType === 7;
        if (!owned && !(await checkTicket('Ticket Chameleon'))) return;
    }

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.paint) state.paint = {};
    state.paint.paintType = paintType;
    delete state.paint.chameleonIndex; // Clear chameleon
    vehicleTuningStates.set(veh.remoteId, state);

    const { colorPrimary, colorSecondary } = veh.getColours(0, 0);
    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'paintType', paintType, primary: colorPrimary, secondary: colorSecondary }));
});

mp.events.add('tuning:changeChameleonPaint', async (index) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
    const owned = currentTuning.paint?.paintType === 7;
    if (!owned && !(await checkTicket('Ticket Chameleon'))) return;

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.paint) state.paint = {};
    state.paint.chameleonIndex = index;
    // Clean up conflicting paint data from state
    delete state.paint.primaryRGB;
    delete state.paint.secondaryRGB;
    delete state.paint.paintType;
    vehicleTuningStates.set(veh.remoteId, state);

    const { pearlescentColor } = veh.getExtraColours(0, 0);

    // Apply instantly for local preview/click before purchase persistence.
    veh.setModKit(0);
    const vAny = veh as any;
    if (vAny.clearCustomPrimaryColour) vAny.clearCustomPrimaryColour();
    if (vAny.clearCustomSecondaryColour) vAny.clearCustomSecondaryColour();
    veh.setColours(index, index);
    veh.setModColor1(7, index, pearlescentColor);
    veh.setModColor2(7, index);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'chameleon', index, pearlescent: pearlescentColor }));
});

// Debounce timers
let wheelTypeChangeTimeout: number | null = null;

// Helper to reset stats after wheel change to default
function resetWheelStats(veh: VehicleMp) {
    // User requested resetting to specific defaults: Radius 0.69, Width 0.50
    const newWidth = 0.50;
    const newRadius = 0.69;

    // Update State
    const state = vehicleTuningStates.get(veh.remoteId) || {};
    state.wheelWidth = newWidth;
    state.wheelRadius = newRadius;
    vehicleTuningStates.set(veh.remoteId, state);

    // Update Initial/Base state to defaults
    if (initialTuningState) {
        initialTuningState.wheelWidth = newWidth;
        initialTuningState.wheelRadius = newRadius;
    }

    // Update UI
    NUI.call('tuning:updateStats', { wheelWidth: newWidth, wheelRadius: newRadius });
}

mp.events.add('tuning:changeWheelType', (wheelType) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    // Clear any pending wheel type change
    if (wheelTypeChangeTimeout) {
        clearTimeout(wheelTypeChangeTimeout);
    }

    // Reset physics state for wheels
    const state = vehicleTuningStates.get(veh.remoteId) || {};
    state.wheelType = wheelType;
    state.wheelWidth = 0.50;
    state.wheelRadius = 0.69;
    vehicleTuningStates.set(veh.remoteId, state);

    // Apply to vehicle immediately
    veh.setModKit(0);
    veh.setWheelType(wheelType);

    // Reset stats to defaults
    resetWheelStats(veh);

    // Re-apply physics
    applyPhysicsMods(veh, state);

    // Debounce the server sync to prevent spam
    wheelTypeChangeTimeout = setTimeout(() => {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'wheelType', wheelType }));
        wheelTypeChangeTimeout = null;
    }, 150);
});

mp.events.add('tuning:changeWheelColor', (color) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    // Preserve pearlescent
    const { pearlescentColor } = veh.getExtraColours(0, 0);
    veh.setExtraColours(pearlescentColor, color);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'wheelColor', value: color, pearlescent: pearlescentColor }));
});

mp.events.add('tuning:changePearlescentColor', (color) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    const { wheelColor } = veh.getExtraColours(0, 0);
    veh.setExtraColours(color, wheelColor);

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.paint) state.paint = {};
    state.paint.pearlescentColor = color;
    vehicleTuningStates.set(veh.remoteId, state);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'pearlescentColor', value: color }));
});

mp.events.add('tuning:changeWindowTint', (value) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    // Apply locally for preview
    veh.setWindowTint(value);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'windowTint', value }));
});

mp.events.add('tuning:changePlateStyle', (value) => {
    mp.events.callRemote('tuning:syncPart', mp.players.local.vehicle.remoteId, JSON.stringify({ type: 'plateStyle', value }));
});

mp.events.add('tuning:toggleNeon', async (index, status) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    if (status) {
        const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
        const owned = currentTuning.neon?.enabled?.some(e => e);
        if (!owned && !(await checkTicket('Ticket Neon'))) return;
    }

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    if (!state.neon) {
        state.neon = { enabled: [false, false, false, false] };
    }
    if (!state.neon.enabled) {
        state.neon.enabled = [false, false, false, false];
    }
    state.neon.enabled[index] = status;
    vehicleTuningStates.set(veh.remoteId, state);

    veh.setNeonLightEnabled(index, status);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'neonEnabled', index, status }));
});

mp.events.add('tuning:changeHeadlightsColor', async (color) => {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    if (color !== -1) {
        const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;
        const owned = currentTuning.headlightColor !== -1 && currentTuning.headlightColor !== undefined;
        if (!owned && !(await checkTicket('Ticket Xenon'))) return;
    }

    veh.toggleMod(22, true);
    mp.game.invoke("0xE41033B25D003A07", veh.handle, color);

    const state = vehicleTuningStates.get(veh.remoteId) || {};
    state.headlightColor = color;
    vehicleTuningStates.set(veh.remoteId, state);

    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'headlightsColor', color }));
});


mp.events.add('tuning:revertItem', (cartItemJson) => {
    const item = JSON.parse(cartItemJson);
    const veh = mp.players.local.vehicle;
    if (!veh || !initialTuningState) return;

    // Helper to determine active state from initial or current
    // We assume initialTuningState holds valid starting state

    if (item.category === 'Paint' && (item.modId === 'color' || item.modId === 66 || item.modId === 67)) {
        const p = initialTuningState.paint;
        if (p) {
            // Priority: RGB -> Index
            if (item.modId === 66 || item.modId === 'color') {
                if (p.primaryRGB) {
                    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'colorRGB', modIndex: 66, r: p.primaryRGB[0], g: p.primaryRGB[1], b: p.primaryRGB[2] }));
                } else {
                    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({
                        type: 'color',
                        primary: typeof p.primary === 'number' ? p.primary : 0,
                        secondary: typeof p.secondary === 'number' ? p.secondary : 0
                    }));
                }
            }
            if (item.modId === 67) { // Secondary check
                if (p.secondaryRGB) {
                    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'colorRGB', modIndex: 67, r: p.secondaryRGB[0], g: p.secondaryRGB[1], b: p.secondaryRGB[2] }));
                } else if (!p.primaryRGB) {
                    // Fallback to revert color index if not RGB
                    // NOTE: If we are reverting secondary, and it wasn't RGB, we need to send standard color packet
                    // But standard color packet sets BOTH primary and secondary.
                    mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({
                        type: 'color',
                        primary: typeof p.primary === 'number' ? p.primary : 0,
                        secondary: typeof p.secondary === 'number' ? p.secondary : 0
                    }));
                }
            }
            // General Color Fallback if above didn't cover pure 'color' case properly
            if (item.modId === 'color' && !p.primaryRGB && !p.secondaryRGB) {
                mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({
                    type: 'color',
                    primary: typeof p.primary === 'number' ? p.primary : 0,
                    secondary: typeof p.secondary === 'number' ? p.secondary : 0
                }));
            }
        }
    } else if (item.category === 'Wheels' && item.name === 'Wheel Types') {
        // Revert Wheel Type
        if (initialTuningState.wheelType !== undefined) {
            mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'wheelType', wheelType: initialTuningState.wheelType }));
        }
    } else if (item.modId && typeof item.modId === 'number') {
        // Standard Mod
        if (item.modId >= 0 && item.modId < 50) { // Safety check for valid mod range
            const original = initialTuningState.mods?.find(m => m.modIndex === item.modId);
            const val = original ? original.modValue : -1;
            mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'mod', modIndex: item.modId, modValue: val }));
        }
    } else if (item.category === 'Lights' && (item.modId === 'headlightColor' || (item.name && item.name.includes('Xenon')))) {
        mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'headlightsColor', color: initialTuningState.headlightColor !== undefined ? initialTuningState.headlightColor : 255 }));
    } else if (item.category === 'Lights' && (item.modId === 'neonColor')) {
        const n = initialTuningState.neon;
        if (n && n.colorRgb) mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'neonColorRGB', r: n.colorRgb[0], g: n.colorRgb[1], b: n.colorRgb[2] }));
    } else if (item.modId === 'pearlescentColor') {
        const pearl = initialTuningState.paint?.pearlescentColor;
        if (typeof pearl === 'number') {
            mp.events.callRemote('tuning:syncPart', veh.remoteId, JSON.stringify({ type: 'pearlescentColor', value: pearl }));
        }
    }
});

mp.events.add('tuning:purchase', async (cart, method, tickets, total) => {
    try {
        const result = await mp.events.callRemoteProc('tuning:processPurchase', cart, method, tickets, total);

        if (result && result.success) {
            Notifications.show('success', 'Tuning', 'Modificările au fost aplicate cu succes!', 5000)

            // Force apply the returned tuning state immediately to fix sync issues
            const veh = mp.players.local.vehicle;
            if (veh && result.tuning) {
                NUI.call('tuning:purchaseSuccess', JSON.stringify(result.tuning));
                applyTuning(veh, result.tuning);
                initialTuningState = JSON.parse(JSON.stringify(result.tuning));
            }
        } else {
            const reason = result?.message || 'Modificările nu au putut fi aplicate!';
            Notifications.show('error', 'Tuning', reason, 5000)
        }
    } catch (e) {
        Notifications.show('error', 'Tuning', 'Modificările nu au putut fi aplicate!', 5000)
    }
});

// --- Menu Builders ---
// --- Menu Builders ---
async function openTuningMenu() {
    const veh = mp.players.local.vehicle;
    if (!veh) return;

    if (veh.getNumModKits() > 0) veh.setModKit(0);

    tuningMenuOpen = true;
    TextUI.Hide();
    NUI.SetFocus(true, true);

    const currentMods = (veh.getVariable('tuning') || {}) as TuningState;

    // --- NATIVE CAPTURE BEGIN ---
    // Capture base values if not present
    const vAny = veh as any;
    try {
        if (!currentMods.camber) {
            currentMods.camber = {
                front: vAny.getWheelCamber ? vAny.getWheelCamber(0) : 0,
                rear: vAny.getWheelCamber ? vAny.getWheelCamber(2) : 0
            };
        }
        if (!currentMods.trackWidth) {
            currentMods.trackWidth = [0, 0, 0, 0];
            if (vAny.getWheelTrackWidth) {
                currentMods.trackWidth = [
                    vAny.getWheelTrackWidth(0),
                    vAny.getWheelTrackWidth(1),
                    vAny.getWheelTrackWidth(2),
                    vAny.getWheelTrackWidth(3)
                ];
            }
        }
        if (currentMods.wheelRadius === undefined && vAny.getWheelRadius) {
            currentMods.wheelRadius = vAny.getWheelRadius();
        }
        if (currentMods.wheelWidth === undefined && vAny.getWheelWidth) {
            currentMods.wheelWidth = vAny.getWheelWidth();
        }
    } catch (e) {
        mp.console.logInfo(`[Tuning] Native getters failed: ${e}`);
    }
    // --- NATIVE CAPTURE END ---

    initialTuningState = JSON.parse(JSON.stringify(currentMods));

    // Initialize/Update the tuning state map for this vehicle
    // Must ensure wheelType is set from actual vehicle if not in tuning data
    const runtimeState = { ...currentMods };
    if (runtimeState.wheelType === undefined) {
        runtimeState.wheelType = veh.getWheelType();
    }
    if (runtimeState.wheelRadius === undefined) {
        runtimeState.wheelRadius = veh.getWheelRadius();
    }
    if (runtimeState.wheelWidth === undefined) {
        runtimeState.wheelWidth = veh.getWheelWidth();
    }

    vehicleTuningStates.set(veh.remoteId, runtimeState);
    mp.console.logInfo(`[TUNING] Menu opened for Veh ${veh.remoteId}, initialized state.`);

    const menuData = await buildTuningMenu(veh);

    // Debug: Check data size
    const dataToSend = JSON.stringify({ menu: menuData, current: runtimeState });
    mp.console.logInfo(`[TUNING] Data size to send: ${dataToSend.length} chars`);

    if (dataToSend.length > 65000) {
        mp.console.logInfo(`[TUNING] WARNING: Data size exceeds 64KB! This might fail.`);
    }

    // Chunking logic (max 16KB per chunk to be safe)
    const CHUNK_SIZE = 16000;
    const totalChunks = Math.ceil(dataToSend.length / CHUNK_SIZE);

    for (let i = 0; i < totalChunks; i++) {
        const chunk = dataToSend.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        const isLast = (i === totalChunks - 1);
        NUI.call('tuning:receiveChunk', chunk, isLast);
    }
}

async function buildTuningMenu(veh: VehicleMp) {
    const categories: Record<string, any[]> = { Caroserie: [], Performanta: [], Roti: [], Interior: [], Lumini: [], Placi: [], Vopsea: [], Stance: [], Altele: [] };
    const currentTuning = (veh.getVariable('tuning') || {}) as TuningState;

    // Pre-fetch all ticket statuses concurrently to prevent UI blocking
    const [
        ticketEngine,
        ticketWheels,
        ticketChameleon,
        ticketCamber,
        ticketXenon,
        ticketNeon
    ] = await Promise.all([
        checkTicket('Ticket Engine'),
        checkTicket('Ticket Wheels'),
        checkTicket('Ticket Chameleon'),
        checkTicket('Ticket Camber'),
        checkTicket('Ticket Xenon'),
        checkTicket('Ticket Neon')
    ]);

    const ticketCache: Record<string, boolean> = {
        'Ticket Engine': ticketEngine,
        'Ticket Wheels': ticketWheels,
        'Ticket Chameleon': ticketChameleon,
        'Ticket Camber': ticketCamber,
        'Ticket Xenon': ticketXenon,
        'Ticket Neon': ticketNeon
    };

    // Get current wheel type for proper wheel count
    const currentWheelType = veh.getWheelType();

    for (const tuning of vTuning) {
        let hasTicket = true;
        if (tuning.tag) {
            hasTicket = ticketCache[tuning.tag] !== undefined ? ticketCache[tuning.tag] : await checkTicket(tuning.tag);
            if (!hasTicket && tuning.tag === 'Ticket Xenon' && currentTuning.headlightColor !== undefined && currentTuning.headlightColor !== 255) {
                hasTicket = true;
            }
        }

        // For wheels (modIndex 23, 24), use static wheel counts based on current wheel type
        // GTA V's getNumMods doesn't update correctly after setWheelType
        let numMods: number;
        if (tuning.modIndex === 23 || tuning.modIndex === 24) {
            numMods = getWheelCountForType(currentWheelType);
        } else {
            numMods = veh.getNumMods(tuning.modIndex);
        }

        if (tuning.modIndex < 66 && numMods <= 0) continue;

        const mods = [];
        if (numMods > 0) mods.push({ index: -1, name: 'Standard', price: 0 });

        for (let i = 0; i < numMods; i++) {
            let modTicketRequired = false;
            let modHasTicket = true;

            // Engine Level 4 (Index 3 since it's 0-based)
            if (tuning.modIndex === 11 && i === 3) {
                modTicketRequired = true;
                const engineLevelInstalled = currentTuning.mods?.find(m => m.modIndex === 11 && m.modValue === 3);
                modHasTicket = engineLevelInstalled ? true : ticketCache['Ticket Engine'];
            }

            // Wheels (Front Wheels) above 51
            if (tuning.modIndex === 23 && i > 51) {
                modTicketRequired = true;
                const wheelInstalled = currentTuning.mods?.find(m => m.modIndex === 23 && m.modValue === i);
                modHasTicket = wheelInstalled ? true : ticketCache['Ticket Wheels'];
            }

            mods.push({
                index: i,
                name: `${tuning.name} ${i + 1}`,
                price: tuning.priceStep * (i + 1),
                ticketRequired: modTicketRequired,
                hasTicket: modHasTicket
            });
        }

        const data = { ...tuning, mods, hasTicket };
        const catName = getCategoryForMod(tuning.modIndex);
        if (categories[catName]) categories[catName].push(data);
    }

    const chameleonOwned = (currentTuning.paint?.chameleonIndex !== undefined);
    categories['Vopsea'].push({ name: 'Tipuri Vopsea', mods: paintTypes, modIndex: 'paintType', hasTicket: true });
    categories['Vopsea'].push({
        name: 'Vopsele Cameleon',
        mods: chameleonPaints,
        tag: 'Ticket Chameleon',
        modIndex: 'chameleon',
        hasTicket: ticketCache['Ticket Chameleon'] || chameleonOwned
    });
    categories['Vopsea'].push({ name: 'Culoare Perlat', mods: pearlescentColors, modIndex: 'pearlescentColor', hasTicket: true });
    categories['Vopsea'].push({ name: 'Geamuri Fumurii', mods: windowTints, modIndex: 55, hasTicket: true });

    categories['Roti'].push({ name: 'Tipuri Roti', mods: wheelTypes.map(wt => ({ index: wt.index, name: wt.name, price: 500 })), modIndex: 'wheelType', hasTicket: true });
    categories['Roti'].push({ name: 'Culori Roata', mods: wheelColors, modIndex: 'wheelColor', hasTicket: true });
    categories['Placi'].push({ name: 'Stil Placa', mods: plateStyles, modIndex: 'plateStyle', hasTicket: true });

    const camberTicket = ticketCache['Ticket Camber'];
    const hasCamberInstalled = currentTuning.camber && (currentTuning.camber.front !== 0 || currentTuning.camber.rear !== 0);

    categories['Stance'].push({ name: 'Camber', mods: [], tag: 'Ticket Camber', hasTicket: camberTicket || hasCamberInstalled });
    categories['Stance'].push({ name: 'Distantiere Roti', mods: [], hasTicket: true });
    categories['Stance'].push({ name: 'Raza Roata', mods: [], hasTicket: true });
    categories['Stance'].push({ name: 'Latime Roata', mods: [], hasTicket: true });

    const xenonTicket = ticketCache['Ticket Xenon'];
    const neonTicket = ticketCache['Ticket Neon'];
    const hasXenonInstalled = currentTuning.headlightColor !== undefined && currentTuning.headlightColor !== 255;
    const hasNeonInstalled = currentTuning.neon?.enabled?.some((e: boolean) => e);

    categories['Lumini'].push({ name: 'Culori Xenon', mods: xenonColors, tag: 'Ticket Xenon', hasTicket: xenonTicket || hasXenonInstalled });
    categories['Lumini'].push({ name: 'Neon', mods: [{ index: 0, name: 'Stanga', price: 150 }, { index: 1, name: 'Dreapta', price: 150 }, { index: 2, name: 'Fata', price: 200 }, { index: 3, name: 'Spate', price: 200 }], tag: 'Ticket Neon', hasTicket: neonTicket || hasNeonInstalled });
    categories['Lumini'].push({ name: 'Culori Neon', mods: GTA_ONLINE_NEON_COLORS.map((c, i) => ({ index: i, name: c.name, price: 0 })), hasTicket: true });

    return Object.entries(categories).filter(([, v]) => v.length > 0).map(([name, mods]) => ({ name, mods }));
}

async function checkTicket(tag: string) {
    const itemName = getTextToItem(tag);
    if (!itemName) return true;

    // Call server to check if player has the item in inventory
    const hasItem = await mp.events.callRemoteProc('tuning:checkTicket', itemName);
    return !!hasItem;
}

function getTextToItem(tag: string) {
    if (tag === 'Ticket Camber') return 'camber_ticket';
    if (tag === 'Ticket Track Width') return 'track_width_ticket';
    if (tag === 'Ticket Chameleon') return 'chameleon_ticket';
    if (tag === 'Ticket Xenon') return 'xenon_ticket';
    if (tag === 'Ticket Neon') return 'neon_ticket';
    if (tag === 'Ticket Engine') return 'engine_ticket';
    if (tag === 'Ticket Wheels') return 'wheels_ticket';
    return '';
}

function getCategoryForMod(index: number) {
    if ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 48].includes(index)) return 'Caroserie';
    if ([11, 12, 13, 15, 16, 18].includes(index)) return 'Performanta';
    if ([23, 24].includes(index)) return 'Roti';
    if ([30, 31, 32, 33, 34, 35, 36, 37, 29].includes(index)) return 'Interior';
    if ([22, 14].includes(index)) return 'Lumini';
    if ([25, 26].includes(index)) return 'Placi';
    if ([66, 67].includes(index)) return 'Vopsea';
    return 'Altele';
}

// Admin command support - Set vehicle dirt level
mp.events.add('client:setVehicleDirtLevel', (vehicleId: number, dirtLevel: number) => {
    const vehicle = mp.vehicles.atRemoteId(vehicleId);
    if (vehicle && vehicle.handle) {
        vehicle.setDirtLevel(dirtLevel);
    }
});