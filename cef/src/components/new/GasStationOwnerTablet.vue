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
const constants = ref({ minPrice: 0.5, maxPrice: 10, storageCapacity: 10000, wholesalePrice: 0.8 });
const selectedStationId = ref(null);

const priceInput = ref('1.50');
const withdrawAmount = ref('0');
const targetStorage = ref(0);
const sliderRef = ref(null);
const dragging = ref(false);

const selectedStation = computed(() => {
	if (!selectedStationId.value) return null;
	return stations.value.find((station) => station.id === selectedStationId.value) || null;
});

const maxStorage = computed(() => {
	if (!selectedStation.value) return Number(constants.value.storageCapacity || 10000);
	return Number(selectedStation.value.storageCapacityLiters || constants.value.storageCapacity || 10000);
});

const currentStorage = computed(() => {
	if (!selectedStation.value) return 0;
	return Number(selectedStation.value.storageLiters || 0);
});

const currentPercent = computed(() => {
	if (maxStorage.value <= 0) return 0;
	return Math.min(100, Math.max(0, (currentStorage.value / maxStorage.value) * 100));
});

const targetPercent = computed(() => {
	if (maxStorage.value <= 0) return 0;
	return Math.min(100, Math.max(0, (Number(targetStorage.value || 0) / maxStorage.value) * 100));
});

const litersToBuy = computed(() => {
	return Math.max(0, Number(targetStorage.value || 0) - currentStorage.value);
});

const purchaseCost = computed(() => litersToBuy.value * Number(constants.value.wholesalePrice || 0.8));

watch(selectedStation, (station) => {
	if (!station) return;
	priceInput.value = Number(station.pricePerLiter || 1.5).toFixed(2);
	withdrawAmount.value = '0';
	targetStorage.value = Number(station.storageLiters || 0);
});

const setTargetFromClientX = (clientX) => {
	if (!sliderRef.value || !selectedStation.value) return;
	const rect = sliderRef.value.getBoundingClientRect();
	const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
	targetStorage.value = Math.round(ratio * maxStorage.value);
	if (targetStorage.value < currentStorage.value) {
		targetStorage.value = currentStorage.value;
	}
};

const onSliderMouseDown = (event) => {
	if (!selectedStation.value) return;
	dragging.value = true;
	setTargetFromClientX(event.clientX);
};

const onMouseMove = (event) => {
	if (!dragging.value) return;
	setTargetFromClientX(event.clientX);
};

const stopDragging = () => {
	dragging.value = false;
};

const handleKeydown = (event) => {
	if (event.key === 'Escape') {
		close();
	}
};

onMounted(() => {
	window.addEventListener('mousemove', onMouseMove);
	window.addEventListener('mouseup', stopDragging);
	document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
	window.removeEventListener('mousemove', onMouseMove);
	window.removeEventListener('mouseup', stopDragging);
	document.removeEventListener('keydown', handleKeydown);
});

const selectStation = (id) => {
	selectedStationId.value = id;
};

const openWithPayload = (payload) => {
	try {
		const parsed = JSON.parse(payload);
		stations.value = parsed.stations || [];
		constants.value = { ...constants.value, ...(parsed.constants || {}) };
		if (stations.value.length > 0) {
			selectedStationId.value = selectedStationId.value || stations.value[0].id;
		}
	} catch (e) {
		console.error('[GasStationOwnerTablet] Invalid payload', e);
	}
};

const syncPayload = (payload) => {
	try {
		const parsed = JSON.parse(payload);
		stations.value = parsed.stations || [];
		constants.value = { ...constants.value, ...(parsed.constants || {}) };

		if (selectedStationId.value) {
			const exists = stations.value.some((station) => station.id === selectedStationId.value);
			if (!exists) selectedStationId.value = stations.value[0]?.id || null;
		}
	} catch (e) {
		console.error('[GasStationOwnerTablet] Invalid sync', e);
	}
};

const close = () => {
	if (window.mp) window.mp.trigger('gasstation:ui_ownerClose');
	emit('request-close');
};

const updatePrice = () => {
	if (!window.mp || !selectedStation.value) return;
	window.mp.trigger('gasstation:ui_ownerSetPrice', selectedStation.value.id, Number(priceInput.value || 0));
};

const buyStorage = () => {
	if (!window.mp || !selectedStation.value || litersToBuy.value <= 0) return;
	window.mp.trigger('gasstation:ui_ownerBuyStorage', selectedStation.value.id, litersToBuy.value);
};

