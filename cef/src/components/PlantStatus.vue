<template>
    <div class="fixed inset-0 pointer-events-none !font-montserrat z-[8000]">
        <div v-for="plant in plants" :key="plant.id" class="absolute w-[280px] max-w-[90vw]" :style="{
            left: `${(Number(plant.screenX || 0) * 100) + 16}%`,
            top: `${Number(plant.screenY || 0) * 100}%`,
            transform: 'translate(-50%, -95%)',
        }">
            <div class="bg-black/80 border border-white/10 rounded-xl p-3 shadow-2xl pointer-events-auto">
                <div class="flex flex-row items-center gap-2">
                    <div class="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                        <img :src="`/assets/items/${plant.name}.webp`" class="w-full h-full object-contain" />
                    </div>
                    <div class="flex flex-col min-w-0">
                        <span class="text-white font-bold text-sm truncate">{{ plant.label }}</span>
                        <span class="text-gray-300 text-xs leading-tight">{{ plant.description }}</span>
                    </div>
                </div>

                <div class="w-full h-2.5 bg-white/15 rounded-full mt-3 overflow-hidden">
                    <div class="h-full transition-all duration-300" :class="plant.dead ? 'bg-red-500' : 'bg-green-500'"
                        :style="{ width: `${Math.max(0, Math.min(100, Number(plant.progress || 0)))}%` }" />
                </div>

                <div class="flex flex-col mt-3 gap-1" v-if="Object.keys(plant.requires || {}).length > 0">
                    <span class="text-white font-semibold text-xs">Necesita:</span>
                    <div v-for="(amount, item) in plant.requires" :key="String(item)"
                        class="flex flex-row items-center gap-2">
                        <div class="w-7 h-7 bg-white/5 rounded-sm flex items-center justify-center">
                            <img :src="requiredItemDefinitions[String(item)]?.icon || '/assets/items/unknown.webp'"
                                class="w-2/3 h-2/3 object-contain" />
                        </div>
                        <span class="text-gray-300 text-xs">
                            {{ requiredItemDefinitions[String(item)]?.label || String(item) }} x {{ amount }}
                        </span>
                    </div>
                </div>

                <button v-if="plant.canInteract && (plant.done || plant.canDestroy)" @click="onPlantAction(plant)"
                    class="mt-3 w-full px-3 py-1.5 rounded text-xs font-semibold transition"
                    :class="plant.dead ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'">
                    {{ plant.dead ? 'Distruge' : 'Recolteaza' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

const plants = ref([]);

const requiredItemDefinitions = {
    watering_can_full: {
        label: 'Stropitoare',
        icon: '/assets/items/watering_can_full.webp',
    },
    farm_fertilizer: {
        label: 'Fertilizator',
        icon: '/assets/items/farm_fertilizer.webp',
    },
};

function onPlantsUpdate(payload) {
    try {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        plants.value = Array.isArray(parsed) ? parsed : [];
    } catch {
        plants.value = [];
    }
}

function onPlantAction(plant) {
    if (!plant || !plant.id) return;
    const action = plant.dead ? 'destroy' : 'harvest';
    if (typeof window !== 'undefined' && window.mp) {
        window.mp.trigger('Plants:UiAction', String(plant.id), String(action));
    }
}

onMounted(() => {
    if (typeof window !== 'undefined' && window.mp && window.mp.events) {
        window.mp.events.add('Hud:PlantsUpdate', onPlantsUpdate);
    }
});

onUnmounted(() => {
    if (typeof window !== 'undefined' && window.mp && window.mp.events) {
        window.mp.events.remove('Hud:PlantsUpdate', onPlantsUpdate);
    }
});
</script>