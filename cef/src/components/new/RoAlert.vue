<template>
    <Transition name="roalert-fade">
        <div v-if="visible" class="roalert-overlay">
            <!-- Top Bar -->
            <div class="roalert-bar top">
                <div class="bar-stripes"></div>
                <div class="bar-content">
                    <div class="marquee-container">
                        <div class="marquee-text" :style="{ animationDuration: marqueeSpeed + 's' }">
                            <span>🚨 {{ message }} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {{ message }}
                                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {{ message }} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
                        </div>
                    </div>
                </div>
                <div class="bar-stripes"></div>
            </div>

            <!-- Bottom Bar -->
            <div class="roalert-bar bottom">
                <div class="bar-stripes"></div>
                <div class="bar-content">
                    <div class="marquee-container">
                        <div class="marquee-text reverse" :style="{ animationDuration: marqueeSpeed + 's' }">
                            <span>🚨 {{ message }} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {{ message }}
                                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {{ message }} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
                        </div>
                    </div>
                </div>
                <div class="bar-stripes"></div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const message = ref('');
let hideTimeout = null;

const marqueeSpeed = computed(() => {
    const len = message.value.length;
    return Math.max(8, len * 0.3);
});

function showAlert(msg, duration) {
    message.value = msg || 'ALERTĂ';
    const dur = parseInt(duration) || 15000;
    visible.value = true;
    let audio = new Audio('roalert.mp3');
    audio.volume = 0.1;
    audio.play();
    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
        visible.value = false;
        audio.pause();
    }, dur);
}

function hideAlert() {
    visible.value = false;
    if (hideTimeout) clearTimeout(hideTimeout);
}

onMounted(() => {
    if (window.mp) {
        mp.events.add('roalert:show', showAlert);
        mp.events.add('roalert:hide', hideAlert);
    }
});


onUnmounted(() => {
    if (window.mp) {
        mp.events.remove('roalert:show', showAlert);
        mp.events.remove('roalert:hide', hideAlert);
    }
    if (hideTimeout) clearTimeout(hideTimeout);
});
</script>

<style scoped>
.roalert-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    pointer-events: none;
}

.roalert-bar {
    position: absolute;
    left: 0;
    right: 0;
    height: 52px;
    background: rgba(0, 0, 0, 0.92);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.roalert-bar.top {
    top: 0;
}

.roalert-bar.bottom {
    bottom: 0;
}

.bar-stripes {
    height: 4px;
    background: repeating-linear-gradient(-45deg,
            #fff132,
            #fff132 8px,
            #1a1a1a 8px,
            #1a1a1a 16px);
    flex-shrink: 0;
    animation: stripe-scroll 1s linear infinite;
}

@keyframes stripe-scroll {
    from {
        background-position: 0 0;
    }

    to {
        background-position: 22.63px 0;
    }
}

.bar-content {
    flex: 1;
    display: flex;
    align-items: center;
    overflow: hidden;
}

.marquee-container {
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
}

.marquee-text {
    display: inline-block;
    white-space: nowrap;
    animation: marquee-scroll linear infinite;
    font-family: 'Inter', 'Segoe UI', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #ff3251;
    text-transform: uppercase;
    letter-spacing: 3px;
}

.marquee-text.reverse {
    animation-direction: reverse;
}

@keyframes marquee-scroll {
    0% {
        transform: translateX(0);
    }

    100% {
        transform: translateX(-33.33%);
    }
}

/* Transition */
.roalert-fade-enter-active {
    transition: all 0.3s ease;
}

.roalert-fade-leave-active {
    transition: all 0.5s ease;
}

.roalert-fade-enter-from,
.roalert-fade-leave-to {
    opacity: 0;
}

.roalert-fade-enter-from .roalert-bar.top {
    transform: translateY(-100%);
}

.roalert-fade-enter-from .roalert-bar.bottom {
    transform: translateY(100%);
}

.roalert-fade-leave-to .roalert-bar.top {
    transform: translateY(-100%);
}

.roalert-fade-leave-to .roalert-bar.bottom {
    transform: translateY(100%);
}
</style>
