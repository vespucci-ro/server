<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-file-invoice-dollar mr-2"></i>
                Amenda #{{ fine.id }}
            </h2>
            <div class="flex gap-2">
                <button @click="toggleEdit" :class="editMode ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'" class="text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i :class="editMode ? 'fa-solid fa-save' : 'fa-solid fa-edit'"></i>
                    {{ editMode ? 'Salveaza' : 'Editeaza' }}
                </button>
                <button @click="deleteFine" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-trash"></i>
                    Sterge
                </button>
            </div>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status Plata</div>
                <CustomDropdown
                    v-if="editMode"
                    v-model="fine.paid"
                    :options="paidOptions"
                />
                <div v-else class="font-gilroy-bold text-sm" :class="fine.paid ? 'text-green-400' : 'text-yellow-400'">
                    {{ fine.paid ? 'PLATITA' : 'NEPLATITA' }}
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Persoana</div>
                <input v-if="editMode" v-model="fine.person" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ fine.person }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Incalcare</div>
                <input v-if="editMode" v-model="fine.offense" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ fine.offense }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Suma</div>
                <input v-if="editMode" v-model.number="fine.amount" type="number" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                <div v-else class="text-yellow-400 font-gilroy-bold text-lg">${{ fine.amount }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Ofiter</div>
                <div class="text-white font-gilroy-regular text-sm">{{ fine.officer }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Data</div>
                <div class="text-white font-gilroy-regular text-sm">{{ fine.date }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Detalii</div>
                <textarea v-if="editMode" v-model="fine.details" rows="6" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"></textarea>
                <div v-else class="text-white font-gilroy-regular text-sm whitespace-pre-wrap">{{ fine.details }}</div>
            </div>
        </div>

        <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" @click="cancelDeleteFine">
            <div class="bg-[#212941] border border-white/10 p-4 w-[420px]" @click.stop>
                <h3 class="text-white font-gilroy-bold text-sm mb-2">Confirmare Stergere</h3>
                <p class="text-white/70 text-xs font-gilroy-regular mb-4">Sigur vrei sa stergi aceasta amenda?</p>
                <div class="flex justify-end gap-2">
                    <button @click="cancelDeleteFine" class="bg-[#171d2f] hover:bg-[#1e2538] text-white px-3 py-1 text-xs font-gilroy-bold transition">Anuleaza</button>
                    <button @click="confirmDeleteFine" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">Confirma</button>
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
    fineId: String
});

const editMode = ref(false);
const isLoading = ref(true);
const showDeleteConfirm = ref(false);

const paidOptions = [
    { value: false, label: 'NEPLATITA' },
    { value: true, label: 'PLATITA' }
];

const fine = reactive({
    id: props.fineId,
    person: '',
    offense: '',
    amount: 0,
    officer: '',
    date: '',
    paid: false,
    details: ''
});

const originalFine = ref(null);

onMounted(() => {
    loadFine();
    if (mp && mp.events) {
        mp.events.add('mdt:fines:receiveById', handleFineReceived);
        mp.events.add('mdt:fines:receiveUpdate', handleFineUpdated);
    }
});

function loadFine() {
    isLoading.value = true;
    if (mp && mp.events) {
        mp.events.call('mdt:fines:getById', parseInt(props.fineId));
    }
}

function handleFineReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.fine) {
            Object.assign(fine, response.fine);
            originalFine.value = JSON.parse(JSON.stringify(response.fine));
        }
    } catch (e) {
        console.error('[FineDetail] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleFineUpdated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.fine) {
            Object.assign(fine, response.fine);
            originalFine.value = JSON.parse(JSON.stringify(response.fine));
            editMode.value = false;
        }
    } catch (e) {
        console.error('[FineDetail] Update error:', e);
    }
}

function toggleEdit() {
    if (editMode.value) {
        if (mp && mp.events) {
            const updates = {
                person: fine.person,
                offense: fine.offense,
                amount: fine.amount,
                paid: fine.paid,
                details: fine.details
            };
            mp.events.call('mdt:fines:update', parseInt(props.fineId), JSON.stringify(updates));
        }
    } else {
        editMode.value = true;
    }
}
function deleteFine() {
    showDeleteConfirm.value = true;
}

function confirmDeleteFine() {
    if (mp && mp.events) {
        mp.events.call('mdt:fines:delete', parseInt(props.fineId));
    }
    showDeleteConfirm.value = false;
}

function cancelDeleteFine() {
    showDeleteConfirm.value = false;
}
</script>
