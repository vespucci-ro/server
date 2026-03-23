vue:
<template>
    <div v-if="showTuning" class="fixed inset-0 z-[999999999999] flex items-center justify-between font-chakra-petch">
        <!-- Left Side Menu -->
        <div
            class="fixed flex items-center justify-start left-0 top-1/2 -translate-y-1/2 w-[50.000vw] h-screen bg-gradient-to-r from-black via-black/80 to-transparent">
            <div class="flex flex-col w-1/2 h-[84.444vh] mx-16 -mt-24">
                <img src="https://cdn.vespucci.ro/images/Tune1.png" alt=""
                    class="w-[16.667vw] pointer-events-none -ml-4" />
                <span class="text-white ml-2 text-3xl uppercase font-bold">Vehicle Tuning</span>
                <span class="text-white/50 ml-3 text-sm mb-4 uppercase font-normal">UPGRADE AND STYLE YOUR RIDE</span>

                <Transition name="fade" appear>
                    <button v-if="activeCategory || activeSubCategory" @click="goBack"
                        class="col-span-2 w-[90%] py-3 mb-1 text-white  bg-indigo-500/50 rounded-xl hover:bg-black/70 transition-all">
                        ← Back
                    </button>
                </Transition>

                <div
                    class="w-full h-full bg-transparent flex flex-row flex-wrap overflow-y-auto p-2 rounded-xl custom-scrollbar">
                    <Transition name="view-fade" mode="out-in" appear>
                        <!-- Main Categories -->
                        <template v-if="!activeCategory">
                            <TransitionGroup name="grid-stagger" tag="div" ref="gridContainer"
                                class="flex content-start flex-row flex-wrap w-full">
                                <div v-for="(category, index) in menuList" :key="'category-' + index"
                                    @click="openCategory(category)" @mouseenter="focusedIndex = index" :class="{
                                        'ring-2 ring-indigo-400 ring-offset-black ring-offset-2': focusedIndex === index,
                                        'opacity-50 cursor-not-allowed': category.tag && !category.hasTicket
                                    }"
                                    class="group relative flex hover:border-indigo-500/90 transition-all -skew-x-6 items-center justify-center flex-col border-[3px] w-[10.000vw] h-[17.778vh] border-white/10 m-2 rounded-xl bg-black/30 cursor-pointer">
                                    <div v-if="category.tag"
                                        class="absolute top-2 right-2 bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded skew-x-6 flex flex-row items-center gap-1">
                                        <i class="fas fa-ticket text-black text-sm"></i>
                                        <span>{{ category.tag.replace('Ticket ', '') }}</span>
                                    </div>
                                    <i :class="getIconClass(category.name)"
                                        class="fa-light text-white text-4xl mb-2"></i>
                                    <div class="text-white uppercase text-lg font-semibold">
                                        {{ category.name }}
                                    </div>
                                </div>
                            </TransitionGroup>
                        </template>

                        <!-- Subcategories -->
                        <template v-else-if="activeCategory && !activeSubCategory">
                            <TransitionGroup name="grid-stagger" tag="div" ref="gridContainer"
                                class="flex flex-row content-start flex-wrap w-full">
                                <div v-for="(subCategory, index) in activeCategory.mods"
                                    :key="subCategory.name + '-' + index" @click="openSubCategory(subCategory)"
                                    @mouseenter="focusedIndex = index" :class="{
                                        'ring-2 ring-indigo-400 ring-offset-black ring-offset-2': focusedIndex === index,
                                        'opacity-50 cursor-not-allowed': subCategory.tag && !subCategory.hasTicket
                                    }"
                                    class="group relative flex hover:border-indigo-500/90 -skew-x-6 transition-all items-center justify-center flex-col border-[3px] w-[10.000vw] h-[17.778vh] border-white/10 m-2 rounded-xl bg-black/30 cursor-pointer">
                                    <div v-if="subCategory.tag"
                                        class="absolute top-2 right-2 bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded skew-x-6 flex flex-row items-center gap-1">
                                        <i class="fas fa-ticket text-black text-sm"></i>
                                        <span>{{ subCategory.tag.replace('Ticket ', '') }}</span>
                                    </div>
                                    <i :class="getIconClass(subCategory.name, activeCategory.name)"
                                        class="fa-light text-white text-4xl mb-2"></i>
                                    <div class="text-white uppercase text-lg font-semibold text-center">
                                        {{ subCategory.name }}
                                    </div>
                                </div>
                            </TransitionGroup>
                        </template>

                        <!-- Sliders and Mod Grids -->
                        <template v-else-if="activeSubCategory">
                            <!-- Color Squares Grid -->
                            <div v-if="['Colour 1', 'Colour 2'].includes(activeSubCategory.name)" class="w-full p-4">
                                <div class="text-white uppercase text-lg font-semibold mb-4"> {{ activeSubCategory.name
                                }} </div>
                                <div class="flex flex-wrap gap-2 max-h-[59.259vh] overflow-y-auto custom-scrollbar">
                                    <div v-for="(color, index) in gta5Colors" :key="'color-' + index"
                                        @click="selectColor(index)" @mouseenter="focusedIndex = index" :class="{
                                            'ring-2 ring-indigo-400 ring-offset-black ring-offset-2': selectedColorIndex === index,
                                            'ring-1 ring-white/30': focusedIndex === index && selectedColorIndex !== index
                                        }"
                                        class="group relative flex items-center justify-center -skew-x-6 w-16 h-16 border-2 border-white/20 rounded-lg cursor-pointer hover:border-white/50 transition-all"
                                        :style="{ backgroundColor: color.hex }" :title="color.name">
                                        <div v-if="selectedColorIndex === index"
                                            class="absolute inset-0 flex items-center justify-center">
                                            <i class="fas fa-check text-white text-lg drop-shadow-lg"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-white/70 text-sm mt-4 p-2 bg-black/30 rounded">
                                    Selected: {{ gta5Colors[selectedColorIndex].name }}
                                    (Price: {{ formatMoney(activeSubCategory.priceStep || 400) }})
                                </div>
                            </div>

                            <!-- Stance Sliders -->
                            <div v-else-if="['Camber', 'Track Width', 'Wheel Width', 'Wheel Size'].includes(activeSubCategory.name)"
                                class="w-full p-4 flex flex-col space-y-6">
                                <div class="text-white uppercase text-xl font-semibold mb-2"> {{ activeSubCategory.name
                                    }} Adjustment </div>
                                <template v-if="activeSubCategory.name === 'Camber'">
                                    <div v-for="(label, index) in ['Front', 'Rear']" :key="label">
                                        <label class="text-white/80">{{ label }}</label>
                                        <input type="range" v-model.number="camberValues[index]" min="-0.26" max="0.20"
                                            step="0.01" class="w-full" @input="applyCamber(index)" />
                                        <div class="text-white/70 text-center text-sm mt-1">{{ camberValues[index] }}
                                        </div>
                                    </div>
                                </template>
                                <template v-if="activeSubCategory.name === 'Track Width'">
                                    <div v-for="(label, index) in ['Front Left', 'Front Right', 'Rear Left', 'Rear Right']"
                                        :key="label">
                                        <label class="text-white/80">{{ label }}</label>
                                        <input type="range" v-model.number="trackWidthValues[index]"
                                            :min="getTrackMin(index)" :max="getTrackMax(index)" step="0.01"
                                            class="w-full" @input="applyTrackWidth(index)" />
                                        <div class="text-white/70 text-center text-sm mt-1"> {{ trackWidthValues[index]
                                            }} </div>
                                    </div>
                                </template>
                                <template v-if="activeSubCategory.name === 'Wheel Width'">
                                    <div>
                                        <label class="text-white/80">Wheel Width</label>
                                        <input type="range" v-model.number="wheelWidthValue" :min="getWheelMin()"
                                            :max="getWheelMax()" step="0.01" class="w-full"
                                            @input="applyWheelWidth()" />
                                        <div class="text-white/70 text-center text-sm mt-1"> {{ wheelWidthValue }}
                                        </div>
                                    </div>
                                </template>
                                <template v-if="activeSubCategory.name === 'Wheel Size'">
                                    <div>
                                        <label class="text-white/80">Wheel Size</label>
                                        <input type="range" v-model.number="wheelSizeValue" :min="getWheelSizeMin()"
                                            :max="getWheelSizeMax()" step="0.01" class="w-full"
                                            @input="applyWheelSize()" />
                                        <div class="text-white/70 text-center text-sm mt-1"> {{ wheelSizeValue }} </div>
                                    </div>
                                </template>
                            </div>

                            <!-- Neon Toggles -->
                            <div v-else-if="activeSubCategory.name === 'Neon'" class="w-full p-4">
                                <div class="text-white uppercase text-lg font-semibold mb-4"> Neon Lights </div>
                                <div class="grid grid-cols-2 gap-4 text-white/90 uppercase">
                                    <label v-for="(neon) in activeSubCategory.mods" :key="neon.name"
                                        class="custom-checkbox-label">
                                        <input type="checkbox" v-model="neonStates[neon.index]"
                                            @change="toggleNeon(neon.index)" />
                                        <span class="checkmark"></span> {{ neon.name }} - {{ formatMoney(neon.price) }}
                                    </label>
                                </div>
                            </div>

                            <!-- Neon Colors Slider -->
                            <div v-else-if="activeSubCategory.name === 'Neon Colors'" class="w-full p-4">
                                <div class="text-white uppercase text-lg font-semibold mb-4"> Neon Color </div>
                                <div class="flex items-center space-x-4">
                                    <input type="range" v-model.number="selectedNeonColorIndex" :min="0"
                                        :max="neonColors.length - 1" step="1" class="w-full"
                                        @input="applyNeonColor()" />
                                    <div class="text-white/80">{{ neonColors[selectedNeonColorIndex].name }}</div>
                                </div>
                            </div>

                            <!-- All Grids -->
                            <TransitionGroup v-else name="grid-stagger" tag="div" ref="gridContainer"
                                class="flex flex-row flex-wrap w-full content-start">
                                <div v-for="(mod, index) in activeSubCategory.mods" :key="'mod-' + index"
                                    @click="applyAnyMod(activeSubCategory, mod)" @mouseenter="focusedIndex = index"
                                    :class="{
                                        'border-indigo-500/90': isModActive(activeSubCategory, mod),
                                        'ring-2 ring-indigo-400 ring-offset-black ring-offset-2': focusedIndex === index
                                    }"
                                    class="group flex hover:border-indigo-500/90 p-3 -skew-x-6 transition-all items-center justify-center flex-col border-[3px] w-[10.000vw] h-[17.778vh] border-white/10 m-2 rounded-xl bg-black/30 cursor-pointer">
                                    <i :class="getIconClass(activeSubCategory.name, activeCategory.name)"
                                        class="fa-light text-white text-4xl mb-2"></i>
                                    <div class="text-white text-center uppercase text-md font-semibold mb-1">{{ mod.name
                                        }}</div>
                                    <div class="text-white/70 text-sm">Price: {{ formatMoney(mod.price) }}</div>
                                </div>
                            </TransitionGroup>
                        </template>
                    </Transition>
                </div>
            </div>
        </div>

        <!-- Right Side Cart (New Design) -->
        <div
            class="fixed bottom-4 right-4 w-[18.333vw] max-h-[60vh] bg-black/70 border border-white/10 rounded-lg shadow-xl p-3 flex flex-col ">
            <div class="text-white/80 text-sm uppercase font-semibold mb-2 ">Upgrades</div>

            <div class="flex-1 overflow-y-auto space-y-1 custom-scrollbar-thin ">
                <div v-for="(item, index) in cart" :key="item.id"
                    class="flex items-center justify-between bg-white/5 rounded px-2 py-1">
                    <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                            <div class="text-white/90 text-sm truncate">{{ item.name }}</div>
                            <i v-if="item.tag" class="fas fa-ticket text-yellow-400 text-xs"
                                :title="item.tag.replace('Ticket ', '')"></i>
                        </div>
                        <div class="text-white/40 text-[11px] uppercase truncate">{{ item.category || 'Modification' }}
                        </div>
                    </div>
                    <div class="flex items-center gap-2 pl-2">
                        <span class="text-white/80 text-sm whitespace-nowrap">{{ formatMoney(item.price) }}</span>
                        <button @click="removeFromCart(index)"
                            class="text-white/40 hover:text-red-400 text-xs px-1">x</button>
                    </div>
                </div>
                <div v-if="cart.length === 0" class="text-white/40 text-xs text-center py-6">
                    No upgrades selected
                </div>
            </div>

            <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-between skew-x-6">
                <span class="text-white/70 text-xs uppercase">Total</span>
                <span class="text-white font-semibold">{{ formatMoney(cartTotal) }}</span>
            </div>

            <div class="grid grid-cols-3 gap-2 mt-2 skew-x-6">
                <button @click="resetCart"
                    class="px-3 py-2 rounded text-xs border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center gap-2"
                    title="Reset selection">
                    <i class="fa-light fa-rotate-left"></i>
                    Reset
                </button>
                <button @click="purchase('card')"
                    class="px-3 py-2 rounded text-xs border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center gap-2"
                    title="Pay with card">
                    <i class="fa-light fa-credit-card"></i>
                    Card
                </button>
                <button @click="purchase('cash')"
                    class="px-3 py-2 rounded text-xs border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center gap-2"
                    title="Pay with cash">
                    <i class="fa-light fa-money-bill-wave"></i>
                    Cash
                </button>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { UIManager } from '../composables/useUIManager.js';
