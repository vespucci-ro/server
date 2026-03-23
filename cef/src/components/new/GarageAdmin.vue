<template>
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 px-4 py-8 select-none">
		<div
			class="w-full max-w-3xl bg-neutral-900/95 border border-neutral-800/70 rounded-[32px] shadow-[0_30px_120px_rgba(0,0,0,0.7)] text-neutral-100 overflow-hidden"
		>
			<header class="flex flex-wrap gap-4 items-start sm:items-center sm:justify-between px-6 py-5 border-b border-neutral-800/60">
				<div class="flex items-center gap-4">
					<div
						class="w-12 h-12 rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-400/15 to-orange-500/10 grid place-items-center text-amber-200"
					>
						<svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M3 9.5V20a1 1 0 0 0 1 1h4v-7h8v7h4a1 1 0 0 0 1-1V9.5l-9-5-9 5Z" />
						</svg>
					</div>
					<div>
						<h1 class="text-xl font-semibold tracking-wide">Garage Admin</h1>
						<p class="text-sm text-neutral-400">Manage garages, blips, and drop-off positions</p>
					</div>
				</div>
				<button
					@click="closeMenu"
					class="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-neutral-700 text-sm font-medium text-neutral-300 hover:text-white hover:bg-neutral-800/70 active:scale-[0.98] transition"
				>
					<span>Close</span>
					<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path
							d="m6.225 4.811-1.414 1.414L10.586 12l-5.775 5.775 1.414 1.414L12 13.414l5.775 5.775 1.414-1.414L13.414 12l5.775-5.775-1.414-1.414L12 10.586z"
						/>
					</svg>
				</button>
			</header>

			<div class="px-6 py-5 space-y-5">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<nav class="inline-flex items-center gap-2 rounded-2xl border border-neutral-800/70 bg-neutral-900/60 p-1.5">
						<button
							:class="[
								'px-4 py-2 rounded-xl text-sm font-medium transition min-w-[88px]',
								view === 'list' ? 'bg-white/10 text-white shadow-inner shadow-black/30' : 'text-neutral-400 hover:text-neutral-200'
							]"
							@click="view = 'list'"
						>
							Garages
						</button>
						<button
							:class="[
								'px-4 py-2 rounded-xl text-sm font-medium transition min-w-[88px] disabled:opacity-40 disabled:pointer-events-none',
								view === 'edit' ? 'bg-white/10 text-white shadow-inner shadow-black/30' : 'text-neutral-400 hover:text-neutral-200'
							]"
							:disabled="!editingGarage"
							@click="view = 'edit'"
						>
							Edit
						</button>
					</nav>

					<div class="flex items-center gap-2">
						<button
							class="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold bg-gradient-to-r from-sky-500 to-blue-500 text-neutral-950 shadow-lg shadow-sky-900/40 hover:brightness-110 active:scale-[0.98] transition"
							@click="createGarage"
						>
							<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2h6Z" />
							</svg>
							Create Garage
						</button>
						<button
							v-if="view === 'edit' && editingGarage"
							class="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold border border-emerald-400/60 text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-[0.98] transition"
							@click="manualSave"
						>
							<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path d="M17 3H5a2 2 0 0 0-2 2v14l7-3 7 3V5a2 2 0 0 0-2-2Z" />
							</svg>
							Save
						</button>
					</div>
				</div>

				<section v-if="view === 'list'" class="rounded-2xl border border-neutral-800/70 bg-neutral-900/70 p-4 space-y-3">
					<div class="grid grid-cols-12 text-[11px] uppercase tracking-wider text-neutral-500 font-semibold px-2">
						<div class="col-span-1">ID</div>
						<div class="col-span-3">Name</div>
						<div class="col-span-2">Type</div>
						<div class="col-span-4">Position</div>
						<div class="col-span-2 text-right">Actions</div>
					</div>
					<div class="max-h-[360px] overflow-y-auto pr-1 space-y-2">
						<div
							v-for="garage in garages"
							:key="garage.id"
							class="grid grid-cols-12 gap-2 items-center rounded-2xl border border-transparent bg-neutral-800/50 px-3 py-2.5 hover:border-amber-400/40 hover:bg-neutral-800/80 transition"
						>
							<div class="col-span-1 text-neutral-400 font-mono text-sm">#{{ garage.id }}</div>
							<div class="col-span-3 text-sm font-medium">{{ garage.name }}</div>
							<div class="col-span-2 text-sm text-neutral-300 capitalize">{{ garage.type }}</div>
							<div class="col-span-4 text-sm text-neutral-400">
								{{ formatPos(garage.position) }}
							</div>
							<div class="col-span-2 flex items-center justify-end gap-1.5">
								<button
									class="inline-flex items-center gap-1.5 text-xs font-semibold rounded-xl px-3 py-1.5 border border-amber-400/50 text-amber-100 bg-amber-500/10 hover:bg-amber-500/20 active:scale-[0.97] transition"
									@click="editGarage(garage)"
								>
									<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
										<path
											d="M4 21v-3.586l10.293-10.293 3.586 3.586L7.586 21H4Zm13.707-12.707 1.586-1.586a1 1 0 0 0 0-1.414l-1.586-1.586a1 1 0 0 0-1.414 0l-1.586 1.586 3.586 3.586Z"
										/>
									</svg>
									Edit
								</button>
								<button
									class="inline-flex items-center gap-1.5 text-xs font-semibold rounded-xl px-3 py-1.5 border border-red-400/60 text-red-200 bg-red-500/10 hover:bg-red-500/20 active:scale-[0.97] transition"
									@click="deleteGarage(garage.id)"
								>
									<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
										<path
											d="M7 21a2 2 0 0 1-2-2V7h14v12a2 2 0 0 1-2 2H7ZM9 9v10h2V9H9Zm4 0v10h2V9h-2ZM9 4h6v2H9V4ZM5 6V5h4V4h6v1h4v1H5Z"
										/>
									</svg>
									Delete
								</button>
							</div>
						</div>
						<div v-if="garages.length === 0" class="text-center py-10 text-neutral-500 text-sm">
							No garages yet. Use “Create Garage” to begin.
						</div>
					</div>
				</section>

				<section v-if="view === 'edit' && editingGarage" class="grid gap-4 lg:grid-cols-2">
					<div class="rounded-2xl border border-neutral-800/70 bg-neutral-900/70 p-4 space-y-4">
						<h2 class="text-sm font-semibold text-neutral-200">Garage Details</h2>
						<div class="space-y-3">
							<div>
								<label class="block text-xs text-neutral-400 mb-1">Garage Name</label>
								<input
									v-model="editingGarage.name"
									type="text"
									class="w-full rounded-2xl border border-neutral-800 bg-neutral-800/70 px-4 py-2.5 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
									placeholder="Name"
								/>
							</div>

							<div>
								<label class="block text-xs text-neutral-400 mb-1">Type</label>
								<div class="flex flex-wrap gap-2">
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'car' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="car" v-model="editingGarage.type" />
										<span>Car</span>
									</label>
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'boat' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="boat" v-model="editingGarage.type" />
										<span>Boat</span>
									</label>
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'plane' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="plane" v-model="editingGarage.type" />
										<span>Plane</span>
									</label>
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'truck' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="truck" v-model="editingGarage.type" />
										<span>Truck</span>
									</label>
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'motorcycle' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="motorcycle" v-model="editingGarage.type" />
										<span>Motorcycle</span>
									</label>
									<label
										class="inline-flex items-center gap-2 text-sm text-neutral-300 bg-neutral-800/60 border rounded-2xl px-3 py-1.5"
										:class="editingGarage.type === 'trailers' ? 'border-amber-400/50 text-white' : 'border-transparent'"
									>
										<input type="radio" value="trailers" v-model="editingGarage.type" />
										<span>Trailers</span>
									</label>
								</div>
							</div>

							<div>
								<label class="block text-xs text-neutral-400 mb-2">Position (X, Y, Z)</label>
								<div class="grid grid-cols-4 gap-2">
									<input
										v-model.number="editingGarage.position.x"
										type="number"
										class="col-span-1 rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										placeholder="X"
									/>
									<input
										v-model.number="editingGarage.position.y"
										type="number"
										class="col-span-1 rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										placeholder="Y"
									/>
									<input
										v-model.number="editingGarage.position.z"
										type="number"
										class="col-span-1 rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										placeholder="Z"
									/>
									<button
										class="col-span-1 inline-flex items-center justify-center rounded-2xl border border-neutral-700 text-sm font-medium text-neutral-200 bg-neutral-800/60 hover:border-amber-400/50 active:scale-[0.98] transition"
										@click="setPos('position')"
									>
										Current
									</button>
								</div>
							</div>

							<div>
								<label class="block text-xs text-neutral-400 mb-2">Blip Settings</label>
								<div class="grid grid-cols-3 gap-2">
									<div>
										<span class="text-[11px] uppercase text-neutral-500 tracking-wide">Sprite</span>
										<input
											v-model.number="editingGarage.blipSprite"
											type="number"
											class="mt-1 w-full rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										/>
									</div>
									<div>
										<span class="text-[11px] uppercase text-neutral-500 tracking-wide">Color</span>
										<input
											v-model.number="editingGarage.blipColor"
											type="number"
											class="mt-1 w-full rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										/>
									</div>
									<div>
										<span class="text-[11px] uppercase text-neutral-500 tracking-wide">Scale</span>
										<input
											v-model.number="editingGarage.blipScale"
											type="number"
											step="0.1"
											class="mt-1 w-full rounded-2xl border border-neutral-800 bg-neutral-800/70 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-400/50 transition"
										/>
									</div>
								</div>
							</div>

							<div class="rounded-2xl border border-neutral-800/60 bg-neutral-800/40 px-4 py-3 text-xs text-neutral-400">
								Auto-save runs after edits. Use “Current” to pull your in-game position instantly.
							</div>
						</div>
					</div>

					<div class="rounded-2xl border border-neutral-800/70 bg-neutral-900/70 p-4 space-y-3">
						<div class="flex items-center justify-between">
							<div>
								<h2 class="text-sm font-semibold text-neutral-200">Quick Actions</h2>
								<p class="text-xs text-neutral-500">Jump between list and editing or store changes.</p>
							</div>
							<div class="flex gap-2">
								<button
									class="inline-flex items-center justify-center rounded-2xl px-3 py-2 text-xs font-semibold border border-neutral-700 text-neutral-200 bg-neutral-800/60 hover:border-amber-400/50 active:scale-[0.97] transition"
									@click="view = 'list'"
								>
									List
								</button>
								<button
									class="inline-flex items-center justify-center rounded-2xl px-3 py-2 text-xs font-semibold border border-emerald-400/60 text-emerald-100 bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-[0.97] transition"
									@click="manualSave"
								>
									Save
								</button>
							</div>
						</div>
						<div class="rounded-2xl border border-neutral-800/70 bg-neutral-800/40 p-3 text-xs text-neutral-400">
							Garages sync live while you type. Keep the list view handy to compare IDs and positions at a glance.
						</div>
					</div>
				</section>

				<section v-else-if="view === 'edit'" class="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-200">
					Select or create a garage first to start editing.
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

