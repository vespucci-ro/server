<template>
	<div v-if="characterCreationVisible"
		class="w-screen h-screen flex flex-row justify-between fixed top-0 left-0 bg-radient-circle-c to-100% from-80% from-transparent to-black">
		<!-- Left side -->
		<div class="w-full bg-blue-400/0 ml-24 h-full relative">
			<div v-for="(button, index) in leftSideButtons" :key="button.id"
				:style="{ ...getButtonPosition(index), clipPath: 'polygon(20% 0%, 80% 0%, 85% 2%, 90% 5%, 93% 8%, 95% 10%, 97% 13%, 98% 16%, 99% 20%, 100% 30%, 100% 70%, 99% 80%, 98% 84%, 97% 87%, 95% 90%, 93% 92%, 90% 95%, 85% 98%, 80% 100%, 20% 100%, 15% 98%, 10% 95%, 7% 92%, 5% 90%, 3% 87%, 2% 84%, 1% 80%, 0% 70%, 0% 30%, 1% 20%, 2% 16%, 3% 13%, 5% 10%, 7% 8%, 10% 5%, 15% 2%)' }"
				@click="selectedButton = button.id" :class="[
					'w-28 h-28 !font-montserrat flex items-center justify-center absolute transition-all duration-300 cursor-pointer group',
					selectedButton === button.id
						? 'bg-[#ff3251] glow-6 glow-[#ff3251] border-transparent'
						: 'bg-black/60 border border-white/20 hover:glow-6 hover:glow-[#ff3251] hover:bg-[#ff3251] hover:border-transparent'
				]">
				<i :class="`fa-solid ${button.icon} text-white text-3xl`"></i>
				<span :class="[
					'absolute uppercase font-extrabold left-32 whitespace-nowrap text-white/50 text-lg   rounded-lg  transition-all duration-300',
					selectedButton === button.id
						? 'opacity-100 translate-x-0'
						: 'opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'
				]">
					{{ button.text }}
				</span>
			</div>
		</div>
		<!-- Center side -->
		<div class="w-full bg-blue-500/0 h-full flex gap-2 flex-col items-center justify-end pb-3">
			<button @click="randomize"
				class="px-8 py-3 w-[20rem] bg-white/15 font-montserrat border-t-2 hover:border-t-4 transition-all border-t-[#ffffff2e] text-white rounded-sm hover:opacity-80 transition-all flex flex-row items-center justify-center">
				<i class="fas fa-dice text-white text-lg"></i>
				<span class="-mb-1 ml-2 uppercase font-extrabold">Randomize</span>
			</button>
			<button @click="resetCharacter"
				class="px-8 py-3 w-[20rem] bg-white/15 font-montserrat border-t-2 hover:border-t-4 transition-all border-t-[#ffffff2e] text-white rounded-sm hover:opacity-80 transition-all flex flex-row items-center justify-center">
				<i class="fas fa-undo text-white text-lg"></i>
				<span class="-mb-1 ml-2 uppercase font-extrabold">Reset</span>
			</button>
			<button @click="confirmCharacter"
				class="px-8 py-3 w-[20rem] border-t-2 hover:border-t-4 transition-all border-t-[#8b1224] bg-[#cf1935] font-montserrat font-extrabold text-white rounded-sm hover:opacity-80 uppercase">Finalizeaza</button>
			<div class="flex flex-col items-center gap-1">
				<div class="flex flex-row items-center gap-1">
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">Drag</p>
					<i class="fa-utility-fill text-[#fd2c4b] fa-semibold fa-arrow-pointer"></i>
					<p class="text-[#fd2c4b] text-xs font-extrabold font-montserrat uppercase">LEFT/RIGHT</p>
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru ROTATIE</p>
				</div>
				<div class="flex flex-row items-center gap-1">
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">Scroll</p>
					<p class="text-[#fd2c4b] text-xs font-extrabold font-montserrat uppercase">UP/DOWN + LEFT CTRL</p>
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru ZOOM</p>
				</div>
				<div class="flex flex-row items-center gap-1">
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">DRAG</p>
					<p class="text-[#fd2c4b] text-xs font-extrabold font-montserrat uppercase">UP/DOWN</p>
					<p class="text-white text-xs font-montserrat font-extrabold uppercase">pentru a muta camera in sus
						si in jos</p>
				</div>
			</div>

		</div>
		<!-- Right side -->
		<div
			class="w-full bg-gradient-to-l from-black to-transparent h-full flex flex-col items-end py-6 px-6 overflow-y-auto custom-scrollbar">
			<!-- ADN Page -->
			<div v-if="selectedButton === 'adn'" class="w-full max-w-md">
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">ADN CARACTER</span>

				<!-- Name Input -->
				<div class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Prenume</label>
					<input v-model="character.prenume" type="text" @input="errors.prenume = ''"
						:class="['w-full bg-black/30 border rounded px-2.5 py-1.5 text-sm text-white font-montserrat focus:border-[#ff3251] outline-none transition-all', errors.prenume ? 'border-red-500' : 'border-white/10']"
						placeholder="Prenume...">
					<p v-if="errors.prenume" class="text-red-500 text-[10px] mt-1 font-montserrat">{{ errors.prenume }}
					</p>
				</div>

				<!-- Surname Input -->
				<div class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Nume</label>
					<input v-model="character.nume" type="text" @input="errors.nume = ''"
						:class="['w-full bg-black/30 border rounded px-2.5 py-1.5 text-sm text-white font-montserrat focus:border-[#ff3251] outline-none transition-all', errors.nume ? 'border-red-500' : 'border-white/10']"
						placeholder="Nume...">
					<p v-if="errors.nume" class="text-red-500 text-[10px] mt-1 font-montserrat">{{ errors.nume }}</p>
				</div>

				<!-- Gender Selection -->
				<div class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Gen</label>
					<div class="flex gap-2">
						<button @click="setGender('male')"
							:class="['flex-1 py-1.5 rounded text-xs font-montserrat font-semibold transition-all', character.gender === 'male' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:border-white/30']">
							<i class="fas fa-mars mr-1 text-[10px]"></i> BARBAT
						</button>
						<button @click="setGender('female')"
							:class="['flex-1 py-1.5 rounded text-xs font-montserrat font-semibold transition-all', character.gender === 'female' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:border-white/30']">
							<i class="fas fa-venus mr-1 text-[10px]"></i> FEMEIE
						</button>
					</div>
				</div>

				<!-- Calendar for Age -->
				<div class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Data
						Nasterii (Varsta: {{ character.varsta }})</label>
					<div
						:class="['bg-black/30 border rounded p-2', errors.varsta ? 'border-red-500' : 'border-white/10']">
						<div class="flex items-center justify-between mb-1.5">
							<button @click="changeMonth(-1)"
								class="w-6 h-6 bg-black/20 rounded hover:bg-white/20 transition-all flex items-center justify-center">
								<i class="fas fa-chevron-left text-white text-[10px]"></i>
							</button>
							<span class="text-white font-montserrat font-semibold text-xs">{{ months[selectedMonth]
							}}</span>
							<button @click="changeMonth(1)"
								class="w-6 h-6 bg-black/20 rounded hover:bg-white/20 transition-all flex items-center justify-center">
								<i class="fas fa-chevron-right text-white text-[10px]"></i>
							</button>
						</div>
						<div class="mb-1.5">
							<input v-model.number="selectedYear" @blur="validateYear" type="number"
								class="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-xs text-white font-montserrat text-center outline-none focus:border-[#ff3251]">
						</div>
						<div class="max-h-32 overflow-y-auto custom-scrollbar">
							<div class="grid grid-cols-7 gap-1">
								<div v-for="day in calendarDays" :key="day.num" @click="selectDay(day)"
									:class="['aspect-square flex items-center justify-center rounded text-[10px] font-montserrat cursor-pointer transition-all', day.current ? (selectedDay === day.num ? 'bg-[#8b1224] text-white font-bold' : 'bg-[#cf1935]/40 text-white hover:bg-[#cf1935]/60') : 'bg-black/20 text-white/30']">
									{{ day.num }}
								</div>
							</div>
						</div>
					</div>
					<p v-if="errors.varsta" class="text-red-500 text-[10px] mt-1 font-montserrat">{{ errors.varsta }}
					</p>
				</div>

				<!-- Height -->
				<div class="mb-2.5">
					<div class="flex justify-between items-center mb-1">
						<label
							class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">Inaltime</label>
						<span class="text-white text-xs font-montserrat font-bold">{{ character.inaltime }} cm</span>
					</div>
					<div class="flex items-center gap-1.5">
						<button @click="character.inaltime = Math.max(150, character.inaltime - 1)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-left text-white text-[9px]"></i>
						</button>
						<input v-model.number="character.inaltime" type="range" min="150" max="200"
							class="flex-1 range-custom">
						<button @click="character.inaltime = Math.min(200, character.inaltime + 1)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-right text-white text-[9px]"></i>
						</button>
					</div>
				</div>

				<!-- Parents -->
				<div class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Selectie
						Mama</label>
					<div
						:class="['grid grid-cols-4 gap-1 max-h-44 overflow-y-auto pr-1 custom-scrollbar rounded', errors.motherId ? 'ring-1 ring-red-500' : '']">
						<div v-for="mom in momOptions" :key="mom.id" @click="selectMother(mom.id)"
							:class="['relative aspect-square bg-black/60 border-2 rounded cursor-pointer transition-all overflow-hidden group', character.motherId === mom.id ? 'border-[#ff3251] ring-2 ring-[#ff3251]/50' : 'border-white/10 hover:border-white/30']">
							<img :src="`assets/characters/CharacterCreator-GTAO-Parent-Female-${mom.name}.webp`"
								:alt="mom.name" class="w-full h-full object-cover" />
							<div
								:class="['absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent py-1 px-1 transition-all', character.motherId === mom.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100']">
								<p class="text-white text-[10px] font-montserrat font-bold text-center uppercase">{{
									mom.name }}</p>
							</div>
						</div>
					</div>
					<p v-if="errors.motherId" class="text-red-500 text-[10px] mt-1 font-montserrat">{{ errors.motherId
					}}</p>
				</div>

				<div class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Selectie
						Tata</label>
					<div
						:class="['grid grid-cols-4 gap-1 max-h-44 overflow-y-auto pr-1 custom-scrollbar rounded', errors.fatherId ? 'ring-1 ring-red-500' : '']">
						<div v-for="dad in dadOptions" :key="dad.id" @click="selectFather(dad.id)"
							:class="['relative aspect-square bg-black/60 border-2 rounded cursor-pointer transition-all overflow-hidden group', character.fatherId === dad.id ? 'border-[#ff3251] ring-2 ring-[#ff3251]/50' : 'border-white/10 hover:border-white/30']">
							<img :src="`assets/characters/CharacterCreator-GTAO-Parent-Male-${dad.name}.webp`"
								:alt="dad.name" class="w-full h-full object-cover" />
							<div
								:class="['absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent py-1 px-1 transition-all', character.fatherId === dad.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100']">
								<p class="text-white text-[10px] font-montserrat font-bold text-center uppercase">{{
									dad.name }}</p>
							</div>
						</div>
					</div>
					<p v-if="errors.fatherId" class="text-red-500 text-[10px] mt-1 font-montserrat">{{ errors.fatherId
					}}</p>
				</div>

				<!-- Similarity -->
				<div class="mb-2.5">
					<div class="flex justify-between items-center mb-1">
						<label
							class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">Similaritate</label>
						<span class="text-white text-xs font-montserrat font-bold">{{ character.similarity }}%</span>
					</div>
					<div class="flex items-center gap-1.5">
						<button @click="character.similarity = Math.max(0, character.similarity - 1); updateParents()"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-left text-white text-[9px]"></i>
						</button>
						<input v-model.number="character.similarity" @input="updateParents" type="range" min="0"
							max="100" class="flex-1 range-custom">
						<button @click="character.similarity = Math.min(100, character.similarity + 1); updateParents()"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-right text-white text-[9px]"></i>
						</button>
					</div>
				</div>
			</div>

			<!-- Face Page -->
			<div v-if="selectedButton === 'face'" class="w-full max-w-md">
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">FATA CARACTER</span>

				<!-- Feature Tabs -->
				<div class="flex gap-1.5 mb-3">
					<button @click="featureTab = 'nose'"
						:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'nose' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Nas
						& Buze</button>
					<button @click="featureTab = 'cheeks'"
						:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'cheeks' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Obraji</button>
					<button @click="featureTab = 'chin'"
						:class="['px-2.5 py-1.5 rounded text-[10px] font-montserrat font-bold uppercase transition-all', featureTab === 'chin' ? 'bg-[#ff3251] text-white' : 'bg-black/30 border border-white/10 text-white/60 hover:bg-black/50']">Barbie</button>
				</div>

				<!-- Nose & Lips Sliders -->
				<div v-if="featureTab === 'nose'" class="space-y-2">
					<div v-for="(slider) in noseLipsSliders" :key="slider.id" class="mb-2">
						<div class="flex justify-between items-center mb-1">
							<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{
								slider.label }}</label>
							<span class="text-white text-xs font-montserrat font-bold">{{ character.features[slider.id]
							}}</span>
						</div>
						<div class="flex items-center gap-1.5">
							<button
								@click="character.features[slider.id] = Math.max(0, character.features[slider.id] - 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-left text-white text-[9px]"></i>
							</button>
							<input v-model.number="character.features[slider.id]"
								@input="updateFeature(slider.id, character.features[slider.id])" type="range" min="0"
								max="50" class="flex-1 range-custom">
							<button
								@click="character.features[slider.id] = Math.min(50, character.features[slider.id] + 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-right text-white text-[9px]"></i>
							</button>
						</div>
					</div>
				</div>

				<!-- Cheeks Sliders -->
				<div v-if="featureTab === 'cheeks'" class="space-y-2">
					<div v-for="(slider) in cheeksSliders" :key="slider.id" class="mb-2">
						<div class="flex justify-between items-center mb-1">
							<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{
								slider.label }}</label>
							<span class="text-white text-xs font-montserrat font-bold">{{ character.features[slider.id]
							}}</span>
						</div>
						<div class="flex items-center gap-1.5">
							<button
								@click="character.features[slider.id] = Math.max(0, character.features[slider.id] - 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-left text-white text-[9px]"></i>
							</button>
							<input v-model.number="character.features[slider.id]"
								@input="updateFeature(slider.id, character.features[slider.id])" type="range" min="0"
								max="50" class="flex-1 range-custom">
							<button
								@click="character.features[slider.id] = Math.min(50, character.features[slider.id] + 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-right text-white text-[9px]"></i>
							</button>
						</div>
					</div>
				</div>

				<!-- Lower Face Sliders -->
				<div v-if="featureTab === 'chin'" class="space-y-2">
					<div v-for="(slider) in lowerFaceSliders" :key="slider.id" class="mb-2">
						<div class="flex justify-between items-center mb-1">
							<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">{{
								slider.label }}</label>
							<span class="text-white text-xs font-montserrat font-bold">{{
								character.features[slider.id] }}</span>
						</div>
						<div class="flex items-center gap-1.5">
							<button
								@click="character.features[slider.id] = Math.max(0, character.features[slider.id] - 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-left text-white text-[9px]"></i>
							</button>
							<input v-model.number="character.features[slider.id]"
								@input="updateFeature(slider.id, character.features[slider.id])" type="range" min="0"
								max="50" class="flex-1 range-custom">
							<button
								@click="character.features[slider.id] = Math.min(50, character.features[slider.id] + 1); updateFeature(slider.id, character.features[slider.id])"
								class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
								<i class="fas fa-chevron-right text-white text-[9px]"></i>
							</button>
						</div>
					</div>
				</div>

				<!-- Eye Color -->
				<div class="mt-3">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1.5 uppercase tracking-wide">Culoare
						Ochi</label>
					<div class="grid grid-cols-10 gap-1">
						<div v-for="color in hairColors" :key="'eye-' + color.id"
							@click="character.eyes.colorId = color.id; updateEyeColor(color.id)"
							:class="['aspect-square rounded cursor-pointer border-2 transition-all', character.eyes.colorId === color.id ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20 hover:border-white/40']"
							:style="{ backgroundColor: color.hex }"></div>
					</div>
				</div>
			</div>

			<!-- Head Page -->
			<div v-if="selectedButton === 'head'" class="w-full max-w-md">
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">CAP CARACTER</span>

				<!-- Hair Type -->
				<div class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Tip
						Par</label>
					<div class="flex items-center gap-2">
						<button @click="prevHair"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-left text-white text-[10px]"></i>
						</button>
						<span class="flex-1 text-center text-white text-xs font-montserrat font-semibold">{{
							hairTypeOptions[hairTypeIndex].name }}</span>
						<button @click="nextHair"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-right text-white text-[10px]"></i>
						</button>
					</div>
				</div>

				<!-- Hair Color -->
				<div class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1.5 uppercase tracking-wide">Culoare
						Par</label>
					<div class="grid grid-cols-10 gap-1">
						<div v-for="color in hairColors" :key="'hair-' + color.id" @click="updateHairColor(color.id)"
							:class="['aspect-square rounded cursor-pointer border-2 transition-all', character.hair.primaryColorId === color.id ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20 hover:border-white/40']"
							:style="{ backgroundColor: color.hex }"></div>
					</div>
				</div>

				<!-- Facial Hair (Male only) -->
				<div v-if="character.gender === 'male'" class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Tip
						Barba</label>
					<div class="flex items-center gap-2">
						<button @click="prevBeard"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-left text-white text-[10px]"></i>
						</button>
						<span class="flex-1 text-center text-white text-xs font-montserrat font-semibold">{{
							facialHairOptions[facialHairIndex].name }}</span>
						<button @click="nextBeard"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-right text-white text-[10px]"></i>
						</button>
					</div>
				</div>

				<!-- Facial Hair Color (Male only) -->
				<div v-if="character.gender === 'male'" class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1.5 uppercase tracking-wide">Culoare
						Barba</label>
					<div class="grid grid-cols-10 gap-1">
						<div v-for="color in hairColors" :key="'beard-' + color.id" @click="updateBeardColor(color.id)"
							:class="['aspect-square rounded cursor-pointer border-2 transition-all', character.hair.facialColorId === color.id ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20 hover:border-white/40']"
							:style="{ backgroundColor: color.hex }"></div>
					</div>
				</div>

				<!-- Eyebrows Type -->
				<div class="mb-2.5">
					<label class="text-white/70 font-montserrat text-[10px] block mb-1 uppercase tracking-wide">Tip
						Sprancene</label>
					<div class="flex items-center gap-2">
						<button @click="prevEyebrows"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-left text-white text-[10px]"></i>
						</button>
						<span class="flex-1 text-center text-white text-xs font-montserrat font-semibold">Sprancene {{
							eyebrowsIndex + 1 }}</span>
						<button @click="nextEyebrows"
							class="px-2 py-1.5 bg-black/30 border border-white/10 rounded hover:bg-black/50 transition-all">
							<i class="fas fa-chevron-right text-white text-[10px]"></i>
						</button>
					</div>
				</div>

				<!-- Eyebrows Color -->
				<div class="mb-2.5">
					<label
						class="text-white/70 font-montserrat text-[10px] block mb-1.5 uppercase tracking-wide">Culoare
						Sprancene</label>
					<div class="grid grid-cols-10 gap-1">
						<div v-for="color in hairColors" :key="'eyebrows-' + color.id"
							@click="updateEyebrowsColor(color.id)"
							:class="['aspect-square rounded cursor-pointer border-2 transition-all', character.hair.secondaryColorId === color.id ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20 hover:border-white/40']"
							:style="{ backgroundColor: color.hex }"></div>
					</div>
				</div>

				<!-- Eyebrows Height (Feature 6) -->
				<div class="mb-2.5">
					<div class="flex justify-between items-center mb-1">
						<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">Inaltime
							Sprancene</label>
						<span class="text-white text-xs font-montserrat font-bold">{{ character.eyebrows.height
						}}</span>
					</div>
					<div class="flex items-center gap-1.5">
						<button
							@click="character.eyebrows.height = Math.max(0, character.eyebrows.height - 1); updateFeature(6, character.eyebrows.height)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-left text-white text-[9px]"></i>
						</button>
						<input v-model.number="character.eyebrows.height"
							@input="updateFeature(6, character.eyebrows.height)" type="range" min="0" max="50"
							class="flex-1 range-custom">
						<button
							@click="character.eyebrows.height = Math.min(50, character.eyebrows.height + 1); updateFeature(6, character.eyebrows.height)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-right text-white text-[9px]"></i>
						</button>
					</div>
				</div>

				<!-- Eyebrows Forward (Feature 7) -->
				<div class="mb-2.5">
					<div class="flex justify-between items-center mb-1">
						<label class="text-white/70 font-montserrat text-[10px] uppercase tracking-wide">Proeminenta
							Sprancene</label>
						<span class="text-white text-xs font-montserrat font-bold">{{ character.eyebrows.forward
						}}</span>
					</div>
					<div class="flex items-center gap-1.5">
						<button
							@click="character.eyebrows.forward = Math.max(0, character.eyebrows.forward - 1); updateFeature(7, character.eyebrows.forward)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-left text-white text-[9px]"></i>
						</button>
						<input v-model.number="character.eyebrows.forward"
							@input="updateFeature(7, character.eyebrows.forward)" type="range" min="0" max="50"
							class="flex-1 range-custom">
						<button
							@click="character.eyebrows.forward = Math.min(50, character.eyebrows.forward + 1); updateFeature(7, character.eyebrows.forward)"
							class="w-6 h-6 bg-black/30 hover:bg-[#cf1935] border border-white/10 rounded flex items-center justify-center transition-all">
							<i class="fas fa-chevron-right text-white text-[9px]"></i>
						</button>
					</div>
				</div>
			</div>

			<!-- Clothes Page -->
			<div v-if="selectedButton === 'clothes'" class="w-full max-w-md">
				<span class="text-white/80 font-montserrat font-semibold text-xs w-full uppercase">ACUM EDITEZI</span>
				<span class="text-white font-montserrat font-bold text-lg w-full block mb-4">HAINE CARACTER</span>

				<div v-if="!mp || clothingCategories.every(cat => cat.items.length === 0)"
					class="text-white/60 text-center py-12 font-montserrat">
					<i class="fas fa-shirt text-4xl mb-3 opacity-50"></i>
					<p>Incarcare haine...</p>
				</div>

				<div v-else class="space-y-2.5">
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

						<!-- Dropdown Content -->
						<transition enter-active-class="transition-all duration-300 ease-out"
							enter-from-class="opacity-0 max-h-0" enter-to-class="opacity-100 max-h-[2000px]"
							leave-active-class="transition-all duration-200 ease-in"
							leave-from-class="opacity-100 max-h-[2000px]" leave-to-class="opacity-0 max-h-0">
							<div v-if="expandedCategory === category.id" class="mt-2 space-y-2.5 overflow-hidden">
								<div v-for="item in category.items" :key="item.id + '-' + item.isProp"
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

									<!-- Controls Grid -->
									<div class="grid grid-cols-2 gap-3">
										<!-- Model Control -->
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
														@input="updateClothingItem(item)" type="range"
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

										<!-- Texture Control -->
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
														@input="updateClothingItem(item)" type="range"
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
			</div>
		</div>
	</div>