import { formatMoney } from '../utils/formatMoney.js';
import { toggleHud } from '../composables/toggleHud.js';
// --- STATE REFS ---
const menuList = ref([]);
const activeCategory = ref(null);
const activeSubCategory = ref(null);
const currentMods = ref(null);
const mp = window.mp;
const showTuning = ref(false);

// --- INTERACTIVITY & NAVIGATION STATE ---
const focusedIndex = ref(0);
const gridContainer = ref(null);
const lastBackspaceTime = ref(0);

// --- SLIDER & CHECKBOX STATE ---
const selectedColorIndex = ref(0);
const camberValues = ref([0, 0]);
const trackWidthValues = ref([0, 0, 0, 0]);
const wheelWidthValue = ref(0);
const wheelSizeValue = ref(0);
const neonStates = reactive({});
const selectedNeonColorIndex = ref(0);

// --- SOUNDS ---
const SOUND_NAV = 'https://cdn.vespucci.ro/menunav.mp3';
const SOUND_SELECT = 'https://cdn.vespucci.ro/menunav.mp3';
const SOUND_BACK = 'https://cdn.vespucci.ro/menunav.mp3';
const SOUND_PAINT = 'https://cdn.vespucci.ro /modpaint.mp3';
const SOUND_MOD = 'https://cdn.vespucci.ro/modinstall.mp3';
const SOUND_DENIED = 'https://cdn.vespucci.ro/denied.mp3';

