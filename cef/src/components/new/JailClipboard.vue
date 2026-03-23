<template>
    <div v-if="visible" class="fixed inset-0 flex items-center justify-center bg-black/50 z-50 backdrop-blur-sm">
        <!-- Clipboard Base -->
        <div
            class="relative w-[400px] h-[550px] bg-[#d7ceb2] rounded-md shadow-2xl flex flex-col items-center pt-10 pb-6 px-8 border border-[#c1b798]">

            <!-- Metallic Clip at the top -->
            <div
                class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 w-32 h-12 bg-gray-300 border-2 border-gray-400 rounded-lg shadow-lg flex items-center justify-center z-10 clip-metal">
                <div class="w-20 h-2 bg-gray-400 rounded-full opacity-50"></div>
                <div class="absolute bottom-1 w-full h-1 bg-black/20"></div>
            </div>

            <!-- Paper -->
            <div
                class="w-full h-full bg-slate-50 shadow-md border border-gray-200 p-6 flex flex-col relative overflow-hidden">
                <!-- Ruled lines background -->
                <div class="absolute inset-0 pointer-events-none paper-lines opacity-30"></div>

                <div class="relative z-10 flex flex-col h-full">
                    <!-- Header -->
                    <div class="border-b-2 border-slate-800 pb-3 mb-6 text-center">
                        <h1 class="font-serif text-2xl font-bold tracking-widest text-slate-800 uppercase">Poliția
                            Română</h1>
                        <p class="font-mono text-xs font-semibold text-slate-600 mt-1">RAPORT DE ARESTARE</p>
                    </div>

                    <!-- Target Info -->
                    <div class="mb-5 flex flex-col gap-1">
                        <label class="font-mono text-sm font-bold text-slate-700">NUME SUSPECT:</label>
                        <div
                            class="font-mono text-lg text-slate-900 border-b border-dashed border-slate-400 pb-1 w-full bg-transparent">
                            {{ targetName }} (ID: {{ targetId }})
                        </div>
                    </div>

                    <!-- Input: Time -->
                    <div class="mb-5 flex flex-col gap-1">
                        <label class="font-mono text-sm font-bold text-slate-700">SENTINȚĂ (LUNI/MINUTE):</label>
                        <input type="number" v-model.number="months" min="1" max="60" placeholder="Ex: 5"
                            class="font-mono text-lg text-slate-900 border-b border-dashed border-slate-400 pb-1 w-full bg-transparent outline-none focus:border-slate-800 transition-colors" />
                    </div>

                    <!-- Input: Reason -->
                    <div class="mb-auto flex flex-col gap-1 flex-1">
                        <label class="font-mono text-sm font-bold text-slate-700">MOTIV / ACUZAȚII:</label>
                        <textarea v-model="reason" placeholder="Detaliază motivele arestării..."
                            class="font-mono text-base text-slate-900 border border-dashed border-slate-400 p-2 w-full h-full bg-transparent outline-none focus:border-slate-800 transition-colors resize-none leading-relaxed"></textarea>
                    </div>

                    <!-- Action Buttons -->
                    <div class="flex gap-4 mt-6">
                        <button @click="close"
                            class="flex-1 py-2 font-mono font-bold text-sm text-slate-600 border border-slate-400 hover:bg-slate-200 transition-colors">
                            ANULEAZĂ
                        </button>
                        <button @click="submit"
                            class="flex-1 py-2 font-mono font-bold text-sm text-white bg-slate-800 hover:bg-slate-900 shadow-md transition-colors"
                            :disabled="!isValid">
                            APROBĂ
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const targetId = ref(-1);
const targetName = ref('');
const months = ref('');
const reason = ref('');

const isValid = computed(() => {
    return months.value > 0 && months.value <= 100 && reason.value.trim().length > 3;
});

const handleToggle = (state, dataStr) => {
    visible.value = state;
    if (window.mp) {
        mp.invoke('focus', Boolean(state));
    }

    if (state && dataStr) {
        try {
            const data = JSON.parse(dataStr);
            targetId.value = data.targetId;
            targetName.value = data.targetName;
            months.value = '';
            reason.value = '';
        } catch (e) {
            console.error('[JailClipboard] Error parsing payload:', e);
        }
    } else {
        targetId.value = -1;
        targetName.value = '';
    }
};

const close = () => {
    const mp = window.mp;
    if (mp) mp.trigger('jailClipboard:close');
    visible.value = false;
};

const submit = () => {
    if (!isValid.value) return;

    const parsedMonths = Number.parseInt(String(months.value), 10);
    const parsedTargetId = Number.parseInt(String(targetId.value), 10);
    const parsedReason = String(reason.value || '').trim();
    if (!Number.isFinite(parsedMonths) || parsedMonths <= 0) return;
    if (!Number.isFinite(parsedTargetId) || parsedTargetId < 0) return;
    if (parsedReason.length < 3) return;

    const mp = window.mp;
    if (mp) {
        mp.trigger('jailClipboard:submit', JSON.stringify({
            targetId: parsedTargetId,
            months: parsedMonths,
            reason: parsedReason
        }));
    }
    visible.value = false;
};

// Handle Escape key
const handleKeydown = (e) => {
    if (visible.value && e.key === 'Escape') {
        close();
    }
};

onMounted(() => {
    const mp = window.mp;
    if (mp) {
        mp.events.add('jailClipboard:toggle', handleToggle);
    }
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    const mp = window.mp;
    if (mp) {
        mp.events.remove('jailClipboard:toggle', handleToggle);
    }
    window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.clip-metal {
    background: linear-gradient(180deg, #d1d5db 0%, #9ca3af 100%);
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3), inset 0 2px 4px rgb(255 255 255 / 0.5);
}

.paper-lines {
    background-image: repeating-linear-gradient(transparent, transparent 27px, #94a3b8 28px);
    background-position: 0 2.5rem;
    /* align lines properly */
}
</style>
