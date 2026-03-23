<template>
    <transition name="tuning-fade">
        <div v-if="showTuning"
            class="w-screen h-screen fixed top-0 left-0 bg-radient-circle-c from-transparent via-black/30 to-black flex flex-row items-center justify-between"
            :style="{ '--accent': activeAccent }">
            <div class="w-fit h-full flex flex-row items-center">
                <div style="background-color: rgba(0, 0, 0, 0.6); background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 10px);"
                    class="min-w-20 h-full bg-gradient-to-r from-black/90 to-black mr-8 overflow-hidden relative">
                    <div
                        class="absolute left-1/2 top-1/2 w-[100vh] h-20 -translate-x-1/2 -translate-y-1/2 -rotate-90 origin-center">
                        <div class="h-full w-full flex flex-row items-center justify-between px-3">
                            <div class="flex flex-row items-center bg-red-500/0 gap-4 opacity-20 shrink-0">
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            </div>
                            <div
                                class="w-[60vh] h-full flex items-center justify-center gap-12 bg-purple-400/0 shrink-0">
                                <span v-for="i in 8" :key="i"
                                    class="text-white/20 text-center items-center font-montserrat font-extrabold">TUNING</span>
                            </div>
                            <div class="flex flex-row bg-blue-400/0 items-center gap-4 opacity-20 shrink-0">
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                                <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="py-6 w-fit h-full flex flex-col">
                    <div class="flex items-center gap-3">
                        <button @click="goBack"
                            class="w-10 h-10 bg-black/40 border border-white/10 hover:border-white/30 text-white/80 hover:text-white transition-colors">
                            <i class="fa-solid"
                                :class="(activeCategory || activeSubCategory) ? 'fa-chevron-left' : 'fa-xmark'"></i>
                        </button>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-extrabold text-5xl">TUNING SHOP</span>
                            <span class="text-white/50 font-montserrat font-normal text-md">{{ activeSubCategory ?
                                activeSubCategory.name : (activeCategory ? activeCategory.name : `Personalizeaza,
                                modifica si imbunatateste-ți vehiculul`) }}</span>
                        </div>
                    </div>

                    <div class="w-full !font-montserrat bg-black/0 gap-3 mt-3 h-full min-h-0 flex flex-col">
                        <div class="flex flex-col w-full flex-1 min-h-0 overflow-y-scroll gap-2 pr-1">
                            <button v-for="(button, index) in visibleButtons" :key="button.uid"
                                class="stagger-item flex flex-row items-center gap-4 p-4 text-start group bg-black/60 cursor-pointer border transition-colors"
                                style="background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 10px);"
                                :style="{ animationDelay: `${index * 100}ms`, borderColor: button.selected ? `${button.color}88` : 'transparent', '--accent': button.color, backgroundColor: button.selected ? `${button.color}33` : '' }"
                                @mouseenter="handlePreviewHover(button)" @mousemove="handlePreviewHover(button)"
                                @mouseleave="button.kind === 'mod' && activeSubCategory?.name !== 'Neon' ? scheduleRevertHoveredPreview() : null"
                                @click="onButtonClick(button)">
                                <div :class="['w-12 h-12 rounded-lg flex items-center justify-center bg-white/5 text-white', button.icon]"
                                    :style="{ color: button.color }"></div>
                                <div class="flex flex-col flex-1 min-w-0">
                                    <span
                                        class="tuning-item-title text-white font-semibold text-lg transition-colors truncate">{{
                                            button.name }}</span>
                                    <span class="text-white/70 text-xs truncate">{{ button.desc }}</span>
                                </div>
                                <div class="flex flex-col items-end gap-1">
                                    <span class="text-white/80 font-semibold text-sm">{{ button.priceLabel }}</span>
                                    <span class="text-[10px] px-2 py-0.5 rounded font-semibold" :class="button.badgeType === 'ticket'
                                        ? 'bg-red-500/20 text-red-300 border border-red-400/40'
                                        : 'bg-white/10 text-white/70 border border-transparent'">{{
                                            button.badge }}</span>
                                </div>
                            </button>
                        </div>

                        <div v-if="activeSubCategory && hasSidePanel(activeSubCategory.name)"
                            class="w-full shrink-0 bg-black/70 border border-white/10 p-3 flex flex-col gap-3 overflow-y-auto"
                            :class="isColorSidePanel ? 'max-h-[620px]' : 'max-h-[380px]'">
                            <div class="flex items-center justify-between">
                                <span class="text-white font-semibold text-sm">{{ activeSubCategory.name }}</span>
                                <div v-if="isColorSidePanel" class="w-6 h-6 border border-white/20"
                                    :style="{ backgroundColor: tempColor.hex }"></div>
                            </div>

                            <template v-if="isColorSidePanel">
                                <div class="space-y-2">
                                    <div class="relative w-full aspect-square cursor-crosshair border border-white/10 overflow-hidden"
                                        ref="satValBox" @mousedown="startDragSV">
                                        <div class="absolute inset-0" :style="{ backgroundColor: hueHex }"></div>
                                        <div class="absolute inset-0 bg-gradient-to-r from-white to-transparent"></div>
                                        <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                                        <div class="absolute w-4 h-4 border-2 border-white pointer-events-none transform -translate-x-1/2 -translate-y-1/2 rounded-full"
                                            :style="{ left: svCursor.x + '%', top: svCursor.y + '%' }">
                                            <div class="w-1.5 h-1.5 bg-[#fe3c5f] rounded-full m-auto mt-[4px]"></div>
                                        </div>
                                    </div>

                                    <div class="relative w-full h-3 cursor-pointer border border-white/10 overflow-hidden"
                                        ref="hueSlider" @mousedown="startDragHue"
                                        style="background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);">
                                        <div class="absolute top-0 bottom-0 w-2 bg-white border border-black transform -translate-x-1/2 pointer-events-none"
                                            :style="{ left: hueCursor + '%' }"></div>
                                    </div>

                                    <div
                                        class="bg-white/5 border border-white/10 px-3 py-2 flex items-center justify-between">
                                        <span
                                            class="text-[#fe3c5f] text-xs font-black uppercase tracking-widest">HEX</span>
                                        <input type="text" v-model="tempColor.hex" @input="onHexInput" maxlength="7"
                                            class="bg-transparent text-white text-sm w-2/3 outline-none uppercase font-mono tracking-widest text-right"
                                            placeholder="#FF0000" />
                                    </div>

                                    <button @click="applyCustomColor"
                                        class="h-9 text-xs font-semibold bg-white/10 text-white hover:bg-[#ff3251] hover:text-white transition-colors w-full">
                                        APPLY COLOR
                                    </button>
                                </div>
                            </template>

                            <template v-else-if="activeSubCategory.name === 'Camber'">
                                <div v-for="(val, idx) in camberValues" :key="`camber-${idx}`"
                                    class="flex flex-col gap-1">
                                    <div class="flex items-center justify-between text-xs text-white/80">
                                        <span>{{ idx === 0 ? 'Fata' : 'Spate' }}</span>
                                        <span class="font-mono">{{ val.toFixed(2) }}</span>
                                    </div>
                                    <input type="range" v-model.number="camberValues[idx]" :min="-0.26" :max="0.20"
                                        step="0.01" @input="applyCamber(idx)" class="styled-slider" />
                                </div>
                            </template>

                            <template v-else-if="activeSubCategory.name === 'Distantiere Roti'">
                                <div v-for="(val, idx) in trackWidthValues" :key="`track-${idx}`"
                                    class="flex flex-col gap-1">
                                    <div class="flex items-center justify-between text-xs text-white/80">
                                        <span>Roata {{ idx + 1 }}</span>
                                        <span class="font-mono">{{ val.toFixed(2) }}</span>
                                    </div>
                                    <input type="range" v-model.number="trackWidthValues[idx]" :min="-1.10" :max="1.10"
                                        step="0.01" @input="applyTrackWidth(idx)" class="styled-slider" />
                                </div>
                            </template>

                            <template v-else>
                                <div class="flex items-center justify-between text-xs text-white/80">
                                    <span>{{ activeSubCategory.name === 'Latime Roata' ? 'Latime' : 'Raza' }}</span>
                                    <span class="font-mono">{{ (activeSubCategory.name === 'Latime Roata' ?
                                        wheelWidthValue :
                                        wheelRadiusValue).toFixed(2) }}</span>
                                </div>
                                <input type="range" :min="activeSubCategory.name === 'Latime Roata' ? 0.0 : 0.40"
                                    :max="activeSubCategory.name === 'Latime Roata' ? 2.0 : 1.50" step="0.01"
                                    :value="activeSubCategory.name === 'Latime Roata' ? wheelWidthValue : wheelRadiusValue"
                                    @input="(e) => {
                                        const val = +e.target.value;
                                        if (activeSubCategory.name === 'Latime Roata') {
                                            wheelWidthValue = val;
                                            applyWheelWidth();
                                        } else {
                                            wheelRadiusValue = val;
                                            applyWheelRadius();
                                        }
                                    }" class="styled-slider" />
                            </template>
                        </div>

                        <div style="background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 10px);"
                            class="w-full h-[260px] shrink-0 bg-black/70 border border-white/10 p-3 flex flex-col gap-3 overflow-hidden">
                            <div class="flex items-center justify-between">
                                <span class="text-white font-semibold text-sm">CART</span>
                                <span class="text-white/60 text-xs">{{ cart.length }} items</span>
                            </div>

                            <div class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-1.5">
                                <div v-if="cart.length === 0" class="text-white/40 text-xs">No upgrades selected.</div>
                                <div v-for="(item, idx) in cart" :key="`${item.modId}-${item.modVal}-${idx}`"
                                    class="flex items-center justify-between bg-white/5 px-2 py-1.5 border-l-[3px]"
                                    :style="{ borderLeftColor: item.color || activeAccent }">
                                    <span class="text-white/80 text-xs">{{ item.name }}</span>
                                    <div class="flex items-center gap-2">
                                        <span class="text-white/80 text-xs">{{ formatMoney(item.price) }}</span>
                                        <button class="text-white/50 hover:text-red-400 text-xs"
                                            @click.stop="removeFromCart(idx)">REMOVE</button>
                                    </div>
                                </div>
                            </div>

                            <div class="flex items-center justify-between border-t border-white/10 pt-2">
                                <span class="text-white/70 text-xs">Total</span>
                                <span class="text-white font-semibold text-sm">{{ formatMoney(cartTotal) }}</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2">
                                <button
                                    class="h-9 text-xs font-semibold bg-white/10 text-white hover:bg-[#ff3251] hover:text-white transition-colors disabled:opacity-40"
                                    :disabled="cart.length === 0" @click="purchase('cash')">
                                    PAY WITH CASH
                                </button>
                                <button
                                    class="h-9 text-xs font-semibold bg-white/10 text-white hover:bg-sky-500 hover:text-white transition-colors disabled:opacity-40"
                                    :disabled="cart.length === 0" @click="purchase('card')">
                                    PAY WITH CARD
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class=""></div>
            <div style="background-color: rgba(0, 0, 0, 0.6); background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 10px);"
                class="min-w-20 h-full hidden bg-gradient-to-l from-black/20 to-transparent ml-8 overflow-hidden relative">
                <div
                    class="absolute left-1/2 top-1/2 w-[100vh] h-20 -translate-x-1/2 -translate-y-1/2 rotate-90 origin-center">
                    <div class="h-full w-full flex flex-row items-center justify-between px-3">
                        <div class="flex flex-row items-center bg-red-500/0 gap-4 opacity-20 shrink-0">
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                        </div>
                        <div class="w-[60vh] h-full flex items-center justify-center gap-12 bg-purple-400/0 shrink-0">
                            <span v-for="i in 8" :key="i"
                                class="text-white/20 text-center items-center font-montserrat font-extrabold">TUNING</span>
                        </div>
                        <div class="flex flex-row bg-blue-400/0 items-center gap-4 opacity-20 shrink-0">
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                            <div class="w-[1vh] h-[10vh] rotate-[30deg] bg-white"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { useHud } from '../composables/useHud.js';