const view = ref('list'); // 'list' | 'edit'
const garages = ref([]);
const editingGarage = ref(null);
const mp = window.mp;

// debounce utility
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
	if (mp) mp.trigger('GarageAdmin:Close');
	emit('request-close');
};

const applyOpenData = (garagesJson) => {
	try {
		let parsed = garagesJson;
		if (typeof garagesJson === 'string') {
			parsed = JSON.parse(garagesJson);
		}
		garages.value = Array.isArray(parsed) ? parsed : [];
	} catch (e) {
		console.error('Failed to parse GarageAdmin list', e);
		garages.value = [];
	}
	view.value = 'list';
	editingGarage.value = null;
};

// auto-save logic
const saveGarage = () => {
	if (mp && editingGarage.value && editingGarage.value.id !== -1) {
		mp.trigger('GarageAdmin:SaveGarage', JSON.stringify(editingGarage.value));
	}
};

const debouncedSave = debounceFn(() => {
	saveGarage();
}, 800);

const manualSave = () => {
	if (mp && editingGarage.value) {
		mp.trigger('GarageAdmin:SaveGarage', JSON.stringify(editingGarage.value));
	} else {
		console.log('Saved (mock):', editingGarage.value);
	}
};

watch(
	editingGarage,
	() => {
		if (view.value === 'edit') {
			debouncedSave();
		}
	},
	{ deep: true }
);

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
		if (props.initialData != null) {
			applyOpenData(props.initialData);
		}
	}
);

