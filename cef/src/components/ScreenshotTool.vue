<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;
const selectedItem = ref(null);

// Component/Prop lists matching the provided config
const components = [
    { id: 1, name: 'Masks' },
    { id: 3, name: 'Torsos' },
    { id: 4, name: 'Legs' },
    { id: 5, name: 'Bags' },
    { id: 6, name: 'Shoes' },
    { id: 7, name: 'Accessories' },
    { id: 8, name: 'Undershirts' },
    { id: 9, name: 'Body Armors' },
    { id: 11, name: 'Tops' }
];

const propItems = [
    { id: 0, name: 'Hats' },
    { id: 1, name: 'Glasses' },
    { id: 2, name: 'Ears' },
    { id: 6, name: 'Watches' },
    { id: 7, name: 'Bracelets' },
];

const selectItem = (type, item) => {
    selectedItem.value = { type, ...item };
    if (mp) {
        mp.trigger('screenshotTool:select', type, item.id);
    }
};

const startScreenshot = () => {
    if (mp) {
        mp.trigger('screenshotTool:start');
    }
};

const startAll = () => {
    if (mp) {
        mp.trigger('screenshotTool:startAll');
    }
};

const close = () => {
    if (mp) mp.trigger('screenshotTool:close');
    emit('request-close');
};

watch(
    () => props.openNonce,
    () => {
        selectedItem.value = null;
    },
    { immediate: true }
);
</script>

<template>
    <div
        class="fixed right-0 top-0 h-screen w-[300px] bg-black/90 p-4 text-white font-agency overflow-y-auto border-l border-white/10">
        <h2 class="text-2xl font-bold mb-4 text-[#FFA800] uppercase">Screenshot Tool</h2>

        <div class="mb-6">
            <h3 class="text-lg font-bold mb-2 text-white/50 uppercase">Components</h3>
            <div class="space-y-1">
                <div v-for="comp in components" :key="'c' + comp.id" @click="selectItem('component', comp)"
                    :class="{ 'bg-[#FFA800] text-black border-[#FFA800]': selectedItem?.type === 'component' && selectedItem?.id === comp.id, 'hover:bg-white/10 border-white/10': selectedItem?.id !== comp.id }"
                    class="p-2 border rounded cursor-pointer transition-colors text-sm uppercase font-bold">
                    {{ comp.name }}
                </div>
            </div>
        </div>

        <div class="mb-6">
            <h3 class="text-lg font-bold mb-2 text-white/50 uppercase">Props</h3>
            <div class="space-y-1">
                <div v-for="prop in propItems" :key="'p' + prop.id" @click="selectItem('prop', prop)"
                    :class="{ 'bg-[#FFA800] text-black border-[#FFA800]': selectedItem?.type === 'prop' && selectedItem?.id === prop.id, 'hover:bg-white/10 border-white/10': selectedItem?.id !== prop.id }"
                    class="p-2 border rounded cursor-pointer transition-colors text-sm uppercase font-bold">
                    {{ prop.name }}
                </div>
            </div>
        </div>

        <div class="space-y-2 mt-auto pt-4 border-t border-white/10">
            <button @click="startScreenshot"
                class="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold uppercase rounded transition-colors shadow-lg">
                Start Selected
            </button>
            <button @click="startAll"
                class="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase rounded transition-colors shadow-lg">
                Screenshot All Categories
            </button>
            <button @click="close"
                class="w-full py-2 bg-red-900/50 hover:bg-red-800 text-white font-bold uppercase rounded transition-colors">
                Close
            </button>
        </div>
    </div>
</template>

<style scoped>
.font-agency {
    font-family: 'Agency FB', sans-serif;
}
</style>
