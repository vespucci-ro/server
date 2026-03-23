<template>
    <div v-if="visible"
        class="w-screen h-screen flex flex-row justify-between fixed top-0 left-0 bg-radient-circle-c to-100% from-80% from-transparent to-black">
        <!-- Left side instructions -->
        <div class="absolute left-6 bottom-6 flex flex-col gap-2">
            <div class="flex items-center gap-3 bg-black/40 px-4 py-2 rounded border border-white/10 backdrop-blur-sm">
                <div class="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                    <i class="fas fa-mouse text-white/80"></i>
                </div>
                <div class="flex flex-col">
                    <div class="flex flex-row items-center gap-1">
                        <p class="text-white text-xs font-montserrat font-extrabold uppercase">CTRL + ROATA</p>
                        <p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru a da
                            zoom in/out</p>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-3 bg-black/40 px-4 py-2 rounded border border-white/10 backdrop-blur-sm">
                <div class="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                    <i class="fas fa-arrows-alt text-white/80"></i>
                </div>
                <div class="flex flex-col">
                    <div class="flex flex-row items-center gap-1">
                        <p class="text-[#cf1935] text-xs font-extrabold font-montserrat uppercase">DRAG STÂNGA/DREAPTA
                        </p>
                        <p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru rotire caracter
                        </p>
                    </div>
                    <div class="flex flex-row items-center gap-1">
                        <p class="text-[#cf1935] text-xs font-extrabold font-montserrat uppercase">DRAG SUS/JOS</p>
                        <p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru mutare camera
                            vertical</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right side -->
        <div class="w-full bg-blue-500/0 h-full flex gap-2 flex-col items-end justify-center pr-24">
            <div class="w-full max-w-md tattoo-menu">
                <span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">SALON DE
                    TATUAJE</span>
                <span class="text-white font-montserrat font-bold text-lg w-full block mb-4">CATALOG TATUAJE</span>

                <div class="space-y-2.5 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
                    <div v-for="category in tattooCategories" :key="category.id" class="w-full">
                        <button @click="onCategoryClick(category)" :class="[
                            'w-full transition-all duration-300 py-3 px-4 font-montserrat font-bold text-white uppercase text-xs flex items-center justify-between shadow-lg relative overflow-hidden group',
                            expandedCategory === category.id
                                ? 'bg-black/20  border-2 border-white/30'
                                : 'bg-black/10 border border-white/10 hover:bg-white/8 hover:border-white/20'
                        ]" style="border-radius: 2px;">
                            <div class="flex items-center gap-3 z-10">
                                <div :class="['w-8 h-8 flex items-center justify-center transition-all', expandedCategory === category.id ? 'bg-[#cf1935]' : 'bg-black/20']"
                                    style="border-radius: 2px;">
                                    <i :class="category.icon" class="text-white text-sm"></i>
                                </div>
                                <div class="flex flex-col items-start">
                                    <span class="leading-none">{{ category.name }}</span>
                                    <span class="text-[9px] text-white/50 font-normal mt-0.5">{{
                                        category.items[0].maxValue + 1 }} optiuni</span>
                                </div>
                            </div>
                            <i
                                :class="['fas transition-transform duration-300 z-10 text-sm', expandedCategory === category.id ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
                        </button>

                        <!-- Dropdown Content -->
                        <transition enter-active-class="transition-all duration-300 ease-out"
                            enter-from-class="opacity-0 max-h-0" enter-to-class="opacity-100 max-h-[2000px]"
                            leave-active-class="transition-all duration-200 ease-in"
                            leave-from-class="opacity-100 max-h-[2000px]" leave-to-class="opacity-0 max-h-0">
                            <div v-if="expandedCategory === category.id" class="mt-2 space-y-2.5 overflow-hidden">
                                <div v-for="item in category.items" :key="item.id"
                                    class="bg-black/20  border border-white/10 p-3.5 shadow-md hover:bg-white/8 hover:border-white/20 hover:shadow-xl transition-all duration-300 group/item"
                                    style="border-radius: 2px;">
                                    <!-- Header -->
                                    <div class="flex items-center justify-between mb-3 pb-2.5 border-b border-white/10">
                                        <div class="flex items-center gap-2.5">
                                            <div class="w-1.5 h-8 bg-[#cf1935]"></div>
                                            <div>
                                                <label
                                                    class="text-white font-montserrat font-extrabold text-xs uppercase tracking-wider block leading-none">
                                                    {{ item.name }}
                                                </label>
                                                <span class="text-[9px] text-white/40 font-normal mt-1 block">{{
                                                    item.description }}</span>
                                            </div>
                                        </div>
                                        <div class="flex gap-1.5">
                                            <button @click="changeItemValue(item, -1)"
                                                class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
                                                style="border-radius: 2px;">
                                                <i class="fas fa-minus text-[9px] text-white"></i>
                                            </button>
                                            <button @click="changeItemValue(item, 1)"
                                                class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
                                                style="border-radius: 2px;">
                                                <i class="fas fa-plus text-[9px] text-white"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Controls Grid -->
                                    <div>
                                        <!-- Style Control -->
                                        <div class="space-y-1.5">
                                            <div class="flex items-center justify-between">
                                                <span
                                                    class="text-white/60 text-[9px] font-montserrat uppercase tracking-wider font-semibold">{{
                                                        item.valueLabel || 'Valoare' }}</span>
                                                <span
                                                    class="text-white text-xs font-montserrat font-bold bg-black/20 px-2 py-0.5"
                                                    style="border-radius: 2px;">{{ item.currentValue === -1 ? 'Fara' :
                                                        getTattooName(category.id, item.slotIndex, item.currentValue)
                                                    }}</span>
                                            </div>
                                            <div class="bg-black/30 p-2 border border-white/5"
                                                style="border-radius: 2px;">
                                                <div class="text-center mb-1.5">
                                                    <span class="text-white text-lg font-bold font-montserrat">{{
                                                        item.currentValue === -1 ? 0 : item.currentValue + 1 }}</span>
                                                    <span class="text-white/40 text-xs font-montserrat"> / {{
                                                        item.maxValue + 1 }}</span>
                                                </div>
                                                <div class="flex items-center gap-1.5">
                                                    <button @click="changeItemValue(item, -1)"
                                                        class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
                                                        style="border-radius: 2px;">
                                                        <i class="fas fa-chevron-left text-white text-[8px]"></i>
                                                    </button>
                                                    <input v-model.number="item.currentValue"
                                                        @change="onItemValueChange(item)" type="range"
                                                        :min="item.minValue || -1" :max="item.maxValue"
                                                        :step="item.step || 1" class="flex-1 range-custom">
                                                    <button @click="changeItemValue(item, 1)"
                                                        class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
                                                        style="border-radius: 2px;">
                                                        <i class="fas fa-chevron-right text-white text-[8px]"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </transition>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3 mt-6 w-full">
                    <button @click="cancelChanges"
                        class="flex-1 px-8 py-3 bg-white/15 font-montserrat border-t-2 hover:border-t-4 transition-all border-t-[#ffffff2e] text-white hover:opacity-80 flex items-center justify-center"
                        style="border-radius: 2px;">
                        <span class="uppercase font-extrabold">ANULEAZA</span>
                    </button>
                    <button @click="confirmPurchase"
                        class="flex-1 px-8 py-3 border-t-2 hover:border-t-4 transition-all border-t-[#8b1224] bg-[#cf1935] font-montserrat font-extrabold text-white hover:opacity-80 uppercase"
                        style="border-radius: 2px;" :disabled="totalCost === 0 || totalCost === 'N/A'"
                        :class="{ 'opacity-50 cursor-not-allowed hover:opacity-50': totalCost === 0 || totalCost === 'N/A' }">
                        CUMPARA - ${{ totalCost }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
const mp = window.mp;

const visible = ref(false);
const expandedCategory = ref(null);
const gender = ref('mp_m_freemode_01');

const tattooData = ref({
    mp_m_freemode_01: [],
    mp_f_freemode_01: []
});

const currentTattoos = ref({
    torso: Array(5).fill(-1),
    head: Array(5).fill(-1),
    leftArm: Array(5).fill(-1),
    rightArm: Array(5).fill(-1),
    leftLeg: Array(5).fill(-1),
    rightLeg: Array(5).fill(-1)
});

const getTattoosByZone = (zoneName) => {
    const all = tattooData.value[gender.value] || [];
    return all.filter(t => t.zone === zoneName);
};

const getTattooName = (catId, slotIndex, tattooIndex) => {
    if (tattooIndex === -1) return 'Fara Tatutaj';
    let zoneName = 'Torso';
    if (catId === 'head') zoneName = 'Head';
    if (catId === 'leftArm') zoneName = 'Left Arm';
    if (catId === 'rightArm') zoneName = 'Right Arm';
    if (catId === 'leftLeg') zoneName = 'Left Leg';
    if (catId === 'rightLeg') zoneName = 'Right Leg';

    const tattoos = getTattoosByZone(zoneName);
    if (tattoos[tattooIndex]) return tattoos[tattooIndex].name || `Tatuaj ${slotIndex + 1}`;
    return 'Necunoscut';
};

const tattooCategories = computed(() => {
    const zones = [
        { id: 'head', name: 'CAP & GAT', icon: 'fas fa-smile', zone: 'Head', key: 'head' },
        { id: 'torso', name: 'TRUNCHI (TORSO)', icon: 'fas fa-tshirt', zone: 'Torso', key: 'torso' },
        { id: 'leftArm', name: 'BRATUL STANG', icon: 'fas fa-hand-paper', zone: 'Left Arm', key: 'leftArm' },
        { id: 'rightArm', name: 'BRATUL DREPT', icon: 'fas fa-hand-paper', zone: 'Right Arm', key: 'rightArm' },
        { id: 'leftLeg', name: 'PICIORUL STANG', icon: 'fas fa-shoe-prints', zone: 'Left Leg', key: 'leftLeg' },
        { id: 'rightLeg', name: 'PICIORUL DREPT', icon: 'fas fa-shoe-prints', zone: 'Right Leg', key: 'rightLeg' }
    ];

    return zones.map(z => ({
        id: z.id,
        name: z.name,
        icon: z.icon,
        items: Array.from({ length: 5 }, (_, i) => ({
            id: `t_${z.id}_${i}`,
            slotIndex: i,
            name: `Slot ${i + 1}`,
            description: `Alege tatuajul pentru slotul ${i + 1}`,
            currentValue: currentTattoos.value[z.key][i],
            maxValue: getTattoosByZone(z.zone).length - 1,
            minValue: -1,
            valueLabel: 'Model',
            updateFn: (val) => {
                currentTattoos.value[z.key][i] = val;
                previewTattoo(z.zone, val);
            }
        }))
    }));
});

const previewTattoo = (zoneStr) => {
    if (!mp) return;

    const payload = [];
    const zones = [
        { zone: 'Head', key: 'head' },
        { zone: 'Torso', key: 'torso' },
        { zone: 'Left Arm', key: 'leftArm' },
        { zone: 'Right Arm', key: 'rightArm' },
        { zone: 'Left Leg', key: 'leftLeg' },
        { zone: 'Right Leg', key: 'rightLeg' }
    ];

    zones.forEach(z => {
        const tattoos = getTattoosByZone(z.zone);
        currentTattoos.value[z.key].forEach(val => {
            if (val !== -1 && tattoos[val]) {
                payload.push(tattoos[val]);
            }
        });
    });

    mp.trigger('tattoo:preview', JSON.stringify(payload), zoneStr);
};

const onCategoryClick = (category) => {
    expandedCategory.value = expandedCategory.value === category.id ? null : category.id;
    if (expandedCategory.value) {
        let zoneStr = 'Torso';
        if (category.id === 'head') zoneStr = 'Head';
        if (category.id === 'leftArm') zoneStr = 'Left Arm';
        if (category.id === 'rightArm') zoneStr = 'Right Arm';
        if (category.id === 'leftLeg') zoneStr = 'Left Leg';
        if (category.id === 'rightLeg') zoneStr = 'Right Leg';
        previewTattoo(zoneStr);
    }
};

const totalCost = computed(() => {
    let cost = 0;
    const zones = ['Head', 'Torso', 'Left Arm', 'Right Arm', 'Left Leg', 'Right Leg'];
    const keys = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];

    keys.forEach((key, index) => {
        const tattoos = getTattoosByZone(zones[index]);
        currentTattoos.value[key].forEach(val => {
            if (val !== -1 && tattoos[val]) {
                if (tattoos[val].price) cost += Number(tattoos[val].price);
            }
        });
    });

    return cost;
});

