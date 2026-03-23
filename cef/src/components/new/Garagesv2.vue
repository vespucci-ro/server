<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-black/70 flex items-center justify-center select-none"
            @click.self="closeGarage">

            <!-- Main Container -->
            <div
                class="relative w-[52vw] max-h-[78vh] bg-neutral-950 rounded-sm shadow-2xl flex flex-col overflow-hidden border border-neutral-800">

                <!-- Header -->
                <div
                    class="w-full relative overflow-hidden bg-neutral-900 px-6 py-4 flex flex-row items-center justify-between border-b border-neutral-800">
                    <div class="flex flex-row items-center gap-3">
                        <div class="w-10 h-10 rounded-sm bg-[#cf1935] flex items-center justify-center">
                            <i class="fas fa-warehouse text-white text-base"></i>
                        </div>
                        <div class="flex flex-col leading-tight">
                            <span class="text-white font-montserrat font-bold text-lg uppercase tracking-tight">Personal
                                Garage</span>
                            <span class="text-neutral-500 font-montserrat font-medium text-[11px]">
                                {{ vehicles.length }} / {{ garageMaxSlots }} slots occupied
                            </span>
                        </div>
                    </div>
                    <button @click="closeGarage"
                        class="text-neutral-500 hover:text-white transition-colors text-lg w-8 h-8 flex items-center justify-center rounded-sm hover:bg-neutral-800">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- Searchbar -->
                <div class="w-full px-6 py-3 bg-neutral-900/50 border-b border-neutral-800/50">
                    <div class="relative">
                        <input v-model="searchQuery" type="text" placeholder="Search vehicle..."
                            class="w-full bg-neutral-800 text-white rounded-sm px-4 py-2 pl-10 outline-none font-montserrat text-xs placeholder:text-neutral-600 border border-neutral-700 focus:border-[#cf1935]/50 transition-all">
                        <i
                            class="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 text-xs"></i>
                    </div>
                </div>

                <!-- Vehicle List -->
                <div class="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar" @click="deselectVehicle">
                    <div v-if="filteredVehicles.length === 0" class="text-center py-16">
                        <i class="fas fa-car-crash text-neutral-800 text-5xl mb-4"></i>
                        <p class="text-neutral-600 font-montserrat text-sm font-medium">No vehicles found</p>
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div v-for="vehicle in filteredVehicles" :key="vehicle.plate"
                            @click.stop="selectVehicle(vehicle)" :class="[
                                'relative group bg-neutral-900 hover:bg-neutral-800/80 rounded-sm overflow-hidden transition-all duration-200 border cursor-pointer',
                                selectedVehicle?.plate === vehicle.plate ? 'border-[#cf1935] ring-1 ring-[#cf1935]/20' : 'border-neutral-800 hover:border-neutral-700',
                                vehicle.suspended ? 'opacity-60 grayscale pointer-events-none' : ''
                            ]">

                            <!-- Status Badges -->
                            <div class="absolute top-2 left-2 z-10 flex flex-col gap-1">
                                <span v-if="vehicle.isOut"
                                    class="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded-sm text-emerald-400 text-[8px] font-bold uppercase tracking-wider">
                                    Outside
                                </span>
                                <span v-if="vehicle.suspended"
                                    class="px-1.5 py-0.5 bg-red-500/10 border border-red-500/30 rounded-sm text-red-400 text-[8px] font-bold uppercase tracking-wider">
                                    Suspended
                                </span>
                                <span v-if="vehicle.vehicleTag" :class="[
                                    'px-1.5 py-0.5 rounded-sm text-[8px] font-bold uppercase tracking-wider border',
                                    vehicle.vehicleTag === 'SHOP' ? 'bg-[#cf1935]/10 text-[#cf1935] border-[#cf1935]/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                ]">
                                    {{ vehicle.vehicleTag }}
                                </span>
                                <span v-if="vehicle.expireTimestamp"
                                    class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-400 text-[8px] font-bold uppercase tracking-wider">
                                    <i class="far fa-calendar-alt mr-1"></i> {{ formatDate(vehicle.expireTimestamp) }}
                                </span>
                            </div>

                            <!-- Vehicle Image -->
                            <div class="relative h-28 flex items-center justify-center p-3">
                                <img :src="`/assets/vimages/${vehicle.model}.webp`"
                                    class="max-w-full max-h-full object-contain filter drop-shadow-lg transition-transform duration-300 grayscale group-hover:scale-105"
                                    @error="onImgError($event)">

                                <div v-if="vehicle.suspended"
                                    class="absolute inset-0 bg-neutral-950/50 flex items-center justify-center">
                                    <i class="fas fa-exclamation-triangle text-red-500 text-2xl"></i>
                                </div>
                            </div>

                            <!-- Vehicle Info -->
                            <div class="p-3 border-t border-neutral-800">
                                <div class="flex justify-between items-start mb-1.5 gap-2">
                                    <div class="flex flex-col min-w-0">
                                        <span class="text-white font-montserrat font-bold text-xs truncate uppercase">{{
                                            vehicle.name }}</span>
                                        <span
                                            class="text-neutral-600 font-montserrat text-[10px] uppercase font-mono">{{
                                                vehicle.plate }}</span>
                                    </div>
                                    <div class="flex flex-col items-end shrink-0">
                                        <div class="flex items-center gap-1.5">
                                            <div class="w-12 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                                                <div class="h-full rounded-full transition-all"
                                                    :class="vehicle.fuel > 50 ? 'bg-emerald-500' : vehicle.fuel > 20 ? 'bg-amber-500' : 'bg-red-500'"
                                                    :style="{ width: `${vehicle.fuel}%` }"></div>
                                            </div>
                                            <span class="text-neutral-400 font-montserrat text-[9px] font-bold">{{
                                                Math.round(vehicle.fuel) }}%</span>
                                        </div>
                                        <div v-if="vehicle.mileage !== undefined" class="flex items-center gap-1 mt-1">
                                            <i class="fas fa-road text-neutral-700 text-[8px]"></i>
                                            <span
                                                class="text-neutral-600 font-montserrat text-[9px] uppercase font-bold tracking-tighter">{{
                                                    Math.round(vehicle.mileage).toLocaleString() }} KM</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Expanded Actions -->
                                <Transition enter-active-class="transition-all duration-300 ease-out"
                                    leave-active-class="transition-all duration-200 ease-in"
                                    enter-from-class="max-h-0 opacity-0" enter-to-class="max-h-32 opacity-100"
                                    leave-from-class="max-h-32 opacity-100" leave-to-class="max-h-0 opacity-0">
                                    <div v-if="selectedVehicle?.plate === vehicle.plate && !vehicle.suspended"
                                        class="overflow-hidden">
                                        <div class="pt-2.5 flex flex-col gap-1.5">
                                            <div class="flex gap-1.5">
                                                <button v-if="!vehicle.isOut" @click.stop="takeOutVehicle(vehicle)"
                                                    class="flex-1 py-1.5 bg-[#cf1935] hover:bg-[#b01530] text-white rounded-sm font-montserrat font-bold text-[9px] uppercase tracking-wider transition-all">
                                                    Spawn
                                                </button>
                                                <button v-else @click.stop="parkVehicle(vehicle)"
                                                    class="flex-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-sm font-montserrat font-bold text-[9px] uppercase tracking-wider transition-all">
                                                    Park
                                                </button>
                                            </div>

                                            <div v-if="!vehicle.isOut && vehicle.canSell !== false"
                                                class="flex gap-1.5">
                                                <button v-if="!confirmSellId" @click.stop="confirmSellId = vehicle.id"
                                                    class="flex-1 py-1 bg-neutral-800 hover:bg-red-500/10 text-neutral-500 hover:text-red-400 border border-neutral-700 hover:border-red-500/20 rounded-sm font-montserrat font-bold text-[8px] uppercase transition-all">
                                                    Sell Rapidly
                                                </button>

                                                <div v-if="confirmSellId === vehicle.id" class="flex-1 flex gap-1.5">
                                                    <button @click.stop="quickSellVehicle(vehicle)"
                                                        class="flex-1 py-1 bg-red-600 hover:bg-red-700 text-white rounded-sm font-montserrat font-bold text-[8px] uppercase transition-all">
                                                        Confirm (${{ Math.floor((vehicle.vehPrice || 0) *
                                                            0.4).toLocaleString() }})
                                                    </button>
                                                    <button @click.stop="confirmSellId = null"
                                                        class="px-2 py-1 bg-neutral-700 hover:bg-neutral-600 text-white rounded-sm font-montserrat font-bold text-[8px] uppercase transition-all">
                                                        X
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Transition>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer Stats -->
                <div
                    class="w-full px-6 py-3 bg-neutral-900 border-t border-neutral-800 flex flex-row items-center justify-between">
                    <div class="flex flex-row items-center gap-6">
                        <div class="flex flex-col">
                            <span
                                class="text-neutral-600 font-montserrat text-[9px] uppercase tracking-wider font-medium">Vehicles</span>
                            <span class="text-white font-montserrat font-bold text-base leading-tight">{{
                                vehicles.length }}</span>
                        </div>
                        <div class="w-px h-8 bg-neutral-800"></div>
                        <div class="flex flex-col">
                            <span
                                class="text-neutral-600 font-montserrat text-[9px] uppercase tracking-wider font-medium">Active</span>
                            <span class="text-[#cf1935] font-montserrat font-bold text-base leading-tight">{{
                                vehicles.filter(v => v.isOut).length}} / {{ garageMaxSlots }}</span>
                        </div>
                    </div>
                    <div class="text-neutral-600 font-montserrat text-[9px] uppercase tracking-widest font-medium">
                        Press <span class="text-[#cf1935] font-bold">ESC</span> to Close
                    </div>
                </div>
            </div>

            <!-- Modals -->
            <!-- Remote Park Modal -->
            <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="remoteParkModal.visible"
                    class="absolute inset-0 bg-black/80 flex items-center justify-center z-20 px-4"
                    @click.self="remoteParkModal.visible = false">
                    <div
                        class="w-full max-w-sm bg-neutral-950 rounded-sm shadow-2xl overflow-hidden border border-neutral-800">
                        <div class="bg-amber-600 px-5 py-3 flex items-center gap-3">
                            <i class="fas fa-parking text-white text-lg"></i>
                            <h2 class="text-white font-montserrat font-bold text-base uppercase tracking-tight">Recovery
                            </h2>
                        </div>
                        <div class="p-5">
                            <p class="text-neutral-400 font-montserrat text-xs mb-5 leading-relaxed">
                                Our staff requires a recovery fee to park this vehicle remotely.
                            </p>
                            <div
                                class="bg-neutral-900 rounded-sm p-4 mb-5 flex justify-between items-center border border-neutral-800">
                                <span
                                    class="text-neutral-600 font-montserrat text-[10px] uppercase font-bold tracking-wider">Fee</span>
                                <span class="text-amber-500 font-montserrat font-bold text-xl">${{
                                    remoteParkModal.cost.toLocaleString() }}</span>
                            </div>
                            <div class="flex gap-2">
                                <button @click="remoteParkModal.visible = false"
                                    class="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-sm font-montserrat font-bold text-[10px] uppercase tracking-wider transition-colors border border-neutral-700">
                                    Cancel
                                </button>
                                <button @click="confirmRemotePark"
                                    class="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-sm font-montserrat font-bold text-[10px] uppercase tracking-wider transition-colors">
                                    Pay
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>

            <!-- Emergency Refuel Modal -->
            <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="emergencyRefuelModal.visible"
                    class="absolute inset-0 bg-black/80 flex items-center justify-center z-20 px-4"
                    @click.self="emergencyRefuelModal.visible = false">
                    <div
                        class="w-full max-w-sm bg-neutral-950 rounded-sm shadow-2xl overflow-hidden border border-neutral-800">
                        <div class="bg-[#cf1935] px-5 py-3 flex items-center gap-3">
                            <i class="fas fa-gas-pump text-white text-lg"></i>
                            <h2 class="text-white font-montserrat font-bold text-base uppercase tracking-tight">Refuel
                            </h2>
                        </div>
                        <div class="p-5">
                            <p class="text-neutral-400 font-montserrat text-xs mb-5 leading-relaxed">
                                Pay for an emergency refuel to get your vehicle back on the road?
                            </p>
                            <div
                                class="bg-neutral-900 rounded-sm p-4 mb-5 flex justify-between items-center border border-neutral-800">
                                <span
                                    class="text-neutral-600 font-montserrat text-[10px] uppercase font-bold tracking-wider">Cost</span>
                                <span class="text-[#cf1935] font-montserrat font-bold text-xl">${{
                                    emergencyRefuelModal.cost.toLocaleString() }}</span>
                            </div>
                            <div class="flex gap-2">
                                <button @click="emergencyRefuelModal.visible = false"
                                    class="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-sm font-montserrat font-bold text-[10px] uppercase tracking-wider transition-colors border border-neutral-700">
                                    Cancel
                                </button>
                                <button @click="confirmEmergencyRefuel"
                                    class="flex-1 py-2.5 bg-[#cf1935] hover:bg-[#b01530] text-white rounded-sm font-montserrat font-bold text-[10px] uppercase tracking-wider transition-colors">
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    },
    maxSlots: {
        type: Number,
        default: 5
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;

// --- STATE ---
const vehicles = ref([]);
const selectedVehicle = ref(null);
const searchQuery = ref('');
const canSpawnMore = ref(true);
const garageMaxSlots = ref(props.maxSlots);
const confirmSellId = ref(null);

const remoteParkModal = ref({
    visible: false,
    vehicleId: null,
    cost: 0
});

const emergencyRefuelModal = ref({
    visible: false,
    vehicleId: null,
    cost: 500,
    action: 'park'
});

// --- COMPUTED ---
const hasVehicleOut = computed(() => vehicles.value.some(v => v.isOut));

const filteredVehicles = computed(() => {
    if (!searchQuery.value.trim()) return vehicles.value;
    const query = searchQuery.value.toLowerCase();
    return vehicles.value.filter(v =>
        v.name.toLowerCase().includes(query) ||
        v.plate.toLowerCase().includes(query) ||
        v.model.toLowerCase().includes(query)
    );
});

// --- METHODS ---
const hydrateGarageData = (data, slots) => {
    if (!data) return;
    if (typeof slots === 'number' && slots > 0) garageMaxSlots.value = slots;

    try {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        vehicles.value = parsed.map(v => ({
            id: v.id,
            name: v.name,
            model: v.model,
            plate: v.plate,
            fuel: v.fuel ?? 100,
            vehPrice: v.vehPrice || 0,
            suspended: v.suspended || false,
            taxAmount: v.taxAmount || 0,
            manufacturer: v.name?.split(' ')[0] || 'Unknown',
            isFavorite: v.isFavorite || false,
            isOut: !!v.spawned,
            vehicleTag: v.vehicleTag || null,
            expireTimestamp: v.expireTimestamp || null,
            mileage: v.engineData?.mileage ?? 0,
            type: v.type || 'car',
            canSell: v.canSell !== false
        }));
        selectedVehicle.value = null;
        confirmSellId.value = null;
    } catch (e) {
        console.error('[Garage] Data parse error:', e);
    }
};

const closeGarage = () => {
    emit('request-close');
    if (mp) mp.trigger('Garage:Close');
};

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        if (remoteParkModal.value.visible) remoteParkModal.value.visible = false;
        else if (emergencyRefuelModal.value.visible) emergencyRefuelModal.value.visible = false;
        else closeGarage();
    }
};

