<template>
    <div class="w-full h-full flex flex-col text-white bg-[radial-gradient(circle_at_top,#3a0707_0%,#120f12_52%,#09090b_100%)]">
        <div class="flex items-center justify-between px-4 py-3 pt-12 bg-black/25 backdrop-blur-sm border-b border-white/10">
            <button @click="closeApp" class="text-red-300 text-sm hover:text-red-200 transition-colors">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-semibold tracking-wide">Emergency</h1>
            <div class="w-8"></div>
        </div>

        <div class="flex-1 overflow-y-auto px-4 pb-4 pt-3 space-y-3">
            <div class="rounded-2xl border border-red-300/20 bg-red-500/10 p-4 backdrop-blur-md">
                <p class="text-[11px] uppercase tracking-[0.2em] text-red-200/70">112 Quick Dispatch</p>
                <h2 class="text-lg font-semibold leading-tight mt-1">Choose a service and send your location instantly.</h2>
                <p class="text-xs text-white/70 mt-1">All online members of the selected faction will receive a notification and waypoint.</p>
            </div>

            <div class="space-y-2">
                <button
                    v-for="service in services"
                    :key="service.name"
                    @click="selectedService = service.name"
                    :class="[
                        'w-full text-left rounded-2xl p-4 border transition-all duration-200',
                        selectedService === service.name
                            ? 'border-white/60 bg-white/15 scale-[1.01] shadow-lg shadow-black/20'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                    ]"
                >
                    <div class="flex items-start justify-between gap-3">
                        <div>
                            <p class="text-sm font-semibold">{{ service.name }}</p>
                            <p class="text-xs text-white/70 mt-1">{{ service.description }}</p>
                        </div>
                        <div :class="['w-10 h-10 rounded-xl flex items-center justify-center text-lg border', service.badgeClass]">
                            <i :class="service.icon"></i>
                        </div>
                    </div>
                </button>
            </div>

            <div class="rounded-2xl border border-white/10 bg-black/25 p-3">
                <label class="block text-xs uppercase tracking-[0.12em] text-white/60 mb-2">Optional details</label>
                <textarea
                    v-model="note"
                    maxlength="140"
                    rows="3"
                    placeholder="Short details (ex: shots fired, severe injury, hit and run)."
                    class="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm placeholder:text-white/30 focus:outline-none focus:border-red-300/60"
                ></textarea>
                <div class="text-right text-[11px] text-white/45 mt-1">{{ note.length }}/140</div>
            </div>

            <button
                @click="sendEmergency"
                :disabled="!selectedService || isSubmitting"
                class="w-full rounded-2xl py-3 font-semibold bg-gradient-to-r from-red-600 to-orange-500 hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
                <i class="fa-solid fa-bell mr-2"></i>
                {{ isSubmitting ? 'Sending...' : 'Send Emergency Alert' }}
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { phoneData } from '../composables/index.js';

const services = [
    {
        name: 'Politia Romana',
        description: 'Dispatch officers for crime, violence, robbery or public danger.',
        icon: 'fa-solid fa-shield-halved',
        badgeClass: 'bg-blue-500/20 border-blue-300/30 text-blue-200'
    },
    {
        name: 'Spital',
        description: 'Dispatch medical team for injuries, accidents and critical health events.',
        icon: 'fa-solid fa-kit-medical',
        badgeClass: 'bg-emerald-500/20 border-emerald-300/30 text-emerald-200'
    }
];

const selectedService = ref('');
const note = ref('');
const isSubmitting = ref(false);

const closeApp = () => {
    phoneData.value.currentApp = null;
};

const sendEmergency = () => {
    if (!selectedService.value || isSubmitting.value) return;
    if (typeof mp === 'undefined') return;

    isSubmitting.value = true;
    mp.trigger('phone:emergency:request', selectedService.value, note.value.trim());

    setTimeout(() => {
        isSubmitting.value = false;
    }, 700);
};
</script>