function playSound(soundFile, volume = 0.2) {
    if (!soundFile) return;
    try {
        const audio = new Audio(soundFile);
        audio.volume = volume;
        audio.play().catch(e => console.error("Audio play failed:", e));
    } catch (e) {
        console.error(`Could not play sound: ${soundFile}`, e);
    }
}

// --- COMPUTED PROPERTIES ---
const cart = ref([]);
const cartTotal = computed(() => cart.value.reduce((total, item) => total + item.price, 0));
const currentViewItems = computed(() => {
    if (activeSubCategory.value?.mods) return activeSubCategory.value.mods;
    if (activeCategory.value?.mods) return activeCategory.value.mods;
    return menuList.value;
});

// --- FORMATTERS ---
// formatMoney function now imported from utils

// --- DATA & STATIC CONFIG ---
const gta5Colors = [
    { index: 0, name: 'Metallic Black', hex: '#0d1116' }, { index: 1, name: 'Metallic Graphite Black', hex: '#1c1d21' },
    { index: 2, name: 'Metallic Black Steel', hex: '#32383d' }, { index: 3, name: 'Metallic Dark Silver', hex: '#454b4f' },
    { index: 4, name: 'Metallic Silver', hex: '#999da0' }, { index: 5, name: 'Metallic Blue Silver', hex: '#c2c4c6' },
    { index: 6, name: 'Metallic Steel Gray', hex: '#979a97' }, { index: 7, name: 'Metallic Shadow Silver', hex: '#637380' },
    { index: 8, name: 'Metallic Stone Silver', hex: '#63625c' }, { index: 9, name: 'Metallic Midnight Silver', hex: '#3c3f47' },
    { index: 10, name: 'Metallic Gun Metal', hex: '#444e54' }, { index: 11, name: 'Metallic Anthracite Grey', hex: '#1d2129' },
    { index: 12, name: 'Matte Black', hex: '#13181f' }, { index: 13, name: 'Matte Gray', hex: '#26282a' },
    { index: 14, name: 'Matte Light Grey', hex: '#515554' }, { index: 15, name: 'Util Black', hex: '#151921' },
    { index: 16, name: 'Util Black Poly', hex: '#1e2429' }, { index: 17, name: 'Util Dark Silver', hex: '#333a3c' },
    { index: 18, name: 'Util Silver', hex: '#8c9095' }, { index: 19, name: 'Util Gun Metal', hex: '#39434d' },
    { index: 20, name: 'Util Shadow Silver', hex: '#506272' }, { index: 21, name: 'Worn Black', hex: '#1e232f' },
    { index: 22, name: 'Worn Graphite', hex: '#363a3f' }, { index: 23, name: 'Worn Silver Grey', hex: '#a0a199' },
    { index: 24, name: 'Worn Silver', hex: '#d3d3d3' }, { index: 25, name: 'Worn Blue Silver', hex: '#b7bfca' },
    { index: 26, name: 'Worn Shadow Silver', hex: '#778794' }, { index: 27, name: 'Metallic Red', hex: '#c00e1a' },
    { index: 28, name: 'Metallic Torino Red', hex: '#da1918' }, { index: 29, name: 'Metallic Formula Red', hex: '#b6111b' },
    { index: 30, name: 'Metallic Blaze Red', hex: '#a51e23' }, { index: 31, name: 'Metallic Graceful Red', hex: '#7b1a22' },
    { index: 32, name: 'Metallic Garnet Red', hex: '#8e1b1f' }, { index: 33, name: 'Metallic Desert Red', hex: '#6f1818' },
    { index: 34, name: 'Metallic Cabernet Red', hex: '#49111d' }, { index: 35, name: 'Metallic Candy Red', hex: '#b60f25' },
    { index: 36, name: 'Metallic Sunrise Orange', hex: '#d44a17' }, { index: 37, name: 'Metallic Classic Gold', hex: '#c2944f' },
    { index: 38, name: 'Metallic Orange', hex: '#f78616' }, { index: 39, name: 'Matte Red', hex: '#8d1d2c' },
    { index: 40, name: 'Matte Dark Red', hex: '#5f0e15' }, { index: 41, name: 'Matte Orange', hex: '#8b4513' },
    { index: 42, name: 'Matte Yellow', hex: '#bbaa22' }, { index: 43, name: 'Util Red', hex: '#990000' },
    { index: 44, name: 'Util Bright Red', hex: '#ff0000' }, { index: 45, name: 'Util Garnet Red', hex: '#8b0000' },
    { index: 46, name: 'Worn Red', hex: '#5e1818' }, { index: 47, name: 'Worn Golden Red', hex: '#6d2e2e' },
    { index: 48, name: 'Worn Dark Red', hex: '#371c25' }, { index: 49, name: 'Metallic Dark Green', hex: '#132428' },
    { index: 50, name: 'Metallic Racing Green', hex: '#122e2b' }, { index: 51, name: 'Metallic Sea Green', hex: '#12383c' },
    { index: 52, name: 'Metallic Olive Green', hex: '#31423f' }, { index: 53, name: 'Metallic Green', hex: '#155c2d' },
    { index: 54, name: 'Metallic Gasoline Blue Green', hex: '#1b6770' }, { index: 55, name: 'Matte Lime Green', hex: '#66b81f' },
    { index: 56, name: 'Util Dark Green', hex: '#22383e' }, { index: 57, name: 'Util Green', hex: '#2b542b' },
    { index: 58, name: 'Worn Dark Green', hex: '#1f2b24' }, { index: 59, name: 'Worn Green', hex: '#3b4c36' },
    { index: 60, name: 'Worn Sea Wash', hex: '#65867f' }, { index: 61, name: 'Metallic Midnight Blue', hex: '#222e46' },
    { index: 62, name: 'Metallic Dark Blue', hex: '#233155' }, { index: 63, name: 'Metallic Saxony Blue', hex: '#304c7e' },
    { index: 64, name: 'Metallic Blue', hex: '#47578f' }, { index: 65, name: 'Metallic Mariner Blue', hex: '#637ba7' },
    { index: 66, name: 'Metallic Harbor Blue', hex: '#394762' }, { index: 67, name: 'Metallic Diamond Blue', hex: '#d6e7f1' },
    { index: 68, name: 'Metallic Surf Blue', hex: '#76afbe' }, { index: 69, name: 'Metallic Nautical Blue', hex: '#345e72' },
    { index: 70, name: 'Metallic Bright Blue', hex: '#0b9cf1' }, { index: 71, name: 'Metallic Purple Blue', hex: '#2f2d52' },
    { index: 72, name: 'Metallic Spinnaker Blue', hex: '#282c4d' }, { index: 73, name: 'Metallic Ultra Blue', hex: '#2354a1' },
    { index: 74, name: 'Metallic Bright Blue 2', hex: '#6ea3c6' }, { index: 75, name: 'Util Dark Blue', hex: '#112552' },
    { index: 76, name: 'Util Midnight Blue', hex: '#0f131f' }, { index: 77, name: 'Util Blue', hex: '#1b2f6b' },
    { index: 78, name: 'Util Sea Foam Blue', hex: '#80b3b3' }, { index: 79, name: 'Util Lightning Blue', hex: '#4e8ebc' },
    { index: 80, name: 'Util Maui Blue Poly', hex: '#3782b3' }, { index: 81, name: 'Util Bright Blue', hex: '#0d57ff' },
    { index: 82, name: 'Matte Dark Blue', hex: '#1c243e' }, { index: 83, name: 'Matte Blue', hex: '#243c5e' },
    { index: 84, name: 'Matte Midnight Blue', hex: '#0b0d1a' }, { index: 85, name: 'Worn Dark Blue', hex: '#222a3a' },
    { index: 86, name: 'Worn Blue', hex: '#3e4981' }, { index: 87, name: 'Worn Light Blue', hex: '#6f7fa9' },
    { index: 88, name: 'Metallic Taxi Yellow', hex: '#e8de39' }, { index: 89, name: 'Metallic Race Yellow', hex: '#f0c242' },
    { index: 90, name: 'Metallic Bronze', hex: '#916532' }, { index: 91, name: 'Metallic Yellow Bird', hex: '#e0e13d' },
    { index: 92, name: 'Metallic Lime', hex: '#98d223' }, { index: 93, name: 'Metallic Champagne', hex: '#9b8c78' },
    { index: 94, name: 'Metallic Pueblo Beige', hex: '#503218' }, { index: 95, name: 'Metallic Dark Ivory', hex: '#473f2b' },
    { index: 96, name: 'Metallic Choco Brown', hex: '#221b19' }, { index: 97, name: 'Metallic Golden Brown', hex: '#653f23' },
    { index: 98, name: 'Metallic Light Brown', hex: '#775c3e' }, { index: 99, name: 'Metallic Straw Beige', hex: '#ac9975' },
    { index: 100, name: 'Metallic Moss Brown', hex: '#6c6b4b' }, { index: 101, name: 'Metallic Biston Brown', hex: '#402e2b' },
    { index: 102, name: 'Metallic Beechwood', hex: '#a4965f' }, { index: 103, name: 'Metallic Dark Beechwood', hex: '#46231a' },
    { index: 104, name: 'Metallic Choco Orange', hex: '#752b19' }, { index: 105, name: 'Metallic Beach Sand', hex: '#bfae7b' },
    { index: 106, name: 'Metallic Sun Bleeched Sand', hex: '#e5d2a8' }, { index: 107, name: 'Metallic Cream', hex: '#f5e1a4' },
    { index: 108, name: 'Util Brown', hex: '#5c3e2a' }, { index: 109, name: 'Util Medium Brown', hex: '#825d48' },
    { index: 110, name: 'Util Light Brown', hex: '#aa8b6c' }, { index: 111, name: 'Metallic White', hex: '#ffffff' },
    { index: 112, name: 'Metallic Frost White', hex: '#f5f6f5' }, { index: 113, name: 'Worn Honey Beige', hex: '#ccab78' },
    { index: 114, name: 'Worn Brown', hex: '#5a3b29' }, { index: 115, name: 'Worn Dark Brown', hex: '#3d2c24' },
    { index: 116, name: 'Worn Straw Beige', hex: '#c1a976' }, { index: 117, name: 'Brushed Steel', hex: '#5f6570' },
    { index: 118, name: 'Brushed Black Steel', hex: '#25272b' }, { index: 119, name: 'Brushed Aluminium', hex: '#6d6f71' },
    { index: 120, name: 'Chrome', hex: '#fcfcfc' },
];
const neonColors = [{ name: 'White' }, { name: 'Blue' }, { name: 'Electric Blue' }, { name: 'Mint Green' }, { name: 'Lime Green' }, { name: 'Yellow' }, { name: 'Golden Shower' }, { name: 'Orange' }, { name: 'Red' }, { name: 'Pony Pink' }, { name: 'Hot Pink' }, { name: 'Purple' }, { name: 'Blacklight' }];

