<template>
    <div class="w-full h-full flex flex-col bg-[#0b0d12] font-montserrat">
        <!-- Header -->
        <div class="px-4 pt-12 pb-4 flex items-center justify-between border-b border-white/10">
            <button @click="closeApp" class="text-white/80 hover:text-white transition-colors">
                <i class="fa-solid fa-chevron-left text-lg"></i>
            </button>
            <h1 class="text-white text-base font-semibold">Wallet</h1>
            <div class="w-6"></div>
        </div>

        <!-- Wallet Card -->
        <div class="px-4 pt-4">
            <div class="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#0b0d12] border border-white/10">
                <div class="absolute -right-10 -top-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl"></div>
                <div class="absolute right-6 top-6 text-white/30 text-sm">BANK</div>
                <p class="text-white/60 text-xs">VCash</p>
                <div class="mt-3 flex items-end gap-2">
                    <span class="text-white text-3xl font-semibold">${{ formatMoney(bankBalance) }}</span>
                </div>
                <p class="text-white/40 text-[11px] mt-3">{{ playerName || 'Player' }}</p>
            </div>
        </div>

        <!-- Actions -->
        <div class="px-4 pt-4">
            <div class="grid grid-cols-3 gap-3">
                <button class="rounded-2xl bg-white/5 border border-white/10 py-3 text-white text-xs flex flex-col items-center gap-2">
                    <i class="fa-solid fa-arrow-up-right-dots"></i>
                    Send
                </button>
                <button class="rounded-2xl bg-white/5 border border-white/10 py-3 text-white text-xs flex flex-col items-center gap-2">
                    <i class="fa-solid fa-arrow-down"></i>
                    Receive
                </button>
                <button class="rounded-2xl bg-white/5 border border-white/10 py-3 text-white text-xs flex flex-col items-center gap-2">
                    <i class="fa-solid fa-clock"></i>
                    Activity
                </button>
            </div>
        </div>

        <!-- Send Money -->
        <div class="px-4 pt-4 pb-6 flex-1 overflow-y-auto">
            <div class="rounded-3xl p-4 bg-white/5 border border-white/10">
                <p class="text-white/60 text-xs mb-4">Send Money</p>

                <!-- Contact Dropdown -->
                <button
                    @click="toggleDropdown"
                    class="w-full flex items-center justify-between bg-white/5 text-white text-sm px-3 py-2 rounded-2xl border border-white/10"
                >
                    <span class="truncate">
                        {{ selectedContactLabel }}
                    </span>
                    <i class="fa-solid fa-chevron-down text-white/60"></i>
                </button>

                <div v-if="dropdownOpen" class="mt-2 rounded-2xl border border-white/10 bg-[#0f131a] max-h-48 overflow-y-auto">
                    <button
                        v-for="contact in sortedContacts"
                        :key="contact.id"
                        @click="selectContact(contact)"
                        class="w-full text-left px-3 py-2 text-sm text-white/90 hover:bg-white/5"
                    >
                        <div class="flex items-center justify-between">
                            <span class="font-medium">{{ contact.name }}</span>
                            <span class="text-white/50 text-xs">{{ contact.phone }}</span>
                        </div>
                    </button>
                    <div v-if="sortedContacts.length === 0" class="px-3 py-3 text-white/50 text-xs">
                        No contacts
                    </div>
                </div>

                <!-- Amount -->
                <label class="text-white/50 text-[11px] mt-4 block">Amount</label>
                <input
                    v-model.number="amount"
                    type="number"
                    min="1"
                    placeholder="0"
                    class="w-full mt-2 bg-white/5 text-white text-sm px-3 py-2 rounded-2xl border border-white/10 focus:outline-none"
                />

                <button
                    @click="sendMoney"
                    :disabled="!canSend"
                    class="w-full mt-4 bg-emerald-500/90 hover:bg-emerald-500 text-white text-sm font-semibold py-3 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Send
                </button>

                <p v-if="statusMessage" class="text-white/60 text-xs mt-3">
                    {{ statusMessage }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { phoneData, contacts } from '../composables/index.js';

const bankBalance = ref(0);
const playerName = ref('');
const selectedContactPhone = ref('');
const amount = ref(null);
const statusMessage = ref('');
const dropdownOpen = ref(false);

const sortedContacts = computed(() => {
    return [...contacts.value].sort((a, b) => a.name.localeCompare(b.name));
});

const canSend = computed(() => {
    return selectedContactPhone.value && amount.value && amount.value > 0;
});

const selectedContactLabel = computed(() => {
    if (!selectedContactPhone.value) return 'Select contact';
    const match = contacts.value.find(c => c.phone === selectedContactPhone.value);
    return match ? `${match.name} — ${match.phone}` : selectedContactPhone.value;
});

const closeApp = () => {
    phoneData.value.currentApp = null;
};

const formatMoney = (value) => {
    if (typeof value !== 'number') return '0.00';
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const requestData = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:banking:requestData');
        mp.trigger('phone:contacts:load');
    }
};

const sendMoney = () => {
    if (!canSend.value) return;
    statusMessage.value = 'Processing transfer...';
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:banking:transfer', selectedContactPhone.value, Number(amount.value));
    }
};

const toggleDropdown = () => {
    dropdownOpen.value = !dropdownOpen.value;
};

const selectContact = (contact) => {
    selectedContactPhone.value = contact.phone;
    dropdownOpen.value = false;
};

const onBankingData = (dataJson) => {
    try {
        const data = JSON.parse(dataJson);
        if (typeof data.bank === 'number') bankBalance.value = data.bank;
        if (data.name) playerName.value = data.name;
        statusMessage.value = '';
    } catch (e) {
        console.error('[BANKING UI] Failed to parse data:', e);
    }
};

const onTransferResult = (dataJson) => {
    try {
        const result = JSON.parse(dataJson);
        if (result.success) {
            statusMessage.value = 'Transfer completed.';
            if (typeof result.bank === 'number') bankBalance.value = result.bank;
            amount.value = null;
            dropdownOpen.value = false;
        } else {
            statusMessage.value = result.message || 'Transfer failed.';
        }
    } catch (e) {
        console.error('[BANKING UI] Failed to parse transfer result:', e);
    }
};

onMounted(() => {
    requestData();

    if (typeof mp !== 'undefined') {
        mp.events.add('phone:banking:data', onBankingData);
        mp.events.add('phone:banking:transferResult', onTransferResult);
    }
});

onUnmounted(() => {
    if (typeof mp !== 'undefined') {
        mp.events.remove('phone:banking:data', onBankingData);
        mp.events.remove('phone:banking:transferResult', onTransferResult);
    }
});
</script>
