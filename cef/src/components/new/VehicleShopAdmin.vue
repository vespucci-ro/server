<template>
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50  px-4 select-none">
		<div class="w-full max-w-6xl max-h-[90vh] bg-white rounded-lg shadow-2xl text-gray-900 flex flex-col overflow-hidden">
			<!-- Header -->
			<header class="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200 shrink-0">
				<div>
					<h1 class="text-lg font-semibold text-gray-900">Vehicle Shops</h1>
					<p class="text-xs text-gray-500 mt-0.5">Manage dealerships and inventory</p>
				</div>
				<button
					@click="closeMenu"
					class="w-8 h-8 rounded flex items-center justify-center hover:bg-gray-200 transition text-gray-500"
				>
					<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</header>

			<!-- Navigation -->
			<div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
				<div class="flex gap-2">
					<button
						:class="[
							'px-4 py-2 text-sm font-medium rounded transition',
							view === 'list' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
						]"
						@click="view = 'list'; editingShop = null"
					>
						All Shops
					</button>
					<button
						:class="[
							'px-4 py-2 text-sm font-medium rounded transition',
							view === 'edit' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
						]"
						:disabled="!editingShop"
						@click="view = 'edit'"
					>
						Editor
					</button>
				</div>

				<div class="flex gap-2">
					<button
						v-if="view === 'edit'"
						class="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition"
						@click="manualSave"
					>
						Save
					</button>
					<button
						class="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded hover:bg-gray-800 transition"
						@click="createShop"
					>
						+ New Shop
					</button>
				</div>
			</div>

			<!-- Content -->
			<div class="flex-1 overflow-auto">
				<!-- List View -->
				<section v-if="view === 'list'" class="p-6">
					<div class="bg-white border border-gray-200 rounded-lg overflow-hidden">
						<div class="bg-gray-50 px-6 py-3 border-b border-gray-200">
							<div class="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase">
								<div class="col-span-1">ID</div>
								<div class="col-span-3">Name</div>
								<div class="col-span-2">Type</div>
								<div class="col-span-4">Position</div>
								<div class="col-span-2 text-right">Actions</div>
							</div>
						</div>
						<div class="divide-y divide-gray-100">
							<div
								v-for="shop in shops"
								:key="shop.id"
								class="grid grid-cols-12 gap-4 items-center px-6 py-3 hover:bg-gray-50 transition"
							>
								<div class="col-span-1 text-sm font-mono text-gray-400">{{ shop.id }}</div>
								<div class="col-span-3 text-sm font-medium text-gray-900">{{ shop.name }}</div>
								<div class="col-span-2">
									<span class="inline-block px-2 py-1 text-xs font-medium rounded bg-gray-100 text-gray-700 capitalize">
										{{ shop.type }}
									</span>
								</div>
								<div class="col-span-4 text-xs text-gray-500 font-mono">{{ formatPos(shop.position) }}</div>
								<div class="col-span-2 flex justify-end gap-2">
									<button
										class="px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded transition"
										@click="editShop(shop)"
									>
										Edit
									</button>
									<button
										class="px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded transition"
										@click="deleteShop(shop.id)"
									>
										Delete
									</button>
								</div>
							</div>
							<div v-if="shops.length === 0" class="text-center py-16 text-gray-400 text-sm">
								No shops configured yet
							</div>
						</div>
					</div>
				</section>

				<!-- Edit View -->
				<section v-if="view === 'edit' && editingShop" class="p-6">
					<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
						<!-- Left Column: Shop Details & Positions -->
						<div class="lg:col-span-2 space-y-6">
							<!-- Basic Info -->
							<div class="bg-white border border-gray-200 rounded-lg p-5">
								<h2 class="text-sm font-semibold text-gray-900 mb-4">Basic Information</h2>
								<div class="space-y-4">
									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Shop Name</label>
										<input
											v-model="editingShop.name"
											type="text"
											class="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
											placeholder="Premium Motors"
										/>
									</div>

									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Type</label>
										<div class="flex gap-3">
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="car" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Car</span>
											</label>
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="boat" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Boat</span>
											</label>
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="plane" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Plane</span>
											</label>
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="truck" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Truck</span>
											</label>
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="motorcycle" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Motorcycle</span>
											</label>
											<label class="flex items-center gap-2 text-sm cursor-pointer">
												<input type="radio" value="trailers" v-model="editingShop.type" class="text-blue-600" />
												<span class="text-gray-700">Trailers</span>
											</label>
										</div>
									</div>

									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Categories</label>
										<input
											v-model="categoriesInput"
											type="text"
											class="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
											placeholder="sports, luxury, economy"
											@blur="updateCategories"
										/>
										<p class="text-xs text-gray-500 mt-1">Comma-separated</p>
									</div>
								</div>
							</div>

							<!-- Positions -->
							<div class="bg-white border border-gray-200 rounded-lg p-5">
								<h2 class="text-sm font-semibold text-gray-900 mb-4">Positions</h2>
								<div class="space-y-4">
									<div>
										<div class="flex items-center justify-between mb-1.5">
											<label class="text-xs font-medium text-gray-700">Shop Location</label>
											<button
												class="text-xs text-blue-600 hover:text-blue-700 font-medium"
												@click="setPos('position')"
											>
												Use Current
											</button>
										</div>
										<div class="grid grid-cols-3 gap-2">
											<input
												v-model.number="editingShop.position.x"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="X"
											/>
											<input
												v-model.number="editingShop.position.y"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Y"
											/>
											<input
												v-model.number="editingShop.position.z"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Z"
											/>
										</div>
									</div>

									<div>
										<div class="flex items-center justify-between mb-1.5">
											<label class="text-xs font-medium text-gray-700">Display Vehicle</label>
											<button
												class="text-xs text-blue-600 hover:text-blue-700 font-medium"
												@click="setPos('vehicle_position')"
											>
												Use Current
											</button>
										</div>
										<div class="grid grid-cols-4 gap-2">
											<input
												v-model.number="editingShop.vehicle_position.x"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="X"
											/>
											<input
												v-model.number="editingShop.vehicle_position.y"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Y"
											/>
											<input
												v-model.number="editingShop.vehicle_position.z"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Z"
											/>
											<input
												v-model.number="editingShop.vehicle_position.heading"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="H"
											/>
										</div>
									</div>

									<div>
										<div class="flex items-center justify-between mb-1.5">
											<label class="text-xs font-medium text-gray-700">Test Drive</label>
											<button
												class="text-xs text-blue-600 hover:text-blue-700 font-medium"
												@click="setPos('vehicle_testdrive_position')"
											>
												Use Current
											</button>
										</div>
										<div class="grid grid-cols-4 gap-2">
											<input
												v-model.number="editingShop.vehicle_testdrive_position.x"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="X"
											/>
											<input
												v-model.number="editingShop.vehicle_testdrive_position.y"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Y"
											/>
											<input
												v-model.number="editingShop.vehicle_testdrive_position.z"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Z"
											/>
											<input
												v-model.number="editingShop.vehicle_testdrive_position.heading"
												type="number"
												step="0.01"
												class="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="H"
											/>
										</div>
									</div>
								</div>
							</div>

							<!-- Blip Settings -->
							<div class="bg-white border border-gray-200 rounded-lg p-5">
								<h2 class="text-sm font-semibold text-gray-900 mb-4">Map Blip</h2>
								<div class="grid grid-cols-3 gap-3">
									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Sprite</label>
										<input
											v-model.number="editingShop.blipSprite"
											type="number"
											class="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
										/>
									</div>
									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Color</label>
										<input
											v-model.number="editingShop.blipColor"
											type="number"
											class="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
										/>
									</div>
									<div>
										<label class="block text-xs font-medium text-gray-700 mb-1.5">Scale</label>
										<input
											v-model.number="editingShop.blipScale"
											type="number"
											step="0.1"
											class="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
										/>
									</div>
								</div>
							</div>
						</div>

						<!-- Right Column: Vehicles -->
						<div class="lg:col-span-1">
							<div class="bg-white border border-gray-200 rounded-lg p-5 sticky top-0">
								<div class="flex items-center justify-between mb-4">
									<div>
										<h2 class="text-sm font-semibold text-gray-900">Vehicles</h2>
										<p class="text-xs text-gray-500 mt-0.5">{{ (editingShop.vehicles || []).length }} items</p>
									</div>
									<button
										class="px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded hover:bg-gray-800 transition"
										@click="addVehicle"
									>
										+ Add
									</button>
								</div>

								<div class="max-h-[calc(90vh-12rem)] overflow-y-auto space-y-3">
									<div
										v-for="(veh, idx) in editingShop.vehicles || []"
										:key="idx"
										class="border border-gray-200 rounded p-3 space-y-3"
									>
										<div class="flex items-center justify-between">
											<span class="text-xs font-medium text-gray-900">#{{ idx + 1 }}</span>
											<button
												class="text-xs text-red-600 hover:text-red-700 font-medium"
												@click="removeVehicle(idx)"
											>
												Remove
											</button>
										</div>

										<div class="space-y-2">
											<input
												v-model="veh.model"
												type="text"
												class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Model (e.g., adder)"
											/>
											<input
												v-model="veh.name"
												type="text"
												class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Display Name"
											/>
											<div class="grid grid-cols-2 gap-2">
												<input
													v-model.number="veh.price"
													type="number"
													class="rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Price"
												/>
												<input
													v-model="veh.category"
													type="text"
													class="rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Category"
												/>
											</div>
											<div class="grid grid-cols-3 gap-2">
												<input
													v-model.number="veh.stock"
													type="number"
													class="rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Stock"
												/>
												<input
													v-model.number="veh.seats"
													type="number"
													class="rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Seats"
												/>
												<input
													v-model.number="veh.trunk"
													type="number"
													class="rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Trunk"
												/>
											</div>
											<input
												v-model="veh.type"
												type="text"
												class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
												placeholder="Type (car/boat/plane/truck/motorcycle/trailers)"
											/>
										</div>

										<details class="group">
											<summary class="text-xs font-medium text-gray-600 cursor-pointer list-none flex items-center gap-1 hover:text-gray-900">
												<svg class="w-3 h-3 transition-transform group-open:rotate-90" viewBox="0 0 24 24" fill="currentColor">
													<path d="M9.29 15.88L13.17 12 9.29 8.12a.996.996 0 1 1 1.41-1.41l4.59 4.59c.39.39.39 1.02 0 1.41L10.7 17.3a.996.996 0 0 1-1.41 0c-.38-.39-.39-1.03 0-1.42z"/>
												</svg>
												Details
											</summary>
											<div class="mt-2 space-y-2">
												<input
													v-model="veh.details.brand"
													type="text"
													class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Brand"
												/>
												<input
													v-model="veh.details.model"
													type="text"
													class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Model Name"
												/>
												<input
													v-model="veh.details.maxSpeed"
													type="text"
													class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Max Speed"
												/>
												<input
													v-model="veh.details.acceleration"
													type="text"
													class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="0-100"
												/>
												<input
													v-model="veh.details.handling"
													type="text"
													class="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
													placeholder="Handling"
												/>
											</div>
										</details>
									</div>
									<div v-if="!(editingShop.vehicles && editingShop.vehicles.length)" class="text-center py-12 text-gray-400 text-xs">
										No vehicles
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>

				<section v-else-if="view === 'edit'" class="p-6">
					<div class="bg-amber-50 rounded border border-amber-200 px-4 py-3 text-sm text-amber-800">
						Select a shop to edit or create a new one
					</div>
				</section>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
	initialData: {
		type: [String, Array],
		default: null
	},
	openNonce: {
		type: Number,
		default: 0
	}
});

