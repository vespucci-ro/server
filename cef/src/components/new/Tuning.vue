<template>
    <transition name="tuning-fade">
        <div class="fixed inset-0 z-[1000] h-screen w-screen overflow-hidden select-none font-montserrat "
            v-if="showTuning">

            <div class="absolute inset-0 pointer-events-none pattern-scanlines opacity-[0.15]"></div>

            <transition name="slide-right">
                <div v-if="cart.length > 0"
                    class="fixed top-[5vh] right-[5vh] w-[35vh] flex flex-col gap-[1.5vh] z-[1002]">
                    <div
                        class="bg-[#0f0f0f] border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] clip-chamfer-tr-bl relative overflow-hidden group flex flex-col max-h-[90vh]">
                        <div class="absolute top-0 right-0 w-[0.4vh] h-full bg-[#fe3c5f]"></div>
                        <div
                            class="absolute -left-10 -top-10 w-24 h-24 bg-[#fe3c5f]/10 rounded-full blur-3xl pointer-events-none">
                        </div>

                        <div class="p-[2.5vh] flex flex-col h-full relative z-10">
                            <div class="flex justify-between items-end border-b border-white/10 pb-[1.5vh] mb-[1.5vh]">
                                <div class="flex flex-col">
                                    <span
                                        class="text-[#fe3c5f] text-[1.2vh] font-black uppercase tracking-widest mb-[-0.5vh]">Total
                                        Plata</span>
                                    <span
                                        class="text-white font-black italic uppercase text-[2vh] tracking-widest flex items-center gap-[1vh]">
                                        <i class="fa-solid fa-file-invoice-dollar text-white/50"></i> Deviz
                                    </span>
                                </div>
                                <span
                                    class="text-[#fe3c5f] font-black text-[2.8vh] drop-shadow-[0_0_10px_rgba(254,60,95,0.4)] leading-none">
                                    {{ formatMoney(cartTotal) }}
                                </span>
                            </div>

                            <div
                                class="flex-1 overflow-y-auto custom-scrollbar pr-[1vh] space-y-[1vh] min-h-[10vh] max-h-[55vh] pointer-events-auto">
                                <transition-group name="list">
                                    <div v-for="(item, idx) in cart" :key="idx"
                                        class="flex justify-between items-center bg-[#1a1a1a] border border-white/5 p-[1.2vh] clip-chamfer-small hover:border-[#fe3c5f]/50 transition-colors group/item">
                                        <div class="flex flex-col truncate max-w-[16vh]">
                                            <span
                                                class="text-white font-black text-[1.4vh] uppercase truncate group-hover/item:text-[#fe3c5f] transition-colors">{{
                                                    item.name }}</span>
                                            <span class="text-white/40 font-bold text-[1vh] uppercase tracking-wider">{{
                                                item.category }}</span>
                                        </div>
                                        <div class="flex items-center gap-[1.5vh]">
                                            <span class="text-white/90 font-mono text-[1.4vh]">{{
                                                formatMoney(item.price) }}</span>
                                            <button @click="removeFromCart(idx)"
                                                class="text-red-500 hover:text-[#fe3c5f] hover:scale-125 transition-all w-[2.5vh] h-[2.5vh] flex items-center justify-center bg-black/50 rounded">
                                                <i class="fa-solid fa-trash text-[1.2vh]"></i>
                                            </button>
                                        </div>
                                    </div>
                                </transition-group>
                            </div>

                            <div class="mt-[2vh] pt-[2vh] border-t border-white/10 grid grid-cols-2 gap-[1vh] shrink-0">
                                <button @click="purchase('cash')"
                                    class="relative overflow-hidden bg-[#fe3c5f] text-black font-black uppercase italic py-[1.2vh] clip-chamfer-small group/btn hover:shadow-[0_0_20px_rgba(254,60,95,0.5)] transition-all">
                                    <div
                                        class="absolute inset-0 pattern-stripes opacity-20 group-hover/btn:opacity-40 transition-opacity">
                                    </div>
                                    <span class="relative z-10 flex items-center justify-center gap-[0.8vh]"><i
                                            class="fa-solid fa-money-bill-wave"></i> Cash</span>
                                </button>
                                <button @click="purchase('card')"
                                    class="relative overflow-hidden bg-[#1a1a1a] border border-white/10 text-white font-black uppercase italic py-[1.2vh] clip-chamfer-small hover:bg-white hover:text-black transition-all">
                                    <span class="relative z-10 flex items-center justify-center gap-[0.8vh]"><i
                                            class="fa-solid fa-credit-card"></i> Card</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>

            <div class="fixed top-[5vh] left-[5vh] flex items-start gap-[2vh] h-[90vh] z-[1001]">

                <div class="w-[42vh] h-full flex flex-col gap-[1.5vh]">

                    <div
                        class=" border-t-[0.4vh] border-[#fe3c5f] clip-chamfer-tl-br shadow-[0_10px_30px_rgba(0,0,0,0.8)] p-[2vh] relative overflow-hidden shrink-0">
                        <div class="absolute right-0 top-0 h-full w-[15vh] pattern-dots opacity-[0.15]"></div>

                        <div class="flex items-center gap-[2vh] relative z-10">
                            <button @click="goBack"
                                class="w-[5vh] h-[5vh] bg-[#1a1a1a] border border-white/10 hover:border-[#fe3c5f] hover:bg-[#fe3c5f] flex items-center justify-center clip-chamfer-small transition-all group shrink-0">
                                <i class="fa-solid text-white text-[2vh] group-hover:text-black transition-colors"
                                    :class="(activeCategory || activeSubCategory) ? 'fa-chevron-left' : 'fa-xmark'"></i>
                            </button>

                            <div class="flex flex-col leading-tight justify-center overflow-hidden">
                                <span class="text-[#fe3c5f] text-[1.1vh] uppercase font-black tracking-widest">
                                    {{ activeCategory ? activeCategory.name : 'Los Santos Customs' }}
                                </span>
                                <span
                                    class="text-white text-[2.6vh] font-black italic uppercase tracking-tighter truncate drop-shadow-md">
                                    {{ activeSubCategory ? activeSubCategory.name : (activeCategory ? 'Alege Optiunea' :
                                        'Categorii Tuning') }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="flex-1  relative overflow-hidden flex flex-col">
                        <div class="absolute inset-0 opacity-50 pointer-events-none"></div>
                        <div
                            class="absolute left-0 top-0 w-[0.4vh] h-full bg-gradient-to-b from-[#fe3c5f] to-transparent opacity-50">
                        </div>

                        <div
                            class="relative z-10 flex-1 overflow-y-auto custom-scrollbar p-[2vh] flex flex-col gap-[1vh]">

                            <template v-if="!activeCategory">
                                <div v-for="(category, index) in menuList" :key="index" @click="openCategory(category)"
                                    class="group relative w-full bg-[#1a1a1a] border border-white/5 clip-chamfer-small p-[2vh] cursor-pointer flex items-center justify-between transition-all duration-300 pop-right"
                                    :class="{ 'bg-[#fe3c5f] border-transparent shadow-[0_10px_20px_rgba(254,60,95,0.3)]': selectedIndex === index }">

                                    <div
                                        class="absolute right-[2vh] top-1/2 -translate-y-1/2 text-[6vh] opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none group-hover:scale-110 group-hover:-translate-x-4 duration-500 text-white">
                                        <i :class="getIconClass(category.name)"></i>
                                    </div>

                                    <div class="flex items-center gap-[2vh] relative z-10">
                                        <div
                                            class="w-[5vh] h-[5vh] bg-black/30 flex items-center justify-center rounded clip-chamfer-small text-[#fe3c5f] group-hover:bg-white group-hover:text-black transition-all">
                                            <i :class="getIconClass(category.name)" class="text-[2vh]"></i>
                                        </div>
                                        <div class="flex flex-col">
                                            <span
                                                class="text-white/40 text-[1vh] font-black uppercase tracking-widest group-hover:text-black/50">Sectiune</span>
                                            <span
                                                class="text-white font-black italic text-[2vh] uppercase group-hover:text-black leading-none">{{
                                                    category.name }}</span>
                                        </div>
                                    </div>
                                    <i
                                        class="fa-solid fa-angle-right text-white/20 group-hover:text-black text-[2vh] relative z-10"></i>
                                </div>
                            </template>

                            <template v-else-if="activeCategory && !activeSubCategory">
                                <div v-for="(sub, index) in activeCategory.mods" :key="index"
                                    @click="openSubCategory(sub)"
                                    class="group relative w-full bg-[#1a1a1a] border-l-[0.4vh] border-transparent hover:border-[#fe3c5f] bg-clip-padding p-[1.8vh] cursor-pointer flex items-center justify-between transition-all duration-300 pop-right">

                                    <div class="flex flex-col relative z-10">
                                        <span
                                            class="text-white font-black italic text-[1.8vh] uppercase tracking-wide group-hover:text-[#fe3c5f] transition-colors">{{
                                                sub.name }}</span>
                                        <div v-if="sub.tag" class="mt-[0.5vh]">
                                            <span
                                                class="text-[1vh] px-[1vh] py-[0.2vh] bg-[#fe3c5f] text-black font-black uppercase tracking-widest clip-chamfer-small">TICKET</span>
                                        </div>
                                    </div>
                                    <div
                                        class="w-[3.5vh] h-[3.5vh] bg-white/5 group-hover:bg-[#fe3c5f] rounded flex items-center justify-center transition-colors">
                                        <i
                                            class="fa-solid fa-arrow-right text-white/50 group-hover:text-black text-[1.4vh]"></i>
                                    </div>
                                </div>
                            </template>

                            <template v-else-if="activeSubCategory">
                                <div v-if="hasSidePanel(activeSubCategory.name)"
                                    class="w-full bg-[#1a1a1a] border border-[#fe3c5f]/30 clip-chamfer-small p-[3vh] flex flex-col items-center justify-center text-center gap-[1.5vh] relative overflow-hidden">
                                    <div
                                        class="absolute inset-0 pattern-stripes opacity-10 animate-[pan_20s_linear_infinite]">
                                    </div>
                                    <i
                                        class="fa-solid fa-arrow-right text-[#fe3c5f] text-[3vh] animate-bounce-horizontal"></i>
                                    <span
                                        class="text-white/80 font-black italic uppercase tracking-widest text-[1.4vh]">Ajustari
                                        in panoul secundar</span>
                                </div>

                                <div v-else v-for="(mod, index) in activeSubCategory.mods" :key="index"
                                    @click="activeSubCategory.name === 'Neon' ? toggleNeon(mod.index) : applyStandardMod(mod)"
                                    @mouseenter="activeSubCategory.name !== 'Neon' && previewStandardMod(mod)"
                                    class="group relative w-full bg-[#1a1a1a] border border-white/5 clip-chamfer-small p-[1.5vh] cursor-pointer flex items-center justify-between transition-all duration-300 pop-right"
                                    :class="[
                                        isModSelected(mod) || (activeSubCategory.name === 'Neon' && neonStates[mod.index])
                                            ? 'bg-[#fe3c5f] border-transparent text-black shadow-[0_10px_20px_rgba(254,60,95,0.3)] scale-[1.02] translate-x-[1vh]'
                                            : 'hover:bg-white hover:text-black text-white'
                                    ]">

                                    <div class="flex items-center gap-[1.5vh] truncate">
                                        <span
                                            class="text-[1.2vh] font-black opacity-40 bg-black/20 px-[0.8vh] py-[0.2vh] rounded font-mono w-[4vh] text-center shrink-0">
                                            #{{ index + 1 }}
                                        </span>
                                        <span class="text-[1.5vh] font-black italic uppercase truncate drop-shadow-sm">
                                            {{ mod.name }}
                                        </span>
                                    </div>

                                    <div class="flex items-center gap-[1.5vh] shrink-0 pl-[1vh]">
                                        <span class="font-bold text-[1.4vh] font-mono tracking-widest"
                                            :class="(isModSelected(mod) || (activeSubCategory.name === 'Neon' && neonStates[mod.index])) ? 'text-black/80' : 'text-[#fe3c5f]'">
                                            {{ mod.price > 0 ? formatMoney(mod.price) : 'GRATIS' }}
                                        </span>

                                        <div v-if="isModSelected(mod) || (activeSubCategory.name === 'Neon' && neonStates[mod.index])"
                                            class="w-[3vh] h-[3vh] bg-black rounded flex items-center justify-center shadow-md">
                                            <i class="fa-solid fa-check text-[#fe3c5f] text-[1.5vh]"></i>
                                        </div>
                                    </div>
                                </div>
                            </template>

                        </div>
                    </div>
                </div>

                <transition name="slide-left-fade">
                    <div v-if="activeSubCategory && hasSidePanel(activeSubCategory.name)"
                        class="w-[38vh] bg-[#0f0f0f] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.9)] clip-chamfer-tr-bl relative overflow-hidden flex flex-col h-fit max-h-full">

                        <div class="absolute left-0 top-0 w-[0.4vh] h-full bg-[#fe3c5f]"></div>
                        <div
                            class="absolute right-0 bottom-0 w-32 h-32 bg-[#fe3c5f]/5 rounded-full blur-3xl pointer-events-none">
                        </div>

                        <div class="p-[2.5vh] flex flex-col gap-[2.5vh] relative z-10">

                            <div class="flex justify-between items-center border-b border-white/10 pb-[1.5vh]">
                                <h3
                                    class="text-white font-black italic text-[1.8vh] uppercase tracking-widest flex items-center gap-[1vh]">
                                    <i class="fa-solid text-[#fe3c5f]"
                                        :class="activeSubCategory.name.includes('Culoare') || activeSubCategory.name === 'Culori Neon' ? 'fa-fill-drip' : 'fa-sliders'"></i>
                                    {{ activeSubCategory.name }}
                                </h3>
                                <div v-if="activeSubCategory.name.includes('Culoare') || activeSubCategory.name === 'Culori Neon'"
                                    class="w-[3.5vh] h-[3.5vh] clip-chamfer-small border-[0.2vh] border-white/20 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                                    :style="{ backgroundColor: tempColor.hex }"></div>
                            </div>

                            <template
                                v-if="activeSubCategory.name.includes('Culoare') || activeSubCategory.name === 'Culori Neon'">
                                <div class="space-y-[2vh]">
                                    <div class="relative w-full aspect-square cursor-crosshair clip-chamfer-small border border-white/10 overflow-hidden shadow-inner"
                                        ref="satValBox" @mousedown="startDragSV">
                                        <div class="absolute inset-0" :style="{ backgroundColor: hueHex }"></div>
                                        <div class="absolute inset-0 bg-gradient-to-r from-white to-transparent"></div>
                                        <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                                        <div class="absolute w-[2vh] h-[2vh] border-2 border-white pointer-events-none transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center drop-shadow-md rounded-full shadow-[0_0_5px_rgba(0,0,0,0.8)]"
                                            :style="{ left: svCursor.x + '%', top: svCursor.y + '%' }">
                                            <div class="w-[0.5vh] h-[0.5vh] bg-[#fe3c5f] rounded-full"></div>
                                        </div>
                                    </div>

                                    <div class="relative w-full h-[2.5vh] cursor-pointer clip-chamfer-small border border-white/10 overflow-hidden"
                                        ref="hueSlider" @mousedown="startDragHue"
                                        style="background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);">
                                        <div class="absolute top-0 bottom-0 w-[0.8vh] bg-white border border-black shadow-md transform -translate-x-1/2 pointer-events-none"
                                            :style="{ left: hueCursor + '%' }"></div>
                                    </div>

                                    <div
                                        class="bg-[#1a1a1a] border border-white/10 px-[1.5vh] py-[1.2vh] clip-chamfer-small flex items-center justify-between">
                                        <span
                                            class="text-[#fe3c5f] text-[1.2vh] font-black uppercase tracking-widest">HEX</span>
                                        <input type="text" v-model="tempColor.hex"
                                            class="bg-transparent text-white text-[1.6vh] w-2/3 outline-none uppercase font-mono tracking-widest text-right">
                                    </div>

                                    <button @click="applyCustomColor"
                                        class="w-full bg-[#fe3c5f] hover:bg-white text-black font-black uppercase italic py-[1.5vh] clip-chamfer-small transition-all hover:shadow-[0_0_15px_rgba(254,60,95,0.4)] mt-[1vh]">
                                        Aplica Culoare
                                    </button>
                                </div>
                            </template>

                            <template v-else>
                                <div class="space-y-[2vh] max-h-[60vh] overflow-y-auto custom-scrollbar pr-[1vh]">
                                    <template v-if="activeSubCategory.name === 'Camber'">
                                        <div v-for="(val, idx) in camberValues" :key="'camber-' + idx"
                                            class="bg-[#1a1a1a] p-[2vh] clip-chamfer-small border border-white/5 relative overflow-hidden group">
                                            <div
                                                class="absolute right-0 top-0 h-full w-[15vh] pattern-dots opacity-10 pointer-events-none">
                                            </div>
                                            <div class="flex justify-between items-center mb-[1.5vh] relative z-10">
                                                <span
                                                    class="text-white/80 font-black uppercase text-[1.3vh] tracking-wider">{{
                                                        idx === 0 ? 'Fata' : 'Spate' }} Camber</span>
                                                <span
                                                    class="text-[#fe3c5f] font-mono font-bold bg-[#fe3c5f]/10 px-[1vh] py-[0.2vh] rounded border border-[#fe3c5f]/20">{{
                                                        val.toFixed(2) }}</span>
                                            </div>
                                            <input type="range" v-model.number="camberValues[idx]" :min="-0.26"
                                                :max="0.20" step="0.01" @input="applyCamber(idx)"
                                                class="styled-slider w-full relative z-10">
                                        </div>
                                    </template>

                                    <template v-else-if="activeSubCategory.name === 'Distantiere Roti'">
                                        <div v-for="(val, idx) in trackWidthValues" :key="'track-' + idx"
                                            class="bg-[#1a1a1a] p-[2vh] clip-chamfer-small border border-white/5 relative overflow-hidden">
                                            <div
                                                class="absolute right-0 top-0 h-full w-[15vh] pattern-dots opacity-10 pointer-events-none">
                                            </div>
                                            <div class="flex justify-between items-center mb-[1.5vh] relative z-10">
                                                <span
                                                    class="text-white/80 font-black uppercase text-[1.3vh] tracking-wider">Roata
                                                    {{ idx + 1 }}</span>
                                                <span
                                                    class="text-[#fe3c5f] font-mono font-bold bg-[#fe3c5f]/10 px-[1vh] py-[0.2vh] rounded border border-[#fe3c5f]/20">{{
                                                        val.toFixed(2) }}</span>
                                            </div>
                                            <input type="range" v-model.number="trackWidthValues[idx]" :min="-1.10"
                                                :max="1.10" step="0.01" @input="applyTrackWidth(idx)"
                                                class="styled-slider w-full relative z-10">
                                        </div>
                                    </template>

                                    <template v-else>
                                        <div
                                            class="bg-[#1a1a1a] p-[2vh] clip-chamfer-small border border-white/5 relative overflow-hidden">
                                            <div
                                                class="absolute right-0 top-0 h-full w-[15vh] pattern-dots opacity-10 pointer-events-none">
                                            </div>
                                            <div class="flex justify-between items-center mb-[1.5vh] relative z-10">
                                                <span
                                                    class="text-white/80 font-black uppercase text-[1.3vh] tracking-wider">{{
                                                        activeSubCategory.name === 'Latime Roata' ? 'Latime' : 'Raza'
                                                    }}</span>
                                                <span
                                                    class="text-[#fe3c5f] font-mono font-bold bg-[#fe3c5f]/10 px-[1vh] py-[0.2vh] rounded border border-[#fe3c5f]/20">
                                                    {{ (activeSubCategory.name === 'Latime Roata' ? wheelWidthValue :
                                                        wheelRadiusValue).toFixed(2) }}
                                                </span>
                                            </div>
                                            <input type="range"
                                                :min="activeSubCategory.name === 'Latime Roata' ? 0.0 : 0.40"
                                                :max="activeSubCategory.name === 'Latime Roata' ? 2.0 : 1.50"
                                                step="0.01"
                                                :value="activeSubCategory.name === 'Latime Roata' ? wheelWidthValue : wheelRadiusValue"
                                                @input="(e) => {
                                                    const val = +e.target.value;
                                                    if (activeSubCategory.name === 'Latime Roata') {
                                                        wheelWidthValue = val; applyWheelWidth();
                                                    } else {
                                                        wheelRadiusValue = val; applyWheelRadius();
                                                    }
                                                }" class="styled-slider w-full relative z-10">
                                        </div>
                                    </template>
                                </div>
                            </template>

                        </div>
                    </div>
                </transition>

            </div>

        </div>
    </transition>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { useHud } from '../../composables/useHud.js';