const { toggleHud } = useHud();
const mp = window.mp;

const showTuning = ref(false);
const menuList = ref([]);
const activeCategory = ref(null);
const activeSubCategory = ref(null);
const currentMods = ref({});
const cart = ref([]);
const selectedIndex = ref(0);
const lastPreviewUid = ref('');
let revertPreviewTimeout = null;
let activeModAudio = null;

const camberValues = ref([0, 0]);
const trackWidthValues = ref([0, 0, 0, 0]);
const wheelRadiusValue = ref(0);
const wheelWidthValue = ref(0);
const neonStates = reactive({});
const tempColor = reactive({ hex: '#FF0000', r: 255, g: 0, b: 0 });
const satValBox = ref(null);
const hueSlider = ref(null);
const isDraggingSV = ref(false);
const isDraggingHue = ref(false);
const hsv = reactive({ h: 0, s: 100, v: 100 });
const svCursor = reactive({ x: 100, y: 0 });
const hueCursor = ref(0);

const categoryColors = {
    Caroserie: '#ef4444',
    Performanta: '#f59e0b',
    Roti: '#3b82f6',
    Interior: '#8b5cf6',
    Lumini: '#06b6d4',
    Placi: '#f97316',
    Vopsea: '#10b981',
    Stance: '#eab308',
    Altele: '#a3a3a3',
    Body: '#ef4444',
    Performance: '#f59e0b',
    Wheels: '#3b82f6',
    Lights: '#06b6d4',
    Plates: '#f97316',
    Paint: '#10b981',
    Other: '#a3a3a3'
};

