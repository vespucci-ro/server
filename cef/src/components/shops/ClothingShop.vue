<template>
	<div v-if="visible"
		class="w-screen h-screen flex flex-row justify-between fixed top-0 left-0 bg-radient-circle-c to-100% from-80% from-transparent to-black">
		<div class="w-full bg-blue-500/0 h-full flex gap-2 flex-col items-end justify-center pr-24">
			<transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 -translate-y-4" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-4">
				<div v-if="purchaseError" class="absolute top-10 left-1/2 -translate-x-1/2 bg-[#cf1935] text-white px-6 py-3 rounded-lg shadow-2xl z-50 font-montserrat font-bold flex items-center gap-3">
					<i class="fas fa-exclamation-circle text-lg"></i>
					{{ purchaseError }}
				</div>
			</transition>
			<div class="w-full max-w-md">
				<div class="flex items-center justify-between mb-4">
					<div class="flex flex-col">
						<span class="text-white/80 font-montserrat font-semibold text-xs uppercase">ACUM EDITEZI</span>
						<span class="text-white font-montserrat font-bold text-lg leading-tight uppercase">HAINE
							CARACTER</span>
					</div>
					<button @click="showOutfitsView = !showOutfitsView"
						:class="['px-5 py-2.5 font-montserrat !rounded-xl font-extrabold text-[10px] tracking-widest uppercase transition-all duration-300 border shadow-lg',
							showOutfitsView ? 'bg-[#cf1935] border-[#cf1935] text-white' : 'bg-black/40 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20 hover:text-white']"
						style="border-radius: 2px;">
						<i :class="['fas mr-2', showOutfitsView ? 'fa-shirt' : 'fa-list-ul']"></i>
						{{ showOutfitsView ? 'INAPOI' : 'OUTFITURI' }}
					</button>
				</div>

				<div v-if="showOutfitsView" class="space-y-3 max-h-[65vh] overflow-y-auto custom-scrollbar pr-2">
					<div class="bg-black/20 border border-white/10 p-5 mb-4" style="border-radius: 2px;">
						<label
							class="text-white/40 text-[9px] font-montserrat font-extrabold uppercase tracking-widest block mb-2">SALVEAZA
							OUTFIT CURENT</label>
						<div class="flex gap-2">
							<input v-model="newOutfitName" placeholder="Nume outfit..."
								class="flex-1 bg-black/40 border border-white/10 px-4 py-2.5 text-white font-montserrat text-xs focus:outline-none focus:border-[#cf1935]/50 transition-colors"
								style="border-radius: 2px;">
							<button @click="saveOutfit" :disabled="!newOutfitName.trim()"
								class="px-5 py-2.5 !rounded-xl bg-green-500/80 hover:bg-green-500 text-white font-montserrat font-extrabold text-[10px] uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed"
								style="border-radius: 2px;">
								SALVEAZA
							</button>
						</div>
					</div>

					<div v-if="outfits.length === 0" class="text-white/40 text-center py-12 font-montserrat">
						<i class="fas fa-folder-open text-3xl mb-3 opacity-30"></i>
						<p class="text-xs uppercase font-extrabold tracking-widest">Nu ai outfituri salvate</p>
					</div>

					<div v-for="outfit in outfits" :key="outfit.id"
						class="w-full bg-black/20 border border-white/10 p-4 flex items-center justify-between group hover:bg-white/5 transition-all duration-300"
						style="border-radius: 2px;">
						<div class="flex items-center gap-4">
							<div class="w-10 h-10 bg-black/40 flex items-center justify-center border border-white/5"
								style="border-radius: 2px;">
								<i class="fas fa-shirt text-white/40 group-hover:text-[#cf1935] transition-colors"></i>
							</div>
							<div class="flex flex-col">
								<span class="text-white font-montserrat font-bold text-sm uppercase tracking-wide">{{
									outfit.name }}</span>
								<span
									class="text-white/30 text-[9px] font-montserrat uppercase font-bold tracking-tighter mt-0.5">Creat
									la: {{ new Date(outfit.createdAt).toLocaleDateString() }}</span>
							</div>
						</div>

						<div class="flex gap-2">
							<button @click="applyOutfit(outfit)"
								class="p-2.5 bg-[#cf1935]/20 hover:bg-[#cf1935] border border-[#cf1935]/30 text-white transition-all group-hover:scale-105"
								style="border-radius: 2px;" title="Aplica Outfit">
								<i class="fas fa-check"></i>
							</button>
							<button @click="deleteOutfit(outfit.name)"
								class="p-2.5 bg-white/5 hover:bg-red-500/80 border border-white/10 text-white/40 hover:text-white transition-all"
								style="border-radius: 2px;" title="Sterge Outfit">
								<i class="fas fa-trash-can"></i>
							</button>
						</div>
					</div>
				</div>

				<div v-else-if="!mp || clothingCategories.every(cat => cat.items.length === 0)"
					class="text-white/60 text-center py-12 font-montserrat">
					<i class="fas fa-shirt text-4xl mb-3 opacity-50"></i>
					<p>Incarcare haine...</p>
				</div>

				<div v-else class="space-y-2.5 max-h-[65vh] overflow-y-auto custom-scrollbar pr-2">
					<div v-for="category in clothingCategories.filter(c => c.items.length > 0)" :key="category.id"
						class="w-full">
						<button @click="expandedCategory = expandedCategory === category.id ? null : category.id"
							:class="[
								'w-full transition-all duration-300 py-3 px-4 font-montserrat font-bold text-white uppercase text-xs flex items-center justify-between shadow-lg relative overflow-hidden group',
								expandedCategory === category.id
									? 'bg-black/20  border-2 border-white/30'
									: 'bg-black/10 border border-white/10 hover:bg-white/8 hover:border-white/20'
							]" style="border-radius: 2px;">
							<div class="flex items-center gap-3 z-10">
								<div :class="['w-8 h-8 flex items-center justify-center transition-all', expandedCategory === category.id ? 'bg-[#cf1935]' : 'bg-black/20']"
									style="border-radius: 2px;">
									<i :class="getCategoryIcon(category.id)" class="text-white text-sm"></i>
								</div>
								<div class="flex flex-col items-start">
									<span class="leading-none">{{ category.name }}</span>
									<span class="text-[9px] text-white/50 font-normal mt-0.5">{{ category.items.length
									}} articole</span>
								</div>
							</div>
							<i
								:class="['fas transition-transform duration-300 z-10 text-sm', expandedCategory === category.id ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
						</button>

						<transition enter-active-class="transition-all duration-300 ease-out"
							enter-from-class="opacity-0 max-h-0" enter-to-class="opacity-100 max-h-[800px]"
							leave-active-class="transition-all duration-200 ease-in"
							leave-from-class="opacity-100 max-h-[800px]" leave-to-class="opacity-0 max-h-0">
							<div v-if="expandedCategory === category.id"
								class="mt-2 space-y-2.5 max-h-[600px] overflow-y-auto custom-scrollbar pr-1">
								<div v-for="item in category.items" :key="item.id + '-' + item.isProp"
									class="bg-black/20  border border-white/10 p-3.5 shadow-md hover:bg-white/8 hover:border-white/20 hover:shadow-xl transition-all duration-300 group/item"
									style="border-radius: 2px;">
									<div class="flex items-center justify-between mb-3 pb-2.5 border-b border-white/10">
										<div class="flex items-center gap-2.5">
											<div class="w-1.5 h-8 bg-[#cf1935]"></div>
											<div>
												<label
													class="text-white font-montserrat font-extrabold text-xs uppercase tracking-wider block leading-none">
													{{ item.name }}
												</label>
												<span class="text-[9px] text-white/40 font-normal mt-1 block">ID: {{
													item.id }}</span>
											</div>
										</div>
										<div class="flex gap-1.5">
											<button @click="updateUiDrawable(item, item.ui_drawable - 1)"
												class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
												style="border-radius: 2px;">
												<i class="fas fa-minus text-[9px] text-white"></i>
											</button>
											<button @click="updateUiDrawable(item, item.ui_drawable + 1)"
												class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
												style="border-radius: 2px;">
												<i class="fas fa-plus text-[9px] text-white"></i>
											</button>
										</div>
									</div>

									<div class="grid grid-cols-2 gap-3">
										<div class="space-y-1.5">
											<div class="flex items-center justify-between">
												<span
													class="text-white/60 text-[9px] font-montserrat uppercase tracking-wider font-semibold">Model</span>
												<span
													class="text-white text-xs font-montserrat font-bold bg-black/20 px-2 py-0.5"
													style="border-radius: 2px;">{{ item.ui_drawable }}</span>
											</div>
											<div class="bg-black/30 p-2 border border-white/5"
												style="border-radius: 2px;">
												<div class="text-center mb-1.5">
													<span class="text-white text-lg font-bold font-montserrat">{{
														item.ui_drawable }}</span>
													<span class="text-white/40 text-xs font-montserrat"> / {{
														item.ui_max_drawable }}</span>
													<div
														class="text-white text-[9px] font-bold font-montserrat mt-1 uppercase">
														Raw ID: {{ item.current_drawable }}</div>
												</div>
												<div class="flex items-center gap-1.5">
													<button @click="updateUiDrawable(item, item.ui_drawable - 1)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-left text-white text-[8px]"></i>
													</button>
													<input v-model.number="item.ui_drawable"
															@change="updateUiDrawable(item, item.ui_drawable)" type="range"
														:min="1" :max="item.ui_max_drawable"
														class="flex-1 range-custom">
													<button @click="updateUiDrawable(item, item.ui_drawable + 1)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-right text-white text-[8px]"></i>
													</button>
												</div>
											</div>
										</div>

										<div class="space-y-1.5">
											<div class="flex items-center justify-between">
												<span
													class="text-white/60 text-[9px] font-montserrat uppercase tracking-wider font-semibold">Textura</span>
												<span
													class="text-white text-xs font-montserrat font-bold bg-black/20 px-2 py-0.5"
													style="border-radius: 2px;">{{ item.current_texture }}</span>
											</div>
											<div class="bg-black/30 p-2 border border-white/5"
												style="border-radius: 2px;">
												<div class="text-center mb-1.5">
													<span class="text-white text-lg font-bold font-montserrat">{{
														item.current_texture }}</span>
													<span class="text-white/40 text-xs font-montserrat"> / {{
														item.max_texture }}</span>
												</div>
												<div class="flex items-center gap-1.5">
													<button
														@click="item.current_texture = Math.max(item.isProp ? -1 : 0, item.current_texture - 1); updateClothingItem(item)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-left text-white text-[8px]"></i>
													</button>
													<input v-model.number="item.current_texture"
														@change="updateClothingItem(item)" type="range"
														:min="item.isProp ? -1 : 0" :max="item.max_texture"
														class="flex-1 range-custom">
													<button
														@click="item.current_texture = Math.min(item.max_texture, item.current_texture + 1); updateClothingItem(item)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-right text-white text-[8px]"></i>
													</button>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</transition>
					</div>
				</div>

				<div class="flex gap-3 mt-6 w-full">
					<button @click="cancelChanges"
						class="flex-1 px-8 !rounded-xl py-3 bg-white/15 font-montserrat border-t-2 hover:border-t-4 transition-all border-t-[#ffffff2e] text-white hover:opacity-80 flex items-center justify-center"
						style="border-radius: 2px;">
						<span class="uppercase font-extrabold">ANULEAZA</span>
					</button>
					<button @click="confirmPurchase"
						class="flex-1 !rounded-xl px-8 py-3 border-t-2 hover:border-t-4 transition-all border-t-[#8b1224] bg-[#cf1935] font-montserrat font-extrabold text-white hover:opacity-80 uppercase"
						style="border-radius: 2px;">
						CUMPARA - ${{ totalCost }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const mp = window.mp;

const visible = ref(false);
const expandedCategory = ref(null);
const gender = ref('male');
const isFree = ref(false);
const visibleWhitelists = ref([]);

const myCash = ref(0);
const purchaseError = ref('');

// Outfits State
const outfits = ref([]);
const showOutfitsView = ref(false);
const newOutfitName = ref('');

const CLOTHING_CONFIG = {
	// Component 11: Tops
	// 'false-11': {
	// 	ranges: [
	// 		{ start: 612, end: 9999 }, // Public item
	// 	]
	// },'false-4': {
	// 	ranges: [
	// 		{ start: 234, end: 9999 }, // Public item
	// 	]
	// },'false-6': {
	// 	ranges: [
	// 		{ start: 163, end: 9999 }, // Public item
	// 	]
	// },'false-5': {
	// 	ranges: [
	// 		{ start: 118, end: 9999 }, // Public item
	// 	]
	// },'false-7': {
	// 	ranges: [
	// 		{ start: 203, end: 9999 }, // Public item
	// 	]
	// }
};

const PROP_CONFIG = {
	// 'false-1' : {  // Glasses
	// 	ranges: [
	// 		{ start: 59, end: 9999 }, // Public item
	// 	]
	// },'false-6' : { // Watches
	// 	ranges: [
	// 		{ start: 49, end: 9999 }, // Public item
	// 	]
	// },
	// 'false-0' : { // Hats
	// 	ranges: [
	// 		{ start: 247, end: 9999 }, // Public item
	// 	]
	// }
}

function getValidIds(isProp, id, maxDrawable, activeWhitelists = []) {
	const configKey = `${!!isProp}-${id}`;
	const config = CLOTHING_CONFIG[configKey];

	if (!config) {
		const ids = [];
		for (let i = (isProp ? -1 : 0); i <= maxDrawable; i++) {
			ids.push(i);
		}
		return ids;
	}

	const validIds = [];
	config.ranges.forEach(range => {
		if (range.whitelist && (!activeWhitelists || !activeWhitelists.includes(range.whitelist))) {
			return;
		}

		for (let i = range.start; i <= range.end; i++) {
			if (i <= maxDrawable) {
				validIds.push(i);
			}
		}
	});

	// Sort IDs to ensure sequential UI makes sense in ascending order
	return validIds.sort((a, b) => a - b);
}

function getDisplayId(rawId, validIds) {
	const index = validIds.indexOf(rawId);
	return index !== -1 ? index + 1 : 1; // 1-based display
}

function getRawId(displayId, validIds) {
	const index = Math.max(0, Math.min(displayId - 1, validIds.length - 1));
	return validIds[index];
}

// Clothing data from client
const clothingData = ref([]);
const originalClothingData = ref([]);

const clothingCategories = ref([
	{ id: 'masks', name: 'MASCA', items: [] },
	{ id: 'tops', name: 'HAINE SUS', items: [] },
	{ id: 'bottoms', name: 'PANTALONI', items: [] },
	{ id: 'shoes', name: 'INCALTAMINTE', items: [] },
	{ id: 'accessories', name: 'ACCESORII', items: [] },
	{ id: 'hats', name: 'PALARII & CASCI', items: [] },
	{ id: 'glasses', name: 'OCHELARI', items: [] },
	{ id: 'extras', name: 'EXTRA', items: [] }
]);

const totalCost = computed(() => {
	if (isFree.value) return 0;

	let cost = 0;
	let changes = 0;

	clothingData.value.forEach((item, index) => {
		const original = originalClothingData.value[index];
		if (original && (item.current_drawable !== original.current_drawable ||
			item.current_texture !== original.current_texture)) {
			changes++;
		}
	});

	// $15 per changed item
	cost = changes * 15;

	return cost;
});

function getCategoryIcon(categoryId) {
	const icons = {
		masks: 'fas fa-mask',
		tops: 'fas fa-tshirt',
		bottoms: 'fas fa-socks',
		shoes: 'fas fa-shoe-prints',
		accessories: 'fas fa-ring',
		hats: 'fas fa-hat-cowboy',
		glasses: 'fas fa-glasses',
		extras: 'fas fa-plus-circle'
	};
	return icons[categoryId] || 'fas fa-tshirt';
}

function organizeClothing() {
	console.log(`[Shop] Organizing clothing for ${clothingData.value.length} items.`);
	// Reset categories
	clothingCategories.value.forEach(cat => (cat.items = []));

	clothingData.value.forEach(item => {
		let category = null;
		let name = '';

		if (item.isProp) {
			// Props: 0: Hat, 1: Glasses, 2: Ears, 6: Watches, 7: Bracelets
			if (item.id === 0) {
				category = clothingCategories.value.find(c => c.id === 'hats');
				name = 'PALARIE/CASCA';
			} else if (item.id === 1) {
				category = clothingCategories.value.find(c => c.id === 'glasses');
				name = 'OCHELARI';
			} else if (item.id === 2 || item.id === 6 || item.id === 7) {
				category = clothingCategories.value.find(c => c.id === 'accessories');
				name = item.id === 2 ? 'CERCEI' : item.id === 6 ? 'CEAS' : 'BRATARA';
			}
		} else {
			// Components: 1: Masks, 3: Torso, 4: Pants, 5: Bag, 6: Shoes, 7: Accessories, 8: Undershirt, 9: Body Armor, 10: Decals, 11: Tops
			if (item.id === 1) {
				category = clothingCategories.value.find(c => c.id === 'masks');
				name = 'MASCA';
			} else if (item.id === 11 || item.id === 3) {
				category = clothingCategories.value.find(c => c.id === 'tops');
				name = item.id === 11 ? 'BLUZA/HAINA' : 'MAINI';
			} else if (item.id === 4) {
				category = clothingCategories.value.find(c => c.id === 'bottoms');
				name = 'PANTALONI';
			} else if (item.id === 6) {
				category = clothingCategories.value.find(c => c.id === 'shoes');
				name = 'INCALTAMINTE';
			} else if (item.id === 8) {
				category = clothingCategories.value.find(c => c.id === 'tops');
				name = 'TRICOU';
			} else if (item.id === 5 || item.id === 7) {
				category = clothingCategories.value.find(c => c.id === 'accessories');
				name = item.id === 5 ? 'GEANTA' : 'ACCESORII';
			} else if (item.id === 9 || item.id === 10) {
				category = clothingCategories.value.find(c => c.id === 'extras');
				name = item.id === 9 ? 'VESTA' : 'EMBLEME';
			}
		}

		if (category) {
			item.name = name;

			// Initialize UI mapping
			const activeWhitelists = Array.isArray(visibleWhitelists.value) ? visibleWhitelists.value : [];
			item.valid_ids = getValidIds(item.isProp, item.id, item.max_drawable, activeWhitelists);

			// Snap current_drawable to valid range if configured and current is invalid
			const configKey = `${!!item.isProp}-${item.id}`;
			if (CLOTHING_CONFIG[configKey]) {
				if (!item.valid_ids.includes(item.current_drawable)) {
					item.current_drawable = item.valid_ids[0] || (item.isProp ? -1 : 0);
					updateClothingItem(item);
				}
			}

			item.ui_drawable = getDisplayId(item.current_drawable, item.valid_ids) || 1;
			item.ui_max_drawable = Math.max(1, item.valid_ids.length);

			console.log(`[Shop] Item ${name} (ID ${item.id}): UI ${item.ui_drawable}/${item.ui_max_drawable}, Raw ${item.current_drawable}`);
			category.items.push(item);
		}
	});

	// Set first non-empty category as expanded
	const firstCategory = clothingCategories.value.find(c => c.items.length > 0);
	if (firstCategory) {
		expandedCategory.value = firstCategory.id;
	}
}

function updateClothingItem(item) {
	if (mp) {
		if (item.isProp) {
			mp.trigger('shop:updateProp', item.id, item.current_drawable, item.current_texture);
		} else {
			mp.trigger('shop:updateComponent', item.id, item.current_drawable, item.current_texture);
		}
	}
}

function updateUiDrawable(item, newValue) {
	const val = parseInt(newValue) || 1;
	item.ui_drawable = Math.max(1, Math.min(item.ui_max_drawable, val));
	item.current_drawable = getRawId(item.ui_drawable, item.valid_ids);
	console.log(`[Shop] updateUiDrawable: ${newValue} -> UI ${item.ui_drawable}, Raw ${item.current_drawable}`);
	if (mp) mp.trigger('shop:refreshTextureCount', item.id, item.isProp, item.current_drawable);
	updateClothingItem(item);
}

const handleWheelOnCharacter = (e) => {
	if (e.ctrlKey && visible.value) {
		e.preventDefault();
		const delta = e.deltaY > 0 ? 1 : -1;
		if (mp) mp.trigger('zoomCamera', delta);
	}
};

// Mouse drag rotation and camera movement
const isDragging = ref(false);
const lastMouseX = ref(0);
const lastMouseY = ref(0);

const handleMouseDown = (e) => {
	if (e.button === 0 && visible.value) { // Left click
		const target = e.target;
		if (target.tagName === 'INPUT' ||
			target.tagName === 'BUTTON' ||
			target.closest('.bg-gradient-to-l')) {
			return;
		}
		isDragging.value = true;
		lastMouseX.value = e.clientX;
		lastMouseY.value = e.clientY;
	}
};

const handleMouseMove = (e) => {
	if (isDragging.value && visible.value) {
		const deltaX = e.clientX - lastMouseX.value;
		const deltaY = e.clientY - lastMouseY.value;
		lastMouseX.value = e.clientX;
		lastMouseY.value = e.clientY;

		if (mp) {
			if (Math.abs(deltaX) > 1) {
				mp.trigger('rotateCamera', -deltaX);
			}
			if (Math.abs(deltaY) > 1) {
				mp.trigger('adjustCameraHeight', deltaY);
			}
		}
	}
};

const handleMouseUp = () => {
	if (!visible.value) return;
	isDragging.value = false;
};

onMounted(() => {
	window.addEventListener('wheel', handleWheelOnCharacter, { passive: false });
	window.addEventListener('mousedown', handleMouseDown);
	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);
});

