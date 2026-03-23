<template>
    <div v-if="isVisible"
        class="fixed bottom-0 left-1/2 -translate-x-1/2 -translate-y-[20vh] flex items-center justify-center pointer-events-none font-sans z-[9999]">
        <div class="flex flex-col items-center gap-6 p-2 rounded-lg bg-black/0 ">

            <div
                class="relative w-[400px] h-[40px] bg-radient-circle-c from-gray-900/80 to-transparent rounded-sm overflow-hidden ">

                <div class="absolute top-0 h-full bg-cyan-500/30 border-x-2 border-cyan-400  transition-all duration-300"
                    :style="{ left: `${targetX}px`, width: `${targetWidth}px` }"></div>

                <div class="absolute top-0 h-full w-[3px] z-20 shadow-[0_0_10px_white]" :class="[
                    isPressed ? 'bg-yellow-400 scale-x-150' : 'bg-white',
                    resultStatus === 'fail' ? 'bg-red-500' : ''
                ]" :style="{ transform: `translateX(${currentX}px)` }"></div>

                <div
                    class="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]">
                </div>
            </div>

            <div class="flex flex-col items-center gap-1 -mt-2">

                <div class="text-2xl italic tracking-tighter transition-all duration-150" :class="{
                    'text-green-400 drop-shadow-[0_0_10px_#4ade80] scale-110': resultStatus === 'success',
                    'text-red-500 drop-shadow-[0_0_10px_#ef4444] animate-bounce': resultStatus === 'fail',
                    'text-white/80': !resultStatus
                }">
                    {{ resultMessage || 'APASA SPACE PENTRU A MINA' }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const containerWidth = 400;
const targetWidth = ref(50);
const speed = ref(4.5); // Slightly faster for difficulty

const targetX = ref(175);
const currentX = ref(0);
const isPlaying = ref(false);
const isPressed = ref(false);
const resultStatus = ref(null);
const resultMessage = ref('');
const isVisible = ref(false);
let hideTimeout = null;
let direction = 1;
let animationFrameId = null;

const updatePosition = () => {
    if (!isPlaying.value) return;
    currentX.value += speed.value * direction;

    if (currentX.value >= (containerWidth - 3)) {
        currentX.value = containerWidth - 3;
        direction = -1;
    } else if (currentX.value <= 0) {
        currentX.value = 0;
        direction = 1;
    }
    animationFrameId = requestAnimationFrame(updatePosition);
};

const checkHit = () => {
    if (!isPlaying.value) return;

    isPlaying.value = false;
    cancelAnimationFrame(animationFrameId);
    isPressed.value = true;

    const hit = currentX.value >= targetX.value && currentX.value <= (targetX.value + targetWidth.value);

    if (hit) {
        resultStatus.value = 'success';
        resultMessage.value = 'SUCCES';
    } else {
        resultStatus.value = 'fail';
        resultMessage.value = 'ESUAT';
    }

    if (typeof window.mp !== 'undefined') {
        window.mp.trigger('Skillcheck:Result', hit);
    }

    // Auto-hide after 1.5 seconds
    hideTimeout = setTimeout(() => {
        isVisible.value = false;
    }, 1500);
};

const reset = () => {
    targetX.value = Math.floor(Math.random() * (containerWidth - targetWidth.value - 40)) + 20;
    currentX.value = 0;
    direction = 1;
    resultStatus.value = null;
    resultMessage.value = '';
    isPressed.value = false;
    isPlaying.value = true;
    updatePosition();
};

const startSkillcheck = (diff) => {
    // 1. CLEAR THE HIDE TIMER (This fixes the disappearing act)
    if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
    }

    // 2. CLEAR THE ANIMATION LOOP
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }

    // ... rest of your start logic
    isVisible.value = true;
    reset();
};

// onMounted(() => {
//     // EXPOSE TO RAGE:MP
//     window.triggerSpace = () => {
//         if (isPlaying.value) checkHit();
//     };

//     if (typeof window.mp !== 'undefined') {
//         window.mp.events.add('Skillcheck:Start', (difficulty) => {
//             startSkillcheck(difficulty);
//         });
//     }

//     // Fallback for browser testing
//     document.addEventListener('keyup', (e) => {
//         if (e.code === 'Space') {
//             if (isVisible.value && isPlaying.value) checkHit();
//             else if (!isVisible.value) startSkillcheck(3); // Test with difficulty 3 on spacebar if hidden
//         }
//     });
// });

onUnmounted(() => {
    cancelAnimationFrame(animationFrameId);
    if (typeof window.mp !== 'undefined') {
        // window.mp.events.remove doesn't typically exist in the same way, but we let it be
    }
    delete window.triggerSpace;
});
</script>