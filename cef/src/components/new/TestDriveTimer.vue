<template>
    <div class="fixed bottom-0 left-0 right-0 h-[6vh] bg-red-600/80 flex items-center justify-center pointer-events-none z-[1000] font-['Agency_FB'] text-[3vh] font-bold text-white uppercase tracking-widest shadow-[0_0_20px_rgba(255,0,0,0.5)]">
        TEST DRIVE ENDS IN: {{ formattedTime }}
    </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';

const props = defineProps({
    initialDuration: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const timeLeft = ref(0);

const formattedTime = computed(() => {
    const mins = Math.floor(timeLeft.value / 60);
    const secs = timeLeft.value % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
});

let timerInterval = null;

const startTimer = (durationSec) => {
    timeLeft.value = Number(durationSec || 0);
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (timeLeft.value > 0) {
            timeLeft.value--;
            return;
        }

        clearInterval(timerInterval);
        emit('request-close');
    }, 1000);
};

watch(
    () => props.initialDuration,
    (value) => {
        startTimer(value);
    },
    { immediate: true }
);

onUnmounted(() => {
    clearInterval(timerInterval);
});
</script>
