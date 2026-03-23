<template>
    <div class="w-full h-full flex flex-col bg-black text-white font-montserrat">
        <div class="px-4 pt-12 pb-3 flex items-center justify-between border-b border-white/10">
            <h1 class="text-lg font-semibold">Garage</h1>
            <button @click="refresh" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                <i class="fa-solid fa-rotate"></i>
            </button>
        </div>

        <div class="px-4 py-3 text-xs text-white/60">
            Valet fee: ${{ valetFee }}
        </div>

        <div class="flex-1 overflow-y-auto px-4 pb-4">
            <div v-for="vehicle in vehicles" :key="vehicle.id" class="p-3 mb-3 rounded-2xl bg-white/5 border border-white/10">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-sm font-semibold">{{ vehicle.name }}</p>
                        <p class="text-[10px] text-white/50">{{ vehicle.plate }} · {{ vehicle.model }}</p>
                    </div>
                    <span class="text-[10px] px-2 py-1 rounded-full" :class="vehicle.spawned ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/60'">
                        {{ vehicle.spawned ? 'Spawned' : 'Stored' }}
                    </span>
                </div>
                <div class="mt-3 flex items-center gap-2">
                    <!-- <button @click="spawn(vehicle)" class="flex-1 text-xs py-2 rounded-xl bg-white/10">Spawn</button> -->
                    <button @click="valet(vehicle)" class="flex-1 text-xs py-2 rounded-xl bg-pink-500/80">Valet</button>
                </div>
            </div>
            <p v-if="!vehicles.length" class="text-center text-xs text-white/50">No vehicles found</p>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const vehicles = ref([]);
const valetFee = ref(0);

const refresh = () => {
    if (typeof mp !== 'undefined') mp.trigger('phone:garage:getVehicles');
};

const spawn = (vehicle) => {
    if (typeof mp !== 'undefined') mp.trigger('phone:garage:spawnVehicle', vehicle.id);
};

const valet = (vehicle) => {
    if (typeof mp !== 'undefined') mp.trigger('phone:garage:valet', vehicle.id);
};

const onVehicles = (payload) => {
    const data = JSON.parse(payload || '{}');
    vehicles.value = data.vehicles || [];
    valetFee.value = data.valetFee || 0;
};

const onSpawnResult = (payload) => {
    const data = JSON.parse(payload || '{}');
    if (data.success) refresh();
};

const onValetResult = (payload) => {
    const data = JSON.parse(payload || '{}');
    if (data.success) refresh();
};

onMounted(() => {
    refresh();

    if (typeof mp !== 'undefined') {
        mp.events.add('phone:garage:vehicles', onVehicles);
        mp.events.add('phone:garage:spawnResult', onSpawnResult);
        mp.events.add('phone:garage:valetResult', onValetResult);
    }
});

onUnmounted(() => {
    if (typeof mp !== 'undefined') {
        mp.events.remove('phone:garage:vehicles', onVehicles);
        mp.events.remove('phone:garage:spawnResult', onSpawnResult);
        mp.events.remove('phone:garage:valetResult', onValetResult);
    }
});
</script>
