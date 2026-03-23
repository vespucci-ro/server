<template>
    <transition enter-active-class="transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        enter-from-class="translate-x-full" enter-to-class="translate-x-0"
        leave-active-class="transition-transform duration-300 ease-[cubic-bezier(0.8,0.2,0.8,1)]"
        leave-from-class="translate-x-0" leave-to-class="translate-x-full">
        <!-- Main Sidebar -->
        <div v-if="isVisible"
            class="fixed top-0 right-0 h-screen w-[40vh] bg-[#0A0A0A] border-l border-neutral-800 z-[9999] flex flex-col font-montserrat select-none shadow-2xl">

            <!-- Optional subtle pattern -->
            <div class="absolute inset-0 pattern-dots opacity-5 pointer-events-none"></div>

            <!-- Header -->
            <div class="p-[2vh] border-b border-neutral-800 bg-neutral-900/50 flex flex-col relative z-10 shrink-0">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-[1.5vh]">
                        <div
                            class="w-[4vh] h-[4vh] bg-[#cf1935]/10 rounded border border-[#cf1935]/30 flex items-center justify-center text-[#cf1935]">
                            <i class="fas fa-draw-polygon text-[1.8vh]"></i>
                        </div>
                        <div class="flex flex-col">
                            <h1
                                class="text-white font-black uppercase italic tracking-widest text-[1.8vh] leading-none">
                                PolyZone</h1>
                            <span class="text-neutral-500 font-bold uppercase tracking-wider text-[1vh]">Creator
                                Wizard</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Scrollable Content -->
            <div class="flex-1 overflow-y-auto custom-scrollbar p-[2vh] flex flex-col gap-[2.5vh] relative z-10">

                <!-- Zone Config -->
                <div class="flex flex-col gap-[1.5vh]">
                    <div class="flex items-center gap-[1vh] border-b border-neutral-800 pb-[0.5vh]">
                        <i class="fas fa-cogs text-neutral-500 text-[1.2vh]"></i>
                        <span
                            class="text-neutral-400 font-black uppercase text-[1.1vh] tracking-widest">Configuration</span>
                    </div>

                    <div class="flex flex-col gap-[0.5vh]">
                        <label class="text-neutral-500 text-[1vh] font-bold uppercase tracking-wider">Zone ID /
                            Name</label>
                        <input v-model="zoneConfig.name" type="text" @focus="onInputFocus" @blur="onInputBlur"
                            class="bg-neutral-900 border border-neutral-800 rounded px-[1.5vh] py-[1vh] text-white text-[1.4vh] outline-none focus:border-[#cf1935]/50 transition-colors placeholder:text-neutral-700"
                            placeholder="e.g. pd_safezone">
                    </div>

                    <div class="grid grid-cols-2 gap-[1.5vh]">
                        <div class="flex flex-col gap-[0.5vh]">
                            <div class="flex justify-between items-center">
                                <label class="text-neutral-500 text-[1vh] font-bold uppercase tracking-wider">Min
                                    Z</label>
                                <button @click="setMinZToCurrent"
                                    class="text-[#cf1935] hover:text-white transition-colors"
                                    title="Set to current position"><i
                                        class="fas fa-crosshairs text-[1.2vh]"></i></button>
                            </div>
                            <input v-model.number="zoneConfig.minZ" type="number" step="0.5" @focus="onInputFocus"
                                @blur="onInputBlur"
                                class="bg-neutral-900 border border-neutral-800 rounded px-[1.5vh] py-[1vh] text-white text-[1.4vh] outline-none font-mono">
                        </div>
                        <div class="flex flex-col gap-[0.5vh]">
                            <div class="flex justify-between items-center">
                                <label class="text-neutral-500 text-[1vh] font-bold uppercase tracking-wider">Max
                                    Z</label>
                                <button @click="setMaxZToCurrent"
                                    class="text-[#cf1935] hover:text-white transition-colors"
                                    title="Set to current position"><i
                                        class="fas fa-crosshairs text-[1.2vh]"></i></button>
                            </div>
                            <input v-model.number="zoneConfig.maxZ" type="number" step="0.5" @focus="onInputFocus"
                                @blur="onInputBlur"
                                class="bg-neutral-900 border border-neutral-800 rounded px-[1.5vh] py-[1vh] text-white text-[1.4vh] outline-none font-mono">
                        </div>
                    </div>
                </div>

                <!-- Color Picker -->
                <div class="flex flex-col gap-[1.5vh]">
                    <div class="flex items-center gap-[1vh] border-b border-neutral-800 pb-[0.5vh]">
                        <i class="fas fa-palette text-neutral-500 text-[1.2vh]"></i>
                        <span class="text-neutral-400 font-black uppercase text-[1.1vh] tracking-widest">Zone Rendering
                            Color</span>
                    </div>

                    <div class="space-y-[1.5vh]">
                        <!-- HSV Drag Box -->
                        <div class="relative w-full aspect-[2/1] cursor-crosshair rounded border border-neutral-800 overflow-hidden shadow-inner"
                            ref="satValBox" @mousedown="startDragSV">
                            <div class="absolute inset-0" :style="{ backgroundColor: hueHex }"></div>
                            <div class="absolute inset-0 bg-gradient-to-r from-white to-transparent"></div>
                            <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                            <div class="absolute w-[1.5vh] h-[1.5vh] border-2 border-white pointer-events-none transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center drop-shadow-md rounded-full shadow-[0_0_5px_rgba(0,0,0,0.8)]"
                                :style="{ left: svCursor.x + '%', top: svCursor.y + '%' }">
                            </div>
                        </div>

                        <!-- Hue Slider -->
                        <div class="relative w-full h-[1.5vh] cursor-pointer rounded border border-neutral-800 overflow-hidden"
                            ref="hueSlider" @mousedown="startDragHue"
                            style="background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);">
                            <div class="absolute top-0 bottom-0 w-[0.6vh] bg-white border border-neutral-800 shadow-md transform -translate-x-1/2 pointer-events-none"
                                :style="{ left: hueCursor + '%' }"></div>
                        </div>

                        <!-- Opacity Slider -->
                        <div class="flex flex-col gap-[0.5vh]">
                            <div class="flex justify-between items-center">
                                <span class="text-neutral-500 text-[1vh] font-bold uppercase tracking-wider">Opacity
                                    (Alpha)</span>
                                <span class="text-white font-mono text-[1.2vh]">{{ zoneConfig.color[3] }}</span>
                            </div>
                            <input type="range" min="0" max="255" v-model.number="zoneConfig.color[3]"
                                @input="previewUpdate" class="styled-slider w-full">
                        </div>

                        <!-- Selected Output -->
                        <div class="flex items-center gap-[1vh]">
                            <div class="w-[3vh] h-[3vh] rounded border border-neutral-800 shrink-0 shadow-inner"
                                :style="{ backgroundColor: `rgba(${zoneConfig.color[0]}, ${zoneConfig.color[1]}, ${zoneConfig.color[2]}, ${zoneConfig.color[3] / 255})` }">
                            </div>
                            <div
                                class="flex-1 bg-neutral-900 border border-neutral-800 rounded px-[1.5vh] py-[0.8vh] flex items-center justify-between">
                                <span
                                    class="text-[#cf1935] text-[1.1vh] font-black uppercase tracking-widest">HEX</span>
                                <span class="text-white text-[1.4vh] uppercase font-mono tracking-widest">{{
                                    tempColor.hex }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Features Toggles -->
                <div class="flex flex-col gap-[1.5vh]">
                    <div class="flex items-center gap-[1vh] border-b border-neutral-800 pb-[0.5vh]">
                        <i class="fas fa-sliders-h text-neutral-500 text-[1.2vh]"></i>
                        <span class="text-neutral-400 font-black uppercase text-[1.1vh] tracking-widest">Zone
                            Options</span>
                    </div>

                    <div class="flex flex-col gap-[1vh]">
                        <label
                            class="flex items-center group cursor-pointer border border-neutral-800/50 bg-neutral-900/30 p-[1vh] rounded hover:border-[#cf1935]/30 transition-colors">
                            <div class="w-[2.5vh] h-[2.5vh] rounded bg-neutral-900 border border-neutral-700 flex items-center justify-center mr-[1.5vh] group-hover:border-[#cf1935] transition-colors"
                                :class="{ 'bg-[#cf1935]/20 border-[#cf1935]': zoneConfig.options.preventEnter }">
                                <i v-if="zoneConfig.options.preventEnter"
                                    class="fas fa-check text-[#cf1935] text-[1.2vh]"></i>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-white font-bold text-[1.2vh] uppercase">Prevent Enter</span>
                                <span class="text-neutral-500 text-[1vh]">Pushes players out when trying to
                                    enter.</span>
                            </div>
                            <input type="checkbox" class="hidden" v-model="zoneConfig.options.preventEnter"
                                @change="previewUpdate">
                        </label>

                        <label
                            class="flex items-center group cursor-pointer border border-neutral-800/50 bg-neutral-900/30 p-[1vh] rounded hover:border-[#cf1935]/30 transition-colors">
                            <div class="w-[2.5vh] h-[2.5vh] rounded bg-neutral-900 border border-neutral-700 flex items-center justify-center mr-[1.5vh] group-hover:border-[#cf1935] transition-colors"
                                :class="{ 'bg-[#cf1935]/20 border-[#cf1935]': zoneConfig.options.preventExit }">
                                <i v-if="zoneConfig.options.preventExit"
                                    class="fas fa-check text-[#cf1935] text-[1.2vh]"></i>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-white font-bold text-[1.2vh] uppercase">Prevent Exit</span>
                                <span class="text-neutral-500 text-[1vh]">Traps players inside (good for arenas).</span>
                            </div>
                            <input type="checkbox" class="hidden" v-model="zoneConfig.options.preventExit"
                                @change="previewUpdate">
                        </label>

                        <label
                            class="flex items-center group cursor-pointer border border-neutral-800/50 bg-neutral-900/30 p-[1vh] rounded hover:border-[#cf1935]/30 transition-colors">
                            <div class="w-[2.5vh] h-[2.5vh] rounded bg-neutral-900 border border-neutral-700 flex items-center justify-center mr-[1.5vh] group-hover:border-[#cf1935] transition-colors"
                                :class="{ 'bg-[#cf1935]/20 border-[#cf1935]': zoneConfig.options.safezone }">
                                <i v-if="zoneConfig.options.safezone"
                                    class="fas fa-check text-[#cf1935] text-[1.2vh]"></i>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-white font-bold text-[1.2vh] uppercase">Safezone</span>
                                <span class="text-neutral-500 text-[1vh]">Disables shooting and melee weapons
                                    inside.</span>
                            </div>
                            <input type="checkbox" class="hidden" v-model="zoneConfig.options.safezone"
                                @change="previewUpdate">
                        </label>

                        <div
                            class="flex flex-col gap-[0.5vh] border border-neutral-800/50 bg-neutral-900/30 p-[1vh] rounded">
                            <div class="flex justify-between items-center">
                                <div class="flex flex-col">
                                    <span class="text-white font-bold text-[1.2vh] uppercase">Speed Limit (km/h)</span>
                                    <span class="text-neutral-500 text-[1vh]">Set to 0 to disable speed limit.</span>
                                </div>
                                <span class="text-[#cf1935] font-mono text-[1.5vh]">{{ zoneConfig.options.speedLimit
                                }}</span>
                            </div>
                            <input type="range" min="0" max="300" step="5"
                                v-model.number="zoneConfig.options.speedLimit" @change="previewUpdate"
                                class="styled-slider w-full mt-[1vh]">
                        </div>
                    </div>
                </div>

                <!-- Points List -->
                <div class="flex flex-col gap-[1.5vh]">
                    <div class="flex flex-col gap-[1vh]">
                        <div v-for="(pt, idx) in points" :key="idx"
                            class="flex justify-between items-center bg-neutral-900 border border-neutral-800 p-[1vh] rounded">
                            <div class="flex items-center gap-[1.5vh]">
                                <span class="text-neutral-600 font-black text-[1.2vh]">#{{ idx + 1 }}</span>
                                <div class="flex gap-[1vh] font-mono text-white/80 text-[1.2vh]">
                                    <span>X: {{ pt.x.toFixed(2) }}</span>
                                    <span>Y: {{ pt.y.toFixed(2) }}</span>
                                </div>
                            </div>
                            <button @click="removePointIndex(idx)"
                                class="text-red-500/50 hover:text-red-500 transition-colors">
                                <i class="fas fa-trash text-[1.2vh]"></i>
                            </button>
                        </div>

                        <div v-if="points.length === 0"
                            class="text-center py-[2vh] text-neutral-600 font-bold uppercase text-[1.1vh] tracking-widest border border-dashed border-neutral-800 rounded">
                            No points added yet
                        </div>
                    </div>
                </div>

            </div>

            <!-- Footer / Actions -->
            <div class="p-[2vh] border-t border-neutral-800 bg-neutral-900 flex flex-col gap-[1.5vh] shrink-0">
                <!-- Action Controls Help -->
                <div
                    class="flex flex-wrap items-center gap-[1.5vh] justify-center bg-neutral-950 p-[1vh] rounded border border-neutral-800">
                    <div class="flex items-center gap-[0.5vh]">
                        <kbd
                            class="px-[0.8vh] py-[0.2vh] bg-neutral-800 border border-neutral-700 rounded text-neutral-300 font-mono text-[1vh] font-bold shadow-sm">L-CLICK</kbd>
                        <span class="text-neutral-500 text-[1vh] uppercase font-bold tracking-wider">Add Point
                            (Crosshair)</span>
                    </div>
                    <div class="flex items-center gap-[0.5vh]">
                        <kbd
                            class="px-[0.8vh] py-[0.2vh] bg-neutral-800 border border-neutral-700 rounded text-neutral-300 font-mono text-[1vh] font-bold shadow-sm">E</kbd>
                        <span class="text-neutral-500 text-[1vh] uppercase font-bold tracking-wider">Add Point
                            (Self)</span>
                    </div>
                    <div class="flex items-center gap-[0.5vh]">
                        <kbd
                            class="px-[0.8vh] py-[0.2vh] bg-neutral-800 border border-neutral-700 rounded text-neutral-300 font-mono text-[1vh] font-bold shadow-sm">BKSP</kbd>
                        <span class="text-neutral-500 text-[1vh] uppercase font-bold tracking-wider">Undo Point</span>
                    </div>
                </div>

                <div class="grid gap-[1vh]" :class="zoneConfig.id !== 'pz_new' ? 'grid-cols-4' : 'grid-cols-3'">
                    <button @click="finishZone(true)" :disabled="points.length < 3 || !zoneConfig.name"
                        class="bg-[#cf1935] disabled:opacity-50 disabled:grayscale hover:bg-white text-black font-black uppercase tracking-widest italic py-[1.2vh] rounded transition-all"
                        :class="zoneConfig.id !== 'pz_new' ? 'col-span-1' : ''">
                        {{ zoneConfig.id !== 'pz_new' ? 'Save & Export' : 'Finish & Export' }}
                    </button>
                    <button @click="finishZone(false)" :disabled="points.length < 3 || !zoneConfig.name"
                        class="bg-blue-900/50 disabled:opacity-50 disabled:grayscale hover:bg-blue-700 border border-blue-700/60 text-white font-black uppercase tracking-widest italic py-[1.2vh] rounded transition-all">
                        Export Only
                    </button>
                    <button v-if="zoneConfig.id !== 'pz_new'" @click="deleteZone"
                        class="bg-red-900/40 hover:bg-red-800 border border-red-900/60 text-white font-black uppercase tracking-widest italic py-[1.2vh] rounded transition-all">
                        Delete
                    </button>
                    <button @click="cancelWizard"
                        class="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white font-black uppercase tracking-widest italic py-[1.2vh] rounded transition-all">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    </transition>

    <!-- Crosshair Target Overlay -->
    <div v-if="isVisible" class="fixed inset-0 pointer-events-none z-[9998] flex items-center justify-center">
        <div class="relative w-[4vh] h-[4vh]">
            <div class="absolute top-1/2 left-0 right-0 h-[2px] bg-[#cf1935] opacity-50 shadow-[0_0_5px_#cf1935]"></div>
            <div class="absolute left-1/2 top-0 bottom-0 w-[2px] bg-[#cf1935] opacity-50 shadow-[0_0_5px_#cf1935]">
            </div>
            <div
                class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[4px] h-[4px] bg-white rounded-full">
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue';

const mp = window.mp;
const isVisible = ref(false);
const points = ref([]);

const zoneConfig = reactive({
    id: 'pz_new',
    name: 'pz_new',
    minZ: 0,
    maxZ: 50,
    color: [0, 200, 255, 120], // R, G, B, A
    options: {
        preventEnter: false,
        preventExit: false,
        safezone: false,
        speedLimit: 0
    }
});

// --- Color Picker Logic (Ported from Tuning) ---
const satValBox = ref(null);
const hueSlider = ref(null);
const isDraggingSV = ref(false);
const isDraggingHue = ref(false);
const hsv = reactive({ h: 193, s: 100, v: 100 }); // Default match [0, 200, 255]
const tempColor = reactive({ hex: '#00C8FF', r: 0, g: 200, b: 255 });
const svCursor = reactive({ x: 100, y: 0 });
const hueCursor = ref(54); // Match hue ~193

const hueHex = computed(() => hsvToHex(hsv.h, 100, 100));

function hsvToRgb(h, s, v) {
    s /= 100; v /= 100;
    let c = v * s;
    let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    let m = v - c;
    let r = 0, g = 0, b = 0;
    if (0 <= h && h < 60) { r = c; g = x; b = 0; }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);
    return { r, g, b };
}
function rgbToHex(r, g, b) { return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase(); }
function hsvToHex(h, s, v) { const { r, g, b } = hsvToRgb(h, s, v); return rgbToHex(r, g, b); }

