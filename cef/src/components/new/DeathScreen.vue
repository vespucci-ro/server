<template>
    <div class="fixed inset-0 z-[9999] select-none pointer-events-none">

        <!-- Subtle full-screen vignette only — game world stays visible -->
        <div class="absolute inset-0 bg-radial-death pointer-events-none"></div>

        <!-- HUD Card — bottom left -->
        <div class="absolute bottom-8 left-8 pointer-events-auto">
            <div class="w-72 bg-zinc-950/90  border border-white/[0.07] rounded-xl overflow-hidden shadow-2xl anim-slide-up">

                <!-- Header -->
                <div class="flex items-center gap-2.5 px-4 py-3 bg-[#ff3251]/10 border-b border-[#ff3251]/20">
                    <i class="fa-solid fa-skull text-[#ff3251] text-sm"></i>
                    <span class="text-white font-montserrat text-xs font-bold uppercase tracking-[0.18em]">In coma</span>
                    <div class="ml-auto flex items-center gap-1.5">
                        <div class="w-1.5 h-1.5 rounded-full bg-[#ff3251] animate-pulse-dot"></div>
                    </div>
                </div>

                <!-- Timer -->
                <div class="px-4 pt-4 pb-3 flex flex-col gap-1">
                    <p class="text-white/30 font-montserrat text-[9px] uppercase tracking-[0.18em]">Respawn automat in</p>
                    <div class="text-white font-montserrat text-4xl font-bold tabular-nums tracking-tight leading-none">
                        {{ minutes }}<span class="text-[#ff3251]">:</span>{{ seconds }}
                    </div>
                </div>

                <!-- Progress bar -->
                <div class="px-4 pb-3">
                    <div class="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div class="h-full bg-[#ff3251] rounded-full transition-all duration-1000 ease-linear shadow-[0_0_6px_#ff3251]"
                             :style="{ width: `${progressPercentage}%` }"></div>
                    </div>
                </div>

                <!-- Divider -->
                <div class="mx-4 h-px bg-white/[0.05]"></div>

                <!-- Actions -->
                <div class="p-3 flex flex-col gap-1.5">

                    <!-- SMURD -->
                    <button @click="callSmurd"
                        class="group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg border transition-all duration-150 text-left"
                        :class="canCallSmurd
                            ? 'bg-zinc-800/60 border-white/5 hover:bg-[#ff3251]/10 hover:border-[#ff3251]/30 cursor-pointer'
                            : 'bg-zinc-900/40 border-transparent cursor-not-allowed opacity-40'">
                        <div class="w-7 h-7 shrink-0 flex items-center justify-center rounded-md transition-all duration-150"
                             :class="canCallSmurd ? 'bg-zinc-700/60 group-hover:bg-[#ff3251]/20' : 'bg-zinc-800/40'">
                            <i class="fas fa-ambulance text-xs" :class="canCallSmurd ? 'text-[#ff3251]' : 'text-white/20'"></i>
                        </div>
                        <div class="flex flex-col flex-1 min-w-0">
                            <span class="font-montserrat text-xs font-medium"
                                  :class="canCallSmurd ? 'text-white/80 group-hover:text-white' : 'text-white/20'">Suna la SMURD</span>
                            <span v-if="!canCallSmurd" class="text-white/25 font-montserrat text-[9px]">Disponibil in {{ smurdCountdown }}</span>
                            <span v-else class="text-white/30 font-montserrat text-[9px]">Apasa pentru ajutor medical</span>
                        </div>
                    </button>

                    <!-- Respawn -->
                    <button @click="requestRespawn"
                        class="group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg border transition-all duration-150 text-left"
                        :class="canRespawn
                            ? 'bg-[#ff3251] border-[#ff3251] cursor-pointer shadow-[0_0_14px_rgba(255,50,81,0.3)] hover:shadow-[0_0_20px_rgba(255,50,81,0.5)]'
                            : 'bg-zinc-900/40 border-transparent cursor-not-allowed opacity-40'">
                        <div class="w-7 h-7 shrink-0 flex items-center justify-center rounded-md"
                             :class="canRespawn ? 'bg-white/20' : 'bg-zinc-800/40'">
                            <i class="fas fa-heart-pulse text-xs" :class="canRespawn ? 'text-white' : 'text-white/20'"></i>
                        </div>
                        <div class="flex flex-col flex-1 min-w-0">
                            <span class="font-montserrat text-xs font-medium"
                                  :class="canRespawn ? 'text-white' : 'text-white/20'">Respawn</span>
                            <span class="font-montserrat text-[9px]"
                                  :class="canRespawn ? 'text-white/60' : 'text-white/20'">{{ canRespawn ? 'Esti pregatit sa respawnezi' : 'Nu inca disponibil' }}</span>
                        </div>
                    </button>

                </div>

                <!-- Footer hint -->
                <div class="px-4 py-2.5 border-t border-white/[0.05] bg-zinc-900/30">
                    <p class="text-white/20 font-montserrat text-[9px] text-center leading-relaxed">
                        Daca ai fost victima unui <span class="text-white/40">Fail RP</span>, contacteaza staff-ul.
                    </p>
                </div>

            </div>
        </div>

    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    }
});

const mp = window.mp || { events: { add: () => {}, call: () => {} }, trigger: () => {} };

const remainingTime = ref(300);
const maxTime = ref(300);
const smurdTime = ref(150);

const minutes = computed(() => {
    const m = Math.floor(remainingTime.value / 60);
    return m < 10 ? `0${m}` : `${m}`;
});

const seconds = computed(() => {
    const s = remainingTime.value % 60;
    return s < 10 ? `0${s}` : `${s}`;
});

const progressPercentage = computed(() => {
    if (maxTime.value <= 0) return 0;
    return ((maxTime.value - remainingTime.value) / maxTime.value) * 100;
});

const canCallSmurd = computed(() => remainingTime.value <= (maxTime.value - smurdTime.value));
const canRespawn = computed(() => remainingTime.value <= 0);

// Countdown until SMURD is available
const smurdCountdown = computed(() => {
    const until = remainingTime.value - (maxTime.value - smurdTime.value);
    if (until <= 0) return '00:00';
    const m = Math.floor(until / 60);
    const s = until % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
});

let timerInterval = null;

const startTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (remainingTime.value > 0) remainingTime.value--;
        else clearInterval(timerInterval);
    }, 1000);
};

const requestRespawn = () => { if (canRespawn.value) mp.trigger('death:respawn'); };
const callSmurd = () => { if (canCallSmurd.value) mp.trigger('death:callSmurd'); };

const onShow = (data) => {
    if (typeof data === 'string') data = JSON.parse(data);
    maxTime.value = data.duration || 300;
    remainingTime.value = data.remaining || 300;
    smurdTime.value = data.smurdTime || 150;
    startTimer();
};

const onUpdate = (time) => { remainingTime.value = time; };

onMounted(() => { if (mp.events) mp.events.add('death:update', onUpdate); });

onBeforeUnmount(() => {
    if (timerInterval) clearInterval(timerInterval);
    if (mp.events) { try { mp.events.remove('death:update', onUpdate); } catch (e) {} }
});

watch(() => props.initialData, (value) => { if (value) onShow(value); }, { immediate: true });
</script>

<style scoped>
.bg-radial-death {
    background: radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.55) 100%);
}

.anim-slide-up {
    animation: slideUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
}

.animate-pulse-dot {
    animation: pulseDot 1.5s infinite cubic-bezier(0.4, 0, 0.6, 1);
}
@keyframes pulseDot {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.2; }
}
</style>