</template>
<script setup>
import { onBeforeUnmount, computed, watch } from 'vue';
import { onMounted, ref } from 'vue';

const leftSideButtons = ref([
	{ id: 'adn', text: 'ADN', icon: 'fa-dna' },
	{ id: 'face', text: 'Fata', icon: 'fa-head-side' },
	{ id: 'head', text: 'Cap', icon: 'fa-scissors' },
	// { id: 'clothes', text: 'Haine', icon: 'fa-tshirt' }
]);

const mp = window.mp;

const characterCreationVisible = ref(false);
const selectedButton = ref('adn');
const selectedHeadCategory = ref(null);

// Error states
const errors = ref({
	nume: '',
	prenume: '',
	varsta: '',
	motherId: '',
	fatherId: ''
});

// Character data
// Character data
const character = ref({
	nume: '',
	prenume: '',
	varsta: 21,
	inaltime: 175,
	gender: 'male',
	similarity: 25,
	fatherId: null,
	motherId: null,
	eyes: { size: 25, colorId: 0 },
	eyebrows: { height: 25, forward: 25 },
	hair: { primaryColorId: 0, secondaryColorId: 0, facialColorId: 0 },
	features: Array(20).fill(25) // 0-19
});

// Data Options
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

const maleHairOptions = ref([
	{ id: 0, name: 'Ras Complet' },
	{ id: 1, name: 'Scurt Militar' },
	{ id: 2, name: 'Creasta Falsa' },
	{ id: 3, name: 'Hipster' },
	{ id: 4, name: 'Carare Laterala' },
	{ id: 5, name: 'Tuns Scurt' },
	{ id: 6, name: 'Motociclist' },
	{ id: 7, name: 'Coada de Cal' },
	{ id: 8, name: 'Codite Afro' },
	{ id: 9, name: 'Dat pe Spate' },
	{ id: 10, name: 'Scurt Periat' },
	{ id: 11, name: 'tepos' },
	{ id: 12, name: 'Caesar' },
	{ id: 13, name: 'Filat' },
	{ id: 14, name: 'Dread-uri' },
	{ id: 15, name: 'Par Lung' },
	{ id: 16, name: 'Bucle Rebele' }
]);

