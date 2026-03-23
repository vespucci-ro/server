<template>
    <div class="w-full h-full flex flex-col bg-black/5">
        <!-- Header -->
        <div class="flex items-center justify-between px-2 pt-12 pb-4 bg-white/5 backdrop-blur-md">
            <button @click="closeApp" class="text-blue-500 text-sm">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-semibold text-white -ml-6">Contacts</h1>
            <button @click="showAddForm" class="text-blue-500 text-lg">
                <i class="fa-solid fa-plus"></i>
            </button>
        </div>

        <!-- Contact List -->
        <div v-if="currentView === 'list'" class="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            <div v-if="contacts.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                <i class="fa-solid fa-address-book text-4xl mb-2"></i>
                <p class="text-xs">No contacts yet</p>
            </div>

            <div
                v-for="contact in sortedContacts"
                :key="contact.id"
                @click="selectContact(contact)"
                class="bg-white/5 backdrop-blur-md rounded-xl p-3 cursor-pointer hover:bg-white/15 transition-all"
            >
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                            {{ getInitials(contact.name) }}
                        </div>
                        <div>
                            <p class="text-white text-sm font-medium">{{ contact.name }}</p>
                            <p class="text-white/60 text-xs">{{ contact.phone }}</p>
                        </div>
                    </div>
                    <i class="fa-solid fa-chevron-right text-white/40 text-xs"></i>
                </div>
            </div>
        </div>

        <!-- Contact Detail View -->
        <div v-else-if="currentView === 'detail'" class="flex-1 overflow-y-auto">
            <div class="flex flex-col items-center pt-6 pb-4">
                <div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-semibold mb-3">
                    {{ getInitials(selectedContact.name) }}
                </div>
                <h2 class="text-white text-lg font-semibold">{{ selectedContact.name }}</h2>
            </div>

            <div class="px-3 space-y-2">
                <!-- Phone -->
                <div class="bg-white/5 backdrop-blur-md rounded-xl p-3">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                            <i class="fa-solid fa-phone text-green-400 text-xs"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-white/60 text-xs">mobile</p>
                            <p class="text-white text-sm">{{ selectedContact.phone }}</p>
                        </div>
                    </div>
                </div>

                <!-- Email -->
                <div v-if="selectedContact.email" class="bg-white/5 backdrop-blur-md rounded-xl p-3">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <i class="fa-solid fa-envelope text-blue-400 text-xs"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-white/60 text-xs">email</p>
                            <p class="text-white text-sm">{{ selectedContact.email }}</p>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="flex gap-2 pt-4">
                    <button
                        @click="showEditForm"
                        class="flex-1 bg-blue-500/20 backdrop-blur-md rounded-xl py-3 text-blue-400 text-sm font-medium hover:bg-blue-500/30 transition-all"
                    >
                        <i class="fa-solid fa-pen mr-1"></i>
                        Edit
                    </button>
                    <button
                        @click="confirmDelete"
                        class="flex-1 bg-red-500/20 backdrop-blur-md rounded-xl py-3 text-red-400 text-sm font-medium hover:bg-red-500/30 transition-all"
                    >
                        <i class="fa-solid fa-trash mr-1"></i>
                        Delete
                    </button>
                </div>
            </div>
        </div>

        <!-- Add/Edit Form -->
        <div v-else-if="currentView === 'form'" class="flex-1 overflow-y-auto px-3 py-4">
            <div class="space-y-3">
                <!-- Name -->
                <div>
                    <label class="text-white/60 text-xs mb-1 block">Name</label>
                    <input
                        v-model="formData.name"
                        type="text"
                        placeholder="John Doe"
                        class="w-full bg-white/5 backdrop-blur-md rounded-xl px-4 py-3 text-white text-sm placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                </div>

                <!-- Phone -->
                <div>
                    <label class="text-white/60 text-xs mb-1 block">Phone</label>
                    <input
                        v-model="formData.phone"
                        type="tel"
                        placeholder="+1 234 567 8900"
                        class="w-full bg-white/5 backdrop-blur-md rounded-xl px-4 py-3 text-white text-sm placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                </div>

                <!-- Email -->
                <div>
                    <label class="text-white/60 text-xs mb-1 block">Email (optional)</label>
                    <input
                        v-model="formData.email"
                        type="email"
                        placeholder="john@example.com"
                        class="w-full bg-white/5 backdrop-blur-md rounded-xl px-4 py-3 text-white text-sm placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                </div>

                <!-- Buttons -->
                <div class="flex gap-2 pt-4">
                    <button
                        @click="cancelForm"
                        class="flex-1 bg-white/5 backdrop-blur-md rounded-xl py-3 text-white text-sm font-medium hover:bg-white/15 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        @click="saveContact"
                        :disabled="!formData.name || !formData.phone"
                        class="flex-1 bg-blue-500/80 backdrop-blur-md rounded-xl py-3 text-white text-sm font-medium hover:bg-blue-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {{ isEditing ? 'Update' : 'Save' }}
                    </button>
                </div>
            </div>
        </div>

        <!-- Delete Confirmation Modal -->
        <div
            v-if="showDeleteConfirm"
            class="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-6"
            @click.self="showDeleteConfirm = false"
        >
            <div class="bg-white/5 backdrop-blur-md rounded-2xl p-5 max-w-xs w-full">
                <h3 class="text-white text-base font-semibold mb-2">Delete Contact?</h3>
                <p class="text-white/60 text-xs mb-4">
                    Are you sure you want to delete {{ selectedContact?.name }}? This action cannot be undone.
                </p>
                <div class="flex gap-2">
                    <button
                        @click="showDeleteConfirm = false"
                        class="flex-1 bg-white/5 backdrop-blur-md rounded-xl py-2.5 text-white text-sm font-medium hover:bg-white/15 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        @click="deleteContact"
                        class="flex-1 bg-red-500/80 backdrop-blur-md rounded-xl py-2.5 text-white text-sm font-medium hover:bg-red-500 transition-all"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { phoneData, contacts } from '../composables/index.js';

