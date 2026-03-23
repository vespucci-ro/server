<template>
	<div class="w-full h-full flex flex-col bg-[#0b0d12] font-montserrat text-white overflow-hidden relative selection:bg-[#ff3251] selection:text-white">

		<div class="px-5 pt-10 pb-4 bg-[#0b0d12]/95 backdrop-blur-md z-20 border-b border-white/5 flex items-center justify-between shrink-0">
			<button @click="closeApp" class="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all">
				<i class="fa-solid fa-arrow-left text-sm"></i>
			</button>
			<div class="text-center">
				<h1 class="text-base font-bold tracking-tight">Station Manager</h1>
				<p class="text-[10px] text-[#ff3251] font-medium uppercase tracking-wider">Business Portal</p>
			</div>
			<button @click="refreshData" class="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all group">
				<i class="fa-solid fa-rotate-right text-xs group-active:rotate-180 transition-transform duration-500"></i>
			</button>
		</div>

		<div class="px-5 py-3 space-y-3 bg-[#0b0d12] z-10 shrink-0" v-if="stations.length > 0">
			<div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
				<button
					v-for="station in stations"
					:key="station.id"
					@click="selectStation(station.id)"
					:class="[
						'px-4 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all duration-300',
						selectedStationId === station.id
							? 'bg-[#ff3251] border-[#ff3251] text-white shadow-[0_4px_12px_rgba(255,50,81,0.3)]'
							: 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
					]"
				>
					<i class="fa-solid fa-gas-pump mr-1.5 opacity-70"></i> {{ station.name }}
				</button>
			</div>

			<div class="flex p-1 bg-white/5 rounded-xl border border-white/5">
				<button
					@click="currentView = 'ops'"
					:class="['flex-1 py-1.5 text-xs rounded-lg font-medium transition-all', currentView === 'ops' ? 'bg-[#ff3251] text-white shadow-sm' : 'text-white/50 hover:text-white/80']"
				>
					Operations
				</button>
				<button
					@click="currentView = 'data'"
					:class="['flex-1 py-1.5 text-xs rounded-lg font-medium transition-all', currentView === 'data' ? 'bg-[#ff3251] text-white shadow-sm' : 'text-white/50 hover:text-white/80']"
				>
					Insights
				</button>
			</div>
		</div>

		<div v-if="selectedStation" class="flex-1 overflow-y-auto px-5 py-2 pb-6 space-y-4 relative">

			<Transition name="slide-fade" mode="out-in">
				<div v-if="currentView === 'ops'" class="space-y-4" key="ops">

					<div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1d24] to-[#12141a] border border-white/10 p-5 shadow-lg">
						<div class="absolute top-0 right-0 p-4 opacity-10">
							<i class="fa-solid fa-gas-pump text-6xl text-white transform rotate-12"></i>
						</div>

						<div class="flex justify-between items-start relative z-10">
							<div>
								<p class="text-[10px] text-white/40 uppercase tracking-widest font-semibold mb-1">Fuel Reserves</p>
								<div class="flex items-baseline gap-1">
									<span class="text-2xl font-bold text-white tracking-tight">{{ currentStorage.toLocaleString() }}</span>
									<span class="text-xs text-white/50">Liters</span>
								</div>
							</div>
							<div class="text-right">
								<p class="text-[10px] text-white/40 uppercase tracking-widest font-semibold mb-1">Current Price</p>
								<div class="px-2.5 py-1 rounded-md bg-[#ff3251]/10 border border-[#ff3251]/20">
									<span class="text-[#ff3251] font-bold">${{ Number(selectedStation.pricePerLiter || 0).toFixed(2) }}</span>
								</div>
							</div>
						</div>

						<div class="mt-5 relative h-3 bg-black/40 rounded-full overflow-hidden border border-white/5">
							<div
								class="absolute left-0 top-0 h-full bg-gradient-to-r from-[#ff3251] to-[#ff6b81] transition-all duration-700 ease-out"
								:style="`width: ${currentPercent}%`"
							></div>
						</div>
						<div class="flex justify-between mt-1.5">
							<span class="text-[9px] text-white/30">Empty</span>
							<span class="text-[9px] text-white/30">{{ maxStorage.toLocaleString() }}L Max</span>
						</div>
					</div>

					<div class="grid grid-cols-2 gap-3">
						<div class="rounded-2xl bg-white/5 border border-white/5 p-3 flex flex-col justify-between group hover:border-white/10 transition-colors">
							<div class="mb-2">
								<div class="w-8 h-8 rounded-full bg-[#ff3251]/10 flex items-center justify-center text-[#ff3251] mb-2">
									<i class="fa-solid fa-tag text-xs"></i>
								</div>
								<p class="text-[10px] text-white/50 uppercase font-semibold">Set Price</p>
							</div>
							<div class="relative">
								<span class="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-white/30">$</span>
								<input
									v-model="priceInput"
									type="number"
									step="0.01"
									class="w-full bg-black/20 border border-white/10 rounded-lg pl-5 pr-2 py-1.5 text-sm font-semibold text-white focus:border-[#ff3251] focus:ring-1 focus:ring-[#ff3251] outline-none transition-all"
								/>
							</div>
							<button @click="updatePrice" class="mt-2 w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold uppercase tracking-wide transition-colors">
								Update
							</button>
						</div>

						<div class="rounded-2xl bg-white/5 border border-white/5 p-3 flex flex-col justify-between group hover:border-white/10 transition-colors">
							<div class="mb-2">
								<div class="w-8 h-8 rounded-full bg-[#ff3251]/10 flex items-center justify-center text-[#ff3251] mb-2">
									<i class="fa-solid fa-vault text-xs"></i>
								</div>
								<p class="text-[10px] text-white/50 uppercase font-semibold">Treasury</p>
								<p class="text-xs font-bold text-white">${{ Number(selectedStation.treasuryBalance || 0).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0}) }}</p>
							</div>
							<div class="relative">
								<span class="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-white/30">$</span>
								<input
									v-model="withdrawAmount"
									type="number"
									placeholder="0"
									class="w-full bg-black/20 border border-white/10 rounded-lg pl-5 pr-2 py-1.5 text-sm font-semibold text-white focus:border-[#ff3251] focus:ring-1 focus:ring-[#ff3251] outline-none transition-all"
								/>
							</div>
							<button @click="withdrawTreasury" class="mt-2 w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold uppercase tracking-wide transition-colors">
								Withdraw
							</button>
						</div>
					</div>

					<div class="rounded-2xl bg-[#1a1d24] border border-white/10 p-4">
						<div class="flex items-center justify-between mb-4">
							<div class="flex items-center gap-2">
								<div class="w-1 h-4 rounded-full bg-[#ff3251]"></div>
								<h3 class="text-xs font-bold text-white uppercase tracking-wide">Restock Fuel</h3>
							</div>
							<div class="text-right">
								<p class="text-[10px] text-white/40 uppercase">Cost Estimate</p>
								<p class="text-[#ff3251] font-bold text-sm">${{ purchaseCost.toLocaleString() }}</p>
							</div>
						</div>

						<div class="relative py-2">
							<div
								ref="sliderRef"
								class="h-10 rounded-xl bg-black/40 border border-white/5 relative cursor-pointer select-none overflow-hidden"
								@mousedown="onSliderMouseDown"
							>
								<div class="absolute left-0 top-0 h-full bg-white/5 border-r border-white/10" :style="`width:${currentPercent}%`"></div>
								<div class="absolute left-0 top-0 h-full bg-[#ff3251]/20" :style="`width:${targetPercent}%`"></div>

								<div class="absolute inset-0 flex items-center justify-center pointer-events-none">
									<span class="text-[10px] text-white/40 font-medium tracking-widest uppercase group-hover:text-white/60">
										{{ litersToBuy.toFixed(0) }}L Order
									</span>
								</div>

								<div
									class="absolute top-0 h-full w-1 bg-[#ff3251] shadow-[0_0_15px_#ff3251] transition-transform duration-75"
									:style="`left:${targetPercent}%`"
								></div>
							</div>
							<div class="flex justify-between mt-1 text-[9px] text-white/30 px-1">
								<span>Slide to set amount</span>
								<span>Target: {{ targetStorage.toFixed(0) }}L</span>
							</div>
						</div>

						<button
							@click="buyStorage"
							:disabled="litersToBuy <= 0"
							class="w-full mt-3 py-3 rounded-xl bg-[#ff3251] hover:bg-[#ff3251]/90 text-white text-xs font-bold uppercase tracking-widest shadow-[0_4px_20px_rgba(255,50,81,0.25)] hover:shadow-[0_4px_25px_rgba(255,50,81,0.4)] transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
						>
							Confirm Purchase
						</button>
					</div>

				</div>
			</Transition>

			<Transition name="slide-fade" mode="out-in">
				<div v-if="currentView === 'data'" class="space-y-4" key="data">

					<div class="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
						<div>
							<div class="flex items-end justify-between mb-2">
								<p class="text-[10px] text-white/50 font-bold uppercase tracking-wider">Revenue (7d)</p>
								<p class="text-sm font-bold text-white">${{ revenue7d.toLocaleString() }}</p>
							</div>
							<div class="h-16 w-full relative">
								<svg viewBox="0 0 200 64" class="w-full h-full overflow-visible">
									<defs>
										<linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
											<stop offset="0%" style="stop-color:#ff3251;stop-opacity:0.5" />
											<stop offset="100%" style="stop-color:#ff3251;stop-opacity:0" />
										</linearGradient>
									</defs>
									<path :d="`M0,64 ` + revenueGraphPoints + ` V64 H0Z`" fill="url(#grad1)" stroke="none" />
									<polyline :points="revenueGraphPoints" fill="none" stroke="#ff3251" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
							</div>
						</div>

						<div class="h-px bg-white/5 w-full"></div>

						<div>
							<div class="flex items-end justify-between mb-2">
								<p class="text-[10px] text-white/50 font-bold uppercase tracking-wider">Volume (7d)</p>
								<p class="text-sm font-bold text-white">{{ liters7d.toLocaleString() }} L</p>
							</div>
							<div class="h-16 w-full relative">
								<svg viewBox="0 0 200 64" class="w-full h-full overflow-visible">
									<polyline :points="litersGraphPoints" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
							</div>
						</div>
					</div>

					<div>
						<h3 class="text-xs text-white/40 font-bold uppercase tracking-widest mb-3 px-1">Recent Transactions</h3>

						<div v-if="saleHistory.length === 0" class="rounded-xl border border-dashed border-white/10 p-6 flex flex-col items-center justify-center text-white/30">
							<i class="fa-regular fa-clipboard text-2xl mb-2"></i>
							<p class="text-xs">No records found</p>
						</div>

						<div v-else class="space-y-2">
							<div
								v-for="item in saleHistory"
								:key="item.id"
								class="group rounded-xl bg-white/5 border border-white/5 hover:border-white/10 px-4 py-3 flex items-center justify-between transition-colors"
							>
								<div class="flex items-center gap-3">
									<div class="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-hover:text-[#ff3251] transition-colors">
										<i class="fa-solid fa-receipt text-xs"></i>
									</div>
									<div>
										<p class="text-xs font-bold text-white">${{ Number(item.totalPrice || 0).toFixed(2) }}</p>
										<p class="text-[10px] text-white/40">{{ formatHistoryDate(item.createdAt) }}</p>
									</div>
								</div>
								<div class="text-right">
									<p class="text-xs font-medium text-[#ff3251]">{{ Number(item.liters || 0).toFixed(1) }} L</p>
									<p class="text-[10px] text-white/30">@ ${{ Number(item.unitPrice || 0).toFixed(2) }}</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</Transition>

		</div>

		<div v-else class="flex-1 flex flex-col items-center justify-center text-white/50 px-8 text-center space-y-4">
			<div class="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
				<i class="fa-solid fa-gas-pump text-3xl text-white/20"></i>
			</div>
			<div>
				<h3 class="text-white font-bold mb-1">No Stations Found</h3>
				<p class="text-xs text-white/40 leading-relaxed">You don't own any gas stations yet. Purchase a property to manage it here.</p>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { phoneData } from '../composables/index.js';

