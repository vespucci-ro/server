<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header with Search -->
        <div class="bg-[#212941] p-3 flex gap-2">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Cauta vehicul (placa, marca, model)..."
                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                @keyup.enter="searchVehicles"
            />
            <button @click="searchVehicles" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-search"></i>
            </button>
            <button @click="createNew" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-plus"></i> Adauga
            </button>
        </div>

        <!-- Vehicles List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div v-if="vehicles.length === 0" class="text-white/60 text-sm text-center py-4 font-gilroy-regular">
                Nu exista vehicule
            </div>
            <div
                v-for="vehicle in vehicles"
                :key="(vehicle.source || 'police') + '_' + vehicle.id"
                @click="openVehicle(vehicle)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="getStatusColor(vehicle.status)"
            >
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="text-white font-gilroy-bold text-sm">{{ vehicle.make || vehicle.name }} {{ vehicle.model }}</span>
                        <div class="text-white/60 text-xs font-gilroy-regular mt-1">Placa: {{ vehicle.plate }}</div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span v-if="vehicle.source === 'owned'" class="text-xs font-gilroy-bold px-2 py-1 bg-purple-500/20 text-purple-300">
                            CIVIL
                        </span>
                        <span v-else class="text-xs font-gilroy-bold px-2 py-1 bg-blue-500/20 text-blue-300">
                            POLITIE
                        </span>
                        <span :class="getStatusTextColor(vehicle.status)" class="text-xs font-gilroy-bold px-2 py-1 bg-[#212941]">
                            {{ vehicle.status }}
                        </span>
                    </div>
                </div>
                <div class="text-white/70 text-xs font-gilroy-regular mb-2">Proprietar: {{ vehicle.owner }}</div>
                <div class="flex justify-between items-center">
                    <span class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-palette"></i> {{ vehicle.color || '-' }}
                    </span>
                    <span v-if="vehicle.source === 'owned'" class="text-white/40 text-xs font-gilroy-regular">
                        <i class="fa-solid fa-gas-pump"></i> {{ vehicle.fuel }}%
                    </span>
                    <span v-else class="text-white/40 text-xs font-gilroy-regular">{{ vehicle.date }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['openVehicle', 'createVehicle']);

const searchQuery = ref('');
const vehicles = ref([]);
const isLoading = ref(true);

onMounted(() => {
    loadVehicles();
    if (mp && mp.events) {
        mp.events.add('mdt:vehicles:receiveAll', handleVehiclesReceived);
        mp.events.add('mdt:vehicles:receiveSearch', handleVehiclesReceived);
    }
});

function loadVehicles() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:vehicles:getAll');
    }
}

function handleVehiclesReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success) {
            vehicles.value = response.vehicles || [];
        }
    } catch (e) {
        console.error('[Vehicles] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function searchVehicles() {
    if (searchQuery.value.trim() && mp && mp.events) {
        mp.events.call('mdt:vehicles:search', searchQuery.value);
    } else {
        loadVehicles();
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'CONFISCAT': return 'border-red-500';
        case 'CAUTAT': return 'border-yellow-500';
        case 'SUSPENDAT': return 'border-orange-500';
        case 'LEGAL': return 'border-green-500';
        default: return 'border-white/20';
    }
}

function getStatusTextColor(status) {
    switch (status) {
        case 'CONFISCAT': return 'text-red-400';
        case 'CAUTAT': return 'text-yellow-400';
        case 'SUSPENDAT': return 'text-orange-400';
        case 'LEGAL': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function openVehicle(vehicle) {
    // For owned vehicles, emit with source info so the parent can route properly
    emit('openVehicle', vehicle.id, vehicle.source || 'police');
}

function createNew() {
    emit('createVehicle');
}
</script>
