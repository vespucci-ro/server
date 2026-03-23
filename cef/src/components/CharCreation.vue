<template>
	<div v-if="charCreatorVisible"
		class="absolute w-full h-full top-0 left-0 bg-radient-circle-c from-transparent to-black select-none overflow-hidden flex items-center justify-center p-16">
		<img :src="`https://cdn.vespucci.ro/images/bgcreator.png`" alt="BgShadoww"
			class="absolute left-0 top-0 w-full h-full pointer-events-none z-[1]" />
		<div class="absolute right-10 bottom-10 flex-col z-[2] flex items-end gap-5">
			<div class="flex items-center gap-3 mt-5"></div>
		</div>
		<div class="relative w-full h-full items-start justify-start flex flex-col z-[2] overflow-y-scroll p-2">
			<div class="flex flex-col gap-3">
				<div class="flex flex-row items-end -skew-x-[10deg]">
					<h2 class="text-[3.5rem] font-normal font-tank-lite text-pink-400">Character</h2>
					<h1 class="text-[2.5rem] text-white mb-[3px] font-tank-lite">Creator</h1>
				</div>
				<p class="text-[1rem] -mt-4 -ml-1 font-light font-eurostile text-gray-400 w-[21.667vw] leading-[1]"
					style="text-shadow: 0 0 10px black">
					Aici îti poti crea caracterul pentru a intra pe server. Fi atent cum îl faci pentru ca nu îl mai
					poti edita dupa!
				</p>
			</div>
			<div class="flex flex-col mt-10 gap-6">
				<div class="flex flex-col gap-3">
					<span
						class="-skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-white/10 w-[15.833vw] h-[4.741vh] py-3">
						<input type="text" v-model="character.nume"
							class="skew-x-12 w-full h-full py-3 text-start transition-all duration-300 bg-transparent outline-none text-white px-5 font-[500] text-[1rem] no-underline"
							placeholder="Nume" style="caret-color: #ffffff" />
					</span>
					<span
						class="-skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-white/10 w-[15.833vw] h-[4.741vh] py-3">
						<input type="text" v-model="character.prenume"
							class="skew-x-12 w-full h-full py-3 text-start transition-all duration-300 bg-transparent outline-none text-white px-5 font-[500] text-[1rem] no-underline"
							placeholder="Prenume" style="caret-color: #ffffff" />
					</span>
					<span
						class="-skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-white/10 w-[15.833vw] h-[4.741vh] py-3">
						<input type="number" min="20" max="99" v-model="character.varsta"
							class="skew-x-12 w-full h-full py-3 text-start transition-all duration-300 bg-transparent outline-none text-white px-5 font-[500] text-[1rem] no-underline"
							placeholder="Varsta" style="caret-color: #ffffff" />
					</span>
					<span
						class="-skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-white/10 w-[15.833vw] h-[4.741vh] py-3">
						<input type="number" min="120" max="200" v-model="character.inaltime"
							class="skew-x-12 w-full h-full py-3 text-start transition-all duration-300 bg-transparent outline-none text-white px-5 font-[500] text-[1rem] no-underline"
							placeholder="Inaltime" style="caret-color: #ffffff" />
					</span>
					<div class="flex flex-col mt-6 mb-6 gap-5 w-[15.833vw]">
						<div class="flex flex-col leading-[1] gap-1">
							<span
								class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Nationalitate</span>
							<span
								class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pentru
								a iti face caracterul mai interesant, alegeti nationalitatea si respect-o in
								roleplay</span>
						</div>
						<span
							class="mt-3 flex items-center gap-10 w-[15.833vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Tip:
							<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
								@click="prevNationality"></i><span class="text-white/60">{{
									nationalityOptions[nationalityIndex] }}</span><i
								class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
								@click="nextNationality"></i></span>
					</div>
				</div>
				<span
					class="flex items-center justify-center gap-2 -skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-pink-400 text-[#1a1a1a] font-[500] text-[1rem] max-w-[15.833vw] h-[5.037vh]">Your
					gender:
					<span :class="{ 'opacity-60': character.gender !== 'male' }" @click="character.gender = 'male'"
						class="w-[40px] h-[40px] bg-white flex items-center justify-center">
						<i class="fas fa-mars font-bold text-[#1a1a1a]"></i>
					</span>
					or
					<span :class="{ 'opacity-60': character.gender !== 'female' }" @click="character.gender = 'female'"
						class="w-[40px] h-[40px] bg-white flex items-center justify-center">
						<i class="fas fa-venus font-bold text-[#1a1a1a]"></i>
					</span>
				</span>
				<div class="flex flex-col items-start gap-3 ml-5">
					<div class="flex flex-row">
						<div class="relative flex flex-col items-center">
							<img :src="`https://cdn.vespucci.ro/images/CharacterCreator-GTAO-Parent-Female-${momOptions[momIndex].name}.png`"
								class="pointer-events-none w-[6.667vw] h-[11.852vh] transition-all duration-200 hover:scale-110 cursor-pointer"
								@mouseover="$event.target.style.filter = 'sepia(1) saturate(1) hue-rotate(300deg) opacity(1)'"
								@mouseout="$event.target.style.filter = 'none'" />
							<div
								class="absolute -bottom-8 left-[40%] -translate-x-1/2 text-[1.25rem] leading-[1] text-white font-eurostile font-extrabold flex items-center gap-4">
								<i class="fas fa-left text-[1.1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
									@click="prevMom"></i>
								<span class="text-[0.85rem] opacity-60">{{ momOptions[momIndex].name }}</span>
								<i class="fas fa-right text-[1.1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
									@click="nextMom"></i>
							</div>
						</div>
						<div class="relative flex flex-col items-center">
							<img :src="`https://cdn.vespucci.ro/images/CharacterCreator-GTAO-Parent-Male-${dadOptions[dadIndex].name}.png`"
								class="pointer-events-none w-[6.667vw] h-[11.852vh] transition-all duration-200 hover:scale-110 cursor-pointer"
								@mouseover="$event.target.style.filter = 'sepia(1) saturate(1) hue-rotate(300deg) opacity(1)'"
								@mouseout="$event.target.style.filter = 'none'" />
							<div
								class="absolute -bottom-8 left-[60%] -translate-x-1/2 text-[1.25rem] leading-[1] text-white font-eurostile font-extrabold flex items-center gap-4">
								<i class="fas fa-left text-[1.1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
									@click="prevDad"></i>
								<span class="text-[0.85rem] opacity-60">{{ dadOptions[dadIndex].name }}</span>
								<i class="fas fa-right text-[1.1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
									@click="nextDad"></i>
							</div>
						</div>
					</div>
				</div>
				<div class="flex flex-col mt-16 gap-5 w-[15.833vw]">
					<div class="flex flex-col leading-[1] gap-1">
						<span
							class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Asemanare</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<div class="flex items-start gap-3">
						<i class="fas fa-venus ml-1 font-bold text-white/80"></i>
						<input type="range" v-model="character.similarity" min="0" step="1" max="50"
							class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
						<i class="fas fa-mars ml-1 font-bold text-white/80"></i>
					</div>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Ochi</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<div class="flex items-start flex-col gap-3 mt-1">
						<span
							class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold">Marime:</span>
						<div class="flex flex-row items-start gap-3 w-[15.833vw]">
							<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
							<input type="range" v-model="character.eyes.size" min="0" step="1" max="50"
								class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
							<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
						</div>
					</div>
					<div class="flex items-start flex-col gap-3 mt-1">
						<span
							class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold">Culoare:</span>
						<div class="flex flex-row items-start gap-2 w-[15.833vw] flex-wrap">
							<div v-for="(color, index) in eyeColors" :key="index"
								class="min-w-[1.458vw] min-h-[2.593vh] rounded -skew-x-6 cursor-pointer"
								:style="{ backgroundColor: color.hex }"
								:class="{ 'border-2 border-white': character.eyes.colorId === color.id }"
								@click="character.eyes.colorId = color.id"></div>
						</div>
					</div>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span
							class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Sprancene</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<span
						class="mt-3 flex items-center gap-10 w-[14.167vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Tip:
						<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="prevEyebrowType"></i><span class="text-white/60">{{
								eyebrowTypeOptions[eyebrowTypeIndex].name }}</span><i
							class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="nextEyebrowType"></i></span>
					<div class="flex items-start flex-col gap-3 mt-1">
						<span
							class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold">Inaltime:</span>
						<div class="flex flex-row items-start gap-3 w-[15.833vw]">
							<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
							<input type="range" v-model="character.eyebrows.height" min="0" max="50"
								class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
							<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
						</div>
						<span
							class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold mt-3">Grosime:</span>
						<div class="flex flex-row items-start gap-3 w-[15.833vw]">
							<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
							<input type="range" v-model="character.eyebrows.thickness" min="0" max="50"
								class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
							<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
						</div>
					</div>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Par</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<span
						class="mt-3 flex items-center gap-10 w-[14.167vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Tip:
						<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="prevHairType"></i><span class="text-white/60">{{ hairTypeOptions[hairTypeIndex].name
							}}</span><i
							class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="nextHairType"></i></span>
					<div class="flex items-start flex-col gap-3 mt-1">
						<span class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold">Culoare
							principala:</span>
						<div class="flex flex-row items-start gap-2 w-[15.833vw] flex-wrap">
							<div v-for="(color, index) in hairColors" :key="index"
								class="w-[1.458vw] h-[2.593vh] rounded -skew-x-6 cursor-pointer"
								:style="{ backgroundColor: color.hex }"
								:class="{ 'border-2 border-white': character.hair.primaryColorId === color.id }"
								@click="character.hair.primaryColorId = color.id"></div>
						</div>
						<span class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold mt-2">Culoare
							secundara:</span>
						<div class="flex flex-row items-start gap-2 w-[15.833vw] flex-wrap">
							<div v-for="(color, index) in hairColors" :key="index"
								class="w-[1.458vw] h-[2.593vh] rounded -skew-x-6 cursor-pointer"
								:style="{ backgroundColor: color.hex }"
								:class="{ 'border-2 border-white': character.hair.secondaryColorId === color.id }"
								@click="character.hair.secondaryColorId = color.id"></div>
						</div>
					</div>
					<span
						class="mt-3 flex items-center w-[15.000vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Par
						facial:
						<div class="flex w-[8.333vw] justify-between">
							<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
								@click="prevFacialHair"></i><span class="text-white/60">{{
									facialHairOptions[facialHairIndex].name }}</span><i
								class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
								@click="nextFacialHair"></i>
						</div>
					</span>
					<div class="flex items-start flex-col gap-3 mt-1">
						<span
							class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold">Culoare:</span>
						<div class="flex flex-row items-start gap-2 w-[15.833vw] flex-wrap">
							<div v-for="(color, index) in hairColors" :key="index"
								class="w-[1.458vw] h-[2.593vh] rounded -skew-x-6 cursor-pointer"
								:style="{ backgroundColor: color.hex }"
								:class="{ 'border-2 border-white': character.hair.facialColorId === color.id }"
								@click="character.hair.facialColorId = color.id"></div>
						</div>
					</div>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Nas &
							buze</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<div class="flex items-start flex-col gap-3 mt-1">
						<div v-for="(slider, index) in noseLipsSliders" :key="index">
							<span class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold"
								:class="{ 'mt-3': index > 0 }">{{ slider.label }}:</span>
							<div class="flex flex-row items-start gap-3 w-[15.833vw]">
								<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
								<input type="range" v-model="character.noseLips[slider.key]" min="0" max="50"
									class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
								<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
							</div>
						</div>
					</div>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span
							class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Pometi</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<div class="flex items-start flex-col gap-3 mt-1">
						<div v-for="(slider, index) in cheeksSliders" :key="index">
							<span class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold"
								:class="{ 'mt-3': index > 0 }">{{ slider.label }}:</span>
							<div class="flex flex-row items-start gap-3 w-[15.833vw]">
								<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
								<input type="range" v-model="character.cheeks[slider.key]" min="0" max="50"
									class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
								<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
							</div>
						</div>
					</div>
					<span
						class="mt-3 flex items-center gap-10 w-[15.833vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Damage:
						<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="prevSunDamage"></i><span class="text-white/60">{{
								sunDamageOptions[sunDamageIndex].name }}</span><i
							class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="nextSunDamage"></i></span>
					<span
						class="flex items-center gap-10 w-[15.833vw] justify-between text-[1rem] leading-[1] text-white font-spacegrotesk font-extrabold">Pistrui:
						<i class="fas fa-left text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="prevMoles"></i><span class="text-white/60">{{ molesOptions[molesIndex].name
							}}</span><i
							class="fas fa-right text-[1rem] duration-150 transition-all hover:text-white/60 text-white/80 cursor-pointer"
							@click="nextMoles"></i></span>
				</div>
				<div class="flex flex-col gap-5 mb-5">
					<div class="flex flex-col leading-[1] gap-1">
						<span class="text-[1.25rem] leading-[1] text-white font-spacegrotesk font-extrabold">Josul
							fetei</span>
						<span
							class="text-[0.86rem] font-light font-eurostile text-gray-400 w-[15.833vw] leading-[1]">Pune
							valoarea de asemanare al caracterului tau cu cine vrei sa arate mai mult</span>
					</div>
					<div class="flex items-start flex-col gap-3 mt-1">
						<div v-for="(slider, index) in lowerFaceSliders" :key="index">
							<span class="text-[0.8rem] leading-[1] text-white font-spacegrotesk font-extrabold"
								:class="{ 'mt-3': index > 0 }">{{ slider.label }}:</span>
							<div class="flex flex-row items-start gap-3 w-[15.833vw]">
								<i class="fas fa-circle-minus ml-1 font-bold text-white/80"></i>
								<input type="range" v-model="character.lowerFace[slider.key]" min="0" max="50"
									class="w-full h-[1.3vh] cursor-pointer slider-thumb-custom bg-[#ffffff10]" />
								<i class="fas fa-circle-plus ml-1 font-bold text-white/80"></i>
							</div>
						</div>
					</div>
				</div>
				<div class="flex w-[15.833vw] items-start flex-row gap-3">
					<span
						class="py-3 text-center -skew-x-12 transition-all duration-300 cursor-pointer hover:opacity-60 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-pink-400 text-[#1a1a1a] font-[500] text-[1rem] w-[13.333vw] h-[4.444vh]"
						@click="confirmCharacter">Confirm</span>
					<i class="fas fa-random py-3 flex items-center justify-center cursor-pointer hover:rotate-[-6deg] hover:opacity-60 hover:scale-x-110 -skew-x-12 transition-all duration-300 shadow-[8px_8px_8px_rgba(0,0,0,1)] bg-white text-[#1a1a1a] font-[500] text-[1rem] min-w-[2.500vw] h-[4.444vh]"
						@click="randomize"></i>
				</div>
			</div>
		</div>
	</div>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue';
