<template>
    <div v-show="menuVisible"
        class="fixed inset-0 z-[9999] flex items-center justify-center min-h-screen bg-zinc-950/0">
        <div class="relative w-[400px] h-[400px] select-none">
            <svg viewBox="0 0 400 400" class="absolute left-0 top-0 w-full h-full">
                <g v-for="(segment, idx) in segments" :key="idx">
                    <!-- Visible moving slice (no pointer events) -->
                    <path :d="segment.path"
                        :class="['fill-current', activeIndex === idx ? hoverColorClass : baseColorClass, { 'brightness-125': activeIndex === idx }]"
                        :style="segmentPathStyle(idx)" style="pointer-events:none;" />
                    <!-- Outer arc border for active segment -->
                    <path v-if="activeIndex === idx" :d="segment.outerArc" fill="none" stroke="currentColor"
                        :class="borderColorClass" :stroke-width="BORDER_STROKE" stroke-linecap="butt"
                        :style="borderPathStyle(idx)" />
                    <!-- Stationary invisible hit area (captures hover/click) -->
                    <path :d="segment.hitPath" @mouseenter="handleEnter(idx)" @mouseleave="handleLeave(idx)"
                        @click="handleClick(idx)" style="fill: rgba(0,0,0,0.001); cursor: pointer;" />
                </g>
                <!-- Center circle (visual) -->
                <circle cx="200" cy="200" :r="CENTER_RADIUS" class="fill-current"
                    :class="activeIndex === 'center' ? hoverColorClass : baseColorClass" style="pointer-events:none;" />
                <!-- Center hit area -->
                <circle cx="200" cy="200" :r="CENTER_HIT_RADIUS" style="fill: rgba(0,0,0,0.001); cursor: pointer;"
                    @mouseenter="activeIndex = 'center'" @mouseleave="activeIndex = null" @click="handleCenterClick" />
            </svg>

            <!-- Center icon and label -->
            <div
                class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-white pointer-events-none">
                <div class="w-[120px] h-[120px] rounded-full flex flex-col items-center justify-center shadow-lg"
                    :class="[centerRingClass, canGoBack ? centerHoverBgClass : centerBaseBgClass]"
                    :style="centerIconStyle()">
                    <i :class="'fas ' + centerIcon" class="text-2xl mb-1 drop-shadow-lg"></i>
                    <span class="text-xs font-semibold drop-shadow-md">{{ centerLabel }}</span>
                </div>
            </div>

            <!-- Segment icons/labels -->
            <div v-for="(segment, idx) in segments" :key="'icon-' + idx"
                class="absolute left-1/2 top-1/2 flex flex-col items-center justify-center text-white pointer-events-none"
                :style="segmentIconStyle(idx, segment.iconStyle)">
                <i :class="'fas ' + iconClass(currentItems[idx]?.icon)" class="text-xl mb-1 drop-shadow-lg"></i>
                <span class="text-[0.9vh] font-semibold w-[4.167vw] text-center drop-shadow-md">{{
                    currentItems[idx]?.title || ''
                    }}</span>
            </div>
        </div>
    </div>

    <div v-if="offerCashVisible" class="fixed inset-0 z-[10000] flex items-center justify-center">
        <div class="w-[460px] max-w-[92vw] rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl">
            <div class="px-6 pt-5 pb-3 border-b border-zinc-800">
                <p class="text-xs uppercase tracking-[0.25em] text-zinc-400">Interactiune Jucator</p>
                <h3 class="text-white text-2xl font-semibold mt-1">Ofera bani</h3>
                <p class="text-zinc-300 text-sm mt-1">Destinatar: <span class="text-white font-semibold">{{ offerCashTargetName }}</span></p>
            </div>

            <div class="px-6 py-5">
                <label class="block text-zinc-300 text-sm mb-2">Introdu suma</label>
                <input
                    ref="offerCashInput"
                    v-model="offerCashAmount"
                    type="number"
                    min="1"
                    step="1"
                    class="w-full h-12 px-4 rounded-xl bg-zinc-950 border border-zinc-700 text-white outline-none focus:border-[#ff3251]"
                    placeholder="Ex: 500"
                    @keydown.enter.prevent="submitOfferCash"
                />
                <p class="text-zinc-300 text-xs mt-2">Cash disponibil: <span class="text-green-400 font-semibold">${{ formatOfferCash(offerCashAvailable) }}</span></p>
                <p class="text-zinc-500 text-xs mt-2">Sunt acceptate doar valori intregi pozitive.</p>
            </div>

            <div class="px-6 pb-6 flex items-center justify-end gap-3">
                <button
                    class="h-11 px-5 rounded-xl border border-zinc-700 text-zinc-200 hover:bg-zinc-800 transition"
                    @click="cancelOfferCash"
                >
                    Anuleaza
                </button>
                <button
                    class="h-11 px-5 rounded-xl bg-[#ff3251] text-white font-semibold hover:bg-[#ff4c67] transition"
                    @click="submitOfferCash"
                >
                    Ofera bani
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue';