const { toggleHud } = useHud();
const mp = window.mp;

const showTuning = ref(false);
const menuList = ref([]);
const activeCategory = ref(null);
const activeSubCategory = ref(null);
const currentMods = ref({});
const cart = ref([]);

// UI State
const selectedIndex = ref(0);

// Sliders and special states
const camberValues = ref([0, 0]);
const trackWidthValues = ref([0, 0, 0, 0]);
const wheelRadiusValue = ref(0);
const wheelWidthValue = ref(0);
const neonStates = reactive({});

// Functional Declaration so it's safely hoisted for the template
function hasSidePanel(name) {
    return ['Culoare 1', 'Culoare 2', 'Culori Neon', 'Camber', 'Distantiere Roti', 'Raza Roata', 'Latime Roata'].includes(name);
}

// --- Color Picker Logic ---
const satValBox = ref(null);
const hueSlider = ref(null);
const isDraggingSV = ref(false);
const isDraggingHue = ref(false);
const hsv = reactive({ h: 0, s: 100, v: 100 });
const tempColor = reactive({ hex: '#FF0000', r: 255, g: 0, b: 0 });
const svCursor = reactive({ x: 100, y: 0 });
const hueCursor = ref(0);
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
    const wasAnyDrag = isDraggingSV.value || isDraggingHue.value;
    isDraggingSV.value = false; isDraggingHue.value = false;
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    if (wasAnyDrag) previewColor();
}
const startDragSV = (e) => { isDraggingSV.value = true; handleMouseMove(e); window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); };
const startDragHue = (e) => { isDraggingHue.value = true; handleMouseMove(e); window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); };
const previewColor = () => {
    const name = activeSubCategory.value.name;
    if (name.includes('Culoare')) {
        mp.trigger('tuning:setRGB', activeSubCategory.value.modIndex, tempColor.r, tempColor.g, tempColor.b);
    } else if (name === 'Culori Neon') {
        mp.trigger('tuning:changeNeonColorRGB', tempColor.r, tempColor.g, tempColor.b);
    }
};
const applyCustomColor = () => {
    const name = activeSubCategory.value.name;
    if (name.includes('Culoare')) {
        mp.trigger('tuning:setRGB', activeSubCategory.value.modIndex, tempColor.r, tempColor.g, tempColor.b);
        addToCart({ name: 'Vopsea Custom', price: 1000 }, 'Vopsea', activeSubCategory.value.modIndex, tempColor.hex);
    } else if (name === 'Culori Neon') {
        mp.trigger('tuning:changeNeonColorRGB', tempColor.r, tempColor.g, tempColor.b);
        addToCart({ name: 'Neon Custom', price: 500 }, 'Lumini', 'neonColor', tempColor.hex);
    }
};

