<template>
    <div class="flex flex-col gap-3">
        <!-- Stats Grid -->
        <div class="bg-[#212941] p-3 grid grid-cols-4 gap-3">
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-blue-400 text-2xl font-gilroy-bold">{{ stats.wantedCount }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">PERSOANE CĂUTATE</div>
            </div>
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-yellow-400 text-2xl font-gilroy-bold">{{ stats.activeFines }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">AMENZI ACTIVE</div>
            </div>
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-green-400 text-2xl font-gilroy-bold">{{ stats.incidentsToday }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">INCIDENTE ASTĂZI</div>
            </div>
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-red-400 text-2xl font-gilroy-bold">{{ stats.seizedVehicles }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">VEHICULE CONFISCATE</div>
            </div>
        </div>

        <!-- Personal Stats -->
        <div class="bg-[#212941] p-3 grid grid-cols-3 gap-3">
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-green-400 text-xl font-gilroy-bold">{{ stats.onlineOfficers }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">ONLINE</div>
            </div>
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-white text-xl font-gilroy-bold">{{ stats.totalOfficers }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">TOTAL OFIȚERI</div>
            </div>
            <div class="bg-[#171d2f] p-3 text-center">
                <div class="text-yellow-400 text-xl font-gilroy-bold">{{ stats.totalOfficers - stats.onlineOfficers }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular uppercase mt-1">OFFLINE</div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="flex gap-3">
            <!-- Active Personnel List -->
            <div class="flex-1 bg-[#212941] p-3">
                <div class="flex items-center justify-between mb-3">
                    <div class="text-white text-sm font-gilroy-bold uppercase">Personal Activ</div>
                    <div class="px-2 py-1 bg-[#171d2f] text-green-400 text-xs font-gilroy-bold">
                        {{ activePersonnel.length }} ONLINE
                    </div>
                </div>
                <div class="space-y-2 max-h-[400px] overflow-y-auto">
                    <div v-if="isLoading" class="text-white/40 text-xs text-center py-8">
                        Se încarcă...
                    </div>
                    <div v-else-if="activePersonnel.length === 0" class="text-white/40 text-xs text-center py-8">
                        Niciun ofițer online
                    </div>
                    <div
                        v-else
                        v-for="officer in activePersonnel"
                        :key="officer.id"
                        class="bg-[#171d2f] p-3 border-l-4 border-green-500 hover:bg-[#1e2538] transition cursor-pointer"
                    >
                        <div class="flex justify-between items-start">
                            <div>
                                <div class="text-white font-gilroy-bold text-sm">{{ officer.name }}</div>
                                <div class="text-white/60 text-xs font-gilroy-regular mt-1">
                                    {{ officer.rank }} - Badge #{{ officer.badge }}
                                </div>
                            </div>
                            <span class="text-green-400 text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                                ONLINE
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Recent Activity -->
            <div class="flex-1 bg-[#212941] p-3">
                <div class="flex items-center justify-between mb-3">
                    <div class="text-white text-sm font-gilroy-bold uppercase">Activitate Recentă</div>
                    <button
                        @click="loadDashboard"
                        class="px-2 py-1 bg-[#171d2f] hover:bg-[#1e2538] text-white/60 hover:text-white text-xs font-gilroy-bold transition uppercase"
                    >
                        <i class="fa-solid fa-refresh mr-1"></i>
                        Reîmprospătare
                    </button>
                </div>
                <div class="space-y-2 max-h-[400px] overflow-y-auto">
                    <div v-if="isLoading" class="text-white/40 text-xs text-center py-8">
                        Se încarcă...
                    </div>
                    <div v-else-if="recentActivity.length === 0" class="text-white/40 text-xs text-center py-8">
                        Nicio activitate recentă
                    </div>
                    <div
                        v-else
                        v-for="(activity, index) in recentActivity"
                        :key="index"
                        class="bg-[#171d2f] p-3 hover:bg-[#1e2538] transition"
                    >
                        <div class="flex justify-between items-start mb-2">
                            <div class="text-white text-sm font-gilroy-regular flex-1">
                                {{ activity.description }}
                            </div>
                            <span :class="getActivityTypeClass(activity.type)" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941] ml-2">
                                {{ formatActivityType(activity.type) }}
                            </span>
                        </div>
                        <div class="flex items-center gap-3 text-xs text-white/60 font-gilroy-regular">
                            <span><i class="fa-solid fa-user mr-1"></i>{{ activity.officer }}</span>
                            <span><i class="fa-solid fa-clock mr-1"></i>{{ formatTimeDetailed(activity.time) }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const stats = ref({
    wantedCount: 0,
    activeFines: 0,
    incidentsToday: 0,
    seizedVehicles: 0,
    onlineOfficers: 0,
    totalOfficers: 0
});

const recentActivity = ref([]);
const activePersonnel = ref([]);
const isLoading = ref(true);

onMounted(() => {
    console.log('[DASHBOARD] Mounted');
    loadDashboard();
    if (mp && mp.events) {
        mp.events.add('mdt:dashboard:receiveStats', handleStatsReceived);
    }
});

function loadDashboard() {
    isLoading.value = true;
    console.log('[DASHBOARD] Loading stats');
    if (mp && mp.events) {
        mp.events.call('mdt:dashboard:getStats');
    }
}

function handleStatsReceived(responseJson) {
    try {
        console.log('[DASHBOARD] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            stats.value = response.stats || stats.value;
            recentActivity.value = response.recentActivity || [];
            activePersonnel.value = response.activePersonnel || [];
            console.log('[DASHBOARD] Loaded successfully');
        }
    } catch (e) {
        console.error('[Dashboard] Error:', e);
        console.log('[DASHBOARD] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function formatTimeDetailed(timestamp) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'acum';
    if (diffMins < 60) return `${diffMins}m în urmă`;
    if (diffHours < 24) return `${diffHours}h în urmă`;

    return date.toLocaleDateString('ro-RO', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getActivityTypeClass(type) {
    const classes = {
        'FINE': 'text-yellow-400',
        'ARREST': 'text-red-400',
        'INCIDENT': 'text-green-400',
        'VEHICLE': 'text-purple-400',
        'RECORD': 'text-blue-400',
        'WARRANT': 'text-orange-400',
        'ROSTER': 'text-cyan-400'
    };
    return classes[type] || 'text-white/60';
}

function formatActivityType(type) {
    const types = {
        'FINE': 'AMENDĂ',
        'ARREST': 'ARESTARE',
        'INCIDENT': 'INCIDENT',
        'VEHICLE': 'VEHICUL',
        'RECORD': 'DOSAR',
        'WARRANT': 'MANDAT',
        'ROSTER': 'PERSONAL'
    };
    return types[type] || type;
}
</script>
