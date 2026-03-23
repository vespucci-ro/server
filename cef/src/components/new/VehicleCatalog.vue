<template>
    <transition name="fade-slide">
        <div v-if="isVisible" class="fixed top-1/2 left-[12vh] -translate-y-1/2 w-[35vh] flex flex-col font-sans select-none z-50 text-white shadow-2xl">

            <div class="bg-[#ff3251]/90 p-4 flex flex-col relative border-b border-white/10 shadow-[0_4px_10px_rgba(0,0,0,0.5)] ">
                <div class="flex items-center gap-2 text-[10px] uppercase font-bold text-white/80 tracking-widest">
                    <span v-if="catalog_data.currentCategory">{{ capitalize(catalog_data.currentCategory) }}</span>
                    <span v-else>Showroom</span>
                    <i v-if="catalog_data.currentVehicle" class="fa-solid fa-angle-right text-[10px]"></i>
                </div>

                <h1 class="text-2xl font-black italic uppercase leading-none tracking-tighter truncate mt-1 drop-shadow-md">
                    {{
                        catalog_data.currentVehicle
                        ? catalog_data.vehicles[catalog_data.currentVehicle].name
                        : (catalog_data.currentCategory ? 'Select Model' : 'Vehicle Shop')
                    }}
                </h1>

                <div v-if="catalog_data.currentCategory" class="absolute top-4 right-4 opacity-80" @click="goBack">
                    <div class="flex items-center gap-1 group cursor-pointer">
                        <span class="text-[9px] font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">Back</span>
                        <i class="fa-solid fa-arrow-left text-sm hover:scale-110 transition-transform"></i>
                    </div>
                </div>
            </div>

            <div class="bg-black/80  w-full flex flex-col border-x border-b border-white/10 relative">

                <div class="absolute inset-0 opacity-[0.05] pointer-events-none"
                     style="background-image: linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px); background-size: 24px 24px;">
                </div>

                <div v-if="!catalog_data.currentVehicle" class="flex flex-col max-h-[50vh]">
                    <div ref="scrollContainer" class="overflow-y-auto scroll-smooth custom-scrollbar p-2 gap-1 flex flex-col">

                        <template v-if="!catalog_data.currentCategory">
                            <div v-for="(category, index) in catalog_data.categories"
                                 :key="'cat-'+index"
                                 :ref="el => { if (el && selectedIndex === index) itemRefs[index] = el }"
                                 @click="selectCategory(category)"
                                 class="relative px-3 py-3 cursor-pointer border-l-4 transition-all duration-200 flex items-center justify-between group"
                                 :class="selectedIndex === index ? 'bg-white/10 border-[#ff3251]' : 'border-transparent hover:bg-white/5'">

                                <span class="text-xs font-bold uppercase tracking-wide transition-colors"
                                      :class="selectedIndex === index ? 'text-white' : 'text-white/70'">
                                    {{ capitalize(category) }}
                                </span>
                                <i class="fa-solid fa-caret-right text-xs text-white/30" :class="{'text-[#ff3251]': selectedIndex === index}"></i>
                            </div>
                        </template>

                        <template v-else>
                            <div v-for="(vehicle, key, index) in filteredVehicles"
                                 :key="'veh-'+key"
                                 :ref="el => { if (el && selectedIndex === index) itemRefs[index] = el }"
                                 @click="selectVehicle(key)"
                                 class="relative px-3 py-2 cursor-pointer border-l-4 transition-all duration-200 flex flex-col group"
                                 :class="selectedIndex === index ? 'bg-white/10 border-[#ff3251]' : 'border-transparent hover:bg-white/5'">

                                <div class="flex justify-between items-center w-full">
                                    <span class="text-sm font-bold truncate w-2/3" :class="selectedIndex === index ? 'text-white' : 'text-white/80'">
                                        {{ vehicle.name }}
                                    </span>
                                    <span class="text-xs font-mono text-[#ff3251] font-bold">
                                        ${{ (vehicle.price || 0).toLocaleString() }}
                                    </span>
                                </div>
                                <span class="text-[10px] text-white/40 uppercase font-semibold mt-0.5">
                                    {{ vehicle.brand || 'Import' }}
                                </span>
                            </div>
                        </template>
                    </div>
                </div>

                <div v-else class="flex flex-col p-4 gap-3">

                    <div class="grid grid-cols-2 gap-2">
                        <div v-for="(stat, index) in vehicleStats" :key="index"
                             class="bg-white/5 p-2 border border-white/5 flex flex-col hover:border-white/20 transition-colors">
                            <span class="text-[9px] uppercase text-[#ff3251]/90 font-bold leading-none mb-1 tracking-wider">{{ stat.label }}</span>
                            <span class="text-xs text-white font-mono leading-none truncate">{{ stat.value }}</span>
                        </div>
                    </div>

                    <div class="mt-2 border-t border-white/10 pt-2 text-right">
                        <span class="text-[10px] uppercase text-white/50 font-bold tracking-widest">Total Price</span>
                        <span class="text-3xl font-black text-white font-mono tracking-tighter block leading-none mt-1">
                            ${{ catalog_data.vehicles[catalog_data.currentVehicle].price.toLocaleString() }}
                        </span>
                    </div>

                    <div class="flex flex-col gap-2 mt-2">
                        <button
                            @click="purchaseVehicle"
                            :class="selectedButton === 0 ? 'bg-[#ff3251] text-white border-[#ff3251] shadow-lg shadow-[#ff3251]/20' : 'bg-transparent text-white/60 border-white/20'"
                            class="w-full py-2.5 border text-xs font-black uppercase tracking-wider transition-all duration-200 hover:bg-[#d62842] hover:text-white transform active:scale-[0.98]">
                            Purchase Vehicle
                        </button>
                        <button
                            @click="testDriveVehicle"
                            :class="selectedButton === 1 ? 'bg-white text-black border-white shadow-lg shadow-white/10' : 'bg-transparent text-white/60 border-white/20'"
                            class="w-full py-2.5 border text-xs font-black uppercase tracking-wider transition-all duration-200 hover:bg-gray-200 hover:text-black transform active:scale-[0.98]">
                            Test Drive
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';

