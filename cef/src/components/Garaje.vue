<template>
    <div class="fixed inset-0 z-[100000] flex items-center justify-center pointer-events-none">
        <div class="w-[1920px] h-[1080px] shrink-0 relative flex flex-col origin-center pointer-events-auto bg-gray-950/95 !font-montserrat"
            :style="{ transform: `scale(${garageScale})` }">
        <div class="absolute -hue-rotate-[85deg] brightness-[1.4] invert grayscale top-0 left-0 w-full h-full -z-[10] opacity-[0.015] pointer-events-none">
            <img :src="'bggaraje.jpg'" class="w-full h-full object-cover" />
        </div>
        <div class="w-full h-fit px-24 py-12 flex flex-row items-center justify-between">
            <div class="flex flex-row items-center gap-2">
                <div class="w-10 h-10 bg-white/0 mr-4 rounded flex items-center justify-center">
                    <i class="fa-solid fa-garage text-4xl text-[#ff3251]"></i>
                </div>
                <div class="flex flex-col">
                    <span class="text-white font-montserrat font-extrabold text-6xl">GARAGE</span>
                    <span class="text-white/50 font-montserrat font-light ml-2 text-sm">Vezi masinile disponibile in
                        acest garaj</span>
                </div>
                <div class="flex flex-row ml-4 w-[259px] rounded h-10 bg-white/5 items-center gap-2">
                    <i class="fa-solid fa-magnifying-glass text-white/50 ml-3"></i>
                    <input v-model="searchQuery" placeholder="Cauta o masina.."
                        class="bg-transparent text-sm w-full outline-none text-white/50" />
                </div>
            </div>

            <div class="flex flex-row items-center gap-2">
                <span class="text-white/50 uppercase font-montserrat font-light ml-2 text-sm">INCHIDE</span>
                <span class="text-white uppercase font-montserrat font-extrabold ml-2 text-3xl">ESC</span>
            </div>
        </div>
        <div
            class="w-full h-fit bg-red-950/0 overflow-y-scroll px-24 pb-12 flex flex-row items-start gap-2 flex-wrap">
            <div v-for="(vehicle, index) in filteredVehicles" :key="vehicle.id || vehicle.plate"
                style="background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 10px);"
                :style="{ animationDelay: `${index * 100}ms` }"
                class="garage-card-stagger w-[281px] min-h-[281px] bg-gradient-to-b from-white/5 to-transparent border-t-2 border-t-[#ff3251] flex flex-col gap-3 relative cursor-pointer"
                @click="selectVehicle(vehicle)">
                <div v-if="vehicle.isOut"
                    class="absolute inset-0 bg-black/65 z-10 flex flex-col items-center justify-center">
                    <i class="fa-solid fa-arrow-up-right-from-square text-pink-300 text-3xl"></i>
                    <span class="text-white mt-2 font-extrabold tracking-widest">OUT</span>
                </div>

                <div class="flex flex-row w-full items-center justify-between">
                    <span class="text-white font-montserrat font-normal m-2">{{ vehicle.name }}</span>
                    <div class="flex items-center gap-1 mr-2">
                        <button
                            class="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                            @click.stop="toggleFavorite(vehicle)">
                            <i class="fa-solid fa-star text-sm"
                                :class="vehicle.isFavorite ? 'text-yellow-400' : 'text-white/35'"></i>
                        </button>
                        <span
                            :class="['text-xs font-montserrat font-normal m-2', vehicle.vehicleTag ? 'text-[#ff3251] !font-bold' : 'text-white/50']">
                            {{ vehicle.vehicleTag ? vehicle.vehicleTag : 'Standard' }}
                        </span>
                    </div>
                </div>

                <div class="px-2 -mt-2 flex flex-wrap gap-1">
                    <span v-if="vehicle.suspended"
                        class="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-300">Suspended</span>
                    <span v-if="vehicle.expireTimestamp" class="text-[10px] px-1.5 py-0.5 bg-white/10 text-white/70">{{
                        formatDate(vehicle.expireTimestamp) }}</span>
                </div>

                <div class="w-64 h-48 m-auto rounded flex items-center justify-center relative">
                    <div v-if="!isImageLoaded(vehicle) && !isImageFailed(vehicle)"
                        class="w-64 h-48 rounded bg-white/5 overflow-hidden animate-pulse"></div>
                    <img v-if="!isImageFailed(vehicle)" :src="`/assets/vimages/${vehicle.model}.webp`"
                        class="w-64 h-48 grayscale object-contain rounded pointer-events-none absolute"
                        :class="isImageLoaded(vehicle) ? 'opacity-100' : 'opacity-0'" @load="onImgLoad(vehicle)"
                        @error="onImgError(vehicle)" />
                    <i v-else class="fas fa-car text-white/20 text-6xl"></i>
                </div>

                <Transition enter-active-class="transition-all duration-[100] ease-out"
                    leave-active-class="transition-all duration-[100] ease-in"
                    enter-from-class="opacity-0 max-h-0 translate-y-2"
                    enter-to-class="opacity-100 max-h-96 translate-y-0"
                    leave-from-class="opacity-100 max-h-96 translate-y-0"
                    leave-to-class="opacity-0 max-h-0 translate-y-2">
                    <div v-if="selectedVehicle?.id === vehicle.id"
                        class="flex flex-col w-full gap-2 items-start pb-3 overflow-hidden mt-1 border-t border-white/10 pt-2">
                        <div class="w-full px-2 flex items-center justify-between text-[11px] text-white/70">
                            <span>Plate: {{ vehicle.plate }}</span>
                            <span>{{ Math.round(vehicle.mileage || 0).toLocaleString() }} KM</span>
                        </div>
                        <div class="w-full px-2 flex items-center justify-between text-[11px] text-white/70">
                            <span>Type: {{ vehicle.type || 'car' }}</span>
                            <span>Price: ${{ Math.round(vehicle.vehPrice || 0).toLocaleString() }}</span>
                        </div>
                        <div class="w-full px-2 flex items-center justify-between text-[11px] text-white/60">
                            <span>Tax: ${{ Math.round(vehicle.taxAmount || 0).toLocaleString() }}</span>
                            <span>{{ vehicle.suspended ? 'Suspended' : 'Active' }}</span>
                        </div>

                        <div class="flex w-full px-2 flex-row items-center gap-2">
                            <i class="fas fa-gas-pump text-white/50 ml-2"></i>
                            <div class="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                <div :style="{ width: Math.max(0, Math.min(100, Number(vehicle.fuel || 0))) + '%' }"
                                    class="h-full bg-yellow-400"></div>
                            </div>
                        </div>
                        <div class="flex w-full px-2 flex-row items-center gap-2">
                            <i class="fas fa-engine text-white/50 ml-2"></i>
                            <div class="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                <div :style="{ width: Math.max(0, Math.min(100, Number(vehicle.engine || 0))) + '%' }"
                                    class="h-full bg-lime-400"></div>
                            </div>
                        </div>

                        <button v-if="!vehicle.isOut"
                            class="w-full mt-3 px-2 bg-[#ff3251]/80 text-white text-sm rounded h-8 disabled:opacity-50"
                            :disabled="vehicle.suspended" @click.stop="spawnVehicle(vehicle)">
                            SPAWN
                        </button>
                        <button v-else class="w-full mt-3 px-2 bg-amber-500/80 text-white text-sm rounded h-8"
                            @click.stop="parkVehicle(vehicle)">
                            PARK
                        </button>

                        <div v-if="!vehicle.isOut && vehicle.canSell !== false" class="w-full mt-1 px-2">
                            <button v-if="confirmSellId !== vehicle.id"
                                class="w-full h-7 bg-white/5 hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-white/70 hover:text-red-300 text-[11px] rounded"
                                @click.stop="confirmSellId = vehicle.id">
                                VINDE RAPID
                            </button>
                            <div v-else class="w-full flex items-center gap-1">
                                <button class="flex-1 h-7 bg-red-500/80 hover:bg-red-500 text-white text-[10px] rounded"
                                    @click.stop="quickSellVehicle(vehicle)">
                                    CONFIRMA (${{ Math.floor((vehicle.vehPrice || 0) * 0.4).toLocaleString() }})
                                </button>
                                <button class="w-8 h-7 bg-white/10 hover:bg-white/20 text-white/80 text-[11px] rounded"
                                    @click.stop="confirmSellId = null">
                                    X
                                </button>
                            </div>
                        </div>
                    </div>
                </Transition>
            </div>
        </div>

        <div v-if="remoteParkModal.visible"
            class="fixed inset-0 z-[200] bg-zinc-950/90  flex items-center justify-center">
            <div class="w-full max-w-xl px-6 text-center">
                <h2 class="text-white text-3xl font-extrabold tracking-widest uppercase">Parcare La Distanta</h2>
                <p class="text-white/70 mt-3 text-sm">
                    Vehiculul este in afara garajului.
                </p>
                <p class="text-white mt-1 text-lg font-semibold">
                    Cost parcare: ${{ Number(remoteParkModal.cost || 0).toLocaleString() }}
                </p>

                <div class="mt-6 flex items-center justify-center gap-3">
                    <button
                        class="min-w-[120px] h-11 px-6 bg-[#ff3251] hover:bg-[#ff4965] text-white text-sm font-bold uppercase tracking-wider rounded"
                        @click="confirmRemotePark">
                        PARK
                    </button>
                    <button
                        class="min-w-[120px] h-11 px-6 bg-white/10 hover:bg-white/20 text-white/90 text-sm font-bold uppercase tracking-wider rounded"
                        @click="cancelRemotePark">
                        CANCEL
                    </button>
                </div>
            </div>
        </div>

        <div v-if="emergencyRefuelModal.visible"
            class="fixed inset-0 z-[200] bg-zinc-950/90 flex items-center justify-center">
            <div class="w-full max-w-xl px-6 text-center">
                <i class="fas fa-gas-pump text-yellow-400 text-5xl mb-4"></i>
                <h2 class="text-white text-3xl font-extrabold tracking-widest uppercase">Alimentare De Urgenta</h2>
                <p class="text-white/70 mt-3 text-sm">
                    Vehiculul nu are combustibil si nu poate fi utilizat.
                </p>
                <p class="text-white mt-1 text-lg font-semibold">
                    Cost alimentare: ${{ Number(emergencyRefuelModal.cost || 0).toLocaleString() }}
                </p>

                <div class="mt-6 flex items-center justify-center gap-3">
                    <button
                        class="min-w-[120px] h-11 px-6 bg-yellow-500 hover:bg-yellow-400 text-black text-sm font-bold uppercase tracking-wider rounded"
                        @click="confirmEmergencyRefuel">
                        ALIMENTEAZA
                    </button>
                    <button
                        class="min-w-[120px] h-11 px-6 bg-white/10 hover:bg-white/20 text-white/90 text-sm font-bold uppercase tracking-wider rounded"
                        @click="cancelEmergencyRefuel">
                        ANULEAZA
                    </button>
                </div>
            </div>
        </div>
        </div>
    </div>