const getCategoryColor = (name) => categoryColors[name] || '#fe3c5f';
const activeAccent = computed(() => getCategoryColor(activeCategory.value?.name || 'Altele'));
const hueHex = computed(() => hsvToHex(hsv.h, 100, 100));
const isColorSidePanel = computed(() => {
    const name = activeSubCategory.value?.name || '';
    return name.includes('Culoare') || name.includes('Vopsea') || name === 'Culori Neon';
});

const canUseActiveSubcategoryTicket = () => {
    if (!activeSubCategory.value) return true;
    if (!activeSubCategory.value.tag) return true;
    return Boolean(activeSubCategory.value.hasTicket);
};

function hasSidePanel(name) {
    return ['Culoare 1', 'Culoare 2', 'Culori Neon', 'Camber', 'Distantiere Roti', 'Raza Roata', 'Latime Roata'].includes(name);
}

const formatMoney = (val) => '$' + Number(val || 0).toLocaleString();
const cartTotal = computed(() => cart.value.reduce((a, b) => a + Number(b.price || 0), 0));

const CATEGORY_AUDIO = {
    Vopsea: '/assets/paintmods.mp3',
    Paint: '/assets/paintmods.mp3',
    Roti: '/assets/wheelmods.mp3',
    Wheels: '/assets/wheelmods.mp3'
};

function stopActiveModAudio() {
    if (!activeModAudio) return;
    activeModAudio.pause();
    activeModAudio.currentTime = 0;
    activeModAudio = null;
}

function playCategoryModAudio(categoryName) {
    if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return;
    const key = String(categoryName || '');
    const src = CATEGORY_AUDIO[key] || '/assets/othermods.mp3';
    stopActiveModAudio();
    const audio = new window.Audio(src);
    audio.volume = 0.2;
    activeModAudio = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => { });
    }
}