// Enforce server limits: FrontTrackWidth = 0.25, RearTrackWidth = 0.25
const trackWidthRanges = [
    { min: -1.10, max: 1.10 }, // Front Left
    { min: -1.10, max: 1.10 }, // Front Right
    { min: -1.10, max: 1.10 }, // Rear Left
    { min: -1.10, max: 1.10 }  // Rear Right
];
const getTrackMin = (index) => trackWidthRanges[index]?.min ?? -0.25;
const getTrackMax = (index) => trackWidthRanges[index]?.max ?? 0.25;
const wheelWidthRange = { min: 0.1, max: 1.5 };
const getWheelMin = () => wheelWidthRange.min;
const getWheelMax = () => wheelWidthRange.max;
const wheelSizeRange = { min: 0.1, max: 1.5 };
const getWheelSizeMin = () => wheelSizeRange.min;
const getWheelSizeMax = () => wheelSizeRange.max;
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// --- UI NAVIGATION & HELPERS ---
function sanitizeName(name) { return name.toLowerCase().replace(/\s+/g, '_'); }
function moveCamera(name, categoryName) { mp.events.call('tuning:moveCamera', name || 'default', categoryName || null); }
function getIconClass(name) {
    const iconMap = { body: 'fa-car-side', performance: 'fa-gauge-high', wheels: 'fa-circle-dot', interior: 'fa-chair-office', lights: 'fa-lightbulb', plates: 'fa-rectangle-wide', paint: 'fa-fill-drip', stance: 'fa-arrows-left-right-to-line', other: 'fa-box-open', spoilers: 'fa-wind', front_bumper: 'fa-shield', rear_bumper: 'fa-shield', side_skirt: 'fa-align-justify', exhaust: 'fa-smog', frame: 'fa-car', grille: 'fa-grid-2', hood: 'fa-square', fender: 'fa-square', right_fender: 'fa-square', roof: 'fa-square', engine: 'fa-engine', brakes: 'fa-brake-warning', transmission: 'fa-cogs', horns: 'fa-volume-up', suspension: 'fa-truck-suspension', armor: 'fa-shield-alt', turbo: 'fa-turbine', xenon_headlights: 'fa-lightbulb-on', 'front_wheels': 'fa-circle-notch', 'back_wheels': 'fa-circle-notch', plate_holders: 'fa-id-card', trim_design: 'fa-paint-brush', ornaments: 'fa-gem', dial_design: 'fa-gauge', steering_wheel: 'fa-steering-wheel', shift_lever: 'fa-cog', plaques: 'fa-id-card', hydraulics: 'fa-car-tilt', boost: 'fa-rocket', livery: 'fa-sticker', plate: 'fa-id-card', window_tint: 'fa-window-maximize', vanity_plates: 'fa-id-card', dashboard: 'fa-gauge-simple', door_speaker: 'fa-volume-up', seats: 'fa-chair', speakers: 'fa-volume-up', trunk: 'fa-trunk', engine_block: 'fa-engine', struts: 'fa-truck-suspension', arch_cover: 'fa-square', trim: 'fa-paint-brush', tank: 'fa-gas-pump', windows: 'fa-window-maximize', 'paint_types': 'fa-paint-roller', 'chameleon_paints': 'fa-palette', 'wheel_types': 'fa-layer-group', 'colour_1': 'fa-tint', 'colour_2': 'fa-tint', camber: 'fa-arrows-left-right-to-line', 'track_width': 'fa-arrows-left-right-to-line', 'neon': 'fa-lightbulb-on', 'neon_colors': 'fa-palette', 'xenon_colors': 'fa-sun' };
    return iconMap[sanitizeName(name)] || 'fa-wrench';
}

