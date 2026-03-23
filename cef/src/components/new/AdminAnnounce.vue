<template>
    <Transition name="anno-pop">
        <div v-if="visible" class="anno-overlay">
            <div class="anno-container">
                <!-- Glow background -->
                <div class="anno-glow"></div>

                <!-- Icon -->
                <div class="anno-icon">
                    <i class="fas fa-bullhorn"></i>
                </div>

                <!-- Message -->
                <div class="anno-message !font-montserrat">{{ message }}</div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const message = ref('');
let hideTimeout = null;

function showAnnounce(msg, duration) {
    message.value = msg || 'Anunț admin';
    const dur = parseInt(duration) || 10000;
    visible.value = true;
    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
        visible.value = false;
    }, dur);
}

function hideAnnounce() {
    visible.value = false;
    if (hideTimeout) clearTimeout(hideTimeout);
}

onMounted(() => {
    if (window.mp) {
        mp.events.add('anno:show', showAnnounce);
        mp.events.add('anno:hide', hideAnnounce);
    }
});


onUnmounted(() => {
    if (window.mp) {
        mp.events.remove('anno:show', showAnnounce);
        mp.events.remove('anno:hide', hideAnnounce);
    }
    if (hideTimeout) clearTimeout(hideTimeout);
});
</script>

<style scoped>
.anno-overlay {
    position: fixed;
    top: 60px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 99998;
    pointer-events: none;
    display: flex;
    justify-content: center;
}

.anno-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 20px 40px;
    position: relative;
    max-width: 600px;
}

.anno-glow {
    position: absolute;
    inset: -20px;
    background: radial-gradient(ellipse at center, rgba(255, 50, 81, 0.25) 0%, rgba(255, 50, 81, 0.08) 40%, transparent 70%);
    filter: blur(20px);
    border-radius: 50%;
    pointer-events: none;
    animation: glow-pulse 2s ease-in-out infinite;
}

@keyframes glow-pulse {

    0%,
    100% {
        opacity: 0.8;
        transform: scale(1);
    }

    50% {
        opacity: 1;
        transform: scale(1.05);
    }
}

.anno-icon {
    font-size: 32px;
    color: #ff3251;
    filter: drop-shadow(0 0 12px rgba(255, 50, 81, 0.6));
    animation: icon-bounce 2s ease-in-out infinite;
}

@keyframes icon-bounce {

    0%,
    100% {
        transform: translateY(0) rotate(0deg);
    }

    25% {
        transform: translateY(-3px) rotate(-5deg);
    }

    75% {
        transform: translateY(-3px) rotate(5deg);
    }
}

.anno-message {
    font-family: 'Inter', 'Segoe UI', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #ffffff;
    text-align: center;
    text-shadow:
        0 0 20px rgba(255, 50, 81, 0.5),
        0 0 40px rgba(255, 50, 81, 0.3),
        0 2px 4px rgba(0, 0, 0, 0.5);
    letter-spacing: 1px;
    line-height: 1.4;
}

/* Transition */
.anno-pop-enter-active {
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.anno-pop-leave-active {
    transition: all 0.5s ease-in;
}

.anno-pop-enter-from {
    transform: translateX(-50%) translateY(-30px) scale(0.8);
    opacity: 0;
}

.anno-pop-leave-to {
    transform: translateX(-50%) translateY(-20px);
    opacity: 0;
}
</style>
