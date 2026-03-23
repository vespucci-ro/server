<template>
	<div v-if="isVisible"
		class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 font-montserrat">
		<!-- Main Container -->
		<div
			class="w-full max-w-6xl h-[80vh] bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative">

			<!-- Close Button (Absolute) -->
			<button @click="closeMenu"
				class="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-zinc-900 text-zinc-400 hover:bg-[#ff3251] hover:text-white transition-all duration-300">
				<i class="fas fa-times text-lg"></i>
			</button>

			<!-- LEFT PANEL: List & Filters -->
			<div class="w-full md:w-1/3 h-full flex flex-col border-r border-zinc-800 bg-zinc-900/50">
				<!-- Header -->
				<div class="p-6 border-b border-zinc-800 flex flex-col gap-4">
					<div class="flex items-center gap-3">
						<div
							class="w-10 h-10 rounded-lg bg-[#ff3251]/10 flex items-center justify-center text-[#ff3251]">
							<i class="fas fa-warehouse text-xl"></i>
						</div>
						<div>
							<h1 class="text-2xl font-black text-white italic tracking-tighter uppercase">GARAGE</h1>
							<p class="text-xs text-zinc-500 font-medium tracking-wide">VEHICLE MANAGEMENT</p>
						</div>
					</div>

					<!-- Search -->
					<div class="relative group">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<i
								class="fas fa-search text-zinc-600 group-focus-within:text-[#ff3251] transition-colors"></i>
						</div>
						<input v-model="searchQuery" type="text"
							class="block w-full pl-10 pr-3 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-[#ff3251] focus:ring-1 focus:ring-[#ff3251] transition-all text-sm font-medium"
							placeholder="Search plate or model...">
					</div>

					<!-- Tabs -->
					<div class="flex p-1 bg-zinc-950 rounded-xl border border-zinc-800">
						<button @click="activeCategory = 'parked'"
							class="flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300"
							:class="activeCategory === 'parked' ? 'bg-[#ff3251] text-white shadow-lg shadow-[#ff3251]/20' : 'text-zinc-500 hover:text-white'">
							Parked
						</button>
						<button @click="activeCategory = 'notParked'"
							class="flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300"
							:class="activeCategory === 'notParked' ? 'bg-[#ff3251] text-white shadow-lg shadow-[#ff3251]/20' : 'text-zinc-500 hover:text-white'">
							Out
						</button>
					</div>
				</div>

				<!-- Vehicle List -->
				<div class="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
					<div v-for="vehicle in filteredVehicles" :key="vehicle.id" @click="selectVehicle(vehicle)"
						class="group relative flex items-center gap-4 p-3 rounded-xl border transition-all duration-300 cursor-pointer overflow-hidden"
						:class="selectedVehicle?.id === vehicle.id ? 'bg-[#ff3251]/10 border-[#ff3251] shadow-[inset_0_0_20px_rgba(255,50,81,0.1)]' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'">
						<!-- Selection Marker -->
						<div v-if="selectedVehicle?.id === vehicle.id"
							class="absolute left-0 top-0 bottom-0 w-1 bg-[#ff3251]"></div>

						<!-- Icon / Image Thumb -->
						<div
							class="w-14 h-14 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden">
							<!-- Simple icon for list view to keep it clean, actual image in details -->
							<i class="fas fa-car text-xl text-zinc-600 group-hover:text-zinc-400 transition-colors"></i>
						</div>

						<!-- Info -->
						<div class="flex-1 min-w-0">
							<h3 class="text-sm font-bold text-white truncate uppercase">{{ vehicle.name }}</h3>
							<p class="text-xs text-zinc-500 font-mono">{{ vehicle.plate || 'NO PLATE' }}</p>
						</div>

						<!-- Status Indicator -->
						<div class="flex flex-col items-end gap-1">
							<span class="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]"
								:class="vehicle.spawned ? 'text-yellow-500 bg-yellow-500' : 'text-emerald-500 bg-emerald-500'"></span>
						</div>
					</div>

					<div v-if="filteredVehicles.length === 0" class="text-center py-12">
						<i class="fas fa-search text-3xl text-zinc-800 mb-3"></i>
						<p class="text-zinc-600 text-sm font-medium">No vehicles found.</p>
					</div>
				</div>
			</div>

			<!-- RIGHT PANEL: Details -->
			<div class="w-full md:w-2/3 h-full bg-zinc-950 relative flex flex-col">
				<!-- Background Pattern -->
				<div
					class="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#ff3251] via-zinc-900 to-transparent">
				</div>

				<div v-if="selectedVehicle" class="flex-1 flex flex-col relative z-10 p-8 h-full">

					<!-- Top Info -->
					<div class="flex justify-between items-start mb-8">
						<div>
							<h2 class="text-4xl font-black text-white italic tracking-tighter uppercase mb-1">{{
								selectedVehicle.name }}</h2>
							<div class="flex items-center gap-3">
								<span
									class="px-3 py-1 rounded bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400 font-bold tracking-widest">{{
										selectedVehicle.plate || 'UNKNOWN' }}</span>
								<span class="px-3 py-1 rounded text-xs font-bold uppercase tracking-wider border"
									:class="selectedVehicle.spawned ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'">
									{{ selectedVehicle.spawned ? 'OUT OF GARAGE' : 'STORED IN GARAGE' }}
								</span>
							</div>
						</div>
					</div>

					<!-- Vehicle Preview (Centered Image) -->
					<div class="flex-1 flex items-center justify-center relative my-4 group">
						<!-- Glow effect -->
						<div
							class="absolute inset-0 bg-gradient-to-t from-[#ff3251]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-3xl">
						</div>

						<img :src="getVehicleImage(selectedVehicle.model)" @error="(e) => handleImageError(e)"
							class="max-w-full max-h-[400px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform group-hover:scale-105 transition-transform duration-500 ease-out z-10" />
						<!-- Fallback Icon container (populated by JS if image fails) -->
						<div id="fallback-icon-container" class="hidden absolute inset-0 items-center justify-center">
							<i class="fas fa-car text-9xl text-zinc-800"></i>
						</div>
					</div>

					<!-- Actions Footer -->
					<div class="mt-auto grid grid-cols-2 gap-4">
						<button @click="selectedVehicle = null"
							class="py-4 rounded-xl border border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider hover:bg-zinc-900 hover:text-white transition-all">
							Cancel Selection
						</button>
						<button @click="spawnVehicle"
							class="py-4 rounded-xl font-bold uppercase tracking-wider text-white shadow-lg transition-all transform hover:-translate-y-1 hover:shadow-xl flex items-center justify-center gap-3"
							:class="selectedVehicle.spawned ? 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700' : 'bg-[#ff3251] hover:bg-[#ff1f41] shadow-[#ff3251]/20'">
							<i :class="selectedVehicle.spawned ? 'fas fa-download' : 'fas fa-key'"></i>
							{{ selectedVehicle.spawned ? 'Store Vehicle' : 'Drive Vehicle' }}
						</button>
					</div>

				</div>

				<!-- Empty State -->
				<div v-else class="flex-1 flex flex-col items-center justify-center text-zinc-700 relative z-10">
					<i class="fas fa-car-side text-8xl mb-6 opacity-20"></i>
					<h3 class="text-2xl font-black uppercase tracking-tight text-white mb-2">No Vehicle Selected</h3>
					<p class="text-zinc-500 max-w-xs text-center">Select a vehicle from the list on the left to view
						details and options.</p>
				</div>
			</div>

		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);
