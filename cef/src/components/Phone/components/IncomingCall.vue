<template>
    <div class="absolute top-0 left-0 w-full px-3 pt-12 z-[9000] pointer-events-none">
        <div class="mb-2 p-3 bg-black/80 backdrop-blur-xl rounded-2xl shadow-xl pointer-events-auto">
            <div class="flex items-start gap-3">
                <!-- App Icon -->
                <div
                    class="relative w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-lg shadow-lg overflow-hidden"
                    style="background-color: #34C759"
                >
                    <!-- Gradient overlay -->
                    <div class="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/30"></div>

                    <!-- Dot pattern -->
                    <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 8px 8px;"></div>

                    <!-- Icon -->
                    <i class="fa-solid fa-phone relative z-10 drop-shadow-md"></i>

                    <!-- Shine effect -->
                    <div class="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-xl"></div>
                </div>

                <!-- Content -->
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-white font-semibold text-sm">Phone</span>
                        <span class="text-gray-400 text-xs">now</span>
                    </div>
                    <div class="text-white font-medium text-sm mb-1">
                        {{ callData.name || 'Unknown' }}
                    </div>
                    <div class="text-gray-300 text-xs mb-2">
                        {{ callData.phoneNumber }}
                    </div>

                    <!-- Action Buttons -->
                    <div class="flex gap-2">
                        <button
                            @click="decline"
                            class="flex-1 bg-red-500/80 hover:bg-red-500 rounded-full py-1.5 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                        >
                            <i class="fa-solid fa-phone-slash text-white text-xs"></i>
                            <span class="text-white text-xs font-medium">Decline</span>
                        </button>
                        <button
                            @click="accept"
                            class="flex-1 bg-green-500/80 hover:bg-green-500 rounded-full py-1.5 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                        >
                            <i class="fa-solid fa-phone text-white text-xs"></i>
                            <span class="text-white text-xs font-medium">Accept</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
    callData: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(['accept', 'decline']);

const accept = () => {
    emit('accept');
};

const decline = () => {
    emit('decline');
};
</script>
