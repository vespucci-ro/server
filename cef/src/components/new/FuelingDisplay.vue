<template>
    <div v-show="visible" class="fixed transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2"
        :style="{ left: posX + '%', top: posY + '%' }">
        <div
            class="w-[3vh] relative flex items-end justify-center h-[20vh] overflow-hidden rounded-full bg-black/50 border border-white/10">
            <div class="absolute w-full bottom-0 bg-[#ff3251] z-[10] transition-all duration-300"
                :style="{ height: fillPercent + '%' }"></div>
            <i class="fas fa-gas-pump text-white/80 text-[1.5vh] absolute top-1/2 transform -translate-y-1/2 z-[20]" />
        </div>
        <div class="text-white text-center drop-shadow-md flex flex-col items-center font-bold font-montserrat">
            <span class="text-[1.8vh] font-black">${{ cost }}</span>
            <span class="text-[1.2vh] text-white/70 font-semibold">{{ currentFuel }}L / {{ maxFuel }}L</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const posX = ref(50);
const posY = ref(50);
const fillPercent = ref(0);
const cost = ref('0.00');
const currentFuel = ref('0.0');
const maxFuel = ref('100.0');

const handleFuelShow = (show: boolean, data?: any) => {
    if (show && data) {
        data = JSON.parse(data)
        visible.value = true;
        posX.value = data.x;
        posY.value = data.y;
        fillPercent.value = data.percent;
        if (data.cost) cost.value = data.cost;
        if (data.currentFuel) currentFuel.value = data.currentFuel;
        if (data.maxFuel) maxFuel.value = data.maxFuel;
    } else {
        visible.value = false;
    }
};

onMounted(() => {
    if (typeof window.mp !== 'undefined') {
        window.mp.events.add('fuel:ui:show', handleFuelShow);
    }
});

onUnmounted(() => {
    if (typeof window.mp !== 'undefined') {
        window.mp.events.remove('fuel:ui:show', handleFuelShow);
    }
});
</script>