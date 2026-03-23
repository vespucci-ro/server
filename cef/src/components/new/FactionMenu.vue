<template>
    <div
        class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/0 flex items-center justify-center select-none"
        @click.self="close">
        <div class="relative w-[70vw] h-[80vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div
                class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                <div class="z-[2] flex flex-row items-center gap-3">
                    <i class="fas fa-shield-alt text-white text-2xl"></i>
                    <div class="flex flex-col">
                        <span class="text-white font-montserrat font-bold text-xl">{{ factionName || 'FACTION' }}</span>
                        <span class="text-white/80 font-montserrat font-light text-sm">{{ factionType === 'police' ?
                            'Law Enforcement' : 'Organization' }}</span>
                    </div>
                </div>
                <button @click="close"
                    class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="flex flex-1 overflow-hidden">
                <!-- Sidebar -->
                <div class="w-64 bg-zinc-950 flex flex-col p-4 border-r border-zinc-800">
                    <div class="flex flex-col gap-2">
                        <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
                            class="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200" :class="activeTab === tab.id
                                ? 'bg-[#ff3251] text-white shadow-lg shadow-[#ff3251]/20'
                                : 'text-white/50 hover:bg-white/5 hover:text-white'">
                            <i :class="[tab.icon, 'text-lg w-6 text-center']"></i>
                            <span class="font-montserrat font-semibold text-sm">{{ tab.name }}</span>
                        </button>
                    </div>

                    <div class="mt-auto pt-4 border-t border-zinc-800">
                        <div class="flex items-center gap-3 px-2">
                            <div
                                class="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff3251] to-[#ff3251]/60 flex items-center justify-center text-white font-bold">
                                {{ myRankName.charAt(0) }}
                            </div>
                            <div class="flex flex-col overflow-hidden">
                                <span class="text-white font-montserrat font-semibold text-sm truncate">{{ myRankName
                                    }}</span>
                                <span class="text-white/40 font-montserrat text-xs uppercase">{{ isBoss ? 'Leader' :
                                    'Member' }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Content Area -->
                <div class="flex-1 bg-zinc-900 overflow-y-auto p-8 relative">
                    <!-- Dashboard -->
                    <div v-if="activeTab === 'dashboard'" class="flex flex-col gap-6">
                        <div class="grid grid-cols-4 gap-4">
                            <div class="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                <div class="flex items-center gap-3 mb-2">
                                    <div
                                        class="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                        <i class="fas fa-users"></i>
                                    </div>
                                    <span class="text-white/50 font-montserrat font-semibold text-xs uppercase">Total
                                        Members</span>
                                </div>
                                <span class="text-white font-montserrat font-bold text-3xl">{{ factionMembers.length
                                    }}</span>
                            </div>
                            <div class="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                <div class="flex items-center gap-3 mb-2">
                                    <div
                                        class="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                                        <i class="fas fa-car"></i>
                                    </div>
                                    <span class="text-white/50 font-montserrat font-semibold text-xs uppercase">Fleet
                                        Size</span>
                                </div>
                                <span class="text-white font-montserrat font-bold text-3xl">{{ factionVehicles.length
                                    }}</span>
                            </div>
                            <div class="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                <div class="flex items-center gap-3 mb-2">
                                    <div
                                        class="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                                        <i class="fas fa-layer-group"></i>
                                    </div>
                                    <span class="text-white/50 font-montserrat font-semibold text-xs uppercase">Ranks</span>
                                </div>
                                <span class="text-white font-montserrat font-bold text-3xl">{{ factionRanks.length
                                    }}</span>
                            </div>
                            <div class="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                <div class="flex items-center gap-3 mb-2">
                                    <div
                                        class="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                                        <i class="fas fa-signal"></i>
                                    </div>
                                    <span
                                        class="text-white/50 font-montserrat font-semibold text-xs uppercase">Status</span>
                                </div>
                                <span class="text-green-500 font-montserrat font-bold text-lg">Operational</span>
                            </div>
                        </div>

                        <div class="grid grid-cols-3 gap-6">
                            <div class="col-span-2 bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                <div class="flex items-center justify-between mb-6">
                                    <h3 class="text-white font-montserrat font-bold text-lg">Recent Activity</h3>
                                    <button @click="activeTab = 'logs'"
                                        class="text-[#ff3251] text-xs font-montserrat font-semibold hover:text-[#ff3251]/80">View
                                        All</button>
                                </div>
                                <div class="space-y-3">
                                    <div v-for="(log, idx) in factionLogs.slice(0, 5)" :key="idx"
                                        class="flex items-start gap-4 p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50">
                                        <div class="flex flex-col min-w-[100px]">
                                            <span class="text-white/30 text-xs font-mono">{{ formatDate(log.time)
                                                }}</span>
                                        </div>
                                        <p class="text-white/80 font-montserrat text-sm">{{ log.text }}</p>
                                    </div>
                                    <div v-if="factionLogs.length === 0"
                                        class="text-center py-8 text-white/30 font-montserrat text-sm">No recent
                                        activity</div>
                                </div>
                            </div>

                            <div class="col-span-1 flex flex-col gap-4">
                                <div class="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50">
                                    <h3 class="text-white font-montserrat font-bold text-lg mb-2">Quick Invite</h3>
                                    <p class="text-white/40 text-xs font-montserrat mb-4">Enter player ID to send invite
                                    </p>
                                    <div class="flex gap-2">
                                        <input v-model="inviteTargetId" type="text" placeholder="ID"
                                            class="w-20 bg-zinc-900 border border-zinc-700/50 rounded-lg px-3 py-2 text-white text-center font-mono outline-none focus:border-[#ff3251]/50 focus:ring-1 focus:ring-[#ff3251]/50 text-sm">
                                        <button @click="inviteMember"
                                            class="flex-1 bg-[#ff3251] hover:bg-[#ff3251]/90 text-white font-montserrat font-bold text-sm rounded-lg transition-colors">
                                            Invite
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Employees -->
                    <div v-else-if="activeTab === 'employees'" class="flex flex-col h-full">
                        <h2 class="text-white font-montserrat font-bold text-2xl mb-6">Employees</h2>
                        <div
                            class="flex-1 overflow-y-auto bg-zinc-800/30 rounded-xl border border-zinc-700/30 overflow-hidden">
                            <table class="w-full text-left">
                                <thead class="bg-zinc-800/80 sticky top-0 z-10">
                                    <tr>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider">
                                            Name</th>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider">
                                            Rank</th>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider text-right">
                                            Actions</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-zinc-700/30">
                                    <tr v-for="member in factionMembers" :key="member.id"
                                        class="hover:bg-white/5 transition-colors">
                                        <td class="py-4 px-6">
                                            <div class="flex items-center gap-3">
                                                <div
                                                    class="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-white/50 text-xs">
                                                    {{ member.name.charAt(0) }}
                                                </div>
                                                <span class="text-white font-montserrat font-semibold text-sm">{{
                                                    member.name }}</span>
                                            </div>
                                        </td>
                                        <td class="py-4 px-6">
                                            <span
                                                class="px-2 py-1 bg-zinc-700/50 rounded text-white/70 font-montserrat text-xs font-medium border border-zinc-600/30">
                                                {{ member.rankName || member.rank?.name || 'Unknown' }}
                                            </span>
                                        </td>
                                        <td class="py-4 px-6 text-right">
                                            <div v-if="isBoss && member.id !== myId" class="flex justify-end gap-2">
                                                <button @click="promote(member)"
                                                    class="w-8 h-8 rounded bg-green-500/10 hover:bg-green-500/20 text-green-500 flex items-center justify-center transition-colors"
                                                    title="Promote">
                                                    <i class="fas fa-chevron-up text-xs"></i>
                                                </button>
                                                <button @click="demote(member)"
                                                    class="w-8 h-8 rounded bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 flex items-center justify-center transition-colors"
                                                    title="Demote">
                                                    <i class="fas fa-chevron-down text-xs"></i>
                                                </button>
                                                <button @click="kick(member)"
                                                    class="w-8 h-8 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors"
                                                    title="Kick">
                                                    <i class="fas fa-user-minus text-xs"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Garage -->
                    <div v-else-if="activeTab === 'garage'" class="flex flex-col h-full">
                        <h2 class="text-white font-montserrat font-bold text-2xl mb-6">Garage Management</h2>
                        <div
                            class="flex-1 overflow-y-auto bg-zinc-800/30 rounded-xl border border-zinc-700/30 overflow-hidden">
                            <table class="w-full text-left">
                                <thead class="bg-zinc-800/80 sticky top-0 z-10">
                                    <tr>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider">
                                            Model</th>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider">
                                            Plate</th>
                                        <th
                                            class="py-4 px-6 text-white/40 font-montserrat font-bold text-xs uppercase tracking-wider w-64">
                                            Minimum Rank</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-zinc-700/30">
                                    <tr v-for="(veh, idx) in factionVehicles" :key="idx"
                                        class="hover:bg-white/5 transition-colors">
                                        <td class="py-4 px-6 text-white font-montserrat font-bold text-sm uppercase">{{
                                            veh.model }}</td>
                                        <td class="py-4 px-6 text-white/70 font-mono text-sm">{{ veh.numberPlate ||
                                            'N/A' }}</td>
                                        <td class="py-4 px-6">
                                            <Dropdown :modelValue="veh.minRank || 0" :options="rankOptions"
                                                :disabled="!isBoss" @change="updateVehicleRank(idx, $event)" />
                                        </td>
                                    </tr>
                                    <tr v-if="factionVehicles.length === 0">
                                        <td colspan="3"
                                            class="py-12 text-center text-white/30 font-montserrat text-sm">No vehicles
                                            assigned.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Ranks -->
                    <div v-else-if="activeTab === 'ranks'" class="flex flex-col h-full">
                        <h2 class="text-white font-montserrat font-bold text-2xl mb-6">Rank Configuration</h2>
                        <div class="grid grid-cols-1 gap-4">
                            <div v-for="rank in factionRanks" :key="rank.id"
                                class="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 flex items-center justify-between">
                                <div class="flex items-center gap-4">
                                    <div
                                        class="w-10 h-10 rounded-lg bg-zinc-700/50 flex items-center justify-center font-bold text-white/50">
                                        {{ rank.id }}
                                    </div>
                                    <span class="text-white font-montserrat font-bold text-lg">{{ rank.name }}</span>
                                </div>
                                <div v-if="rank.isBoss"
                                    class="px-3 py-1 bg-yellow-500/20 border border-yellow-500/40 rounded text-yellow-500 text-xs font-montserrat font-bold uppercase">
                                    Leader
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Logs -->
                    <div v-else-if="activeTab === 'logs'" class="flex flex-col h-full">
                        <h2 class="text-white font-montserrat font-bold text-2xl mb-6">Audit Logs</h2>
                        <div class="flex-1 overflow-y-auto space-y-3 pr-2">
                            <div v-for="(log, idx) in factionLogs" :key="idx"
                                class="flex gap-4 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 items-start">
                                <div
                                    class="w-10 h-10 rounded-full bg-indigo-500/10 flex-shrink-0 flex items-center justify-center text-indigo-400 mt-1">
                                    <i class="fas fa-history"></i>
                                </div>
                                <div class="flex flex-col gap-1">
                                    <span class="text-white/40 text-xs font-mono">{{ formatDate(log.time) }}</span>
                                    <p class="text-white font-montserrat text-sm leading-relaxed">{{ log.text }}</p>
                                </div>
                            </div>
                            <div v-if="factionLogs.length === 0"
                                class="text-center py-12 text-white/30 font-montserrat text-sm">No history available.
                            </div>
                        </div>
                    </div>

                     <!-- Settings -->
                    <div v-else-if="activeTab === 'settings'" class="flex flex-col h-full justify-center items-center">
                         <i class="fas fa-cogs text-6xl text-zinc-800 mb-4"></i>
                         <h3 class="text-white font-montserrat font-bold text-xl">Settings</h3>
                         <p class="text-white/40 font-montserrat text-sm mt-2">Configuration options coming soon.</p>
                    </div>

                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import Dropdown from './Dropdown.vue';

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

const activeTab = ref('dashboard');
const factionId = ref(0);
const factionName = ref('Police Department');
const factionType = ref('police');
const factionMembers = ref([]);
const factionRanks = ref([]);
const factionVehicles = ref([]);
const factionLogs = ref([]);
const myRankName = ref('Officer');
const myId = ref(0);
const isBoss = ref(false);
const inviteTargetId = ref('');

const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: 'fas fa-chart-pie' },
    { id: 'employees', name: 'Employees', icon: 'fas fa-users' },
    { id: 'garage', name: 'Fleet Management', icon: 'fas fa-car' },
    { id: 'ranks', name: 'Ranks', icon: 'fas fa-list-ol' },
    { id: 'logs', name: 'Audit Logs', icon: 'fas fa-history' },
    { id: 'settings', name: 'Settings', icon: 'fas fa-cog' },
];

