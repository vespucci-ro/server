<template>
    <div v-if="activeWidgets.length" class="w-full px-4 mt-6">
        <div
            class="grid grid-cols-4 gap-3 auto-rows-[68px]"
            @dragover.prevent
            @drop.prevent="onDropContainer"
        >
            <div
                v-for="widget in activeWidgets"
                :key="widget.id"
                class="rounded-2xl p-3 border border-white/10 bg-white/10 backdrop-blur-md shadow-lg relative"
                :style="{ gridColumn: `span ${widget.w}`, gridRow: `span ${widget.h}` }"
                draggable="true"
                @dragstart="onDragStart(widget.id)"
                @dragend="onDragEnd"
                @drop.prevent="onDropOnWidget(widget.id)"
            >
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px]" :style="{ backgroundColor: widget.color }">
                            <i :class="widget.icon"></i>
                        </div>
                        <div class="text-xs text-white/70">{{ widget.name }}</div>
                    </div>
                    <div class="text-[10px] text-white/40">Live</div>
                </div>

                <div v-if="widget.id === 'weather'" class="mt-3">
                    <div class="text-2xl font-semibold">12°C</div>
                    <div class="text-xs text-white/60">Parțial noros · București</div>
                </div>

                <div v-else-if="widget.id === 'calendar'" class="mt-3">
                    <div class="text-xs text-white/60">Azi</div>
                    <div class="text-sm font-semibold">Meeting cu echipa</div>
                    <div class="text-xs text-white/50">14:30 · 45 min</div>
                </div>

                <div v-else-if="widget.id === 'activity'" class="mt-3">
                    <div class="text-xs text-white/60">Mișcare</div>
                    <div class="flex items-center gap-2 mt-2">
                        <div class="h-2 flex-1 rounded-full bg-white/10">
                            <div class="h-2 rounded-full bg-green-400" style="width: 62%"></div>
                        </div>
                        <div class="text-xs">62%</div>
                    </div>
                    <div class="text-[10px] text-white/50 mt-1">3.8 km · 420 kcal</div>
                </div>

                <div v-else-if="widget.id === 'notes'" class="mt-3">
                    <div class="text-xs text-white/60">Notițe rapide</div>
                    <div class="text-sm font-semibold">Nu uita licitația</div>
                    <div class="text-[10px] text-white/50">Detalii despre bid...</div>
                </div>

                <div class="absolute bottom-2 right-2 flex items-center gap-1">
                    <button class="w-6 h-6 rounded-lg bg-black/40 text-[10px]" @click.stop="resizeWidget(widget.id, -1, 0)">W-</button>
                    <button class="w-6 h-6 rounded-lg bg-black/40 text-[10px]" @click.stop="resizeWidget(widget.id, 1, 0)">W+</button>
                    <button class="w-6 h-6 rounded-lg bg-black/40 text-[10px]" @click.stop="resizeWidget(widget.id, 0, -1)">H-</button>
                    <button class="w-6 h-6 rounded-lg bg-black/40 text-[10px]" @click.stop="resizeWidget(widget.id, 0, 1)">H+</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const settingsKey = 'phone-settings-extra-v2';
const layoutKey = 'phone-widgets-layout-v1';

const widgetDefinitions = [
    { id: 'weather', name: 'Vremea', icon: 'fa-solid fa-cloud-sun', color: '#4A90E2', defaultW: 4, defaultH: 2 },
    { id: 'calendar', name: 'Calendar', icon: 'fa-solid fa-calendar', color: '#ff3251', defaultW: 2, defaultH: 2 },
    { id: 'activity', name: 'Activitate', icon: 'fa-solid fa-chart-pie', color: '#34C759', defaultW: 2, defaultH: 2 },
    { id: 'notes', name: 'Notițe', icon: 'fa-solid fa-note-sticky', color: '#FFD60A', defaultW: 4, defaultH: 2 },
];

const widgetsEnabled = ref({});
const widgetsLayout = ref([]);
const draggingId = ref(null);

const loadWidgetsEnabled = () => {
    try {
        const saved = localStorage.getItem(settingsKey);
        if (saved) {
            const parsed = JSON.parse(saved);
            widgetsEnabled.value = parsed.widgets || {};
        }
    } catch (e) {
        // ignore
    }
};

const loadLayout = () => {
    try {
        const saved = localStorage.getItem(layoutKey);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) widgetsLayout.value = parsed;
        }
    } catch (e) {
        // ignore
    }
};

const saveLayout = () => {
    localStorage.setItem(layoutKey, JSON.stringify(widgetsLayout.value));
};

const syncLayout = () => {
    const enabledIds = widgetDefinitions
        .filter((w) => widgetsEnabled.value[w.id])
        .map((w) => w.id);

    widgetsLayout.value = widgetsLayout.value.filter((w) => enabledIds.includes(w.id));

    enabledIds.forEach((id) => {
        if (!widgetsLayout.value.find((w) => w.id === id)) {
            const def = widgetDefinitions.find((w) => w.id === id);
            if (def) widgetsLayout.value.push({ id, w: def.defaultW, h: def.defaultH });
        }
    });

    saveLayout();
};

const activeWidgets = computed(() => {
    return widgetsLayout.value
        .map((layout) => {
            const def = widgetDefinitions.find((w) => w.id === layout.id);
            if (!def) return null;
            return { ...def, w: layout.w, h: layout.h };
        })
        .filter(Boolean);
});

const onWidgetsUpdate = (event) => {
    widgetsEnabled.value = event.detail || {};
    syncLayout();
};

const onDragStart = (id) => {
    draggingId.value = id;
};

const onDragEnd = () => {
    draggingId.value = null;
    saveLayout();
};

const onDropOnWidget = (targetId) => {
    if (!draggingId.value || draggingId.value === targetId) return;
    const list = widgetsLayout.value;
    const fromIndex = list.findIndex((w) => w.id === draggingId.value);
    const toIndex = list.findIndex((w) => w.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const [item] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, item);
    saveLayout();
};

const onDropContainer = () => {
    if (!draggingId.value) return;
    const list = widgetsLayout.value;
    const fromIndex = list.findIndex((w) => w.id === draggingId.value);
    if (fromIndex === -1) return;
    const [item] = list.splice(fromIndex, 1);
    list.push(item);
    saveLayout();
};

const resizeWidget = (id, deltaW, deltaH) => {
    const layout = widgetsLayout.value.find((w) => w.id === id);
    if (!layout) return;
    const nextW = Math.min(4, Math.max(1, layout.w + deltaW));
    const nextH = Math.min(3, Math.max(1, layout.h + deltaH));
    layout.w = nextW;
    layout.h = nextH;
    saveLayout();
};

onMounted(() => {
    loadWidgetsEnabled();
    loadLayout();
    syncLayout();
    window.addEventListener('phone:widgets:update', onWidgetsUpdate);
});

onUnmounted(() => {
    window.removeEventListener('phone:widgets:update', onWidgetsUpdate);
});
</script>