const props = defineProps({
    hoverColorClass: { type: String, default: 'text-[#ff3251]/60' },
    baseColorClass: { type: String, default: 'text-zinc-950/80' },
    centerHoverBgClass: { type: String, default: 'bg-[#ff3251]/50' },
    centerBaseBgClass: { type: String, default: 'bg-zinc-800/80' },
    centerRingClass: { type: String, default: 'ring-[3px] ring-[#ff3251]/30' },
    borderColorClass: { type: String, default: 'text-[#ff3251]' },
    distanceFromCenter: { type: Number, default: 70 }
});
const hoverColorClass = props.hoverColorClass;
const borderColorClass = props.borderColorClass;
const baseColorClass = props.baseColorClass;
const centerHoverBgClass = props.centerHoverBgClass;
const centerBaseBgClass = props.centerBaseBgClass;
const centerRingClass = props.centerRingClass;
const distanceFromCenter = props.distanceFromCenter;

const mp = window.mp || { events: { add: () => { }, call: () => { } }, gui: { cursor: { visible: false } } };

const menuVisible = ref(false);
const menus = ref({});
const currentMenu = ref({ id: '', title: '', subtitle: '', items: [] });
const canGoBack = ref(false);
const activeIndex = ref(null);
let lastHoveredIndex = null;
const sliceVisible = ref([]);
const centerVisible = ref(false);
const offerCashVisible = ref(false);
const offerCashTargetId = ref(-1);
const offerCashTargetName = ref('Necunoscut');
const offerCashAmount = ref('');
const offerCashAvailable = ref(0);
const offerCashInput = ref(null);

const currentItems = computed(() => {
    const items = (currentMenu.value?.items || []).filter((i) => i.type === 'button');
    return items;
});

const centerIcon = computed(() => (canGoBack.value ? 'fas fa-arrow-left' : 'fas fa-times'));
const centerLabel = computed(() => (canGoBack.value ? 'Back' : 'Close'));

const HOVER_TRANSLATE = 10;
const CENTER_RADIUS = 65;
const CENTER_HIT_RADIUS = CENTER_RADIUS + 10;
const CENTER_X = 200;
const CENTER_Y = 200;
const OUTER_RADIUS = 180;
const SEGMENT_GAP = 0.02;
const BORDER_STROKE = 3;

function snapshotMenu(menuId) {
    const menu = menus.value[menuId];
    if (!menu) return false;
    currentMenu.value = {
        id: menu.id,
        title: menu.title,
        subtitle: menu.subtitle,
        items: [...menu.items]
    };
    return true;
}

function refreshMenuItems(menuId) {
    const menu = menus.value[menuId];
    if (!menu) return false;
    currentMenu.value = {
        ...currentMenu.value,
        items: [...menu.items]
    };
    return true;
}

function animateSlices(startIndex = 0) {
    const total = sliceVisible.value.length;
    // If only one button, show immediately without animation
    if (total === 1) {
        sliceVisible.value[0] = true;
        return;
    }
    for (let i = startIndex; i < total; i++) {
        const idx = i;
        setTimeout(() => {
            sliceVisible.value[idx] = true;
        }, 50 + (i - startIndex) * 60);
    }
}

function resetSlicesForCurrentMenu() {
    const total = currentItems.value.length;
    if (total <= 0) {
        sliceVisible.value = [];
        return;
    }
    sliceVisible.value = Array(total).fill(false);
    animateSlices(0);
}

function extendSlices(previousLength) {
    const total = currentItems.value.length;
    if (total <= previousLength) {
        sliceVisible.value = sliceVisible.value.slice(0, total);
        return;
    }
    const additions = total - previousLength;
    sliceVisible.value = [...sliceVisible.value, ...Array(additions).fill(false)];
    animateSlices(previousLength);
}

function handleEnter(idx) {
    if (activeIndex.value !== idx) {
        activeIndex.value = idx;
        lastHoveredIndex = idx;
    }
}

function handleLeave(idx) {
    setTimeout(() => {
        if (activeIndex.value === idx) {
            activeIndex.value = null;
        }
    }, 10);
}