// --- Formatter & Actions ---
const formatMoney = (val) => '$' + val.toLocaleString();
const cartTotal = computed(() => cart.value.reduce((a, b) => a + b.price, 0));

const openCategory = (cat) => { selectedIndex.value = 0; activeCategory.value = cat; activeSubCategory.value = null; };
const openSubCategory = (sub) => {
    selectedIndex.value = 0;
    activeSubCategory.value = sub;
    if (sub.name === 'Neon') {
        const enabled = currentMods.value.neon?.enabled || [false, false, false, false];
        sub.mods.forEach(m => neonStates[m.index] = enabled[m.index]);
    }
    if (['Culoare 1', 'Culoare 2', 'Culori Neon'].includes(sub.name)) {
        hsv.h = 0; hsv.s = 100; hsv.v = 100;
        updateColorFromHSV();
    }
};

const goBack = () => {
    if (activeSubCategory.value) {
        const currentCatName = activeCategory.value.name;
        const currentModIndex = activeSubCategory.value.modIndex;
        if (['Culoare 1', 'Culoare 2', 'Culori Neon'].includes(activeSubCategory.value.name)) {
            const inCart = cart.value.find(i => i.modId === currentModIndex);
            if (!inCart) mp.trigger('tuning:revertItem', JSON.stringify({ category: currentCatName, modId: currentModIndex }));
        } else {
            const inCart = cart.value.find(i => i.modId === currentModIndex);
            if (!inCart) mp.trigger('tuning:revertItem', JSON.stringify({ category: currentCatName, modId: currentModIndex, name: activeSubCategory.value.name }));
            else mp.trigger('tuning:applyMod', inCart.modId, inCart.modVal);
        }
        activeSubCategory.value = null;
        selectedIndex.value = 0;
    } else if (activeCategory.value) {
        activeCategory.value = null;
        selectedIndex.value = 0;
    } else {
        mp.trigger('tuning:close');
    }
};

