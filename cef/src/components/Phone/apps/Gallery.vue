<template>
    <div class="w-full h-full flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <!-- Header -->
        <div class="px-4 py-3 pt-12 flex items-center justify-between backdrop-blur-2xl bg-white/10 border-b border-white/20">
            <button @click="closeGallery" class="text-white/80 hover:text-white transition-colors">
                <i class="fa-solid fa-chevron-left text-lg"></i>
            </button>
            <h1 class="text-white font-semibold text-lg">Gallery</h1>
            <div class="w-6"></div>
        </div>

        <!-- Photo Grid -->
        <div v-if="!selectedPhoto" class="flex-1 overflow-y-auto p-4">
            <!-- Loading State -->
            <div v-if="isLoading" class="flex items-center justify-center h-full">
                <div class="flex flex-col items-center gap-3">
                    <div class="w-12 h-12 border-3 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
                    <p class="text-white/60 text-sm">Loading photos...</p>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="photos.length === 0" class="flex flex-col items-center justify-center h-full text-white/40">
                <i class="fa-solid fa-images text-6xl mb-4"></i>
                <p class="text-sm">No photos yet</p>
                <p class="text-xs mt-2">Take some photos with the camera</p>
            </div>

            <!-- Photo Grid -->
            <div v-else class="grid grid-cols-3 gap-2">
                <button
                    v-for="media in photos"
                    :key="media.mediaId"
                    @click="openPhoto(media)"
                    class="relative aspect-square rounded-xl overflow-hidden bg-white/10 backdrop-blur-xl border border-white/20 hover:border-white/40 transition-all hover:scale-105 active:scale-95"
                >
                    <img
                        v-if="media.mediaType === 'photo' || media.mediaUrl.endsWith('.gif')"
                        :key="media.mediaUrl"
                        :src="media.mediaUrl"
                        :alt="media.mediaId"
                        class="w-full h-full object-cover"
                        @load="markMediaLoaded(media.mediaId)"
                        @error="markMediaLoaded(media.mediaId)"
                    />
                    <video
                        v-else-if="media.mediaUrl.endsWith('.webm')"
                        :key="media.mediaUrl"
                        :src="media.mediaUrl"
                        class="w-full h-full object-cover"
                        muted
                        loop
                        autoplay
                        playsinline
                        @loadeddata="markMediaLoaded(media.mediaId)"
                        @error="markMediaLoaded(media.mediaId)"
                    />
                    <div v-if="media.mediaType === 'video'" class="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">
                        {{ media.mediaUrl.endsWith('.webm') ? 'VIDEO' : 'GIF' }}
                    </div>
                    <div
                        v-if="media.mediaType === 'video' && !isMediaLoaded(media.mediaId)"
                        class="absolute inset-0 flex flex-col items-center justify-center bg-black/60"
                    >
                        <div class="w-8 h-8 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                        <p class="mt-2 text-[10px] text-white/80">Loading video…</p>
                    </div>
                </button>
            </div>
        </div>

        <!-- Photo Detail View -->
        <div v-else class="flex-1 flex flex-col bg-black">
            <!-- Photo Detail Header -->
            <div class="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 pt-12 bg-black to-transparent">
                <button @click="closePhotoDetail" class="text-white/80 hover:text-white transition-colors">
                    <i class="fa-solid fa-xmark text-xl"></i>
                </button>
                <div class="flex items-center gap-3">
                    <button
                        @click="setAsWallpaper"
                        class="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
                    >
                        <i class="fa-solid fa-image text-sm"></i>
                    </button>
                    <button
                        @click="sharePhoto"
                        class="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
                    >
                        <i class="fa-solid fa-share-nodes text-sm"></i>
                    </button>
                    <button
                        @click="deletePhoto"
                        class="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-red-500/30 transition-all"
                    >
                        <i class="fa-solid fa-trash text-sm"></i>
                    </button>
                </div>
            </div>

            <!-- Photo Display -->
            <div class="flex-1 flex items-center justify-center overflow-hidden">
                <img
                    v-if="selectedPhoto.mediaType === 'photo' || selectedPhoto.mediaUrl.endsWith('.gif')"
                    :src="selectedPhoto.mediaUrl"
                    :alt="selectedPhoto.mediaId"
                    :class="[
                        'h-full',
                        selectedPhoto.isSelfie ? 'camera-crop-selfie object-cover' : 'camera-crop-normal object-cover'
                    ]"
                />
                <video
                    v-else-if="selectedPhoto.mediaUrl.endsWith('.webm')"
                    :src="selectedPhoto.mediaUrl"
                    class="h-full object-cover"
                    controls
                    loop
                    autoplay
                    playsinline
                />
            </div>

            <!-- Photo Info -->
            <div class="px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
                <p class="text-white/60 text-xs text-center">
                    {{ formatDate(selectedPhoto.createdAt) }}
                </p>
            </div>
        </div>

        <!-- Share Modal -->
        <div v-if="showShareModal" class="absolute inset-0 bg-black/70 backdrop-blur-xl flex items-end z-50">
            <div class="w-full bg-gradient-to-b from-gray-800 to-gray-900 rounded-t-3xl border-t border-white/10 shadow-2xl animate-slide-up">
                <!-- Modal Header -->
                <div class="px-4 py-4 border-b border-white/10">
                    <div class="flex items-center justify-between">
                        <h3 class="text-white font-semibold text-lg">Share Photo</h3>
                        <button @click="closeShareModal" class="text-white/60 hover:text-white">
                            <i class="fa-solid fa-xmark text-xl"></i>
                        </button>
                    </div>
                </div>

                <!-- Contact List -->
                <div class="px-4 py-4 max-h-96 overflow-y-auto">
                    <div v-if="contacts.length === 0" class="text-center text-white/40 py-8">
                        <p class="text-sm">No contacts available</p>
                    </div>
                    <div v-else class="space-y-2">
                        <button
                            v-for="contact in contacts"
                            :key="contact.id"
                            @click="sendPhotoToContact(contact)"
                            class="w-full flex items-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 transition-all"
                        >
                            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                                {{ contact.name.charAt(0).toUpperCase() }}
                            </div>
                            <div class="flex-1 text-left">
                                <p class="text-white font-medium text-sm">{{ contact.name }}</p>
                                <p class="text-white/50 text-xs">{{ contact.phone }}</p>
                            </div>
                            <i class="fa-solid fa-paper-plane text-white/40"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Delete Confirmation Modal -->
        <div v-if="showDeleteConfirm" class="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div class="mx-4 w-full max-w-xs bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl border border-white/10 shadow-2xl p-6">
                <div class="text-center mb-6">
                    <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                        <i class="fa-solid fa-trash text-2xl text-red-400"></i>
                    </div>
                    <h3 class="text-white font-semibold text-lg mb-2">Delete Photo?</h3>
                    <p class="text-white/60 text-sm">This action cannot be undone</p>
                </div>
                <div class="flex gap-3">
                    <button
                        @click="showDeleteConfirm = false"
                        class="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        @click="confirmDelete"
                        class="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-all"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { phoneData } from '../composables/index.js';