const segments = computed(() => {
    const segs = [];
    const total = currentItems.value.length;
    if (total === 0) return segs;
    const centerX = CENTER_X;
    const centerY = CENTER_Y;
    const outerRadius = OUTER_RADIUS;
    const minThickness = 20;
    const innerRadius = Math.max(0, Math.min(outerRadius - minThickness, distanceFromCenter));
    const iconRadius = (innerRadius + outerRadius) / 2;
    const gap = SEGMENT_GAP;
    const anglePer = (2 * Math.PI) / total;
    for (let i = 0; i < total; i++) {
        const start = i * anglePer - Math.PI / 2 + gap / 2;
        const end = (i + 1) * anglePer - Math.PI / 2 - gap / 2;
        const x1 = centerX + innerRadius * Math.cos(start);
        const y1 = centerY + innerRadius * Math.sin(start);
        const x2 = centerX + outerRadius * Math.cos(start);
        const y2 = centerY + outerRadius * Math.sin(start);
        const x3 = centerX + outerRadius * Math.cos(end);
        const y3 = centerY + outerRadius * Math.sin(end);
        const x4 = centerX + innerRadius * Math.cos(end);
        const y4 = centerY + innerRadius * Math.sin(end);
        const largeArc = end - start > Math.PI ? 1 : 0;
        const path = `M ${x1} ${y1} L ${x2} ${y2} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x3} ${y3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1} ${y1} Z`;
        const trim = Math.max(0, SEGMENT_GAP * 0.25);
        const startTrim = start + trim;
        const endTrim = end - trim;
        const bx1 = centerX + outerRadius * Math.cos(startTrim);
        const by1 = centerY + outerRadius * Math.sin(startTrim);
        const bx2 = centerX + outerRadius * Math.cos(endTrim);
        const by2 = centerY + outerRadius * Math.sin(endTrim);
        const outerArc = `M ${bx1} ${by1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${bx2} ${by2}`;
        const hitOuter = outerRadius + HOVER_TRANSLATE + 4;
        const hx2 = centerX + hitOuter * Math.cos(start);
        const hy2 = centerY + hitOuter * Math.sin(start);
        const hx3 = centerX + hitOuter * Math.cos(end);
        const hy3 = centerY + hitOuter * Math.sin(end);
        const hitPath = `M ${x1} ${y1} L ${hx2} ${hy2} A ${hitOuter} ${hitOuter} 0 ${largeArc} 1 ${hx3} ${hy3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1} ${y1} Z`;
        const midAngle = (start + end) / 2;
        const iconX = Math.cos(midAngle) * iconRadius;
        const iconY = Math.sin(midAngle) * iconRadius;
        const iconStyle = {
            transform: `translate(calc(-50% + ${iconX}px), calc(-50% + ${iconY}px))`
        };
        segs.push({ path, hitPath, midAngle, iconStyle, outerArc });
    }
    return segs;
});

function segmentPathStyle(idx) {
    const base = 'cursor:pointer;transition:filter 0.2s, transform 0.2s, opacity 0.4s ease;';
    const opacityCss = `opacity: ${sliceVisible.value[idx] ? 1 : 0};`;
    if (activeIndex.value === idx) {
        const distance = HOVER_TRANSLATE;
        const angle = segments.value[idx].midAngle;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        return `${base}${opacityCss} transform: translate(${tx}px, ${ty}px);`;
    }
    return `${base}${opacityCss}`;
}

function borderPathStyle(idx) {
    const base = 'pointer-events:none;  transition: transform 0.2s;';
    if (activeIndex.value === idx) {
        const distance = HOVER_TRANSLATE;
        const angle = segments.value[idx].midAngle;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        return `${base} transform: translate(${tx}px, ${ty}px);`;
    }
    return base;
}

function segmentIconStyle(idx, baseStyle) {
    let baseTransform = baseStyle.transform || '';
    let transition = 'transition: transform 0.2s, opacity 0.4s ease;';
    const opacityCss = `opacity: ${sliceVisible.value[idx] ? 1 : 0};`;
    if (activeIndex.value === idx) {
        const distance = HOVER_TRANSLATE;
        const angle = segments.value[idx].midAngle;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        baseTransform += ` translate(${tx}px, ${ty}px)`;
    }
    return `${transition}${opacityCss} transform: ${baseTransform}; pointer-events: none;`;
}

function centerIconStyle() {
    return `transition: opacity 0.4s ease; opacity: ${centerVisible.value ? 1 : 0};`;
}

function iconClass(icon) {
    const val = icon || 'fa-circle';
    return /\bfa(s|r|l|b|d)?\b/.test(val) ? val : `fas ${val}`;
}

function handleClick(idx) {
    const item = currentItems.value[idx];
    if (!item) return;
    mp.events.call('radialItemSelected', currentMenu.value.id, item.id);
}

function handleCenterClick() {
    if (canGoBack.value) mp.events.call('radialBackRequested');
    else mp.events.call('radialCloseRequested');
}

function formatOfferCash(value) {
    return Number(value || 0).toLocaleString('en-US');
}