function updateColorFromHSV() {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    tempColor.r = rgb.r; tempColor.g = rgb.g; tempColor.b = rgb.b;
    tempColor.hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    zoneConfig.color[0] = rgb.r;
    zoneConfig.color[1] = rgb.g;
    zoneConfig.color[2] = rgb.b;
    requestPreviewUpdate();
}

const handleMouseMove = (e) => {
    if (isDraggingSV.value && satValBox.value) {
        const rect = satValBox.value.getBoundingClientRect();
        let x = e.clientX - rect.left;
        let y = e.clientY - rect.top;
        x = Math.max(0, Math.min(x, rect.width));
        y = Math.max(0, Math.min(y, rect.height));
        svCursor.x = (x / rect.width) * 100;
        svCursor.y = (y / rect.height) * 100;
        hsv.s = svCursor.x;
        hsv.v = 100 - svCursor.y;
        updateColorFromHSV();
    }
    if (isDraggingHue.value && hueSlider.value) {
        const rect = hueSlider.value.getBoundingClientRect();
        let x = e.clientX - rect.left;
        x = Math.max(0, Math.min(x, rect.width));
        hueCursor.value = (x / rect.width) * 100;
        hsv.h = (hueCursor.value / 100) * 360;
        updateColorFromHSV();
    }
};

