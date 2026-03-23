<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;

// State
let intervalId = null;

function close() {
    stopAdjust(); // Ensure loop stops
    if (mp) mp.trigger('airride:close');
    emit('request-close');
}

// Adjust Logic (Direct & Linear - No Smoothing)
function adjustHeight(delta) {
    if (mp) {
        mp.trigger('airride:adjust', delta);
    }
}

function startAdjust(delta) {
    adjustHeight(delta); // Immediate trigger

    if (intervalId) clearInterval(intervalId);

    // Simple Interval - Linear movement
    intervalId = setInterval(() => {
        adjustHeight(delta);
    }, 50); // 20 ticks per second
}

function stopAdjust() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
}

// Setup Event Listeners
onMounted(() => {
    document.addEventListener('keydown', handleEscKeydown);
});

const handleEscKeydown = (e) => {
    if (e.key === 'Escape') {
        close();
    }
};

watch(
    () => props.openNonce,
    () => {
        if (mp) {
            mp.trigger('airride:ready');
        }
    },
    { immediate: true }
);

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscKeydown);
    stopAdjust();
});
</script>

<template>
    <transition name="pop">
        <div class="fob-container">
            <div class="fob-loop"></div>

            <div class="fob-body">
                <div class="fob-brand">AIR</div>

                <div class="buttons-grid">
                    <button class="fob-btn"
                        @mousedown="startAdjust(-0.015)"
                        @mouseup="stopAdjust"
                        @mouseleave="stopAdjust"
                        @touchstart.prevent="startAdjust(-0.015)"
                        @touchend.prevent="stopAdjust">
                        <i class="fas fa-chevron-up"></i>
                    </button>

                    <button class="fob-btn"
                        @mousedown="startAdjust(0.015)"
                        @mouseup="stopAdjust"
                        @mouseleave="stopAdjust"
                        @touchstart.prevent="startAdjust(0.015)"
                        @touchend.prevent="stopAdjust">
                        <i class="fas fa-chevron-down"></i>
                    </button>
                </div>

                <div class="led-light" :class="{ active: intervalId !== null }"></div>
            </div>
        </div>
    </transition>
</template>

<style scoped>

.fob-container {
    position: fixed;
    bottom: 5vh;
    right: 5vw;
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 10000;
    user-select: none;
    filter: drop-shadow(0 10px 15px rgba(0,0,0,0.5));
}

.fob-loop {
    width: 20px;
    height: 20px;
    border: 4px solid #1a1a1a;
    border-bottom: none;
    border-radius: 20px 20px 0 0;
    margin-bottom: -5px;
    z-index: 0;
}

.fob-body {
    width: 70px; /* Small, hand-held size */
    height: 140px;
    background: linear-gradient(145deg, #2b2b2b, #1a1a1a);
    border-radius: 35px; /* Pill shape */
    border: 2px solid #000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 20px 0;
    position: relative;
    box-shadow: inset 0 1px 1px rgba(255,255,255,0.1);
}

/* Texture overlay for plastic look */
.fob-body::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(#000 15%, transparent 16%);
    background-size: 4px 4px;
    opacity: 0.2;
    pointer-events: none;
    border-radius: 35px;
}

.fob-brand {
    font-family: sans-serif;
    font-weight: 900;
    font-size: 10px;
    color: #555;
    letter-spacing: 1px;
    z-index: 2;
    margin-bottom: 5px;
}

.buttons-grid {
    display: flex;
    flex-direction: column;
    gap: 15px;
    z-index: 2;
}

.fob-btn {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    border: none;
    background: #111;
    color: #666;
    font-size: 20px;
    cursor: pointer;
    box-shadow:
        0 2px 5px rgba(255,255,255,0.05),
        inset 0 2px 5px rgba(0,0,0,0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.1s;
}

.fob-btn:active {
    background: #000;
    color: #4a9;
    transform: scale(0.95);
    box-shadow: inset 0 2px 8px rgba(0,0,0,1);
}

.led-light {
    width: 6px;
    height: 6px;
    background: #333;
    border-radius: 50%;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.5);
    transition: 0.1s;
    z-index: 2;
    margin-top: 5px;
}

.led-light.active {
    background: #f00;
    box-shadow: 0 0 8px #f00;
}

/* Animations */
.pop-enter-active,
.pop-leave-active {
    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.pop-enter-from,
.pop-leave-to {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
}
</style>
