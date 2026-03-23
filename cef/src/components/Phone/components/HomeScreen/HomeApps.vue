<template>
    <div
        ref="homeAppsRef"
        class="w-full px-4 mt-10 select-none"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
        @mousedown="onMouseDown"
        @mouseup="onMouseUp"
        @dragover.prevent="onContainerDragOver"
        @drop.prevent="onContainerDrop"
    >
        <div class="relative overflow-hidden">
            <div
                class="flex transition-transform duration-300"
                :style="{ transform: `translateX(-${currentPage * 100}%)` }"
            >
                <div
                    v-for="(page, pageIndex) in pages"
                    :key="`page-${pageIndex}`"
                    class="w-full shrink-0"
                >
                    <div class="grid grid-cols-4 gap-4">
                        <div
                            v-for="(appKey, index) in page"
                            :key="appKey"
                            class="flex flex-col items-center justify-start gap-2 cursor-pointer transition-transform"
                            :class="isDragging && draggingApp === appKey ? 'opacity-40' : 'hover:scale-105'"
                            draggable="true"
                            @dragstart="onDragStart($event, appKey, pageIndex)"
                            @dragend="onDragEnd"
                            @dragover.prevent
                            @drop.prevent="onDropOnApp(appKey, pageIndex)"
                            @click="openApp(appKey)"
                        >
                            <div
                                class="relative w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl shadow-md overflow-hidden"
                                :style="{ backgroundColor: appMap[appKey]?.color }"
                            >
                                <i :class="appMap[appKey]?.icon" class="absolute text-5xl opacity-15"></i>
                                <div class="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent rounded-t-2xl"></div>
                                <i :class="appMap[appKey]?.icon" class="relative z-10"></i>
                            </div>

                            <span class="text-white text-[10px] font-montserrat font-normal drop-shadow-sm text-center">{{ appMap[appKey]?.name }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="pages.length > 1" class="flex items-center justify-center gap-1.5 mt-4">
            <span
                v-for="(page, index) in pages"
                :key="`dot-${index}`"
                class="w-2 h-2 rounded-full"
                :class="index === currentPage ? 'bg-white/80' : 'bg-white/30'"
            ></span>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { appConfig, phoneData, isAppInstalled } from '../../composables';

const storageKey = 'phone-home-layout-v1';

const appMap = computed(() => appConfig);

const topAppKeys = computed(() => {
    return Object.entries(appConfig)
    .filter(([key, app]) => app.location === 'top' && isAppInstalled(key))
        .sort((a, b) => a[1].pos - b[1].pos)
        .map(([key]) => key);
});

const pages = ref([]);
const currentPage = ref(0);
const draggingApp = ref(null);
const draggingFromPage = ref(null);
const isDragging = ref(false);
const homeAppsRef = ref(null);
const touchStartX = ref(0);
const touchStartY = ref(0);

const loadLayout = () => {
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length) {
                pages.value = parsed;
            }
        }
    } catch (e) {
        // ignore
    }

    if (!pages.value.length) {
        pages.value = [topAppKeys.value.slice()];
    }

    const flat = pages.value.flat();
    const missing = topAppKeys.value.filter((key) => !flat.includes(key));
    if (missing.length) {
        pages.value[0].push(...missing);
    }

    pages.value = pages.value
        .map((page) => page.filter((key) => topAppKeys.value.includes(key)))
        .filter((page) => page.length > 0);

    if (!pages.value.length) {
        pages.value = [topAppKeys.value.slice()];
    }
};

const saveLayout = () => {
    localStorage.setItem(storageKey, JSON.stringify(pages.value));
};

const ensurePageIndex = () => {
    if (currentPage.value >= pages.value.length) {
        currentPage.value = Math.max(0, pages.value.length - 1);
    }
};