const stations = ref([]);
const constants = ref({ minPrice: 20, maxPrice: 32, storageCapacity: 10000, wholesalePrice: 18 });
const selectedStationId = ref(null);
const saleHistory = ref([]);
const currentView = ref('ops'); // 'ops' or 'data'

const priceInput = ref('25.00');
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

const litersToBuy = computed(() => Math.max(0, Number(targetStorage.value || 0) - currentStorage.value));
const purchaseCost = computed(() => litersToBuy.value * Number(constants.value.wholesalePrice || 18));

const historyByDay = computed(() => {
	const map = new Map();
	const now = new Date();

	for (let i = 6; i >= 0; i--) {
		const day = new Date(now);
		day.setDate(now.getDate() - i);
		const key = day.toISOString().slice(0, 10);
		map.set(key, { revenue: 0, liters: 0 });
	}

	for (const item of saleHistory.value) {
		if (!item?.createdAt) continue;
		const key = String(item.createdAt).slice(0, 10);
		if (!map.has(key)) continue;
		const day = map.get(key);
		day.revenue += Number(item.totalPrice || 0);
		day.liters += Number(item.liters || 0);
	}

	return Array.from(map.values());
});

const revenue7d = computed(() => historyByDay.value.reduce((sum, item) => sum + Number(item.revenue || 0), 0));
const liters7d = computed(() => historyByDay.value.reduce((sum, item) => sum + Number(item.liters || 0), 0));