function getIconClass(name) {
    const map = {
        Caroserie: 'fa-solid fa-car-side',
        Performanta: 'fa-solid fa-gauge-high',
        Roti: 'fa-solid fa-circle-notch',
        Lumini: 'fa-solid fa-lightbulb',
        Placi: 'fa-solid fa-id-card',
        Vopsea: 'fa-solid fa-spray-can',
        Altele: 'fa-solid fa-box-open',
        Body: 'fa-solid fa-car-side',
        Performance: 'fa-solid fa-gauge-high',
        Wheels: 'fa-solid fa-circle-notch',
        Interior: 'fa-solid fa-chair',
        Lights: 'fa-solid fa-lightbulb',
        Plates: 'fa-solid fa-id-card',
        Paint: 'fa-solid fa-spray-can',
        Stance: 'fa-solid fa-arrows-down-to-line',
        Other: 'fa-solid fa-box-open'
    };
    return map[name] || 'fa-solid fa-wrench';
}

function getCategoryDescription(name) {
    const map = {
        Caroserie: 'Elemente exterioare pentru un look agresiv si personalizat.',
        Performanta: 'Upgrade-uri pentru acceleratie, viteza maxima si control.',
        Roti: 'Alege stilul, dimensiunea si detaliile complete ale rotilor.',
        Interior: 'Detalii premium pentru un interior unic si confortabil.',
        Lumini: 'Semnatura vizuala nocturna: xenon, neon si accente luminoase.',
        Placi: 'Personalizeaza numarul cu stiluri distincte si curate.',
        Vopsea: 'Finisaje, nuante si efecte speciale pentru caroserie.',
        Stance: 'Regleaza postura masinii pentru aspect si aderenta.',
        Altele: 'Optiuni suplimentare pentru un setup complet.'
    };
    return map[name] || 'Configurari dedicate pentru aceasta categorie.';
}

function getSubCategoryDescription(sub) {
    const map = {
        'Tipuri Vopsea': 'Alege finisajul de baza al vopselei.',
        'Vopsele Cameleon': 'Efecte premium cu reflexii multi-ton.',
        'Geamuri Fumurii': 'Niveluri de fum pentru un aspect elegant.',
        'Tipuri Roti': 'Seteaza familia de jante potrivita stilului tau.',
        'Culori Roata': 'Ajusteaza culoarea jantelor pentru contrast perfect.',
        'Culori Xenon': 'Nuante speciale pentru faruri xenon.',
        'Neon': 'Activeaza punctele de iluminare neon ale vehiculului.',
        'Culori Neon': 'Alege culoarea luminii neon in timp real.',
        Camber: 'Regleaza inclinarea rotilor fata/spate.',
        'Distantiere Roti': 'Controleaza iesirea rotilor spre exterior.',
        'Raza Roata': 'Modifica raza vizuala a rotilor.',
        'Latime Roata': 'Regleaza latimea rotilor pentru postura.',
        'Stil Placa': 'Selecteaza designul potrivit pentru numarul auto.'
    };
    const ticketText = sub.tag ? ' Necesita ticket.' : '';
    return (map[sub.name] || 'Alege configuratia care se potriveste build-ului tau.') + ticketText;
}

function getModDescription(subName, mod) {
    if (subName === 'Neon') return 'Activeaza/dezactiveaza pozitia neon.';
    if (subName === 'Culori Xenon') return 'Aplici instant nuanta farurilor xenon.';
    if (subName === 'Culori Roata') return 'Setezi culoarea jantelor in timp real.';
    if (subName.includes('Culoare') || subName.includes('Vopsea')) return 'Previzualizare live pentru nuanta selectata.';
    if (subName === 'Tipuri Roti') return 'Schimba tipul de janta pentru setul actual.';
    return 'Aplici aceasta varianta pe vehiculul tau.';
}

const visibleButtons = computed(() => {
    if (!activeCategory.value) {
        return menuList.value.map((category, index) => ({
            uid: `cat-${category.name}-${index}`,
            kind: 'category',
            icon: getIconClass(category.name),
            name: category.name,
            desc: getCategoryDescription(category.name),
            priceLabel: '-',
            badge: selectedIndex.value === index ? 'ACTIVE' : 'OPEN',
            selected: selectedIndex.value === index,
            badgeType: 'default',
            color: getCategoryColor(category.name),
            raw: category,
            index
        }));
    }

    if (activeCategory.value && !activeSubCategory.value) {
        return (activeCategory.value.mods || []).map((sub, index) => ({
            uid: `sub-${sub.name}-${index}`,
            kind: 'subcategory',
            icon: 'fa-solid fa-layer-group',
            name: sub.name,
            desc: getSubCategoryDescription(sub),
            priceLabel: '-',
            badge: sub.tag ? 'TICKET' : 'OPEN',
            badgeType: sub.tag ? 'ticket' : 'default',
            selected: false,
            color: activeAccent.value,
            raw: sub,
            index
        }));
    }

    const mods = activeSubCategory.value?.mods || [];
    return mods.map((mod, index) => {
        const selected = activeSubCategory.value?.name === 'Neon' ? Boolean(neonStates[mod.index]) : isModSelected(mod);
        const subRequiresTicket = Boolean(activeSubCategory.value?.tag);
        const modRequiresTicket = Boolean(mod.ticketRequired);
        const requiresTicket = subRequiresTicket || modRequiresTicket;
        const hasTicket = mod.hasTicket !== undefined
            ? Boolean(mod.hasTicket)
            : (activeSubCategory.value?.hasTicket !== undefined ? Boolean(activeSubCategory.value.hasTicket) : true);
        const ticketLocked = requiresTicket && !hasTicket;
        return {
            uid: `mod-${activeSubCategory.value.name}-${mod.index}-${index}`,
            kind: 'mod',
            icon: selected ? 'fa-solid fa-check' : 'fa-solid fa-wrench',
            name: mod.name,
            desc: getModDescription(activeSubCategory.value.name, mod),
            priceLabel: mod.price > 0 ? formatMoney(mod.price) : 'GRATIS',
            badge: ticketLocked ? 'TICKET' : (requiresTicket ? 'TICKET' : (selected ? 'SELECTED' : 'APPLY')),
            badgeType: requiresTicket ? 'ticket' : 'default',
            selected,
            color: activeAccent.value,
            ticketRequired: requiresTicket,
            ticketLocked,
            raw: mod,
            index
        };
    });
});

