<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-car mr-2"></i>
                Vehicul: {{ vehicle.plate }}
                <span v-if="source === 'owned'" class="ml-2 text-xs font-gilroy-bold px-2 py-0.5 bg-purple-500/20 text-purple-300">CIVIL</span>
            </h2>
            <div class="flex gap-2" v-if="source !== 'owned'">
                <button @click="toggleEdit" :class="editMode ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'" class="text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i :class="editMode ? 'fa-solid fa-save' : 'fa-solid fa-edit'"></i>
                    {{ editMode ? 'Salveaza' : 'Editeaza' }}
                </button>
                <button @click="deleteVehicle" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-trash"></i>
                    Sterge
                </button>
            </div>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status</div>
                <CustomDropdown
                    v-if="editMode && source !== 'owned'"
                    v-model="vehicle.status"
                    :options="statusOptions"
                />
                <div v-else class="font-gilroy-bold text-sm" :class="getStatusColor(vehicle.status)">{{ vehicle.status }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Placa</div>
                <input v-if="editMode && source !== 'owned'" v-model="vehicle.plate" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-bold text-lg">{{ vehicle.plate }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Marca</div>
                <input v-if="editMode && source !== 'owned'" v-model="vehicle.make" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ vehicle.make }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Model</div>
                <input v-if="editMode && source !== 'owned'" v-model="vehicle.model" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ vehicle.model }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Culoare</div>
                <input v-if="editMode && source !== 'owned'" v-model="vehicle.color" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ vehicle.color || '-' }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Proprietar</div>
                <input v-if="editMode && source !== 'owned'" v-model="vehicle.owner" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ vehicle.owner }}</div>
            </div>

            <!-- Owned vehicle extra info -->
            <template v-if="source === 'owned'">
                <div class="bg-[#212941] p-3">
                    <div class="text-white/40 text-xs font-gilroy-regular mb-1">Tip</div>
                    <div class="text-white font-gilroy-regular text-sm">{{ vehicle.type || '-' }}</div>
                </div>
                <div class="bg-[#212941] p-3">
                    <div class="text-white/40 text-xs font-gilroy-regular mb-1">Combustibil</div>
                    <div class="text-white font-gilroy-regular text-sm">{{ vehicle.fuel }}%</div>
                </div>
            </template>

            <div v-if="source !== 'owned'" class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Data Inregistrare</div>
                <div class="text-white font-gilroy-regular text-sm">{{ vehicle.date }}</div>
            </div>

            <div v-if="source !== 'owned'" class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Note</div>
                <textarea v-if="editMode" v-model="vehicle.notes" rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ vehicle.notes }}</div>
            </div>

            <div v-if="source !== 'owned'" class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Istoric Amenzi</div>
                <div class="space-y-1">
                    <div v-for="(fine, idx) in vehicle.fines" :key="idx" class="text-white/70 font-gilroy-regular text-xs bg-[#171d2f] px-2 py-1">
                        {{ fine.date }} - {{ fine.offense }} (${{ fine.amount }})
                    </div>
                </div>
            </div>
        </div>

        <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" @click="cancelDeleteVehicle">
            <div class="bg-[#212941] border border-white/10 p-4 w-[420px]" @click.stop>
                <h3 class="text-white font-gilroy-bold text-sm mb-2">Confirmare Stergere</h3>
                <p class="text-white/70 text-xs font-gilroy-regular mb-4">Sigur vrei sa stergi acest vehicul din baza de date?</p>
                <div class="flex justify-end gap-2">
                    <button @click="cancelDeleteVehicle" class="bg-[#171d2f] hover:bg-[#1e2538] text-white px-3 py-1 text-xs font-gilroy-bold transition">Anuleaza</button>
                    <button @click="confirmDeleteVehicle" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">Confirma</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const props = defineProps({
    vehicleId: String,
    source: {
        type: String,
        default: 'police'
    }
});

const editMode = ref(false);
const isLoading = ref(true);
const showDeleteConfirm = ref(false);

const statusOptions = [
    { value: 'LEGAL', label: 'LEGAL' },
    { value: 'CAUTAT', label: 'CAUTAT' },
    { value: 'CONFISCAT', label: 'CONFISCAT' }
];

const vehicle = reactive({
    id: props.vehicleId,
    plate: '',
    make: '',
    model: '',
    color: '',
    owner: '',
    status: '',
    date: '',
    notes: '',
    fines: [],
    type: '',
    fuel: 0
});

const originalVehicle = ref(null);

onMounted(() => {
    loadVehicle();
    if (mp && mp.events) {
        if (props.source === 'owned') {
            mp.events.add('mdt:vehicles:receiveOwnedById', handleVehicleReceived);
        } else {
            mp.events.add('mdt:vehicles:receiveById', handleVehicleReceived);
        }
        mp.events.add('mdt:vehicles:receiveUpdate', handleVehicleUpdated);
    }
});

function loadVehicle() {
    isLoading.value = true;
    if (mp && mp.events) {
        if (props.source === 'owned') {
            mp.events.call('mdt:vehicles:getOwnedById', parseInt(props.vehicleId));
        } else {
            mp.events.call('mdt:vehicles:getById', parseInt(props.vehicleId));
        }
    }
}

function handleVehicleReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.vehicle) {
            Object.assign(vehicle, response.vehicle);
            originalVehicle.value = JSON.parse(JSON.stringify(response.vehicle));
        }
    } catch (e) {
        console.error('[VehicleDetail] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleVehicleUpdated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.vehicle) {
            Object.assign(vehicle, response.vehicle);
            originalVehicle.value = JSON.parse(JSON.stringify(response.vehicle));
            editMode.value = false;
        }
    } catch (e) {
        console.error('[VehicleDetail] Update error:', e);
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'CONFISCAT': return 'text-red-400';
        case 'CAUTAT': return 'text-yellow-400';
        case 'SUSPENDAT': return 'text-orange-400';
        case 'LEGAL': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function toggleEdit() {
    if (props.source === 'owned') return; // Owned vehicles are read-only
    if (editMode.value) {
        if (mp && mp.events) {
            const updates = {
                plate: vehicle.plate,
                make: vehicle.make,
                model: vehicle.model,
                color: vehicle.color,
                owner: vehicle.owner,
                status: vehicle.status,
                notes: vehicle.notes
            };
            mp.events.call('mdt:vehicles:update', parseInt(props.vehicleId), JSON.stringify(updates));
        }
    } else {
        editMode.value = true;
    }
}

function deleteVehicle() {
    showDeleteConfirm.value = true;
}

function confirmDeleteVehicle() {
    if (mp && mp.events) {
        mp.events.call('mdt:vehicles:delete', parseInt(props.vehicleId));
    }
    showDeleteConfirm.value = false;
}

function cancelDeleteVehicle() {
    showDeleteConfirm.value = false;
}
</script>