const emit = defineEmits(['request-close']);

const view = ref('list');
const shops = ref([]);
const editingShop = ref(null);
const categoriesInput = ref('');
const createInProgress = ref(false);
const mp = window.mp;

const debounceFn = (fn, delay) => {
	let timeoutId;
	return (...args) => {
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => fn(...args), delay);
	};
};

const formatPos = (pos) => {
	if (!pos) return '0, 0, 0';
	const x = typeof pos.x === 'number' ? pos.x.toFixed(2) : Number(pos.x || 0).toFixed(2);
	const y = typeof pos.y === 'number' ? pos.y.toFixed(2) : Number(pos.y || 0).toFixed(2);
	const z = typeof pos.z === 'number' ? pos.z.toFixed(2) : Number(pos.z || 0).toFixed(2);
	return `${x}, ${y}, ${z}`;
};

const closeMenu = () => {
	view.value = 'list';
	editingShop.value = null;
	if (mp) mp.trigger('VehicleShopAdmin:Close');
	emit('request-close');
};

const applyOpenData = (shopsJson) => {
	try {
		let parsed = shopsJson;
		if (typeof shopsJson === 'string') {
			parsed = JSON.parse(shopsJson);
		}
		shops.value = Array.isArray(parsed) ? parsed : [];
	} catch (e) {
		console.error('Failed to parse shops', e);
		shops.value = [];
	}

	if (editingShop.value && editingShop.value.id !== -1) {
		const updated = shops.value.find((s) => s.id === editingShop.value.id);
		if (updated) {
			editShop(updated);
		}
	}
};

