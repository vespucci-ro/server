<template>
    <div class="w-full h-full flex flex-col bg-black">
        <!-- Header -->
        <div class="flex items-center justify-between px-4 py-3 pt-12 bg-white/10 backdrop-blur-md border-b border-white/10">
            <button @click="closeApp" class="text-blue-500 text-sm">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-semibold text-white">Maps</h1>
            <div class="w-8"></div>
        </div>

        <!-- Map Container -->
        <div class="flex-1 relative bg-black">
            <GTAVMapTest
                :markers="mapMarkers"
                :focusOnMarker="focusMarkerId"
                @map-click-game="onMapClick"
            />

            <!-- Share Location Button (Floating) -->
            <button
                @click="showShareDialog = true"
                class="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 transition-all active:scale-95 flex items-center justify-center shadow-lg z-10"
                title="Share location"
            >
                <i class="fa-solid fa-location-dot text-white text-lg"></i>
            </button>

            <!-- Center on me Button -->
            <button
                @click="centerOnMe"
                class="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 transition-all active:scale-95 flex items-center justify-center shadow-lg z-10"
                title="Center on me"
            >
                <i class="fa-solid fa-crosshairs text-white text-lg"></i>
            </button>
        </div>

        <!-- Share Location Dialog -->
        <div v-if="showShareDialog" class="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
            <div class="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-2xl p-4 w-64 shadow-2xl">
                <h2 class="text-white text-base font-bold mb-3 flex items-center">
                    <i class="fa-solid fa-share text-blue-400 mr-2"></i>
                    Share Location
                </h2>

                <!-- Contact Dropdown -->
                <div class="mb-3">
                    <label class="text-white/80 text-xs mb-1 block">Select Contact</label>
                    <CustomDropdown
                        :options="contactOptions"
                        :modelValue="selectedContact"
                        @update:modelValue="selectedContact = $event"
                        placeholder="Choose a contact..."
                    />
                </div>

                <!-- Duration Dropdown -->
                <div class="mb-4">
                    <label class="text-white/80 text-xs mb-1 block">Duration</label>
                    <CustomDropdown
                        :options="durationOptions"
                        :modelValue="selectedDuration"
                        @update:modelValue="selectedDuration = $event"
                        placeholder="Select duration..."
                    />
                </div>

                <!-- Actions -->
                <div class="flex gap-3">
                    <button
                        @click="showShareDialog = false"
                        class="flex-1 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 font-medium transition-all active:scale-95"
                    >
                        Cancel
                    </button>
                    <button
                        @click="shareLocation"
                        :disabled="!selectedContact || !selectedDuration"
                        class="flex-1 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white font-medium transition-all active:scale-95"
                    >
                        <i class="fa-solid fa-check mr-1"></i>
                        Share
                    </button>
                </div>
            </div>
        </div>

        <!-- Shared Locations List -->
        <div v-if="sharedLocations.length > 0" class="absolute bottom-20 left-4 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-md rounded-lg border border-blue-400/30 p-3 w-52 max-h-40 overflow-y-auto z-20">
            <div class="flex items-center gap-2 mb-2">
                <i class="fa-solid fa-arrow-up-from-dot text-blue-400 text-xs"></i>
                <h3 class="text-blue-300 text-xs font-bold uppercase">Sharing</h3>
            </div>
            <div v-for="share in sharedLocations" :key="share.id" class="text-xs mb-2 pb-2 border-b border-blue-400/20 last:border-b-0">
                <div class="flex items-center justify-between">
                    <span class="font-medium text-white">{{ share.contactName }}</span>
                    <button
                        @click="stopSharing(share.id)"
                        class="text-red-400 hover:text-red-300 hover:scale-110 transition-transform"
                    >
                        <i class="fa-solid fa-circle-xmark text-xs"></i>
                    </button>
                </div>
                <div class="text-blue-300/70 text-[10px] mt-1">
                    <i class="fa-solid fa-clock text-blue-400/60 mr-1"></i>{{ getTimeRemaining(share) }}
                </div>
            </div>
        </div>

        <!-- Received Locations List -->
        <div v-if="receivedLocations.length > 0" class="absolute top-4 right-4 bg-black/70 backdrop-blur-md rounded-xl border border-white/20 p-3 w-56 max-h-48 overflow-y-auto z-20">
            <h3 class="text-white/80 text-xs font-bold mb-2 uppercase">Received Locations</h3>
            <div v-for="loc in receivedLocations" :key="loc.id" class="text-xs text-white/60 mb-2 pb-2 border-b border-white/10 last:border-b-0">
                <div class="flex items-center justify-between">
                    <span class="font-medium text-white">{{ loc.senderName }}</span>
                </div>
                <div class="text-white/40 text-[10px] mt-1">
                    {{ loc.duration === -1 ? 'Unlimited' : Math.ceil(loc.duration) + ' min' }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { contacts, phoneData } from '../composables';
import GTAVMapTest from '../../new/GTAVMapTest.vue';
import CustomDropdown from '../components/CustomDropdown.vue';

// Map state
const mapMarkers = ref([]);
const focusMarkerId = ref(null);
const myPosition = ref({ x: 0, y: 0 });
let positionInterval = null;
let sharingTimerInterval = null;

// Share dialog state
const showShareDialog = ref(false);
const selectedContact = ref(null);
const selectedDuration = ref(null);
const sharedLocations = ref([]);
const receivedLocations = ref([]);

const onReceivePosition = (x, y) => {
    myPosition.value = { x, y };
    updateMapMarkers();
};

const onShareStarted = (serverShareId, targetPhone) => {
    console.log(`[MAPS UI] Share started with server shareId: ${serverShareId}`);
    const localShare = sharedLocations.value.find(s => s.contactPhone === targetPhone && !s.serverShareId);
    if (localShare) {
        localShare.serverShareId = serverShareId;
        console.log('[MAPS UI] Updated local share with server shareId');
    }
};

const onUpdateReceived = (locationsJson) => {
    try {
        const locations = JSON.parse(locationsJson);
        receivedLocations.value = locations;
        updateMapMarkers();
    } catch (e) {
        console.error('[MAPS UI] Error parsing received locations:', e);
    }
};

// Contact options
const contactOptions = computed(() => {
    return contacts.value.map(c => ({
        label: c.name || c.phone,
        value: c.phone
    }));
});

// Duration options (in minutes)
const durationOptions = ref([
    { label: '5 minutes', value: 5 },
    { label: '15 minutes', value: 15 },
    { label: '30 minutes', value: 30 },
    { label: '1 hour', value: 60 },
    { label: '2 hours', value: 120 },
    { label: 'Until stopped', value: -1 }
]);

// Get player position from game
const updateMyPosition = () => {
    // Request position from client (CEF doesn't have direct access to mp.players.local)
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:maps:requestPosition');
    }
};