const withdrawTreasury = () => {
	if (!window.mp || !selectedStation.value) return;
	const amount = Number(withdrawAmount.value || 0);
	if (amount <= 0) return;
	window.mp.trigger('gasstation:ui_ownerWithdrawTreasury', selectedStation.value.id, amount);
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
</script>

<template>
	<div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/70 flex items-center justify-center select-none" @click.self="close">
		<div class="relative w-[70vw] max-h-[86vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
			<div class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
				<div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
				<div class="z-[2] flex flex-row items-center gap-3">
					<i class="fas fa-gas-pump text-white text-2xl"></i>
					<div class="flex flex-col">
						<span class="text-white font-montserrat font-bold text-xl">Gas Station Owner</span>
						<span class="text-white/80 font-montserrat font-light text-sm">{{ stations.length }} owned stations</span>
					</div>
				</div>
				<button @click="close" class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
					<i class="fas fa-times"></i>
				</button>
			</div>

			<div class="w-full px-6 py-4 bg-zinc-800/50 border-b border-zinc-700/50">
				<div class="grid grid-cols-1 gap-3">
					<div v-for="station in stations" :key="station.id" @click="selectStation(station.id)"
						:class="[
							'bg-zinc-800/50 rounded-lg p-4 transition-all duration-200 border cursor-pointer',
							selectedStationId === station.id ? 'border-[#ff3251]/40 bg-[#ff3251]/10' : 'border-zinc-700/50 hover:border-[#ff3251]/30 hover:bg-zinc-800'
						]">
						<div class="flex items-center justify-between">
							<div class="flex items-center gap-4">
								<div class="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff3251] to-[#ff3251]/60 flex items-center justify-center">
									<span class="text-white font-montserrat font-bold text-lg">{{ station.id }}</span>
								</div>
								<div>
									<p class="text-white font-montserrat font-semibold text-base">{{ station.name }}</p>
									<p class="text-white/60 text-sm">${{ Number(station.pricePerLiter || 0).toFixed(2) }}/L • Treasury: ${{ Number(station.treasuryBalance || 0).toFixed(2) }}</p>
								</div>
							</div>
							<div class="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-md">
								<div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
								<span class="text-green-400 font-montserrat text-xs font-medium">ONLINE</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="flex-1 overflow-y-auto px-6 py-4" v-if="selectedStation">
				<div class="grid grid-cols-2 gap-4 mb-4">
					<div class="bg-zinc-800/50 rounded-lg p-4">
						<p class="text-white/40 text-xs uppercase mb-1">Current Price/L</p>
						<p class="text-[#ff3251] font-montserrat font-bold text-lg">${{ Number(selectedStation.pricePerLiter || 0).toFixed(2) }}</p>
					</div>
					<div class="bg-zinc-800/50 rounded-lg p-4">
						<p class="text-white/40 text-xs uppercase mb-1">Storage</p>
						<p class="text-white font-montserrat font-bold text-lg">{{ currentStorage.toFixed(0) }} / {{ maxStorage.toFixed(0) }}L</p>
					</div>
				</div>

				<div class="bg-zinc-800/50 rounded-lg p-4 mb-4">
					<p class="text-white/40 text-xs uppercase mb-2">Set Price</p>
					<div class="flex gap-2">
						<input v-model="priceInput" type="number" step="0.01" :min="constants.minPrice" :max="constants.maxPrice"
							class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm focus:ring-2 focus:ring-[#ff3251]/50" />
						<button class="px-4 py-2 bg-[#ff3251] hover:bg-[#e02248] rounded-md text-white font-montserrat text-sm font-semibold" @click="updatePrice">Save</button>
					</div>
				</div>

				<div class="bg-zinc-800/50 rounded-lg p-4 mb-4">
					<p class="text-white/40 text-xs uppercase mb-2">Withdraw Treasury</p>
					<div class="flex gap-2">
						<input v-model="withdrawAmount" type="number" step="0.01" min="0"
							:max="Number(selectedStation.treasuryBalance || 0)"
							class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm focus:ring-2 focus:ring-[#ff3251]/50"
							placeholder="Amount" />
						<button class="px-4 py-2 bg-[#ff3251] hover:bg-[#e02248] rounded-md text-white font-montserrat text-sm font-semibold" @click="withdrawTreasury">Withdraw</button>
					</div>
					<div class="mt-2 text-xs text-white/50">Available: ${{ Number(selectedStation.treasuryBalance || 0).toFixed(2) }}</div>
				</div>

				<div class="bg-zinc-800/50 rounded-lg p-4">
					<p class="text-white/40 text-xs uppercase mb-2">How much gasoline you need?</p>
					<div class="mb-2 flex items-center justify-between text-xs text-white/70">
						<span>{{ currentStorage.toFixed(0) }} / {{ maxStorage.toFixed(0) }} liters</span>
						<span class="text-[#ff3251] font-semibold">{{ litersToBuy.toFixed(0) }}L to buy</span>
					</div>

					<div ref="sliderRef" class="relative h-8 select-none rounded-md border border-zinc-700 bg-zinc-900" @mousedown="onSliderMouseDown">
						<div class="absolute left-0 top-0 h-full rounded-md bg-zinc-700" :style="`width:${currentPercent}%`" />
						<div class="absolute left-0 top-0 h-full rounded-md bg-[#ff3251]/70" :style="`width:${targetPercent}%`" />
						<div class="absolute top-1/2 h-8 w-2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded bg-[#ff3251] shadow-[0_0_10px_rgba(255,50,81,0.9)]"
							:style="`left:${targetPercent}%`" />
					</div>

					<div class="mt-3 flex items-center justify-between">
						<div>
							<p class="text-white/40 text-xs uppercase">Total price for gasoline</p>
							<p class="text-[#ff3251] font-montserrat font-bold text-3xl">${{ purchaseCost.toFixed(2) }}</p>
						</div>
						<button v-if="litersToBuy > 0" class="px-6 py-2 bg-[#ff3251] hover:bg-[#e02248] rounded-md text-white font-montserrat text-sm font-semibold uppercase"
							@click="buyStorage">
							Purchase
						</button>
					</div>
				</div>
			</div>

			<div v-else class="flex-1 flex items-center justify-center text-white/50 font-montserrat text-sm">
				No owned stations available.
			</div>
		</div>
	</div>
</template>
