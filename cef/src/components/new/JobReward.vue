<script setup>
import { ref, watch, onUnmounted } from 'vue';
import { formatMoney } from '../../utils/formatMoney';

const props = defineProps({
    rewardValue: {
        type: Number,
        default: 0
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const particles = ref([]);
const rewardAmount = ref(0);

let closeTimeout = null;

const playRewardAudio = () => {
    const audio = new Audio('/jobreward.mp3');
    audio.volume = 0.1;
    audio.play();
};

const refreshParticles = () => {
    particles.value = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        style: {
            '--angle': Math.random() * 360 + 'deg',
            '--delay': Math.random() * 0.5 + 's',
            '--distance': (100 + Math.random() * 100) + 'px',
            '--scale': 0.5 + Math.random() * 0.5
        }
    }));
};

watch(
    () => props.openNonce,
    () => {
        rewardAmount.value = Number(props.rewardValue || 0);
        refreshParticles();
        playRewardAudio();

        if (closeTimeout) {
            clearTimeout(closeTimeout);
        }

        closeTimeout = setTimeout(() => {
            emit('request-close');
        }, 5000);
    },
    { immediate: true }
);

onUnmounted(() => {
    if (closeTimeout) {
        clearTimeout(closeTimeout);
    }
});
</script>

<template>
    <div class="fixed top-[4%] left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col justify-center items-center">
        <!-- Background Glow -->
        <div class="absolute inset-0 bg-red-500/20 blur-[60px] rounded-full scale-150 animate-pulse"></div>

        <!-- Sparkles/Particles -->
        <div class="absolute inset-0 overflow-visible w-full h-full flex justify-center items-center">
            <div v-for="particle in particles" :key="particle.id"
                class="absolute w-1.5 h-1.5 bg-red-500 rounded-full animate-firework" :style="particle.style">
            </div>
        </div>

        <span
            class="font-soloist text-5xl text-transparent bg-clip-text bg-gradient-to-b from-[#ff3521] to-[#ff3222] z-10 animate-bounce-short pr-4">JOB
            REWARD</span>
        <span class="font-soloist text-3xl text-white drop-shadow-md mt-1 z-10 animate-fade-in-up">+{{
            formatMoney(rewardAmount) }}</span>
    </div>
</template>

<style scoped>
@keyframes firework {
    0% {
        transform: rotate(var(--angle)) translateX(0) scale(0);
        opacity: 1;
    }

    10% {
        transform: rotate(var(--angle)) translateX(0) scale(1);
        opacity: 1;
    }

    100% {
        transform: rotate(var(--angle)) translateX(var(--distance)) scale(0);
        opacity: 0;
    }
}

.animate-firework {
    animation: firework 1.2s ease-out infinite;
    animation-delay: var(--delay);
    transform-origin: center center;
    /* Ensure rotation happens from center */
}

.animate-bounce-short {
    animation: bounce-short 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes bounce-short {
    0% {
        transform: scale(0.8);
        opacity: 0;
    }

    100% {
        transform: scale(1);
        opacity: 1;
    }
}

.animate-fade-in-up {
    animation: fade-in-up 0.5s ease-out forwards;
    animation-delay: 0.2s;
    opacity: 0;
}

@keyframes fade-in-up {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
