<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-plus mr-2"></i>
                Raport Nou
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Tip Raport</label>
                <CustomDropdown
                    v-model="form.type"
                    :options="typeOptions"
                />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Titlu</label>
                <input v-model="form.title" placeholder="ex: Raport Patrulare Noapte" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Descriere</label>
                <textarea v-model="form.description" placeholder="Descriere scurta..." rows="3" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Continut Raport</label>
                <textarea v-model="form.content" placeholder="Continut detaliat al raportului..." rows="15" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <div class="flex gap-2">
                <button @click="createReport(true)" class="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                    <i class="fa-solid fa-check mr-2"></i>
                    Creaza si Trimite
                </button>
                <button @click="createReport(false)" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                    <i class="fa-solid fa-save mr-2"></i>
                    Salveaza Draft
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const emit = defineEmits(['reportCreated']);

const typeOptions = [
    { value: 'PATRULARE', label: 'PATRULARE' },
    { value: 'INCIDENT', label: 'INCIDENT' },
    { value: 'ARESTARE', label: 'ARESTARE' },
    { value: 'INVESTIGATIE', label: 'INVESTIGATIE' }
];

const form = reactive({
    type: 'PATRULARE',
    title: '',
    description: '',
    content: ''
});

onMounted(() => {
    console.log('[CREATE REPORT] Mounted');
    if (mp && mp.events) {
        mp.events.add('mdt:reports:receiveCreate', handleReportCreated);
        console.log('[CREATE REPORT] Event listener registered');
    }
});

function handleReportCreated(responseJson) {
    try {
        console.log('[CREATE REPORT] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.report) {
            console.log('[CREATE REPORT] Report created successfully');
            emit('reportCreated', response.report);
            resetForm();
        } else {
            console.log('[CREATE REPORT] Failed:', response.message);
        }
    } catch (e) {
        console.error('[CreateReport] Error:', e);
        console.log('[CREATE REPORT] Error:', e);
    }
}

function createReport(submit) {
    console.log('[CREATE REPORT] Creating report, submitted:', submit);
    if (mp && mp.events) {
        const reportData = {
            type: form.type,
            title: form.title,
            description: form.description,
            content: form.content,
            submitted: submit
        };
        console.log('[CREATE REPORT] Report data:', JSON.stringify(reportData));
        mp.events.call('mdt:reports:create', JSON.stringify(reportData));
        console.log('[CREATE REPORT] Event called');
    } else {
        console.log('[CREATE REPORT] No mp.events available!');
    }
}

function resetForm() {
    form.type = 'PATRULARE';
    form.title = '';
    form.description = '';
    form.content = '';
}
</script>