</template>
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);
const updateDimensions = () => {
    windowWidth.value = window.innerWidth;
    windowHeight.value = window.innerHeight;
};
const garageScale = computed(() => Math.min(windowWidth.value / 1920, windowHeight.value / 1080));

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

const searchQuery = ref('');
const vehicles = ref([]);
const selectedVehicle = ref(null);
const imageFailedById = ref({});
const imageLoadedById = ref({});
const confirmSellId = ref(null);
const remoteParkModal = ref({
    visible: false,
    vehicleId: null,
    cost: 0
});
const emergencyRefuelModal = ref({
    visible: false,
    vehicleId: null,
    cost: 0,
    action: ''
});

const filteredVehicles = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) return vehicles.value;
    return vehicles.value.filter((v) =>
        String(v.name || '').toLowerCase().includes(query)
        || String(v.plate || '').toLowerCase().includes(query)
        || String(v.model || '').toLowerCase().includes(query)
    );
});

const hydrateGarageData = (data) => {
    if (!data) return;
    try {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        const source = Array.isArray(parsed) ? parsed : [];
        vehicles.value = source.map((v) => ({
            id: v.id ?? v.plate,
            name: v.name || v.model || 'Unknown',
            model: v.model || 'adder',
            plate: v.plate || 'UNKNOWN',
            fuel: Number(v.fuel ?? 100),
            engine: Number(v.engineData?.health ?? v.engine ?? 100),
            vehPrice: Number(v.vehPrice || 0),
            suspended: Boolean(v.suspended),
            taxAmount: Number(v.taxAmount || 0),
            isOut: Boolean(v.spawned),
            vehicleTag: v.vehicleTag || null,
            expireTimestamp: v.expireTimestamp || null,
            mileage: Number(v.engineData?.mileage ?? 0),
            type: v.type || 'car',
            canSell: v.canSell !== false
            , isFavorite: Boolean(v.isFavorite)
        }));
        imageFailedById.value = {};
        imageLoadedById.value = {};
        selectedVehicle.value = null;
        confirmSellId.value = null;
    } catch (e) {
        console.error('[Garaje] Data parse error:', e);
    }
};

