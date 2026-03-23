<template>
    <div v-if="eyeState.visible"
        class="fixed inset-0 flex !font-montserrat items-center justify-center z-[1000] pointer-events-none">
        <div v-for="marker in screenMarkers" :key="marker.targetId" v-show="!(eyeState.menuOpen && marker.hovered)"
            class="absolute"
            :style="{ left: `${marker.screenX * 100}%`, top: `${marker.screenY * 100}%`, transform: 'translate(-50%, -50%)' }">
            <i :class="[
                'fa-utility fa-semibold fa-circle fas text-sm transition-colors duration-100',
                marker.hovered ? 'text-gray-200/90' : 'text-white/50'
            ]"></i>
        </div>

        <i v-if="!eyeState.menuOpen" :class="[
            'fas fa-eye text-xl transition-colors duration-100',
            eyeState.hoveredTargetId !== null ? 'text-white/90' : 'text-white/25'
        ]"></i>

        <div v-else class="ml-32 flex flex-col items-start pointer-events-auto">
            <div v-for="item in eyeState.items" :key="item.id" @click="onSelectItem(item)" :class="[
                'flex-row items-center text-xs space-x-2 bg-gray-950/70 px-2 py-1 border-l-2 border-transparent',
                item.enabled ? 'cursor-pointer hover:bg-gray-900/70 hover:border-[#ff3251]' : 'cursor-not-allowed opacity-50'
            ]">
                <i :class="item.icon + ' text-[#ff3251]'" />
                <span class="text-white">{{ item.name }}</span>
            </div>
        </div>
    </div>
</template>
<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

const mp = window.mp;

const eyeState = ref({
    visible: false,
    menuOpen: false,
    targetId: null,
    hoveredTargetId: null,
    items: []
});

const screenMarkers = ref([]);

function updateEyeState(payload) {
    if (typeof payload !== 'string') return;

    try {
        const parsed = JSON.parse(payload);
        eyeState.value = {
            visible: !!parsed.visible,
            menuOpen: !!parsed.menuOpen,
            targetId: Number.isFinite(parsed.targetId) ? Number(parsed.targetId) : null,
            hoveredTargetId: Number.isFinite(parsed.hoveredTargetId) ? Number(parsed.hoveredTargetId) : null,
            items: Array.isArray(parsed.items) ? parsed.items : []
        };
    } catch {
        // Invalid payloads are ignored to keep UI stable.
    }
}

function onSelectItem(item) {
    if (!item || !item.enabled) return;
    if (!mp || !mp.trigger) return;
    if (eyeState.value.targetId === null) return;

    mp.trigger('Eye:UI:SelectItem', String(eyeState.value.targetId), String(item.id));
}

function updateScreenMarkers(payload) {
    if (typeof payload !== 'string') return;

    try {
        const parsed = JSON.parse(payload);
        screenMarkers.value = Array.isArray(parsed) ? parsed : [];
    } catch {
        screenMarkers.value = [];
    }
}

onMounted(() => {
    if (!mp || !mp.events) return;
    mp.events.add('Eye:State', updateEyeState);
    mp.events.add('Eye:ScreenMarkers', updateScreenMarkers);
});

onUnmounted(() => {
    if (!mp || !mp.events) return;
    mp.events.remove('Eye:State', updateEyeState);
    mp.events.remove('Eye:ScreenMarkers', updateScreenMarkers);
});
</script>