const femaleHairOptions = ref([
	{ id: 0, name: 'Ras Complet' },
	{ id: 1, name: 'Scurt' },
	{ id: 2, name: 'Bob Stratificat' },
	{ id: 3, name: 'Codite' },
	{ id: 4, name: 'Coada de Cal' },
	{ id: 5, name: 'Creasta Împletita' },
	{ id: 6, name: 'Împletituri' },
	{ id: 7, name: 'Bob' },
	{ id: 8, name: 'Creasta Falsa' },
	{ id: 9, name: 'Coc Frantuzesc' },
	{ id: 10, name: 'Bob Lung' },
	{ id: 11, name: 'Prins Lejer' }
]);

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

const facialHairOptions = ref([
	{ id: 255, name: 'Barbierit' },
	{ id: 0, name: 'Barba Scurta' },
	{ id: 1, name: 'Balbo' },
	{ id: 2, name: 'Barba Rotunda' },
	{ id: 3, name: 'Cioc' }
]);



const hairTypeOptions = computed(() =>
	character.value.gender === 'male' ? maleHairOptions.value : femaleHairOptions.value
);
const hairTypeIndex = ref(0);
const facialHairIndex = ref(0);
const eyebrowsIndex = ref(0);
const maxEyebrowsStyles = 33; // GTA V has 33 eyebrow styles

