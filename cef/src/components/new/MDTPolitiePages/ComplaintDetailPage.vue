<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-file-lines mr-2"></i>
                Reclamatie #{{ complaint.id }}
            </h2>
            <button @click="toggleEdit" :class="editMode ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'" class="text-white px-3 py-1 text-xs font-gilroy-bold transition">
                <i :class="editMode ? 'fa-solid fa-save' : 'fa-solid fa-edit'"></i>
                {{ editMode ? 'Salveaza' : 'Editeaza' }}
            </button>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status</div>
                <CustomDropdown
                    v-if="editMode"
                    v-model="complaint.status"
                    :options="statusOptions"
                />
                <div v-else class="font-gilroy-bold text-sm" :class="getStatusColor(complaint.status)">{{ complaint.status }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Subiect</div>
                <div class="text-white font-gilroy-regular text-sm">{{ complaint.subject }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Impotriva</div>
                <div class="text-white font-gilroy-regular text-sm">{{ complaint.against }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Reclamant</div>
                <div class="text-white font-gilroy-regular text-sm">{{ complaint.submitter }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Data</div>
                <div class="text-white font-gilroy-regular text-sm">{{ complaint.date }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Descriere</div>
                <div class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ complaint.description }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Investigatie</div>
                <textarea v-if="editMode" v-model="complaint.investigation" rows="8" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ complaint.investigation }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Decizie</div>
                <textarea v-if="editMode" v-model="complaint.decision" rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ complaint.decision }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const mp = window.mp;

const props = defineProps({
    complaintId: String
});

const editMode = ref(false);
const isLoading = ref(true);

const statusOptions = [
    { value: 'IN REVIEW', label: 'IN REVIEW' },
    { value: 'APROBATA', label: 'APROBATA' },
    { value: 'RESPINSA', label: 'RESPINSA' }
];

const complaint = reactive({
    id: props.complaintId,
    subject: '',
    against: '',
    submitter: '',
    date: '',
    status: '',
    description: '',
    investigation: '',
    decision: ''
});

const originalComplaint = ref(null);

onMounted(() => {
    console.log('[COMPLAINT DETAIL] Mounted for ID:', props.complaintId);
    loadComplaint();
    if (mp && mp.events) {
        mp.events.add('mdt:complaints:receiveById', handleComplaintReceived);
        mp.events.add('mdt:complaints:receiveUpdate', handleComplaintUpdated);
    }
});

function loadComplaint() {
    isLoading.value = true;
    console.log('[COMPLAINT DETAIL] Loading complaint:', props.complaintId);
    if (mp && mp.events) {
        mp.events.call('mdt:complaints:getById', parseInt(props.complaintId));
    }
}

function handleComplaintReceived(responseJson) {
    try {
        console.log('[COMPLAINT DETAIL] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.complaint) {
            Object.assign(complaint, response.complaint);
            originalComplaint.value = JSON.parse(JSON.stringify(response.complaint));
            console.log('[COMPLAINT DETAIL] Loaded successfully');
        }
    } catch (e) {
        console.error('[ComplaintDetail] Error:', e);
        console.log('[COMPLAINT DETAIL] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleComplaintUpdated(responseJson) {
    try {
        console.log('[COMPLAINT DETAIL] Update response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.complaint) {
            Object.assign(complaint, response.complaint);
            originalComplaint.value = JSON.parse(JSON.stringify(response.complaint));
            editMode.value = false;
            console.log('[COMPLAINT DETAIL] Updated successfully');
        }
    } catch (e) {
        console.error('[ComplaintDetail] Update error:', e);
        console.log('[COMPLAINT DETAIL] Update error:', e);
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'IN REVIEW': return 'text-yellow-400';
        case 'APROBATA': return 'text-red-400';
        case 'RESPINSA': return 'text-green-400';
        default: return 'text-white/60';
    }
}

function toggleEdit() {
    if (editMode.value) {
        console.log('[COMPLAINT DETAIL] Saving changes');
        if (mp && mp.events) {
            const updates = {
                status: complaint.status,
                investigation: complaint.investigation,
                decision: complaint.decision
            };
            mp.events.call('mdt:complaints:update', parseInt(props.complaintId), JSON.stringify(updates));
        }
    } else {
        editMode.value = true;
    }
}
</script>