function openCategory(category) {
    if (category.tag && !category.hasTicket) {
        playSound(SOUND_DENIED, 0.3);
        return;
    }
    if (category.mods?.length > 0) {
        playSound(SOUND_SELECT);
        activeCategory.value = category;
        activeSubCategory.value = null;
        moveCamera(category.name);
    }
}

function openSubCategory(subCategory) {
    if (subCategory.tag && !subCategory.hasTicket) {
        playSound(SOUND_DENIED, 0.3);
        return;
    }
    const isSpecialSlider = ['Colour 1', 'Colour 2', 'Camber', 'Track Width', 'Wheel Width', 'Neon', 'Neon Colors'].includes(subCategory.name);
    if (subCategory.mods?.length > 0 || isSpecialSlider) {
        playSound(SOUND_SELECT);
        activeSubCategory.value = subCategory;
        moveCamera(subCategory.name, activeCategory.value?.name);
        if (subCategory.name === 'Neon') {
            subCategory.mods.forEach(mod => { if (neonStates[mod.index] === undefined) neonStates[mod.index] = false; });
        }
    }
}

function goBack() {
    if (activeSubCategory.value) {
        playSound(SOUND_BACK);
        activeSubCategory.value = null;
        moveCamera(activeCategory.value?.name);
    } else if (activeCategory.value) {
        playSound(SOUND_BACK);
        activeCategory.value = null;
        moveCamera('default');
    }
}