function buildGraphPoints(values) {
	const width = 200;
	const height = 64;
	const pad = 4;
	const max = Math.max(1, ...values);
	const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;

	return values
		.map((value, index) => {
			const x = pad + index * step;
			const y = height - pad - (Number(value || 0) / max) * (height - pad * 2);
			return `${x.toFixed(2)},${y.toFixed(2)}`;
		})
		.join(' ');
}

const revenueGraphPoints = computed(() => buildGraphPoints(historyByDay.value.map((item) => Number(item.revenue || 0))));
const litersGraphPoints = computed(() => buildGraphPoints(historyByDay.value.map((item) => Number(item.liters || 0))));

watch(selectedStation, (station) => {
	if (!station) return;
	priceInput.value = Number(station.pricePerLiter || 25).toFixed(2);
	withdrawAmount.value = '';
	targetStorage.value = Number(station.storageLiters || 0);
	requestSaleHistory(station.id);
});

const closeApp = () => {
	phoneData.value.currentApp = null;
};

const selectStation = (id) => {
	selectedStationId.value = id;
};

const syncPayload = (payload) => {
	try {
		const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
		stations.value = parsed?.stations || [];
		constants.value = { ...constants.value, ...(parsed?.constants || {}) };

		if (!selectedStationId.value && stations.value.length > 0) {
			selectedStationId.value = stations.value[0].id;
		}

		if (selectedStationId.value) {
			const exists = stations.value.some((station) => station.id === selectedStationId.value);
			if (!exists) selectedStationId.value = stations.value[0]?.id || null;
		}
	} catch (e) {
		console.error('[Phone GasStationOwner] Invalid payload', e);
	}
};