const currentView = ref('list'); // 'list', 'detail', 'form'
const selectedContact = ref(null);
const isEditing = ref(false);
const showDeleteConfirm = ref(false);

const formData = ref({
    name: '',
    phone: '',
    email: ''
});

// Load contacts on mount
onMounted(() => {
    loadContacts();
});

// Computed
const sortedContacts = computed(() => {
    return [...contacts.value].sort((a, b) => a.name.localeCompare(b.name));
});

// Load contacts from client
const loadContacts = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:load');
    }
};

// Add contact via client
const addContact = (name, phone, email) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:add', name, phone, email);
    }
};

// Edit contact via client
const editContact = (id, name, phone, email) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:edit', id, name, phone, email);
    }
};

// Remove contact via client
const removeContact = (id) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:remove', id);
    }
};

// Methods
const closeApp = () => {
    phoneData.value.currentApp = null;
    currentView.value = 'list';
    selectedContact.value = null;
};

const getInitials = (name) => {
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const selectContact = (contact) => {
    selectedContact.value = contact;
    currentView.value = 'detail';
};

const showAddForm = () => {
    isEditing.value = false;
    formData.value = { name: '', phone: '', email: '' };
    currentView.value = 'form';
};

const showEditForm = () => {
    isEditing.value = true;
    formData.value = {
        name: selectedContact.value.name,
        phone: selectedContact.value.phone,
        email: selectedContact.value.email || ''
    };
    currentView.value = 'form';
};

const cancelForm = () => {
    if (selectedContact.value) {
        currentView.value = 'detail';
    } else {
        currentView.value = 'list';
    }
    formData.value = { name: '', phone: '', email: '' };
};

const saveContact = () => {
    if (!formData.value.name || !formData.value.phone) return;

    if (isEditing.value) {
        editContact(selectedContact.value.id, formData.value.name, formData.value.phone, formData.value.email);
        // Update will be handled by the receiveEdit event
        setTimeout(() => {
            selectedContact.value = contacts.value.find(c => c.id === selectedContact.value.id);
            if (selectedContact.value) {
                currentView.value = 'detail';
            }
        }, 100);
    } else {
        addContact(formData.value.name, formData.value.phone, formData.value.email);
        currentView.value = 'list';
    }

    formData.value = { name: '', phone: '', email: '' };
};

const confirmDelete = () => {
    showDeleteConfirm.value = true;
};

const deleteContact = () => {
    if (selectedContact.value) {
        removeContact(selectedContact.value.id);
        showDeleteConfirm.value = false;
        selectedContact.value = null;
        currentView.value = 'list';
    }
};
</script>