const itemRefs = ref({});
const scrollContainer = ref(null);
const isVisible = ref(false);
const mp = window.mp;

const catalog_data = ref({
    categories: [],
    vehicles: {},
    currentCategory: null,
    currentVehicle: null
});

const selectedIndex = ref(0);
const selectedButton = ref(0);

function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

const filteredVehicles = computed(() => {
    if (!catalog_data.value.currentCategory) return {};
    const filtered = {};
    for (const [key, vehicle] of Object.entries(catalog_data.value.vehicles)) {
        if (vehicle.category === catalog_data.value.currentCategory) {
            filtered[key] = vehicle;
        }
    }
    return filtered;
});

// --- UPDATED STATS LOGIC ---
const vehicleStats = computed(() => {
    if (!catalog_data.value.currentVehicle) return [];

    const veh = catalog_data.value.vehicles[catalog_data.value.currentVehicle];
    const stats = [];

    // Helper to find a property case-insensitively or by alias
    const findValue = (keys) => {
        for (const k of keys) {
            if (veh[k] !== undefined && veh[k] !== null) return veh[k];
            // Check inside 'details' object if it exists
            if (veh.details && veh.details[k] !== undefined) return veh.details[k];
        }
        return null;
    };

    // Configuration: Define what you want to see and what keys to look for
    const config = [
        { label: 'Max Speed', keys: ['speed', 'maxSpeed', 'max_speed', 'velocity'], suffix: ' km/h' },
        { label: 'Acceleration', keys: ['acceleration', 'accel', '0to60'], suffix: 's' },
        { label: 'Braking', keys: ['brakes', 'braking', 'deceleration'], suffix: '' },
        { label: 'Traction', keys: ['traction', 'handling', 'drivetrain', 'drive'], suffix: '' },
        { label: 'Seats', keys: ['seats', 'capacity', 'passengerCapacity'], suffix: '' },
        { label: 'Trunk', keys: ['trunk', 'storage', 'inventory'], suffix: ' kg' },
        { label: 'Fuel', keys: ['fuel', 'tank', 'gas'], suffix: ' L' },
        { label: 'Class', keys: ['class', 'type', 'category'], suffix: '' }
    ];

    config.forEach(item => {
        let val = findValue(item.keys);
        if (val !== null) {
            // Apply suffix if it's a number
            if (item.suffix && typeof val === 'number') {
                val = val + item.suffix;
            }
            stats.push({ label: item.label, value: val });
        }
    });

    // Fallback: If absolutely no known keys were found, try to dump the 'details' object directly
    if (stats.length === 0 && veh.details) {
        for (const [key, value] of Object.entries(veh.details)) {
            stats.push({ label: key, value: value });
        }
    }

    // Double Fallback: If still empty, show placeholders (prevents empty UI)
    if (stats.length === 0) {
        stats.push({ label: 'Model', value: veh.name || 'Unknown' });
        stats.push({ label: 'Category', value: catalog_data.value.currentCategory || 'N/A' });
    }

    return stats;
});