const syncHistoryPayload = (payload) => {
	try {
		const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
		if (!selectedStationId.value || Number(parsed?.stationId) !== Number(selectedStationId.value)) return;
		saleHistory.value = Array.isArray(parsed?.history) ? parsed.history : [];
	} catch (e) {
		console.error('[Phone GasStationOwner] Invalid history payload', e);
	}
};

const refreshData = () => {
	if (typeof mp === 'undefined') return;
	mp.trigger('gasstation:ui_ownerRequestData');
	if (selectedStationId.value) requestSaleHistory(selectedStationId.value);
};

const requestSaleHistory = (stationId) => {
	if (typeof mp === 'undefined' || !stationId) return;
	mp.trigger('gasstation:ui_ownerRequestSaleHistory', Number(stationId));
};

const updatePrice = () => {
	if (typeof mp === 'undefined' || !selectedStation.value) return;
	mp.trigger('gasstation:ui_ownerSetPrice', selectedStation.value.id, Number(priceInput.value || 0));
};

const withdrawTreasury = () => {
	if (typeof mp === 'undefined' || !selectedStation.value) return;
	const amount = Number(withdrawAmount.value || 0);
	if (amount <= 0) return;
	mp.trigger('gasstation:ui_ownerWithdrawTreasury', selectedStation.value.id, amount);
};

const buyStorage = () => {
	if (typeof mp === 'undefined' || !selectedStation.value || litersToBuy.value <= 0) return;
	mp.trigger('gasstation:ui_ownerBuyStorage', selectedStation.value.id, litersToBuy.value);
};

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

const formatHistoryDate = (isoDate) => {
	if (!isoDate) return '-';
	const date = new Date(isoDate);
	if (Number.isNaN(date.getTime())) return '-';
	return date.toLocaleString('en-GB', {
		day: '2-digit',
		month: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	});
};

onMounted(() => {
	if (typeof mp === 'undefined') return;

	window.addEventListener('mousemove', onMouseMove);
	window.addEventListener('mouseup', stopDragging);

	mp.events.add('gasstation:ownerSync', syncPayload);
	mp.events.add('gasstation:ownerOpen', syncPayload);
	mp.events.add('gasstation:ownerHistory', syncHistoryPayload);

	refreshData();
});

onBeforeUnmount(() => {
	window.removeEventListener('mousemove', onMouseMove);
	window.removeEventListener('mouseup', stopDragging);
});
</script>

<style scoped>
/* Utility to hide scrollbar but keep functionality */
.no-scrollbar::-webkit-scrollbar {
	display: none;
}
.no-scrollbar {
	-ms-overflow-style: none;
	scrollbar-width: none;
}

/* Transitions for tabs */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from {
  transform: translateY(10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
</style>