const hasInvalidVehicles = (shop) => {
	if (!shop || !Array.isArray(shop.vehicles)) return false;
	return shop.vehicles.some(v =>
		!v ||
		!v.model || !v.model.trim() ||
		!v.name || !v.name.trim() ||
		!v.category || !v.category.trim() ||
		!v.type || !v.type.trim()
	);
};

const saveShop = () => {
	if (!mp || !editingShop.value) return;
	if (editingShop.value.id === -1) return;
	if (hasInvalidVehicles(editingShop.value)) return;
	mp.trigger('VehicleShopAdmin:SaveShop', JSON.stringify(editingShop.value));
};

const debouncedSave = debounceFn(() => {
	saveShop();
}, 800);

const manualSave = () => {
	if (!mp || !editingShop.value) return;
	if (hasInvalidVehicles(editingShop.value)) {
		// alert('Each vehicle must have Model, Name, Category, and Type.');
		return;
	}
	if (editingShop.value.id === -1) {
		if (createInProgress.value) return;
		createInProgress.value = true;
	}
	// Before saving, update categories manually to ensure latest changes are caught
	if (document.activeElement && document.activeElement.tagName === 'INPUT') {
		document.activeElement.blur();
	}
	mp.trigger('VehicleShopAdmin:SaveShop', JSON.stringify(editingShop.value));
};

