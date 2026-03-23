<script setup>
import { ref, computed } from 'vue';
import { formatMoney } from '../../utils/formatMoney';

const emit = defineEmits(['request-close']);
const uiActive = ref(true);

// Available trucks list
const availableTrucks = ref([
    { name: 'Mule', model: 'mule' },
    { name: 'Packer', model: 'packer' },
    { name: 'Phantom', model: 'phantom' },
    { name: 'Hauler', model: 'hauler' },
    { name: 'Pounder', model: 'pounder' },
    { name: 'Benson', model: 'benson' },
    { name: 'Personal', model: 'personal' }
]);

// Available trailers
const availableTrailers = ref([
    { name: 'Fără remorcă', model: null },
    { name: 'Remorcă standard', model: 'trailers' },
    { name: 'Cisternă', model: 'tanker' },
    { name: 'Container', model: 'trailers2' },
    { name: 'Remorcă închisă', model: 'trailers3' },
    { name: 'Remorcă cu lemne', model: 'traierlogs' }
]);

// Form data
const jobData = ref({
    name: '',
    description: '',
    truck: null,
    trailer: null,
    payout: '',
    requiredHours: '',
    distance: '',
    truckSpawn: null,
    deliveryLocation: null,
    trailerSpawn: null
});

// Dropdown states
const dropdowns = ref({
    truck: false,
    trailer: false
});

// Validation errors
const errors = ref({});

const closeUI = () => {
    uiActive.value = false;
    emit('request-close');
    if (window.mp) window.mp.trigger('jobCreator:ui:closed');
};

const toggleDropdown = (dropdownName) => {
    // Close all other dropdowns
    Object.keys(dropdowns.value).forEach(key => {
        if (key !== dropdownName) {
            dropdowns.value[key] = false;
        }
    });
    dropdowns.value[dropdownName] = !dropdowns.value[dropdownName];
};

const selectTruck = (truck) => {
    jobData.value.truck = truck;
    dropdowns.value.truck = false;
    delete errors.value.truck;
};

const selectTrailer = (trailer) => {
    jobData.value.trailer = trailer;
    dropdowns.value.trailer = false;
    if (trailer.model === null) {
        jobData.value.trailerSpawn = null;
    }
};

const setTruckSpawn = () => {
    if (window.mp) {
        window.mp.trigger('jobCreator:setTruckSpawn');
    }
};

const setDeliveryLocation = () => {
    if (window.mp) {
        window.mp.trigger('jobCreator:setDeliveryLocation');
    }
};

const setTrailerSpawn = () => {
    if (window.mp) {
        window.mp.trigger('jobCreator:setTrailerSpawn');
    }
};

const validateForm = () => {
    errors.value = {};
    
    if (!jobData.value.name.trim()) {
        errors.value.name = 'Numele este obligatoriu';
    }
    
    if (!jobData.value.description.trim()) {
        errors.value.description = 'Descrierea este obligatorie';
    }
    
    if (!jobData.value.truck) {
        errors.value.truck = 'Selectează un vehicul';
    }
    
    if (!jobData.value.payout || jobData.value.payout <= 0) {
        errors.value.payout = 'Plata trebuie să fie mai mare de 0';
    }
    
    if (jobData.value.requiredHours === null || jobData.value.requiredHours === undefined || jobData.value.requiredHours === '') {
        errors.value.requiredHours = 'Orele necesare sunt obligatorii';
    }
    
    if (!jobData.value.truckSpawn) {
        errors.value.truckSpawn = 'Setează locația spawn vehicul';
    }
    
    if (!jobData.value.deliveryLocation) {
        errors.value.deliveryLocation = 'Setează locația livrare';
    }
    
    if (jobData.value.trailer?.model && !jobData.value.trailerSpawn) {
        errors.value.trailerSpawn = 'Setează locația spawn remorcă';
    }
    
    return Object.keys(errors.value).length === 0;
};

const createJob = () => {
    // Set distance automatically from calculation
    jobData.value.distance = calculatedDistance.value || '0 km';
    
    if (validateForm()) {
        if (window.mp) {
            window.mp.trigger('client:trucking:createJob', JSON.stringify(jobData.value));
        }
        // Reset form
        jobData.value = {
            name: '',
            description: '',
            truck: null,
            trailer: null,
            payout: '',
            requiredHours: '',
            distance: '',
            truckSpawn: null,
            deliveryLocation: null,
            trailerSpawn: null
        };
    }
};

