<template>
    <Transition appear enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 scale-95 translate-y-4" enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 scale-100 translate-y-0"
        leave-to-class="opacity-0 scale-95 translate-y-4">
        <div
            class="fixed m-auto inset-0 w-[50vh] h-fit overflow-hidden rounded-3xl bg-neutral-950 flex flex-row items-center justify-between gap-1 z-[100] shadow-2xl border border-white/5">
            <div class="w-full h-full p-6 flex flex-col">
                <div class="flex flex-row w-full items-center justify-between">
                    <div class="flex flex-row items-center gap-1">
                        <span class="text-white text-2xl font-montserrat">Job</span>
                        <span class="text-red-400 text-2xl font-montserrat font-bold">{{ job.name }}</span>
                    </div>
                    <!-- Interactive ESC button (optional functionality) -->
                    <span
                        class="text-black font-extrabold rounded-xl bg-white px-2 py-1 text-sm font-montserrat cursor-pointer hover:bg-gray-200 transition-colors"
                        @click="closeUI">ESC</span>
                </div>

                <span class="text-white/50 mt-6 font-montserrat font-bold">Descrierea jobului</span>
                <span class="text-white font-montserrat font-light">{{ job.description }}</span>

                <div class="flex flex-row items-center gap-2 justify-center">
                    <div v-for="(feature, index) in job.features" :key="index"
                        class="w-[15vh] h-[10vh] flex items-center justify-center rounded-xl mt-6 transition-all bg-[#141414] group relative"
                        :class="`hover:bg-${feature.color}`">
                        <i :class="feature.icon"
                            class="text-white/10 text-6xl group-hover:text-white transition-all"></i>

                        <!-- Tooltip -->
                        <div
                            class="absolute -top-[5vh] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-10 bg-neutral-900 border border-white/10 px-3 py-2 rounded-lg shadow-xl min-w-max">
                            <span class="text-white text-xs font-montserrat font-medium whitespace-nowrap">{{
                                feature.value
                                }}</span>
                            <div
                                class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-neutral-900 border-r border-b border-white/10 rotate-45">
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col items-start mt-6 gap-1 w-full">
                    <span class="text-white font-montserrat font-extrabold">Jucatori activi:</span>
                    <span class="text-white/20 font-montserrat font-extralight text-xs">(care fac acest job
                        acum)</span>
                    <div class="flex flex-col w-full gap-2 overflow-y-auto max-h-[20vh] pr-1 custom-scrollbar">
                        <div v-for="(player, index) in job.players" :key="index"
                            class="flex flex-row justify-between bg-white/5 px-4 py-2 rounded-full w-full items-center gap-2">
                            <span class="text-white font-montserrat font-extrabold">{{ player.name }}</span>
                            <div class="flex flex-row items-center gap-1">
                                <span class="text-lime-400 font-montserrat font-bold text-xs">{{
                                    formatMoney(player.earned)
                                    }}</span>
                                <span class="text-white/20 font-montserrat font-normal text-xs">(castigati pana
                                    acum)</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="flex flex-row items-center gap-1 font-montserrat font-extrabold text-xs">
                    <!-- START/STOP BUTTONS, W-FULL FLEX-ROW -->
                    <button @click="startJob"
                        class="w-full text-white bg-[#141414] rounded-xl mt-6 transition-all py-3 hover:bg-lime-400">START</button>
                    <button @click="stopJob"
                        class="w-full text-white bg-[#141414] rounded-xl mt-6 transition-all py-3 hover:bg-red-400">STOP</button>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { formatMoney } from '../../utils/formatMoney';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    },
    playersData: {
        type: [String, Array],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const uiActive = ref(true);
let playersRefreshTimeout = null;

const job = ref({
    name: 'Pompier',
    description: 'Treaba ta ca pompier este sa mergi la incendiile raportate in oras, si sa le stingi pentru a proteja cetatenii.',
    features: [
        {
            name: 'Castiguri',
            icon: 'fas fa-dollar-sign',
            color: 'lime-400',
            value: 'Un job bine platit.',
        },
        {
            name: 'Rejucabilitate',
            icon: 'fas fa-repeat',
            color: 'cyan-400',
            value: 'Foarte rejucabil',
        },
        {
            name: 'Masina de serviciu',
            icon: 'fas fa-car',
            color: 'yellow-400',
            value: 'Ti se ofera o masina de serviciu',
        },
    ],
    players: []
});

const closeUI = () => {
    uiActive.value = false;
    if (playersRefreshTimeout) {
        clearTimeout(playersRefreshTimeout);
        playersRefreshTimeout = null;
    }
    if (window.mp) window.mp.trigger('job:ui:closed');
    emit('request-close');
};

const startJob = () => {
    if (window.mp) {
        window.mp.trigger('job:start', job.value.name);
        closeUI();
    }
};

const stopJob = () => {
    if (window.mp) {
        window.mp.trigger('job:stop');
        closeUI();
    }
};

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        closeUI();
    }
};

const applyJobData = (dataInput) => {
    try {
        const data = typeof dataInput === 'string' ? JSON.parse(dataInput) : dataInput;
        job.value = data;
        if (!job.value.players) {
            job.value.players = [];
        }
    } catch (e) {
        console.error('JobUI Parse Error', e);
    }
};

const applyPlayersData = (playersInput) => {
    try {
        const players = typeof playersInput === 'string' ? JSON.parse(playersInput) : playersInput;
        if (Array.isArray(players)) {
            job.value.players = players;
        }
    } catch (e) {
        console.error('[JobUI] Error parsing players:', e);
    }
};

watch(
    () => props.initialData,
    (data) => {
        if (data == null) return;
        applyJobData(data);
    },
    { immediate: true }
);

watch(
    () => props.playersData,
    (players) => {
        if (players == null) return;
        applyPlayersData(players);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        uiActive.value = true;
        if (playersRefreshTimeout) {
            clearTimeout(playersRefreshTimeout);
            playersRefreshTimeout = null;
        }
        if (props.initialData != null) {
            applyJobData(props.initialData);
        }
        fetchActivePlayers();
    }
);

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

// Fetch active players for this job
const fetchActivePlayers = () => {
    if (!uiActive.value || !window.mp || !job.value.name) return;

    try {
        // Request players from client
        window.mp.trigger('jobUI:requestPlayers', job.value.name);
    } catch (e) {
        console.error("Failed to fetch players:", e);
    }

    // Refresh every 3 seconds while UI is visible
    if (uiActive.value) {
        playersRefreshTimeout = setTimeout(fetchActivePlayers, 3000);
    }
};

onUnmounted(() => {
    uiActive.value = false;
    window.removeEventListener('keydown', handleKeydown);
    if (playersRefreshTimeout) {
        clearTimeout(playersRefreshTimeout);
        playersRefreshTimeout = null;
    }
});
</script>

<style scoped>
/* Minimal scrollbar to match aesthetic if list gets long */
.custom-scrollbar::-webkit-scrollbar {
    width: 0px;
    /* Invisible but scrollable */
}
</style>