const rankOptions = computed(() => {
    const opts = [{ label: 'All Ranks', value: 0 }];
    if (factionRanks.value) {
        // Sort ranks by ID just in case
        const sorted = [...factionRanks.value].sort((a, b) => a.id - b.id);
        sorted.forEach(r => opts.push({ label: r.name, value: r.id }));
    }
    return opts;
});

function applyOpenData(dataJson) {
    try {
        const data = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
        const ranks = data.ranks || [];

        factionId.value = data.id;
        factionName.value = data.name;
        factionRanks.value = ranks;
        factionMembers.value = (data.members || []).map((member) => {
            const rankId = Number(member?.rank?.id ?? member?.rankId ?? member?.rank);
            const resolvedRank = ranks.find((r) => Number(r?.id) === rankId) || null;

            return {
                ...member,
                rankId: Number.isFinite(rankId) ? rankId : 0,
                rank: resolvedRank,
                rankName: member?.rankName || resolvedRank?.name || 'Unknown'
            };
        });
        factionVehicles.value = data.vehicles || [];
        factionLogs.value = data.logs || [];
        isBoss.value = data.isBoss;
        factionType.value = data.factionType;
        myRankName.value = (data.myRank && data.myRank.name) ? data.myRank.name : 'Unknown';
        myId.value = data.myId || 0;
    } catch (e) {
        console.error("Failed to parse faction data", e);
    }
}