const isModSelected = (mod) => {
    const modIndex = activeSubCategory.value.modIndex;
    const cartItem = cart.value.find(i => i.modId === modIndex);
    if (cartItem) return cartItem.modVal === mod.index;
    if (modIndex >= 0) {
        const current = currentMods.value.mods?.find(m => m.modIndex === modIndex);
        return current ? current.modValue === mod.index : mod.index === -1;
    }
    if (activeSubCategory.value.name === 'Culori Roata') {
        const current = currentMods.value.wheelColor;
        return current === mod.index;
    }
    return false;
};

const previewStandardMod = (mod) => {
    if (activeSubCategory.value.name === 'Culori Roata') {
        mp.trigger('tuning:changeWheelColor', mod.index);
        return;
    }
    mp.trigger('tuning:applyMod', activeSubCategory.value.modIndex, mod.index);
};

const applyStandardMod = (mod) => {
    if (activeSubCategory.value.name === 'Culori Xenon') {
        mp.trigger('tuning:changeHeadlightsColor', mod.index);
        const idx = cart.value.findIndex(i => i.name === 'Culori Xenon');
        if (idx >= 0) cart.value.splice(idx, 1);
        addToCart(mod, activeCategory.value.name, 'headlightColor', mod.index, activeSubCategory.value.tag);
        cart.value[cart.value.length - 1].name = 'Culori Xenon';
        return;
    }
    if (activeSubCategory.value.name === 'Culori Roata') {
        mp.trigger('tuning:changeWheelColor', mod.index);
        const idx = cart.value.findIndex(i => i.modId === 'wheelColor');
        if (idx >= 0) cart.value.splice(idx, 1);
        addToCart(mod, activeCategory.value.name, 'wheelColor', mod.index, activeSubCategory.value.tag);
        return;
    }
    // General Apply
    mp.trigger('tuning:applyMod', activeSubCategory.value.modIndex, mod.index);
    const idx = cart.value.findIndex(i => i.modId === activeSubCategory.value.modIndex);
    if (idx >= 0) cart.value.splice(idx, 1);
    addToCart(mod, activeCategory.value.name, activeSubCategory.value.modIndex, mod.index, activeSubCategory.value.tag);
};

