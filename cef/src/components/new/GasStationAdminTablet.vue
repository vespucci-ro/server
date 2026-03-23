<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
	initialData: {
		type: [String, Object],
		default: null
	},
	openNonce: {
		type: Number,
		default: 0
	}
});

const emit = defineEmits(['request-close']);

const stations = ref([]);
const constants = ref({
	minPrice: 20,
	maxPrice: 32,
	storageCapacity: 10000,
	wholesalePrice: 18,
	stationBuyPrice: 1000000,
	salePriceMin: 100000,
	salePriceMax: 50000000,
	salesTaxRate: 0.1
});
const selectedStationId = ref(null);

const newStationName = ref('');
const newStationSalePrice = ref('1000000');
const ownerDbId = ref('');
const treasuryAmount = ref('0');

const selectedStation = computed(() => {
	if (!selectedStationId.value) return null;
	return stations.value.find((station) => station.id === selectedStationId.value) || null;
});

const selectStation = (id) => {
	selectedStationId.value = id;
	if (selectedStation.value) {
		treasuryAmount.value = String(Number(selectedStation.value.treasuryBalance || 0).toFixed(2));
	}
};

const openWithPayload = (payload) => {
	try {
		const parsed = JSON.parse(payload);
		stations.value = parsed.stations || [];
		constants.value = { ...constants.value, ...(parsed.constants || {}) };
		if (stations.value.length > 0) {
			selectStation(selectedStationId.value || stations.value[0].id);
		}
	} catch (e) {
		console.error('[GasStationAdminTablet] Invalid payload', e);
	}
};

const syncPayload = (payload) => {
	try {
		const parsed = JSON.parse(payload);
		stations.value = parsed.stations || [];
		constants.value = { ...constants.value, ...(parsed.constants || {}) };
		if (selectedStationId.value) {
			const stillExists = stations.value.some((station) => station.id === selectedStationId.value);
			if (!stillExists) {
				selectedStationId.value = stations.value[0]?.id || null;
			}
		}
	} catch (e) {
		console.error('[GasStationAdminTablet] Invalid sync', e);
	}
};

const close = () => {
	if (window.mp) window.mp.trigger('gasstation:ui_adminClose');
	emit('request-close');
};

const handleKeydown = (event) => {
	if (event.key === 'Escape') {
		close();
	}
};

watch(
	() => props.initialData,
	(payload) => {
		if (payload == null) return;
		syncPayload(payload);
	},
	{ immediate: true }
);

watch(
	() => props.openNonce,
	() => {
		if (props.initialData != null) {
			openWithPayload(props.initialData);
		}
	}
);

const createStationAtCurrentPos = () => {
	if (!window.mp) return;
	const salePrice = Number(newStationSalePrice.value) || Number(constants.value.stationBuyPrice || 1000000);
	window.mp.trigger('gasstation:ui_adminCreateStation', newStationName.value, salePrice);
	newStationName.value = '';
	newStationSalePrice.value = String(Number(constants.value.stationBuyPrice || 1000000));
};

const assignOwner = () => {
	if (!window.mp || !selectedStation.value) return;
	const id = parseInt(ownerDbId.value, 10);
	if (!id) return;
	window.mp.trigger('gasstation:ui_adminAssignOwner', selectedStation.value.id, id);
};

const removeOwner = () => {
	if (!window.mp || !selectedStation.value) return;
	window.mp.trigger('gasstation:ui_adminRemoveOwner', selectedStation.value.id);
};

const setTreasury = () => {
	if (!window.mp || !selectedStation.value) return;
	const amount = Number(treasuryAmount.value) || 0;
	window.mp.trigger('gasstation:ui_adminSetTreasury', selectedStation.value.id, amount);
};

const deleteStation = () => {
	if (!window.mp || !selectedStation.value) return;
	window.mp.trigger('gasstation:ui_adminDeleteStation', selectedStation.value.id);
};

const teleportToStation = () => {
	if (!window.mp || !selectedStation.value) return;
	window.mp.trigger('gasstation:ui_adminTeleportToStation', selectedStation.value.id);
};

