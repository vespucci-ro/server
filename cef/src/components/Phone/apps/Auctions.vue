<template>
	<div class="w-full h-full flex flex-col bg-black text-white font-montserrat">
		<div class="px-4 pt-10 pb-3 flex items-center justify-between border-b border-white/10">
			<div>
				<div class="text-xs text-white/50">Licitații auto</div>
				<h1 class="text-lg font-semibold">Licitații</h1>
			</div>
			<button
				v-if="isAdmin"
				class="text-xs bg-white/10 px-3 py-1 rounded-full"
				@click="toggleAdmin"
			>
				{{ showAdmin ? 'Închide admin' : 'Panou admin' }}
			</button>
		</div>

		<div v-if="showAdmin" class="flex-1 overflow-y-auto px-4 py-4 space-y-4">
			<div class="rounded-2xl bg-white/5 border border-white/10 p-4">
				<div class="text-sm font-semibold">Programează licitație</div>
				<div class="mt-3 space-y-2">
					<div class="relative">
						<button
							class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs text-left flex items-center justify-between"
							@click="toggleVehicleDropdown"
						>
							<span>
								{{ selectedVehicle ? `#${selectedVehicle.id} • ${selectedVehicle.name} • ${selectedVehicle.plate}` : 'Selectează vehicul' }}
							</span>
							<span class="text-white/40">▼</span>
						</button>
						<div
							v-if="vehicleDropdownOpen"
							class="absolute z-10 mt-2 w-full max-h-56 overflow-y-auto rounded-xl bg-black/90 border border-white/10 shadow-lg"
						>
							<button
								v-for="vehicle in filteredAdminVehicles"
								:key="vehicle.id"
								class="w-full text-left px-3 py-2 text-xs hover:bg-white/10"
								@click="selectVehicle(vehicle)"
							>
								#{{ vehicle.id }} • {{ vehicle.name }} • {{ vehicle.plate }}
								<span class="text-white/40"> • {{ vehicle.ownerName }}</span>
							</button>
							<div v-if="filteredAdminVehicles.length === 0" class="px-3 py-2 text-xs text-white/50">
								Nu există vehicule pentru filtrul selectat
							</div>
						</div>
					</div>
					<input v-model="adminForm.description" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="Descriere" />
					<input v-model="adminForm.images" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="URL imagini (separate prin virgulă)" />
					<div class="grid grid-cols-2 gap-2">
						<input v-model="adminForm.startAt" type="datetime-local" class="bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" />
						<input v-model="adminForm.endAt" type="datetime-local" class="bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" />
					</div>
					<input v-model.number="adminForm.minBid" type="number" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="Ofertă minimă" />
					<input v-model.number="adminForm.reservePrice" type="number" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="Preț de rezervă" />
					<input v-model.number="adminForm.bidIncrement" type="number" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="Increment ofertă" />
					<input v-model.number="adminForm.buyoutPrice" type="number" class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs" placeholder="Buyout (opțional)" />
					<button class="w-full mt-2 py-2 rounded-xl bg-pink-500/80 text-sm" @click="createAuction">Creează licitația</button>
				</div>
			</div>

			<div class="rounded-2xl bg-white/5 border border-white/10 p-4">
				<div class="text-sm font-semibold">Vehicule înregistrate</div>
				<div class="mt-2 text-xs text-white/50">Total: {{ adminVehicles.length }}</div>
				<div class="mt-3 space-y-2">
					<div class="relative">
						<button
							class="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs text-left flex items-center justify-between"
							@click="toggleOwnerDropdown"
						>
							<span>{{ selectedOwnerLabel }}</span>
							<span class="text-white/40">▼</span>
						</button>
						<div
							v-if="ownerDropdownOpen"
							class="absolute z-10 mt-2 w-full max-h-56 overflow-y-auto rounded-xl bg-black/90 border border-white/10 shadow-lg"
						>
							<button
								v-for="owner in ownerOptions"
								:key="owner.id"
								class="w-full text-left px-3 py-2 text-xs hover:bg-white/10"
								@click="selectOwner(owner)"
							>
								{{ owner.label }}
							</button>
						</div>
					</div>
				</div>

				<div class="mt-3 flex flex-col gap-2">
					<div
						v-for="vehicle in filteredAdminVehicles"
						:key="vehicle.id"
						class="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center justify-between"
					>
						<div>
							<div class="text-xs text-white/50">#{{ vehicle.id }}</div>
							<div class="text-sm font-semibold">{{ vehicle.name }} • {{ vehicle.plate }}</div>
							<div class="text-xs text-white/50">Deținător: {{ vehicle.ownerName }}</div>
						</div>
						<button
							class="px-3 py-2 rounded-xl bg-white/10 text-xs"
							@click="selectVehicle(vehicle)"
						>
							Selectează
						</button>
					</div>
					<div v-if="filteredAdminVehicles.length === 0" class="text-xs text-white/50">
						Nu există vehicule pentru filtrul selectat
					</div>
				</div>
			</div>
		</div>

		<div v-else class="flex-1 overflow-y-auto px-4 py-4">
			<div class="flex gap-2 text-xs mb-3">
				<button
					v-for="tab in tabs"
					:key="tab"
					class="px-3 py-1 rounded-full"
					:class="activeTab === tab ? 'bg-pink-500/80' : 'bg-white/10'"
					@click="activeTab = tab"
				>
					{{ tabLabels[tab] }}
				</button>
			</div>

			<div class="space-y-3">
				<div v-for="auction in filteredAuctions" :key="auction.id" class="rounded-2xl bg-white/5 border border-white/10 p-4">
					<div class="flex items-center justify-between">
						<div>
							<div class="text-xs text-white/50">#{{ auction.id }}</div>
							<div class="text-sm font-semibold">{{ auction.name }}</div>
							<div class="text-xs text-white/50 mt-1">Fost proprietar: {{ auction.previousOwnerName }}</div>
						</div>
						<div class="text-xs text-white/60">{{ tabLabels[auction.status] || auction.status }}</div>
					</div>

					<p class="text-xs text-white/60 mt-2">{{ auction.description }}</p>

					<div class="mt-2 grid grid-cols-2 gap-2 text-xs">
						<div class="bg-white/10 rounded-xl px-2 py-2">Minim: ${{ auction.minBid }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Cel mai mare: ${{ auction.highestBid }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Oferte: {{ auction.bidCount }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Se termină: {{ formatTime(auction.endAt) }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Rezervă: ${{ auction.reservePrice || 0 }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Increment: ${{ auction.bidIncrement || 1 }}</div>
						<div v-if="auction.buyoutPrice > 0" class="bg-white/10 rounded-xl px-2 py-2">Buyout: ${{ auction.buyoutPrice }}</div>
						<div class="bg-white/10 rounded-xl px-2 py-2">Rezervă atinsă: {{ auction.reserveMet ? 'Da' : 'Nu' }}</div>
					</div>

					<div v-if="auction.images?.length" class="mt-3 grid grid-cols-2 gap-2">
						<img v-for="(img, idx) in auction.images" :key="idx" :src="img" class="rounded-xl h-20 w-full object-cover" />
					</div>

					<div class="mt-3 flex items-center gap-2">
						<input
							v-model.number="bidInputs[auction.id]"
							type="number"
							class="flex-1 bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs"
							placeholder="Valoare ofertă"
						/>
						<button class="px-4 py-2 rounded-xl bg-pink-500/80 text-xs" @click="placeBid(auction)">Oferă</button>
					</div>

					<div v-if="isAdmin" class="mt-2">
						<button
							class="px-3 py-2 rounded-xl bg-white/10 text-xs"
							@click="cancelAuction(auction)"
						>
							Anulează (admin)
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

const auctions = ref<any[]>([]);
const adminLevel = ref(0);
const showAdmin = ref(false);
const adminVehicles = ref<any[]>([]);
const ownerFilter = ref<'all' | number>('all');
const vehicleDropdownOpen = ref(false);
const ownerDropdownOpen = ref(false);
const bidInputs = reactive<Record<number, number>>({});
const tabs = ['live', 'upcoming', 'ended', 'cancelled'];
const tabLabels: Record<string, string> = {
	live: 'live',
	upcoming: 'programate',
	ended: 'închise',
	cancelled: 'anulate'
};
const activeTab = ref('live');

const isAdmin = computed(() => adminLevel.value >= 5);
const selectedVehicle = computed(() => adminVehicles.value.find((v) => v.id === Number(adminForm.vehicleId)) || null);

const ownerOptions = computed<Array<{ id: 'all' | number; label: string }>>(() => {
	const unique = new Map<number, string>();
	adminVehicles.value.forEach((v) => {
		if (v.ownerRgscId && !unique.has(v.ownerRgscId)) unique.set(v.ownerRgscId, v.ownerName || 'Unknown');
	});
	const items = Array.from(unique.entries()).map(([id, name]) => ({ id, label: name }));
	items.sort((a, b) => a.label.localeCompare(b.label));
	return [{ id: 'all', label: 'Toți deținătorii' }, ...items];
});

const selectedOwnerLabel = computed(() => {
	if (ownerFilter.value === 'all') return 'Toți deținătorii';
	const match = ownerOptions.value.find((o) => o.id === ownerFilter.value);
	return match ? match.label : 'Toți deținătorii';
});

const adminForm = reactive({
	vehicleId: '',
	description: '',
	images: '',
	startAt: '',
	endAt: '',
	minBid: 0,
	reservePrice: 0,
	bidIncrement: 1,
	buyoutPrice: 0,
});

const filteredAuctions = computed(() => auctions.value.filter((a) => a.status === activeTab.value));
const filteredAdminVehicles = computed(() => {
	if (ownerFilter.value === 'all') return adminVehicles.value;
	return adminVehicles.value.filter((v) => v.ownerRgscId === ownerFilter.value);
});

const formatTime = (dateValue: string) => {
	if (!dateValue) return '-';
	const date = new Date(dateValue);
	return date.toLocaleString();
};

const toggleAdmin = () => {
	showAdmin.value = !showAdmin.value;
	if (showAdmin.value && adminVehicles.value.length === 0) {
		if (typeof window.mp !== 'undefined') window.mp.trigger('phone:auctions:getVehicles');
	}
};

const toggleVehicleDropdown = () => {
	vehicleDropdownOpen.value = !vehicleDropdownOpen.value;
};

const toggleOwnerDropdown = () => {
	ownerDropdownOpen.value = !ownerDropdownOpen.value;
};

const selectVehicle = (vehicle: any) => {
	adminForm.vehicleId = String(vehicle.id);
	vehicleDropdownOpen.value = false;
};

const selectOwner = (owner: { id: 'all' | number; label: string }) => {
	ownerFilter.value = owner.id;
	ownerDropdownOpen.value = false;
};

const createAuction = () => {
	if (!adminForm.vehicleId) return;
	const payload = {
		vehicleId: Number(adminForm.vehicleId),
		description: adminForm.description,
		images: adminForm.images.split(',').map((s) => s.trim()).filter(Boolean),
		startAt: adminForm.startAt ? new Date(adminForm.startAt).toISOString() : null,
		endAt: adminForm.endAt ? new Date(adminForm.endAt).toISOString() : null,
		minBid: Number(adminForm.minBid || 0),
		reservePrice: Number(adminForm.reservePrice || 0),
		bidIncrement: Number(adminForm.bidIncrement || 1),
		buyoutPrice: Number(adminForm.buyoutPrice || 0),
	};
	if (typeof window.mp !== 'undefined') window.mp.trigger('phone:auctions:create', JSON.stringify(payload));
};

const placeBid = (auction: any) => {
	const amount = bidInputs[auction.id];
	if (!amount) return;
	const payload = { auctionId: auction.id, amount: Number(amount) };
	if (typeof window.mp !== 'undefined') window.mp.trigger('phone:auctions:bid', JSON.stringify(payload));
};

const cancelAuction = (auction: any) => {
	if (typeof window.mp !== 'undefined') window.mp.trigger('phone:auctions:cancel', auction.id);
};

onMounted(() => {
	if (typeof window.mp === 'undefined') return;
	window.mp.events.add('phone:auctions:data', (payload: string) => {
		const data = JSON.parse(payload || '{}');
		if (data.auctions) auctions.value = data.auctions;
		adminLevel.value = data.adminLevel || 0;
	});
	window.mp.events.add('phone:auctions:update', (payload: string) => {
		const data = JSON.parse(payload || '{}');
		if (data.auctions) auctions.value = data.auctions;
	});
	window.mp.events.add('phone:auctions:vehicles', (payload: string) => {
		const data = JSON.parse(payload || '{}');
		if (data.vehicles) adminVehicles.value = data.vehicles;
	});
	window.mp.events.add('phone:auctions:createResult', (payload: string) => {
		const data = JSON.parse(payload || '{}');
		if (data.success) {
			adminForm.vehicleId = '';
			adminForm.description = '';
			adminForm.images = '';
			adminForm.startAt = '';
			adminForm.endAt = '';
			adminForm.minBid = 0;
			adminForm.reservePrice = 0;
			adminForm.bidIncrement = 1;
			adminForm.buyoutPrice = 0;
		}
	});
	window.mp.trigger('phone:auctions:request');
});
</script>