const handleMouseUp = () => {
    isDraggingSV.value = false;
    isDraggingHue.value = false;
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
}
const startDragSV = (e) => { isDraggingSV.value = true; handleMouseMove(e); window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); };
const startDragHue = (e) => { isDraggingHue.value = true; handleMouseMove(e); window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); };

// Sync changes to client
const previewUpdate = () => {
    if (mp) mp.events.call('PolyZoneWizard:UpdateConfig', JSON.stringify(zoneConfig));
};

let previewUpdateTimeout = null;
const requestPreviewUpdate = () => {
    if (previewUpdateTimeout) {
        clearTimeout(previewUpdateTimeout);
    }

    previewUpdateTimeout = setTimeout(() => {
        previewUpdateTimeout = null;
        previewUpdate();
    }, 80);
};

// Listen for array changes explicitly
watch(() => zoneConfig, requestPreviewUpdate, { deep: true });

// UI Methods
const setMinZToCurrent = () => { if (mp) mp.events.call('PolyZoneWizard:RequestZ', 'min'); };
const setMaxZToCurrent = () => { if (mp) mp.events.call('PolyZoneWizard:RequestZ', 'max'); };

const removePointIndex = (idx) => {
    if (mp) mp.events.call('PolyZoneWizard:RemovePoint', idx);
};