function cancelChanges() {
	if (mp) mp.trigger('clothingCanceled');
	visible.value = false;
}

// Outfits CRUD
function saveOutfit() {
	if (!newOutfitName.value.trim()) return;
	if (mp) mp.trigger('outfits:save', newOutfitName.value);
	newOutfitName.value = '';
}

function deleteOutfit(name) {
	if (mp) mp.trigger('outfits:delete', name);
}

function applyOutfit(outfit) {
	if (mp) mp.trigger('outfits:apply', JSON.stringify(outfit));
}

function confirmPurchase() {
	const purchaseData = [];

	clothingData.value.forEach((item, index) => {
		const original = originalClothingData.value[index];
		if (original && (item.current_drawable !== original.current_drawable ||
			item.current_texture !== original.current_texture)) {
			if (item.isProp) {
				purchaseData.push({
					isProp: true,
					propId: item.id,
					drawable: item.current_drawable,
					texture: item.current_texture
				});
			} else {
				purchaseData.push({
					isProp: false,
					componentId: item.id,
					drawable: item.current_drawable,
					texture: item.current_texture
				});
			}
		}
	});

	if (!isFree.value && totalCost.value > myCash.value) {
		purchaseError.value = `Fonduri insuficiente! Ai nevoie de $${totalCost.value}, dar ai doar $${myCash.value}.`;
		setTimeout(() => purchaseError.value = '', 5000);
		return;
	}

	if (mp) mp.trigger('shop:buyClothing', totalCost.value, JSON.stringify(purchaseData));
	visible.value = false;
	showOutfitsView.value = false;
}