const mp = window.mp;

// State
const isLoading = ref(true);
const photos = ref([]);
const selectedPhoto = ref(null);
const showShareModal = ref(false);
const showDeleteConfirm = ref(false);
const contacts = ref([]);
const mediaLoaded = ref({});

// Methods
const closeGallery = () => {
    phoneData.value.currentApp = null;
};

const loadPhotos = async () => {
    isLoading.value = true;
    if (typeof mp !== 'undefined') {
        console.log('[GALLERY UI] Requesting photos from client');
        mp.trigger('phone:gallery:getPhotos');
    } else {
        console.error('[GALLERY UI] mp is undefined');
        isLoading.value = false;
    }
};

const openPhoto = (photo) => {
    selectedPhoto.value = photo;
};

const markMediaLoaded = (mediaId) => {
    mediaLoaded.value = { ...mediaLoaded.value, [mediaId]: true };
};

const isMediaLoaded = (mediaId) => {
    return !!mediaLoaded.value[mediaId];
};

const closePhotoDetail = () => {
    selectedPhoto.value = null;
};

const sharePhoto = () => {
    showShareModal.value = true;
    loadContacts();
};

const setAsWallpaper = () => {
    if (!selectedPhoto.value) return;

    if (selectedPhoto.value.mediaType === 'video') {
        console.log('[GALLERY UI] Wallpaper not supported for video');
        closePhotoDetail();
        return;
    }

    console.log('[GALLERY UI] Setting wallpaper:', selectedPhoto.value.mediaUrl);
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:gallery:setWallpaper', selectedPhoto.value.mediaUrl);
    }
    closePhotoDetail();
};