const onUpdateVehicleState = (vehId, spawned) => {
    const v = vehicles.value.find(x => x.id === vehId || x.plate === vehId);
    if (v) {
        v.isOut = !!spawned;
        if (selectedVehicle.value?.plate === v.plate) selectedVehicle.value.isOut = !!spawned;
    }
};

const handleRemoteParkModal = (vehicleId, cost) => {
    remoteParkModal.value = { visible: true, vehicleId, cost };
};

const handleEmergencyRefuelModal = (vehicleId, cost, action) => {
    emergencyRefuelModal.value = { visible: true, vehicleId, cost: cost || 500, action: action || 'park' };
};

const selectVehicle = (vehicle) => {
    if (vehicle.suspended) return;
    if (!vehicle.isOut && hasVehicleOut.value && !canSpawnMore.value) return;

    if (selectedVehicle.value?.plate === vehicle.plate) {
        selectedVehicle.value = null;
        confirmSellId.value = null;
    } else {
        selectedVehicle.value = vehicle;
        confirmSellId.value = null;
    }
};

const deselectVehicle = () => {
    selectedVehicle.value = null;
    confirmSellId.value = null;
};

const takeOutVehicle = (vehicle) => {
    if (!canSpawnMore.value && hasVehicleOut.value) return;
    if (mp) mp.trigger('Garage:SpawnVehicle', vehicle.id ?? vehicle.plate);
    selectedVehicle.value = null;
    if (Math.round(Number(vehicle.fuel) || 0) > 0) closeGarage();
};