const hasTrailer = computed(() => {
    return jobData.value.trailer?.model !== null && jobData.value.trailer?.model !== undefined;
});

// Calculate distance automatically
const calculateDistance = (pos1, pos2) => {
    if (!pos1 || !pos2) return null;
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const dz = pos2.z - pos1.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return (distance / 1000).toFixed(1); // Convert to km
};

const calculatedDistance = computed(() => {
    if (jobData.value.truckSpawn && jobData.value.deliveryLocation) {
        const distanceKm = calculateDistance(jobData.value.truckSpawn, jobData.value.deliveryLocation);
        return distanceKm ? `${distanceKm} km` : null;
    }
    return null;
});

// Close dropdowns when clicking outside
const handleClickOutside = () => {
    Object.keys(dropdowns.value).forEach(key => {
        dropdowns.value[key] = false;
    });
};

// Listen for location updates from client
if (window.mp) {
    window.mp.events.add('jobCreator:updateTruckSpawn', (locationJson) => {
        jobData.value.truckSpawn = JSON.parse(locationJson);
        delete errors.value.truckSpawn;
    });

    window.mp.events.add('jobCreator:updateDeliveryLocation', (locationJson) => {
        jobData.value.deliveryLocation = JSON.parse(locationJson);
        delete errors.value.deliveryLocation;
    });

    window.mp.events.add('jobCreator:updateTrailerSpawn', (locationJson) => {
        jobData.value.trailerSpawn = JSON.parse(locationJson);
        delete errors.value.trailerSpawn;
    });
}
</script>

