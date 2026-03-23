<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta raport..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchReports" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Nou
            </button>
        </div>

        <!-- Reports List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="report in reports"
                :key="report.id"
                @click="openReport(report.id)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="getTypeColor(report.type)"
            >
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="text-white font-gilroy-bold text-sm">{{ report.title }}</span>
                        <div class="text-white/60 text-xs font-gilroy-bold mt-1">{{ report.type }}</div>
                    </div>
                    <span :class="report.submitted ? 'text-green-400' : 'text-yellow-400'" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                        {{ report.submitted ? 'TRIMIS' : 'DRAFT' }}
                    </span>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">{{ report.description }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-user"></i> {{ report.officer }}
                    </span>
                    <span class="text-white/40 text-xs font-gilroy-regular">{{ report.date }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openReport', 'createReport']);

const searchQuery = ref('');
const reports = ref([]);
const isLoading = ref(true);

onMounted(() => {
    loadReports();
    if (mp && mp.events) {
        mp.events.add('mdt:reports:receiveAll', handleReportsReceived);
        mp.events.add('mdt:reports:receiveSearch', handleReportsReceived);
    }
});

function loadReports() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:reports:getAll');
    }
}

function handleReportsReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success) {
            reports.value = response.reports || [];
        }
    } catch (e) {
        console.error('[Reports] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchReports() {
    if (searchQuery.value.trim() && mp && mp.events) {
        mp.events.call('mdt:reports:search', searchQuery.value);
    } else {
        loadReports();
    }
}

function getTypeColor(type) {
    switch (type) {
        case 'PATRULARE': return 'border-blue-500';
        case 'INCIDENT': return 'border-red-500';
        case 'ARESTARE': return 'border-orange-500';
        case 'INVESTIGATIE': return 'border-purple-500';
        default: return 'border-white/20';
    }
}

function openReport(reportId) {
    emit('openReport', reportId);
}

function createNew() {
    emit('createReport');
}
</script>