const updateCategories = () => {
	if (editingShop.value) {
		editingShop.value.categories = categoriesInput.value
			.split(',')
			.map(c => c.trim())
			.filter(c => c.length > 0);
	}
};

watch(
	() => props.initialData,
	(data) => {
		if (data == null) return;
		applyOpenData(data);
	},
	{ immediate: true }
);

watch(
	() => props.openNonce,
	() => {
		view.value = 'list';
		editingShop.value = null;
		createInProgress.value = false;
		if (props.initialData != null) {
			applyOpenData(props.initialData);
		}
	}
);

const handleKeydown = (e) => {
	if (e.key === 'Backspace') {
		const target = e.target;
		if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
			e.stopPropagation();
			return;
		}
	}

	if (e.key === 'Escape') {
		if (view.value === 'edit') {
			view.value = 'list';
			return;
		}
		closeMenu();
	}
};

onMounted(() => {
	document.addEventListener('keydown', handleKeydown);
	// Allow client-side scripts to set editing position from Use Current
	window.setEditingPos = (field, x, y, z, h) => {
		if (!editingShop.value) return;
		if (!editingShop.value[field]) editingShop.value[field] = { x: 0, y: 0, z: 0 };
		editingShop.value[field].x = parseFloat(Number(x).toFixed(3));
		editingShop.value[field].y = parseFloat(Number(y).toFixed(3));
		editingShop.value[field].z = parseFloat(Number(z).toFixed(3));
		if (field === 'position') {
			editingShop.value[field].heading = parseFloat(Number(h).toFixed(3));
		}
		if (field === 'vehicle_position' || field === 'vehicle_testdrive_position') {
			editingShop.value[field].heading = parseFloat(Number(h).toFixed(3));
		}
	};
});

onUnmounted(() => {
	document.removeEventListener('keydown', handleKeydown);
	if (window.setEditingPos) {
		delete window.setEditingPos;
	}
});

const createShop = () => {
	console.log('[VehicleShopAdmin] Creating new shop');
	editingShop.value = {
		id: -1,
		name: 'New Shop',
		type: 'car',
		position: { x: 0, y: 0, z: 0, heading: 0 },
		vehicle_position: { x: 0, y: 0, z: 0, heading: 0 },
		vehicle_testdrive_position: { x: 0, y: 0, z: 0, heading: 0 },
		categories: [],
		blipSprite: 357,
		blipColor: 3,
		blipScale: 1.0,
		vehicles: []
	};
	categoriesInput.value = '';
	console.log('[VehicleShopAdmin] Setting view to edit');
	view.value = 'edit';
};