// key handling
const handleKeydown = (e) => {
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
});

onUnmounted(() => {
	document.removeEventListener('keydown', handleKeydown);
});

// CRUD actions
const createGarage = () => {
	editingGarage.value = {
		id: -1,
		name: 'New Garage',
		type: 'car',
		position: { x: 0, y: 0, z: 0 },
		blipSprite: 357,
		blipColor: 3,
		blipScale: 1.0
	};
	view.value = 'edit';
};

const editGarage = (garage) => {
	editingGarage.value = JSON.parse(JSON.stringify(garage));
	// ensure structure
	editingGarage.value.position = editingGarage.value.position || { x: 0, y: 0, z: 0 };
	view.value = 'edit';
};

const deleteGarage = (id) => {
	if (mp) mp.trigger('GarageAdmin:DeleteGarage', id);
	garages.value = garages.value.filter((s) => s.id !== id);
};

const setPos = (field) => {
	if (mp) {
		mp.trigger('GarageAdmin:RequestPos', field);
	} else {
		console.warn('Position request unavailable (mp missing)');
	}
};

// Events
if (mp) {
	mp.events.add('setGarageEditingPos', (field, x, y, z, h) => {
		if (!editingGarage.value) return;
		if (!editingGarage.value[field]) editingGarage.value[field] = { x: 0, y: 0, z: 0 };
		editingGarage.value[field].x = parseFloat(Number(x).toFixed(3));
		editingGarage.value[field].y = parseFloat(Number(y).toFixed(3));
		editingGarage.value[field].z = parseFloat(Number(z).toFixed(3));
		// h available but not used in this generic position field
	});
} else {
	// Debug seed
	garages.value = [
		{ id: 1, name: 'Downtown Garage', type: 'car', position: { x: 345.5, y: -1024.3, z: 29.4 }, blipSprite: 357, blipColor: 3, blipScale: 1.0 },
		{ id: 2, name: 'Marina Garage', type: 'boat', position: { x: -800.0, y: -1500.0, z: 0.5 }, blipSprite: 427, blipColor: 0, blipScale: 1.0 }
	];
}
</script>
