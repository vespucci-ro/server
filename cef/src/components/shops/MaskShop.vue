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
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">MASTI CARACTER</span>

				<div v-if="!mp || clothingCategories.every(cat => cat.items.length === 0)"
					class="text-white/60 text-center py-12 font-montserrat">
					<i class="fas fa-mask text-4xl mb-3 opacity-50"></i>
					<p>Incarcare masti...</p>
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
								<template v-if="category.id === 'features'">
									<div class="bg-black/20 border border-white/10 p-3.5 shadow-xl transition-all duration-300" style="border-radius: 2px;">
										<div class="flex gap-1.5 mb-3">
											<button @click="featureTab = 'nose'"
												:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'nose' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Nas & Buze</button>
											<button @click="featureTab = 'cheeks'"
												:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'cheeks' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Obraji</button>
											<button @click="featureTab = 'chin'"
												:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'chin' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Barbie</button>
										</div>

										<div v-if="featureTab === 'nose'" class="space-y-2">
											<div v-for="(slider) in noseLipsSliders" :key="'nl-'+slider.id" class="mb-2">
												<div class="flex justify-between items-center mb-1">
													<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{ slider.label }}</label>
													<span class="text-white text-xs font-montserrat font-bold">{{ features[slider.id] }}</span>
												</div>
												<div class="flex items-center gap-1.5">
													<button @click="features[slider.id] = Math.max(0, features[slider.id] - 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-left text-white text-[9px]"></i></button>
													<input v-model.number="features[slider.id]" @change="updateFeature(slider.id, features[slider.id])" type="range" min="0" max="50" class="flex-1 range-custom">
													<button @click="features[slider.id] = Math.min(50, features[slider.id] + 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-right text-white text-[9px]"></i></button>
												</div>
											</div>
										</div>

										<div v-if="featureTab === 'cheeks'" class="space-y-2">
											<div v-for="(slider) in cheeksSliders" :key="'ck-'+slider.id" class="mb-2">
												<div class="flex justify-between items-center mb-1">
													<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{ slider.label }}</label>
													<span class="text-white text-xs font-montserrat font-bold">{{ features[slider.id] }}</span>
												</div>
												<div class="flex items-center gap-1.5">
													<button @click="features[slider.id] = Math.max(0, features[slider.id] - 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-left text-white text-[9px]"></i></button>
													<input v-model.number="features[slider.id]" @change="updateFeature(slider.id, features[slider.id])" type="range" min="0" max="50" class="flex-1 range-custom">
													<button @click="features[slider.id] = Math.min(50, features[slider.id] + 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-right text-white text-[9px]"></i></button>
												</div>
											</div>
										</div>

										<div v-if="featureTab === 'chin'" class="space-y-2">
											<div v-for="(slider) in lowerFaceSliders" :key="'lf-'+slider.id" class="mb-2">
												<div class="flex justify-between items-center mb-1">
													<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{ slider.label }}</label>
													<span class="text-white text-xs font-montserrat font-bold">{{ features[slider.id] }}</span>
												</div>
												<div class="flex items-center gap-1.5">
													<button @click="features[slider.id] = Math.max(0, features[slider.id] - 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-left text-white text-[9px]"></i></button>
													<input v-model.number="features[slider.id]" @change="updateFeature(slider.id, features[slider.id])" type="range" min="0" max="50" class="flex-1 range-custom">
													<button @click="features[slider.id] = Math.min(50, features[slider.id] + 1); updateFeature(slider.id, features[slider.id])" class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all"><i class="fas fa-chevron-right text-white text-[9px]"></i></button>
												</div>
											</div>
										</div>
									</div>
								</template>
								<template v-else>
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
												<button
													@click="item.current_drawable = Math.max(item.isProp ? -1 : 0, item.current_drawable - 1); updateClothingItem(item)"
													class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
													style="border-radius: 2px;">
													<i class="fas fa-minus text-[9px] text-white"></i>
												</button>
												<button
													@click="item.current_drawable = Math.min(item.max_drawable, item.current_drawable + 1); updateClothingItem(item)"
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
														style="border-radius: 2px;">{{ item.current_drawable }}</span>
												</div>
												<div class="bg-black/30 p-2 border border-white/5"
													style="border-radius: 2px;">
													<div class="text-center mb-1.5">
														<span class="text-white text-lg font-bold font-montserrat">{{
															item.current_drawable }}</span>
														<span class="text-white/40 text-xs font-montserrat"> / {{
															item.max_drawable }}</span>
													</div>
													<div class="flex items-center gap-1.5">
														<button
															@click="item.current_drawable = Math.max(item.isProp ? -1 : 0, item.current_drawable - 1); updateClothingItem(item)"
															class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
															style="border-radius: 2px;">
															<i class="fas fa-chevron-left text-white text-[8px]"></i>
														</button>
														<input v-model.number="item.current_drawable"
													@change="updateClothingItem(item)" type="range"
															:min="item.isProp ? -1 : 0" :max="item.max_drawable"
															class="flex-1 range-custom">
														<button
															@click="item.current_drawable = Math.min(item.max_drawable, item.current_drawable + 1); updateClothingItem(item)"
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
								</template>
							</div>
						</transition>
					</div>
				</div>

				<div class="flex gap-3 mt-6 w-full">
					<button @click="cancelChanges"
						class="flex-1 px-8 py-3 bg-white/15 font-montserrat border-t-2 hover:border-t-4 transition-all border-t-[#ffffff2e] text-white hover:opacity-80 flex items-center justify-center"
						style="border-radius: 2px;">
						<span class="uppercase font-extrabold">ANULEAZA</span>
					</button>
					<button @click="confirmPurchase"
						class="flex-1 px-8 py-3 border-t-2 hover:border-t-4 transition-all border-t-[#8b1224] bg-[#cf1935] font-montserrat font-extrabold text-white hover:opacity-80 uppercase"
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

