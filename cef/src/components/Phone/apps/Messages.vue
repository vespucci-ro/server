<template>
    <div class="w-full h-full flex flex-col bg-black/5">
        <!-- Header -->
        <div class="flex items-center justify-between px-3 pt-12 pb-4 bg-white/5 backdrop-blur-md">
            <button @click="handleBack" class="text-blue-500 text-sm">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-semibold text-white">
                {{ headerTitle }}
            </h1>
            <button v-if="view === 'threads'" @click="openNew" class="text-blue-500 text-lg">
                <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <div v-else class="w-6"></div>
        </div>

        <!-- Threads View -->
        <div v-if="view === 'threads'" class="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            <div v-if="messageThreads.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                <i class="fa-solid fa-message text-4xl mb-2"></i>
                <p class="text-xs">No messages</p>
            </div>

            <div
                v-for="thread in messageThreads"
                :key="thread.phoneNumber"
                @click="openConversation(thread.phoneNumber, thread.name)"
                class="bg-white/5 backdrop-blur-md rounded-xl p-3 cursor-pointer hover:bg-white/15 transition-all"
            >
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 flex-1">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                            {{ getInitials(thread.name || thread.phoneNumber) }}
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <p class="text-white text-sm font-medium truncate">
                                    {{ thread.name || thread.phoneNumber }}
                                </p>
                                <span v-if="thread.unread" class="text-[10px] bg-blue-500/80 text-white px-1.5 py-0.5 rounded-full">
                                    {{ thread.unread }}
                                </span>
                            </div>
                            <p class="text-white/60 text-xs truncate">{{ thread.lastMessage }}</p>
                        </div>
                    </div>
                    <span class="text-white/40 text-[10px] whitespace-nowrap">
                        {{ formatTime(thread.lastTimestamp) }}
                    </span>
                </div>
            </div>
        </div>

        <!-- New Message View -->
        <div v-else-if="view === 'new'" class="flex-1 overflow-y-auto px-3 py-2 space-y-3">
            <div class="bg-white/5 backdrop-blur-md rounded-xl p-3">
                <label class="text-white/60 text-xs mb-1 block">To</label>
                <input
                    v-model="newPhone"
                    type="tel"
                    placeholder="123-456"
                    class="w-full bg-transparent text-white text-sm placeholder-white/40 focus:outline-none"
                />
            </div>

            <div class="text-white/60 text-xs px-1">Contacts</div>
            <div v-if="contacts.length === 0" class="text-white/40 text-xs px-1">No contacts</div>
            <div
                v-for="contact in sortedContacts"
                :key="contact.id"
                @click="openConversation(contact.phone, contact.name)"
                class="bg-white/5 backdrop-blur-md rounded-xl p-3 cursor-pointer hover:bg-white/15 transition-all"
            >
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                        {{ getInitials(contact.name) }}
                    </div>
                    <div>
                        <p class="text-white text-sm font-medium">{{ contact.name }}</p>
                        <p class="text-white/60 text-xs">{{ contact.phone }}</p>
                    </div>
                </div>
            </div>

            <button
                @click="startConversationWithNumber"
                :disabled="!newPhone"
                class="w-full bg-blue-500/80 backdrop-blur-md rounded-xl py-3 text-white text-sm font-medium hover:bg-blue-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
                Start Conversation
            </button>
        </div>

        <!-- Chat View -->
        <div v-else class="flex-1 flex flex-col">
            <div ref="messagesContainer" class="flex-1 overflow-y-auto max-h-[43vh] px-3 py-3 space-y-2">
                <div v-if="currentMessages.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                    <i class="fa-regular fa-message text-4xl mb-2"></i>
                    <p class="text-xs">No messages yet</p>
                </div>

                <div
                    v-for="msg in currentMessages"
                    :key="msg.id + '-' + msg.timestamp"
                    :class="[ 'flex', isOutgoing(msg) ? 'justify-end' : 'justify-start' ]"
                >
                    <div
                        :class="[
                            'max-w-[75%] rounded-2xl text-sm',
                            isOutgoing(msg) ? 'bg-blue-500/80 text-white rounded-br-sm' : 'bg-white/10 text-white rounded-bl-sm'
                        ]"
                    >
                        <!-- Image Attachment -->
                        <div v-if="msg.photoUrl" class="rounded-t-2xl overflow-hidden">
                            <img
                                :src="msg.photoUrl"
                                :alt="'Shared photo'"
                                class="w-full max-w-xs cursor-pointer hover:opacity-90 transition-opacity"
                                @click="openImage(msg.photoUrl)"
                            />
                        </div>

                        <!-- Location Attachment -->
                        <div v-if="msg.locationData" class="px-3 py-3 flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity" @click="openLocation(msg.locationData)">
                            <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                <i class="fa-solid fa-location-dot text-xl"></i>
                            </div>
                            <div class="flex-1">
                                <p class="font-medium">Location Shared</p>
                                <p class="text-xs text-white/60">Tap to set waypoint</p>
                            </div>
                        </div>

                        <!-- Text Message -->
                        <div v-if="msg.message" class="px-3 py-2">
                            <p class="whitespace-pre-wrap break-words">{{ msg.message }}</p>
                        </div>

                        <!-- Timestamp -->
                        <div :class="['px-3', msg.message ? 'pb-2' : 'py-2']">
                            <span class="block text-[10px] text-white/60">
                                {{ formatTime(msg.timestamp) }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="px-3 absolute bottom-0 w-full pb-3">
                <div class="bg-white/5 backdrop-blur-md rounded-2xl flex items-center gap-2 px-3 py-2">
                    <input
                        v-model="draft"
                        type="text"
                        placeholder="Message"
                        class="flex-1 bg-transparent text-white text-sm placeholder-white/40 focus:outline-none"
                        @keydown.enter.prevent="sendMessage"
                    />
                    <button
                        @click="sendLocation"
                        :disabled="!selectedPhone"
                        class="w-9 h-9 rounded-full bg-purple-500/80 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-location-dot"></i>
                    </button>
                    <button
                        @click="sendMessage"
                        :disabled="!draft"
                        class="w-9 h-9 rounded-full bg-blue-500/80 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, ref, watch, nextTick } from 'vue';
import { phoneData, contacts, messageThreads, messageConversations, activeConversationPhone } from '../composables/index.js';

const view = ref('threads'); // 'threads' | 'chat' | 'new'
const selectedPhone = ref('');
const selectedName = ref('');
const draft = ref('');
const newPhone = ref('');
const messagesContainer = ref(null);

const normalizePhone = (phone) => {
    if (!phone) return '';
    const trimmed = phone.toString().trim();
    if (trimmed.length === 6 && !trimmed.includes('-')) {
        return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
    }
    return trimmed;
};

onMounted(() => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:load');
        mp.trigger('phone:messages:loadThreads');
    }
});