// Calendar
const selectedYear = ref(2000);
const selectedMonth = ref(0);
const selectedDay = ref(1);
const months = [
	'IANUARIE',
	'FEBRUARIE',
	'MARTIE',
	'APRILIE',
	'MAI',
	'IUNIE',
	'IULIE',
	'AUGUST',
	'SEPTEMBRIE',
	'OCTOMBRIE',
	'NOIEMBRIE',
	'DECEMBRIE'
];
const daysInMonth = computed(() => new Date(selectedYear.value, selectedMonth.value + 1, 0).getDate());
const startDayOffset = computed(() => new Date(selectedYear.value, selectedMonth.value, 1).getDay());

const calendarDays = computed(() => {
	let days = [];
	let prevMonthDays = new Date(selectedYear.value, selectedMonth.value, 0).getDate();
	for (let i = startDayOffset.value - 1; i >= 0; i--) {
		days.push({ num: prevMonthDays - i, current: false });
	}
	for (let i = 1; i <= daysInMonth.value; i++) {
		days.push({ num: i, current: true });
	}
	return days;
});

// Face Features Tabs with Correct IDs
const featureTab = ref('nose');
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
	{ label: 'Gaură Barbie', key: 'chinHole', id: 18 },
	{ label: 'Grosime Gat', key: 'neck', id: 19 }
]);

