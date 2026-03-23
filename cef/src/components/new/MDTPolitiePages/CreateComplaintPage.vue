<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-plus mr-2"></i>
                Reclamatie Noua
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Subiect</label>
                <input v-model="form.subject" placeholder="ex: Abuz de putere" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Impotriva (Nume Ofiter)</label>
                <input v-model="form.against" placeholder="ex: John Doe" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Reclamant</label>
                <input v-model="form.submitter" placeholder="ex: Jane Smith" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Descriere</label>
                <textarea v-model="form.description" placeholder="Descriere detaliata a reclamatiei..." rows="10" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <div class="flex gap-2">
                <button @click="createComplaint" class="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                    <i class="fa-solid fa-check mr-2"></i>
                    Creaza Reclamatie
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['complaintCreated']);

const form = reactive({
    subject: '',
    against: '',
    submitter: '',
    description: ''
});

onMounted(() => {
    console.log('[CREATE COMPLAINT] Mounted');
    if (mp && mp.events) {
        mp.events.add('mdt:complaints:receiveCreate', handleComplaintCreated);
        console.log('[CREATE COMPLAINT] Event listener registered');
    }
});

function handleComplaintCreated(responseJson) {
    try {
        console.log('[CREATE COMPLAINT] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.complaint) {
            console.log('[CREATE COMPLAINT] Complaint created successfully');
            emit('complaintCreated', response.complaint);
            resetForm();
        } else {
            console.log('[CREATE COMPLAINT] Failed:', response.message);
        }
    } catch (e) {
        console.error('[CreateComplaint] Error:', e);
        console.log('[CREATE COMPLAINT] Error:', e);
    }
}

function createComplaint() {
    console.log('[CREATE COMPLAINT] Creating complaint');
    if (mp && mp.events) {
        const complaintData = {
            subject: form.subject,
            against: form.against,
            submitter: form.submitter,
            description: form.description,
            status: 'PENDING'
        };
        console.log('[CREATE COMPLAINT] Complaint data:', JSON.stringify(complaintData));
        mp.events.call('mdt:complaints:create', JSON.stringify(complaintData));
        console.log('[CREATE COMPLAINT] Event called');
    } else {
        console.log('[CREATE COMPLAINT] No mp.events available!');
    }
}

function resetForm() {
    form.subject = '';
    form.against = '';
    form.submitter = '';
    form.description = '';
}
</script>