const myCash = ref(0);
const purchaseError = ref('');

const featureTab = ref('nose');
const features = ref(Array(20).fill(25));
const originalFeatures = ref(Array(20).fill(25));
const lastPreviewDrawable = ref({});

const noseLipsSliders = ref([
	{ label: 'Latime Nas', key: 'noseWidth', id: 0 },
	{ label: 'Inaltime Nas', key: 'noseHeight', id: 1 },
	{ label: 'Lungime Nas', key: 'noseLength', id: 2 },
	{ label: 'Punte Nas', key: 'noseBridge', id: 3 },
	{ label: 'Varf Nas', key: 'noseTip', id: 4 },
	{ label: 'Torsiune Nas', key: 'noseShift', id: 5 },
	{ label: 'Deschidere Ochi', key: 'eyes', id: 11 },
	{ label: 'Grosime Buze', key: 'lips', id: 12 }
]);
const cheeksSliders = ref([
	{ label: 'Inaltime Pometi', key: 'cheekHeight', id: 8 },
	{ label: 'Latime Pometi', key: 'cheekWidth', id: 9 },
	{ label: 'Latime Obraji', key: 'cheeksWidth', id: 10 }
]);
const lowerFaceSliders = ref([
	{ label: 'Latime Maxilar', key: 'jawWidth', id: 13 },
	{ label: 'Lungime Maxilar', key: 'jawLength', id: 14 },
	{ label: 'Inaltime Barbie', key: 'chinHeight', id: 15 },
	{ label: 'Lungime Barbie', key: 'chinLength', id: 16 },
	{ label: 'Latime Barbie', key: 'chinWidth', id: 17 },
	{ label: 'Gaura Barbie', key: 'chinHole', id: 18 },
	{ label: 'Grosime Gat', key: 'neck', id: 19 }
]);

const clothingData = ref([]);
const originalClothingData = ref([]);