const finishZone = (saveToDb = true) => {
    if (points.value.length < 3 || !zoneConfig.name) return;
    if (mp) mp.events.call('PolyZoneWizard:Finish', JSON.stringify(zoneConfig), JSON.stringify(points.value), saveToDb);
};

const cancelWizard = () => {
    if (mp) mp.events.call('PolyZoneWizard:Cancel');
};

const deleteZone = () => {
    // Basic confirmation
    if (mp) mp.events.call('PolyZoneWizard:Delete', zoneConfig.id);
};

const onInputFocus = () => {
    if (mp) mp.events.call('PolyZoneWizard:SetFocus', true);
};

const onInputBlur = () => {
    if (mp) mp.events.call('PolyZoneWizard:SetFocus', false);
};

// Events from Client
const onOpenWizard = (configStr, pointsStr) => {
    isVisible.value = true;
    points.value = [];

    if (configStr && pointsStr) {
        try {
            const parsedConfig = JSON.parse(configStr);
            Object.assign(zoneConfig, parsedConfig);
            points.value = JSON.parse(pointsStr);
            // Setup hex/hsv
            tempColor.r = zoneConfig.color[0];
            tempColor.g = zoneConfig.color[1];
            tempColor.b = zoneConfig.color[2];
            tempColor.hex = rgbToHex(tempColor.r, tempColor.g, tempColor.b);
        } catch { }
    } else {
        // Reset to default
        zoneConfig.id = 'pz_new';
        zoneConfig.name = 'pz_new';
        zoneConfig.minZ = 0;
        zoneConfig.maxZ = 50;
        zoneConfig.color = [0, 200, 255, 120];
        zoneConfig.options = { preventEnter: false, preventExit: false, safezone: false, speedLimit: 0, noVehicles: false, noFlyZone: false, noRunning: false };
        updateColorFromHSV();
    }
};