const mp = window.mp;
const cameraRotation = ref(25);
const character = ref({
	nume: '',
	prenume: '',
	varsta: '',
	inaltime: '',
	gender: 'male',
	similarity: 25,
	eyes: {
		size: 25,
		colorId: 0
	},
	eyebrows: {
		height: 25,
		thickness: 25
	},
	hair: {
		primaryColorId: 0,
		secondaryColorId: 0,
		facialColorId: 0
	},
	noseLips: {
		height: 25,
		thickness1: 25,
		thickness2: 25,
		thickness3: 25,
		thickness4: 25,
		thickness5: 25,
		thickness6: 25
	},
	cheeks: {
		height: 25,
		thickness1: 25,
		thickness2: 25
	},
	lowerFace: {
		height: 25,
		thickness1: 25,
		thickness2: 25,
		thickness3: 25,
		thickness4: 25,
		thickness5: 25,
		thickness6: 25
	},
	fatherId: 0,
	motherId: 0
});
const nationalityOptions = ref(['None', 'Romanian', 'American', 'French', 'German', 'Italian', 'Spanish', 'Japanese', 'Chinese']);
const nationalityIndex = ref(0);
const prevNationality = () => {
	nationalityIndex.value = (nationalityIndex.value - 1 + nationalityOptions.value.length) % nationalityOptions.value.length;
};
const nextNationality = () => {
	nationalityIndex.value = (nationalityIndex.value + 1) % nationalityOptions.value.length;
};
const charCreatorVisible = ref(false);
const momOptions = ref([
	{ id: 21, name: 'Hannah' },
	{ id: 23, name: 'Jasmine' },
	{ id: 24, name: 'Giselle' },
	{ id: 25, name: 'Amelia' },
	{ id: 26, name: 'Isabella' },
	{ id: 27, name: 'Zoe' },
	{ id: 28, name: 'Ava' },
	{ id: 29, name: 'Camila' },
	{ id: 30, name: 'Violet' },
	{ id: 31, name: 'Sophia' },
	{ id: 32, name: 'Evelyn' },
	{ id: 33, name: 'Nicole' },
	{ id: 34, name: 'Ashley' },
	{ id: 35, name: 'Grace' },
	{ id: 36, name: 'Brianna' },
	{ id: 37, name: 'Natalie' },
	{ id: 38, name: 'Olivia' },
	{ id: 39, name: 'Elizabeth' },
	{ id: 40, name: 'Charlotte' },
	{ id: 41, name: 'Emma' },
	{ id: 42, name: 'Misty' }
]);
const momIndex = ref(0);
const prevMom = () => {
	momIndex.value = (momIndex.value - 1 + momOptions.value.length) % momOptions.value.length;
	character.value.motherId = momOptions.value[momIndex.value].id;
	updateParents();
};
const nextMom = () => {
	momIndex.value = (momIndex.value + 1) % momOptions.value.length;
	character.value.motherId = momOptions.value[momIndex.value].id;
	updateParents();
};
const dadOptions = ref([
	{ id: 0, name: 'Benjamin' },
	{ id: 1, name: 'Daniel' },
	{ id: 2, name: 'Joshua' },
	{ id: 3, name: 'Noah' },
	{ id: 4, name: 'Andrew' },
	{ id: 5, name: 'Juan' },
	{ id: 6, name: 'Alex' },
	{ id: 7, name: 'Isaac' },
	{ id: 8, name: 'Evan' },
	{ id: 9, name: 'Ethan' },
	{ id: 10, name: 'Vincent' },
	{ id: 11, name: 'Diego' },
	{ id: 12, name: 'Adrian' },
	{ id: 13, name: 'Gabriel' },
	{ id: 14, name: 'Michael' },
	{ id: 15, name: 'Santiago' },
	{ id: 16, name: 'Kevin' },
	{ id: 17, name: 'Louis' },
	{ id: 18, name: 'Samuel' },
	{ id: 19, name: 'Anthony' },
	{ id: 20, name: 'John' },
	{ id: 44, name: 'Claude' },
	{ id: 45, name: 'Niko' },
	{ id: 46, name: 'John' }
]);
const dadIndex = ref(0);
const prevDad = () => {
	dadIndex.value = (dadIndex.value - 1 + dadOptions.value.length) % dadOptions.value.length;
	character.value.fatherId = dadOptions.value[dadIndex.value].id;
	updateParents();
};
const nextDad = () => {
	dadIndex.value = (dadIndex.value + 1) % dadOptions.value.length;
	character.value.fatherId = dadOptions.value[dadIndex.value].id;
	updateParents();
};
const eyeColors = ref([
	{ hex: '#4682B4', id: 0 }, // Ocean Blue
	{ hex: '#50C878', id: 1 }, // Emerald
	{ hex: '#ADD8E6', id: 2 }, // Light Blue
	{ hex: '#4682B4', id: 3 }, // Ocean Blue
	{ hex: '#CD853F', id: 4 }, // Light Brown
	{ hex: '#8B4513', id: 5 }, // Brown
	{ hex: '#654321', id: 6 }, // Dark Brown
	{ hex: '#C39953', id: 7 }, // Hazel
	{ hex: '#A9A9A9', id: 8 }, // Dark Gray
	{ hex: '#D3D3D3', id: 9 }, // Light Gray
	{ hex: '#FFC0CB', id: 10 }, // Pink
	{ hex: '#FFFF00', id: 11 }, // Yellow
	{ hex: '#800080', id: 12 }, // Purple
	{ hex: '#000000', id: 13 }, // Blackout
	{ hex: '#808080', id: 14 }, // Shades of Gray
	{ hex: '#FF4E50', id: 15 }, // Tequila Sunrise
	{ hex: '#FF9900', id: 16 }, // Atomic
	{ hex: '#512888', id: 17 }, // Warp
	{ hex: '#ED1C24', id: 18 }, // ECola
	{ hex: '#F0F8FF', id: 19 }, // Space Ranger
	{ hex: '#000000', id: 20 }, // Ying Yang
	{ hex: '#FF0000', id: 21 }, // Bullseye
	{ hex: '#008000', id: 22 }, // Lizard
	{ hex: '#DA6268', id: 23 }, // Dragon
	{ hex: '#00FF00', id: 24 }, // Extra Terrestrial
	{ hex: '#FF0000', id: 25 }, // Seven Deadly Sins
	{ hex: '#FDFDFE', id: 26 }, // Berlin
	{ hex: '#005F56', id: 27 }, // Petrol
	{ hex: '#F5F5DC', id: 28 }, // Washed Out
	{ hex: '#6A2123', id: 29 }, // Terror
	{ hex: '#36383F', id: 30 }, // Meteorite
	{ hex: '#0C0D0F', id: 31 } // The Void
]);
character.value.eyes.colorId = eyeColors.value[0].id;
const eyebrowTypeOptions = ref([
	{ id: 255, name: 'None' },
	{ id: 0, name: 'Balanced' },
	{ id: 1, name: 'Fashion' },
	{ id: 2, name: 'Cleopatra' },
	{ id: 3, name: 'Quizzical' },
	{ id: 4, name: 'Femme' },
	{ id: 5, name: 'Seductive' },
	{ id: 6, name: 'Pinched' },
	{ id: 7, name: 'Chola' },
	{ id: 8, name: 'Triomphe' },
	{ id: 9, name: 'Carefree' },
	{ id: 10, name: 'Curvaceous' },
	{ id: 11, name: 'Rodent' },
	{ id: 12, name: 'Double Tram' },
	{ id: 13, name: 'Thin' },
	{ id: 14, name: 'Penciled' },
	{ id: 15, name: 'Mother Plucker' },
	{ id: 16, name: 'Straight and Narrow' },
	{ id: 17, name: 'Natural' },
	{ id: 18, name: 'Fuzzy' },
	{ id: 19, name: 'Unkempt' },
	{ id: 20, name: 'Caterpillar' },
	{ id: 21, name: 'Regular' },
	{ id: 22, name: 'Mediterranean' },
	{ id: 23, name: 'Groomed' },
	{ id: 24, name: 'Bushels' },
	{ id: 25, name: 'Feathered' },
	{ id: 26, name: 'Prickly' },
	{ id: 27, name: 'Monobrow' },
	{ id: 28, name: 'Winged' },
	{ id: 29, name: 'Triple Tram' },
	{ id: 30, name: 'Arched Tram' },
	{ id: 31, name: 'Cutouts' },
	{ id: 32, name: 'Fade Away' },
	{ id: 33, name: 'Solo Tram' }
]);
const eyebrowTypeIndex = ref(0);
const prevEyebrowType = () => {
	eyebrowTypeIndex.value = (eyebrowTypeIndex.value - 1 + eyebrowTypeOptions.value.length) % eyebrowTypeOptions.value.length;
	updateEyebrows();
};
const nextEyebrowType = () => {
	eyebrowTypeIndex.value = (eyebrowTypeIndex.value + 1) % eyebrowTypeOptions.value.length;
	updateEyebrows();
};
const maleHairOptions = ref([
	{ id: 0, name: 'Close Shave' },
	{ id: 1, name: 'Buzzcut' },
	{ id: 2, name: 'Faux Hawk' },
	{ id: 3, name: 'Hipster' },
	{ id: 4, name: 'Side Parting' },
	{ id: 5, name: 'Shorter Cut' },
	{ id: 6, name: 'Biker' },
	{ id: 7, name: 'Ponytail' },
	{ id: 8, name: 'Cornrows' },
	{ id: 9, name: 'Slicked' },
	{ id: 10, name: 'Short Brushed' },
	{ id: 11, name: 'Spikey' },
	{ id: 12, name: 'Caesar' },
	{ id: 13, name: 'Chopped' },
	{ id: 14, name: 'Dreads' },
	{ id: 15, name: 'Long Hair' },
	{ id: 16, name: 'Shaggy Curls' },
	{ id: 17, name: 'Surfer Dude' },
	{ id: 18, name: 'Short Side Part' },
	{ id: 19, name: 'High Slicked Sides' },
	{ id: 20, name: 'Long Slicked' },
	{ id: 21, name: 'Hipster Youth' },
	{ id: 22, name: 'Mullet' },
	{ id: 23, name: 'Classic Cornrows' },
	{ id: 24, name: 'Palm Cornrows' },
	{ id: 25, name: 'Lightning Cornrows' },
	{ id: 26, name: 'Whipped Cornrows' },
	{ id: 27, name: 'Zig Zig Cornrows' },
	{ id: 28, name: 'Snail Cornrows' },
	{ id: 29, name: 'Hightop' },
	{ id: 30, name: 'Loose Swept Back' },
	{ id: 31, name: 'Undercut Swept Back' },
	{ id: 32, name: 'Undercut Swept Side' },
	{ id: 33, name: 'Spiked Mohawk' },
	{ id: 34, name: 'Mod' },
	{ id: 35, name: 'Layered Mod' },
	{ id: 36, name: 'Flattop' },
	{ id: 37, name: 'Military Buzzcut' },
	{ id: 38, name: 'Afro Faded' },
	{ id: 39, name: 'Top Knot' },
	{ id: 40, name: 'Two Block' },
	{ id: 41, name: 'Shaggy Mullet' },
	{ id: 42, name: 'Short Curls Fade' },
	{ id: 43, name: 'Curtains' },
	{ id: 44, name: 'Knotless Braids' }
]);
const femaleHairOptions = ref([
	{ id: 0, name: 'Close Shave' },
	{ id: 1, name: 'Short' },
	{ id: 2, name: 'Layered Bob' },
	{ id: 3, name: 'Pigtails' },
	{ id: 4, name: 'Ponytail' },
	{ id: 5, name: 'Braided Mohawk' },
	{ id: 6, name: 'Braids' },
	{ id: 7, name: 'Bob' },
	{ id: 8, name: 'Faux Hawk' },
	{ id: 9, name: 'French Twist' },
	{ id: 10, name: 'Long Bob' },
	{ id: 11, name: 'Loose Tied' },
	{ id: 12, name: 'Pixie' },
	{ id: 13, name: 'Shaved Bangs' },
	{ id: 14, name: 'Top Knot' },
	{ id: 15, name: 'Wavy Bob' },
	{ id: 16, name: 'Messy Bun' },
	{ id: 17, name: 'Pin Up Girl' },
	{ id: 18, name: 'Tight Bun' },
	{ id: 19, name: 'Twisted Bob' },
	{ id: 20, name: 'Flapper Bob' },
	{ id: 21, name: 'Big Bangs' },
	{ id: 22, name: 'Braided Top Knot' },
	{ id: 23, name: 'Mullet' },
	{ id: 24, name: 'Pinched Cornrows' },
	{ id: 25, name: 'Leaf Cornrows' },
	{ id: 26, name: 'Zig Zag Cornrows' },
	{ id: 27, name: 'Pigtail Bangs' },
	{ id: 28, name: 'Wave Braids' },
	{ id: 29, name: 'Coil Braids' },
	{ id: 30, name: 'Rolled Quiff' },
	{ id: 31, name: 'Loose Swept Back' },
	{ id: 32, name: 'Undercut Swept Back' },
	{ id: 33, name: 'Undercut Swept Side' },
	{ id: 34, name: 'Spiked Mohawk' },
	{ id: 35, name: 'Bandana and Braid' },
	{ id: 36, name: 'Layered Mod' },
	{ id: 37, name: 'Skin Byrd' },
	{ id: 38, name: 'Neat Bun' },
	{ id: 39, name: 'Short Bob' },
	{ id: 40, name: 'Afro' },
	{ id: 41, name: 'Pixie Wavy' },
	{ id: 42, name: 'Short Tucked Bob' },
	{ id: 43, name: 'Shaggy Mullet' },
	{ id: 44, name: 'Buzzcut' },
	{ id: 45, name: 'Baby Braids' },
	{ id: 46, name: 'Knotless Braids' }
]);
const hairTypeOptions = ref(character.value.gender === 'male' ? maleHairOptions.value : femaleHairOptions.value);
const hairTypeIndex = ref(0);
watch(
	() => character.value.gender,
	(newGender) => {
		hairTypeOptions.value = newGender === 'male' ? maleHairOptions.value : femaleHairOptions.value;
		hairTypeIndex.value = 0;
		updateHairType();
	}
);
const prevHairType = () => {
	hairTypeIndex.value = (hairTypeIndex.value - 1 + hairTypeOptions.value.length) % hairTypeOptions.value.length;
	updateHairType();
};
const nextHairType = () => {
	hairTypeIndex.value = (hairTypeIndex.value + 1) % hairTypeOptions.value.length;
	updateHairType();
};
//0: Hats 1: Glasses 2: Ears 6: Watches 7: Bracelets - props
// 0: Face 1: Mask 2: Hair 3: Torso 4: Leg 5: Parachute / bag 6: Shoes 7: Accessory 8: Undershirt 9: Kevlar 10: Badge 11: Torso 2 - Comps, exclude Hair and Face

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
	{ hex: '#af9c70', id: 12 },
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
	{ hex: '#463955', id: 30 },
	{ hex: '#5a3f6b', id: 31 },
	{ hex: '#763c76', id: 32 },
	{ hex: '#ed74e3', id: 33 },
	{ hex: '#eb4b93', id: 34 },
	{ hex: '#f299bc', id: 35 },
	{ hex: '#04959e', id: 36 },
	{ hex: '#025f86', id: 37 },
	{ hex: '#023974', id: 38 },
	{ hex: '#3fa16a', id: 39 },
	{ hex: '#217c61', id: 40 },
	{ hex: '#185c55', id: 41 },
	{ hex: '#b6c034', id: 42 },
	{ hex: '#70a90b', id: 43 },
	{ hex: '#439d13', id: 44 },
	{ hex: '#dcb857', id: 45 },
	{ hex: '#e5b103', id: 46 },
	{ hex: '#e69102', id: 47 },
	{ hex: '#f28831', id: 48 },
	{ hex: '#fb8057', id: 49 },
	{ hex: '#e28b58', id: 50 },
	{ hex: '#d1593c', id: 51 },
	{ hex: '#ce3120', id: 52 },
	{ hex: '#ad0903', id: 53 },
	{ hex: '#880302', id: 54 },
	{ hex: '#1f1814', id: 55 },
	{ hex: '#291f19', id: 56 },
	{ hex: '#2e221b', id: 57 },
	{ hex: '#37291e', id: 58 },
	{ hex: '#2e2218', id: 59 },
	{ hex: '#231b15', id: 60 },
	{ hex: '#020202', id: 61 },
	{ hex: '#706c66', id: 62 },
	{ hex: '#9d7a50', id: 63 }
]);
const facialHairOptions = ref([
	{ id: 255, name: 'Clean Shaven' },
	{ id: 0, name: 'Light Stubble' },
	{ id: 1, name: 'Balbo' },
	{ id: 2, name: 'Circle Beard' },
	{ id: 3, name: 'Goatee' },
	{ id: 4, name: 'Chin' },
	{ id: 5, name: 'Chin Fuzz' },
	{ id: 6, name: 'Pencil Chin Strap' },
	{ id: 7, name: 'Scruffy' },
	{ id: 8, name: 'Musketeer' },
	{ id: 9, name: 'Mustache' },
	{ id: 10, name: 'Trimmed Beard' },
	{ id: 11, name: 'Stubble' },
	{ id: 12, name: 'Thin Circle Beard' },
	{ id: 13, name: 'Horseshoe' },
	{ id: 14, name: "Pencil and 'Chops" },
	{ id: 15, name: 'Chin Strap Beard' },
	{ id: 16, name: 'Balbo and Sideburns' },
	{ id: 17, name: 'Mutton Chops' },
	{ id: 18, name: 'Scruffy Beard' },
	{ id: 19, name: 'Curly' },
	{ id: 20, name: 'Curly & Deep Stranger' },
	{ id: 21, name: 'Handlebar' },
	{ id: 22, name: 'Faustic' },
	{ id: 23, name: 'Otto & Patch' },
	{ id: 24, name: 'Otto & Full Stranger' },
	{ id: 25, name: 'Light Franz' },
	{ id: 26, name: 'The Hampstead' },
	{ id: 27, name: 'The Ambrose' },
	{ id: 28, name: 'Lincoln Curtain' }
]);
const facialHairIndex = ref(0);
const prevFacialHair = () => {
	facialHairIndex.value = (facialHairIndex.value - 1 + facialHairOptions.value.length) % facialHairOptions.value.length;
	updateFacialHair();
};
const nextFacialHair = () => {
	facialHairIndex.value = (facialHairIndex.value + 1) % facialHairOptions.value.length;
	updateFacialHair();
};
const noseLipsSliders = ref([
	{ label: 'Inaltime', key: 'height' },
	{ label: 'Latime', key: 'thickness1' },
	{ label: 'Lungime', key: 'thickness2' },
	{ label: 'Cocoasa', key: 'thickness3' },
	{ label: 'Curbura verticala', key: 'thickness4' },
	{ label: 'Strambare', key: 'thickness5' },
	{ label: 'Grosime buze', key: 'thickness6' }
]);
const cheeksSliders = ref([
	{ label: 'Inaltime', key: 'height' },
	{ label: 'Grosime', key: 'thickness1' },
	{ label: 'Subtiere', key: 'thickness2' }
]);
const sunDamageOptions = ref([
	{ id: 255, name: 'None' },
	{ id: 0, name: 'Rosy Cheeks' },
	{ id: 1, name: 'Stubble Rash' },
	{ id: 2, name: 'Hot Flush' },
	{ id: 3, name: 'Sunburn' },
	{ id: 4, name: 'Bruised' },
	{ id: 5, name: 'Alcoholic' },
	{ id: 6, name: 'Patchy' },
	{ id: 7, name: 'Totem' },
	{ id: 8, name: 'Blood Vessels' },
	{ id: 9, name: 'Damaged' },
	{ id: 10, name: 'Pale' }
]);
const sunDamageIndex = ref(0);
const prevSunDamage = () => {
	sunDamageIndex.value = (sunDamageIndex.value - 1 + sunDamageOptions.value.length) % sunDamageOptions.value.length;
	updateSunDamage();
};
const nextSunDamage = () => {
	sunDamageIndex.value = (sunDamageIndex.value + 1) % sunDamageOptions.value.length;
	updateSunDamage();
};
const molesOptions = ref([
	{ id: 255, name: 'None' },
	{ id: 0, name: 'Cherub' },
	{ id: 1, name: 'All Over' },
	{ id: 2, name: 'Irregular' },
	{ id: 3, name: 'Dot Dash' },
	{ id: 4, name: 'Over The Bridge' },
	{ id: 5, name: 'Baby Doll' },
	{ id: 6, name: 'Pixie' },
	{ id: 7, name: 'Sun Kissed' },
	{ id: 8, name: 'Beauty Marks' },
	{ id: 9, name: 'Line Up' },
	{ id: 10, name: 'Modelesque' },
	{ id: 11, name: 'Occasional' },
	{ id: 12, name: 'Speckled' },
	{ id: 13, name: 'Rain Drops' },
	{ id: 14, name: 'Double Dip' },
	{ id: 15, name: 'One Sided' },
	{ id: 16, name: 'Pairs' },
	{ id: 17, name: 'Growth' }
]);
const molesIndex = ref(0);
const prevMoles = () => {
	molesIndex.value = (molesIndex.value - 1 + molesOptions.value.length) % molesOptions.value.length;
	updateMoles();
};
const nextMoles = () => {
	molesIndex.value = (molesIndex.value + 1) % molesOptions.value.length;
	updateMoles();
};
const lowerFaceSliders = ref([
	{ label: 'Inaltime', key: 'height' },
	{ label: 'Grosime', key: 'thickness1' },
	{ label: 'Latime', key: 'thickness2' },
	{ label: 'Lungime', key: 'thickness3' },
	{ label: 'Latime barbie', key: 'thickness4' },
	{ label: 'Adancire', key: 'thickness5' },
	{ label: 'Grosime gat', key: 'thickness6' }
]);
// Functions to trigger updates
function updateParents() {
	const fatherId = character.value.fatherId;
	const motherId = character.value.motherId;
	const sim = 1 - character.value.similarity / 25; // Map 0 (mother) to 1, 50 (father) to -1
	mp.trigger('cl:updateCharacterAppearance', fatherId, motherId, sim);
}
function updateFeature(index, val) {
	const featureVal = (val - 25) / 25; // Map 0-50 to -1 to 1
	mp.trigger('cl:updateFeature', index, featureVal);
}
function updateEyebrows() {
	const style = eyebrowTypeOptions.value[eyebrowTypeIndex.value].id;
	const opacity = character.value.eyebrows.thickness / 50;
	mp.trigger('cl:updateAppearance', 2, style, opacity, 0);
}
function updateHairType() {
	const drawable = hairTypeOptions.value[hairTypeIndex.value].id;
	mp.trigger('cl:updateComponent', 2, drawable, 0);
}
function updateFacialHair() {
	const style = facialHairOptions.value[facialHairIndex.value].id;
	mp.trigger('cl:updateAppearance', 1, style, 1.0, 0);
	mp.trigger('cl:updateColor', 1, character.value.hair.facialColorId);
}
function updateSunDamage() {
	const style = sunDamageOptions.value[sunDamageIndex.value].id;
	mp.trigger('cl:updateAppearance', 7, style, 1.0, 0);
}
function updateMoles() {
	const style = molesOptions.value[molesIndex.value].id;
	mp.trigger('cl:updateAppearance', 9, style, 1.0, 0);
}
function updateHairColors() {
	mp.trigger('cl:updateHairColor', character.value.hair.primaryColorId, character.value.hair.secondaryColorId);
}
// Watchers for live updates
watch(
	() => character.value.gender,
	(newGender) => {
		const modelName = newGender === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01';
		mp.trigger('cl:setModel', modelName);
	}
);
watch(
	() => character.value.similarity,
	() => {
		updateParents();
	}
);
watch(
	() => character.value.eyes.size,
	(val) => {
		updateFeature(11, val);
	}
);
watch(
	() => character.value.eyes.colorId,
	(val) => {
		mp.trigger('cl:updateEyeColor', val);
	}
);
watch(
	() => character.value.eyebrows.height,
	(val) => {
		updateFeature(6, val);
	}
);
watch(
	() => character.value.eyebrows.thickness,
	() => {
		updateEyebrows();
	}
);
watch(
	() => character.value.hair.primaryColorId,
	() => {
		updateHairColors();
	}
);
watch(
	() => character.value.hair.secondaryColorId,
	() => {
		updateHairColors();
	}
);
watch(
	() => character.value.hair.facialColorId,
	() => {
		updateFacialHair();
	}
);
watch(
	() => character.value.noseLips.height,
	(val) => {
		updateFeature(1, val);
	}
);
watch(
	() => character.value.noseLips.thickness1,
	(val) => {
		updateFeature(0, val);
	}
);
watch(
	() => character.value.noseLips.thickness2,
	(val) => {
		updateFeature(2, val);
	}
);
watch(
	() => character.value.noseLips.thickness3,
	(val) => {
		updateFeature(3, val);
	}
);
watch(
	() => character.value.noseLips.thickness4,
	(val) => {
		updateFeature(4, val);
	}
);
watch(
	() => character.value.noseLips.thickness5,
	(val) => {
		updateFeature(5, val);
	}
);
watch(
	() => character.value.noseLips.thickness6,
	(val) => {
		updateFeature(12, val);
	}
);
watch(
	() => character.value.cheeks.height,
	(val) => {
		updateFeature(8, val);
	}
);
watch(
	() => character.value.cheeks.thickness1,
	(val) => {
		updateFeature(9, val);
	}
);
watch(
	() => character.value.cheeks.thickness2,
	(val) => {
		updateFeature(10, val);
	}
);
watch(
	() => character.value.lowerFace.height,
	(val) => {
		updateFeature(15, val);
	}
);
watch(
	() => character.value.lowerFace.thickness1,
	(val) => {
		updateFeature(13, val);
	}
);
watch(
	() => character.value.lowerFace.thickness2,
	(val) => {
		updateFeature(14, val);
	}
);
watch(
	() => character.value.lowerFace.thickness3,
	(val) => {
		updateFeature(16, val);
	}
);
watch(
	() => character.value.lowerFace.thickness4,
	(val) => {
		updateFeature(17, val);
	}
);
watch(
	() => character.value.lowerFace.thickness5,
	(val) => {
		updateFeature(18, val);
	}
);
watch(
	() => character.value.lowerFace.thickness6,
	(val) => {
		updateFeature(19, val);
	}
);
const confirmCharacter = () => {
	if (!mp) return;
	const model = character.value.gender === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01';
	const nationality = nationalityOptions.value[nationalityIndex.value];
	mp.trigger(
		'cl:createCharacter',
		model,
		character.value.nume,
		character.value.prenume,
		character.value.varsta,
		character.value.inaltime,
		nationality,
		character.value.gender
	);
	charCreatorVisible.value = false;
};
const randomize = () => {
	character.value.gender = Math.random() < 0.5 ? 'male' : 'female';
	character.value.nume = 'RandomNume';
	character.value.prenume = 'RandomPrenume';
	character.value.varsta = Math.floor(Math.random() * 50 + 18).toString();
	character.value.inaltime = Math.floor(Math.random() * 40 + 160).toString();
	nationalityIndex.value = Math.floor(Math.random() * nationalityOptions.value.length);
	momIndex.value = Math.floor(Math.random() * momOptions.value.length);
	character.value.motherId = momOptions.value[momIndex.value].id;
	dadIndex.value = Math.floor(Math.random() * dadOptions.value.length);
	character.value.fatherId = dadOptions.value[dadIndex.value].id;
	eyebrowTypeIndex.value = Math.floor(Math.random() * eyebrowTypeOptions.value.length);
	hairTypeIndex.value = Math.floor(Math.random() * hairTypeOptions.value.length);
	facialHairIndex.value = Math.floor(Math.random() * facialHairOptions.value.length);
	sunDamageIndex.value = Math.floor(Math.random() * sunDamageOptions.value.length);
	updateSunDamage();
	molesIndex.value = Math.floor(Math.random() * molesOptions.value.length);
	updateMoles();
	character.value.similarity = Math.floor(Math.random() * 51);
	character.value.eyes.size = Math.floor(Math.random() * 51);
	character.value.eyebrows.height = Math.floor(Math.random() * 51);
	character.value.eyebrows.thickness = Math.floor(Math.random() * 51);
	for (const key in character.value.noseLips) {
		character.value.noseLips[key] = Math.floor(Math.random() * 51);
	}
	for (const key in character.value.cheeks) {
		if (typeof character.value.cheeks[key] === 'number') character.value.cheeks[key] = Math.floor(Math.random() * 51);
	}
	for (const key in character.value.lowerFace) {
		character.value.lowerFace[key] = Math.floor(Math.random() * 51);
	}
	const randomEye = eyeColors.value[Math.floor(Math.random() * eyeColors.value.length)];
	character.value.eyes.colorId = randomEye.id;
	const randomPrimary = hairColors.value[Math.floor(Math.random() * hairColors.value.length)];
	character.value.hair.primaryColorId = randomPrimary.id;
	const randomSecondary = hairColors.value[Math.floor(Math.random() * hairColors.value.length)];
	character.value.hair.secondaryColorId = randomSecondary.id;
	const randomFacial = hairColors.value[Math.floor(Math.random() * hairColors.value.length)];
	character.value.hair.facialColorId = randomFacial.id;
	updateHairType();
};
// Initialize
onMounted(() => {
	mp.trigger('cl:loadCharacterData');
	mp.trigger('cl:loadAppearanceData');
	// No cl:openClothes since no clothing customization
});