// Clothing Data
const clothingData = ref([]);
const expandedCategory = ref(null);

const clothingCategories = ref([
	{ id: 'tops', name: 'HAINE SUS', items: [] },
	{ id: 'bottoms', name: 'PANTALONI', items: [] },
	{ id: 'shoes', name: 'INCALTAMINTE', items: [] },
	{ id: 'accessories', name: 'ACCESORII', items: [] },
	{ id: 'hats', name: 'PALARII & CASCI', items: [] },
	{ id: 'glasses', name: 'OCHELARI', items: [] },
	{ id: 'extras', name: 'EXTRA', items: [] }
]);

// Functions
const changeMonth = (dir) => {
	let newMonth = selectedMonth.value + dir;
	if (newMonth > 11) {
		newMonth = 0;
		selectedYear.value++;
	}
	if (newMonth < 0) {
		newMonth = 11;
		selectedYear.value--;
	}
	selectedMonth.value = newMonth;
	updateAge();

	// Prevent age under 18
	if (character.value.varsta < 18) {
		// Revert the change
		selectedMonth.value -= dir;
		if (selectedMonth.value > 11) {
			selectedMonth.value = 0;
			selectedYear.value--;
		}
		if (selectedMonth.value < 0) {
			selectedMonth.value = 11;
			selectedYear.value++;
		}
		updateAge();
		errors.value.varsta = 'Trebuie sa ai minim 18 ani!';
	} else {
		errors.value.varsta = '';
	}
};

