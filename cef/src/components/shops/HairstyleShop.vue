<template>
	<div v-if="visible"
		class="w-screen h-screen flex flex-row justify-between fixed top-0 left-0 bg-radient-circle-c to-100% from-80% from-transparent to-black">
		<!-- Right side -->
		<div class="w-full bg-blue-500/0 h-full flex gap-2 flex-col items-end justify-center pr-24">
			<transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 -translate-y-4" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-4">
				<div v-if="purchaseError" class="absolute top-10 left-1/2 -translate-x-1/2 bg-[#cf1935] text-white px-6 py-3 rounded-lg shadow-2xl z-50 font-montserrat font-bold flex items-center gap-3">
					<i class="fas fa-exclamation-circle text-lg"></i>
					{{ purchaseError }}
				</div>
			</transition>
			<div class="w-full max-w-md">
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">COAFURA & STIL</span>

				<div class="space-y-2.5">
					<div v-for="category in hairstyleCategories" :key="category.id" class="w-full">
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
									<i :class="category.icon" class="text-white text-sm"></i>
								</div>
								<div class="flex flex-col items-start">
									<span class="leading-none">{{ category.name }}</span>
									<span class="text-[9px] text-white/50 font-normal mt-0.5">{{ category.items.length
									}} optiuni</span>
								</div>
							</div>
							<i
								:class="['fas transition-transform duration-300 z-10 text-sm', expandedCategory === category.id ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
						</button>

						<!-- Dropdown Content -->
						<transition enter-active-class="transition-all duration-300 ease-out"
							enter-from-class="opacity-0 max-h-0" enter-to-class="opacity-100 max-h-[2000px]"
							leave-active-class="transition-all duration-200 ease-in"
							leave-from-class="opacity-100 max-h-[2000px]" leave-to-class="opacity-0 max-h-0">
							<div v-if="expandedCategory === category.id" class="mt-2 space-y-2.5 overflow-hidden">
								<div v-for="item in category.items" :key="item.id"
									class="bg-black/20  border border-white/10 p-3.5 shadow-md hover:bg-white/8 hover:border-white/20 hover:shadow-xl transition-all duration-300 group/item"
									style="border-radius: 2px;">
									<!-- Header -->
									<div class="flex items-center justify-between mb-3 pb-2.5 border-b border-white/10">
										<div class="flex items-center gap-2.5">
											<div class="w-1.5 h-8 bg-[#cf1935]"></div>
											<div>
												<label
													class="text-white font-montserrat font-extrabold text-xs uppercase tracking-wider block leading-none">
													{{ item.name }}
												</label>
												<span class="text-[9px] text-white/40 font-normal mt-1 block">{{
													item.description }}</span>
											</div>
										</div>
										<div v-if="!item.isColor" class="flex gap-1.5">
											<button @click="changeItemValue(item, -1)"
												class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
												style="border-radius: 2px;">
												<i class="fas fa-minus text-[9px] text-white"></i>
											</button>
											<button @click="changeItemValue(item, 1)"
												class="w-7 h-7 bg-black/20 hover:bg-[#cf1935] border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110"
												style="border-radius: 2px;">
												<i class="fas fa-plus text-[9px] text-white"></i>
											</button>
										</div>
									</div>

									<!-- Controls Grid -->
									<div v-if="!item.isColor">
										<!-- Style Control -->
										<div class="space-y-1.5">
											<div class="flex items-center justify-between">
												<span
													class="text-white/60 text-[9px] font-montserrat uppercase tracking-wider font-semibold">{{
														item.valueLabel || 'Valoare' }}</span>
												<span
													class="text-white text-xs font-montserrat font-bold bg-black/20 px-2 py-0.5"
													style="border-radius: 2px;">{{ item.currentValue }}</span>
											</div>
											<div class="bg-black/30 p-2 border border-white/5"
												style="border-radius: 2px;">
												<div class="text-center mb-1.5">
													<span class="text-white text-lg font-bold font-montserrat">{{
														item.currentValue }}</span>
													<span class="text-white/40 text-xs font-montserrat"> / {{
														item.maxValue }}</span>
												</div>
												<div class="flex items-center gap-1.5">
													<button @click="changeItemValue(item, -1)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-left text-white text-[8px]"></i>
													</button>
													<input v-model.number="item.currentValue"
														@input="onItemValueChange(item)" type="range"
														:min="item.minValue || 0" :max="item.maxValue"
														:step="item.step || 1" class="flex-1 range-custom">
													<button @click="changeItemValue(item, 1)"
														class="w-6 h-6 bg-black/20 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
														style="border-radius: 2px;">
														<i class="fas fa-chevron-right text-white text-[8px]"></i>
													</button>
												</div>
											</div>
										</div>
									</div>

									<!-- Color Grid -->
									<div v-else class="grid grid-cols-8 gap-2">
										<button v-for="color in hairColors" :key="color.id"
											@click="changeColor(item, color.id)"
											:class="item.currentValue === color.id ? 'ring-2 ring-white scale-110' : ''"
											class="w-8 h-8 border-2 border-white/20 hover:scale-110 transition-transform"
											:style="{ backgroundColor: color.hex, borderRadius: '2px' }"></button>
									</div>
								</div>
							</div>
						</transition>
					</div>
				</div>

				<!-- Action Buttons -->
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
import { ref, computed } from 'vue';

