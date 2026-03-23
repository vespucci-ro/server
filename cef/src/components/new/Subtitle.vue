<template>
    <div v-if="subtitle.length > 0" class="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50">
        <div class="flex items-stretch shadow-2xl overflow-hidden rounded-sm">
            <div class="w-1" :style="{ backgroundColor: firstColor }"></div>

            <div class="bg-slate-950/60 px-4 py-1 border border-white/5">
                <p class="text-white text-sm md:text-base font-normal tracking-wider font-montserrat drop-shadow-md"
                    v-html="coloredSubtitle">
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const subtitle = ref('')
const mp = window.mp
let timeout;

// Extracts the first color code found in the string to apply to the border
const firstColor = computed(() => {
    const match = subtitle.value.match(/\^#([A-Fa-f0-9]{6})/);
    return match ? `#${match[1]}` : '#4ADE80';
});

const coloredSubtitle = computed(() => {
    if (!subtitle.value) return '';
    const parts = subtitle.value.split(/(\^#[A-Fa-f0-9]{6})/g);
    let currentColor = '';

    return parts.map(part => {
        if (part.startsWith('^#')) {
            currentColor = part.substring(1);
            return '';
        }
        return currentColor
            ? `<span style="color: ${currentColor}">${part}</span>`
            : `<span>${part}</span>`;
    }).join('');
});

// FIX: Changed 'subtitle' argument name to 'text' to avoid shadowing the ref
mp.events.add('job:subtitle:show', (text, time) => {
    subtitle.value = text // Assign to the .value of the ref

    if (timeout) clearTimeout(timeout)

    timeout = setTimeout(() => {
        subtitle.value = ''
    }, time)
})
</script>

<style scoped>
.fixed {
    animation: slideUp 0.4s ease-out;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translate(-50%, 20px);
    }

    to {
        opacity: 1;
        transform: translate(-50%, 0);
    }
}
</style>