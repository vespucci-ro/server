<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta ofiter..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <CustomDropdown
                v-model="filterRank"
                :options="rankOptions"
                class="w-40"
            />
            <CustomDropdown
                v-model="filterStatus"
                :options="statusOptions"
                class="w-40"
            />
        </div>

        <!-- Stats -->
        <div class="bg-[#212941] p-3 grid grid-cols-3 gap-3">
            <div class="bg-[#171d2f] p-2 text-center">
                <div class="text-green-400 text-xl font-gilroy-bold">{{ onDutyCount }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular">ON DUTY</div>
            </div>
            <div class="bg-[#171d2f] p-2 text-center">
                <div class="text-white text-xl font-gilroy-bold">{{ totalOfficers }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular">TOTAL OFITERI</div>
            </div>
            <div class="bg-[#171d2f] p-2 text-center">
                <div class="text-yellow-400 text-xl font-gilroy-bold">{{ offDutyCount }}</div>
                <div class="text-white/60 text-xs font-gilroy-regular">OFF DUTY</div>
            </div>
        </div>

        <!-- Officers List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="officer in filteredOfficers"
                :key="officer.id"
                @click="openOfficer(officer.id)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="getStatusColor(officer.status)"
            >
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="text-white font-gilroy-bold text-sm">{{ officer.name }}</span>
                        <div class="text-white/60 text-xs font-gilroy-bold mt-1">{{ officer.rankName }} - Badge #{{ officer.badge }}</div>
                    </div>
                    <span :class="getStatusTextColor(officer.status)" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                        {{ officer.status }}
                    </span>
                </div>
                <div class="flex items-center gap-4 text-white/70 text-xs font-gilroy-regular">
                    <span><i class="fa-solid fa-briefcase"></i> {{ officer.arrests }} Arestari</span>
                    <span><i class="fa-solid fa-file-invoice-dollar"></i> {{ officer.fines }} Amenzi</span>
                    <span><i class="fa-solid fa-clock"></i> {{ officer.hours }}h</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const emit = defineEmits(['openOfficer']);

const searchQuery = ref('');
const filterRank = ref('all');
const filterStatus = ref('all');
const officers = ref([]);
const ranks = ref([]);
const isLoading = ref(true);

const rankOptions = computed(() => {
    const options = [{ value: 'all', label: 'Toate Gradele' }];
    ranks.value.forEach(rank => {
        options.push({ value: rank.id, label: rank.label || rank.name });
    });
    return options;
});

const statusOptions = [
    { value: 'all', label: 'Toate Statusurile' },
    { value: 'ON_DUTY', label: 'ON DUTY' },
    { value: 'OFF_DUTY', label: 'OFF DUTY' },
    { value: 'VACATION', label: 'VACATION' }
];

onMounted(() => {
    console.log('[ROSTER PAGE] Mounted');
    loadOfficers();
    if (mp && mp.events) {
        mp.events.add('mdt:roster:receiveAll', handleOfficersReceived);
    }
});

function loadOfficers() {
    isLoading.value = true;
    console.log('[ROSTER PAGE] Loading officers');
    if (mp && mp.events) {
        mp.events.call('mdt:roster:getAll');
    }
}

function handleOfficersReceived(responseJson) {
    try {
        console.log('[ROSTER PAGE] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            officers.value = response.officers || [];
            ranks.value = response.ranks || [];
            console.log('[ROSTER PAGE] Loaded', officers.value.length, 'officers and', ranks.value.length, 'ranks');
        }
    } catch (e) {
        console.error('[Roster] Error:', e);
        console.log('[ROSTER PAGE] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

const filteredOfficers = computed(() => {
    let result = officers.value;

    if (filterRank.value !== 'all') {
        result = result.filter(o => o.rank === filterRank.value);
    }

    if (filterStatus.value !== 'all') {
        result = result.filter(o => o.status === filterStatus.value);
    }

    if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(o =>
            o.name.toLowerCase().includes(query) ||
            o.badge.includes(query)
        );
    }

    return result;
});

const onDutyCount = computed(() => officers.value.filter(o => o.status === 'ON_DUTY').length);
const offDutyCount = computed(() => officers.value.filter(o => o.status === 'OFF_DUTY').length);
const totalOfficers = computed(() => officers.value.length);

function getStatusColor(status) {
    switch (status) {
        case 'ON_DUTY': return 'border-green-500';
        case 'OFF_DUTY': return 'border-white/20';
        case 'VACATION': return 'border-blue-500';
        default: return 'border-white/20';
    }
}

function getStatusTextColor(status) {
    switch (status) {
        case 'ON_DUTY': return 'text-green-400';
        case 'OFF_DUTY': return 'text-white/60';
        case 'VACATION': return 'text-blue-400';
        default: return 'text-white/60';
    }
}

function openOfficer(officerId) {
    console.log('[ROSTER PAGE] Opening officer:', officerId);
    emit('openOfficer', officerId);
}
</script>
