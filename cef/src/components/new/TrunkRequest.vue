<template>
    <transition name="fade-slide">
        <div v-if="request"
            class="fixed bottom-[10vh] left-1/2 transform -translate-x-1/2 flex flex-col items-center bg-[#1a1a1a]/0  rounded-lg p-4 z-[200] min-w-[300px]">
            <div class="text-[#ff3251] mb-2 flex items-center justify-center">
                <i class="fas fa-box-open text-2xl"></i>
            </div>

            <div class="text-white text-center font-montserrat text-lg font-bold mb-4">
                <span class="text-[#ff3251]">{{ request.requesterName }}</span> vrea să se uite la tine în portbagaj
            </div>

            <div class="flex flex-row w-full justify-center gap-4 text-sm font-bold font-montserrat">
                <div @click="respond(true)"
                    class="cursor-pointer bg-[#ff3251]/20 hover:bg-[#ff3251]/40 border border-[#ff3251] text-white px-4 py-2 rounded transition-colors duration-200">
                    <span class="text-[#ff3251] mr-1">Y</span> Acceptă
                </div>
                <div @click="respond(false)"
                    class="cursor-pointer bg-gray-800/80 hover:bg-gray-700/80 border border-gray-600 text-white px-4 py-2 rounded transition-colors duration-200">
                    <span class="text-gray-400 mr-1">N</span> Refuză
                </div>
            </div>

            <div class="text-gray-400 text-xs mt-3 flex items-center space-x-1">
                <i class="fas fa-clock"></i>
                <span>Timp rămas: {{ timeLeft }}s</span>
            </div>
        </div>
    </transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface TrunkRequestData {
    requesterId: number;
    requesterName: string;
    vehicleId: number; // The database remote ID
}

const request = ref<TrunkRequestData | null>(null);
const timeLeft = ref(15);
let timerInterval: any = null;

const handleKeyUp = (e: KeyboardEvent) => {
    if (!request.value) return;

    // Check if player is typing in chat/input
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

    if (e.key.toLowerCase() === 'y') {
        respond(true);
    } else if (e.key.toLowerCase() === 'n') {
        respond(false);
    }
};

const showRequest = (data: TrunkRequestData) => {
    // If another request is active, auto-deny it
    if (request.value) {
        respond(false);
    }

    request.value = data;
    timeLeft.value = 15;

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft.value--;
        if (timeLeft.value <= 0) {
            respond(false); // auto-deny on timeout
        }
    }, 1000);
};

const respond = (accepted: boolean) => {
    if (!request.value) return;

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    if (typeof window.mp !== 'undefined') {
        window.mp.trigger('trunk:handleResponse', request.value.requesterId, request.value.vehicleId, accepted);
    }

    request.value = null;
};

// Event from layout / client
onMounted(() => {
    window.addEventListener('keyup', handleKeyUp);

    if (typeof window.mp !== 'undefined') {
        window.mp.events.add('trunk:showRequest', (dataRaw: any) => {
            let data;
            if (typeof dataRaw === 'string') {
                try {
                    data = JSON.parse(dataRaw);
                } catch (e) {
                    console.error('[TrunkRequest] Failed to parse JSON', e);
                    return;
                }
            } else {
                data = dataRaw;
            }
            showRequest(data);
        });

        // Hide request if the menu gets forced closed or vehicle destroyed
        window.mp.events.add('trunk:hideRequest', () => {
            if (timerInterval) clearInterval(timerInterval);
            request.value = null;
        });
    }
});

onUnmounted(() => {
    window.removeEventListener('keyup', handleKeyUp);
    if (timerInterval) clearInterval(timerInterval);

    if (typeof window.mp !== 'undefined') {
        // Just empty functions to avoid memory leaks if we wanted
    }
});
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s ease;
}

.fade-slide-enter-from {
    opacity: 0;
    transform: translate(-50%, 20px);
}

.fade-slide-leave-to {
    opacity: 0;
    transform: translate(-50%, 20px);
}
</style>
