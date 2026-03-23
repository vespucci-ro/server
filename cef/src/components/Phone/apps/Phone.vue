<template>
    <div class="w-full h-full flex flex-col bg-black/5">
        <!-- Header -->
        <div class="flex items-center justify-between px-4 py-3 pt-12 bg-white/5 backdrop-blur-md">
            <button @click="closeApp" class="text-blue-500 text-sm">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-semibold text-white">Phone</h1>
            <div class="w-8"></div>
        </div>

        <!-- Content Area -->
        <div class="flex-1 overflow-hidden">
            <!-- Dial Pad View -->
            <div v-if="activeTab === 'dial'" class="h-full flex flex-col p-4">
                <!-- Number Display -->
                <div class="bg-white/5 backdrop-blur-md rounded-2xl p-4 mb-4">
                    <p class="text-white text-2xl text-center font-light tracking-wider min-h-[36px]">
                        {{ dialNumber || '' }}
                    </p>
                </div>

                <!-- Dial Pad -->
                <div class="grid grid-cols-3 gap-3 flex-1 max-h-[320px]">
                    <button
                        v-for="digit in dialPad"
                        :key="digit.num"
                        @click="addDigit(digit.num)"
                        class="bg-white/5 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center hover:bg-white/20 transition-all active:scale-95"
                    >
                        <span class="text-white text-2xl font-light">{{ digit.num }}</span>
                        <span class="text-white/40 text-xs">{{ digit.letters }}</span>
                    </button>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3 mt-4">
                    <button
                        @click="clearDigit"
                        class="flex-1 bg-white/5 backdrop-blur-md rounded-2xl py-3 text-white hover:bg-white/20 transition-all"
                    >
                        <i class="fa-solid fa-delete-left"></i>
                    </button>
                    <button
                        @click="makeCall"
                        :disabled="!dialNumber"
                        class="flex-1 bg-green-500/80 backdrop-blur-md rounded-2xl py-3 text-white hover:bg-green-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-phone text-xl"></i>
                    </button>
                </div>
            </div>

            <!-- Contacts View -->
            <div v-else-if="activeTab === 'contacts'" class="h-full overflow-y-auto px-3 py-2 space-y-2">
                <div v-if="contacts.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                    <i class="fa-solid fa-address-book text-4xl mb-2"></i>
                    <p class="text-xs">No contacts</p>
                </div>

                <div
                    v-for="contact in sortedContacts"
                    :key="contact.id"
                    class="bg-white/5 backdrop-blur-md rounded-xl p-3"
                >
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                                {{ getInitials(contact.name) }}
                            </div>
                            <div class="flex-1">
                                <p class="text-white text-sm font-medium">{{ contact.name }}</p>
                                <p class="text-white/60 text-xs">{{ contact.phone }}</p>
                            </div>
                        </div>
                        <button
                            @click="callContact(contact.phone)"
                            class="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center hover:bg-green-500/30 transition-all"
                        >
                            <i class="fa-solid fa-phone text-green-400"></i>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Recent Calls View -->
            <div v-else-if="activeTab === 'recent'" class="h-full overflow-y-auto px-3 py-2 space-y-2">
                <div v-if="recentCalls.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                    <i class="fa-solid fa-clock-rotate-left text-4xl mb-2"></i>
                    <p class="text-xs">No recent calls</p>
                </div>

                <div
                    v-for="call in recentCalls"
                    :key="call.id"
                    class="bg-white/5 backdrop-blur-md rounded-xl p-3"
                >
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-3 flex-1">
                            <div
                                :class="[
                                    'w-10 h-10 rounded-full flex items-center justify-center',
                                    call.type === 'incoming' ? 'bg-green-500/20' : call.type === 'outgoing' ? 'bg-blue-500/20' : 'bg-red-500/20'
                                ]"
                            >
                                <i
                                    :class="[
                                        'fa-solid',
                                        call.type === 'incoming' ? 'fa-phone-arrow-down-left text-green-400' : call.type === 'outgoing' ? 'fa-phone-arrow-up-right text-blue-400' : 'fa-phone-slash text-red-400'
                                    ]"
                                ></i>
                            </div>
                            <div class="flex-1">
                                <p class="text-white text-sm font-medium">{{ call.name || call.phoneNumber }}</p>
                                <p class="text-white/60 text-xs">{{ formatCallTime(call.timestamp) }}</p>
                            </div>
                        </div>
                        <button
                            @click="callContact(call.phoneNumber)"
                            class="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center hover:bg-green-500/30 transition-all"
                        >
                            <i class="fa-solid fa-phone text-green-400"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Bottom Navigation -->
        <div class="bg-white/5 backdrop-blur-md border-t border-white/10">
            <div class="flex items-center justify-around py-2">
                <button
                    @click="activeTab = 'recent'"
                    :class="[
                        'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all',
                        activeTab === 'recent' ? 'text-blue-400' : 'text-white/60 hover:text-white'
                    ]"
                >
                    <i class="fa-solid fa-clock-rotate-left text-lg"></i>
                    <span class="text-xs">Recent</span>
                </button>
                <button
                    @click="activeTab = 'contacts'"
                    :class="[
                        'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all',
                        activeTab === 'contacts' ? 'text-blue-400' : 'text-white/60 hover:text-white'
                    ]"
                >
                    <i class="fa-solid fa-address-book text-lg"></i>
                    <span class="text-xs">Contacts</span>
                </button>
                <button
                    @click="activeTab = 'dial'"
                    :class="[
                        'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all',
                        activeTab === 'dial' ? 'text-blue-400' : 'text-white/60 hover:text-white'
                    ]"
                >
                    <i class="fa-solid fa-grid-2 text-lg"></i>
                    <span class="text-xs">Keypad</span>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { phoneData, contacts } from '../composables/index.js';