const openCategory = (cat) => {
    selectedIndex.value = 0;
    activeCategory.value = cat;
    activeSubCategory.value = null;
};

const openSubCategory = (sub) => {
    selectedIndex.value = 0;
    lastPreviewUid.value = '';
    activeSubCategory.value = sub;
    if (sub.name === 'Neon') {
        const enabled = currentMods.value.neon?.enabled || [false, false, false, false];
        sub.mods.forEach((m) => (neonStates[m.index] = enabled[m.index]));
    }
    if (sub.name.includes('Culoare') || sub.name.includes('Vopsea') || sub.name === 'Culori Neon') {
        hsv.h = 0;
        hsv.s = 100;
        hsv.v = 100;
        hueCursor.value = 0;
        svCursor.x = 100;
        svCursor.y = 0;
        updateColorFromHSV();
    }
};

const goBack = () => {
    if (activeSubCategory.value) {
        const currentCatName = activeCategory.value.name;
        const currentModIndex = activeSubCategory.value.modIndex;
        if (!hasSidePanel(activeSubCategory.value.name)) {
            const inCart = cart.value.find((i) => i.modId === currentModIndex);
            if (!inCart) mp.trigger('tuning:revertItem', JSON.stringify({ category: currentCatName, modId: currentModIndex, name: activeSubCategory.value.name }));
            else mp.trigger('tuning:applyMod', inCart.modId, inCart.modVal);
        }
        activeSubCategory.value = null;
    } else if (activeCategory.value) {
        activeCategory.value = null;
    } else {
        mp.trigger('tuning:close');
    }
};

const isModSelected = (mod) => {
    if (!activeSubCategory.value) return false;
    const modIndex = activeSubCategory.value.modIndex;
    const cartItem = cart.value.find((i) => i.modId === modIndex);
    if (cartItem) return cartItem.modVal === mod.index;
    if (activeSubCategory.value.name === 'Culoare Perlat') {
        return currentMods.value.paint?.pearlescentColor === mod.index;
    }
    if (modIndex >= 0) {
        const current = currentMods.value.mods?.find((m) => m.modIndex === modIndex);
        return current ? current.modValue === mod.index : mod.index === -1;
    }
    if (activeSubCategory.value.name === 'Culori Roata') {
        return currentMods.value.wheelColor === mod.index;
    }
    return false;
};

const previewStandardMod = (mod) => {
    if (!activeSubCategory.value) return;
    mp.trigger('tuning:previewMod', activeSubCategory.value.modIndex, mod.index);
};

const handlePreviewHover = (button) => {
    if (!button || button.kind !== 'mod' || activeSubCategory.value?.name === 'Neon') return;
    if (revertPreviewTimeout) {
        clearTimeout(revertPreviewTimeout);
        revertPreviewTimeout = null;
    }
    if (lastPreviewUid.value === button.uid) return;
    lastPreviewUid.value = button.uid;
    previewStandardMod(button.raw);
};

const scheduleRevertHoveredPreview = () => {
    if (revertPreviewTimeout) {
        clearTimeout(revertPreviewTimeout);
    }
    revertPreviewTimeout = setTimeout(() => {
        revertPreviewTimeout = null;
        revertHoveredPreview();
    }, 40);
};