<template>
    <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-x-full"
        enter-to-class="opacity-100 translate-x-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-x-0"
        leave-to-class="opacity-0 translate-x-full">
        <div v-if="uiActive" @click.self="handleClickOutside"
             class="fixed right-0 top-1/2 -translate-y-1/2 w-[40vh] max-h-[90vh] bg-neutral-900 rounded-l-3xl shadow-2xl z-[102] overflow-hidden flex flex-col">
            <!-- Header -->
            <div class="w-full h-12 bg-[#ff3251] flex items-center justify-between px-4 flex-shrink-0">
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-plus-circle text-white/80 text-base"></i>
                    <span class="text-white font-montserrat font-semibold text-sm">Job Creator</span>
                </div>
                <button @click="closeUI" class="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark text-white/80 text-base"></i>
                </button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto overflow-x-hidden p-4">
                <div class="flex flex-col gap-3">
                    <!-- Job Name -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Nume job *</label>
                        <input 
                            v-model="jobData.name"
                            type="text"
                            placeholder="Ex: Transport echipamente"
                            :class="[
                                'w-full h-9 px-3 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border transition-colors',
                                errors.name ? 'border-red-500' : 'border-zinc-800 focus:border-[#ff3251]'
                            ]"
                            @focus="delete errors.name">
                        <span v-if="errors.name" class="text-red-400 text-[10px] font-montserrat">{{ errors.name }}</span>
                    </div>

                    <!-- Description -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Descriere *</label>
                        <textarea 
                            v-model="jobData.description"
                            placeholder="Descrie jobul..."
                            rows="3"
                            :class="[
                                'w-full px-3 py-2 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border transition-colors resize-none',
                                errors.description ? 'border-red-500' : 'border-zinc-800 focus:border-[#ff3251]'
                            ]"
                            @focus="delete errors.description"></textarea>
                        <span v-if="errors.description" class="text-red-400 text-[10px] font-montserrat">{{ errors.description }}</span>
                    </div>

                    <!-- Truck Selection -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Vehicul *</label>
                        <div class="relative">
                            <button 
                                @click="toggleDropdown('truck')"
                                :class="[
                                    'w-full h-9 px-3 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border flex items-center justify-between transition-colors',
                                    errors.truck ? 'border-red-500' : 'border-zinc-800 hover:border-[#ff3251]'
                                ]">
                                <span :class="jobData.truck ? 'text-white' : 'text-white/40'">
                                    {{ jobData.truck?.name || 'Selectează vehicul' }}
                                </span>
                                <i :class="[
                                    'fa-solid fa-chevron-down text-white/40 text-xs transition-transform',
                                    dropdowns.truck ? 'rotate-180' : ''
                                ]"></i>
                            </button>
                            
                            <!-- Custom Dropdown -->
                            <Transition
                                enter-active-class="transition-all duration-200 ease-out"
                                enter-from-class="opacity-0 scale-95 -translate-y-2"
                                enter-to-class="opacity-100 scale-100 translate-y-0"
                                leave-active-class="transition-all duration-150 ease-in"
                                leave-from-class="opacity-100 scale-100 translate-y-0"
                                leave-to-class="opacity-0 scale-95 -translate-y-2">
                                <div v-if="dropdowns.truck" 
                                     class="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-10 max-h-48 overflow-y-auto">
                                    <button 
                                        v-for="truck in availableTrucks" 
                                        :key="truck.model"
                                        @click="selectTruck(truck)"
                                        class="w-full px-3 py-2 text-left text-white text-xs font-montserrat hover:bg-[#ff3251]/10 transition-colors flex items-center justify-between">
                                        <span>{{ truck.name }}</span>
                                        <i v-if="jobData.truck?.model === truck.model" class="fa-solid fa-check text-[#ff3251] text-xs"></i>
                                    </button>
                                </div>
                            </Transition>
                        </div>
                        <span v-if="errors.truck" class="text-red-400 text-[10px] font-montserrat">{{ errors.truck }}</span>
                    </div>

                    <!-- Trailer Selection -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Remorcă</label>
                        <div class="relative">
                            <button 
                                @click="toggleDropdown('trailer')"
                                class="w-full h-9 px-3 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border border-zinc-800 hover:border-[#ff3251] flex items-center justify-between transition-colors">
                                <span :class="jobData.trailer ? 'text-white' : 'text-white/40'">
                                    {{ jobData.trailer?.name || 'Selectează remorcă' }}
                                </span>
                                <i :class="[
                                    'fa-solid fa-chevron-down text-white/40 text-xs transition-transform',
                                    dropdowns.trailer ? 'rotate-180' : ''
                                ]"></i>
                            </button>
                            
                            <!-- Custom Dropdown -->
                            <Transition
                                enter-active-class="transition-all duration-200 ease-out"
                                enter-from-class="opacity-0 scale-95 -translate-y-2"
                                enter-to-class="opacity-100 scale-100 translate-y-0"
                                leave-active-class="transition-all duration-150 ease-in"
                                leave-from-class="opacity-100 scale-100 translate-y-0"
                                leave-to-class="opacity-0 scale-95 -translate-y-2">
                                <div v-if="dropdowns.trailer" 
                                     class="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-10 max-h-48 overflow-y-auto">
                                    <button 
                                        v-for="trailer in availableTrailers" 
                                        :key="trailer.model"
                                        @click="selectTrailer(trailer)"
                                        class="w-full px-3 py-2 text-left text-white text-xs font-montserrat hover:bg-[#ff3251]/10 transition-colors flex items-center justify-between">
                                        <span>{{ trailer.name }}</span>
                                        <i v-if="jobData.trailer?.model === trailer.model" class="fa-solid fa-check text-[#ff3251] text-xs"></i>
                                    </button>
                                </div>
                            </Transition>
                        </div>
                    </div>

                    <!-- Payout -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Plată ($) *</label>
                        <input 
                            v-model.number="jobData.payout"
                            type="number"
                            placeholder="Ex: 25000"
                            :class="[
                                'w-full h-9 px-3 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border transition-colors',
                                errors.payout ? 'border-red-500' : 'border-zinc-800 focus:border-[#ff3251]'
                            ]"
                            @focus="delete errors.payout">
                        <span v-if="errors.payout" class="text-red-400 text-[10px] font-montserrat">{{ errors.payout }}</span>
                    </div>

                    <!-- Required Hours -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Luni necesare *</label>
                        <input 
                            v-model.number="jobData.requiredHours"
                            type="number"
                            placeholder="Ex: 0 (disponibil tuturor)"
                            :class="[
                                'w-full h-9 px-3 bg-zinc-950 rounded-lg text-white text-xs font-montserrat border transition-colors',
                                errors.requiredHours ? 'border-red-500' : 'border-zinc-800 focus:border-[#ff3251]'
                            ]"
                            @focus="delete errors.requiredHours">
                        <span v-if="errors.requiredHours" class="text-red-400 text-[10px] font-montserrat">{{ errors.requiredHours }}</span>
                    </div>

                    <!-- Distance (Auto-calculated) -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Distanță (auto-calculată)</label>
                        <div class="w-full h-9 px-3 bg-zinc-900/50 rounded-lg border border-zinc-800 flex items-center">
                            <span :class="[
                                'text-xs font-montserrat',
                                calculatedDistance ? 'text-white' : 'text-white/40'
                            ]">
                                {{ calculatedDistance || 'Setează ambele locații' }}
                            </span>
                        </div>
                    </div>

                    <!-- Locations Section -->
                    <div class="pt-2 border-t border-zinc-800">
                        <span class="text-white/80 text-xs font-montserrat font-semibold">Locații</span>
                    </div>

                    <!-- Truck Spawn -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Spawn vehicul *</label>
                        <button 
                            @click="setTruckSpawn"
                            :class="[
                                'w-full h-9 px-3 rounded-lg text-xs font-montserrat border transition-all flex items-center justify-center gap-2',
                                jobData.truckSpawn 
                                    ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                                    : errors.truckSpawn 
                                        ? 'bg-zinc-950 border-red-500 text-white hover:bg-zinc-900'
                                        : 'bg-zinc-950 border-zinc-800 text-white hover:bg-zinc-900 hover:border-[#ff3251]'
                            ]">
                            <i :class="[
                                'fa-solid text-xs',
                                jobData.truckSpawn ? 'fa-check' : 'fa-map-marker-alt'
                            ]"></i>
                            <span>{{ jobData.truckSpawn ? 'Locație setată' : 'Setează locație' }}</span>
                        </button>
                        <span v-if="errors.truckSpawn" class="text-red-400 text-[10px] font-montserrat">{{ errors.truckSpawn }}</span>
                    </div>

                    <!-- Delivery Location -->
                    <div class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Locație livrare *</label>
                        <button 
                            @click="setDeliveryLocation"
                            :class="[
                                'w-full h-9 px-3 rounded-lg text-xs font-montserrat border transition-all flex items-center justify-center gap-2',
                                jobData.deliveryLocation 
                                    ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                                    : errors.deliveryLocation 
                                        ? 'bg-zinc-950 border-red-500 text-white hover:bg-zinc-900'
                                        : 'bg-zinc-950 border-zinc-800 text-white hover:bg-zinc-900 hover:border-[#ff3251]'
                            ]">
                            <i :class="[
                                'fa-solid text-xs',
                                jobData.deliveryLocation ? 'fa-check' : 'fa-map-marker-alt'
                            ]"></i>
                            <span>{{ jobData.deliveryLocation ? 'Locație setată' : 'Setează locație' }}</span>
                        </button>
                        <span v-if="errors.deliveryLocation" class="text-red-400 text-[10px] font-montserrat">{{ errors.deliveryLocation }}</span>
                    </div>

                    <!-- Trailer Spawn (conditional) -->
                    <div v-if="hasTrailer" class="flex flex-col gap-1">
                        <label class="text-white/60 text-xs font-montserrat font-light">Spawn remorcă *</label>
                        <button 
                            @click="setTrailerSpawn"
                            :class="[
                                'w-full h-9 px-3 rounded-lg text-xs font-montserrat border transition-all flex items-center justify-center gap-2',
                                jobData.trailerSpawn 
                                    ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                                    : errors.trailerSpawn 
                                        ? 'bg-zinc-950 border-red-500 text-white hover:bg-zinc-900'
                                        : 'bg-zinc-950 border-zinc-800 text-white hover:bg-zinc-900 hover:border-[#ff3251]'
                            ]">
                            <i :class="[
                                'fa-solid text-xs',
                                jobData.trailerSpawn ? 'fa-check' : 'fa-map-marker-alt'
                            ]"></i>
                            <span>{{ jobData.trailerSpawn ? 'Locație setată' : 'Setează locație' }}</span>
                        </button>
                        <span v-if="errors.trailerSpawn" class="text-red-400 text-[10px] font-montserrat">{{ errors.trailerSpawn }}</span>
                    </div>
                </div>
            </div>

            <!-- Footer with Create Button -->
            <div class="w-full p-4 border-t border-zinc-800 flex-shrink-0">
                <button 
                    @click="createJob"
                    class="w-full h-11 bg-[#ff3251] hover:bg-[#ff1a3d] rounded-xl text-white text-sm font-montserrat font-semibold transition-all duration-200 hover:scale-[1.02] flex items-center justify-center gap-2">
                    <i class="fa-solid fa-plus text-sm"></i>
                    <span>Creează job</span>
                </button>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
/* Custom scrollbar */
.overflow-y-auto::-webkit-scrollbar {
    width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
    background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.3);
    border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.5);
}

/* Remove number input arrows */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

input[type="number"] {
    appearance: textfield;
    -moz-appearance: textfield;
}

/* Focus outline */
input:focus,
textarea:focus {
    outline: none;
}
</style>