const mp = window.mp;

const visible = ref(false);
const expandedCategory = ref('hair');
const gender = ref('male');
const isFree = ref(false);

const myCash = ref(0);
const purchaseError = ref('');

// Current state
const currentHair = ref({ drawable: 0, texture: 0 });
const currentHairColor = ref({ primary: 0, highlight: 0 });
const currentBeard = ref({ style: 255, opacity: 1.0, color: 0 });
const currentEyebrows = ref({ style: 0, opacity: 1.0, color: 0 });

// Max values
const maxHairDrawable = ref(20);
const maxHairTexture = ref(10);
const maxBeardStyle = ref(28);
const maxEyebrowsStyle = ref(33);

// Original state for cancel
const originalState = ref(null);

const hairColors = ref([
	{ hex: '#1c1f21', id: 0 },
	{ hex: '#272a2c', id: 1 },
	{ hex: '#312e2c', id: 2 },
	{ hex: '#35261c', id: 3 },
	{ hex: '#4b321f', id: 4 },
	{ hex: '#5c3b24', id: 5 },
	{ hex: '#6d4c35', id: 6 },
	{ hex: '#6b503b', id: 7 },
	{ hex: '#765c45', id: 8 },
	{ hex: '#7f684e', id: 9 },
	{ hex: '#99815d', id: 10 },
	{ hex: '#a79369', id: 11 },
	{ hex: '#bba063', id: 13 },
	{ hex: '#d6b97b', id: 14 },
	{ hex: '#dac38e', id: 15 },
	{ hex: '#9f7f59', id: 16 },
	{ hex: '#845039', id: 17 },
	{ hex: '#682b1f', id: 18 },
	{ hex: '#61120c', id: 19 },
	{ hex: '#640f0a', id: 20 },
	{ hex: '#7c140f', id: 21 },
	{ hex: '#a02e19', id: 22 },
	{ hex: '#b64b28', id: 23 },
	{ hex: '#a2502f', id: 24 },
	{ hex: '#aa4e2b', id: 25 },
	{ hex: '#626262', id: 26 },
	{ hex: '#808080', id: 27 },
	{ hex: '#aaaaaa', id: 28 },
	{ hex: '#c5c5c5', id: 29 },
	{ hex: '#463955', id: 30 }
]);