const revertHoveredPreview = () => {
    if (!activeSubCategory.value) return;
    lastPreviewUid.value = '';

    if (activeSubCategory.value.name === 'Culori Xenon') {
        const inCart = cart.value.find((i) => i.modId === 'headlightColor' || i.name === 'Culori Xenon');
        const fallback = currentMods.value.headlightColor !== undefined ? currentMods.value.headlightColor : 255;
        mp.trigger('tuning:changeHeadlightsColor', inCart ? inCart.modVal : fallback);
        return;
    }

    if (activeSubCategory.value.name === 'Culori Roata') {
        const inCart = cart.value.find((i) => i.modId === 'wheelColor');
        const fallback = currentMods.value.wheelColor !== undefined ? currentMods.value.wheelColor : 0;
        mp.trigger('tuning:changeWheelColor', inCart ? inCart.modVal : fallback);
        return;
    }

    if (activeSubCategory.value.name === 'Culoare Perlat') {
        const inCart = cart.value.find((i) => i.modId === 'pearlescentColor');
        const fallback = currentMods.value.paint?.pearlescentColor !== undefined ? currentMods.value.paint.pearlescentColor : 0;
        mp.trigger('tuning:changePearlescentColor', inCart ? inCart.modVal : fallback);
        return;
    }

    const modIndex = activeSubCategory.value.modIndex;
    if (typeof modIndex !== 'number') return;

    const inCart = cart.value.find((i) => i.modId === modIndex);
    if (inCart) {
        mp.trigger('tuning:applyMod', inCart.modId, inCart.modVal);
        return;
    }

    const owned = currentMods.value.mods?.find((m) => m.modIndex === modIndex);
    const ownedValue = owned ? owned.modValue : -1;
    mp.trigger('tuning:applyMod', modIndex, ownedValue);
};

const hexToRgb = (hex) => {
    const safe = String(hex || '').trim().replace('#', '');
    if (!/^[0-9A-Fa-f]{6}$/.test(safe)) return null;
    const num = Number.parseInt(safe, 16);
    return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255
    };
};

const rgbToHsv = (r, g, b) => {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : (d / max) * 100;
    const v = max * 100;
    return { h, s, v };
};

const hsvToRgb = (h, s, v) => {
    const sat = s / 100;
    const val = v / 100;
    const c = val * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = val - c;
    let r = 0;
    let g = 0;
    let b = 0;
    if (0 <= h && h < 60) {
        r = c;
        g = x;
    } else if (60 <= h && h < 120) {
        r = x;
        g = c;
    } else if (120 <= h && h < 180) {
        g = c;
        b = x;
    } else if (180 <= h && h < 240) {
        g = x;
        b = c;
    } else if (240 <= h && h < 300) {
        r = x;
        b = c;
    } else {
        r = c;
        b = x;
    }
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
};

const rgbToHex = (r, g, b) => '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
const hsvToHex = (h, s, v) => {
    const rgb = hsvToRgb(h, s, v);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
};

const updateColorFromHSV = () => {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    tempColor.r = rgb.r;
    tempColor.g = rgb.g;
    tempColor.b = rgb.b;
    tempColor.hex = rgbToHex(rgb.r, rgb.g, rgb.b);
};

const normalizeHex = (hex) => {
    const safe = String(hex || '').trim().replace('#', '').toUpperCase();
    if (!/^[0-9A-F]{6}$/.test(safe)) return '#FF0000';
    return `#${safe}`;
};

const setTempHex = (hex) => {
    const valid = normalizeHex(hex);
    const rgb = hexToRgb(valid);
    tempColor.hex = valid;
    if (rgb) {
        tempColor.r = rgb.r;
        tempColor.g = rgb.g;
        tempColor.b = rgb.b;
        const next = rgbToHsv(rgb.r, rgb.g, rgb.b);
        hsv.h = next.h;
        hsv.s = next.s;
        hsv.v = next.v;
        hueCursor.value = (hsv.h / 360) * 100;
        svCursor.x = hsv.s;
        svCursor.y = 100 - hsv.v;
    }
};

const previewColor = () => {
    if (!activeSubCategory.value || !mp) return;
    const name = activeSubCategory.value.name;
    if (name.includes('Culoare') || name.includes('Vopsea')) {
        mp.trigger('tuning:setRGB', activeSubCategory.value.modIndex, tempColor.r, tempColor.g, tempColor.b);
    } else if (name === 'Culori Neon') {
        mp.trigger('tuning:changeNeonColorRGB', tempColor.r, tempColor.g, tempColor.b);
    }
};

const onHexInput = () => {
    const normalized = normalizeHex(tempColor.hex);
    const rgb = hexToRgb(normalized);
    if (!rgb) return;
    setTempHex(normalized);
    previewColor();
};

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
    const hadDrag = isDraggingSV.value || isDraggingHue.value;
    isDraggingSV.value = false;
    isDraggingHue.value = false;
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    if (hadDrag) previewColor();
};

const startDragSV = (e) => {
    isDraggingSV.value = true;
    handleMouseMove(e);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
};

const startDragHue = (e) => {
    isDraggingHue.value = true;
    handleMouseMove(e);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
};

const applyCustomColor = () => {
    if (!activeSubCategory.value) return;
    if (!canUseActiveSubcategoryTicket()) return;
    playCategoryModAudio(activeCategory.value?.name || 'Vopsea');
    previewColor();
    if (activeSubCategory.value.name === 'Culori Neon') {
        addToCart({ name: 'Neon Custom', price: 500 }, 'Lumini', 'neonColor', tempColor.hex, activeSubCategory.value.tag);
    } else {
        addToCart({ name: 'Vopsea Custom', price: 1000 }, activeCategory.value?.name || 'Vopsea', activeSubCategory.value.modIndex, tempColor.hex, activeSubCategory.value.tag);
    }
};