const selectVehicle = (vehicle) => {
    if (vehicle.suspended) return;
    if (vehicle.isOut) {
        parkVehicle(vehicle);
        return;
    }
    if (selectedVehicle.value?.id === vehicle.id) {
        selectedVehicle.value = null;
        confirmSellId.value = null;
        return;
    }
    selectedVehicle.value = vehicle;
    confirmSellId.value = null;
};

const spawnVehicle = (vehicle) => {
    if (mp) mp.trigger('Garage:SpawnVehicle', vehicle.id ?? vehicle.plate);
};

const parkVehicle = (vehicle) => {
    if (mp) mp.trigger('Garage:RequestStoreVehicle', vehicle.id ?? vehicle.plate);
};

const toggleFavorite = (vehicle) => {
    const vehicleId = Number(vehicle?.id);
    if (!Number.isFinite(vehicleId) || vehicleId <= 0) return;

    const nextState = !Boolean(vehicle.isFavorite);
    vehicle.isFavorite = nextState;

    if (selectedVehicle.value?.id === vehicle.id) {
        selectedVehicle.value.isFavorite = nextState;
    }

    if (mp) mp.trigger('Garage:ToggleFavorite', vehicleId);
};

const confirmRemotePark = () => {
    if (mp && remoteParkModal.value.vehicleId !== null && remoteParkModal.value.vehicleId !== undefined) {
        mp.trigger('Garage:ConfirmRemotePark', remoteParkModal.value.vehicleId);
    }
    remoteParkModal.value.visible = false;
};

