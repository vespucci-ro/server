<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    skillConfig: {
        type: Object,
        default: () => ({ difficulty: 1, key: 'E' })
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const progress = ref(0);
const targetStart = ref(0);
const targetWidth = ref(15);
const currentKey = ref('E');
const speed = ref(50);
const feedback = ref(null);
const shake = ref(false);

let requestFrame = null;
let lastTime = null;

const TOLERANCE = 0.5; // precision buffer %

onMounted(() => {
    window.addEventListener('keydown', handleKey);
});

const startSkillCheck = (difficulty = 1, key = 'E') => {
    currentKey.value = key;
    feedback.value = null;
    progress.value = 0;
    shake.value = false;

    speed.value = 30 + (difficulty * 15);
    targetWidth.value = Math.max(5, 25 - (difficulty * 3));

    const maxStart = 95 - targetWidth.value;
    const minStart = 10;
    targetStart.value = Math.random() * (maxStart - minStart) + minStart;

    lastTime = performance.now();
    startAnimation();
};

const handleKey = (e) => {
    if (feedback.value) return;
    if (e.key.toUpperCase() === currentKey.value.toUpperCase()) {
        checkSuccess();
    }
};

const checkSuccess = () => {
    const p = progress.value;
    const start = targetStart.value - TOLERANCE;
    const end = targetStart.value + targetWidth.value + TOLERANCE;

    console.log(`[SkillBar] Check: Progress=${p.toFixed(2)}, Zone=${start.toFixed(2)}-${end.toFixed(2)} (Width: ${targetWidth.value})`);

    if (p >= start && p <= end) {
        succeed();
    } else {
        fail();
    }
};

const succeed = () => {
    feedback.value = 'success';
    stopAnimation();
    setTimeout(() => finish(true), 1500);
    console.log('success');
};

const fail = () => {
    feedback.value = 'fail';
    shake.value = true;
    stopAnimation();
    setTimeout(() => finish(false), 1500);
    console.log('fail');
};

const finish = (success) => {
    cleanup();
    emit('request-close');
    if (window.mp) {
        window.mp.trigger('skillCheck:Result', success);
    }
};

const cleanup = () => {
    stopAnimation();
};

const stopAnimation = () => {
    if (requestFrame) cancelAnimationFrame(requestFrame);
    requestFrame = null;
};

const startAnimation = () => {
    const animate = (time) => {
        if (feedback.value) return;

        const delta = (time - lastTime) / 1000;
        lastTime = time;

        progress.value += speed.value * delta;

        if (progress.value >= 100) {
            progress.value = 100;
            fail();
            return;
        }

        requestFrame = requestAnimationFrame(animate);
    };

    requestFrame = requestAnimationFrame(animate);
};

watch(
    () => props.openNonce,
    () => {
        const difficulty = Number(props.skillConfig?.difficulty || 1);
        const key = String(props.skillConfig?.key || 'E');
        startSkillCheck(difficulty, key);
    },
    { immediate: true }
);

onUnmounted(cleanup);
onUnmounted(() => {
    window.removeEventListener('keydown', handleKey);
});

const isTarget = (index) => {
    const segSize = 5; // 100% / 20 segments
    const segStart = index * segSize;
    const segEnd = (index + 1) * segSize;
    const tStart = targetStart.value;
    const tEnd = targetStart.value + targetWidth.value;
    // Simple overlap check
    return (segStart < tEnd && segEnd > tStart);
};

const getSegmentClass = (index) => {
    const p = progress.value;
    const segSize = 5;
    const currentSeg = Math.floor(p / segSize);

    // Cursor
    if (index === currentSeg) {
        return 'bg-[#ff3251] shadow-[0_0_15px_rgba(255,50,81,1)] scale-110 z-20 border-none';
    }
    // Target
    if (isTarget(index)) {
        return 'bg-white/30 border border-white/60';
    }
    // Default
    return 'bg-black/40 border border-white/10';
};
</script>

<template>
    <div
        class="fixed bottom-[10vh] left-1/2 -translate-x-1/2 flex flex-col w-[20vw] z-50 pointer-events-none">

        <!-- Header -->
        <div class="flex flex-col items-center mb-4 -skew-y-3 -skew-x-3 transition-all duration-200"
            :class="{ 'translate-x-[-5px] translate-y-[-5px]': shake }">
            <span
                class="font-soloist-straight text-[#ff3251] text-3xl animate-slide-in-left drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-widest">
                SKILL CHECK
            </span>
            <span
                class="font-montserrat text-white/80 font-normal text-sm mt-1 animate-slide-in-left animation-delay-100 uppercase tracking-widest">
                Apasa <span class="text-[#ff3251] font-extrabold text-xl mx-1 align-middle">{{ currentKey }}</span> in
                zona indicata
            </span>
        </div>

        <!-- Segmented Bar -->
        <div class="w-full h-[3.5vh] flex flex-row gap-[0.3vw] items-center -skew-y-3 -skew-x-3 p-1 relative">
            <!-- Background Glow -->
            <div class="absolute inset-0 bg-[#ff3251]/5 blur-xl -z-10 rounded-full"></div>

            <div v-for="i in 20" :key="i" class="h-full flex-1 rounded-sm transition-all duration-75 relative"
                :class="getSegmentClass(i - 1)">
            </div>
        </div>

        <!-- Feedback -->
        <div class="h-8 flex items-center justify-center -skew-y-3 -skew-x-3 mt-4">
            <span v-if="feedback"
                class="font-soloist-straight text-2xl tracking-[0.2em] uppercase transition-all duration-200 animate-bounce-short"
                :class="[
                    feedback === 'success' ? 'text-[#6CED88] drop-shadow-[0_0_15px_rgba(108,237,136,0.6)]' :
                        feedback === 'fail' ? 'text-[#FF4242] drop-shadow-[0_0_15px_rgba(255,66,66,0.6)]' : ''
                ]">
                {{ feedback === 'success' ? 'REUSIT' : 'ESUAT' }}
            </span>
        </div>

    </div>
</template>

<style scoped>
/* Custom animations if not available globally */
@keyframes shake {

    10%,
    90% {
        transform: translate3d(-1px, 0, 0);
    }

    20%,
    80% {
        transform: translate3d(2px, 0, 0);
    }

    30%,
    50%,
    70% {
        transform: translate3d(-4px, 0, 0);
    }

    40%,
    60% {
        transform: translate3d(4px, 0, 0);
    }
}

.animate-shake {
    animation: shake 0.4s cubic-bezier(.36, .07, .19, .97) both;
}

/* Fallback for global animations if missing */
.animate-slide-in-left {
    animation: slide-in-left 0.5s ease-out forwards;
}

@keyframes slide-in-left {
    from {
        opacity: 0;
        transform: translateX(-20px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.animate-bounce-short {
    animation: bounce-short 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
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
</style>