// Show function called from client
if (mp) {
	mp.events.add('showClothing', (shouldCostMoney, clothingDataJson, genderStr, visibleWhitelistsJson, cash) => {
		isFree.value = !shouldCostMoney;
		gender.value = genderStr;
		myCash.value = cash || 0;
		visibleWhitelists.value = visibleWhitelistsJson ? JSON.parse(visibleWhitelistsJson) : [];

		const data = JSON.parse(clothingDataJson);
		clothingData.value = data;

		originalClothingData.value = JSON.parse(JSON.stringify(data));

		organizeClothing();
		visible.value = true;

		// Fetch outfits on open
		mp.trigger('outfits:fetch');
	});

	mp.events.add('outfits:set', (outfitsJson) => {
		outfits.value = JSON.parse(outfitsJson);
	});

	mp.events.add('outfits:applied', (updatedClothingJson) => {
		const updatedData = JSON.parse(updatedClothingJson);

		clothingData.value.forEach(item => {
			const newData = updatedData.find(d => d.isProp === item.isProp && d.id === item.id);
			if (newData) {
				item.current_drawable = newData.current_drawable;
				item.current_texture = newData.current_texture;
				item.max_texture = newData.max_texture;
				item.ui_drawable = getDisplayId(item.current_drawable, item.valid_ids) || 1;
			}
		});
	});

	mp.events.add('updateMaxTexture', (itemId, isProp, newMaxTexture, forDrawable) => {
		const item = clothingData.value.find(i => i.isProp === isProp && i.id === itemId);
		if (item && Number(item.current_drawable) === Number(forDrawable)) {
			item.max_texture = newMaxTexture;
			if (item.current_texture > newMaxTexture) {
				item.current_texture = 0;
			}
		}

		clothingCategories.value.forEach((category) => {
			const catItem = category.items.find(i => i.isProp === isProp && i.id === itemId);
			if (catItem && Number(catItem.current_drawable) === Number(forDrawable)) {
				catItem.max_texture = newMaxTexture;
				if (catItem.current_texture > newMaxTexture) {
					catItem.current_texture = 0;
				}
			}
		});
	});
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
	width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
	background: rgba(255, 255, 255, 0.05);
	border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
	background: rgba(255, 50, 81, 0.5);
	border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background: rgba(255, 50, 81, 0.8);
}

input[type="range"].range-custom {
	-webkit-appearance: none;
	appearance: none;
	background: #4a0e18;
	cursor: pointer;
	height: 4px;
	border-radius: 3px;
}

input[type="range"].range-custom::-webkit-slider-track {
	background: #4a0e18;
	height: 4px;
	border-radius: 3px;
}

input[type="range"].range-custom::-webkit-slider-thumb {
	-webkit-appearance: none;
	appearance: none;
	background: #ff3251;
	height: 14px;
	width: 14px;
	border-radius: 2px;
	border: none;
	margin-top: -5px;
	transition: all 0.15s;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

input[type="range"].range-custom::-webkit-slider-thumb:hover {
	background: #ff4565;
	box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"].range-custom::-webkit-slider-thumb:active {
	background: #ff1744;
	transform: scale(0.95);
}
</style>