const cancelRemotePark = () => {
    remoteParkModal.value.visible = false;
};

const handleEmergencyRefuelModal = (vehicleId, cost, action) => {
    emergencyRefuelModal.value.vehicleId = vehicleId;
    emergencyRefuelModal.value.cost = Number(cost || 0);
    emergencyRefuelModal.value.action = action || 'spawn';
    emergencyRefuelModal.value.visible = true;
};

const confirmEmergencyRefuel = () => {
    if (mp && emergencyRefuelModal.value.vehicleId !== null && emergencyRefuelModal.value.vehicleId !== undefined) {
        mp.trigger('Garage:ConfirmEmergencyRefuel', emergencyRefuelModal.value.vehicleId, emergencyRefuelModal.value.action);
    }
    emergencyRefuelModal.value.visible = false;
};

const cancelEmergencyRefuel = () => {
    emergencyRefuelModal.value.visible = false;
};

const quickSellVehicle = (vehicle) => {
    const vehicleId = Number(vehicle?.id);
    if (!Number.isFinite(vehicleId) || vehicleId <= 0) {
        if (mp) mp.trigger('Notifications:Show', 'error', 'Garaj', 'Vehicul invalid pentru vanzare rapida.');
        return;
    }
    if (mp) mp.trigger('Garage:QuickSell', vehicleId);
    confirmSellId.value = null;
};