function closeTuningMenu() {
    // Inchide UI-ul prin manager
    UIManager.closeUI('TuningNew');

    activeCategory.value = null;
    activeSubCategory.value = null;
    showTuning.value = false
    toggleHud(true);
    if (window.mp) {
        mp.events.call('tuning:closeCamera');
        mp.events.call('nui:hideComponent', 'vehicleTuning');
    }
}

function closeAndReset() {
    if (window.mp) mp.events.call('tuning:resetPreview');
    closeTuningMenu();
}

// --- CART LOGIC ---
function addToCart(item) {
    const id = item.id || `mod_${item.modIndex}`;
    const existingItemIndex = cart.value.findIndex(i => i.id === id);
    if (existingItemIndex !== -1) {
        cart.value[existingItemIndex] = { ...item, id };
    } else {
        cart.value.push({ ...item, id });
    }
}

function removeFromCart(index) {
    const item = cart.value[index];
    cart.value.splice(index, 1);
    if (item && window.mp) {
        mp.events.call('tuning:revertItem', JSON.stringify(item));
    }
}

function resetCart() {
    cart.value = [];
    if (window.mp) {
        mp.events.call('tuning:resetPreview');
    }
}

function purchase(paymentMethod) {
    if (cart.value.length === 0) return;
    const cartData = JSON.stringify(cart.value);

    const ticketSet = new Set();
    cart.value.forEach(item => { if (item.tag) ticketSet.add(item.tag); });
    const usedTickets = Array.from(ticketSet);
    const usedTicketsJson = JSON.stringify(usedTickets);

    if (window.mp) {
        mp.events.call('tuning:purchase', cartData, paymentMethod, usedTicketsJson, cartTotal.value);
    }
    cart.value = [];
}

// --- MOD APPLICATION LOGIC ---
function isModActive(subCategory, mod) {
    if (!currentMods.value || !subCategory) return false;
    const modIndex = subCategory.modIndex;
    switch (subCategory.name) {
        case 'Paint Types': return currentMods.value.paint?.paintType === mod.index;
        case 'Chameleon Paints': return currentMods.value.paint?.chameleonIndex === mod.index;
        case 'Wheel Types': return currentMods.value.wheelType === mod.index;
        case 'Xenon Colors': return currentMods.value.headlightColor === mod.index;
    }
    if (modIndex >= 0) {
        const appliedMod = currentMods.value.mods?.find(m => m.modIndex === modIndex);
        return appliedMod ? appliedMod.modValue === mod.index : mod.index === -1;
    }
    return false;
}

function updateCurrentModState(modIndex, modValue) {
    if (!currentMods.value) return;
    if (!currentMods.value.mods) currentMods.value.mods = [];
    const existingModIndex = currentMods.value.mods.findIndex(m => m.modIndex === modIndex);
    if (modValue === -1) {
        if (existingModIndex !== -1) currentMods.value.mods.splice(existingModIndex, 1);
    } else {
        if (existingModIndex !== -1) currentMods.value.mods[existingModIndex].modValue = modValue;
        else currentMods.value.mods.push({ modIndex, modValue });
    }
}

function applyAnyMod(subCategory, mod) {
    if (['Paint Types', 'Chameleon Paints', 'Wheel Types'].includes(subCategory.name)) handleSpecialClick(subCategory.name, mod);
    else if (subCategory.name === 'Xenon Colors') applyHeadlightsColor(mod);
    else applyMod(subCategory, mod);
}

function applyMod(subCategory, mod) {
    playSound(SOUND_MOD);
    mp.events.call('tuning:applyMod', subCategory.modIndex, mod.index);
    addToCart({ name: mod.name, price: mod.price, modIndex: subCategory.modIndex, modValue: mod.index, category: activeCategory.value.name, tag: subCategory.tag });
    updateCurrentModState(subCategory.modIndex, mod.index);
}