// Update map markers with current positions
const updateMapMarkers = () => {
    const myMarker = {
        id: 'me',
        gameX: myPosition.value.x,
        gameY: myPosition.value.y,
        label: 'Me',
        color: 'rgb(59, 130, 246)'
    };

    const receivedMarkers = receivedLocations.value.map(loc => ({
        id: `received_${loc.id}`,
        gameX: loc.position.x,
        gameY: loc.position.y,
        label: loc.senderName,
        color: 'rgb(34, 197, 94)'
    }));

    // Force array replacement to trigger proper reactivity
    mapMarkers.value.splice(0, mapMarkers.value.length, myMarker, ...receivedMarkers);
};

// Listen for position updates from client
onMounted(() => {
    // Load contacts
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:contacts:load');

        // Listen for position updates
        mp.events.add('phone:maps:receivePosition', onReceivePosition);

        // Listen for share started confirmation from server
        mp.events.add('phone:maps:shareStarted', onShareStarted);
    }

    positionInterval = setInterval(updateMyPosition, 500);
    updateSharingTimers();

    // Listen for received locations
    if (typeof mp !== 'undefined') {
        // Request any existing received locations from client
        mp.trigger('phone:maps:getReceived');

        mp.events.add('phone:maps:updateReceived', onUpdateReceived);
    }
});