const toggleNeon = (index) => {
    neonStates[index] = !neonStates[index];
    mp.trigger('tuning:toggleNeon', index, neonStates[index]);
    const modId = 'neonLayout';
    const existingIdx = cart.value.findIndex(i => i.modId === modId && i.modVal === index);
    if (neonStates[index]) {
        if (existingIdx === -1) {
            cart.value.push({
                name: (activeSubCategory.value.mods[index] ? activeSubCategory.value.mods[index].name : 'Neon') + " Neon",
                price: activeSubCategory.value.mods[index] ? activeSubCategory.value.mods[index].price : 500,
                category: 'Lumini', modId, modVal: index, tag: activeSubCategory.value.tag
            });
        }
    } else {
        if (existingIdx >= 0) {
            const item = cart.value[existingIdx];
            cart.value.splice(existingIdx, 1);
            mp.trigger('tuning:revertItem', JSON.stringify({ category: 'Lumini', modId, modVal: index, name: item.name }));
        }
    }
};

// Sliders logic
const applyCamber = (idx) => {
    mp.trigger('tuning:changeCamber', idx, camberValues.value[idx]);
    addToCart({ name: 'Camber ' + (idx === 0 ? 'Fata' : 'Spate'), price: 2000 }, 'Stance', 'camber', { front: camberValues.value[0], rear: camberValues.value[1] }, activeSubCategory.value?.tag);
};
const applyTrackWidth = (idx) => {
    mp.trigger('tuning:changeTrackWidth', idx, trackWidthValues.value[idx]);
    addToCart({ name: 'Distantiere', price: 2500 }, 'Stance', 'trackWidth', trackWidthValues.value, activeSubCategory.value?.tag);
};
const applyWheelRadius = () => {
    mp.trigger('tuning:changeWheelRadius', wheelRadiusValue.value);
    addToCart({ name: 'Raza Roata', price: 1500 }, 'Stance', 'wheelRadius', wheelRadiusValue.value, activeSubCategory.value?.tag);
};
const applyWheelWidth = () => {
    mp.trigger('tuning:changeWheelWidth', wheelWidthValue.value);
    addToCart({ name: 'Latime Roata', price: 1500 }, 'Stance', 'wheelWidth', wheelWidthValue.value, activeSubCategory.value?.tag);
};