const closeShareModal = () => {
    showShareModal.value = false;
};

const loadContacts = async () => {
    if (typeof mp !== 'undefined') {
        console.log('[GALLERY UI] Requesting contacts');
        mp.trigger('phone:gallery:getContacts');
    }
};

const sendPhotoToContact = async (contact) => {
    if (!selectedPhoto.value) return;

    console.log('[GALLERY UI] Sharing media with contact:', contact.name);
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:gallery:sharePhoto', JSON.stringify({
            photoId: selectedPhoto.value.mediaId,
            photoUrl: selectedPhoto.value.mediaUrl,
            contactId: contact.id,
            contactPhone: contact.phone
        }));
    }

    closeShareModal();
    closePhotoDetail();

    // Show success message
    console.log('[GALLERY UI] Photo shared successfully');
};

const deletePhoto = () => {
    showDeleteConfirm.value = true;
};

const confirmDelete = () => {
    if (!selectedPhoto.value) return;

    console.log('[GALLERY UI] Deleting media:', selectedPhoto.value.mediaId);
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:gallery:deleteMedia', JSON.stringify({
            mediaId: selectedPhoto.value.mediaId,
            mediaType: selectedPhoto.value.mediaType,
        }));
    }

    showDeleteConfirm.value = false;
    selectedPhoto.value = null;
};

const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Event listeners
onMounted(() => {
    console.log('[GALLERY UI] Gallery app mounted');
    loadPhotos();

    if (typeof mp !== 'undefined') {
        // Listen for photos response
        mp.events.add('phone:gallery:photosReceived', (photosJson) => {
            console.log('[GALLERY UI] Photos received:', photosJson);
            try {
                const data = JSON.parse(photosJson);
                photos.value = data.photos || [];
                mediaLoaded.value = {};
                isLoading.value = false;
            } catch (e) {
                console.error('[GALLERY UI] Error parsing photos:', e);
                isLoading.value = false;
            }
        });

        // Listen for contacts response
        mp.events.add('phone:gallery:contactsReceived', (contactsJson) => {
            console.log('[GALLERY UI] Contacts received:', contactsJson);
            try {
                const data = JSON.parse(contactsJson);
                contacts.value = data.contacts || [];
            } catch (e) {
                console.error('[GALLERY UI] Error parsing contacts:', e);
            }
        });

        // Listen for photo deleted
        mp.events.add('phone:gallery:mediaDeleted', (mediaId) => {
            console.log('[GALLERY UI] Media deleted:', mediaId);
            photos.value = photos.value.filter(p => p.mediaId !== mediaId);
        });

        // Listen for photo shared
        mp.events.add('phone:gallery:photoShared', (result) => {
            console.log('[GALLERY UI] Photo shared:', result);
        });
    }
});
</script>

<style scoped>
@keyframes slide-up {
    from {
        transform: translateY(100%);
    }
    to {
        transform: translateY(0);
    }
}

.animate-slide-up {
    animation: slide-up 0.3s ease-out;
}
</style>