onUnmounted(() => {
    if (positionInterval) {
        clearInterval(positionInterval);
        positionInterval = null;
    }

    if (sharingTimerInterval) {
        clearInterval(sharingTimerInterval);
        sharingTimerInterval = null;
    }

    if (typeof mp !== 'undefined') {
        mp.events.remove('phone:maps:receivePosition', onReceivePosition);
        mp.events.remove('phone:maps:shareStarted', onShareStarted);
        mp.events.remove('phone:maps:updateReceived', onUpdateReceived);
    }
});

// Map click handler
const onMapClick = (payload) => {
    console.log('Map clicked at:', payload);
};

// Center map on player
const centerOnMe = () => {
    focusMarkerId.value = null; // Reset first
    setTimeout(() => {
        focusMarkerId.value = 'me';
    }, 50);
};

// Share location
const shareLocation = () => {
    if (!selectedContact.value || !selectedDuration.value) return;

    const contactName = contacts.value.find(c => c.phone === selectedContact.value)?.name || selectedContact.value;
    const shareId = `share_${Date.now()}`;
    // selectedDuration.value is already the value from the option object
    const durationValue = typeof selectedDuration.value === 'object' ? selectedDuration.value.value : selectedDuration.value;

    const now = Date.now();
    const shareData = {
        id: shareId,
        contactPhone: selectedContact.value,
        contactName,
        position: { ...myPosition.value },
        duration: durationValue,
        startTime: now,
        expiresAt: durationValue === -1 ? -1 : now + durationValue * 60 * 1000
    };

    sharedLocations.value.push(shareData);

    // Trigger server event to share location
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:maps:shareLocation', selectedContact.value, durationValue, myPosition.value.x, myPosition.value.y);
    }

    // Close dialog and reset
    showShareDialog.value = false;
    selectedContact.value = null;
    selectedDuration.value = null;

    // Update expiration timers
    updateSharingTimers();
};

// Update sharing timers
const updateSharingTimers = () => {
    if (sharingTimerInterval) return;

    sharingTimerInterval = setInterval(() => {
        sharedLocations.value = sharedLocations.value.filter(share => {
            if (share.expiresAt === -1) return true; // unlimited

            if (share.expiresAt && Date.now() > share.expiresAt) {
                stopSharing(share.id);
                return false;
            }
            return true;
        });
    }, 1000);
};

// Stop sharing location
const stopSharing = (shareId) => {
    console.log(`[MAPS UI] stopSharing called with shareId: ${shareId}`);
    const share = sharedLocations.value.find(s => s.id === shareId);
    console.log(`[MAPS UI] Found share:`, share);
    if (share && share.serverShareId) {
        console.log(`[MAPS UI] Stopping share with server ID: ${share.serverShareId}`);
        if (typeof mp !== 'undefined') {
            mp.trigger('phone:maps:stopSharing', share.serverShareId);
        }
    } else {
        console.log(`[MAPS UI] No serverShareId found, share might not have started yet`);
    }
    sharedLocations.value = sharedLocations.value.filter(s => s.id !== shareId);
    console.log(`[MAPS UI] Removed share from UI list`);
};

// Get readable time remaining
const getTimeRemaining = (share) => {
    if (share.duration === -1 || share.expiresAt === -1) return 'Unlimited';
    const remaining = Math.max(0, share.expiresAt - Date.now());
    const minutes = Math.ceil(remaining / 60000);
    if (minutes > 60) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    }
    return `${minutes}m`;
};

// Close app
const closeApp = () => {
    if (positionInterval) {
        clearInterval(positionInterval);
        positionInterval = null;
    }
    if (sharingTimerInterval) {
        clearInterval(sharingTimerInterval);
        sharingTimerInterval = null;
    }
    phoneData.value.currentApp = null;
};
</script>

<style scoped>
::-webkit-scrollbar {
    width: 4px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.3);
}
</style>
