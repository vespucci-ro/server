<template>
    <transition name="fade-slide">
        <div v-if="request"
            class="fixed bottom-[15vh] left-1/2 transform -translate-x-1/2 flex flex-col items-center  p-6 z-[200] min-w-[350px]  ">

            <div class="absolute -top-6 bg-[#ff3251] w-12 h-12 rounded-full flex items-center justify-center ">
                <i class="fas fa-dice text-white text-xl"></i>
            </div>

            <div class="mt-4 text-white text-center font-montserrat text-lg font-bold mb-2">
                <span class="text-[#ff3251]">{{ request.requesterName }}</span> te-a invitat la barbut!
            </div>

            <div class="bg-black/40 rounded-lg py-2 px-8 mb-5 border border-white/5">
                <span class="text-gray-400 text-sm block text-center mb-1">Miza jocului</span>
                <span class="text-[#2ecc71] font-bold text-xl block text-center">${{ request.betAmount.toLocaleString()
                }}</span>
            </div>

            <div class="flex flex-row w-full justify-center gap-4 text-sm font-bold font-montserrat">
                <div @click="respond(true)"
                    class="cursor-pointer flex-1 text-center bg-[#ff3251] hover:bg-[#ff3251]/80 text-white px-4 py-2.5 rounded transition-all duration-200 shadow-[0_0_15px_rgba(255,50,81,0.3)]">
                    <span class="mr-1 opacity-70">Y</span> Acceptă
                </div>
                <div @click="respond(false)"
                    class="cursor-pointer flex-1 text-center bg-gray-800/80 hover:bg-gray-700/80 border border-gray-600 text-white px-4 py-2.5 rounded transition-all duration-200">
                    <span class="text-gray-400 mr-1">N</span> Refuză
                </div>
            </div>

            <div class="w-full bg-gray-800 h-1 mt-4 rounded-full overflow-hidden">
                <div class="h-full bg-[#ff3251] transition-all duration-1000 ease-linear"
                    :style="{ width: `${(timeLeft / 15) * 100}%` }"></div>
            </div>
            <div class="text-gray-400 text-xs mt-2 text-center w-full">
                Expiră în {{ timeLeft }}s
            </div>
        </div>
    </transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface DiceRequestData {
    requesterId: number;
    requesterName: string;
    betAmount: number;
}

const request = ref<DiceRequestData | null>(null);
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

const showRequest = (data: DiceRequestData) => {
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
        // Send response back to client which sends to server
        window.mp.trigger('diceGame:respondToInvite', request.value.requesterId, request.value.betAmount, accepted);
    }

    request.value = null;
};

// Event from layout / client
onMounted(() => {
    window.addEventListener('keyup', handleKeyUp);

    if (typeof window.mp !== 'undefined') {
        window.mp.events.add('diceGame:showInvite', (dataRaw: any) => {
            let data;
            if (typeof dataRaw === 'string') {
                try {
                    data = JSON.parse(dataRaw);
                } catch (e) {
                    console.error('[DiceRequest] Failed to parse JSON', e);
                    return;
                }
            } else {
                data = dataRaw;
            }
            showRequest(data);
        });

        // Hide request if forced closed
        window.mp.events.add('diceGame:hideInvite', () => {
            if (timerInterval) clearInterval(timerInterval);
            request.value = null;
        });
    }
});

onUnmounted(() => {
    window.removeEventListener('keyup', handleKeyUp);
    if (timerInterval) clearInterval(timerInterval);
});
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s ease;
}

.fade-slide-enter-from {
    opacity: 0;
    transform: translate(-50%, 20px) scale(0.95);
}

.fade-slide-leave-to {
    opacity: 0;
    transform: translate(-50%, 20px) scale(0.95);
}
</style>