function applyColor(modIndex, colorSliderValue) {
    playSound(SOUND_PAINT, 0.4);
    const color = gta5Colors[colorSliderValue];
    mp.events.call('tuning:changeColor', modIndex, color.index);
    addToCart({ id: modIndex === 66 ? 'paint_primary' : 'paint_secondary', name: (modIndex === 66 ? 'Primary' : 'Secondary') + `: ${color.name}`, price: 400, modValue: color.index, category: 'Paint' });
}

function selectColor(colorIndex) {
    selectedColorIndex.value = colorIndex;
    applyColor(activeSubCategory.value.modIndex, colorIndex);
}

function handleSpecialClick(subCategoryName, mod) {
    const isPaint = ['Paint Types', 'Chameleon Paints'].includes(subCategoryName);
    playSound(isPaint ? SOUND_PAINT : SOUND_MOD, isPaint ? 0.4 : 0.2);
    if (subCategoryName === 'Paint Types') mp.events.call('tuning:changePaintType', mod.index);
    else if (subCategoryName === 'Chameleon Paints') mp.events.call('tuning:changeChameleonPaint', mod.index);
    else if (subCategoryName === 'Wheel Types') mp.events.call('tuning:changeWheelType', mod.index);
    addToCart({ id: `special_${subCategoryName}`, name: mod.name, price: mod.price, modValue: mod.index, category: activeCategory.value.name, tag: activeSubCategory.value.tag });
    if (!currentMods.value) return;
    if (!currentMods.value.paint) currentMods.value.paint = {};
    if (subCategoryName === 'Paint Types') currentMods.value.paint.paintType = mod.index;
    else if (subCategoryName === 'Chameleon Paints') currentMods.value.paint.chameleonIndex = mod.index;
    else if (subCategoryName === 'Wheel Types') currentMods.value.wheelType = mod.index;
}

function applyCamber(wheelIndex) {
    // Enforce camber limits: -0.26 to 0.20
    let value = Number(camberValues.value[wheelIndex]);
    if (isNaN(value)) {
        console.error('[TuningUI] Invalid camber value:', camberValues.value[wheelIndex]);
        return;
    }

    // Clamp to limits
    value = clamp(value, -0.26, 0.20);
    camberValues.value[wheelIndex] = value;

    mp.events.call('tuning:changeCamber', wheelIndex, value);
    addToCart({ id: 'stance_camber', name: 'Camber Adjustment', price: 100, category: 'Stance', tag: activeSubCategory.value.tag });
}

function applyTrackWidth(wheelIndex) {
    // Enforce track width limits: -0.25 to 0.25
    const value = clamp(Number(trackWidthValues.value[wheelIndex]), getTrackMin(wheelIndex), getTrackMax(wheelIndex));
    trackWidthValues.value[wheelIndex] = value;
    mp.events.call('tuning:changeTrackWidth', wheelIndex, value);
    addToCart({ id: 'stance_trackwidth', name: 'Track Width Adjustment', price: 100, category: 'Stance', tag: activeSubCategory.value.tag });
}

function applyWheelWidth() {
    const value = clamp(Number(wheelWidthValue.value), getWheelMin(), getWheelMax());
    wheelWidthValue.value = value;
    // Call once - setWheelWidth applies to all wheels automatically
    mp.events.call('tuning:changeWheelWidth', value);
    addToCart({ id: 'stance_wheelwidth', name: 'Wheel Width Adjustment', price: 100, category: 'Stance', tag: activeSubCategory.value.tag });
}

function applyWheelSize() {
    const value = clamp(Number(wheelSizeValue.value), getWheelSizeMin(), getWheelSizeMax());
    wheelSizeValue.value = value;
    // Call once - setWheelSize applies to all wheels automatically
    mp.events.call('tuning:changeWheelSize', value);
    addToCart({ id: 'stance_wheelsize', name: 'Wheel Size Adjustment', price: 100, category: 'Stance', tag: activeSubCategory.value.tag });
}

function toggleNeon(lightIndex) {
    const enabled = !!neonStates[lightIndex];
    mp.events.call('tuning:toggleNeon', lightIndex, enabled);
    const neonMod = activeSubCategory.value.mods.find(m => m.index === lightIndex);
    if (!neonMod) return;
    const cartId = `neon_light_${lightIndex}`;
    const existingCartIndex = cart.value.findIndex(item => item.id === cartId);
    if (enabled && existingCartIndex === -1) {
        addToCart({ id: cartId, name: `Neon: ${neonMod.name}`, price: neonMod.price, category: activeCategory.value.name, tag: activeSubCategory.value.tag });
    } else if (!enabled && existingCartIndex > -1) {
        cart.value.splice(existingCartIndex, 1);
    }
}

function applyNeonColor() {
    mp.events.call('tuning:changeNeonColor', selectedNeonColorIndex.value);
    const neonCategory = activeCategory.value.mods.find(m => m.name === 'Neon');
    addToCart({ id: 'neon_color', name: `Neon: ${neonColors[selectedNeonColorIndex.value].name}`, price: 250, category: 'Lights', tag: neonCategory?.tag });
}

function applyHeadlightsColor(mod) {
    playSound(SOUND_MOD);
    mp.events.call('tuning:changeHeadlightsColor', mod.index);
    addToCart({ id: 'headlight_color', name: `Xenon: ${mod.name}`, price: mod.price, modValue: mod.index, category: 'Lights', tag: activeSubCategory.value.tag });
    if (currentMods.value) currentMods.value.headlightColor = mod.index;
}

