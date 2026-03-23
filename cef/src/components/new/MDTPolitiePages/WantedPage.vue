<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta persoana cautata..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button @click="searchWanted" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
        </div>

        <!-- Wanted List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-if="wantedPersons.length === 0"
                class="text-center text-white/50 py-8 font-gilroy-regular"
            >
                Nu exista persoane cautate
            </div>
            <div
                v-for="person in wantedPersons"
                :key="person.id"
                class="bg-[#171d2f] p-3 border-l-4 border-red-500 hover:bg-[#1e2538] transition"
            >
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1 cursor-pointer" @click="openRecord(person.id)">
                        <span class="text-white font-gilroy-bold text-sm">{{ person.name }}</span>
                        <div class="text-red-400 text-xs font-gilroy-bold mt-1">{{ person.wantedReason || 'Motiv necunoscut' }}</div>
                    </div>
                    <div class="flex gap-2 items-center">
                        <span class="text-red-400 font-gilroy-bold text-xs px-2 py-1 bg-red-500/20">
                            CAUTAT
                        </span>
                        <button
                            @click.stop="deleteWanted(person.id)"
                            class="text-red-400 hover:text-red-500 transition px-2 py-1"
                            title="Sterge persoana cautata"
                        >
                            <i class="fa-solid fa-trash text-xs"></i>
                        </button>
                    </div>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">{{ person.notes || 'Fara note' }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        Cazier: #{{ person.id }}
                    </span>
                    <span class="text-white/40 text-xs font-gilroy-regular">{{ formatDate(person.updatedAt) }}</span>
                </div>
            </div>
        </div>

        <div v-if="pendingDeleteId !== null" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" @click="cancelDeleteWanted">
            <div class="bg-[#212941] border border-white/10 p-4 w-[420px]" @click.stop>
                <h3 class="text-white font-gilroy-bold text-sm mb-2">Confirmare Stergere</h3>
                <p class="text-white/70 text-xs font-gilroy-regular mb-4">Esti sigur ca vrei sa stergi aceasta persoana cautata?</p>
                <div class="flex justify-end gap-2">
                    <button @click="cancelDeleteWanted" class="bg-[#171d2f] hover:bg-[#1e2538] text-white px-3 py-1 text-xs font-gilroy-bold transition">Anuleaza</button>
                    <button @click="confirmDeleteWanted" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">Confirma</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openRecord']);

const searchQuery = ref('');
const wantedPersons = ref([]);
const isLoading = ref(true);
const pendingDeleteId = ref(null);

onMounted(() => {
    console.log('[WANTED PAGE] Mounted');
    loadWanted();
    if (mp && mp.events) {
        mp.events.add('mdt:records:receiveWanted', handleWantedReceived);
        mp.events.add('mdt:records:receiveSearch', handleWantedReceived);
    }
});

function loadWanted() {
    isLoading.value = true;
    console.log('[WANTED PAGE] Loading wanted persons');
    if (mp && mp.events) {
        mp.events.call('mdt:records:getWanted');
    }
}

function handleWantedReceived(responseJson) {
    try {
        console.log('[WANTED PAGE] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            const allRecords = response.records || response.wanted || [];
            // Only show records that are actually wanted (filter out citizens and non-wanted)
            wantedPersons.value = allRecords.filter(r => r.wanted === true && r.source !== 'citizen');
            console.log('[WANTED PAGE] Loaded', wantedPersons.value.length, 'wanted persons');
        }
    } catch (e) {
        console.error('[Wanted] Error:', e);
        console.log('[WANTED PAGE] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchWanted() {
    if (searchQuery.value.trim() && mp && mp.events) {
        console.log('[WANTED PAGE] Searching:', searchQuery.value);
        mp.events.call('mdt:records:search', searchQuery.value);
    } else {
        loadWanted();
    }
}

function openRecord(recordId) {
    console.log('[WANTED PAGE] Opening record:', recordId);
    emit('openRecord', recordId);
}

function deleteWanted(recordId) {
    pendingDeleteId.value = recordId;
}

function confirmDeleteWanted() {
    const recordId = Number(pendingDeleteId.value);
    if (!Number.isFinite(recordId)) {
        pendingDeleteId.value = null;
        return;
    }

    if (mp && mp.events) {
        console.log('[WANTED PAGE] Deleting wanted person:', recordId);
        mp.events.call('mdt:records:delete', recordId);

        // Remove from local list immediately for better UX
        const index = wantedPersons.value.findIndex(p => p.id === recordId);
        if (index > -1) {
            wantedPersons.value.splice(index, 1);
        }
    }

    pendingDeleteId.value = null;
}

function cancelDeleteWanted() {
    pendingDeleteId.value = null;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ro-RO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
</script>
