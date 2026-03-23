<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta amenda..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchFines" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Nou
            </button>
        </div>

        <!-- Fines List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="fine in fines"
                :key="fine.id"
                @click="openFine(fine.id)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="fine.paid ? 'border-green-500' : 'border-yellow-500'"
            >
                <div class="flex justify-between items-start mb-2">
                    <span class="text-white font-gilroy-bold text-sm">{{ fine.offense }}</span>
                    <span class="text-yellow-400 font-gilroy-bold text-sm">${{ fine.amount }}</span>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">{{ fine.person }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-user"></i> {{ fine.officer }}
                    </span>
                    <div class="flex gap-2 items-center">
                        <span class="text-white/40 text-xs font-gilroy-regular">{{ fine.date }}</span>
                        <span :class="fine.paid ? 'text-green-400' : 'text-yellow-400'" class="text-xs font-gilroy-bold">
                            {{ fine.paid ? 'PLATITA' : 'NEPLATITA' }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openFine', 'createFine']);

const searchQuery = ref('');
const fines = ref([]);
const isLoading = ref(true);

onMounted(() => {
    loadFines();
    if (mp && mp.events) {
        mp.events.add('mdt:fines:receiveAll', handleFinesReceived);
        mp.events.add('mdt:fines:receiveSearch', handleFinesReceived);
    }
});

function loadFines() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:fines:getAll');
    }
}

function handleFinesReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success) {
            fines.value = response.fines || [];
        }
    } catch (e) {
        console.error('[Fines] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchFines() {
    if (searchQuery.value.trim() && mp && mp.events) {
        mp.events.call('mdt:fines:search', searchQuery.value);
    } else {
        loadFines();
    }
}

function openFine(fineId) {
    emit('openFine', fineId);
}

function createNew() {
    emit('createFine');
}
</script>
