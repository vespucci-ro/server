<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-plus mr-2"></i>
                Adaugă Vehicul
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Număr Înmatriculare *</label>
                <input v-model="form.plate" placeholder="ABC 123" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Marcă *</label>
                <input v-model="form.make" placeholder="Tesla" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Model *</label>
                <input v-model="form.model" placeholder="Model S" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Proprietar</label>
                <input v-model="form.owner" placeholder="Nume Prenume" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Culoare</label>
                <input v-model="form.color" placeholder="Negru" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Status</label>
                <select v-model="form.status" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular">
                    <option value="NORMAL">Normal</option>
                    <option value="FURAT">Furat</option>
                    <option value="CAUTAT">Căutat</option>
                    <option value="CONFISCAT">Confiscat</option>
                </select>
            </div>

            <div class="bg-[#212941] p-3 space-y-2">
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" v-model="form.stolen" class="w-4 h-4" />
                    <span class="text-white text-sm font-gilroy-regular">Vehicul Furat</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" v-model="form.wanted" class="w-4 h-4" />
                    <span class="text-white text-sm font-gilroy-regular">Vehicul Căutat</span>
                </label>
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Note</label>
                <textarea v-model="form.notes" placeholder="Detalii despre vehicul..." rows="4" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <button @click="createVehicle" class="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-check mr-2"></i>
                Adaugă Vehicul
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const mp = window.mp;
const emit = defineEmits(['vehicleCreated', 'back']);

const form = ref({
    plate: '',
    make: '',
    model: '',
    owner: '',
    color: '',
    status: 'NORMAL',
    stolen: false,
    wanted: false,
    notes: ''
});

onMounted(() => {
    console.log('[CREATE VEHICLE] Mounted');
    if (mp && mp.events) {
        mp.events.add('mdt:vehicles:receiveCreate', handleVehicleCreated);
        console.log('[CREATE VEHICLE] Event listener registered');
    }
});

onBeforeUnmount(() => {
    if (mp && mp.events) {
        mp.events.remove('mdt:vehicles:receiveCreate', handleVehicleCreated);
        console.log('[CREATE VEHICLE] Event listener removed');
    }
});

function handleVehicleCreated(responseJson) {
    try {
        console.log('[CREATE VEHICLE] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.vehicle) {
            console.log('[CREATE VEHICLE] Vehicle created successfully');
            emit('vehicleCreated', response.vehicle);
            resetForm();
        } else {
            console.log('[CREATE VEHICLE] Failed:', response.message);
        }
    } catch (e) {
        console.error('[CreateVehicle] Error:', e);
        console.log('[CREATE VEHICLE] Error:', e);
    }
}

function createVehicle() {
    console.log('[CREATE VEHICLE] Creating vehicle');

    if (!form.value.plate || !form.value.make || !form.value.model) {
        console.log('[CREATE VEHICLE] Missing required fields');
        return;
    }

    if (mp && mp.events) {
        const vehicleData = {
            plate: form.value.plate,
            make: form.value.make,
            model: form.value.model,
            owner: form.value.owner,
            color: form.value.color,
            status: form.value.status,
            stolen: form.value.stolen,
            wanted: form.value.wanted,
            notes: form.value.notes
        };
        console.log('[CREATE VEHICLE] Vehicle data:', JSON.stringify(vehicleData));
        mp.events.call('mdt:vehicles:create', JSON.stringify(vehicleData));
        console.log('[CREATE VEHICLE] Event called');
    } else {
        console.log('[CREATE VEHICLE] No mp.events available!');
    }
}

function resetForm() {
    form.value = {
        plate: '',
        make: '',
        model: '',
        owner: '',
        color: '',
        status: 'NORMAL',
        stolen: false,
        wanted: false,
        notes: ''
    };
    console.log('[CREATE VEHICLE] Form reset');
}
</script>
