<template>
    <div v-show="menuVisible" class="fixed inset-0 z-50 flex items-center justify-center select-none"
        @mousemove="handleMouseMove" @click.stop="handleGlobalClick" @contextmenu.prevent="handleBack">

        <!-- Background Blur/Dim -->
        <div class="absolute inset-0 bg-black/40 "></div>

        <!-- Central Container -->
        <div class="relative w-[800px] h-[800px] flex items-center justify-center pointer-events-none">

            <!-- Background Rings -->
            <div class="absolute w-[450px] h-[450px] rounded-full border border-white/10"></div>
            <div class="absolute w-[650px] h-[650px] rounded-full border border-white/10"></div>

            <!-- Center Indicator (Dashed Circle) -->
            <div class="absolute flex items-center justify-center w-24 h-24 rounded-full ">
                <div class="w-2 h-2 bg-white rounded-full"></div>
            </div>

            <!-- Menu Items -->
            <div v-for="(item, idx) in currentItems" :key="item.id"
                class="absolute flex items-center transition-all duration-200" :style="getItemStyle(idx)">

                <!-- Left Side Layout (Text on Right of Item Box? No, typically Text is aligned towards outside or inside?) 
                     Lets look at image: 
                     Left items: [Dots] [Title] [Icon] [Badge] ... NO, Image: [Title] [Icon] [Badge]
                     Actually, standard is: Content grows outwards.
                     Let's use a specific layout based on side.
                -->

                <div class="pointer-events-auto cursor-pointer animate-appear flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-200 border-l-[4px]"
                    :class="[
                        activeIndex === idx ? 'bg-[#FF72EC] text-black scale-105 border-white' : 'bg-zinc-900/90 text-white border-transparent hover:bg-zinc-800'
                    ]" :style="{
                        transform: `scale(${activeIndex === idx ? 1.1 : 1})`,
                        boxShadow: activeIndex === idx ? '0 0 20px rgba(252, 185, 0, 0.4)' : '0 0 10px rgba(0,0,0,0.5)',
                        animationDelay: `${idx * 0.03}s`
                    }" @mouseenter="activeIndex = idx" @mouseleave="activeIndex = null"
                    @click.stop="handleClick(item)">

                    <!-- Layout: [Icon] [Title] [Badge] -->
                    <!-- We swap order based on side -->

                    <!-- Icon -->
                    <i
                        :class="['fas', item.icon, 'text-sm', activeIndex === idx ? 'text-black' : 'text-[#FF72EC]']"></i>

                    <!-- Text -->
                    <div class="flex flex-col">
                        <span class="text-xs font-bold uppercase tracking-wider font-agencyfb leading-none">{{
                            item.title }}</span>
                        <span v-if="item.subtitle" class="text-[10px] opacity-70 leading-none">{{ item.subtitle
                            }}</span>
                    </div>

                    <!-- Badge/Desc (Using description as badge count/text for now based on image) -->
                    <div v-if="item.description"
                        class="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold"
                        :class="activeIndex === idx ? 'bg-black text-[#FF72EC]' : 'bg-white/20 text-white'">
                        {{ item.description }}
                    </div>

                </div>
            </div>
        </div>

        <!-- Helper Text -->
        <div class="absolute bottom-10 flex flex-col items-center text-white/80 font-gilroy-regular">
            <div class="flex items-center gap-2">
                <span class="px-2 py-1 bg-white/20 rounded text-sm">Right Click</span>
                <span>Go Back / Close</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';

const mp = window.mp || { events: { add: () => { }, call: () => { } } };

// State
const menuVisible = ref(false);
const menus = ref({});
const currentMenu = ref({ id: '', title: '', subtitle: '', items: [] });
const activeIndex = ref(null);
const canGoBack = ref(false);

const mousePos = ref({ x: 0, y: 0 });
const windowSize = ref({ w: 1920, h: 1080 });

const MAX_RADIUS = 320;
const animRadius = ref(MAX_RADIUS);
const animRotation = ref(0);

const currentItems = computed(() => activeItems.value);
const activeItems = computed(() => {
    return (currentMenu.value?.items || []).filter(i => i.type === 'button');
});

// Calculate Item Position
function getItemStyle(idx) {
    const total = activeItems.value.length;
    if (total === 0) return {};

    const step = 360 / total;
    // Add dynamic rotation to the angle
    const angleDeg = (idx * step) - 90 + animRotation.value;
    const angleRad = angleDeg * (Math.PI / 180);

    // Use dynamic radius
    const x = Math.cos(angleRad) * animRadius.value;
    const y = Math.sin(angleRad) * animRadius.value;

    return {
        transform: `translate(${x}px, ${y}px)`
    };
}

