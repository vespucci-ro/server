<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/0 flex items-center justify-center select-none"
            @click.self="close">
            <!-- Main Container -->
            <div class="relative w-[60vw] max-h-[80vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden"
                @mouseenter="handleMouseEnter" @mousemove="handleMouseEnter" @scroll="handleScroll">
                <!-- Header -->
                <div
                    class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                    <div class="z-[2] flex flex-row items-center gap-3">
                        <i class="fas fa-users text-white text-2xl"></i>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-bold text-xl">Player List</span>
                            <span class="text-white/80 font-montserrat font-light text-sm">{{ onlinePlayers.length }}
                                players online</span>
                        </div>
                    </div>
                    <button @click="close"
                        class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- Search Bar -->
                <div class="w-full px-6 py-4 bg-zinc-800/50">
                    <div class="relative">
                        <input v-model="searchQuery" type="text" placeholder="Search by name, ID, or faction..."
                            class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 pl-10 outline-none font-montserrat text-sm placeholder:text-white/30 focus:ring-2 focus:ring-[#ff3251]/50 transition-all">
                        <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm"></i>
                    </div>
                </div>

                <!-- Player List -->
                <div class="flex-1 overflow-y-auto px-6 py-4">
                    <div v-if="filteredPlayers.length === 0" class="text-center py-12">
                        <i class="fas fa-user-slash text-white/20 text-6xl mb-4"></i>
                        <p class="text-white/50 font-montserrat text-lg">No players found</p>
                    </div>

                    <div v-else class="grid grid-cols-1 gap-3">
                        <div v-for="player in filteredPlayers" :key="player.id" @click="viewPlayerDetails(player.id)"
                            :class="[
                                'bg-zinc-800/50 hover:bg-zinc-800 rounded-lg p-4 transition-all duration-200 border border-zinc-700/50 hover:border-[#ff3251]/30',
                                canViewDetails ? 'cursor-pointer' : ''
                            ]">
                            <div class="flex flex-row items-center justify-between">
                                <!-- Player Info -->
                                <div class="flex flex-row items-center gap-4 flex-1">
                                    <!-- Avatar/ID Circle -->
                                    <div
                                        class="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff3251] to-[#ff3251]/60 flex items-center justify-center">
                                        <span class="text-white font-montserrat font-bold text-lg">{{ player.id
                                        }}</span>
                                    </div>

                                    <!-- Name & Faction -->
                                    <div class="flex flex-col flex-1">
                                        <div class="flex flex-row items-center gap-2">
                                            <span class="text-white font-montserrat font-semibold text-base">{{
                                                player.name }}</span>
                                            <span v-if="player.isAdmin"
                                                class="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/40 rounded text-yellow-400 text-xs font-montserrat font-medium">
                                                ADMIN
                                            </span>
                                        </div>
                                        <div class="flex flex-row items-center gap-2 mt-1">
                                            <i class="fas fa-id-badge text-white/40 text-xs"></i>
                                            <span class="text-white/60 font-montserrat text-sm">ID: {{ player.id
                                            }}</span>
                                            <span v-if="player.faction" class="text-white/40">•</span>
                                            <i v-if="player.faction" class="fas fa-building text-[#ff3251] text-xs"></i>
                                            <span v-if="player.faction"
                                                class="text-[#ff3251] font-montserrat text-sm font-medium">{{
                                                    player.faction }}</span>
                                            <span v-else class="text-white/40 font-montserrat text-sm italic">No
                                                Faction</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Admin Actions & Status -->
                                <div class="flex items-center gap-2">
                                    <!-- Admin Actions -->
                                    <div v-if="canShowAdminActions" class="flex items-center gap-1 mr-2">
                                        <button @click.stop="executeAdminAction('tpto', player.id)"
                                            class="px-2 py-1.5 bg-[#ff3251]/10 hover:bg-[#ff3251]/20 border border-[#ff3251]/30 hover:border-[#ff3251]/50 rounded transition-all group relative"
                                            title="TP to Player">
                                            <i class="fas fa-location-arrow text-[#ff3251] text-xs"></i>
                                            <span
                                                class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                                TP to Player
                                            </span>
                                        </button>
                                        <button @click.stop="executeAdminAction('tptome', player.id)"
                                            class="px-2 py-1.5 bg-[#ff3251]/10 hover:bg-[#ff3251]/20 border border-[#ff3251]/30 hover:border-[#ff3251]/50 rounded transition-all group relative"
                                            title="TP to Me">
                                            <i class="fas fa-hand-point-up text-[#ff3251] text-xs"></i>
                                            <span
                                                class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                                TP to Me
                                            </span>
                                        </button>
                                    </div>

                                    <!-- Online Status -->
                                    <div class="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-md">
                                        <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                        <span class="text-green-400 font-montserrat text-xs font-medium">ONLINE</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer Stats -->
                <div class="w-full px-6 py-4 bg-zinc-800/50 border-t border-zinc-700/50">
                    <div class="flex flex-row items-center justify-between">
                        <div class="flex flex-row items-center gap-6">
                            <div class="flex flex-col">
                                <span class="text-white/40 font-montserrat text-xs uppercase">Total Players</span>
                                <span class="text-white font-montserrat font-bold text-lg">{{ onlinePlayers.length
                                }}</span>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-white/40 font-montserrat text-xs uppercase">In Factions</span>
                                <span class="text-[#ff3251] font-montserrat font-bold text-lg">{{
                                    playersInFactions }}</span>
                            </div>
                        </div>
                        <div class="text-white/40 font-montserrat text-xs">
                            Press <span class="text-[#ff3251] font-bold">F4</span> to close
                        </div>
                    </div>
                </div>
            </div>

            <!-- Player Details Modal -->
            <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="showPlayerDetails && playerDetails"
                    class="absolute inset-0 bg-black/60 flex items-center justify-center z-10"
                    @click.self="closePlayerDetails">
                    <div class="w-[70vw] max-h-[85vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                        <!-- Header -->
                        <div class="w-full px-6 py-4 bg-[#ff3251] flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <i class="fas fa-user-circle text-white text-2xl"></i>
                                <div>
                                    <h2 class="text-white font-montserrat font-bold text-xl">Player Details</h2>
                                    <p class="text-white/80 font-montserrat text-sm">ID: {{ playerDetails.id }}</p>
                                </div>
                            </div>
                            <button @click="closePlayerDetails"
                                class="text-white hover:text-white/70 transition-colors text-xl">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>

                        <!-- Content -->
                        <div class="flex-1 overflow-y-auto p-6">
                            <!-- Account Information -->
                            <div class="mb-6">
                                <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                                    <i class="fas fa-info-circle text-[#ff3251]"></i>
                                    Account Information
                                </h3>
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Name</p>
                                        <p class="text-white font-montserrat font-semibold">{{ playerDetails.name }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Database ID</p>
                                        <p class="text-white font-montserrat font-semibold">{{ playerDetails.id }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Admin Level</p>
                                        <p class="text-white font-montserrat font-semibold">{{ playerDetails.admin }}
                                        </p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Hours Played</p>
                                        <p class="text-white font-montserrat font-semibold">{{ Math.round(playerDetails.hours || 0) }}
                                        </p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Cash</p>
                                        <p class="text-green-400 font-montserrat font-semibold">${{
                                            formatMoney(playerDetails.money?.cash || 0) }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Bank</p>
                                        <p class="text-blue-400 font-montserrat font-semibold">${{
                                            formatMoney(playerDetails.money?.bank || 0) }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Last Login</p>
                                        <p class="text-white font-montserrat font-semibold">{{
                                            formatDate(playerDetails.lastlogin) }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Jailed</p>
                                        <p :class="playerDetails.jailed?.checkpoints > 0 ? 'text-red-400' : 'text-green-400'"
                                            class="font-montserrat font-semibold">
                                            {{ playerDetails.jailed?.checkpoints > 0 ? `Yes
                                            (${playerDetails.jailed.checkpoints} CPs)` : 'No' }}
                                        </p>
                                    </div>
                                    <div v-if="playerDetails.admin > 0" class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Tickets Helped</p>
                                        <p class="text-yellow-400 font-montserrat font-semibold">{{
                                            playerDetails.ticketsHelped || 0 }}</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Character Information -->
                            <div class="mb-6" v-if="playerDetails.character">
                                <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                                    <i class="fas fa-user text-[#ff3251]"></i>
                                    Character Information
                                </h3>
                                <div class="grid grid-cols-3 gap-4">
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Full Name</p>
                                        <p class="text-white font-montserrat font-semibold">{{
                                            playerDetails.character.name }} {{ playerDetails.character.surname }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Age</p>
                                        <p class="text-white font-montserrat font-semibold">{{
                                            playerDetails.character.age }}</p>
                                    </div>
                                    <div class="bg-zinc-800/50 rounded-lg p-4">
                                        <p class="text-white/40 text-xs uppercase mb-1">Gender</p>
                                        <p class="text-white font-montserrat font-semibold">{{
                                            playerDetails.character.gender }}</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Punishment History -->
                            <div v-if="playerDetails.punishments && playerDetails.punishments.length > 0">
                                <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                                    <i class="fas fa-gavel text-red-500"></i>
                                    Punishment History
                                </h3>
                                <div class="space-y-3">
                                    <div v-for="(punishment, index) in playerDetails.punishments" :key="index"
                                        class="bg-zinc-800/50 rounded-lg p-4 border-l-4 border-red-500">
                                        <div class="flex items-start justify-between mb-2">
                                            <div class="flex items-center gap-2">
                                                <span
                                                    class="px-2 py-1 bg-red-500/20 border border-red-500/40 rounded text-red-400 text-xs font-montserrat font-bold uppercase">
                                                    {{ punishment.type }}
                                                </span>
                                                <span class="text-white/60 text-xs font-montserrat">
                                                    {{ formatDate(punishment.timestamp) }}
                                                </span>
                                            </div>
                                        </div>
                                        <div class="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <p class="text-white/40 text-xs uppercase mb-1">Issued By</p>
                                                <p class="text-white font-montserrat">{{ punishment.jailedBy }} (Level
                                                    {{ punishment.jailedByLevel }})</p>
                                            </div>
                                            <div v-if="punishment.checkpointsCount">
                                                <p class="text-white/40 text-xs uppercase mb-1">Checkpoints</p>
                                                <p class="text-white font-montserrat">{{ punishment.checkpointsCount }}
                                                </p>
                                            </div>
                                            <div class="col-span-2">
                                                <p class="text-white/40 text-xs uppercase mb-1">Reason</p>
                                                <p class="text-white font-montserrat">{{ punishment.reason }}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div v-else>
                                <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                                    <i class="fas fa-gavel text-green-500"></i>
                                    Punishment History
                                </h3>
                                <div class="bg-zinc-800/50 rounded-lg p-6 text-center">
                                    <i class="fas fa-check-circle text-green-500 text-4xl mb-2"></i>
                                    <p class="text-white/60 font-montserrat">No punishments on record</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
    initialData?: string | null;
}>();

const emit = defineEmits(['request-close']);

interface Player {
    id: number;
    name: string;
    faction: string | null;
    isAdmin: boolean;
}

const searchQuery = ref('');
const onlinePlayers = ref<Player[]>([]);
const adminLevel = ref(0);
const visible = ref(true);
const showPlayerDetails = ref(false);
const playerDetails = ref<any>(null);
let autoCloseTimer: ReturnType<typeof setTimeout> | null = null;
const AUTO_CLOSE_DELAY = 5000; // 5 seconds

const filteredPlayers = computed(() => {
    if (!searchQuery.value) return onlinePlayers.value;

    const query = searchQuery.value.toLowerCase();
    return onlinePlayers.value.filter(player =>
        player.name.toLowerCase().includes(query) ||
        player.id.toString().includes(query) ||
        (player.faction && player.faction.toLowerCase().includes(query))
    );
});

const playersInFactions = computed(() => {
    return onlinePlayers.value.filter(p => p.faction).length;
});

const canShowAdminActions = computed(() => {
    return adminLevel.value >= 1; // Minimum admin level 1 for actions
});

const canViewDetails = computed(() => {
    return adminLevel.value >= 5; // Minimum admin level 5 for viewing details
});

const formatMoney = (amount: number): string => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('ro-RO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const viewPlayerDetails = (playerId: number) => {
    if (!canViewDetails.value) return;

    // Clear auto-close timer when viewing details
    if (autoCloseTimer) {
        clearTimeout(autoCloseTimer);
        autoCloseTimer = null;
    }

    // Request player details from server
    if (window.mp) {
        window.mp.trigger('playerlist:requestDetails', playerId);
    }
};

const closePlayerDetails = () => {
    showPlayerDetails.value = false;
    playerDetails.value = null;

    // Restart auto-close timer after closing details
    resetAutoCloseTimer();
};

const resetAutoCloseTimer = () => {
    // Clear existing timer
    if (autoCloseTimer) {
        clearTimeout(autoCloseTimer);
        autoCloseTimer = null;
    }

    // Don't start timer if player details modal is open
    if (showPlayerDetails.value) {
        return;
    }

    // Start new timer if visible
    if (visible.value) {
        autoCloseTimer = setTimeout(() => {
            close();
        }, AUTO_CLOSE_DELAY);
    }
};

const open = (dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);
        onlinePlayers.value = data.players || [];
        adminLevel.value = data.adminLevel || 0;
        visible.value = true;
        resetAutoCloseTimer();
    } catch (e) {
        console.error('[PlayerList] Failed to parse data:', e);
    }
};

const close = () => {
    // Clear timer
    if (autoCloseTimer) {
        clearTimeout(autoCloseTimer);
        autoCloseTimer = null;
    }

    searchQuery.value = '';
    showPlayerDetails.value = false;
    playerDetails.value = null;
    emit('request-close');
    if (window.mp) {
        window.mp.trigger('playerlist:close');
    }
};

// Reset timer when search query changes (user is typing)
watch(searchQuery, () => {
    resetAutoCloseTimer();
});

// Execute admin action
const executeAdminAction = (action: string, targetId: number) => {
    if (window.mp) {
        window.mp.trigger('playerlist:adminAction', action, targetId);
    }
};

// ESC key listener
const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && visible.value) {
        if (showPlayerDetails.value) {
            closePlayerDetails();
        } else {
            close();
        }
    }
};

// Mouse enter handler - reset timer when mouse enters the list
const handleMouseEnter = () => {
    resetAutoCloseTimer();
};

// Scroll handler - reset timer when user scrolls
const handleScroll = () => {
    resetAutoCloseTimer();
};

const onShowDetails = (detailsJson: string) => {
    try {
        playerDetails.value = JSON.parse(detailsJson);
        showPlayerDetails.value = true;
    } catch (e) {
        console.error('[PlayerList] Failed to parse player details:', e);
    }
};

onMounted(() => {
    document.addEventListener('keydown', handleKeydown);
    if (window.mp) {
        window.mp.events.add('playerlist:showDetails', onShowDetails);
    }
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
    if (window.mp) {
        window.mp.events.remove('playerlist:showDetails', onShowDetails);
    }

    if (autoCloseTimer) {
        clearTimeout(autoCloseTimer);
        autoCloseTimer = null;
    }
});

watch(
    () => props.initialData,
    (value) => {
        if (typeof value === 'string' && value.length > 0) {
            open(value);
        }
    },
    { immediate: true }
);
</script>

<style scoped>
/* Custom scrollbar */
::-webkit-scrollbar {
    width: 8px;
}

::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
}

::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #e02248;
}
</style>