const onCloseWizard = () => {
    isVisible.value = false;
};

const onSyncPoints = (pointsStr) => {
    try {
        points.value = JSON.parse(pointsStr);
    } catch { }
};

const onSyncZ = (type, valStr) => {
    const val = parseFloat(valStr) || 0;
    if (type === 'min') zoneConfig.minZ = val;
    if (type === 'max') zoneConfig.maxZ = val;
};

onMounted(() => {
    if (mp) {
        mp.events.add('PolyZoneWizard:Open', onOpenWizard);
        mp.events.add('PolyZoneWizard:Close', onCloseWizard);
        mp.events.add('PolyZoneWizard:SyncPoints', onSyncPoints);
        mp.events.add('PolyZoneWizard:SyncZ', onSyncZ);
    }
});

onUnmounted(() => {
    if (previewUpdateTimeout) {
        clearTimeout(previewUpdateTimeout);
        previewUpdateTimeout = null;
    }

    if (mp) {
        mp.events.remove('PolyZoneWizard:Open', onOpenWizard);
        mp.events.remove('PolyZoneWizard:Close', onCloseWizard);
        mp.events.remove('PolyZoneWizard:SyncPoints', onSyncPoints);
        mp.events.remove('PolyZoneWizard:SyncZ', onSyncZ);
    }
});
</script>

<style scoped>
/* Scrollbar */
.custom-scrollbar::-webkit-scrollbar {
    width: 0.4vh;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #1a1a1a;
    border-radius: 1vh;
    border: 1px solid #2a2a2a;
}

.custom-scrollbar:hover::-webkit-scrollbar-thumb {
    background: #cf1935;
    border-color: transparent;
}

/* Range Slider */
.styled-slider {
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    height: 0.8vh;
    border-radius: 0.4vh;
    background-color: #1a1a1a;
    border: 1px solid #2a2a2a;
    outline: none;
}

.styled-slider::-webkit-slider-thumb {
    appearance: none;
    -webkit-appearance: none;
    height: 1.5vh;
    width: 1.5vh;
    background: #cf1935;
    cursor: pointer;
    border-radius: 50%;
    box-shadow: 0 0 5px rgba(207, 25, 53, 0.5);
}

.pattern-dots {
    background-image: radial-gradient(rgba(255, 255, 255, 0.8) 1px, transparent 1px);
    background-size: 1vh 1vh;
}
</style>