function openOfferCashPrompt(targetId, targetName, currentCash) {
    offerCashTargetId.value = Number(targetId);
    offerCashTargetName.value = targetName || `ID: ${targetId}`;
    offerCashAvailable.value = Number(currentCash || 0);
    offerCashAmount.value = '';
    offerCashVisible.value = true;
    nextTick(() => {
        if (offerCashInput.value && typeof offerCashInput.value.focus === 'function') {
            offerCashInput.value.focus();
        }
    });
}

function closeOfferCashPrompt() {
    offerCashVisible.value = false;
    offerCashTargetId.value = -1;
    offerCashTargetName.value = 'Necunoscut';
    offerCashAmount.value = '';
    offerCashAvailable.value = 0;
}

function submitOfferCash() {
    const amount = Math.floor(Number(offerCashAmount.value));
    if (!Number.isFinite(amount) || amount <= 0 || offerCashTargetId.value < 0) {
        return;
    }

    if (window.mp) {
        window.mp.trigger('radial:offerCashSubmit', offerCashTargetId.value, amount);
    }
    closeOfferCashPrompt();
}

function cancelOfferCash() {
    if (window.mp) {
        window.mp.trigger('radial:offerCashCancel');
    }
    closeOfferCashPrompt();
}

onMounted(() => {
    if (window.mp) {
        window.mp.events.add('radial:message', (data) => {
            const message = typeof data === 'string' ? JSON.parse(data) : data;
            switch (message.type) {
                case 'createMenu':
                    menus.value[message.menuId] = { id: message.menuId, title: message.title || 'Menu', subtitle: message.subtitle || '', items: [] };
                    break;
                case 'addMenuItem':
                    if (!menus.value[message.menuId]) return;
                    menus.value[message.menuId].items.push({
                        id: message.itemId,
                        title: message.title || 'Item',
                        description: message.description || '',
                        type: message.itemType || 'button',
                        icon: message.icon || 'fa-circle'
                    });
                    if (currentMenu.value.id === message.menuId) {
                        const previousLength = currentItems.value.length;
                        refreshMenuItems(message.menuId);
                        nextTick(() => extendSlices(previousLength));
                    }
                    break;
                case 'openMenu':
                case 'navigateToMenu':
                    if (snapshotMenu(message.menuId)) {
                        menuVisible.value = true;
                        canGoBack.value = !!message.canGoBack;
                        activeIndex.value = null;
                        centerVisible.value = false;
                        resetSlicesForCurrentMenu();
                        setTimeout(() => {
                            centerVisible.value = true;
                        }, 150);
                    }
                    else {
                        // Retry loop or log error?
                        // If menu definition hasn't arrived yet...
                        console.warn('[RadialMenu] Menu definition missing for open:', message.menuId);
                    }
                    break;
                case 'updateCenter':
                    canGoBack.value = !!message.canGoBack;
                    break;
                case 'closeMenu':
                    menuVisible.value = false;
                    canGoBack.value = false;
                    centerVisible.value = false;
                    currentMenu.value = { id: '', title: '', subtitle: '', items: [] };
                    sliceVisible.value = [];
                    break;
                case 'clearMenu':
                    if (menus.value[message.menuId]) {
                        menus.value[message.menuId].items = [];
                        if (currentMenu.value.id === message.menuId) {
                            currentMenu.value = { ...currentMenu.value, items: [] };
                            sliceVisible.value = [];
                        }
                    }
                    break;
                case 'removeMenu':
                    if (menus.value[message.menuId]) {
                        delete menus.value[message.menuId];
                        if (currentMenu.value.id === message.menuId) {
                            menuVisible.value = false;
                            canGoBack.value = false;
                            centerVisible.value = false;
                            currentMenu.value = { id: '', title: '', subtitle: '', items: [] };
                            sliceVisible.value = [];
                        }
                    }
                    break;
                case 'openOfferCashPrompt':
                    openOfferCashPrompt(message.targetId, message.targetName, message.currentCash);
                    break;
                case 'closeOfferCashPrompt':
                    closeOfferCashPrompt();
                    break;
            }
        });
    } else {
        console.warn('[RadialMenu] window.mp not found in onMounted');
    }
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && offerCashVisible.value) {
        cancelOfferCash();
        return;
    }

    if (e.key === 'Escape' && menuVisible.value) {
        menuVisible.value = false;
        canGoBack.value = false;
        centerVisible.value = false;
        currentMenu.value = { id: '', title: '', subtitle: '', items: [] };
        sliceVisible.value = [];
        if (window.mp) {
            window.mp.trigger('radial:closeMenu');
        } else {
            console.warn('[RadialMenu] window.mp not found');
        }
    }
})
</script>