function changeItemValue(item, direction) {
    let newValue = item.currentValue + direction;
    if (newValue < (item.minValue || -1)) newValue = item.maxValue;
    if (newValue > item.maxValue) newValue = item.minValue || -1;

    item.currentValue = newValue;
    if (item.updateFn) item.updateFn(newValue);
}

function onItemValueChange(item) {
    if (item.updateFn) item.updateFn(item.currentValue);
}

function cancelChanges() {
    if (mp) mp.trigger('tattoo:cancel');
    visible.value = false;
    resetSelections();
}

function confirmPurchase() {
    if (totalCost.value === 0) return;

    const payload = [];
    const zones = ['Head', 'Torso', 'Left Arm', 'Right Arm', 'Left Leg', 'Right Leg'];
    const keys = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];

    keys.forEach((key, index) => {
        const tattoos = getTattoosByZone(zones[index]);
        currentTattoos.value[key].forEach((val, slotIndex) => {
            if (val !== -1 && tattoos[val]) {
                // We add slot information to the payload for the server
                payload.push({
                    ...tattoos[val],
                    slot: slotIndex
                });
            }
        });
    });

    if (mp) mp.trigger('tattoo:purchase', JSON.stringify(payload), totalCost.value);
    visible.value = false;
    resetSelections();
}

