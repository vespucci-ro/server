<template>
    <Transition name="fade">
        <div class="carwash-root" @keydown.esc="close">
            <div class="main-card">
                <!-- Header -->
                <div class="header">
                    <div class="icon-box">
                        <i class="fas fa-soap"></i>
                    </div>
                    <div class="title-box">
                        <span class="title">SPALATORIE AUTO</span>
                        <span class="subtitle">Alege durata si pachetul de spalare</span>
                    </div>
                    <button class="close-btn" @click="close"><i class="fas fa-times"></i></button>
                </div>

                <!-- Presets Grid -->
                <div class="presets-grid">
                    <div v-for="preset in presets" :key="preset.id" class="preset-card"
                        :class="{ active: selectedId === preset.id }" @click="selectedId = preset.id">

                        <div class="preset-time">{{ preset.time }} sec</div>
                        <div class="preset-label">{{ preset.label }}</div>
                        <div class="preset-price">{{ preset.price }}$</div>

                        <div class="check-icon" v-if="selectedId === preset.id">
                            <i class="fas fa-check"></i>
                        </div>
                    </div>
                </div>

                <!-- Action Button -->
                <button class="start-btn" @click="startWash" :disabled="!selectedId">
                    <i class="fas fa-play"></i> INCEPE SPALAREA
                </button>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const selectedId = ref(null);

const presets = [
    { id: 1, label: 'Standard', time: 30, price: 200 },
    { id: 2, label: 'Avansat', time: 60, price: 500 },
    { id: 3, label: 'Premium', time: 120, price: 1000 }
];

const close = () => {
    if (window.mp) {
        mp.trigger('carwash:close');
    }
    emit('request-close');
};

const startWash = () => {
    if (!selectedId.value) return;
    const preset = presets.find(p => p.id === selectedId.value);
    if (window.mp) {
        mp.trigger('carwash:start', JSON.stringify(preset));
    }
    close();
};

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        close();
    }
};

watch(
    () => props.openNonce,
    () => {
        selectedId.value = 2;
    },
    { immediate: true }
);

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.carwash-root {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(10, 10, 16, 0.85);
    /* Neutral overlay */
    font-family: 'Inter', sans-serif;
}

.main-card {
    background: rgba(20, 20, 28, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.08);
    width: 600px;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

/* Header */
.header {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.icon-box {
    width: 48px;
    height: 48px;
    background: rgba(255, 50, 81, 0.15);
    color: #ff3251;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    border: 1px solid rgba(255, 50, 81, 0.3);
}

.title-box {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.title {
    font-size: 1.2rem;
    font-weight: 800;
    color: #fff;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.subtitle {
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 500;
}

.close-btn {
    width: 36px;
    height: 36px;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    font-size: 1.2rem;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.close-btn:hover {
    color: #fff;
    border-color: rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.05);
}

/* Presets Grid */
.presets-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
}

.preset-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.05);
    padding: 1.5rem 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
}

.preset-card:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.15);
}

.preset-card.active {
    background: rgba(255, 50, 81, 0.1);
    border-color: #ff3251;
    box-shadow: 0 0 20px rgba(255, 50, 81, 0.15);
}

.preset-time {
    font-size: 1.5rem;
    font-weight: 800;
    color: #fff;
}

.preset-label {
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.5);
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: 600;
}

.preset-price {
    margin-top: 0.5rem;
    font-size: 1.1rem;
    font-weight: 700;
    color: #ff3251;
}

.check-icon {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    color: #ff3251;
    font-size: 1rem;
}

/* Action Button */
.start-btn {
    background: #ff3251;
    border: none;
    color: #fff;
    padding: 1rem;
    font-size: 1rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}

.start-btn:hover:not(:disabled) {
    background: #ff4d6a;
    box-shadow: 0 5px 15px rgba(255, 50, 81, 0.4);
}

.start-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: #333;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