function close() {
    if (window.mp) window.mp.trigger('faction:ui_closeMenu');
    emit('request-close');
}

function inviteMember() {
    if (!inviteTargetId.value) return;
    const targetId = Number.parseInt(String(inviteTargetId.value), 10);
    const currentFactionId = Number(factionId.value);
    if (!Number.isFinite(targetId) || targetId <= 0) return;
    if (!Number.isFinite(currentFactionId) || currentFactionId <= 0) return;
    if (window.mp) window.mp.trigger('faction:ui_invite', currentFactionId, targetId);
    inviteTargetId.value = '';
}

function kick(member) {
    if (window.mp) window.mp.trigger('faction:ui_kick', factionId.value, member.id);
}

function getOrderedRanks() {
    return [...factionRanks.value]
        .filter((r) => Number.isFinite(Number(r?.id)))
        .sort((a, b) => Number(a.id) - Number(b.id));
}

function getMemberRankId(member) {
    const rankId = Number(member?.rank?.id ?? member?.rankId ?? member?.rank);
    return Number.isFinite(rankId) ? rankId : null;
}

function promote(member) {
    const sortedRanks = getOrderedRanks();
    const currentRankId = getMemberRankId(member);
    if (currentRankId === null) return;

    const idx = sortedRanks.findIndex(r => Number(r.id) === currentRankId);
    if (idx === -1 || idx >= sortedRanks.length - 1) return;

    const nextRank = sortedRanks[idx + 1];
    if (Boolean(nextRank?.isBoss || nextRank?.isLeader)) {
        return;
    }

    if (window.mp) window.mp.trigger('faction:ui_setRank', Number(factionId.value), Number(member.id), Number(nextRank.id));
}