const currentItems = computed(() => {
    if (catalog_data.value.currentVehicle) return 2;
    if (catalog_data.value.currentCategory) return Object.keys(filteredVehicles.value).length;
    return catalog_data.value.categories.length;
});

function selectCategory(category) {
    catalog_data.value.currentCategory = category;
    selectedIndex.value = 0;
}

function selectVehicle(key) {
    catalog_data.value.currentVehicle = key;
    selectedButton.value = 0;
    if (mp) mp.trigger('VehicleShop:SelectVehicle', key);
}

function goBack() {
    if (catalog_data.value.currentVehicle) {
        catalog_data.value.currentVehicle = null;
        selectedIndex.value = 0;
    } else if (catalog_data.value.currentCategory) {
        catalog_data.value.currentCategory = null;
        selectedIndex.value = 0;
    }
}

function closeMenu() {
    if (mp) mp.trigger('VehicleShop:Close');
}

function purchaseVehicle() {
    if (mp && catalog_data.value.currentVehicle) {
        const vehicleData = catalog_data.value.vehicles[catalog_data.value.currentVehicle];
        mp.trigger('VehicleShop:BuyVehicle', JSON.stringify(vehicleData), 'CASH');
    }
}

function testDriveVehicle() {
    if (mp && catalog_data.value.currentVehicle) {
        mp.trigger('VehicleShop:TestDriveRequest', catalog_data.value.currentVehicle);
    }
}

function handleKeyDown(event) {
    if (!isVisible.value) return;

    if (catalog_data.value.currentVehicle) {
        switch(event.key) {
            case 'ArrowUp':
                event.preventDefault();
                selectedButton.value = Math.max(0, selectedButton.value - 1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                selectedButton.value = Math.min(1, selectedButton.value + 1);
                break;
            case 'Enter':
                event.preventDefault();
                if (selectedButton.value === 0) purchaseVehicle();
                else testDriveVehicle();
                break;
            case 'Backspace':
                event.preventDefault();
                goBack();
                break;
        }
    } else {
        const maxIndex = currentItems.value - 1;
        switch(event.key) {
            case 'ArrowUp':
                event.preventDefault();
                selectedIndex.value = Math.max(0, selectedIndex.value - 1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                selectedIndex.value = Math.min(maxIndex, selectedIndex.value + 1);
                break;
            case 'Enter':
                event.preventDefault();
                if (!catalog_data.value.currentCategory) {
                    selectCategory(catalog_data.value.categories[selectedIndex.value]);
                } else {
                    const vehicleKeys = Object.keys(filteredVehicles.value);
                    selectVehicle(vehicleKeys[selectedIndex.value]);
                }
                break;
            case 'Backspace':
                event.preventDefault();
                if (catalog_data.value.currentCategory) goBack();
                else closeMenu();
                break;
        }
    }
}

watch(selectedIndex, async (newIndex) => {
    await nextTick();
    const element = itemRefs.value[newIndex];
    if (element && scrollContainer.value) {
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
});

onMounted(() => {
    window.addEventListener('keydown', handleKeyDown);
    if (mp) {
        mp.events.add('VehicleCatalog:Show', () => { isVisible.value = true; });
        mp.events.add('VehicleCatalog:Hide', () => { isVisible.value = false; });
        mp.events.add('VehicleCatalog:SetData', (shopDataJson) => {
            const shopData = JSON.parse(shopDataJson);
            catalog_data.value.categories = shopData.categories || [];

            const vehiclesObj = {};
            if (shopData.vehicles && Array.isArray(shopData.vehicles)) {
                shopData.vehicles.forEach(veh => {
                    vehiclesObj[veh.model] = veh;
                });
            }
            catalog_data.value.vehicles = vehiclesObj;
        });
    }
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-slide-enter-from,
.fade-slide-leave-to {
    opacity: 0;
    transform: translate(-20px, -50%);
}

/* Custom Scrollbar */
.custom-scrollbar::-webkit-scrollbar {
    width: 3px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255,255,255,0.05);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 2px;
}
</style>
