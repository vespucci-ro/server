<template>
    <div class="fixed inset-0 z-[100000] flex items-center justify-center pointer-events-none">
        <div class="w-[1920px] h-[1080px] shrink-0 relative flex flex-col origin-center pointer-events-auto bg-black/80"
            :style="{ transform: `scale(${deathScale})` }">
        <img :src="`/deathbg.png`" class="absolute z-[2] bottom-0 left-0 w-full object-cover" />
        <div class="absolute m-auto inset-0 flex items-center justify-center z-[3]">
            <div class="flex flex-col text-center">
                <span class="text-[#ff3251] font-soloist-gradient font-bold text-7xl uppercase">ESTI IN COMA</span>
                <span class="text-white font-soloist font-bold text-8xl">{{ formattedTime }}</span>
            </div>
        </div>
        <div
            class="w-full h-full absolute top-0 animate-pulse left-0 bg-gradient-to-t from-[#ff0000]/10 to-transparent z-[1]">
        </div>
        <!-- buttons bottom center screen -->
        <div class="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-row items-center gap-2 z-10">
            <button @click="callSmurd"
                class="bg-transparent group text-center font-montserrat flex flex-row items-center gap-2"
                :class="canCallSmurd ? 'cursor-pointer opacity-100' : 'cursor-not-allowed opacity-30'">
                <i class="fas fa-heart text-[#ff3251]"></i>
                <span class="text-white group-hover:text-red-500 font-montserrat font-extrabold">SUNA LA MEDICI</span>
            </button>
            <div class="w-0.5 h-5 bg-white/50"></div>
            <button @click="requestRespawn"
                class="bg-transparent group text-center font-montserrat flex flex-row items-center gap-2"
                :class="canRespawn ? 'cursor-pointer opacity-100' : 'cursor-not-allowed opacity-30'">
                <i class="fas fa-times text-[#ff3251]"></i>
                <span class="text-white group-hover:text-red-500 font-montserrat font-extrabold">RESPAWN</span>
            </button>
        </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);
const updateDimensions = () => {
    windowWidth.value = window.innerWidth;
    windowHeight.value = window.innerHeight;
};
const deathScale = computed(() => Math.min(windowWidth.value / 1920, windowHeight.value / 1080));

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    }
});

const mp = window.mp || { events: { add: () => { }, call: () => { } }, trigger: () => { } };

const remainingTime = ref(300);
const maxTime = ref(300);
const smurdTime = ref(150);

const formattedTime = computed(() => {
    const mins = Math.floor(remainingTime.value / 60);
    const secs = remainingTime.value % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
});

const canCallSmurd = computed(() => remainingTime.value <= (maxTime.value - smurdTime.value));
const canRespawn = computed(() => remainingTime.value <= 0);

let timerInterval = null;

const startTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (remainingTime.value > 0) remainingTime.value--;
        else clearInterval(timerInterval);
    }, 1000);
};

const requestRespawn = () => {
    if (canRespawn.value) mp.trigger('death:respawn');
};

const callSmurd = () => {
    if (canCallSmurd.value) mp.trigger('death:callSmurd');
};

const onShow = (data) => {
    let parsed = data;
    if (typeof parsed === 'string') {
        try { parsed = JSON.parse(parsed); } catch (e) { return; }
    }
    if (!parsed) return;

    maxTime.value = parsed.duration || 300;
    remainingTime.value = parsed.remaining || 300;
    smurdTime.value = parsed.smurdTime || 150;
    startTimer();
};

const onUpdate = (time) => {
    remainingTime.value = time;
};

onMounted(() => {
    window.addEventListener('resize', updateDimensions);
    if (mp.events) {
        mp.events.add('death:update', onUpdate);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateDimensions);
    if (timerInterval) clearInterval(timerInterval);
    if (mp.events) {
        try { mp.events.remove('death:update', onUpdate); } catch (e) { }
    }
});

watch(() => props.initialData, (value) => {
    if (value) onShow(value);
}, { immediate: true });
</script>