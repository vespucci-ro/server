<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3 flex justify-between items-center">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-id-badge mr-2"></i>
                {{ officer.name }} - Badge #{{ officer.badge }}
            </h2>
            <button v-if="isBoss && editMode" @click="saveChanges" class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                <i class="fa-solid fa-save"></i>
                Salveaza
            </button>
            <button v-else-if="isBoss" @click="editMode = true" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                <i class="fa-solid fa-edit"></i>
                Editeaza
            </button>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Status</div>
                <CustomDropdown
                    v-if="isBoss && editMode"
                    v-model="officer.status"
                    :options="statusOptions"
                />
                <div v-else class="font-gilroy-bold text-sm" :class="getStatusColor(officer.status)">{{ officer.status }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Grad</div>
                <CustomDropdown
                    v-if="isBoss && editMode"
                    v-model="officer.rank"
                    :options="rankOptions"
                />
                <div v-else class="text-white font-gilroy-bold text-sm">{{ officer.rank }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Call Sign</div>
                <input
                    v-if="isBoss && editMode"
                    v-model="officer.callSign"
                    class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"
                    placeholder="ex: 1-Adam-12"
                />
                <div v-else class="text-white font-gilroy-regular text-sm">{{ officer.callSign || 'N/A' }}</div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-1">Badge Number</div>
                <input
                    v-if="isBoss && editMode"
                    v-model="officer.badge"
                    class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular"
                />
                <div v-else class="text-white font-gilroy-regular text-sm">#{{ officer.badge }}</div>
            </div>

            <div class="bg-[#212941] p-3 grid grid-cols-3 gap-3">
                <div class="bg-[#171d2f] p-2 text-center">
                    <div class="text-blue-400 text-xl font-gilroy-bold">{{ officer.arrests }}</div>
                    <div class="text-white/60 text-xs font-gilroy-regular">Arestari</div>
                </div>
                <div class="bg-[#171d2f] p-2 text-center">
                    <div class="text-yellow-400 text-xl font-gilroy-bold">{{ officer.fines }}</div>
                    <div class="text-white/60 text-xs font-gilroy-regular">Amenzi</div>
                </div>
                <div class="bg-[#171d2f] p-2 text-center">
                    <div class="text-green-400 text-xl font-gilroy-bold">{{ officer.hours }}h</div>
                    <div class="text-white/60 text-xs font-gilroy-regular">Ore</div>
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Certificari</div>
                <div v-if="isBoss && editMode" class="space-y-2">
                    <div class="flex flex-wrap gap-2 mb-2">
                        <span
                            v-for="(cert, idx) in officer.certifications"
                            :key="cert"
                            class="bg-blue-500/20 text-blue-400 px-2 py-1 text-xs font-gilroy-bold flex items-center gap-1"
                        >
                            {{ cert }}
                            <i @click="removeCertification(idx)" class="fa-solid fa-times cursor-pointer hover:text-red-400"></i>
                        </span>
                    </div>
                    <div class="flex gap-2">
                        <input
                            v-model="newCertification"
                            @keyup.enter="addCertification"
                            placeholder="Noua certificare..."
                            class="flex-1 bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular"
                        />
                        <button @click="addCertification" class="bg-green-500 hover:bg-green-600 text-white px-2 py-1 text-xs font-gilroy-bold transition">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
                <div v-else class="flex flex-wrap gap-2">
                    <span v-for="cert in officer.certifications" :key="cert" class="bg-blue-500/20 text-blue-400 px-2 py-1 text-xs font-gilroy-bold">
                        {{ cert }}
                    </span>
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Rapoarte Recente</div>
                <div class="space-y-1">
                    <div v-for="report in officer.recentReports" :key="report" class="text-white/70 font-gilroy-regular text-xs bg-[#171d2f] px-2 py-1">
                        {{ report }}
                    </div>
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Note (Boss Only)</div>
                <textarea
                    v-if="isBoss && editMode"
                    v-model="officer.bossNotes"
                    rows="4"
                    class="w-full bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular"
                    placeholder="Note private despre acest ofiter..."
                ></textarea>
                <div v-else-if="isBoss" class="text-white/70 font-gilroy-regular text-xs whitespace-pre-wrap">
                    {{ officer.bossNotes || 'Fara note' }}
                </div>
            </div>

            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular mb-2">Istoric Disciplinar</div>
                <div v-if="officer.disciplinary.length === 0" class="text-green-400 font-gilroy-regular text-xs">
                    <i class="fa-solid fa-check mr-1"></i>
                    Fara incidente disciplinare
                </div>
                <div v-else class="space-y-1">
                    <div v-for="incident in officer.disciplinary" :key="incident" class="text-yellow-400 font-gilroy-regular text-xs bg-[#171d2f] px-2 py-1">
                        {{ incident }}
                    </div>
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
    officerId: String,
    isBoss: {
        type: Boolean,
        default: false
    }
});