const moveAppToPage = (appKey, fromPage, toPage, toIndex = null) => {
    if (fromPage === null || toPage === null) return;
    const fromList = pages.value[fromPage];
    const toList = pages.value[toPage];
    if (!fromList || !toList) return;

    const currentIndex = fromList.indexOf(appKey);
    if (currentIndex === -1) return;

    fromList.splice(currentIndex, 1);
    if (toIndex === null || toIndex < 0 || toIndex > toList.length) {
        toList.push(appKey);
    } else {
        toList.splice(toIndex, 0, appKey);
    }

    if (fromList.length === 0 && pages.value.length > 1) {
        pages.value.splice(fromPage, 1);
        if (currentPage.value >= pages.value.length) currentPage.value = pages.value.length - 1;
    }
};

const openApp = (appKey) => {
    if (isDragging.value) return;
    phoneData.value.currentApp = appKey;
};

const onDragStart = (event, appKey, pageIndex) => {
    isDragging.value = true;
    draggingApp.value = appKey;
    draggingFromPage.value = pageIndex;
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', appKey);
    }
};

const onDragEnd = () => {
    isDragging.value = false;
    draggingApp.value = null;
    draggingFromPage.value = null;
    saveLayout();
};

const onDropOnApp = (targetAppKey, targetPage) => {
    if (!draggingApp.value) return;
    const targetList = pages.value[targetPage];
    const targetIndex = targetList.indexOf(targetAppKey);
    moveAppToPage(draggingApp.value, draggingFromPage.value, targetPage, targetIndex);
    currentPage.value = targetPage;
    saveLayout();
};

const onContainerDrop = () => {
    if (!draggingApp.value) return;
    const targetPage = currentPage.value;
    moveAppToPage(draggingApp.value, draggingFromPage.value, targetPage, null);
    saveLayout();
};

const onContainerDragOver = (event) => {
    if (!isDragging.value) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const edgeSize = 24;

    if (pages.value.length > 1) {
        if (x < edgeSize && currentPage.value > 0) {
            currentPage.value -= 1;
        } else if (x > rect.width - edgeSize && currentPage.value < pages.value.length - 1) {
            currentPage.value += 1;
        }
    } else if (x > rect.width - edgeSize) {
        pages.value.push([]);
        moveAppToPage(draggingApp.value, draggingFromPage.value, 1, null);
        currentPage.value = 1;
        saveLayout();
    }
};

const onTouchStart = (event) => {
    if (pages.value.length <= 1 || isDragging.value) return;
    if (!event.touches || !event.touches[0]) return;
    touchStartX.value = event.touches[0].clientX;
    touchStartY.value = event.touches[0].clientY;
};

const onTouchEnd = (event) => {
    if (pages.value.length <= 1 || isDragging.value) return;
    if (!event.changedTouches || !event.changedTouches[0]) return;
    const endX = event.changedTouches[0].clientX;
    const endY = event.changedTouches[0].clientY;
    const deltaX = endX - touchStartX.value;
    const deltaY = endY - touchStartY.value;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    if (deltaX < 0 && currentPage.value < pages.value.length - 1) {
        currentPage.value += 1;
    } else if (deltaX > 0 && currentPage.value > 0) {
        currentPage.value -= 1;
    }
};

const onMouseDown = (event) => {
    if (pages.value.length <= 1 || isDragging.value) return;
    touchStartX.value = event.clientX;
    touchStartY.value = event.clientY;
};

const onMouseUp = (event) => {
    if (pages.value.length <= 1 || isDragging.value) return;
    const endX = event.clientX;
    const endY = event.clientY;
    const deltaX = endX - touchStartX.value;
    const deltaY = endY - touchStartY.value;
    if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    if (deltaX < 0 && currentPage.value < pages.value.length - 1) {
        currentPage.value += 1;
    } else if (deltaX > 0 && currentPage.value > 0) {
        currentPage.value -= 1;
    }
};

watch(
    () => pages.value,
    () => saveLayout(),
    { deep: true }
);

onMounted(() => {
    loadLayout();
    ensurePageIndex();
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('mouseup', onMouseUp);
});

onUnmounted(() => {
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('mouseup', onMouseUp);
});
</script>