function resetSelections() {
    currentTattoos.value = {
        torso: Array(5).fill(-1),
        head: Array(5).fill(-1),
        leftArm: Array(5).fill(-1),
        rightArm: Array(5).fill(-1),
        leftLeg: Array(5).fill(-1),
        rightLeg: Array(5).fill(-1)
    };
}

const handleWheelOnCharacter = (e) => {
    if (visible.value && e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 1 : -1;
        if (mp) mp.trigger('tattoo:zoomCamera', delta);
    }
};

const isDragging = ref(false);
const lastMouseX = ref(0);
const lastMouseY = ref(0);

const handleMouseDown = (e) => {
    if (e.button === 0 && visible.value) { // Left click
        const target = e.target;
        if (target.tagName === 'INPUT' ||
            target.tagName === 'BUTTON' ||
            target.closest('.tattoo-menu')) {
            return;
        }
        isDragging.value = true;
        lastMouseX.value = e.clientX;
        lastMouseY.value = e.clientY;
    }
};

const handleMouseMove = (e) => {
    if (isDragging.value && visible.value) {
        const deltaX = e.clientX - lastMouseX.value;
        const deltaY = e.clientY - lastMouseY.value;
        lastMouseX.value = e.clientX;
        lastMouseY.value = e.clientY;

        if (mp) {
            if (Math.abs(deltaX) > 1) {
                mp.trigger('tattoo:rotateCamera', deltaX);
            }
            if (Math.abs(deltaY) > 1) {
                mp.trigger('tattoo:adjustCameraHeight', deltaY);
            }
        }
    }
};

