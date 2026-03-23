<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta incident..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchIncidents" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Nou
            </button>
        </div>

        <!-- Incidents List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="incident in incidents"
                :key="incident.id"
                @click="openIncident(incident.id)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="getStatusColor(incident.status)"
            >
                <div class="flex justify-between items-start mb-2">
                    <span class="text-white font-gilroy-bold text-sm">{{ incident.title }}</span>
                    <span :class="getStatusTextColor(incident.status)" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                        {{ incident.status }}
                    </span>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">{{ incident.description }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-user"></i> {{ incident.reporter }}
                    </span>
                    <span class="text-white/40 text-xs font-gilroy-regular">{{ incident.date }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openIncident', 'createIncident']);

const searchQuery = ref('');
const incidents = ref([]);
const isLoading = ref(true);

onMounted(() => {
    loadIncidents();
    if (mp && mp.events) {
        mp.events.add('mdt:incidents:receiveAll', handleIncidentsReceived);
        mp.events.add('mdt:incidents:receiveSearch', handleIncidentsReceived);
    }
});

function loadIncidents() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:incidents:getAll');
    }
}

function handleIncidentsReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success) {
            incidents.value = response.incidents || [];
        }
    } catch (e) {
        console.error('[Incidents] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchIncidents() {
    if (searchQuery.value.trim() && mp && mp.events) {
        mp.events.call('mdt:incidents:search', searchQuery.value);
    } else {
        loadIncidents();
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'ACTIV': return 'border-red-500';
        case 'IN INVESTIGATIE': return 'border-yellow-500';
        case 'INCHIS': return 'border-green-500';
        default: return 'border-white/20';
    }
}

function getStatusTextColor(status) {
    switch (status) {
        case 'ACTIV': return 'text-red-400';
        case 'IN INVESTIGATIE': return 'text-yellow-400';
        case 'INCHIS': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function openIncident(incidentId) {
    emit('openIncident', incidentId);
}

function createNew() {
    emit('createIncident');
}
</script>