const selectDay = (day) => {
	if (day.current) {
		const previousDay = selectedDay.value;
		selectedDay.value = day.num;
		updateAge();

		// Prevent age under 18
		if (character.value.varsta < 18) {
			selectedDay.value = previousDay;
			updateAge();
			errors.value.varsta = 'Trebuie sa ai minim 18 ani!';
		} else {
			errors.value.varsta = '';
		}
	}
};

const updateAge = () => {
	const birthDate = new Date(selectedYear.value, selectedMonth.value, selectedDay.value);
	const diff = Date.now() - birthDate.getTime();
	const ageDate = new Date(diff);
	character.value.varsta = Math.abs(ageDate.getUTCFullYear() - 1970);
};

const validateYear = () => {
	let year = parseInt(selectedYear.value);
	if (isNaN(year)) year = 2000;

	// Calculate max year for 18+ age requirement
	const today = new Date();
	const maxYear = today.getFullYear() - 18;

	if (year > maxYear) year = maxYear;
	if (year < 1900) year = 1900;
	selectedYear.value = year;
	updateAge();

	// Clear error if age is now valid
	if (character.value.varsta >= 18) {
		errors.value.varsta = '';
	}
};

const selectMother = (id) => {
	character.value.motherId = id;
	errors.value.motherId = '';
	updateParents();
};

const selectFather = (id) => {
	character.value.fatherId = id;
	errors.value.fatherId = '';
	updateParents();
};

const setGender = (g) => {
	character.value.gender = g;
	if (mp) {
		const model = g === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01';
		mp.trigger('cl:setPlayerModel', model);
		hairTypeIndex.value = 0;
		updateHairType();
	}
	// Reload clothing data for new gender
	loadClothingData();
};

const prevHair = () => {
	hairTypeIndex.value =
		(hairTypeIndex.value - 1 + hairTypeOptions.value.length) % hairTypeOptions.value.length;
	updateHairType();
};

const nextHair = () => {
	hairTypeIndex.value = (hairTypeIndex.value + 1) % hairTypeOptions.value.length;
	updateHairType();
};

const prevBeard = () => {
	facialHairIndex.value =
		(facialHairIndex.value - 1 + facialHairOptions.value.length) % facialHairOptions.value.length;
	updateFacialHair();
};

const nextBeard = () => {
	facialHairIndex.value = (facialHairIndex.value + 1) % facialHairOptions.value.length;
	updateFacialHair();
};

const prevEyebrows = () => {
	eyebrowsIndex.value = (eyebrowsIndex.value - 1 + maxEyebrowsStyles) % maxEyebrowsStyles;
	updateEyebrows();
};

const nextEyebrows = () => {
	eyebrowsIndex.value = (eyebrowsIndex.value + 1) % maxEyebrowsStyles;
	updateEyebrows();
};

function updateParents() {
	if (!mp) return;
	if (character.value.fatherId === null || character.value.motherId === null) return;
	const sim = 1 - character.value.similarity / 50;
	mp.trigger('cl:updateCharacterAppearance', character.value.fatherId, character.value.motherId, sim);
}

function updateHairType() {
	if (!mp) return;
	const drawable = hairTypeOptions.value[hairTypeIndex.value].id;
	mp.trigger('cl:updateComponent', 2, drawable, 0);
}

function updateFacialHair() {
	if (!mp) return;
	const style = facialHairOptions.value[facialHairIndex.value].id;
	mp.trigger('cl:updateAppearance', 1, style, 1.0, 0);
}

