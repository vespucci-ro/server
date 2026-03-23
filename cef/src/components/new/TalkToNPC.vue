<template>
    <Transition name="vignette">
        <div class="w-screen h-screen fixed top-0 left-0 z-[101] pointer-events-none npc-vignette">

            <!-- Top-left: NPC Identity -->
            <div class="absolute top-10 left-10 pointer-events-auto anim-slide-left">
                <div class="flex items-start gap-3">
                    <div class="flex flex-col gap-1 mt-1">
                        <div class="w-0.5 rounded-full bg-[#ff3251] anim-bar-grow" style="height:20px"></div>
                        <div class="w-0.5 rounded-full bg-[#ff3251]/30 anim-bar-grow"
                            style="height:8px; animation-delay:0.08s"></div>
                    </div>
                    <div>
                        <p class="text-white/40 font-montserrat text-[10px] uppercase tracking-[0.2em] mb-1 anim-fade-up"
                            style="animation-delay:0.05s">Vorbesti cu</p>
                        <h1 class="text-white font-montserrat text-4xl font-bold leading-none tracking-tight anim-fade-up"
                            style="animation-delay:0.1s">{{ npcName }}</h1>
                        <p class="text-white/50 font-montserrat text-sm mt-2 max-w-xs leading-relaxed anim-fade-up"
                            style="animation-delay:0.17s">{{ npcDescription }}</p>
                    </div>
                </div>
            </div>

            <!-- Right: Actions panel -->
            <div class="absolute right-[40vh] top-1/2 -translate-y-1/2 pointer-events-auto anim-slide-right">
                <div class="w-64 bg-zinc-950 border border-white/[0.06] rounded-xl overflow-hidden shadow-2xl">

                    <!-- Panel header -->
                    <div class="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.06] bg-zinc-950/50">
                        <div class="w-1.5 h-1.5 rounded-full bg-[#ff3251] anim-dot-pop"></div>
                        <span
                            class="text-white/40 font-montserrat text-[10px] uppercase tracking-[0.18em]">Optiuni</span>
                        <span class="ml-auto text-white/20 font-montserrat text-[10px]">{{ npcButtons.length }}</span>
                    </div>

                    <!-- Buttons -->
                    <div class="p-3 flex flex-col gap-1.5">
                        <button v-for="(btn, index) in npcButtons" :key="index" @click="handleNpcButtonClick(btn.id)"
                            class="npc-btn group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg border border-transparent bg-zinc-800/40 hover:bg-[#ff3251]/10 hover:border-[#ff3251]/25 transition-all duration-200 cursor-pointer text-left anim-btn-in"
                            :style="{ animationDelay: `${0.2 + index * 0.07}s` }">
                            <div
                                class="w-8 h-8 shrink-0 flex items-center justify-center rounded-md bg-zinc-700/60 group-hover:bg-[#ff3251]/20 border border-white/5 group-hover:border-[#ff3251]/20 transition-all duration-200">
                                <i
                                    :class="[btn.icon || 'fas fa-comment', 'text-white/50 group-hover:text-[#ff3251] text-xs transition-colors duration-200']"></i>
                            </div>
                            <div class="flex flex-col flex-1 min-w-0 gap-0.5">
                                <span
                                    class="text-white/80 group-hover:text-white font-montserrat text-xs font-medium tracking-wide truncate transition-colors duration-200">{{
                                        btn.text }}</span>
                                <span class="text-white/25 font-montserrat text-[9px]">Apasa pentru a
                                    interactiona</span>
                            </div>
                            <i
                                class="fas fa-chevron-right text-white/10 group-hover:text-[#ff3251]/50 text-[9px] shrink-0 transition-all duration-200 group-hover:translate-x-0.5"></i>
                        </button>
                    </div>

                    <!-- Footer ESC hint -->
                    <div class="px-4 py-2.5 border-t border-white/[0.06] bg-zinc-950/30 flex items-center justify-center gap-2 anim-fade-up"
                        :style="{ animationDelay: `${0.25 + npcButtons.length * 0.07}s` }">
                        <kbd
                            class="inline-flex items-center bg-zinc-800 border border-white/10 rounded px-1.5 py-0.5 text-white/30 font-montserrat text-[9px] tracking-wide">ESC</kbd>
                        <span class="text-white/25 font-montserrat text-[9px]">pentru a inchide</span>
                    </div>

                </div>
            </div>

            <!-- Bottom-left: subtle interaction hint -->
            <div class="absolute bottom-8 left-10 pointer-events-none anim-fade-up" style="animation-delay:0.35s">
                <div class="flex items-center gap-2">
                    <div class="w-5 h-px bg-[#ff3251]/40"></div>
                    <span class="text-white/20 font-montserrat text-[9px] uppercase tracking-[0.2em]">Apasa ESC pentru a
                        pleca</span>
                </div>
            </div>

        </div>
    </Transition>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);