const applyStandardMod = (mod) => {
    if (!activeSubCategory.value || !activeCategory.value) return;
    if (!canUseActiveSubcategoryTicket()) return;
    if (mod.ticketRequired && !mod.hasTicket) return;
    playCategoryModAudio(activeCategory.value.name);
    if (activeSubCategory.value.name === 'Neon') {
        toggleNeon(mod.index);
        return;
    }
    if (activeSubCategory.value.name === 'Culori Xenon') {
        mp.trigger('tuning:changeHeadlightsColor', mod.index);
        const idx = cart.value.findIndex((i) => i.name === 'Culori Xenon');
        if (idx >= 0) cart.value.splice(idx, 1);
        addToCart(mod, activeCategory.value.name, 'headlightColor', mod.index, activeSubCategory.value.tag);
        cart.value[cart.value.length - 1].name = 'Culori Xenon';
        return;
    }
    if (activeSubCategory.value.name === 'Culori Roata') {
        mp.trigger('tuning:changeWheelColor', mod.index);
        const idx = cart.value.findIndex((i) => i.modId === 'wheelColor');
        if (idx >= 0) cart.value.splice(idx, 1);
        addToCart(mod, activeCategory.value.name, 'wheelColor', mod.index, activeSubCategory.value.tag);
        return;
    }
    if (activeSubCategory.value.name === 'Culoare Perlat') {
        mp.trigger('tuning:changePearlescentColor', mod.index);
        const idx = cart.value.findIndex((i) => i.modId === 'pearlescentColor');
        if (idx >= 0) cart.value.splice(idx, 1);
        addToCart(mod, activeCategory.value.name, 'pearlescentColor', mod.index, activeSubCategory.value.tag);
        return;
    }

    mp.trigger('tuning:applyMod', activeSubCategory.value.modIndex, mod.index);
    const idx = cart.value.findIndex((i) => i.modId === activeSubCategory.value.modIndex);
    if (idx >= 0) cart.value.splice(idx, 1);
    addToCart(mod, activeCategory.value.name, activeSubCategory.value.modIndex, mod.index, activeSubCategory.value.tag);
};

const toggleNeon = (index) => {
    if (!activeSubCategory.value) return;
    if (!canUseActiveSubcategoryTicket()) return;
    neonStates[index] = !neonStates[index];
    mp.trigger('tuning:toggleNeon', index, neonStates[index]);
    const modId = 'neonLayout';
    const existingIdx = cart.value.findIndex((i) => i.modId === modId && i.modVal === index);
    if (neonStates[index]) {
        if (existingIdx === -1) {
            cart.value.push({
                name: (activeSubCategory.value.mods[index] ? activeSubCategory.value.mods[index].name : 'Neon') + ' Neon',
                price: activeSubCategory.value.mods[index] ? activeSubCategory.value.mods[index].price : 500,
                category: 'Lumini',
                modId,
                modVal: index,
                tag: activeSubCategory.value.tag,
                color: getCategoryColor('Lumini')
            });
        }
    } else if (existingIdx >= 0) {
        const item = cart.value[existingIdx];
        cart.value.splice(existingIdx, 1);
        mp.trigger('tuning:revertItem', JSON.stringify({ category: 'Lumini', modId, modVal: index, name: item.name }));
    }
};

const applyCamber = (idx) => {
    if (!mp) return;
    if (!canUseActiveSubcategoryTicket()) return;
    playCategoryModAudio(activeCategory.value?.name || 'Stance');
    mp.trigger('tuning:changeCamber', idx, camberValues.value[idx]);
    addToCart({ name: `Camber ${idx === 0 ? 'Fata' : 'Spate'}`, price: 2000 }, activeCategory.value?.name || 'Stance', 'camber', { front: camberValues.value[0], rear: camberValues.value[1] }, activeSubCategory.value?.tag);
};

const applyTrackWidth = (idx) => {
    if (!mp) return;
    playCategoryModAudio(activeCategory.value?.name || 'Stance');
    mp.trigger('tuning:changeTrackWidth', idx, trackWidthValues.value[idx]);
    addToCart({ name: 'Distantiere', price: 2500 }, activeCategory.value?.name || 'Stance', 'trackWidth', [...trackWidthValues.value], activeSubCategory.value?.tag);
};

const applyWheelRadius = () => {
    if (!mp) return;
    playCategoryModAudio(activeCategory.value?.name || 'Stance');
    mp.trigger('tuning:changeWheelRadius', wheelRadiusValue.value);
    addToCart({ name: 'Raza Roata', price: 1500 }, activeCategory.value?.name || 'Stance', 'wheelRadius', wheelRadiusValue.value, activeSubCategory.value?.tag);
};

const applyWheelWidth = () => {
    if (!mp) return;
    playCategoryModAudio(activeCategory.value?.name || 'Stance');
    mp.trigger('tuning:changeWheelWidth', wheelWidthValue.value);
    addToCart({ name: 'Latime Roata', price: 1500 }, activeCategory.value?.name || 'Stance', 'wheelWidth', wheelWidthValue.value, activeSubCategory.value?.tag);
};

function addToCart(item, category, modId, modVal, tag) {
    const existingIdx = cart.value.findIndex((i) => i.modId === modId && i.category === category);
    if (existingIdx >= 0) cart.value.splice(existingIdx, 1);
    cart.value.push({ name: item.name, price: item.price, category, modId, modVal, tag, color: getCategoryColor(category) });
}