const activeCategory = ref('parked'); // 'parked' or 'notParked'
const searchQuery = ref('');
const vehicles = ref([]);
const selectedVehicle = ref(null);

const mp = window.mp; // standard server binding

// Filter Logic
const filteredVehicles = computed(() => {
	const q = searchQuery.value.trim().toLowerCase();
	return vehicles.value.filter((v) => {
		// v.spawned is a boolean.
		const matchesCategory = activeCategory.value === 'parked' ? !v.spawned : v.spawned;
		const matchesSearch = q === '' || (v.name && v.name.toLowerCase().includes(q)) || (v.model && v.model.toLowerCase().includes(q)) || (v.plate && v.plate.toLowerCase().includes(q));
		return matchesCategory && matchesSearch;
	});
});

const selectVehicle = (vehicle) => {
	selectedVehicle.value = vehicle;
};

// Image Path
const getVehicleImage = (model) => {
	return `assets/vimages/${model}.webp`;
};

// Image Error Handling
// If image fails, hide it and show the fallback icon container
const handleImageError = (e) => {
	e.target.style.display = 'none';
	const container = e.target.parentElement.querySelector('#fallback-icon-container');
	if (container) {
		container.classList.remove('hidden');
		container.classList.add('flex');
	} else {
		// Fallback if structure changes
		const icon = document.createElement('i');
		icon.className = 'fas fa-car text-9xl text-zinc-800';
		e.target.parentElement.appendChild(icon);
	}
};

const spawnVehicle = () => {
	if (selectedVehicle.value && mp) {
		if (selectedVehicle.value.spawned) {
			mp.trigger('Garage:StoreVehicle', selectedVehicle.value.id);
		} else {
			mp.trigger('Garage:SpawnVehicle', selectedVehicle.value.id);
		}
		// Logic: If we are SPANNing (going out), close menu. If storing, keep open (maybe to take another?)
		// Original logic: Close on spawn.
		if (!selectedVehicle.value.spawned) {
			closeMenu();
		}
	}
};

const closeMenu = () => {
	isVisible.value = false;
	if (mp) mp.trigger('Garage:Close');
};

// Events
const triggerOpen = (data) => {
	isVisible.value = true;
	try {
		const parsed = typeof data === 'string' ? JSON.parse(data) : data;
		vehicles.value = parsed;
		selectedVehicle.value = null; // Reset selection
	} catch (e) {
		console.error('Garage Parse Error', e);
	}
};

const triggerUpdateState = (vehId, spawned) => {
	const v = vehicles.value.find((x) => x.id === vehId);
	if (v) {
		v.spawned = spawned;
		if (selectedVehicle.value && selectedVehicle.value.id === vehId) {
			selectedVehicle.value.spawned = spawned;
		}
	}
};

onMounted(() => {
	// Standard MP Events
	if (mp && mp.events) {
		mp.events.add('Garage:Open', triggerOpen);
		// Sometimes passed as direct call not event, handled by window binding usually, but event good practice
		mp.events.add('updateVehicleState', triggerUpdateState);
		mp.events.add('Garage:Close', closeMenu);
	}

	// Keyboard
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && isVisible.value) closeMenu();
	});
});

onUnmounted(() => {
	// Cleanup if needed
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
	width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
	background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
	background-color: #3f3f46;
	/* zinc-700 */
	border-radius: 20px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background-color: #52525b;
	/* zinc-600 */
}
</style>
