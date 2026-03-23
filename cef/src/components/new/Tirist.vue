<script setup>
import { ref, computed } from 'vue';
import { formatMoney } from '../../utils/formatMoney';

const emit = defineEmits(['request-close']);
const uiActive = ref(true);
const selectedJob = ref(null);
const statsVisible = ref(false);

// Player stats - loaded from server
const playerStats = ref({
    deliveriesCompleted: 0,
    totalEarned: 0,
    currentLevel: 1,
    currentHours: 0
});

// Calculate level based on deliveries completed
const calculateLevel = (deliveries) => {
    if (deliveries >= 100) return 5;
    if (deliveries >= 50) return 4;
    if (deliveries >= 25) return 3;
    if (deliveries >= 10) return 2;
    return 1;
};

// Jobs loaded from database
const availableJobs = ref({});

// Skeleton/placeholder jobs
const skeletonJobs = ref([
    { id: 1 },
    { id: 2 }
]);

const isJobLocked = (job) => {
    return playerStats.value.currentHours < job.hoursRequired;
};

const getVehicleImageUrl = (vehicleModel) => {
    if (vehicleModel === 'personal') return null;
    return `https://docs.fivem.net/vehicles/${vehicleModel}.png`;
};

const closeUI = () => {
    uiActive.value = false;
    emit('request-close');
    if (window.mp) window.mp.trigger('tirist:ui:closed');
};

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        closeUI();
    }
};

const toggleJob = (jobName, job) => {
    if (isJobLocked(job)) return; // Don't toggle locked jobs
    
    if (selectedJob.value === jobName) {
        selectedJob.value = null;
    } else {
        selectedJob.value = jobName;
    }
};

const startDelivery = (jobName) => {
    if (window.mp) window.mp.trigger('tirist:startDelivery', jobName);
};

const toggleStats = () => {
    statsVisible.value = !statsVisible.value;
};

// Listen for jobs from server
if (window.mp) {
    window.mp.events.add('client:trucking:receiveJobs', (jobsJson) => {
        console.log('[TIRIST] Received jobs from server:', jobsJson);
        const jobs = JSON.parse(jobsJson);
        console.log('[TIRIST] Parsed jobs:', jobs);
        const jobsObject = {};
        
        jobs.forEach((job) => {
            jobsObject[job.name] = {
                description: job.description,
                hoursRequired: job.hoursRequired,
                payout: job.payout,
                vehicle: job.vehicle,
                vehicleModel: job.vehicleModel,
                distance: job.distance,
                trailer: job.trailer,
                trailerName: job.trailerName
            };
        });
        
        availableJobs.value = jobsObject;
    });

    // Listen for player stats from server
    window.mp.events.add('client:trucking:receiveStats', (statsJson) => {
        console.log('[TIRIST] Received stats from server:', statsJson);
        const stats = JSON.parse(statsJson);
        playerStats.value = {
            deliveriesCompleted: stats.deliveriesCompleted,
            totalEarned: stats.totalEarned,
            currentLevel: calculateLevel(stats.deliveriesCompleted),
            currentHours: stats.currentHours
        };
        console.log('[TIRIST] Updated player stats:', playerStats.value);
    });
}
</script>