const editMode = ref(false);
const newCertification = ref('');
const isLoading = ref(true);

const statusOptions = [
    { value: 'ON_DUTY', label: 'ON DUTY' },
    { value: 'OFF_DUTY', label: 'OFF DUTY' },
    { value: 'VACATION', label: 'VACATION' },
    { value: 'SUSPENDED', label: 'SUSPENDED' }
];

const rankOptions = ref([]);

const officer = reactive({
    id: props.officerId,
    name: '',
    rank: '',
    badge: '',
    callSign: '',
    status: '',
    arrests: 0,
    fines: 0,
    hours: 0,
    certifications: [],
    recentReports: [],
    disciplinary: [],
    bossNotes: ''
});

onMounted(() => {
    console.log('[OFFICER DETAIL] Mounted, loading officer:', props.officerId);
    loadRanks();
    loadOfficer();
    if (mp && mp.events) {
        mp.events.add('mdt:roster:receiveOfficer', handleOfficerReceived);
        mp.events.add('mdt:roster:receiveUpdate', handleOfficerUpdated);
        mp.events.add('mdt:roster:receiveRanks', handleRanksReceived);
    }
});

function loadRanks() {
    console.log('[OFFICER DETAIL] Loading ranks');
    if (mp && mp.events) {
        mp.events.call('mdt:roster:getRanks');
    }
}

function handleRanksReceived(responseJson) {
    try {
        console.log('[OFFICER DETAIL] Received ranks:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.ranks) {
            rankOptions.value = response.ranks.map(r => ({
                value: r.id,
                label: r.label || r.name
            }));
            console.log('[OFFICER DETAIL] Loaded', rankOptions.value.length, 'ranks');
        }
    } catch (e) {
        console.error('[OfficerDetail] Ranks error:', e);
        console.log('[OFFICER DETAIL] Ranks error:', String(e));
    }
}

function loadOfficer() {
    isLoading.value = true;
    console.log('[OFFICER DETAIL] Loading officer:', props.officerId);
    if (mp && mp.events) {
        mp.events.call('mdt:roster:getOfficer', props.officerId);
    }
}

function handleOfficerReceived(responseJson) {
    try {
        console.log('[OFFICER DETAIL] Received:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success && response.officer) {
            Object.assign(officer, response.officer);
            console.log('[OFFICER DETAIL] Loaded officer:', officer.name);
        }
    } catch (e) {
        console.error('[OfficerDetail] Error:', e);
        console.log('[OFFICER DETAIL] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleOfficerUpdated(responseJson) {
    try {
        console.log('[OFFICER DETAIL] Update response:', responseJson);
        const response = JSON.parse(responseJson);
        if (response.success) {
            console.log('[OFFICER DETAIL] Officer updated successfully');
            editMode.value = false;
            loadOfficer();
        } else {
            console.log('[OFFICER DETAIL] Update failed:', response.message);
        }
    } catch (e) {
        console.error('[OfficerDetail] Update error:', e);
        console.log('[OFFICER DETAIL] Update error:', e);
    }
}

function addCertification() {
    if (newCertification.value.trim()) {
        console.log('[OFFICER DETAIL] Adding certification:', newCertification.value);
        officer.certifications.push(newCertification.value.trim());
        newCertification.value = '';
    }
}

function removeCertification(index) {
    console.log('[OFFICER DETAIL] Removing certification:', officer.certifications[index]);
    officer.certifications.splice(index, 1);
}

function saveChanges() {
    console.log('[OFFICER DETAIL] Saving changes:', officer);
    if (mp && mp.events) {
        mp.events.call('mdt:roster:updateOfficer', JSON.stringify({
            id: officer.id,
            rank: officer.rank,
            status: officer.status,
            callSign: officer.callSign,
            badge: officer.badge,
            certifications: officer.certifications,
            bossNotes: officer.bossNotes
        }));
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'ON_DUTY': return 'text-green-400';
        case 'OFF_DUTY': return 'text-white/60';
        case 'VACATION': return 'text-blue-400';
        default: return 'text-white/60';
    }
}
</script>