const handleMouseUp = () => {
    if (!visible.value) return;
    isDragging.value = false;
};

onMounted(async () => {
    window.addEventListener('wheel', handleWheelOnCharacter, { passive: false });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    try {
        const res = await fetch('/tattoos.json');
        const json = await res.json();
        tattooData.value = json;
    } catch (e) {
        console.error("Failed to load tattoos.json", e);
    }
});

// Show function called from client
if (mp) {
    mp.events.add('showTattooShop', (genderHash) => {
        // Expects mp_m_freemode_01 or mp_f_freemode_01 or its hash, let's allow either
        if (genderHash == 1885233650 || genderHash === 'mp_m_freemode_01' || genderHash === 'male') {
            gender.value = 'mp_m_freemode_01';
        } else {
            gender.value = 'mp_f_freemode_01';
        }

        resetSelections();
        visible.value = true;
        expandedCategory.value = 'torso';
    });

    mp.events.add('hideTattooShop', () => {
        visible.value = false;
        resetSelections();
    });
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.5);
    border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.8);
}

/* Range Input Styling */
input[type="range"].range-custom {
    -webkit-appearance: none;
    appearance: none;
    background: #4a0e18;
    cursor: pointer;
    height: 4px;
    border-radius: 3px;
}

input[type="range"].range-custom::-webkit-slider-track {
    background: #4a0e18;
    height: 4px;
    border-radius: 3px;
}

input[type="range"].range-custom::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    background: #ff3251;
    height: 14px;
    width: 14px;
    border-radius: 2px;
    border: none;
    margin-top: -5px;
    transition: all 0.15s;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

input[type="range"].range-custom::-webkit-slider-thumb:hover {
    background: #ff4565;
    box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"].range-custom::-webkit-slider-thumb:active {
    background: #ff1744;
    transform: scale(0.95);
}

input[type="range"].range-custom::-moz-range-track {
    background: #4a0e18;
    height: 4px;
    border-radius: 3px;
}

input[type="range"].range-custom::-moz-range-thumb {
    background: #ff3251;
    height: 14px;
    width: 14px;
    border-radius: 2px;
    border: none;
    transition: all 0.15s;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

input[type="range"].range-custom::-moz-range-thumb:hover {
    background: #ff4565;
    box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"].range-custom::-moz-range-thumb:active {
    background: #ff1744;
    transform: scale(0.95);
}
</style>