const activeTab = ref('recent');
const dialNumber = ref('');
const recentCalls = ref([]);

const dialPad = [
    { num: '1', letters: '' },
    { num: '2', letters: 'ABC' },
    { num: '3', letters: 'DEF' },
    { num: '4', letters: 'GHI' },
    { num: '5', letters: 'JKL' },
    { num: '6', letters: 'MNO' },
    { num: '7', letters: 'PQRS' },
    { num: '8', letters: 'TUV' },
    { num: '9', letters: 'WXYZ' },
    { num: '*', letters: '' },
    { num: '0', letters: '+' },
    { num: '#', letters: '' },
];

onMounted(() => {
    loadRecentCalls();
});

const sortedContacts = computed(() => {
    return [...contacts.value].sort((a, b) => a.name.localeCompare(b.name));
});

const closeApp = () => {
    phoneData.value.currentApp = null;
};

const getInitials = (name) => {
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const addDigit = (digit) => {
    dialNumber.value += digit;
};

const clearDigit = () => {
    dialNumber.value = dialNumber.value.slice(0, -1);
};

const makeCall = () => {
    if (!dialNumber.value) return;

    if (typeof mp !== 'undefined') {
        mp.trigger('phone:call:make', dialNumber.value);
    }

    // Don't clear dial pad - call screen will take over
};

const callContact = (phoneNumber) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:call:make', phoneNumber);
    }
};

const loadRecentCalls = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:calls:load');
    }
};

const formatCallTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' });
};

// Listen for recent calls from client
if (typeof mp !== 'undefined') {
    mp.events.add('phone:calls:receiveAll', (callsJson) => {
        try {
            const calls = JSON.parse(callsJson);
            recentCalls.value = calls;
        } catch (e) {
            console.error('[PHONE UI] Error parsing recent calls:', e);
        }
    });

    mp.events.add('phone:calls:receiveNew', (callJson) => {
        try {
            const call = JSON.parse(callJson);
            recentCalls.value.unshift(call);
        } catch (e) {
            console.error('[PHONE UI] Error parsing new call:', e);
        }
    });
}
</script>