function updateFeature(index, val) {
	if (!mp) return;
	const featureVal = (val - 25) / 25;
	mp.trigger('cl:updateFeature', index, featureVal);
}

function updateHairColor(colorId) {
	character.value.hair.primaryColorId = colorId;
	if (mp) mp.trigger('cl:updateHairColor', colorId, colorId);
}

function updateEyeColor(colorId) {
	character.value.eyes.colorId = colorId;
	if (mp) mp.trigger('cl:updateEyeColor', colorId);
}

function updateBeardColor(colorId) {
	character.value.hair.facialColorId = colorId;
	// Send full update with current facial hair style and new color
	const style = facialHairOptions.value[facialHairIndex.value].id;
	if (mp) mp.trigger('cl:updateAppearance', 1, style, 1.0, colorId);
}

function updateEyebrowsColor(colorId) {
	character.value.hair.secondaryColorId = colorId;
	// Send full update with current eyebrow style and new color
	if (mp) mp.trigger('cl:updateAppearance', 2, eyebrowsIndex.value, 1.0, colorId);
}

function updateEyebrows() {
	if (!mp) return;
	const colorId = character.value.hair.secondaryColorId;
	mp.trigger('cl:updateAppearance', 2, eyebrowsIndex.value, 1.0, colorId);
}

// Helper function for category icons
function getCategoryIcon(categoryId) {
	const icons = {
		'tops': 'fas fa-shirt',
		'bottoms': 'fas fa-socks',
		'shoes': 'fas fa-shoe-prints',
		'accessories': 'fas fa-gem',
		'hats': 'fas fa-hat-cowboy',
		'glasses': 'fas fa-glasses',
		'extras': 'fas fa-shield-alt'
	};
	return icons[categoryId] || 'fas fa-tshirt';
}

// Clothing Functions
function loadClothingData() {

	// Request clothing data from client-side
	mp.trigger('loadClothingData');
}

function updateClothingItem(item) {
	if (!mp) return;

	// Use existing server-side events
	if (item.isProp) {
		mp.trigger('cl:updateProp', item.id, item.current_drawable, item.current_texture);
	} else {
		mp.trigger('cl:updateComponent', item.id, item.current_drawable, item.current_texture);
	}
}

const confirmCharacter = () => {
	if (!mp) return;

	// Reset errors
	errors.value.nume = '';
	errors.value.prenume = '';
	errors.value.varsta = '';
	errors.value.motherId = '';
	errors.value.fatherId = '';

	// Validation
	let hasErrors = false;

	if (!character.value.nume || character.value.nume.trim() === '') {
		errors.value.nume = 'Introdu un nume valid!';
		hasErrors = true;
	}

	if (!character.value.prenume || character.value.prenume.trim() === '') {
		errors.value.prenume = 'Introdu un prenume valid!';
		hasErrors = true;
	}

	if (character.value.varsta < 18) {
		errors.value.varsta = 'Trebuie sa ai minim 18 ani!';
		hasErrors = true;
	}

	if (character.value.motherId === null) {
		errors.value.motherId = 'Trebuie sa selectezi o mama!';
		hasErrors = true;
	}

	if (character.value.fatherId === null) {
		errors.value.fatherId = 'Trebuie sa selectezi un tata!';
		hasErrors = true;
	}

	if (hasErrors) {
		selectedButton.value = 'adn';
		return;
	}

	characterCreationVisible.value = false;
	const creationPayload = {
		...character.value,
		hairStyle: hairTypeOptions.value[hairTypeIndex.value]?.id ?? 0,
		beardStyle: facialHairOptions.value[facialHairIndex.value]?.id ?? 255,
		eyebrowStyle: eyebrowsIndex.value
	};
	mp.trigger(
		'cl:createCharacter',
		character.value.gender === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01',
		character.value.nume,
		character.value.prenume,
		character.value.varsta,
		character.value.inaltime,
		'Nicio',
		character.value.gender,
		JSON.stringify(creationPayload)
	);
};

const randomize = () => {
	character.value.gender = Math.random() < 0.5 ? 'male' : 'female';
	character.value.nume = 'Random';
	character.value.prenume = 'User';
	character.value.inaltime = Math.floor(Math.random() * 40 + 160);
	character.value.similarity = Math.floor(Math.random() * 50);
	const mIdx = Math.floor(Math.random() * momOptions.value.length);
	const fIdx = Math.floor(Math.random() * dadOptions.value.length);
	character.value.motherId = momOptions.value[mIdx].id;
	character.value.fatherId = dadOptions.value[fIdx].id;
	updateParents();

	// Randomize Face Features
	for (let k in character.value.features) {
		character.value.features[k] = Math.floor(Math.random() * 50);
		// Find ID for this key
		let id = -1;
		[...noseLipsSliders.value, ...cheeksSliders.value, ...lowerFaceSliders.value].forEach(s => {
			if (s.key === k) id = s.id;
		});
		if (id !== -1) updateFeature(id, character.value.features[k]);
	}

	// Randomize Eyebrows height/proeminence
	character.value.eyebrows.height = Math.floor(Math.random() * 50);
	updateFeature(6, character.value.eyebrows.height);
	character.value.eyebrows.forward = Math.floor(Math.random() * 50);
	updateFeature(7, character.value.eyebrows.forward);

	// Randomize clothing
	if (mp) {
		mp.trigger('randomizeClothing');
	}
};