// --- KEYBOARD NAVIGATION ---
function handleKeyDown(e) {
    if (!showTuning.value) return;
    const isGridVisible = !activeSubCategory.value || !['Colour 1', 'Colour 2', 'Camber', 'Track Width', 'Wheel Width', 'Neon', 'Neon Colors'].includes(activeSubCategory.value.name);
    if (e.key === 'Escape') { e.preventDefault(); closeAndReset(); return; }
    if (e.key === 'Escape') {
        e.preventDefault();
        if (activeCategory.value || activeSubCategory.value) goBack();
        else { const now = Date.now(); if (now - lastBackspaceTime.value < 700) closeAndReset(); else lastBackspaceTime.value = now; }
        return;
    }
    if (!isGridVisible || !currentViewItems.value.length) return;
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
        e.preventDefault();
        const items = currentViewItems.value;
        let newIndex = focusedIndex.value;
        switch (e.key) {
            case 'ArrowRight': newIndex = (focusedIndex.value + 1) % items.length; break;
            case 'ArrowLeft': newIndex = (focusedIndex.value - 1 + items.length) % items.length; break;
            case 'ArrowDown': case 'ArrowUp': {
                const container = gridContainer.value?.$el || gridContainer.value;
                if (!container || !container.children.length) return;
                const itemWidth = container.children[0].offsetWidth + 16;
                const containerWidth = container.offsetWidth;
                const columns = Math.floor(containerWidth / itemWidth) || 1;
                if (e.key === 'ArrowDown') newIndex = Math.min(items.length - 1, focusedIndex.value + columns);
                else newIndex = Math.max(0, focusedIndex.value - columns);
                break;
            }
            case 'Enter': {
                const focusedItem = currentViewItems.value[focusedIndex.value];
                if (!focusedItem) return;
                if (!activeCategory.value) openCategory(focusedItem);
                else if (!activeSubCategory.value) openSubCategory(focusedItem);
                else applyAnyMod(activeSubCategory.value, focusedItem);
                return;
            }
        }
        if (newIndex !== focusedIndex.value) {
            playSound(SOUND_NAV, 0.1);
            focusedIndex.value = newIndex;
            nextTick(() => {
                const container = gridContainer.value?.$el || gridContainer.value;
                container?.children[newIndex]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            });
        }
    }
}

// --- LIFECYCLE & WATCHERS ---
watch([activeCategory, activeSubCategory], () => { focusedIndex.value = 0; });
onMounted(() => window.addEventListener('keydown', handleKeyDown));
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown));

mp.events.add('tuning:receiveData', (data) => {
    try {
        const payload = JSON.parse(data);
        if (payload?.menu) {
            // Verifica daca UI-ul poate fi deschis
            if (!UIManager.canOpenUI('TuningNew')) {
                console.log('[TuningNew] Cannot open - another UI is active');
                return;
            }

            // Inchide alte UI-uri conflictuale
            UIManager.closeAllUIs(['TuningNew']);

            // Deschide UI-ul prin manager
            UIManager.openUI('TuningNew');

            menuList.value = payload.menu;
            currentMods.value = payload.current || {};

            // Initialize stance values from current vehicle state
            if (currentMods.value.camber) {
                camberValues.value = [
                    currentMods.value.camber.front || 0,
                    currentMods.value.camber.rear || 0
                ];
            } else {
                camberValues.value = [0, 0];
            }

            if (currentMods.value.trackWidth && Array.isArray(currentMods.value.trackWidth)) {
                trackWidthValues.value = [...currentMods.value.trackWidth];
            } else {
                trackWidthValues.value = [0, 0, 0, 0];
            }

            if (currentMods.value.wheelWidth !== undefined) {
                wheelWidthValue.value = currentMods.value.wheelWidth;
            } else {
                wheelWidthValue.value = 1.0; // Default stock value
            }

            if (currentMods.value.wheelSize !== undefined) {
                wheelSizeValue.value = currentMods.value.wheelSize;
            } else {
                wheelSizeValue.value = 1.0; // Default stock value
            }

            showTuning.value = true;
            // toggleHud(false);
        }
    } catch (err) { console.error('UI: Failed to parse tuning data', err); }
});

</script>
<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 200ms ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.view-fade-enter-active,
.view-fade-leave-active {
    transition: opacity 220ms ease, transform 220ms ease;
}

.view-fade-enter-from,
.view-fade-leave-to {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
}

.grid-stagger-enter-active,
.grid-stagger-leave-active {
    transition: all 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.grid-stagger-enter-from,
.grid-stagger-leave-to {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
}

.grid-stagger-move {
    transition: transform 260ms ease;
}

.grid-stagger-leave-active {
    position: absolute;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #4f46e5;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.3);
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #6366f1;
}

.custom-scrollbar-thin::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar-thin::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
}

.custom-scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.2);
}

input[type="range"] {
    appearance: none;
    -webkit-appearance: none;
    width: 100%;
    background: transparent;
}

input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 50%;
    cursor: pointer;
    margin-top: -6px;
}

input[type="range"]::-webkit-slider-runnable-track {
    height: 4px;
    background: #4b5e7e;
    border-radius: 2px;
}

.custom-checkbox-label {
    display: flex;
    align-items: center;
    cursor: pointer;
    font-size: 1rem;
    user-select: none;
    background-color: rgba(0, 0, 0, 0.3);
    padding: 0.625vw 1rem;
    border-radius: 0.417vw;
    border: 2px solid rgba(255, 255, 255, 0.1);
    transition: all 150ms ease-in-out;
}

.custom-checkbox-label:hover {
    background-color: rgba(0, 0, 0, 0.5);
    border-color: rgba(139, 92, 246, 0.7);
}

.custom-checkbox-label input {
    display: none;
}

.checkmark {
    height: 22px;
    width: 22px;
    background-color: rgba(255, 255, 255, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    margin-right: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 150ms ease-in-out;
}

.custom-checkbox-label input:checked+.checkmark {
    background-color: #8B5CF6;
    border-color: #A78BFA;
}

.checkmark:after {
    content: "";
    display: none;
    width: 6px;
    height: 12px;
    border: solid white;
    border-width: 0 3px 3px 0;
    transform: rotate(45deg);
}

.custom-checkbox-label input:checked+.checkmark:after {
    display: block;
}
</style>