onMounted(() => {
	document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
	document.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
	<div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/70 flex items-center justify-center select-none" @click.self="close">
		<div class="relative w-[70vw] max-h-[86vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
			<div class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
				<div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
				<div class="z-[2] flex flex-row items-center gap-3">
					<i class="fas fa-gas-pump text-white text-2xl"></i>
					<div class="flex flex-col">
						<span class="text-white font-montserrat font-bold text-xl">Gas Station Admin</span>
						<span class="text-white/80 font-montserrat font-light text-sm">{{ stations.length }} stations configured</span>
					</div>
				</div>
				<button @click="close" class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
					<i class="fas fa-times"></i>
				</button>
			</div>

			<div class="w-full px-6 py-4 bg-zinc-800/50 border-b border-zinc-700/50">
				<div class="grid grid-cols-1 md:grid-cols-[1fr_220px_auto] gap-2 items-center">
					<input v-model="newStationName" type="text" placeholder="Station name"
						class="flex-1 bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm placeholder:text-white/30 focus:ring-2 focus:ring-[#ff3251]/50 transition-all" />
					<input
						v-model="newStationSalePrice"
						type="number"
						:min="Number(constants.salePriceMin || 100000)"
						:max="Number(constants.salePriceMax || 50000000)"
						step="1000"
						placeholder="Sale price"
						class="bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm placeholder:text-white/30 focus:ring-2 focus:ring-[#ff3251]/50 transition-all"
					/>
					<button class="px-4 py-2 bg-[#ff3251] hover:bg-[#e02248] rounded-md text-white font-montserrat text-sm font-semibold transition-all" @click="createStationAtCurrentPos">Create at current pos</button>
				</div>
				<div class="mt-2 text-[11px] text-white/50">
					Sale price range: ${{ Number(constants.salePriceMin || 100000).toLocaleString('en-US') }} - ${{ Number(constants.salePriceMax || 50000000).toLocaleString('en-US') }}
				</div>
			</div>

			<div class="flex-1 overflow-y-auto px-6 py-4">
				<div class="grid grid-cols-1 gap-3 mb-4">
					<div v-for="station in stations" :key="station.id" @click="selectStation(station.id)"
						:class="[
							'rounded-lg p-4 transition-all duration-200 border cursor-pointer',
							selectedStationId === station.id
								? 'bg-[#ff3251]/10 border-[#ff3251]/40'
								: 'bg-zinc-800/50 border-zinc-700/50 hover:bg-zinc-800 hover:border-[#ff3251]/30'
						]">
						<div class="flex flex-row items-center justify-between gap-4">
							<div class="flex items-center gap-4 flex-1">
								<div class="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff3251] to-[#ff3251]/60 flex items-center justify-center">
									<span class="text-white font-montserrat font-bold text-lg">{{ station.id }}</span>
								</div>
								<div class="flex-1">
									<p class="text-white font-montserrat font-semibold text-base">{{ station.name }}</p>
									<p class="text-white/60 text-sm">Owner: {{ station.ownerRgscId ?? 'none' }} • ${{ Number(station.pricePerLiter || 0).toFixed(2) }}/L</p>
								</div>
							</div>
							<div class="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-md">
								<div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
								<span class="text-green-400 font-montserrat text-xs font-medium">ACTIVE</span>
							</div>
						</div>
					</div>
				</div>

				<div v-if="selectedStation" class="grid grid-cols-1 md:grid-cols-3 gap-3">
					<div class="bg-zinc-800/50 rounded-lg p-4">
						<p class="text-white/40 text-xs uppercase mb-1">Owner DB ID</p>
						<div class="flex gap-2">
							<input v-model="ownerDbId" type="number" placeholder="Player DB ID" class="w-full bg-zinc-800 text-white rounded-md px-3 py-2 outline-none text-sm" />
							<button class="px-3 py-2 bg-[#ff3251] rounded-md text-white text-xs font-semibold" @click="assignOwner">Set</button>
						</div>
					</div>

					<div class="bg-zinc-800/50 rounded-lg p-4">
						<p class="text-white/40 text-xs uppercase mb-1">Treasury Amount</p>
						<div class="flex gap-2">
							<input v-model="treasuryAmount" type="number" step="0.01" placeholder="Amount" class="w-full bg-zinc-800 text-white rounded-md px-3 py-2 outline-none text-sm" />
							<button class="px-3 py-2 bg-zinc-700 rounded-md text-white text-xs font-semibold hover:bg-zinc-600" @click="setTreasury">Apply</button>
						</div>
					</div>

					<div class="bg-zinc-800/50 rounded-lg p-4">
						<p class="text-white/40 text-xs uppercase mb-2">Actions</p>
						<div class="grid grid-cols-2 gap-2">
							<button class="px-3 py-2 bg-[#ff3251]/10 hover:bg-[#ff3251]/20 border border-[#ff3251]/30 rounded text-[#ff3251] text-xs font-semibold" @click="teleportToStation">Teleport</button>
							<button class="px-3 py-2 bg-[#ff3251] hover:bg-[#e02248] rounded text-white text-xs font-semibold" @click="deleteStation">Delete</button>
							<button class="col-span-2 px-3 py-2 bg-zinc-700 hover:bg-zinc-600 rounded text-white text-xs font-semibold" @click="removeOwner">Remove Owner</button>
						</div>
					</div>
				</div>
			</div>

			<div class="w-full px-6 py-4 bg-zinc-800/50 border-t border-zinc-700/50">
				<div class="flex flex-row items-center justify-between text-xs">
					<div class="text-white/50">Limits: ${{ constants.minPrice }} - ${{ constants.maxPrice }} / liter</div>
					<div class="text-white/50">Wholesale: <span class="text-[#ff3251] font-bold">${{ Number(constants.wholesalePrice || 0).toFixed(2) }}</span>/L • Tax: <span class="text-[#ff3251] font-bold">{{ Math.round(Number(constants.salesTaxRate || 0) * 100) }}%</span></div>
				</div>
			</div>
		</div>
	</div>
</template>