function removeFromCart(idx) {
    const item = cart.value[idx];
    cart.value.splice(idx, 1);
    mp.trigger('tuning:revertItem', JSON.stringify(item));
}

function purchase(method) {
    const tickets = [...new Set(cart.value.map((i) => i.tag).filter((t) => t))];
    mp.trigger('tuning:purchase', JSON.stringify(cart.value), method, JSON.stringify(tickets), cartTotal.value);
}

const onButtonClick = (button) => {
    if (button.kind === 'category') {
        lastPreviewUid.value = '';
        selectedIndex.value = button.index;
        openCategory(button.raw);
        return;
    }
    if (button.kind === 'subcategory') {
        lastPreviewUid.value = '';
        openSubCategory(button.raw);
        return;
    }
    if (button.kind === 'mod') {
        if (button.ticketLocked) return;
        applyStandardMod(button.raw);
    }
};

const handleKeydown = (e) => {
    if (showTuning.value && e.key === 'Escape') goBack();
};

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    if (revertPreviewTimeout) {
        clearTimeout(revertPreviewTimeout);
        revertPreviewTimeout = null;
    }
    stopActiveModAudio();
});

let receivedChunks = '';

if (mp) {
    mp.events.add('tuning:receiveChunk', (chunk, isLast) => {
        receivedChunks += chunk;
        if (!isLast) return;
        try {
            const data = JSON.parse(receivedChunks);
            receivedChunks = '';
            const oldCatName = activeCategory.value ? activeCategory.value.name : null;
            menuList.value = data.menu;
            currentMods.value = data.current;

            if (currentMods.value.camber) camberValues.value = [currentMods.value.camber.front, currentMods.value.camber.rear];
            if (currentMods.value.trackWidth) trackWidthValues.value = currentMods.value.trackWidth;
            if (typeof currentMods.value.wheelRadius === 'number') wheelRadiusValue.value = currentMods.value.wheelRadius;
            if (typeof currentMods.value.wheelWidth === 'number') wheelWidthValue.value = currentMods.value.wheelWidth;

            if (oldCatName) {
                const newCat = menuList.value.find((c) => c.name === oldCatName);
                activeCategory.value = newCat || null;
            }

            showTuning.value = true;
            toggleHud(false);
        } catch (e) {
            console.error('[TUNING REDESIGN] JSON Parse Error:', e);
            receivedChunks = '';
        }
    });

    mp.events.add('closeTuning', () => {
        showTuning.value = false;
        toggleHud(true);
    });

    mp.events.add('tuning:receiveData', (dataJson) => {
        if (!dataJson) return;
        try {
            const data = JSON.parse(dataJson);
            menuList.value = data.menu;
            currentMods.value = data.current;
            showTuning.value = true;
            toggleHud(false);
        } catch (e) {
            console.error(e);
        }
    });

    mp.events.add('tuning:updateStats', (data) => {
        const stats = typeof data === 'string' ? JSON.parse(data) : data;
        if (stats.wheelWidth !== undefined) wheelWidthValue.value = stats.wheelWidth;
        if (stats.wheelRadius !== undefined) wheelRadiusValue.value = stats.wheelRadius;
    });

    mp.events.add('tuning:purchaseSuccess', (tuningJson) => {
        try {
            const nextTuning = typeof tuningJson === 'string' ? JSON.parse(tuningJson) : tuningJson;
            if (nextTuning && typeof nextTuning === 'object') {
                currentMods.value = nextTuning;

                if (nextTuning.camber) {
                    camberValues.value = [nextTuning.camber.front || 0, nextTuning.camber.rear || 0];
                }
                if (Array.isArray(nextTuning.trackWidth) && nextTuning.trackWidth.length === 4) {
                    trackWidthValues.value = [...nextTuning.trackWidth];
                }
                if (typeof nextTuning.wheelRadius === 'number') {
                    wheelRadiusValue.value = nextTuning.wheelRadius;
                }
                if (typeof nextTuning.wheelWidth === 'number') {
                    wheelWidthValue.value = nextTuning.wheelWidth;
                }
            }
        } catch {
            // Keep UI responsive even if payload parse fails.
        }

        // Requested behavior: clear cart after a successful payment.
        cart.value = [];
    });

    mp.events.add('tuning:hide', () => {
        showTuning.value = false;
        cart.value = [];
        activeCategory.value = null;
        activeSubCategory.value = null;
        toggleHud(true);
    });
}
</script>

<style scoped>
.group:hover .tuning-item-title {
    color: var(--accent);
}

.styled-slider {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    outline: none;
}

.styled-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 10px;
    height: 22px;
    border-radius: 3px;
    background: var(--accent);
    box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 45%, transparent);
    cursor: pointer;
}

.styled-slider::-moz-range-thumb {
    width: 10px;
    height: 22px;
    border-radius: 3px;
    border: none;
    background: var(--accent);
    cursor: pointer;
}

.stagger-item {
    opacity: 0;
    transform: translateY(6px);
    animation: staggerIn 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes staggerIn {
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.tuning-fade-enter-active,
.tuning-fade-leave-active {
    transition: opacity 0.2s ease;
}

.tuning-fade-enter-from,
.tuning-fade-leave-to {
    opacity: 0;
}
</style>