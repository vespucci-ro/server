<template>
    <div class="absolute inset-0 z-[8999] bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl flex items-center justify-center">
        <div class="w-full h-full px-4 py-12 flex flex-col">
            <!-- Call Status -->
            <div class="text-center mb-4">
                <p class="text-white/60 text-xs mb-1">
                    {{ callStatus }}
                </p>
                <p v-if="callDuration" class="text-white/40 text-[10px]">
                    {{ formatDuration(callDuration) }}
                </p>
            </div>

            <!-- Contact Info -->
            <div class="text-center mb-6 flex-1 flex flex-col items-center justify-center">
                <!-- Avatar -->
                <div class="w-20 h-20 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-2xl">
                    <i class="fa-solid fa-user text-white text-2xl"></i>
                </div>

                <!-- Name -->
                <h2 class="text-white text-lg font-bold mb-1">
                    {{ callData.name || 'Unknown' }}
                </h2>

                <!-- Phone Number -->
                <p class="text-white/60 text-xs">
                    {{ callData.phoneNumber }}
                </p>
            </div>

            <!-- Call Controls -->
            <div class="flex items-center justify-center gap-4 mb-4">
                <!-- Mute Button -->
                <button
                    @click="toggleMute"
                    :class="[
                        'w-12 h-12 rounded-full backdrop-blur-md transition-all active:scale-95 flex items-center justify-center',
                        isMuted ? 'bg-white/20 text-white' : 'bg-white/10 text-white/60'
                    ]"
                >
                    <i :class="['fa-solid text-sm', isMuted ? 'fa-microphone-slash' : 'fa-microphone']"></i>
                </button>
            </div>

            <!-- End Call Button -->
            <div class="flex justify-center mb-4">
                <button
                    @click="endCall"
                    class="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 transition-all active:scale-95 flex items-center justify-center shadow-2xl"
                >
                    <i class="fa-solid fa-phone-slash text-white text-lg"></i>
                </button>
            </div>

            <!-- Additional Info -->
            <div class="text-center">
                <p class="text-white/40 text-[10px]">
                    Hold N to talk
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
    callData: {
        type: Object,
        required: true,
    },
    status: {
        type: String,
        default: 'Calling...',
    },
});

const emit = defineEmits(['end']);

const isMuted = ref(false);
const callDuration = ref(0);
let durationInterval = null;

const callStatus = computed(() => {
    if (props.status === 'ringing') return 'Calling...';
    if (props.status === 'active') return 'Connected';
    return props.status;
});

const toggleMute = () => {
    isMuted.value = !isMuted.value;
    // Note: Actual muting is handled by voice system via N key
    // This is just UI state
};

const endCall = () => {
    emit('end');
};

const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

onMounted(() => {
    if (props.status === 'active') {
        durationInterval = setInterval(() => {
            callDuration.value++;
        }, 1000);
    }
});

onUnmounted(() => {
    if (durationInterval) {
        clearInterval(durationInterval);
    }
});
</script>