const editShop = (shop) => {
	try {
		console.log('[VehicleShopAdmin] Editing shop:', shop);
		editingShop.value = JSON.parse(JSON.stringify(shop));
		editingShop.value.position = editingShop.value.position || { x: 0, y: 0, z: 0, heading: 0 };
		editingShop.value.vehicle_position = editingShop.value.vehicle_position || { x: 0, y: 0, z: 0, heading: 0 };
		editingShop.value.vehicle_testdrive_position = editingShop.value.vehicle_testdrive_position || { x: 0, y: 0, z: 0, heading: 0 };
		editingShop.value.categories = editingShop.value.categories || [];
		editingShop.value.vehicles = editingShop.value.vehicles || [];

		// Ensure all vehicles have the details object
		editingShop.value.vehicles = editingShop.value.vehicles.map(v => ({
			...v,
			details: v.details || {
				brand: '',
				model: '',
				maxSpeed: '',
				acceleration: '',
				handling: ''
			}
		}));

		categoriesInput.value = Array.isArray(editingShop.value.categories) ? editingShop.value.categories.join(', ') : '';
		console.log('[VehicleShopAdmin] editingShop set to:', editingShop.value);
		console.log('[VehicleShopAdmin] Changing view to edit');
		view.value = 'edit';
		console.log('[VehicleShopAdmin] View is now:', view.value);
	} catch (e) {
		console.error('[VehicleShopAdmin] Error in editShop:', e);
	}
};

const deleteShop = (id) => {
	if (confirm('Delete this shop?')) {
		if (mp) mp.trigger('VehicleShopAdmin:DeleteShop', id);
		shops.value = shops.value.filter((s) => s.id !== id);
	}
};

const setPos = (field) => {
	if (mp) {
		mp.trigger('VehicleShopAdmin:RequestPos', field);
	}
};

const addVehicle = () => {
	if (!editingShop.value) return;
	editingShop.value.vehicles.push({
		model: '',
		name: '',
		price: 0,
		stock: 0,
		category: '',
		type: 'car',
		image: '',
		trunk: 0,
		seats: 4,
		details: {
			brand: '',
			model: '',
			maxSpeed: '',
			acceleration: '',
			handling: ''
		}
	});
};

const removeVehicle = (index) => {
	if (!editingShop.value) return;
	editingShop.value.vehicles.splice(index, 1);
};

if (mp) {
		mp.events.add('VehicleShopAdmin:ShopCreated', (shopJson) => {
			try {
				const created = JSON.parse(shopJson);
				const existingIndex = shops.value.findIndex((s) => s.id === created.id);
				if (existingIndex === -1) {
					shops.value.push(created);
				} else {
					shops.value.splice(existingIndex, 1, created);
				}
				editShop(created);
				createInProgress.value = false;
			} catch (e) {
				console.error('Failed to parse created shop', e);
				createInProgress.value = false;
			}
		});

		mp.events.add('VehicleShopAdmin:ShopUpdated', (shopJson) => {
			try {
				const updated = JSON.parse(shopJson);
				const existingIndex = shops.value.findIndex((s) => s.id === updated.id);
				if (existingIndex === -1) {
					shops.value.push(updated);
				} else {
					shops.value.splice(existingIndex, 1, updated);
				}
				if (editingShop.value && editingShop.value.id === updated.id) {
					editShop(updated);
				}
			} catch (e) {
				console.error('Failed to parse updated shop', e);
			}
		});

	mp.events.add('setVehicleShopEditingPos', (field, x, y, z, h) => {
		if (!editingShop.value) return;
		if (!editingShop.value[field]) editingShop.value[field] = { x: 0, y: 0, z: 0 };
		editingShop.value[field].x = parseFloat(Number(x).toFixed(3));
		editingShop.value[field].y = parseFloat(Number(y).toFixed(3));
		editingShop.value[field].z = parseFloat(Number(z).toFixed(3));
		if (field === 'vehicle_position' || field === 'vehicle_testdrive_position') {
			editingShop.value[field].heading = parseFloat(Number(h).toFixed(3));
		}
	});
}
</script>
