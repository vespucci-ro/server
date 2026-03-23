<template>
    <div class="flex flex-col gap-4">
        <div class="flex items-center gap-2">
            <input
                v-model="searchQuery"
                @keyup.enter="searchRecords"
                type="text"
                placeholder="Cauta persoana (nume sau ID)..."
                class="flex-1 bg-[#212941] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchRecords" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Nou
            </button>
        </div>
        <div v-if="isLoading" class="bg-[#212941] p-4 text-center">
            <span class="text-white/60 text-sm font-gilroy-regular">Se incarca...</span>
        </div>
        <div v-else-if="records.length === 0" class="bg-[#212941] p-4 text-center">
            <span class="text-white/60 text-sm font-gilroy-regular">Nu exista rezultate</span>
        </div>
        <div v-else class="bg-[#212941] p-4 space-y-3">
            <div
                v-for="person in records"
                :key="(person.source || 'record') + '_' + person.id"
                @click="openRecord(person)"
                class="border-b border-white/10 pb-3 cursor-pointer hover:bg-[#252d47] px-2 py-2 -mx-2 transition"
            >
                <div class="flex justify-between items-start">
                    <div class="text-white font-gilroy-bold text-sm mb-1">{{ person.name }}</div>
                    <div class="flex gap-2">
                        <span v-if="person.source === 'citizen'" class="text-xs font-gilroy-bold px-2 py-0.5 bg-blue-500/20 text-blue-300">
                            CETATEAN
                        </span>
                        <span v-else class="text-xs font-gilroy-bold px-2 py-0.5 bg-orange-500/20 text-orange-300">
                            CAZIER
                        </span>
                    </div>
                </div>
                <div class="text-white/60 text-xs font-gilroy-regular">
                    ID: {{ person.id }}
                    <template v-if="person.source !== 'citizen'">
                         | Amenzi: {{ person.fines }} | Stare:
                        <span :class="person.wanted ? 'text-red-400' : 'text-green-400'">
                            {{ person.wanted ? 'Cautat' : 'Curat' }}
                        </span>
                    </template>
                    <template v-else>
                         | <span class="text-green-400">Fara cazier</span>
                    </template>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp

const emit = defineEmits(['openRecord', 'createRecord']);

const searchQuery = ref('');
const records = ref([]);
const isLoading = ref(true);

// Load records on mount
onMounted(() => {
    loadRecords();

    // Listen for server responses
    if (mp && mp.events) {
        mp.events.add('mdt:records:receiveAll', handleRecordsReceived);
        mp.events.add('mdt:records:receiveSearch', handleRecordsReceived);
    }
});

function loadRecords() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:records:getAll');
    }
}

function handleRecordsReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.records) {
            records.value = response.records.map((r) => ({
                id: r.id,
                name: r.name,
                fines: r.fines || 0,
                wanted: r.wanted || false,
                source: r.source || 'record',
                licenses: r.licenses || {}
            }));
        }
    } catch (e) {
        console.error('[RecordsPage] Error parsing records:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchRecords() {
    if (searchQuery.value.trim()) {
        isLoading.value = true;
        if (mp && mp.events) {
            mp.events.call('mdt:records:search', searchQuery.value.trim());
        }
    } else {
        loadRecords();
    }
}

function openRecord(person) {
    // For citizens without records, emit with source so parent can handle differently
    emit('openRecord', person.id, person.source || 'record');
}

function createNew() {
    emit('createRecord');
}
</script>