<template>
    <Transition appear enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 scale-95 translate-y-4" enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 scale-100 translate-y-0"
        leave-to-class="opacity-0 scale-95 translate-y-4">
        <div
            class="fixed m-auto inset-0 w-[80vh] max-h-[85vh] overflow-hidden rounded-3xl bg-neutral-900 flex flex-col items-start justify-start z-[100]">
            <!-- header -->
            <div class="w-full h-12 bg-[#ff3251] flex flex-row items-center justify-between px-3 flex-shrink-0">
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-truck text-white/80 text-lg"></i>
                    <span class="text-white font-montserrat font-normal">Tirist</span>
                </div>
                <div class="flex items-center gap-2">
                    <button @click="toggleStats" class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                        <i class="fa-solid fa-chart-simple text-white/80 text-sm"></i>
                    </button>
                    <button @click="closeUI" class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                        <i class="fa-solid fa-xmark text-white/80 text-lg"></i>
                    </button>
                </div>
            </div>
            
            <!-- Scrollable Content -->
            <div class="w-full flex-1 overflow-y-auto overflow-x-hidden">
                <!-- content -->
                <div class="w-full p-6 flex flex-col items-start justify-start gap-1">
                    <span class="text-white text-2xl font-montserrat font-bold">Descrierea jobului</span>
                    <span class="text-white/50 text-sm font-montserrat font-light">Jobul de tirist implica transportul de marfa de la sediu, la diferite locatii raspandite prin tot statul. Acest job necesita abilitati de condus foarte bune si experienta in oras. Unele <span class="text-[#ff3251] font-bold">taskuri</span> vor fi deblocate odata cu <span class="text-[#ff3251] font-bold">cresterea in numarul de luni</span> de cand sunteti in orasul Vespucci</span>
                </div>
                <!-- jobs -->
                <div class="w-full px-6 pb-6 flex flex-col gap-2">
                    <span class="text-white text-2xl font-montserrat font-bold">Task-uri disponibile</span>

                <div class="grid grid-cols-2 gap-3">
                    <!-- Real Jobs -->
                    <div v-for="(job, name) in availableJobs" :key="name" class="w-full flex flex-col">
                        <!-- Job Card -->
                        <div 
                            @click="toggleJob(name, job)"
                            :class="[
                                'relative w-full p-3 bg-zinc-950 rounded-xl flex flex-col items-start justify-between gap-2 transition-all duration-200',
                                isJobLocked(job) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-zinc-900',
                                selectedJob === name && !isJobLocked(job) ? 'ring-2 ring-[#ff3251]' : ''
                            ]">
                            
                            <!-- Lock Overlay -->
                            <div v-if="isJobLocked(job)" class="absolute inset-0 bg-black/40 backdrop-blur-[2px] rounded-xl flex items-center justify-center z-10">
                                <div class="flex flex-col items-center gap-2">
                                    <div class="w-12 h-12 rounded-full bg-[#ff3251]/20 flex items-center justify-center">
                                        <i class="fa-solid fa-lock text-[#ff3251] text-xl"></i>
                                    </div>
                                    <span class="text-white text-xs font-montserrat font-semibold">{{ job.hoursRequired }}+ luni necesare</span>
                                </div>
                            </div>

                            <!-- Hours Badge (top right) -->
                            <div v-if="job.hoursRequired > 0" class="absolute top-3 right-3 px-2 py-1 rounded-md bg-[#ff3251]/20 border border-[#ff3251]/30">
                                <span class="text-[#ff3251] text-[10px] font-montserrat font-bold">{{ job.hoursRequired }}+ luni</span>
                            </div>

                            <!-- Chevron Indicator -->
                            <div v-if="!isJobLocked(job)" class="absolute top-3 right-3">
                                <i :class="[
                                    'fa-solid fa-chevron-down text-white/40 text-xs transition-transform duration-300',
                                    selectedJob === name ? 'rotate-180' : ''
                                ]"></i>
                            </div>

                            <!-- Header Section -->
                            <div class="flex items-start gap-2 w-full">
                                <!-- Vehicle Preview -->
                                <div v-if="getVehicleImageUrl(job.vehicleModel)" class="w-16 h-12 rounded-lg bg-zinc-900 overflow-hidden flex-shrink-0">
                                    <img :src="getVehicleImageUrl(job.vehicleModel)" 
                                         :alt="job.vehicle"
                                         class="w-full h-full object-cover"
                                         @error="(e) => e.target.style.display = 'none'">
                                </div>
                                <div v-else class="w-16 h-12 rounded-lg bg-zinc-900 flex items-center justify-center flex-shrink-0">
                                    <i class="fa-solid fa-user-tie text-white/20 text-xl"></i>
                                </div>

                                <div class="flex flex-col gap-0.5 flex-1 min-w-0">
                                    <span class="text-white text-xs font-montserrat font-bold truncate">{{ name }}</span>
                                    <span class="text-white/50 text-[10px] font-montserrat font-light leading-tight line-clamp-2">{{ job.description }}</span>
                                </div>
                            </div>
                            
                            <!-- Details with Icons -->
                            <div class="flex flex-col gap-1.5 w-full">
                                <!-- Payment -->
                                <div class="flex items-center gap-2">
                                    <div class="w-8 h-8 rounded-lg bg-[#ff3251]/10 flex items-center justify-center flex-shrink-0">
                                        <i class="fa-solid fa-dollar-sign text-[#ff3251] text-xs"></i>
                                    </div>
                                    <div class="flex flex-col flex-1 min-w-0">
                                        <span class="text-white/40 text-[9px] font-montserrat font-light">Plată</span>
                                        <span class="text-[#ff3251] text-xs font-montserrat font-bold truncate">{{ formatMoney(job.payout) }}</span>
                                    </div>
                                </div>
                                
                                <!-- Distance -->
                                <div class="flex items-center gap-2">
                                    <div class="w-8 h-8 rounded-lg bg-[#ff3251]/10 flex items-center justify-center flex-shrink-0">
                                        <i class="fa-solid fa-route text-[#ff3251] text-xs"></i>
                                    </div>
                                    <div class="flex flex-col flex-1 min-w-0">
                                        <span class="text-white/40 text-[9px] font-montserrat font-light">Distanță</span>
                                        <span class="text-white text-xs font-montserrat font-semibold">{{ job.distance }}</span>
                                    </div>
                                </div>

                                <!-- Vehicle -->
                                <div class="flex items-center gap-2">
                                    <div class="w-8 h-8 rounded-lg bg-[#ff3251]/10 flex items-center justify-center flex-shrink-0">
                                        <i class="fa-solid fa-truck text-[#ff3251] text-xs"></i>
                                    </div>
                                    <div class="flex flex-col flex-1 min-w-0">
                                        <span class="text-white/40 text-[9px] font-montserrat font-light">Vehicul</span>
                                        <span class="text-white text-xs font-montserrat font-semibold truncate">{{ job.vehicle }}</span>
                                    </div>
                                </div>

                                <!-- Trailer (if exists) or spacer -->
                                <div class="flex items-center gap-2 min-h-[32px]">
                                    <template v-if="job.trailer">
                                        <div class="w-8 h-8 rounded-lg bg-[#ff3251]/10 flex items-center justify-center flex-shrink-0">
                                            <i class="fa-solid fa-trailer text-[#ff3251] text-xs"></i>
                                        </div>
                                        <div class="flex flex-col flex-1 min-w-0">
                                            <span class="text-white/40 text-[9px] font-montserrat font-light">Remorcă</span>
                                            <span class="text-white text-xs font-montserrat font-semibold truncate">{{ job.trailerName }}</span>
                                        </div>
                                    </template>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Expandable Button -->
                        <Transition
                            enter-active-class="transition-all duration-300 ease-out"
                            enter-from-class="opacity-0 max-h-0"
                            enter-to-class="opacity-100 max-h-16"
                            leave-active-class="transition-all duration-200 ease-in"
                            leave-from-class="opacity-100 max-h-16"
                            leave-to-class="opacity-0 max-h-0">
                            <div v-if="selectedJob === name && !isJobLocked(job)" class="w-full overflow-hidden">
                                <button 
                                    @click="startDelivery(name)"
                                    class="w-full mt-2 h-11 bg-[#ff3251] hover:bg-[#ff1a3d] rounded-xl flex items-center justify-center gap-2 transition-all duration-200">
                                    <i class="fa-solid fa-play text-white text-xs"></i>
                                    <span class="text-white text-xs font-montserrat font-semibold">Începe livrarea</span>
                                </button>
                            </div>
                        </Transition>
                    </div>

                    <!-- Skeleton Jobs -->
                    <div v-for="skeleton in skeletonJobs" :key="`skeleton-${skeleton.id}`" 
                         class="w-full p-3 bg-zinc-950/50 rounded-xl border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center gap-3">
                        <i class="fa-solid fa-clock text-white/20 text-2xl"></i>
                        <div class="text-center px-2">
                            <p class="text-white/40 text-[10px] font-montserrat font-light leading-relaxed">
                                Mai multe joburi vor apărea în viitor,<br>pe măsură ce orașul evoluează
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
    </Transition>

    <!-- Statistics Sidebar -->
    <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-x-full"
        enter-to-class="opacity-100 translate-x-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-x-0"
        leave-to-class="opacity-0 translate-x-full">
        <div v-if="statsVisible && uiActive"
             class="fixed right-0 top-1/2 -translate-y-1/2 w-[35vh] h-fit bg-neutral-900 rounded-l-3xl shadow-2xl z-[101] overflow-hidden">
            <!-- Header -->
            <div class="w-full h-12 bg-[#ff3251] flex items-center justify-between px-4">
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-chart-simple text-white/80 text-base"></i>
                    <span class="text-white font-montserrat font-normal text-sm">Statistici</span>
                </div>
                <button @click="toggleStats" class="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark text-white/80 text-base"></i>
                </button>
            </div>

            <!-- Stats Content -->
            <div class="p-5 flex flex-col gap-4">
                <!-- Level Card -->
                <div class="w-full p-4 bg-zinc-950 rounded-xl">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-white/60 text-xs font-montserrat font-light">Nivel curent</span>
                        <div class="px-3 py-1 bg-[#ff3251]/20 rounded-full">
                            <span class="text-[#ff3251] text-sm font-montserrat font-bold">Nivel {{ playerStats.currentLevel }}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-full bg-[#ff3251]/10 flex items-center justify-center">
                            <i class="fa-solid fa-star text-[#ff3251] text-xl"></i>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white text-xs font-montserrat font-light">Experiență în oraș</span>
                            <span class="text-white text-lg font-montserrat font-bold">{{ playerStats.currentHours }} luni</span>
                        </div>
                    </div>
                </div>

                <!-- Deliveries Card -->
                <div class="w-full p-4 bg-zinc-950 rounded-xl">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <i class="fa-solid fa-box-check text-green-500 text-lg"></i>
                        </div>
                        <div class="flex flex-col flex-1">
                            <span class="text-white/60 text-[10px] font-montserrat font-light">Livrări completate</span>
                            <span class="text-white text-2xl font-montserrat font-bold">{{ playerStats.deliveriesCompleted }}</span>
                        </div>
                    </div>
                </div>

                <!-- Earnings Card -->
                <div class="w-full p-4 bg-zinc-950 rounded-xl">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                            <i class="fa-solid fa-sack-dollar text-yellow-500 text-lg"></i>
                        </div>
                        <div class="flex flex-col flex-1">
                            <span class="text-white/60 text-[10px] font-montserrat font-light">Total câștigat</span>
                            <span class="text-green-400 text-xl font-montserrat font-bold">{{ formatMoney(playerStats.totalEarned) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Info Box -->
                <div class="w-full p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div class="flex items-start gap-2">
                        <i class="fa-solid fa-circle-info text-blue-400 text-sm mt-0.5"></i>
                        <p class="text-blue-300/80 text-[10px] font-montserrat font-light leading-relaxed">
                            Continuă să efectuezi livrări pentru a crește în nivel și a debloca joburi mai profitabile!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
/* Custom scrollbar for the content area */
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
</style>