const hairstyleCategories = computed(() => {
	return [
		{
			id: 'hair',
			name: 'COAFURA',
			icon: 'fas fa-cut',
			items: [
				{
					id: 'hair_drawable',
					name: 'STIL PAR',
					description: 'Alege stilul parului',
					currentValue: currentHair.value.drawable,
					maxValue: maxHairDrawable.value,
					minValue: 0,
					valueLabel: 'Stil',
					isColor: false,
					updateFn: (val) => {
						currentHair.value.drawable = val;
						if (mp) mp.trigger('hairstyle:previewHair', val, currentHair.value.texture);
					}
				},
				{
					id: 'hair_texture',
					name: 'TEXTURA PAR',
					description: 'Varianta de textura',
					currentValue: currentHair.value.texture,
					maxValue: maxHairTexture.value,
					minValue: 0,
					valueLabel: 'Textura',
					isColor: false,
					updateFn: (val) => {
						currentHair.value.texture = val;
						if (mp) mp.trigger('hairstyle:previewHair', currentHair.value.drawable, val);
					}
				}
			]
		},
		{
			id: 'haircolor',
			name: 'CULOARE PAR',
			icon: 'fas fa-palette',
			items: [
				{
					id: 'hair_color',
					name: 'CULOARE PRINCIPALA',
					description: 'Culoarea parului',
					currentValue: currentHairColor.value.primary,
					isColor: true,
					updateFn: (val) => {
						currentHairColor.value.primary = val;
						if (mp) mp.trigger('hairstyle:previewHairColor', val, currentHairColor.value.highlight);
					}
				}
			]
		},
		{
			id: 'beard',
			name: 'BARBA',
			icon: 'fas fa-user-alt',
			items: [
				{
					id: 'beard_style',
					name: 'STIL BARBA',
					description: 'Alege stilul barbii',
					currentValue: currentBeard.value.style,
					maxValue: maxBeardStyle.value,
					minValue: 0,
					valueLabel: 'Stil',
					isColor: false,
					updateFn: (val) => {
						currentBeard.value.style = val;
						if (mp) mp.trigger('hairstyle:previewBeard', val, currentBeard.value.opacity, currentBeard.value.color);
					}
				},
				{
					id: 'beard_opacity',
					name: 'OPACITATE BARBA',
					description: 'Alege opacitatea barbii',
					currentValue: currentBeard.value.opacity,
					maxValue: 1.0,
					minValue: 0.0,
					step: 0.1,
					valueLabel: 'Opacitate',
					isColor: false,
					updateFn: (val) => {
						currentBeard.value.opacity = val;
						if (mp) mp.trigger('hairstyle:previewBeard', currentBeard.value.style, val, currentBeard.value.color);
					}
				},
				{
					id: 'beard_color',
					name: 'CULOARE BARBA',
					description: 'Culoarea barbii',
					currentValue: currentBeard.value.color,
					isColor: true,
					updateFn: (val) => {
						currentBeard.value.color = val;
						if (mp) mp.trigger('hairstyle:previewBeard', currentBeard.value.style, currentBeard.value.opacity, val);
					}
				}
			]
		},
		{
			id: 'eyebrows',
			name: 'SPRANCENE',
			icon: 'fas fa-eye',
			items: [
				{
					id: 'eyebrows_style',
					name: 'STIL SPRANCENE',
					description: 'Alege stilul sprancenelor',
					currentValue: currentEyebrows.value.style,
					maxValue: maxEyebrowsStyle.value,
					minValue: 0,
					valueLabel: 'Stil',
					isColor: false,
					updateFn: (val) => {
						currentEyebrows.value.style = val;
						if (mp) mp.trigger('hairstyle:previewEyebrows', val, currentEyebrows.value.opacity, currentEyebrows.value.color);
					}
				},
				{
					id: 'eyebrows_opacity',
					name: 'OPACITATE SPRANCENE',
					description: 'Alege opacitatea sprancenelor',
					currentValue: currentEyebrows.value.opacity,
					maxValue: 1.0,
					minValue: 0.0,
					step: 0.1,
					valueLabel: 'Opacitate',
					isColor: false,
					updateFn: (val) => {
						currentEyebrows.value.opacity = val;
						if (mp) mp.trigger('hairstyle:previewEyebrows', currentEyebrows.value.style, val, currentEyebrows.value.color);
					}
				},
				{
					id: 'eyebrows_color',
					name: 'CULOARE SPRANCENE',
					description: 'Culoarea sprancenelor',
					currentValue: currentEyebrows.value.color,
					isColor: true,
					updateFn: (val) => {
						currentEyebrows.value.color = val;
						if (mp) mp.trigger('hairstyle:previewEyebrows', currentEyebrows.value.style, currentEyebrows.value.opacity, val);
					}
				}
			]
		}
	];
});

const totalCost = computed(() => {
	let cost = 0;

	if (originalState.value) {
		if (currentHair.value.drawable !== originalState.value.hair.drawable ||
			currentHair.value.texture !== originalState.value.hair.texture) {
			cost += 50;
		}
		if (currentHairColor.value.primary !== originalState.value.hairColor.primary) {
			cost += 25;
		}
		if (currentBeard.value.style !== originalState.value.beard.style ||
			currentBeard.value.color !== originalState.value.beard.color) {
			cost += 40;
		}
		if (currentEyebrows.value.style !== originalState.value.eyebrows.style ||
			currentEyebrows.value.color !== originalState.value.eyebrows.color) {
			cost += 20;
		}
	}

	return cost;
});

