<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-plus mr-2"></i>
                Incident Nou
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Titlu</label>
                <input v-model="form.title" placeholder="ex: Talharie Downtown" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Descriere</label>
                <textarea v-model="form.description" placeholder="Descriere detaliata..." rows="4" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Raportat de</label>
                <input v-model="form.reporter" placeholder="ex: Off. Williams / Civil" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Persoane Implicate (separate cu virgula)</label>
                <input v-model="form.involved" placeholder="ex: John Doe, Jane Smith" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Note</label>
                <textarea v-model="form.notes" placeholder="Note aditionale..." rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <button @click="createIncident" class="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-check mr-2"></i>
                Creaza Incident
            </button>
        </div>
    </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['incidentCreated']);

const form = reactive({
    title: '',
    description: '',
    reporter: '',
    involved: '',
    notes: ''
});

onMounted(() => {
    console.log('[CREATE INCIDENT] Mounted');
    if (mp && mp.events) {
        mp.events.add('mdt:incidents:receiveCreate', handleIncidentCreated);
        console.log('[CREATE INCIDENT] Event listener registered');
    }
});

function handleIncidentCreated(responseJson) {
    try {
        console.log('[CREATE INCIDENT] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.incident) {
            console.log('[CREATE INCIDENT] Incident created successfully');
            emit('incidentCreated', response.incident);
            resetForm();
        } else {
            console.log('[CREATE INCIDENT] Failed:', response.message);
        }
    } catch (e) {
        console.error('[CreateIncident] Error:', e);
        console.log('[CREATE INCIDENT] Error:', e);
    }
}

function createIncident() {
    console.log('[CREATE INCIDENT] Creating incident');
    if (mp && mp.events) {
        const involvedArray = form.involved.split(',').map(p => p.trim()).filter(p => p);
        const incidentData = {
            title: form.title,
            description: form.description,
            reporter: form.reporter,
            involved: involvedArray,
            notes: form.notes,
            status: 'ACTIV'
        };
        console.log('[CREATE INCIDENT] Incident data:', JSON.stringify(incidentData));
        mp.events.call('mdt:incidents:create', JSON.stringify(incidentData));
        console.log('[CREATE INCIDENT] Event called');
    } else {
        console.log('[CREATE INCIDENT] No mp.events available!');
    }
}

function resetForm() {
    form.title = '';
    form.description = '';
    form.reporter = '';
    form.involved = '';
    form.notes = '';
}
</script>