function addToCart(item, category, modId, modVal, tag) {
    const existingIdx = cart.value.findIndex(i => i.modId === modId && i.category === category);
    if (existingIdx >= 0) cart.value.splice(existingIdx, 1);
    cart.value.push({ name: item.name, price: item.price, category, modId, modVal, tag });
}
function removeFromCart(idx) {
    const item = cart.value[idx];
    cart.value.splice(idx, 1);
    mp.trigger('tuning:revertItem', JSON.stringify(item));
}
function purchase(method) {
    const tickets = [...new Set(cart.value.map(i => i.tag).filter(t => t))];
    mp.trigger('tuning:purchase', JSON.stringify(cart.value), method, JSON.stringify(tickets), cartTotal.value);
}
function getIconClass(name) {
    const map = { 'Body': 'fa-solid fa-car-side', 'Performance': 'fa-solid fa-gauge-high', 'Wheels': 'fa-solid fa-circle-notch', 'Interior': 'fa-solid fa-chair', 'Lights': 'fa-solid fa-lightbulb', 'Plates': 'fa-solid fa-id-card', 'Paint': 'fa-solid fa-spray-can', 'Stance': 'fa-solid fa-arrows-down-to-line', 'Other': 'fa-solid fa-box-open' };
    return map[name] || 'fa-solid fa-wrench';
}