// Event handlers for loading data (map back to UI)
mp.events.add('receiveCharacterData', (characterData) => {
	if (characterData && characterData.name) {
		const nameParts = characterData.name.split(' ');
		if (nameParts.length >= 2) {
			character.value.prenume = nameParts[0];
			character.value.nume = nameParts.slice(1).join(' ');
		}
	}
	if (characterData && characterData.model) {
		character.value.gender = characterData.model === 'mp_m_freemode_01' ? 'male' : 'female';
	}
	if (characterData && characterData.age) {
		character.value.varsta = characterData.age;
	}
	if (characterData && characterData.weight) {
		character.value.inaltime = characterData.weight; // Map weight to inaltime if needed
	}
	if (characterData && characterData.nationality) {
		const index = nationalityOptions.value.indexOf(characterData.nationality);
		if (index !== -1) nationalityIndex.value = index;
	}
});
mp.events.add('cl:receiveAppearanceData', (appearanceData) => {
	console.log('Received appearance data:', appearanceData);
	try {
		// Update head blend data (parents and similarity)
		if (appearanceData.headBlend && appearanceData.headBlend.length >= 9) {
			const fatherId = appearanceData.headBlend[0] || 0;
			const motherId = appearanceData.headBlend[1] || 0;
			const sim = appearanceData.headBlend[6] || 0; // -1 to 1
			character.value.similarity = 25 * (1 - sim); // Map back to 0-50
			const momIdx = momOptions.value.findIndex((m) => m.id === motherId);
			if (momIdx !== -1) momIndex.value = momIdx;
			const dadIdx = dadOptions.value.findIndex((d) => d.id === fatherId);
			if (dadIdx !== -1) dadIndex.value = dadIdx;
			character.value.fatherId = fatherId;
			character.value.motherId = motherId;
		}
		// Update facial features
		if (appearanceData.faceFeatures && Array.isArray(appearanceData.faceFeatures)) {
			const features = appearanceData.faceFeatures.slice(0, 20);
			character.value.eyes.size = 25 + (features[11] || 0) * 25;
			character.value.eyebrows.height = 25 + (features[6] || 0) * 25;
			character.value.eyebrows.thickness = 25 + (features[7] || 0) * 25; // Assuming thickness maps to feature 7
			character.value.noseLips.thickness1 = 25 + (features[0] || 0) * 25;
			character.value.noseLips.height = 25 + (features[1] || 0) * 25;
			character.value.noseLips.thickness2 = 25 + (features[2] || 0) * 25;
			character.value.noseLips.thickness3 = 25 + (features[3] || 0) * 25;
			character.value.noseLips.thickness4 = 25 + (features[4] || 0) * 25;
			character.value.noseLips.thickness5 = 25 + (features[5] || 0) * 25;
			character.value.noseLips.thickness6 = 25 + (features[12] || 0) * 25;
			character.value.cheeks.height = 25 + (features[8] || 0) * 25;
			character.value.cheeks.thickness1 = 25 + (features[9] || 0) * 25;
			character.value.cheeks.thickness2 = 25 + (features[10] || 0) * 25;
			character.value.lowerFace.height = 25 + (features[15] || 0) * 25;
			character.value.lowerFace.thickness1 = 25 + (features[13] || 0) * 25;
			character.value.lowerFace.thickness2 = 25 + (features[14] || 0) * 25;
			character.value.lowerFace.thickness3 = 25 + (features[16] || 0) * 25;
			character.value.lowerFace.thickness4 = 25 + (features[17] || 0) * 25;
			character.value.lowerFace.thickness5 = 25 + (features[18] || 0) * 25;
			character.value.lowerFace.thickness6 = 25 + (features[19] || 0) * 25;
		}
		// Update hair color
		if (appearanceData.hairColor !== undefined) {
			character.value.hair.primaryColorId = appearanceData.hairColor;
		}
		if (appearanceData.hairHighlightColor !== undefined) {
			character.value.hair.secondaryColorId = appearanceData.hairHighlightColor;
		}
		// Update eye color
		if (appearanceData.eyeColor !== undefined) {
			character.value.eyes.colorId = appearanceData.eyeColor;
		}
		// Update head overlays
		if (appearanceData.headOverlays && Array.isArray(appearanceData.headOverlays)) {
			const overlays = appearanceData.headOverlays;
			// Eyebrows (overlay 2)
			if (overlays[2]) {
				const overlay = overlays[2];
				const eyebrowIdx = eyebrowTypeOptions.value.findIndex((e) => e.id === (overlay[0] || 0));
				if (eyebrowIdx !== -1) eyebrowTypeIndex.value = eyebrowIdx;
				character.value.eyebrows.thickness = (overlay[1] || 0) * 50; // opacity to thickness
			}
			// Facial Hair (overlay 1)
			if (overlays[1]) {
				const overlay = overlays[1];
				const facialIdx = facialHairOptions.value.findIndex((f) => f.id === (overlay[0] || 0));
				if (facialIdx !== -1) facialHairIndex.value = facialIdx;
				character.value.hair.facialColorId = overlay[2] || 0;
			}
			// Sun Damage (overlay 7)
			if (overlays[7]) {
				const overlay = overlays[7];
				const sunIdx = sunDamageOptions.value.findIndex((s) => s.id === (overlay[0] || 0));
				if (sunIdx !== -1) sunDamageIndex.value = sunIdx;
			}
			// Moles (overlay 9)
			if (overlays[9]) {
				const overlay = overlays[9];
				const molesIdx = molesOptions.value.findIndex((m) => m.id === (overlay[0] || 0));
				if (molesIdx !== -1) molesIndex.value = molesIdx;
			}
		}
		console.log('Updated appearance data successfully');
	} catch (error) {
		console.error('Error processing appearance data:', error);
	}
});
</script>
<style scoped>
input[type='range'].slider-thumb-custom {
	-webkit-appearance: none;
	appearance: none;
}

input[type='range'].slider-thumb-custom::-webkit-slider-runnable-track {
	height: 1.3vh;
}

input[type='range'].slider-thumb-custom::-moz-range-track {
	height: 1.3vh;
	background-color: #ec407a;
}

input[type='range'].slider-thumb-custom::-webkit-slider-thumb {
	-webkit-appearance: none;
	appearance: none;
	width: 1vh;
	height: 2vh;
	background-color: #ec407a;
	position: relative;
	cursor: pointer;
	margin-top: -0.35vh;
	transition: background-color 0.2s ease;
}

input[type='range'].slider-thumb-custom::-moz-range-thumb {
	width: 1vh;
	height: 2vh;
	background-color: #ec407a;
	border-radius: 0.5vh;
	cursor: pointer;
	transition: background-color 0.2s ease;
}
</style>