function animateOpen() {
    // Reset to starting position
    animRadius.value = 100;
    animRotation.value = -60;

    // Trigger animation frame
    requestAnimationFrame(() => {
        // We need a slight delay or force reflow for transition to catch the jump state?
        // Vue's reactivity often batches this. setTimeout 0 can help.
        setTimeout(() => {
            animRadius.value = MAX_RADIUS;
            animRotation.value = 0;
        }, 50);
    });
}

// Global Mouse Move for Radial Selection
function handleMouseMove(e) {
    // ... existing logic ...
    mousePos.value = { x: e.clientX, y: e.clientY };
    windowSize.value = { w: window.innerWidth, h: window.innerHeight };

    if (!menuVisible.value) return;

    // Center Points
    const cx = windowSize.value.w / 2;
    const cy = windowSize.value.h / 2;

    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 50) {
        activeIndex.value = null;
        return;
    }

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    // Adjust for current rotation animation so selection works DURING animation if needed, 
    // or just assume selection logic is based on FINAL position.
    // Ideally selection tracks visual position. 
    // Since we rotate the items visually by modifying angleDeg in getItemStyle,
    // the mouse angle logic needs to account for animRotation if we want it perfect during spin.
    // But usually people select after spin. Let's keep it simple for now or correct it:

    // Correct logic: we compare mouse angle to item angle.
    // Item angle is (idx * step) - 90 + animRotation.value
    // So we need to subtract animRotation.value from Mouse Angle to normalize?
    let correctedMouseAngle = angle - animRotation.value;
    if (correctedMouseAngle < 0) correctedMouseAngle += 360;
    if (correctedMouseAngle > 360) correctedMouseAngle -= 360; // Wrap handle

    let closestIdx = -1;
    let minDiff = 360;

    const total = activeItems.value.length;
    const step = 360 / total;

    for (let i = 0; i < total; i++) {
        let targetAngle = (i * step) - 90;
        if (targetAngle < 0) targetAngle += 360;

        // Use correctedMouseAngle
        let diff = Math.abs(correctedMouseAngle - targetAngle);
        if (diff > 180) diff = 360 - diff;

        if (diff < minDiff) {
            minDiff = diff;
            closestIdx = i;
        }
    }

    if (minDiff < (step / 2)) {
        activeIndex.value = closestIdx;
    }
}

// Logic
function handleClick(item) {
    if (!item) return;
    mp.events.call('radialItemSelected', currentMenu.value.id, item.id);
}

function handleBack() {
    if (canGoBack.value) mp.events.call('radialBackRequested');
    else mp.events.call('radialCloseRequested');
}

function handleGlobalClick() {
    // Optional: Clicking 'nowhere' could close or back
}

//esc to clsoe
function handleEsc() {
    menuVisible.value = false;
}

;

// Event Handlers
mp.events.add('radial:message', (data) => {
    const message = typeof data === 'string' ? JSON.parse(data) : data;
    switch (message.type) {
        case 'createMenu':
            menus.value[message.menuId] = {
                id: message.menuId,
                title: message.title || 'Menu',
                subtitle: message.subtitle || '',
                items: []
            };
            break;
        case 'addMenuItem':
            if (!menus.value[message.menuId]) return;
            menus.value[message.menuId].items.push({
                id: message.itemId,
                title: message.title || 'Item',
                description: message.description || '', // Used as Badge
                icon: message.icon || 'fa-circle',
                type: message.itemType || 'button'
            });
            if (currentMenu.value.id === message.menuId) {
                refreshCurrent();
            }
            break;
        case 'openMenu':
        case 'navigateToMenu':
            if (menus.value[message.menuId]) {
                currentMenu.value = { ...menus.value[message.menuId] };
                menuVisible.value = true;
                canGoBack.value = !!message.canGoBack;
                activeIndex.value = null;
                animateOpen(); // Trigger animation
            }
            break;
        case 'closeMenu':
            menuVisible.value = false;
            currentMenu.value = { id: '', title: '', subtitle: '', items: [] };
            break;
        case 'clearMenu':
            if (menus.value[message.menuId]) {
                menus.value[message.menuId].items = [];
                if (currentMenu.value.id === message.menuId) refreshCurrent();
            }
            break;
    }
});

function refreshCurrent() {
    if (menus.value[currentMenu.value.id]) {
        currentMenu.value = { ...menus.value[currentMenu.value.id] };
    }
}
</script>

<style scoped>
@keyframes spinAppear {
    0% {
        opacity: 0;
        transform: scale(0.5);
    }

    100% {
        opacity: 1;
        transform: scale(1);
    }
}

.animate-appear {
    animation: spinAppear 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) backwards;
}
</style>