const handleKeydown = (e) => {
    if (showTuning.value && e.key === 'Escape') {
        goBack();
    }
};

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});

let receivedChunks = "";

if (mp) {
    mp.events.add('tuning:receiveChunk', (chunk, isLast) => {
        receivedChunks += chunk;
        if (isLast) {
            try {
                const data = JSON.parse(receivedChunks);
                receivedChunks = "";
                const oldCatName = activeCategory.value ? activeCategory.value.name : null;
                menuList.value = data.menu;
                currentMods.value = data.current;

                if (currentMods.value.camber) camberValues.value = [currentMods.value.camber.front, currentMods.value.camber.rear];
                if (currentMods.value.trackWidth) trackWidthValues.value = currentMods.value.trackWidth;
                if (typeof currentMods.value.wheelRadius === 'number') wheelRadiusValue.value = currentMods.value.wheelRadius;
                if (typeof currentMods.value.wheelWidth === 'number') wheelWidthValue.value = currentMods.value.wheelWidth;

                if (oldCatName) {
                    const newCat = menuList.value.find(c => c.name === oldCatName);
                    if (newCat) {
                        activeCategory.value = newCat;
                    } else activeCategory.value = null;
                }
                showTuning.value = true;
                toggleHud(false);
            } catch (e) {
                console.error("[TUNING UI] JSON Parse Error:", e);
                receivedChunks = "";
            }
        }
    });

    mp.events.add('closeTuning', () => {
        showTuning.value = false;
        toggleHud(true);
    })

    mp.events.add('tuning:receiveData', (dataJson) => {
        if (!dataJson) return;
        try {
            const data = JSON.parse(dataJson);
            menuList.value = data.menu;
            currentMods.value = data.current;
            showTuning.value = true;
            toggleHud(false);
        } catch (e) { console.error(e); }
    });

    mp.events.add('tuning:updateStats', (data) => {
        const stats = (typeof data === 'string') ? JSON.parse(data) : data;
        if (stats.wheelWidth !== undefined) wheelWidthValue.value = stats.wheelWidth;
        if (stats.wheelRadius !== undefined) wheelRadiusValue.value = stats.wheelRadius;
    });
    mp.events.add('tuning:hide', () => {
        showTuning.value = false;
        cart.value = [];
        toggleHud(true);
    });
}
</script>