const clothingCategories = ref([
	{ id: 'masks', name: 'MASTI', items: [] },
	{ id: 'features', name: 'TRASATURI FATA', items: [] }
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
	cost = changes * 15;
	return cost;
});

function getCategoryIcon(categoryId) {
	if (categoryId === 'features') return 'fas fa-head-side';
	return 'fas fa-mask';
}

function organizeClothing() {
	clothingCategories.value[0].items = [];

	clothingData.value.forEach(item => {
		let category = null;
		let name = '';

		if (!item.isProp && item.id === 1) {
			category = clothingCategories.value[0];
			name = 'MASCA';
		}

		if (category) {
			item.name = name;
			category.items.push(item);
		}
	});

	// Add dummy item to features tab to avoid being filtered out
	clothingCategories.value[1].items = [{ fake: true }];

	if (clothingCategories.value[0].items.length > 0) {
		expandedCategory.value = 'masks';
	}
}

function updateFeature(index, val) {
	if (mp) {
		const featureVal = (val - 25) / 25;
		mp.trigger('shop:updateFeature', index, featureVal);
	}
}

function updateClothingItem(item) {
	const drawableKey = `${item.isProp}-${item.id}`;
	const previousDrawable = lastPreviewDrawable.value[drawableKey];
	if (previousDrawable !== item.current_drawable && mp) {
		mp.trigger('shop:refreshTextureCount', item.id, item.isProp, item.current_drawable);
		lastPreviewDrawable.value[drawableKey] = item.current_drawable;
	}

	if (mp) {
		if (item.isProp) {
			mp.trigger('shop:updateProp', item.id, item.current_drawable, item.current_texture);
		} else {
			mp.trigger('shop:updateComponent', item.id, item.current_drawable, item.current_texture);
		}
	}
}

const handleWheelOnCharacter = (e) => {
	if (e.ctrlKey && visible.value) {
		e.preventDefault();
		const delta = e.deltaY > 0 ? 1 : -1;
		if (mp) mp.trigger('zoomCamera', delta);
	}
};

const isDragging = ref(false);
const lastMouseX = ref(0);
const lastMouseY = ref(0);

const handleMouseDown = (e) => {
	if (e.button === 0 && visible.value) {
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
	if (mp) mp.trigger('maskShopCanceled');
	visible.value = false;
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

	let featuresChanged = false;
	for (let i = 0; i < 20; i++) {
		if (features.value[i] !== originalFeatures.value[i]) {
			featuresChanged = true;
			break;
		}
	}

	if (!isFree.value && totalCost.value > myCash.value) {
		purchaseError.value = `Fonduri insuficiente! Ai nevoie de $${totalCost.value}, dar ai doar $${myCash.value}.`;
		setTimeout(() => purchaseError.value = '', 5000);
		return;
	}

	if (mp) mp.trigger('shop:buyMasks', totalCost.value, JSON.stringify(purchaseData), featuresChanged ? JSON.stringify(features.value) : null);
	visible.value = false;
}

onMounted(() => {
	window.addEventListener('wheel', handleWheelOnCharacter, { passive: false });
	window.addEventListener('mousedown', handleMouseDown);
	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);

	if (mp) {
		mp.events.add('showMasks', (shouldCostMoney, clothingDataJson, genderStr, featuresDataJson, cash) => {
			isFree.value = !shouldCostMoney;
			gender.value = genderStr;
			myCash.value = cash || 0;

			if (featuresDataJson) {
				const parsedFeatures = JSON.parse(featuresDataJson);
				features.value = [...parsedFeatures];
				originalFeatures.value = [...parsedFeatures];
			}

			if (clothingDataJson) {
				const data = JSON.parse(clothingDataJson);
				clothingData.value = data;
				lastPreviewDrawable.value = {};
				data.forEach((item) => {
					lastPreviewDrawable.value[`${item.isProp}-${item.id}`] = item.current_drawable;
				});

				originalClothingData.value = JSON.parse(JSON.stringify(data));

				organizeClothing();
				visible.value = true;
			}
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
});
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
