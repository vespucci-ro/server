<template>
    <div
        class="fixed top-1/2 left-1/2 !font-gilroy-bold -translate-x-1/2 -translate-y-1/2 min-w-[30vw] min-h-[20vh] bg-zinc-900 rounded-xl flex flex-col p-6">
        <span class="text-white text-lg">Creează o ușă</span>
        <div class="flex flex-col mt-5 gap-3">
            <div class="flex flex-col">
                <span class="text-white/50 !font-gilroy-light">Introdu mai jos numele ușii</span>
                <input type="text" v-model="doorName" @input="validateName"
                    class="w-full bg-zinc-800 outline-none text-white rounded-md p-2 mt-2" placeholder="Numele ușii">
                <span v-if="nameError" class="text-red-500 text-xs mt-1">Sunt permise doar litere și spații.</span>
            </div>
            <div class="flex flex-col">
                <span class="text-white/50 !font-gilroy-light">Introdu mai jos numele facțiunii/job-ului care va avea
                    acces</span>
                <span class="text-white/20 !font-gilroy-light text-xs">Lasă liber pentru orice job/facțiune</span>
                <input type="text" v-model="factionOrJob"
                    class="w-full bg-zinc-800 outline-none text-white rounded-md p-2 mt-2" placeholder="Job/Facțiune">
            </div>
            <button @click="createDoor" :disabled="nameError || !doorName"
                class="w-full bg-zinc-800 outline-none text-white rounded-md p-2 mt-2 hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Creează</button>
        </div>
    </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const doorName = ref('');
const factionOrJob = ref('');
const nameError = ref(false);

function validateName() {
    const regex = /^[a-zA-Z\s]*$/;
    nameError.value = !regex.test(doorName.value);
}

const mp = window.mp || { events: { add: () => { }, call: () => { } }, trigger: () => { } };

function closeUI(success = false) {
    if (!success) {
        mp.trigger('doorCreateResponse', false);
    }
    emit('request-close');
}

function handleEsc(e) {
    if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeUI(false);
    }
}

onMounted(() => {
    window.addEventListener('keyup', handleEsc);
});

onUnmounted(() => {
    window.removeEventListener('keyup', handleEsc);
});

watch(
    () => props.openNonce,
    () => {
        doorName.value = '';
        factionOrJob.value = '';
        nameError.value = false;
    },
    { immediate: true }
);

function createDoor() {
    if (nameError.value || !doorName.value) return;
    mp.trigger('doorCreateResponse', true, doorName.value, factionOrJob.value);
    emit('request-close');
}
</script>