const closeGarage = () => {
    emit('request-close');
    if (mp) mp.trigger('Garage:Close');
};

const onUpdateVehicleState = (vehId, spawned) => {
    const vehicle = vehicles.value.find((v) => v.id === vehId || v.plate === vehId);
    if (!vehicle) return;
    vehicle.isOut = Boolean(spawned);
    if (spawned) closeGarage();
};

const handleRemoteParkModal = (vehicleId, cost) => {
    remoteParkModal.value.vehicleId = vehicleId;
    remoteParkModal.value.cost = Number(cost || 0);
    remoteParkModal.value.visible = true;
};

const handleFavoriteToggled = (vehicleId, isFavorite) => {
    const vehicle = vehicles.value.find((v) => Number(v.id) === Number(vehicleId));
    if (!vehicle) return;

    vehicle.isFavorite = Boolean(isFavorite);

    if (selectedVehicle.value?.id === vehicle.id) {
        selectedVehicle.value.isFavorite = Boolean(isFavorite);
    }
};

const handleKeydown = (e) => {
    if (emergencyRefuelModal.value.visible && e.key === 'Escape') {
        cancelEmergencyRefuel();
        return;
    }

    if (remoteParkModal.value.visible && e.key === 'Escape') {
        cancelRemotePark();
        return;
    }

    if (e.key === 'Escape') {
        closeGarage();
    }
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

const getVehicleImageKey = (vehicle) => String(vehicle?.id ?? vehicle?.plate ?? vehicle?.model ?? 'unknown');

const isImageFailed = (vehicle) => Boolean(imageFailedById.value[getVehicleImageKey(vehicle)]);
const isImageLoaded = (vehicle) => Boolean(imageLoadedById.value[getVehicleImageKey(vehicle)]);

const onImgLoad = (vehicle) => {
    imageLoadedById.value[getVehicleImageKey(vehicle)] = true;
};

const onImgError = (vehicle) => {
    imageFailedById.value[getVehicleImageKey(vehicle)] = true;
};

onMounted(() => {
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('keydown', handleKeydown);
    if (mp?.events?.add) {
        mp.events.add('updateVehicleState', onUpdateVehicleState);
        mp.events.add('Garage:ShowRemoteParkModal', handleRemoteParkModal);
        mp.events.add('Garage:ShowEmergencyRefuelModal', handleEmergencyRefuelModal);
        mp.events.add('Garage:FavoriteToggled', handleFavoriteToggled);
    }
});

onUnmounted(() => {
    window.removeEventListener('resize', updateDimensions);
    window.removeEventListener('keydown', handleKeydown);
    if (mp?.events?.remove) {
        mp.events.remove('updateVehicleState', onUpdateVehicleState);
        mp.events.remove('Garage:ShowRemoteParkModal', handleRemoteParkModal);
        mp.events.remove('Garage:ShowEmergencyRefuelModal', handleEmergencyRefuelModal);
        mp.events.remove('Garage:FavoriteToggled', handleFavoriteToggled);
    }
});

watch(() => props.initialData, (value) => {
    if (!value) return;
    hydrateGarageData(value);
}, { immediate: true });
</script>

<style scoped>
.garage-card-stagger {
    opacity: 0;
    transform: translateY(10px) scale(0.99);
    animation: garageCardIn 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes garageCardIn {
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}
</style>