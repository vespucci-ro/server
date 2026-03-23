<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-triangle-exclamation mr-2"></i>
                Detalii Incident #{{ incident.id }}
            </h2>
            <button @click="toggleEdit" :class="editMode ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'" class="text-white px-3 py-1 text-xs font-gilroy-bold transition">
                <i :class="editMode ? 'fa-solid fa-save' : 'fa-solid fa-edit'"></i>
                {{ editMode ? 'Salveaza' : 'Editeaza' }}
            </button>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <!-- Info -->
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status</div>
                <CustomDropdown
                    v-if="editMode"
                    v-model="incident.status"
                    :options="statusOptions"
                />
                <div v-else class="text-white font-gilroy-bold text-sm" :class="getStatusColor(incident.status)">{{ incident.status }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Titlu</div>
                <input v-if="editMode" v-model="incident.title" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ incident.title }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Descriere</div>
                <textarea v-if="editMode" v-model="incident.description" rows="4" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm">{{ incident.description }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Raportat de</div>
                <div class="text-white font-gilroy-regular text-sm">{{ incident.reporter }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Data</div>
                <div class="text-white font-gilroy-regular text-sm">{{ incident.date }}</div>
            </div>

            <!-- Involuti -->
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Persoane Implicate</div>
                <div class="space-y-1">
                    <div v-for="(person, idx) in incident.involved" :key="idx" class="text-white font-gilroy-regular text-sm bg-[#171d2f] px-2 py-1">
                        {{ person }}
                    </div>
                </div>
            </div>

            <!-- Notes -->
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Note</div>
                <textarea v-if="editMode" v-model="incident.notes" rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ incident.notes }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const props = defineProps({
    incidentId: String
});

const editMode = ref(false);
const isLoading = ref(true);

const statusOptions = [
    { value: 'ACTIV', label: 'ACTIV' },
    { value: 'IN INVESTIGATIE', label: 'IN INVESTIGATIE' },
    { value: 'INCHIS', label: 'INCHIS' }
];

const incident = reactive({
    id: props.incidentId,
    status: '',
    title: '',
    description: '',
    reporter: '',
    date: '',
    involved: [],
    notes: ''
});

const originalIncident = ref(null);

onMounted(() => {
    loadIncident();
    if (mp && mp.events) {
        mp.events.add('mdt:incidents:receiveById', handleIncidentReceived);
        mp.events.add('mdt:incidents:receiveUpdate', handleIncidentUpdated);
    }
});

function loadIncident() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:incidents:getById', parseInt(props.incidentId));
    }
}

function handleIncidentReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.incident) {
            Object.assign(incident, response.incident);
            originalIncident.value = JSON.parse(JSON.stringify(response.incident));
        }
    } catch (e) {
        console.error('[IncidentDetail] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleIncidentUpdated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.incident) {
            Object.assign(incident, response.incident);
            originalIncident.value = JSON.parse(JSON.stringify(response.incident));
            editMode.value = false;
        }
    } catch (e) {
        console.error('[IncidentDetail] Update error:', e);
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'ACTIV': return 'text-red-400';
        case 'IN INVESTIGATIE': return 'text-yellow-400';
        case 'INCHIS': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function toggleEdit() {
    if (editMode.value) {
        if (mp && mp.events) {
            const updates = {
                status: incident.status,
                title: incident.title,
                description: incident.description,
                notes: incident.notes
            };
            mp.events.call('mdt:incidents:update', parseInt(props.incidentId), JSON.stringify(updates));
        }
    } else {
        editMode.value = true;
    }
}
</script>