const resetCharacter = () => {
	character.value.nume = '';
	character.value.prenume = '';
	character.value.varsta = 21;
	character.value.inaltime = 175;
	character.value.gender = 'male';
	character.value.similarity = 25;
	character.value.fatherId = 0;
	character.value.motherId = 21;
	character.value.eyes = { size: 25, colorId: 0 };
	character.value.eyebrows = { height: 25, forward: 25 };
	character.value.hair = { primaryColorId: 0, secondaryColorId: 0, facialColorId: 0 };

	// Reset Features
	for (let k in character.value.features) {
		character.value.features[k] = 25;
	}

	// Reset parents
	updateParents();

	// Reset hair
	hairTypeIndex.value = 0;
	updateHairType();
	updateHairColor(0);

	// Reset facial hair
	facialHairIndex.value = 0;
	updateFacialHair();

	// Reset all facial features physically
	for (let i = 0; i < 20; i++) {
		updateFeature(i, 25);
	}

	// Reset clothing
	if (mp) {
		mp.trigger('resetClothing');
	}
};

const getButtonPosition = (index) => {
	const radius = 300;
	const centerX = 300;
	const centerY = window.innerHeight / 2;

	const startAngle = -50;
	const endAngle = 50;
	const angleStep = (endAngle - startAngle) / (leftSideButtons.value.length - 1);

	const angle = (startAngle + index * angleStep) * (Math.PI / 180);

	const x = centerX - radius * Math.cos(angle);
	const y = centerY + radius * Math.sin(angle);

	return {
		left: `${x}px`,
		top: `${y - 48}px`
	};
};

const handleWheelOnCharacter = (e) => {
	if (e.ctrlKey && characterCreationVisible.value) {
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
	if (e.button === 0 && characterCreationVisible.value) { // Left click
		// Don't start dragging if clicking on input elements or the right panel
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
	if (isDragging.value && characterCreationVisible.value) {
		const deltaX = e.clientX - lastMouseX.value;
		const deltaY = e.clientY - lastMouseY.value;
		lastMouseX.value = e.clientX;
		lastMouseY.value = e.clientY;

		if (mp) {
			// Horizontal rotation
			if (Math.abs(deltaX) > 1) {
				mp.trigger('rotateCamera', -deltaX);
			}
			// Vertical camera height adjustment
			if (Math.abs(deltaY) > 1) {
				mp.trigger('adjustCameraHeight', deltaY);
			}
		}
	}
};

const handleMouseUp = () => {
	if (!characterCreationVisible.value) return;
	isDragging.value = false;
};

// Watch for tab changes to load clothes data
watch(selectedButton, (newTab) => {
	if (newTab === 'clothes' && clothingCategories.value.every(cat => cat.items.length === 0)) {
		loadClothingData();
	}
});

onMounted(() => {
	window.addEventListener('wheel', handleWheelOnCharacter, { passive: false });
	window.addEventListener('mousedown', handleMouseDown);
	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);

	// Register MP events
	if (mp) {
		mp.events.add('showCharacterCreation', () => {
			characterCreationVisible.value = true;
		});

		mp.events.add('hideCharacterCreation', () => {
			characterCreationVisible.value = false;
		});

		mp.events.add('setClothingData', (dataJson) => {
			try {
				const data = JSON.parse(dataJson);
				clothingCategories.value = data;
				console.log('Clothing data received:', clothingCategories.value);
			} catch (error) {
				console.error('Error parsing clothing data:', error);
			}
		});

		mp.events.add('updateClothingItem', (itemJson) => {
			try {
				const updatedItem = JSON.parse(itemJson);
				// Find and update the item in categories
				for (const category of clothingCategories.value) {
					const item = category.items.find((i) => i.id === updatedItem.id && i.isProp === updatedItem.isProp);
					if (item) {
						item.max_texture = updatedItem.max_texture;
						item.current_texture = updatedItem.current_texture;
						break;
					}
				}
			} catch (error) {
				console.error('Error updating clothing item:', error);
			}
		});
	}
});

onBeforeUnmount(() => {
	window.removeEventListener('wheel', handleWheelOnCharacter);
	window.removeEventListener('mousedown', handleMouseDown);
	window.removeEventListener('mousemove', handleMouseMove);
	window.removeEventListener('mouseup', handleMouseUp);
});
</script>

<style scoped>
/* Custom Scrollbar */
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
input[type="range"] {
	-webkit-appearance: none;
	appearance: none;
	background: #4a0e18;
	cursor: pointer;
	height: 4px;
	border-radius: 3px;
}

input[type="range"]::-webkit-slider-track {
	background: #4a0e18;
	height: 4px;
	border-radius: 3px;
}

input[type="range"]::-webkit-slider-thumb {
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

input[type="range"]::-webkit-slider-thumb:hover {
	background: #ff4565;
	box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"]::-webkit-slider-thumb:active {
	background: #ff1744;
	transform: scale(0.95);
}

input[type="range"]::-moz-range-track {
	background: #4a0e18;
	height: 4px;
	border-radius: 3px;
}

input[type="range"]::-moz-range-thumb {
	background: #ff3251;
	height: 14px;
	width: 14px;
	border-radius: 2px;
	border: none;
	transition: all 0.15s;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

input[type="range"]::-moz-range-thumb:hover {
	background: #ff4565;
	box-shadow: 0 0 10px rgba(255, 50, 81, 0.5), 0 2px 6px rgba(0, 0, 0, 0.5);
}

input[type="range"]::-moz-range-thumb:active {
	background: #ff1744;
	transform: scale(0.95);
}

/* Smaller range inputs */
.range-sm::-webkit-slider-track {
	height: 4px;
}

.range-sm::-webkit-slider-thumb {
	height: 12px;
	width: 12px;
	margin-top: -4px;
}

.range-sm::-moz-range-track {
	height: 4px;
}

.range-sm::-moz-range-thumb {
	height: 12px;
	width: 12px;
}
</style>