function demote(member) {
    const sortedRanks = getOrderedRanks();
    const currentRankId = getMemberRankId(member);
    if (currentRankId === null) return;

    const idx = sortedRanks.findIndex(r => Number(r.id) === currentRankId);
    if (idx <= 0) return;

    const prevRank = sortedRanks[idx - 1];
    if (window.mp) window.mp.trigger('faction:ui_setRank', Number(factionId.value), Number(member.id), Number(prevRank.id));
}

function updateVehicleRank(vehicleIdx, val) {
    const minRankId = parseInt(val);
    if (factionVehicles.value[vehicleIdx]) {
        factionVehicles.value[vehicleIdx].minRank = minRankId;
    }
    if (window.mp) window.mp.trigger('faction:ui_updateVehicle', factionId.value, vehicleIdx, minRankId);
}

function formatDate(ts) {
    return new Date(ts).toLocaleString();
}

const handleKeydown = (e) => {
    if (e.key === 'Escape') close();
};

watch(
    () => props.initialData,
    (data) => {
        if (data == null) return;
        applyOpenData(data);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        activeTab.value = 'dashboard';
        if (props.initialData != null) {
            applyOpenData(props.initialData);
        }
    }
);

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* Custom scrollbar matching PlayerList */
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.02);
}

::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #e02248;
}
</style>
