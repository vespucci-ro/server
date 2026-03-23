<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-file-pen mr-2"></i>
                Raport #{{ report.id }}
            </h2>
            <div class="flex gap-2">
                <button @click="toggleEdit" :class="editMode ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'" class="text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i :class="editMode ? 'fa-solid fa-save' : 'fa-solid fa-edit'"></i>
                    {{ editMode ? 'Salveaza' : 'Editeaza' }}
                </button>
                <button v-if="!report.submitted" @click="submitReport" class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-check"></i>
                    Trimite
                </button>
                <button @click="deleteReport" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-trash"></i>
                    Sterge
                </button>
            </div>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status</div>
                <div class="font-gilroy-bold text-sm" :class="report.submitted ? 'text-green-400' : 'text-yellow-400'">
                    {{ report.submitted ? 'TRIMIS' : 'DRAFT' }}
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Tip Raport</div>
                <CustomDropdown
                    v-if="editMode"
                    v-model="report.type"
                    :options="typeOptions"
                />
                <div v-else class="text-white font-gilroy-bold text-sm">{{ report.type }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Titlu</div>
                <input v-if="editMode" v-model="report.title" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ report.title }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Descriere</div>
                <textarea v-if="editMode" v-model="report.description" rows="4" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm">{{ report.description }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Ofiter</div>
                <div class="text-white font-gilroy-regular text-sm">{{ report.officer }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Data</div>
                <div class="text-white font-gilroy-regular text-sm">{{ report.date }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Continut Raport</div>
                <textarea v-if="editMode" v-model="report.content" rows="12" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ report.content }}</div>
            </div>
        </div>

        <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" @click="cancelDeleteReport">
            <div class="bg-[#212941] border border-white/10 p-4 w-[420px]" @click.stop>
                <h3 class="text-white font-gilroy-bold text-sm mb-2">Confirmare Stergere</h3>
                <p class="text-white/70 text-xs font-gilroy-regular mb-4">Sigur vrei sa stergi acest raport?</p>
                <div class="flex justify-end gap-2">
                    <button @click="cancelDeleteReport" class="bg-[#171d2f] hover:bg-[#1e2538] text-white px-3 py-1 text-xs font-gilroy-bold transition">Anuleaza</button>
                    <button @click="confirmDeleteReport" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">Confirma</button>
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
    reportId: String
});

const editMode = ref(false);
const isLoading = ref(true);
const showDeleteConfirm = ref(false);

const typeOptions = [
    { value: 'PATRULARE', label: 'PATRULARE' },
    { value: 'INCIDENT', label: 'INCIDENT' },
    { value: 'ARESTARE', label: 'ARESTARE' },
    { value: 'INVESTIGATIE', label: 'INVESTIGATIE' }
];

const report = reactive({
    id: props.reportId,
    type: '',
    title: '',
    description: '',
    officer: '',
    date: '',
    submitted: false,
    content: ''
});

const originalReport = ref(null);

onMounted(() => {
    loadReport();
    if (mp && mp.events) {
        mp.events.add('mdt:reports:receiveById', handleReportReceived);
        mp.events.add('mdt:reports:receiveUpdate', handleReportUpdated);
        mp.events.add('mdt:reports:receiveSubmit', handleReportSubmitted);
    }
});

function loadReport() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:reports:getById', parseInt(props.reportId));
    }
}

function handleReportReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.report) {
            Object.assign(report, response.report);
            originalReport.value = JSON.parse(JSON.stringify(response.report));
        }
    } catch (e) {
        console.error('[ReportDetail] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleReportUpdated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.report) {
            Object.assign(report, response.report);
            originalReport.value = JSON.parse(JSON.stringify(response.report));
            editMode.value = false;
        }
    } catch (e) {
        console.error('[ReportDetail] Update error:', e);
    }
}

function handleReportSubmitted(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.report) {
            Object.assign(report, response.report);
            originalReport.value = JSON.parse(JSON.stringify(response.report));
        }
    } catch (e) {
        console.error('[ReportDetail] Submit error:', e);
    }
}

function toggleEdit() {
    if (editMode.value) {
        if (mp && mp.events) {
            const updates = {
                type: report.type,
                title: report.title,
                description: report.description,
                content: report.content
            };
            mp.events.call('mdt:reports:update', parseInt(props.reportId), JSON.stringify(updates));
        }
    } else {
        editMode.value = true;
    }
}

function submitReport() {
    if (mp && mp.events) {
        mp.events.call('mdt:reports:submit', parseInt(props.reportId));
    }
}

function deleteReport() {
    showDeleteConfirm.value = true;
}

function confirmDeleteReport() {
    if (mp && mp.events) {
        mp.events.call('mdt:reports:delete', parseInt(props.reportId));
    }
    showDeleteConfirm.value = false;
}

function cancelDeleteReport() {
    showDeleteConfirm.value = false;
}
</script>