<style scoped>
/* Scrollbars */
.custom-scrollbar::-webkit-scrollbar {
    width: 0.4vh;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.03);
    border-radius: 1vh;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #fe3c5f;
    border-radius: 1vh;
}

/* Range Sliders */
.styled-slider {
    -webkit-appearance: none;
    background: transparent;
    height: 0.8vh;
    border-radius: 0.4vh;
    background-color: rgba(255, 255, 255, 0.1);
    outline: none;
}

.styled-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    height: 2vh;
    width: 1vh;
    background: #fe3c5f;
    cursor: pointer;
    border-radius: 0.2vh;
    box-shadow: 0 0 10px rgba(254, 60, 95, 0.5);
}

/* Chamfers / Clipped Corners */
.clip-chamfer-small {
    clip-path: polygon(0.8vh 0, 100% 0, 100% calc(100% - 0.8vh), calc(100% - 0.8vh) 100%, 0 100%, 0 0.8vh);
}

.clip-chamfer-tl-br {
    clip-path: polygon(1.5vh 0, 100% 0, 100% calc(100% - 1.5vh), calc(100% - 1.5vh) 100%, 0 100%, 0 1.5vh);
}

.clip-chamfer-tr-bl {
    clip-path: polygon(0 0, calc(100% - 1.5vh) 0, 100% 1.5vh, 100% 100%, 1.5vh 100%, 0 calc(100% - 1.5vh));
}

/* Patterns */
.pattern-scanlines {
    background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
    background-size: 100% 0.4vh, 0.6vh 100%;
}

.pattern-carbon {
    background-image: radial-gradient(#222 15%, transparent 16%), radial-gradient(#222 15%, transparent 16%);
    background-size: 1vh 1vh;
    background-position: 0 0, 0.5vh 0.5vh;
}

.pattern-stripes {
    background-image: repeating-linear-gradient(45deg, transparent, transparent 0.5vh, rgba(255, 255, 255, 0.1) 0.5vh, rgba(255, 255, 255, 0.1) 1vh);
}

.pattern-dots {
    background-image: radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px);
    background-size: 1vh 1vh;
}

/* Animations */
.pop-right:hover {
    transform: translateX(1vh) scale(1.02);
    z-index: 10;
}

@keyframes pan {
    0% {
        background-position: 0 0;
    }

    100% {
        background-position: 100% 100%;
    }
}

@keyframes bounce-horizontal {

    0%,
    100% {
        transform: translateX(0);
    }

    50% {
        transform: translateX(1vh);
    }
}

.animate-bounce-horizontal {
    animation: bounce-horizontal 1.5s infinite ease-in-out;
}

/* Transitions */
.tuning-fade-enter-active,
.tuning-fade-leave-active {
    transition: opacity 0.4s ease;
}

.tuning-fade-enter-from,
.tuning-fade-leave-to {
    opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
    transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-right-enter-from,
.slide-right-leave-to {
    opacity: 0;
    transform: translateX(5vh);
}

.slide-left-fade-enter-active,
.slide-left-fade-leave-active {
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-left-fade-enter-from,
.slide-left-fade-leave-to {
    opacity: 0;
    transform: translateX(-5vh);
}

.list-enter-active,
.list-leave-active {
    transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
    opacity: 0;
    transform: translateX(2vh);
}
</style>