const mp = window.mp;

const npcId = ref(0);
const npcName = ref('NPC');
const npcDescription = ref('Vorbeste cu NPC-ul pentru ajutor');
const npcButtons = ref([]);

const applyNpcData = (dataInput) => {
    try {
        const data = typeof dataInput === 'string' ? JSON.parse(dataInput) : dataInput;
        if (!data) return;

        npcId.value = Number(data.id || 0);
        npcName.value = String(data.name || 'NPC');
        npcDescription.value = String(data.description || 'Vorbeste cu NPC-ul pentru ajutor');

        const buttonsInput = data.buttons;
        if (typeof buttonsInput === 'string') {
            npcButtons.value = JSON.parse(buttonsInput) || [];
        } else {
            npcButtons.value = Array.isArray(buttonsInput) ? buttonsInput : [];
        }
    } catch (error) {
        console.error('[TalkToNPC] Failed to parse data', error);
        npcButtons.value = [];
    }
};

const closeNpcDialog = () => {
    if (mp) mp.trigger('talktonpc:close');
    emit('request-close');
};

const handleNpcButtonClick = (buttonId) => {
    if (mp) mp.trigger('talktonpc:buttonClick', npcId.value, buttonId);
    emit('request-close');
};

const handleKeydown = (event) => {
    if (event.key === 'Escape') closeNpcDialog();
};

watch(() => props.initialData, (data) => {
    if (data == null) return;
    applyNpcData(data);
}, { immediate: true });

watch(() => props.openNonce, () => {
    if (props.initialData == null) return;
    applyNpcData(props.initialData);
});

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<style scoped>
/* Vignette background */
.npc-vignette {
    background: radial-gradient(ellipse at 50% 55%, transparent 28%, rgba(0, 0, 0, 0.82) 72%);
}

/* Vue <Transition> — full overlay fade */
.vignette-enter-active {
    transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.vignette-leave-active {
    transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.vignette-enter-from,
.vignette-leave-to {
    opacity: 0;
}

/* NPC identity block — slides in from left */
.anim-slide-left {
    animation: slideInLeft 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes slideInLeft {
    from {
        opacity: 0;
        transform: translateX(-28px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

/* Actions panel — slides in from the right, respects -translate-y-1/2 */
.anim-slide-right {
    animation: slideInRight 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes slideInRight {
    from {
        opacity: 0;
        transform: translateY(-50%) translateX(28px);
    }

    to {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
    }
}

/* Accent bars grow downward from top */
.anim-bar-grow {
    animation: barGrow 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
    transform-origin: top center;
}

@keyframes barGrow {
    from {
        opacity: 0;
        transform: scaleY(0);
    }

    to {
        opacity: 1;
        transform: scaleY(1);
    }
}

/* Generic fade + subtle rise */
.anim-fade-up {
    animation: fadeUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes fadeUp {
    from {
        opacity: 0;
        transform: translateY(8px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Dot bounces in */
.anim-dot-pop {
    animation: dotPop 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    animation-delay: 0.15s;
}

@keyframes dotPop {
    from {
        opacity: 0;
        transform: scale(0);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

/* Each button fades + rises, delay applied inline */
.anim-btn-in {
    animation: fadeUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
    opacity: 0;
}

/* Button press */
.npc-btn:active {
    transform: scale(0.97);
    transition: transform 0.1s ease;
}
</style>