function changeItemValue(item, direction) {
	let newValue = item.currentValue + direction;
	if (newValue < (item.minValue || 0)) newValue = item.maxValue;
	if (newValue > item.maxValue) newValue = item.minValue || 0;

	item.currentValue = newValue;
	if (item.updateFn) item.updateFn(newValue);
}

function onItemValueChange(item) {
	if (item.updateFn) item.updateFn(item.currentValue);
}

function changeColor(item, colorId) {
	item.currentValue = colorId;
	if (item.updateFn) item.updateFn(colorId);
}

function cancelChanges() {
	if (mp) mp.trigger('hairstyle:cancel');
	visible.value = false;
}

function confirmPurchase() {
	if (!isFree.value && totalCost.value > myCash.value) {
		purchaseError.value = `Fonduri insuficiente! Ai nevoie de $${totalCost.value}, dar ai doar $${myCash.value}.`;
		setTimeout(() => purchaseError.value = '', 5000);
		return;
	}

	visible.value = false;
	if (mp) mp.trigger('hairstyle:purchase', totalCost.value);
}

// Show function called from client
if (mp) {
	mp.events.add('showHairstyleShop', (genderStr, snapshotJson, limitsJson, cash) => {
		gender.value = genderStr;
		myCash.value = cash || 0;
		const snapshot = JSON.parse(snapshotJson);

		// Store original state
		originalState.value = JSON.parse(JSON.stringify(snapshot));

		// Set current state with NaN safety checks
		currentHair.value = {
			drawable: parseInt(snapshot.hair.drawable) || 0,
			texture: parseInt(snapshot.hair.texture) || 0
		};
		currentHairColor.value = {
			primary: parseInt(snapshot.hairColor.primary) || 0,
			highlight: parseInt(snapshot.hairColor.highlight) || 0
		};
		currentBeard.value = {
			style: parseInt(snapshot.beard.style) || 255,
			opacity: isNaN(parseFloat(snapshot.beard.opacity)) ? 1.0 : parseFloat(snapshot.beard.opacity),
			color: parseInt(snapshot.beard.color) || 0
		};
		currentEyebrows.value = {
			style: parseInt(snapshot.eyebrows.style) || 0,
			opacity: isNaN(parseFloat(snapshot.eyebrows.opacity)) ? 1.0 : parseFloat(snapshot.eyebrows.opacity),
			color: parseInt(snapshot.eyebrows.color) || 0
		};

		// Set limits from client script
		if (limitsJson) {
			const limits = JSON.parse(limitsJson);
			maxHairDrawable.value = limits.maxHair || 100;
			maxBeardStyle.value = limits.maxBeard || 28;
			maxEyebrowsStyle.value = limits.maxEyebrows || 33;
		} else {
			// Fallback
			if (mp.players && mp.players.local) {
				maxHairDrawable.value = mp.players.local.getNumberOfDrawableVariations(2) - 1;
			} else {
				maxHairDrawable.value = 100;
			}
			maxBeardStyle.value = 28;
			maxEyebrowsStyle.value = 33;
		}

		// Update hair texture max based on current drawable
		if (mp.players && mp.players.local) {
			maxHairTexture.value = mp.players.local.getNumberOfTextureVariations(2, currentHair.value.drawable) - 1;
		}

		visible.value = true;
		expandedCategory.value = 'hair';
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

/* Range Input Styling */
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

input[type="range"].range-custom::-moz-range-track {
	background: #4a0e18;
	height: 4px;
	border-radius: 3px;
}

input[type="range"].range-custom::-moz-range-thumb {
	background: #ff3251;
	height: 14px;
	width: 14px;
	border-radius: 2px;
	border: none;
	transition: all 0.15s;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

input[type="range"].range-custom::-moz-range-thumb:hover {
	background: #ff4565;
	box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"].range-custom::-moz-range-thumb:active {
	background: #ff1744;
	transform: scale(0.95);
}
</style>
