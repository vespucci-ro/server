<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Filters -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <CustomDropdown
                v-model="filterType"
                :options="filterOptions"
                class="w-48"
            />
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta in logs..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                <i class="fa-solid fa-filter"></i>
            </button>
        </div>

        <!-- Logs List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="log in filteredLogs"
                :key="log.id"
                class="bg-[#171d2f] p-3 border-l-4 hover:bg-[#1e2538] transition"
                :class="getLogColor(log.type)"
            >
                <div class="flex justify-between items-start mb-2">
                    <div class="flex items-center gap-2">
                        <i :class="`fa-solid ${getLogIcon(log.type)} text-white/60`"></i>
                        <span class="text-white font-gilroy-bold text-sm">{{ log.action }}</span>
                    </div>
                    <span class="text-white/40 text-xs font-gilroy-regular">{{ log.timestamp }}</span>
                </div>

                <div class="text-white/70 text-xs font-gilroy-regular mb-2">
                    {{ log.description }}
                </div>

                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="text-white/40 text-xs font-gilroy-regular">
                            <i class="fa-solid fa-user"></i> {{ log.officer }}
                        </span>
                        <span class="text-white/40 text-xs font-gilroy-regular">
                            <i class="fa-solid fa-id-badge"></i> #{{ log.officerId }}
                        </span>
                    </div>

                    <!-- Action Links -->
                    <div v-if="log.relatedId && log.relatedType" class="flex gap-2">
                        <button
                            @click="openRelatedItem(log)"
                            class="bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 px-2 py-1 text-xs font-gilroy-bold transition"
                        >
                            <i :class="`fa-solid ${getRelatedIcon(log.relatedType)}`"></i> Deschide
                        </button>
                    </div>
                </div>
            </div>

            <div v-if="filteredLogs.length === 0" class="text-white/40 text-center py-8 text-sm font-gilroy-regular">
                Nu s-au gasit log-uri
            </div>
        </div>

        <!-- Stats Footer -->
        <div class="bg-[#212941] p-2 flex gap-4 text-xs font-gilroy-regular">
            <span class="text-white/60">
                Total: <span class="text-white font-gilroy-bold">{{ filteredLogs.length }}</span>
            </span>
            <span class="text-white/60">
                Astazi: <span class="text-white font-gilroy-bold">{{ getTodayCount() }}</span>
            </span>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const emit = defineEmits(['openRecord', 'openIncident', 'openVehicle', 'openFine']);

const filterType = ref('all');
const searchQuery = ref('');
const logs = ref([]);
const isLoading = ref(true);

const filterOptions = [
    { value: 'all', label: 'Toate Actiunile' },
    { value: 'record', label: 'Caziere' },
    { value: 'fine', label: 'Amenzi' },
    { value: 'incident', label: 'Incidente' },
    { value: 'vehicle', label: 'Vehicule' },
    { value: 'system', label: 'Sistem' }
];

onMounted(() => {
    console.log('[LOGS PAGE] Mounted');
    loadLogs();
    if (mp && mp.events) {
        mp.events.add('mdt:logs:receiveAll', handleLogsReceived);
    }
});

function loadLogs() {
    isLoading.value = true;
    console.log('[LOGS PAGE] Loading logs, filter:', filterType.value);
    if (mp && mp.events) {
        const filters = {
            category: filterType.value !== 'all' ? filterType.value : undefined,
            search: searchQuery.value || undefined
        };
        mp.events.call('mdt:logs:getAll', JSON.stringify(filters));
    }
}

function handleLogsReceived(responseJson) {
    try {
        console.log('[LOGS PAGE] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            logs.value = response.logs || [];
            console.log('[LOGS PAGE] Loaded', logs.value.length, 'logs');
        }
    } catch (e) {
        console.error('[Logs] Error:', e);
        console.log('[LOGS PAGE] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

const filteredLogs = computed(() => {
    let filtered = logs.value;

    // Filter by type
    if (filterType.value !== 'all') {
        filtered = filtered.filter(log => log.category === filterType.value || log.type === filterType.value);
    }

    // Filter by search query
    if (searchQuery.value.trim()) {
        const query = searchQuery.value.toLowerCase();
        filtered = filtered.filter(log =>
            log.action.toLowerCase().includes(query) ||
            log.description.toLowerCase().includes(query) ||
            log.officer.toLowerCase().includes(query)
        );
    }

    return filtered;
});

function getLogColor(type) {
    switch (type) {
        case 'record': return 'border-blue-500';
        case 'fine': return 'border-yellow-500';
        case 'incident': return 'border-red-500';
        case 'vehicle': return 'border-purple-500';
        case 'system': return 'border-gray-500';
        default: return 'border-white/20';
    }
}

function getLogIcon(type) {
    switch (type) {
        case 'record': return 'fa-folder';
        case 'fine': return 'fa-ticket';
        case 'incident': return 'fa-triangle-exclamation';
        case 'vehicle': return 'fa-car';
        case 'system': return 'fa-cog';
        default: return 'fa-circle-info';
    }
}

function handleLinkClick(link) {
    console.log('[LOGS PAGE] Link clicked:', link);
    switch (link.type) {
        case 'record':
            emit('openRecord', link.id.replace('record-', ''));
            break;
        case 'incident':
            emit('openIncident', link.id.replace('incident-', ''));
            break;
        case 'vehicle':
            emit('openVehicle', link.id.replace('vehicle-', ''));
            break;
        case 'fine':
            emit('openFine', link.id.replace('fine-', ''));
            break;
    }
}

function getTodayCount() {
    const today = new Date().toLocaleDateString('ro-RO');
    return filteredLogs.value.filter(log => {
        const logDate = new Date(log.createdAt || log.timestamp).toLocaleDateString('ro-RO');
        return logDate === today;
    }).length;
}

function getRelatedIcon(relatedType) {
    const icons = {
        'record': 'fa-folder',
        'incident': 'fa-triangle-exclamation',
        'fine': 'fa-file-invoice-dollar',
        'vehicle': 'fa-car',
        'report': 'fa-file-pen',
        'complaint': 'fa-file-lines'
    };
    return icons[relatedType] || 'fa-link';
}

function openRelatedItem(log) {
    console.log('[LOGS PAGE] Opening related item:', log.relatedType, log.relatedId);

    const eventMap = {
        'record': 'openRecord',
        'incident': 'openIncident',
        'fine': 'openFine',
        'vehicle': 'openVehicle',
        'report': 'openReport',
        'complaint': 'openComplaint'
    };

    const eventName = eventMap[log.relatedType];
    if (eventName) {
        emit(eventName, log.relatedId);
    }
}
</script>