const parkVehicle = (vehicle) => {
    if (mp) mp.trigger('Garage:RequestStoreVehicle', vehicle.id ?? vehicle.plate);
};

const confirmRemotePark = () => {
    if (mp && remoteParkModal.value.vehicleId) mp.trigger('Garage:ConfirmRemotePark', remoteParkModal.value.vehicleId);
    remoteParkModal.value.visible = false;
    closeGarage();
};

const confirmEmergencyRefuel = () => {
    if (mp && emergencyRefuelModal.value.vehicleId) mp.trigger('Garage:ConfirmEmergencyRefuel', emergencyRefuelModal.value.vehicleId, emergencyRefuelModal.value.action);
    emergencyRefuelModal.value.visible = false;
    closeGarage();
};

const quickSellVehicle = (vehicle) => {
    if (mp) mp.trigger('Garage:QuickSell', vehicle.id);
    vehicles.value = vehicles.value.filter(v => v.id !== vehicle.id);
    deselectVehicle();
};

const onImgError = (e) => {
    e.target.style.display = 'none';
    const container = e.target.parentElement;
    if (!container) return;
    const icon = document.createElement('i');
    icon.className = 'fas fa-car text-neutral-700 text-4xl absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2';
    container.appendChild(icon);
};

const formatDate = (timestamp) => {
    if (!timestamp) return '';
    try {
        const date = new Date(Number(timestamp));
        return date.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
        return '';
    }
};

// --- LIFECYCLE ---
onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
    if (mp) {
        mp.events.add('updateVehicleState', onUpdateVehicleState);
        mp.events.add('Garage:ShowRemoteParkModal', handleRemoteParkModal);
        mp.events.add('Garage:ShowEmergencyRefuelModal', handleEmergencyRefuelModal);
    }
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
    if (mp) {
        mp.events.remove('updateVehicleState', onUpdateVehicleState);
        mp.events.remove('Garage:ShowRemoteParkModal', handleRemoteParkModal);
        mp.events.remove('Garage:ShowEmergencyRefuelModal', handleEmergencyRefuelModal);
    }
});

watch(() => props.initialData, (val) => { if (val) hydrateGarageData(val); }, { immediate: true });
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.15);
}
</style>
