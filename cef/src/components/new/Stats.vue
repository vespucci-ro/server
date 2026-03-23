<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
            @click.self="close">
            <div class="relative w-[70vw] max-h-[85vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <!-- Header -->
                <div class="w-full px-6 py-4 bg-[#ff3251] flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <i class="fas fa-chart-bar text-white text-2xl"></i>
                        <div>
                            <h2 class="text-white font-montserrat font-bold text-xl">Player Statistics</h2>
                            <p class="text-white/80 font-montserrat text-sm" v-if="stats">Account ID: {{
                                stats.account.id }}</p>
                        </div>
                    </div>
                    <button @click="close"
                        class="text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="flex-1 overflow-y-auto p-6 custom-scrollbar" v-if="stats">
                    <!-- Account Information -->
                    <div class="mb-6">
                        <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                            <i class="fas fa-user-shield text-[#ff3251]"></i> Account Details
                        </h3>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Username</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.name }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Admin Level</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.admin }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Hours Played</p>
                                <p class="text-white font-montserrat font-semibold">{{ Math.round(stats.account.hours || 0) }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Last Login</p>
                                <p class="text-white font-montserrat font-semibold">{{
                                    formatDate(stats.account.lastlogin) }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Cash</p>
                                <p class="text-green-400 font-montserrat font-semibold">${{
                                    formatMoney(stats.account.money?.cash || 0) }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Bank</p>
                                <p class="text-blue-400 font-montserrat font-semibold">${{
                                    formatMoney(stats.account.money?.bank || 0) }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Tickets Helped</p>
                                <p class="text-yellow-400 font-montserrat font-semibold">{{ stats.account.ticketsHelped
                                    || 0 }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4" v-if="stats.account.vip && stats.account.vip.vipType">
                                <p class="text-white/40 text-xs uppercase mb-1">VIP Membership</p>
                                <p class="text-pink-400 font-montserrat font-semibold">
                                    {{ stats.account.vip.vipType.toUpperCase() }}
                                    <span class="text-white/40 text-[10px] ml-1">({{ formatVipTime(stats.account.vip.vipDuration) }})</span>
                                </p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">RGSC ID</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.rgscid }}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Character Info -->
                    <div class="mb-6" v-if="stats.account.character && stats.account.character.name">
                        <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                            <i class="fas fa-user text-[#ff3251]"></i> Character
                        </h3>
                        <div class="grid grid-cols-3 gap-4">
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Name</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.character.name }}
                                    {{ stats.account.character.surname }}</p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Age</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.character.age }}
                                </p>
                            </div>
                            <div class="bg-zinc-800/50 rounded-lg p-4">
                                <p class="text-white/40 text-xs uppercase mb-1">Gender</p>
                                <p class="text-white font-montserrat font-semibold">{{ stats.account.character.gender }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Vehicles -->
                    <div>
                        <h3 class="text-white font-montserrat font-bold text-lg mb-4 flex items-center gap-2">
                            <i class="fas fa-car text-[#ff3251]"></i> Owned Vehicles
                        </h3>
                        <div v-if="stats.vehicles.length === 0" class="text-center py-8 bg-zinc-800/30 rounded-lg">
                            <p class="text-white/50 font-montserrat">No vehicles owned.</p>
                        </div>
                        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div v-for="veh in stats.vehicles" :key="veh.id"
                                class="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50 flex justify-between items-center">
                                <div>
                                    <div class="flex items-center gap-2">
                                        <i class="fas fa-key text-white/40 text-xs"></i>
                                        <span class="text-white font-bold font-montserrat uppercase">{{ veh.model
                                            }}</span>
                                    </div>
                                    <div
                                        class="text-xs text-white/60 font-mono mt-1 bg-black/40 px-2 py-0.5 rounded inline-block">
                                        {{ veh.plate }}</div>
                                </div>
                                <div class="text-right">
                                    <div class="text-xs text-white/60 mb-1">Ref ID: {{ veh.id }}</div>
                                    <div class="text-xs font-bold"
                                        :class="veh.parked ? 'text-green-400' : 'text-red-400'">
                                        {{ veh.parked ? 'PARKED' : 'OUT' }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
                <!-- Footer -->
                <div class="w-full px-6 py-4 bg-zinc-800/50 border-t border-zinc-700/50 flex justify-end">
                    <div class="text-white/40 font-montserrat text-xs">
                        Press <span class="text-[#ff3251] font-bold">ESC</span> to close
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    }
});

const emit = defineEmits(['request-close']);

const stats = ref(null);

const formatMoney = (val) => val.toLocaleString();
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
};

const formatVipTime = (timestamp) => {
    if (!timestamp || timestamp <= Date.now()) return 'Expirat';
    const diff = timestamp - Date.now();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}z ${hours}h ramase`;
    if (hours > 0) return `${hours}h ${minutes}m ramase`;
    return `${minutes}m ramase`;
};

const open = (dataJson) => {
    try {
        stats.value = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
    } catch (e) {
        console.error("Failed to parse stats data", e);
    }
};

const close = () => {
    stats.value = null;
    emit('request-close');
    if (window.mp) {
        window.mp.trigger('stats:close');
    }
};

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        close();
    }
};

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});

watch(
    () => props.initialData,
    (value) => {
        if (value) {
            open(value);
        }
    },
    { immediate: true }
);
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 3px;
}
</style>