const headerTitle = computed(() => {
    if (view.value === 'chat') return selectedName.value || selectedPhone.value || 'Messages';
    if (view.value === 'new') return 'New Message';
    return 'Messages';
});

const sortedContacts = computed(() => {
    return [...contacts.value].sort((a, b) => a.name.localeCompare(b.name));
});

const currentMessages = computed(() => {
    if (!selectedPhone.value) return [];
    return messageConversations.value[normalizePhone(selectedPhone.value)] || [];
});

const scrollToLatest = async () => {
    await nextTick();
    if (!messagesContainer.value) return;
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
};

const handleBack = () => {
    if (view.value === 'chat' || view.value === 'new') {
        view.value = 'threads';
        selectedPhone.value = '';
        selectedName.value = '';
        draft.value = '';
        newPhone.value = '';
        activeConversationPhone.value = null;
        return;
    }
    phoneData.value.currentApp = null;
};

const openNew = () => {
    view.value = 'new';
    newPhone.value = '';
};

const openConversation = (phoneNumber, name = '') => {
    selectedPhone.value = normalizePhone(phoneNumber);
    selectedName.value = name;
    view.value = 'chat';
    activeConversationPhone.value = normalizePhone(phoneNumber);

    scrollToLatest();

    if (typeof mp !== 'undefined') {
        mp.trigger('phone:messages:loadConversation', normalizePhone(phoneNumber));
    }
};

watch(
    () => [view.value, currentMessages.value.length],
    () => {
        if (view.value === 'chat') {
            scrollToLatest();
        }
    }
);

const startConversationWithNumber = () => {
    if (!newPhone.value) return;
    openConversation(newPhone.value, '');
};

const isOutgoing = (msg) => {
    return msg.senderPhone === phoneData.value.phoneNumber;
};

const sendMessage = () => {
    if (!draft.value || !selectedPhone.value) return;
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:messages:send', normalizePhone(selectedPhone.value), draft.value);
    }
    draft.value = '';
};

const sendLocation = () => {
    if (!selectedPhone.value) return;
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:messages:sendLocation', normalizePhone(selectedPhone.value));
    }
};

const openImage = (photoUrl) => {
    // Open image in full screen (could navigate to gallery or show modal)
    console.log('[MESSAGES] Opening image:', photoUrl);
    // For now, just log it - you could add a modal or navigate to gallery
};

const openLocation = (locationData) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:messages:openLocation', locationData);
    }
};

const getInitials = (value) => {
    const text = (value || '').toString().trim();
    if (!text) return '?';
    const parts = text.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays}d`;

    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' });
};
</script>
