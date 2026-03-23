<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-plus mr-2"></i>
                Amenda Noua
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Persoana</label>
                <input v-model="form.person" placeholder="Nume Prenume" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Incalcare</label>
                <input v-model="form.offense" placeholder="ex: Viteza Excesiva" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Suma ($)</label>
                <input v-model.number="form.amount" type="number" placeholder="0" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
            </div>

            <div class="bg-[#212941] p-3">
                <label class="text-white/40 text-xs font-gilroy-regular mb-1 block">Detalii</label>
                <textarea v-model="form.details" placeholder="Detalii despre infractiune..." rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
            </div>

            <button @click="createFine" class="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-check mr-2"></i>
                Emite Amenda
            </button>
        </div>
    </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['fineCreated']);

const form = reactive({
    person: '',
    offense: '',
    amount: 0,
    details: ''
});

onMounted(() => {
    console.log('[CREATE FINE] Mounted');
    if (mp && mp.events) {
        mp.events.add('mdt:fines:receiveCreate', handleFineCreated);
        console.log('[CREATE FINE] Event listener registered');
    }
});

function handleFineCreated(responseJson) {
    try {
        console.log('[CREATE FINE] Received response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.fine) {
            console.log('[CREATE FINE] Fine created successfully');
            emit('fineCreated', response.fine);
            resetForm();
        } else {
            console.log('[CREATE FINE] Failed:', response.message);
        }
    } catch (e) {
        console.error('[CreateFine] Error:', e);
        console.log('[CREATE FINE] Error:', e);
    }
}

function createFine() {
    console.log('[CREATE FINE] Creating fine');
    if (mp && mp.events) {
        const fineData = {
            person: form.person,
            offense: form.offense,
            amount: form.amount,
            details: form.details,
            status: 'NEPLATITA'
        };
        console.log('[CREATE FINE] Fine data:', JSON.stringify(fineData));
        mp.events.call('mdt:fines:create', JSON.stringify(fineData));
        console.log('[CREATE FINE] Event called');
    } else {
        console.log('[CREATE FINE] No mp.events available!');
    }
}

function resetForm() {
    form.person = '';
    form.offense = '';
    form.amount = 0;
    form.details = '';
}
</script>
