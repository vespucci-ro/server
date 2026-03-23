<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta reclamatie..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchComplaints" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Nou
            </button>
        </div>

        <!-- Complaints List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="complaint in complaints"
                :key="complaint.id"
                @click="openComplaint(complaint.id)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="getStatusColor(complaint.status)"
            >
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="text-white font-gilroy-bold text-sm">{{ complaint.subject }}</span>
                        <div class="text-white/60 text-xs font-gilroy-regular mt-1">Impotriva: {{ complaint.against }}</div>
                    </div>
                    <span :class="getStatusTextColor(complaint.status)" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                        {{ complaint.status }}
                    </span>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">{{ complaint.description }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-user"></i> {{ complaint.submitter }}
                    </span>
                    <span class="text-white/40 text-xs font-gilroy-regular">{{ complaint.date }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openComplaint', 'createComplaint']);

const searchQuery = ref('');
const complaints = ref([]);
const isLoading = ref(true);

onMounted(() => {
    console.log('[COMPLAINTS PAGE] Mounted');
    loadComplaints();
    if (mp && mp.events) {
        mp.events.add('mdt:complaints:receiveAll', handleComplaintsReceived);
        mp.events.add('mdt:complaints:receiveSearch', handleComplaintsReceived);
    }
});

function loadComplaints() {
    isLoading.value = true;
    console.log('[COMPLAINTS PAGE] Loading complaints');
    if (mp && mp.events) {
        mp.events.call('mdt:complaints:getAll');
    }
}

function handleComplaintsReceived(responseJson) {
    try {
        console.log('[COMPLAINTS PAGE] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            complaints.value = response.complaints || [];
            console.log('[COMPLAINTS PAGE] Loaded', complaints.value.length, 'complaints');
        }
    } catch (e) {
        console.error('[Complaints] Error:', e);
        console.log('[COMPLAINTS PAGE] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchComplaints() {
    if (searchQuery.value.trim() && mp && mp.events) {
        console.log('[COMPLAINTS PAGE] Searching:', searchQuery.value);
        mp.events.call('mdt:complaints:search', searchQuery.value);
    } else {
        loadComplaints();
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'IN REVIEW': return 'border-yellow-500';
        case 'APROBATA': return 'border-red-500';
        case 'RESPINSA': return 'border-green-500';
        default: return 'border-white/20';
    }
}

function getStatusTextColor(status) {
    switch (status) {
        case 'IN REVIEW': return 'text-yellow-400';
        case 'APROBATA': return 'text-red-400';
        case 'RESPINSA': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function openComplaint(complaintId) {
    emit('openComplaint', complaintId);
}

function createNew() {
    emit('createComplaint');
}
</script>
