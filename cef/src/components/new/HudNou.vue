<template>
	<div class="w-screen h-screen fixed top-0 left-0 -z-[1]">

		<div
			class="fixed hidden top-[1.2vh] left-1/2 -translate-x-1/2 w-[40vh] flex flex-col items-center pointer-events-none z-[70]">
			<i
				class="fas fa-chevron-down text-white/20 mb-3 text-[1.35vh] drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]"></i>
			<div class="w-full mt-[0.18vh] compass-fade-mask overflow-hidden">
				<div class="relative w-full h-[2.1vh]">
					<span v-for="item in compassCarouselItems" :key="item.key"
						class="absolute left-1/2 top-1/2 -translate-y-1/2 font-montserrat font-bold text-[1.55vh] text-[#ff3251] tabular-nums w-[4.2vh] text-center will-change-transform"
						:style="{ transform: `translate(${item.offsetVh}vh, -50%) scale(${item.scale})`, opacity: item.opacity }">
						{{ item.label }}
					</span>
				</div>
			</div>
		</div>
		<div class="fixed right-4 top-4  flex flex-col items-end">
			<div class="flex flex-row items-center gap-3">

				<div class="flex flex-row items-center gap-1.5">
					<i class="fas fa-microphone text-[#ff3251] text-lg"></i>
					<div class="flex gap-0.5">
						<i
							:class="['fas fa-circle text-[7px]', voiceRange >= 0 ? 'text-[#ff3251]' : 'text-white/50']"></i>
						<i
							:class="['fas fa-circle text-[7px]', voiceRange >= 1 ? 'text-[#ff3251]' : 'text-white/50']"></i>
						<i
							:class="['fas fa-circle text-[7px]', voiceRange >= 2 ? 'text-[#ff3251]' : 'text-white/50']"></i>
					</div>
				</div>

				<div class="w-[4px] rounded-full h-4 rotate-[20deg] bg-white/20"></div>

				<div class="flex flex-row items-center gap-1.5">
					<div class="font-montserrat font-bold text-white/50 text-xs">ONLINE</div>
					<div class="font-montserrat font-extrabold text-white text-sm">{{ onlinePlayers }}</div>
				</div>

				<div class="w-[4px] rounded-full h-4 rotate-[20deg] bg-white/20"></div>

				<div class="flex flex-row items-center gap-1.5">
					<div class="font-montserrat font-bold text-white/50 text-xs">ID</div>
					<div class="font-montserrat font-extrabold text-white text-sm">{{ displayPlayerId }}</div>
				</div>

				<div class="w-[4px] rounded-full h-4 rotate-[20deg] bg-white/20"></div>

				<div class="flex flex-col items-center leading-none justify-center">
					<span class="text-white font-montserrat font-black text-[1.1vh]">{{ currentTime }}</span>
					<span class="text-[#ff3251] font-montserrat font-extrabold text-[1.4vh] uppercase tracking-wider">{{
						currentDay }}</span>
				</div>

				<div class="w-[4px] rounded-full h-4 rotate-[20deg] bg-white/20"></div>

				<div class="flex flex-col text-center items-center justify-center leading-none">
					<span class="text-[#ff3251] font-montserrat text-lg font-extrabold">VESPUCCI</span>
					<span class="text-white font-montserrat text-[1vh] font-extrabold tracking-widest">ROLEPLAY</span>
				</div>

			</div>

			<transition name="notification-fade">
				<div v-if="moneyVisible" class="flex mt-12 flex-row-reverse items-center gap-2 pr-1">
					<div class="w-8 h-8 flex scale-[1.2] items-center justify-center relative">
						<svg width="40" height="46" viewBox="0 0 40 46" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path
								d="M11.6186 28.0072C7.61862 25.6978 7.61862 19.9243 11.6186 17.6149L24.3686 10.2537C28.3686 7.9443 33.3686 10.8311 33.3686 15.4499L33.3686 30.1723C33.3686 34.7911 28.3686 37.6778 24.3686 35.3684L11.6186 28.0072Z"
								fill="#FF2351" />
							<path
								d="M3.39303 27.0777C0.202701 25.128 0.202701 20.4941 3.39303 18.5445L30.8862 1.74271C34.2179 -0.293348 38.4935 2.10472 38.4936 6.00931L38.4936 39.6128C38.4935 43.5174 34.2179 45.9155 30.8862 43.8794L3.39303 27.0777Z"
								stroke="url(#paint0_linear_0_1)" stroke-width="2" />
							<defs>
								<linearGradient id="paint0_linear_0_1" x1="-7.95536" y1="22.8111" x2="52.0446"
									y2="22.8111" gradientUnits="userSpaceOnUse">
									<stop offset="0.403846" stop-color="#FF2351" />
									<stop offset="0.567308" stop-color="#991531" stop-opacity="0" />
									<stop offset="0.846154" stop-color="#991531" stop-opacity="0" />
								</linearGradient>
							</defs>
						</svg>
					</div>
					<div class="flex flex-col items-end leading-tight">
						<span class="text-white font-montserrat text-xs font-bold uppercase">cash</span>
						<span class="text-white/50 font-montserrat text-sm">{{ formatMoney(Math.round(cashMoney))
						}}</span>
					</div>
				</div>
			</transition>
			<transition name="cnn-ad">
				<div v-if="currentAd"
					class="w-[20vw] max-h-[16vw] h-fit rounded-xl overflow-hidden mt-8 transition-all bg-zinc-900 relative">
					<div
						class="w-full h-fit relative overflow-hidden bg-[#ff3251] px-3 py-2 flex flex-row items-center">
						<img :src="`/assets/cnn.webp`" alt=""
							class="absolute saturate-0 left-0 top-0 w-full h-full object-cover opacity-15" />
						<div class="z-[2] flex flex-row items-center">
							<i class="fas fa-tower-broadcast text-white"></i>
							<div class="flex flex-col">
								<span class="text-white font-montserrat font-bold text-sm ml-2">Centru
									publicitar</span>
								<span class="text-white font-montserrat font-light text-text-sm ml-2">{{
									currentAd.type }}</span>
							</div>
						</div>
					</div>
					<div class="min-w-full h-fit flex flex-wrap">
						<span class="text-white font-montserrat text-sm p-3">
							{{ currentAd.content }}
						</span>
					</div>
					<div class="w-full h-fit px-3 py-2 flex flex-row items-center justify-between">
						<div class="flex w-full flex-row items-center justify-between">
							<div class="flex flex-row items-center">
								<div class="w-5 h-5 flex items-center rounded justify-center bg-[#ff3251]">
									<i class="fas text-text-sm fa-phone text-white"></i>
								</div>
								<span class="text-white font-montserrat text-text-sm ml-2">{{ currentAd.phoneNumber
								}}</span>
							</div>
							<div class="flex flex-row items-center">
								<div class="w-5 h-5 flex items-center rounded justify-center bg-[#ff3251]">
									<i class="fas text-text-sm fa-user text-white"></i>
								</div>
								<span class="text-white font-montserrat text-text-sm ml-2">{{ currentAd.playerName
								}} {{ currentAd.playerSurname }}</span>
							</div>
						</div>
					</div>
					<div class="w-full h-1 bg-zinc-800 relative overflow-hidden">
						<div class="h-full bg-[#ff3251] transition-all duration-100 ease-linear"
							:style="{ width: cnnAdProgress + '%' }"></div>
						<div
							class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer">
						</div>
					</div>
				</div>
			</transition>
			<div v-if="hasWeaponEquipped"
				class="flex flex-row-reverse mt-12 pr-4 border-r-4 border-r-[#ff3251] items-center gap-4">

				<div class="flex flex-col items-end">
					<span class="text-white/50 font-montserrat">{{ currentAmmoInClip }}/{{ currentAmmoReserve
					}}</span>
				</div>
			</div>
			<transition name="notification-fade">
				<div class="w-[30vh] h-fit flex hidden flex-col mt-12  py-2  gap-3 rounded-xl">
					<div v-for="mission in missions" :class="mission.done ? 'border-r-[#ff3251]' : 'border-white/20'"
						class="flex gap-4 border-r-4 pr-5 flex-row items-center justify-end">
						<div class="flex flex-col items-end">
							<span class="text-[#ff3251] font-montserrat font-extrabold text-sm">{{ mission.title
							}}</span>
							<span class="text-white font-montserrat font-light text-xs">{{ mission.desc }}</span>
						</div>
						<div :class="mission.done ? 'bg-[#ff3251]/20' : 'bg-white/20'"
							class=" w-9 h-9 flex items-center rounded-xl justify-center">
							<i
								:class="mission.done ? 'fas fa-check text-xs text-[#ff3251]' : 'fas fa-check text-xs text-white/50'"></i>
						</div>
					</div>
				</div>
			</transition>
			<transition name="notification-fade">
				<div class="flex flex-col w-[20vh] gap-2 mt-12 h-[20vh] bg-black/0">
					<div v-for="keybind in keybinds" class="flex flex-row gap-2 items-center justify-end">
						<span class="text-white/50 font-montserrat font-normal text-sm">{{ keybind.text }}</span>
						<div
							class="min-w-9 h-9 bg-[#02b2de] opacity-80 text-center text-xs font-extrabold flex px-2 items-center justify-center font-montserrat text-white border-b-2 border-b-[#1b808f] rounded">
							{{ keybind.key }}
						</div>
					</div>
				</div>
			</transition>
			<div v-if="hasWeaponEquipped && !showCrosshairMenu && !hideCrosshair"
				class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
				<svg :width="crosshairSize * 2" :height="crosshairSize * 2" viewBox="0 0 100 100"
					class="drop-shadow-[0_0_8px_rgba(0,0,0,0.8)]">
					<line v-if="isCrosshairPreset(selectedCrosshair, 1, 2, 3, 4, 5, 8, 10)" x1="50" y1="10" x2="50"
						y2="30" :stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)" x1="50" y1="70" x2="50"
						y2="90" :stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)" x1="10" y1="50" x2="30"
						y2="50" :stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)" x1="70" y1="50" x2="90"
						y2="50" :stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />

					<line v-if="isCrosshairPreset(selectedCrosshair, 4, 5)" x1="24" y1="24" x2="38" y2="38"
						:stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 4, 5)" x1="62" y1="62" x2="76" y2="76"
						:stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 4, 5)" x1="24" y1="76" x2="38" y2="62"
						:stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />
					<line v-if="isCrosshairPreset(selectedCrosshair, 4, 5)" x1="62" y1="38" x2="76" y2="24"
						:stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" />

					<path v-if="isCrosshairPreset(selectedCrosshair, 7)" d="M35 35 L50 52 L65 35" fill="none"
						:stroke="crosshairColor" :stroke-width="getCrosshairStroke(crosshairSize)"
						stroke-linecap="round" stroke-linejoin="round" />

					<circle v-if="isCrosshairPreset(selectedCrosshair, 3, 9, 10)" cx="50" cy="50"
						:r="isCrosshairPreset(selectedCrosshair, 9) ? 18 : 12" fill="none" :stroke="crosshairColor"
						:stroke-width="Math.max(1.5, getCrosshairStroke(crosshairSize) - 1)" />

					<circle v-if="isCrosshairPreset(selectedCrosshair, 2, 9, 10)" cx="50" cy="50"
						:r="getCrosshairDotRadius(crosshairSize)" :fill="crosshairColor" />
				</svg>
			</div>


			<transition name="ad-menu-fade">
				<div v-if="showPublishAdMenu"
					class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1000] w-[26vw] min-h-[28vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col">
					<div
						class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-3 py-3 flex flex-row items-center justify-between">
						<img :src="`/assets/cnn.webp`" alt=""
							class="absolute saturate-0 left-0 top-0 w-full h-full object-cover opacity-15" />
						<div class="z-[2] flex flex-row items-center">
							<i class="fas fa-tower-broadcast text-white"></i>
							<div class="flex flex-col">
								<span class="text-white font-montserrat font-bold text-sm ml-2">Centru
									publicitar</span>
								<span class="text-white font-montserrat font-light text-text-sm ml-2">Adauga un
									anunt</span>
							</div>
						</div>
						<button @click="closePublishAdMenu"
							class="z-[2] text-white hover:text-red-300 transition-colors">
							<i class="fas fa-times"></i>
						</button>
					</div>

					<div class="w-full flex-1 flex flex-col px-4 py-4 gap-3">
						<div class="flex flex-col gap-2">
							<label class="text-white font-montserrat text-sm font-medium">Tip anunt</label>
							<div class="relative">
								<button @click="toggleDropdown"
									class="w-full bg-zinc-800 text-white rounded-md px-3 py-2 flex items-center justify-between hover:bg-zinc-700 transition-colors">
									<span class="font-montserrat text-sm">{{ selectedAdType }}</span>
									<i
										:class="['fas fa-chevron-down transition-transform text-text-sm', dropdownOpen ? 'rotate-180' : '']"></i>
								</button>
								<transition name="dropdown-fade">
									<div v-if="dropdownOpen"
										class="absolute top-full mt-1 w-full bg-zinc-800 rounded-md shadow-lg overflow-hidden z-10">
										<button v-for="type in adTypes" :key="type" @click="selectAdType(type)"
											class="w-full px-3 py-2 text-left text-white font-montserrat text-sm hover:bg-[#ff3251] transition-colors"
											:class="{ 'bg-[#ff3251]/20': selectedAdType === type }">
											{{ type }}
										</button>
									</div>
								</transition>
							</div>
						</div>

						<div class="flex flex-col gap-2 flex-1">
							<div class="flex items-center justify-between">
								<label class="text-white font-montserrat text-sm font-medium">Text anunt</label>
								<span class="text-white/50 font-montserrat text-text-sm">{{ adContent.length
								}}/200</span>
							</div>
							<textarea v-model="adContent" placeholder="Scrie mesajul anuntului aici..."
								class="w-full h-24 bg-zinc-800 text-white rounded-md p-2 resize-none outline-none font-montserrat text-sm placeholder:text-white/30"
								maxlength="200"></textarea>
						</div>
					</div>

					<div class="w-full px-4 pb-4 flex flex-col gap-2">
						<div class="w-full flex items-center justify-center">
							<span class="text-white/50 font-montserrat text-[10px]">
								{{ adWordCount }} {{ adWordCount === 1 ? 'cuvant' : 'cuvinte' }} × ${{
									CNN_AD_PRICE_PER_WORD }} = ${{
									adPrice.toLocaleString()
								}}
							</span>
						</div>
						<div class="w-full flex gap-2">
							<button @click="closePublishAdMenu"
								class="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-montserrat font-bold text-sm px-4 py-2 rounded-md transition-colors">
								Anuleaza
							</button>
							<button @click="publishAd"
								class="flex-1 bg-[#ff3251] hover:bg-[#e02248] text-white font-montserrat font-bold text-sm px-4 py-2 rounded-md transition-colors">
								Publica anunt
							</button>
						</div>
					</div>
				</div>
			</transition>

			<transition name="ad-menu-fade">
				<div v-if="showCrosshairMenu"
					class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1000] w-[42vw] min-h-[46vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col">
					<div
						class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-4 py-3 flex flex-row items-center justify-between">
						<div class="z-[2] flex flex-row items-center gap-2">
							<i class="fas fa-crosshairs text-white"></i>
							<div class="flex flex-col">
								<span class="text-white font-montserrat font-bold text-sm">Setari tinta</span>
								<span class="text-white font-montserrat font-light text-text-sm">Alege stilul,
									culoarea si marimea</span>
							</div>
						</div>
						<button @click="closeCrosshairMenu"
							class="z-[2] text-white hover:text-red-300 transition-colors">
							<i class="fas fa-times"></i>
						</button>
					</div>

					<div class="w-full flex-1 flex flex-col gap-4 p-4">
						<div
							class="w-full bg-zinc-800/60 rounded-lg p-4 flex items-center justify-center border border-zinc-700/50">
							<div
								class="w-[160px] h-[110px] rounded-md bg-black/50 border border-zinc-700/50 flex items-center justify-center">
								<svg :width="draftCrosshairSize * 2" :height="draftCrosshairSize * 2"
									viewBox="0 0 100 100">
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 1, 2, 3, 4, 5, 8, 10)" x1="50"
										y1="10" x2="50" y2="30" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)"
										x1="50" y1="70" x2="50" y2="90" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)"
										x1="10" y1="50" x2="30" y2="50" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 1, 2, 3, 4, 5, 6, 8, 10)"
										x1="70" y1="50" x2="90" y2="50" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 4, 5)" x1="24" y1="24" x2="38"
										y2="38" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 4, 5)" x1="62" y1="62" x2="76"
										y2="76" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 4, 5)" x1="24" y1="76" x2="38"
										y2="62" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<line v-if="isCrosshairPreset(draftSelectedCrosshair, 4, 5)" x1="62" y1="38" x2="76"
										y2="24" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round" />
									<path v-if="isCrosshairPreset(draftSelectedCrosshair, 7)" d="M35 35 L50 52 L65 35"
										fill="none" :stroke="draftCrosshairColor"
										:stroke-width="getCrosshairStroke(draftCrosshairSize)" stroke-linecap="round"
										stroke-linejoin="round" />
									<circle v-if="isCrosshairPreset(draftSelectedCrosshair, 3, 9, 10)" cx="50" cy="50"
										:r="isCrosshairPreset(draftSelectedCrosshair, 9) ? 18 : 12" fill="none"
										:stroke="draftCrosshairColor"
										:stroke-width="Math.max(1.5, getCrosshairStroke(draftCrosshairSize) - 1)" />
									<circle v-if="isCrosshairPreset(draftSelectedCrosshair, 2, 9, 10)" cx="50" cy="50"
										:r="getCrosshairDotRadius(draftCrosshairSize)" :fill="draftCrosshairColor" />
								</svg>
							</div>
						</div>

						<div class="grid grid-cols-5 gap-2">
							<button v-for="option in crosshairPresets" :key="option.id"
								@click="draftSelectedCrosshair = option.id"
								class="bg-zinc-800/70 border rounded-md p-2 transition-all flex flex-col items-center gap-1"
								:class="draftSelectedCrosshair === option.id
									? 'border-[#ff3251] shadow-[0_0_12px_rgba(255,50,81,0.25)]'
									: 'border-zinc-700/60 hover:border-zinc-500'
									">
								<div
									class="w-12 h-8 rounded bg-black/40 border border-zinc-700/50 flex items-center justify-center">
									<svg width="24" height="24" viewBox="0 0 100 100">
										<line v-if="isCrosshairPreset(option.id, 1, 2, 3, 4, 5, 8, 10)" x1="50" y1="10"
											x2="50" y2="30" :stroke="draftCrosshairColor" :stroke-width="2"
											stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 1, 2, 3, 4, 5, 6, 8, 10)" x1="50"
											y1="70" x2="50" y2="90" :stroke="draftCrosshairColor" :stroke-width="2"
											stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 1, 2, 3, 4, 5, 6, 8, 10)" x1="10"
											y1="50" x2="30" y2="50" :stroke="draftCrosshairColor" :stroke-width="2"
											stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 1, 2, 3, 4, 5, 6, 8, 10)" x1="70"
											y1="50" x2="90" y2="50" :stroke="draftCrosshairColor" :stroke-width="2"
											stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 4, 5)" x1="24" y1="24" x2="38" y2="38"
											:stroke="draftCrosshairColor" stroke-width="2" stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 4, 5)" x1="62" y1="62" x2="76" y2="76"
											:stroke="draftCrosshairColor" stroke-width="2" stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 4, 5)" x1="24" y1="76" x2="38" y2="62"
											:stroke="draftCrosshairColor" stroke-width="2" stroke-linecap="round" />
										<line v-if="isCrosshairPreset(option.id, 4, 5)" x1="62" y1="38" x2="76" y2="24"
											:stroke="draftCrosshairColor" stroke-width="2" stroke-linecap="round" />
										<path v-if="isCrosshairPreset(option.id, 7)" d="M35 35 L50 52 L65 35"
											fill="none" :stroke="draftCrosshairColor" stroke-width="2"
											stroke-linecap="round" stroke-linejoin="round" />
										<circle v-if="isCrosshairPreset(option.id, 3, 9, 10)" cx="50" cy="50"
											:r="isCrosshairPreset(option.id, 9) ? 18 : 12" fill="none"
											:stroke="draftCrosshairColor" stroke-width="2" />
										<circle v-if="isCrosshairPreset(option.id, 2, 9, 10)" cx="50" cy="50" r="4"
											:fill="draftCrosshairColor" />
									</svg>
								</div>
								<span class="text-white/70 text-[10px] font-montserrat">{{ option.name }}</span>
							</button>
						</div>

						<div class="flex flex-col gap-3">
							<div class="bg-zinc-800/60 rounded-md p-3 border border-zinc-700/50">
								<div class="flex items-center justify-between mb-2">
									<div class="text-white/70 font-montserrat text-text-sm">Culoare</div>
									<div class="flex items-center gap-2">
										<div class="w-4 h-4 rounded-full border border-white/20"
											:style="{ backgroundColor: draftCrosshairColor }"></div>
										<span class="text-white/50 text-[10px] font-mono uppercase">{{
											draftCrosshairColor
										}}</span>
									</div>
								</div>
								<div class="relative w-full cursor-crosshair overflow-hidden rounded ring-1 ring-white/10 mb-2"
									style="height: 100px" ref="chSatValBox" @mousedown="chStartDragSV">
									<div class="absolute inset-0" :style="{ backgroundColor: chHueHex }"></div>
									<div class="absolute inset-0 bg-gradient-to-r from-white to-transparent"></div>
									<div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
									<div class="absolute w-3 h-3 rounded-full border-2 border-white shadow pointer-events-none -translate-x-1/2 -translate-y-1/2"
										:style="{ left: chSvCursor.x + '%', top: chSvCursor.y + '%' }"></div>
								</div>
								<div class="relative w-full h-3 cursor-pointer ring-1 ring-white/10 overflow-hidden rounded mb-2"
									ref="chHueSlider" @mousedown="chStartDragHue" style="
											background: linear-gradient(
												to right,
												#ff0000 0%,
												#ffff00 17%,
												#00ff00 33%,
												#00ffff 50%,
												#0000ff 67%,
												#ff00ff 83%,
												#ff0000 100%
											);
										">
									<div class="absolute top-0 bottom-0 w-1 bg-white shadow pointer-events-none -translate-x-1/2 rounded"
										:style="{ left: chHueCursor + '%' }"></div>
								</div>
								<div class="flex items-center bg-zinc-900/60 border border-white/10 rounded px-2 py-1">
									<span class="text-white/30 font-montserrat text-[10px] mr-2 font-bold">HEX</span>
									<input type="text" v-model="draftCrosshairColor" @change="chSyncFromHex"
										class="bg-transparent text-white font-mono text-text-sm w-full outline-none uppercase tracking-widest" />
								</div>
							</div>

							<div class="bg-zinc-800/60 rounded-md p-3 border border-zinc-700/50">
								<div class="flex items-center justify-between mb-2">
									<div class="text-white/70 font-montserrat text-text-sm">Marime</div>
									<div class="text-[#ff3251] font-montserrat text-text-sm font-bold">{{
										draftCrosshairSize }}</div>
								</div>
								<input v-model.number="draftCrosshairSize" type="range" min="8" max="36"
									class="w-full accent-[#ff3251]" />
							</div>
							<div class="bg-zinc-800/60 rounded-md p-3 border border-zinc-700/50">
								<div class="flex items-center justify-between">
									<div class="text-white/70 font-montserrat text-text-sm">Ascunde tinta</div>
									<div @click="draftHideCrosshair = !draftHideCrosshair" 
										class="w-10 h-5 rounded-full transition-colors relative cursor-pointer"
										:class="draftHideCrosshair ? 'bg-[#ff3251]' : 'bg-zinc-700'">
										<div class="absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform"
											:style="{ transform: draftHideCrosshair ? 'translateX(20px)' : 'translateX(0)' }"></div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div class="w-full px-4 pb-4 flex gap-2">
						<button @click="closeCrosshairMenu"
							class="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-montserrat font-bold text-sm px-4 py-2 rounded-md transition-colors">
							Inchide
						</button>
						<button @click="saveCrosshairSettings"
							class="flex-1 bg-[#ff3251] hover:bg-[#e02248] text-white font-montserrat font-bold text-sm px-4 py-2 rounded-md transition-colors">
							Salveaza
						</button>
					</div>
				</div>
			</transition>
			<!-- mission display -->
		</div>
		<div
			class="fixed hidden bg-gradient-to-bl from-[#ff2351]/20 via-transparent to-transparent right-0 top-0 from w-[20vw] h-[10vw] bg-pink-200/0 flex flex-col">
			<div class="flex flex-row-reverse items-center m-2 gap-2">
				<img :src="'/assets/vespucci-logo.webp'" class="h-16" />
				<div class="flex flex-col">
					<div class="font-montserrat font-normal text-lg lowercase text-[#ffffff]">VESPUCCI.ro</div>
				</div>
				<div class="min-w-0.5 min-h-5 mx-4 rotate-[20deg] bg-white/20"></div>
				<div class="flex flex-row items-center gap-2">
					<div class="font-montserrat font-bold text-white/50 text-sm">ONLINE</div>
					<div class="font-montserrat font-extrabold text-white text-md">{{ onlinePlayers }}</div>
				</div>
				<div class="min-w-0.5 min-h-5 mx-4 rotate-[20deg] bg-white/20"></div>

				<div class="flex flex-row items-center gap-2">
					<div class="font-montserrat font-bold text-white/50 text-sm">ID</div>
					<div class="font-montserrat font-extrabold text-white text-md">{{ displayPlayerId }}</div>
				</div>
				<div class="min-w-0.5 min-h-5 mx-4 rotate-[20deg] bg-white/20"></div>
				<div class="flex flex-row items-center gap-2">
					<i class="fas fa-microphone text-[#ff3251] text-md"></i>
					<i :class="['fas fa-circle text-[7px]', voiceRange >= 0 ? 'text-[#ff3251]' : 'text-white/50']"></i>
					<i :class="['fas fa-circle text-[7px]', voiceRange >= 1 ? 'text-[#ff3251]' : 'text-white/50']"></i>
					<i :class="['fas fa-circle text-[7px]', voiceRange >= 2 ? 'text-[#ff3251]' : 'text-white/50']"></i>
				</div>
			</div>
			<transition name="notification-fade">
				<div v-if="currentNotification"
					class="fixed top-0 right-1/2 w-[26vw] h-[10vw] bg-red-500/0 translate-x-1/2 flex flex-col text-center items-center justify-center gap-4">
					<div class="relative w-full h-full -mt-24 -z-10 blur-[100px]"
						:style="{ backgroundColor: currentNotification.glowColor }"></div>
					<div class="absolute top-5 flex flex-col gap-1 items-center justify-center text-center">
						<i :class="[currentNotification.icon, 'fa-spin', 'text-4xl', 'text-white/60']"></i>
						<div class="font-montserrat uppercase text-white/60 text-2xl">{{ currentNotification.title }}
						</div>
						<div class="font-gilroy-medium -mt-2 text-white/60 text-lg">{{ currentNotification.message }}
						</div>
					</div>
				</div>
			</transition>
			<div class="flex flex-col gap-2 -mx-0 mt-6">
				<transition name="notification-fade">
					<div v-if="moneyVisible" class="flex flex-row-reverse items-center gap-2">
						<div class="w-9 h-9 flex scale-[1.5] items-center justify-center relative">
							<svg width="40" height="46" viewBox="0 0 40 46" fill="none"
								xmlns="http://www.w3.org/2000/svg">
								<path
									d="M11.6186 28.0072C7.61862 25.6978 7.61862 19.9243 11.6186 17.6149L24.3686 10.2537C28.3686 7.9443 33.3686 10.8311 33.3686 15.4499L33.3686 30.1723C33.3686 34.7911 28.3686 37.6778 24.3686 35.3684L11.6186 28.0072Z"
									fill="#FF2351" />
								<path
									d="M3.39303 27.0777C0.202701 25.128 0.202701 20.4941 3.39303 18.5445L30.8862 1.74271C34.2179 -0.293348 38.4935 2.10472 38.4936 6.00931L38.4936 39.6128C38.4935 43.5174 34.2179 45.9155 30.8862 43.8794L3.39303 27.0777Z"
									stroke="url(#paint0_linear_0_1)" stroke-width="2" />
								<defs>
									<linearGradient id="paint0_linear_0_1" x1="-7.95536" y1="22.8111" x2="52.0446"
										y2="22.8111" gradientUnits="userSpaceOnUse">
										<stop offset="0.403846" stop-color="#FF2351" />
										<stop offset="0.567308" stop-color="#991531" stop-opacity="0" />
										<stop offset="0.846154" stop-color="#991531" stop-opacity="0" />
									</linearGradient>
								</defs>
							</svg>
						</div>
						<div class="flex flex-col mr-4 items-end">
							<span class="text-white font-montserrat text-text-sm font-bold uppercase">cash</span>
							<span class="text-white/50 font-montserrat">{{ formatMoney(Math.round(cashMoney)) }}</span>
						</div>
					</div>
				</transition>
				<div v-if="hasWeaponEquipped" class="flex flex-row-reverse mr-6 items-center gap-4">
					<img :src="`https://docs.fivem.net/weapons/WEAPON_PISTOL50.png`" alt=""
						class="w-12 h-12 object-contain" />
					<div class="flex flex-col items-end">
						<span class="text-white font-montserrat font-bold">{{ currentWeaponName }}</span>
						<span class="text-white/50 font-montserrat">{{ currentAmmoInClip }}/{{ currentAmmoReserve
						}}</span>
					</div>
				</div>


			</div>
		</div>

		<div class="fixed bottom-[3vh] left-1/2 -translate-x-1/2 flex flex-row gap-4 z-0">
			<WaveyBoxes :level="displayHealth / 100" color="#ff2351" :size="40" :radius="12">
				<transition name="fade-icon" mode="out-in">
					<i v-if="!showAltStatus" class="fas fa-heart text-white text-[1rem] "></i>
					<span v-else class="text-white font-montserrat text-md font-light">{{ displayHealth }}</span>
				</transition>
			</WaveyBoxes>

			<WaveyBoxes v-if="displayArmor > 0" :level="displayArmor / 100" color="#4255ff" :size="48" :radius="12">
				<transition name="fade-icon" mode="out-in">
					<i v-if="!showAltStatus" class="fas fa-shield-alt text-white text-[1rem]"></i>
					<span v-else class="text-white font-montserrat text-md font-light">{{ displayArmor }}</span>
				</transition>
			</WaveyBoxes>

			<WaveyBoxes :level="hunger / 100" color="#ffaa42" :size="40" :radius="12">
				<transition name="fade-icon" mode="out-in">
					<i v-if="!showAltStatus" class="fas fa-hamburger text-white text-[1rem]"></i>
					<span v-else class="text-white font-montserrat text-md font-light">{{ hunger }}</span>
				</transition>
			</WaveyBoxes>

			<WaveyBoxes :level="thirst / 100" color="#579aeb" :size="40" :radius="12">
				<transition name="fade-icon" mode="out-in">
					<i v-if="!showAltStatus" class="fas fa-tint text-white text-[1rem]"></i>
					<span v-else class="text-white font-montserrat text-md font-light">{{ thirst }}</span>
				</transition>
			</WaveyBoxes>
		</div>

		<div class="fixed -bottom-12 hidden -right-5">
			<div class="relative flex items-center justify-center w-[400px] h-[400px]">
				<div
					class="absolute inset-0 m-auto w-[220px] h-[220px] rounded-full bg-radial-gradient from-black/80 to-transparent blur-md z-0">
				</div>

				<div class="absolute inset-0 flex items-center justify-center z-0">
					<div v-for="i in 21" :key="i"
						class="absolute w-[12px] h-text-sm rounded-full transition-colors duration-200"
						:class="isDashActive(i) ? 'bg-[#ff0048] shadow-[0_0_8px_rgba(255,0,72,0.8)]' : 'bg-white/40'"
						:style="{
							transform: `rotate(${-140 + (i - 1) * (280 / 20)}deg) translateY(-80px)`
						}"></div>
				</div>

				<div
					class="absolute -rotate-[14deg] -top-4 inset-0 flex flex-col items-center justify-center z-20 pointer-events-none drop-shadow-md">
					<div class="text-white/50 font-montserrat font-extrabold -mb-1 text-sm tracking-widest">KM/H</div>
					<div class="text-white font-soloist-expanded text-5xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
						{{ Math.round(currentSpeed) }}
					</div>
				</div>

				<div class="absolute inset-0 flex items-center justify-center z-10">
					<ProgressLib :radius="100" :stroke-width="15" :arc="280" :rotate="140" :current="rpmPercentage"
						:roundness="'butt'" :color-bg="'#00000080'" :color-fill="rpmColor"
						:transition="'stroke-dashoffset 0.1s linear'" />
				</div>

				<div class="absolute -mr-3 inset-0 flex items-center justify-center opacity-80">
					<ProgressLib :radius="125" :stroke-width="5" :arc="100" :rotate="-40" :current="currentFuel"
						:roundness="'butt'" :color-bg="'#00000040'" :color-fill="'#11E8FF'"
						:transition="'stroke-dashoffset 0.3s ease-out'" />
				</div>

				<div class="absolute -ml-3 inset-0 flex items-center justify-center opacity-80">
					<ProgressLib :radius="125" :stroke-width="5" :roundness="'butt'" :arc="100" :rotate="140"
						:current="currentFuel" :direction="'right'" :color-bg="'#00000040'" :color-fill="'#fff700'"
						:transition="'stroke-dashoffset 0.3s ease-out'" />
				</div>

				<div class="absolute bottom-[30%] font-montserrat text-white/80 text-lg border border-white/20 px-2 rounded bg-black/40"
					v-html="gearDisplay"></div>
			</div>
		</div>
		<div v-if="speedoVisible"
			class="fixed bottom-[3.33vh] right-[3.33vh] w-[20.07vh] h-[24.07vh] flex items-center justify-center rounded-full">
			<DashLib class="relative" :show-labels="true" :label-size="'1.85vh'" :current="currentRpm * 10" :min="0"
				:label-distance="-19" :label-class="'font-futura-condensed-pt text-[2.22vh] !text-white/40'"
				:label-interval="2" :label-precision="0" :max="10" :radius="130" :arc="275" :base-angle="325"
				:dash-count="20" :tick-width="30" :pointer-stroke-width="2" :pointer-inner-radius="33"
				:pointer-length="90" :show-pointer="true" :tick-height="6" tick-class="rounded-full"
				color-fill="#ff0048" color-bg="rgba(255, 255, 255, 0.1)" :glow="false">
				<svg class="absolute -top-[9vh] -right-[8.88vh] blur-[0.1vh]" width="23.98vh" height="23.98vh"
					viewBox="0 0 259 259" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M247.657 182.503C259.14 156.904 261.999 128.268 255.803 100.903C249.608 73.5394 234.693 48.9276 213.303 30.7714C191.913 12.6152 165.205 1.89681 137.198 0.229064C109.191 -1.43869 81.3995 6.03441 58.006 21.5239C34.6126 37.0133 16.8823 59.6812 7.48308 86.1167C-1.9161 112.552 -2.47574 141.325 5.8884 168.106C14.2525 194.887 31.088 218.227 53.8614 234.615C76.6349 251.002 104.114 259.55 132.165 258.973L129.5 129.5L247.657 182.503Z"
						fill="url(#paint0_radial_16_11)" />
					<defs>
						<radialGradient id="paint0_radial_16_11" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"
							gradientTransform="translate(129.5 129.5) rotate(90) scale(129.5)">
							<stop offset="0.663462" stop-opacity="0" />
							<stop offset="1" stop-opacity="0.27" />
						</radialGradient>
					</defs>
				</svg>

				<div class="center-content relative flex flex-col">
					<div class="relative w-[5.92vh] h-[5.92vh] flex items-center justify-center">
						<svg class="absolute inset-0 w-[5.92vh] h-[5.92vh] -rotate-90" viewBox="0 0 64 64">
							<circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255, 255, 255, 0.1)"
								stroke-width="4" />
							<circle cx="32" cy="32" r="28" fill="none" :stroke="fuelColor" stroke-width="4"
								stroke-linecap="round" :stroke-dasharray="fuelCircumference"
								:stroke-dashoffset="fuelOffset" class="transition-all duration-300" />
						</svg>

						<div class="w-[4.44vh] h-[4.44vh] bg-transparent border-[0.27vh] flex items-center justify-center rounded-full transition-colors duration-200 relative z-10"
							:style="{ borderColor: gearBorderColor }">
							<span
								class="font-dinpro-bold !text-[3.33vh] drop-shadow-[0_0_1vh_rgba(255,255,255,0.5)] transition-colors duration-200"
								:style="{ color: gearColor }">{{ currentGearDisplay }}</span>
						</div>
					</div>

					<div class="flex flex-row absolute -top-[2.96vh] -ml-[1.85vh] items-center gap-[0.74vh]">
						<span class="text-[1.38vh] font-titillium-web transition-opacity duration-150" :class="{
							'text-yellow-400 font-extrabold': espWarning === 'yellow',
							'text-red-500 font-extrabold': espWarning === 'red',
							'text-white/50': espWarning === 'inactive'
						}" :style="{ opacity: espWarning === 'yellow' && !espFlash ? 0.2 : 1 }">ESP</span>

						<span class="text-[1.38vh] font-titillium-web transition-colors duration-200"
							:class="faultWarning ? 'text-red-500 animate-pulse font-extrabold' : 'text-white/50'">FAULT</span>

						<span class="text-[1.38vh] font-titillium-web transition-opacity duration-150" :class="{
							'text-yellow-400 font-extrabold': absWarning === 'yellow',
							'text-red-500 font-extrabold': absWarning === 'red',
							'text-white/30': absWarning === 'inactive'
						}" :style="{ opacity: absWarning === 'yellow' && !absFlash ? 0.2 : 1 }">ABS</span>
					</div>

					<div class="flex flex-row absolute -bottom-[2.59vh] items-center gap-[0.74vh]">
						<i class="fas fa-engine text-[1.48vh] transition-colors duration-200"
							:style="{ color: engineIconColor }"></i>
						<i class="fas fa-lightbulb text-[1.48vh] transition-colors duration-200"
							:style="{ color: lightsIconColor }"></i>
						<i class="fas fa-lock text-[1.48vh] transition-colors duration-200"
							:style="{ color: lockIconColor }"></i>
					</div>

					<div
						class="bottom-right-content flex flex-col absolute -bottom-[12.8vh] -right-[8.53vh] text-white font-titillium-web drop-shadow-[0_0_1vh_rgba(255,255,255,0.5)]">
						<span class="text-white text-[1.3vh] text-end font-futura-condensed-pt -mb-[3.11vh]">KMH</span>
						<span
							class="text-white font-futura-condensed-pt w-[10.66vh] italic font-bold tracking-wider text-[8.88vh] tabular-nums"
							v-html="formattedSpeed"></span>
					</div>
				</div>
			</DashLib>
		</div>
		<transition name="textui-fade">
			<div v-if="showTextUI" :class="progressBarVisible ? 'bottom-24' : 'bottom-[8vh]'"
				class="fixed left-1/2 transform -translate-x-1/2 flex items-center gap-3 bg-[#1a1a1a]/0 px-4 py-2.5 z-[99] transition-all duration-300 pointer-events-none">
				<div
					class="min-w-[2rem] h-8 px-2 rounded bg-gradient-to-b from-[#ff3251]/50 to-red-500 border border-white/10 flex items-center justify-center shadow-inner">
					<span class="text-white font-montserrat font-bold text-sm drop-shadow">{{ tasta }}</span>
				</div>
				<div class="h-5 w-[1px] bg-white/10"></div>
				<span class="text-white/90 font-montserrat font-medium text-sm tracking-wide drop-shadow-md pr-1">{{
					text }}</span>
			</div>
		</transition>
		<div
			class="fixed bottom-[20vh] hidden left-[0.3vw] w-[19.12vw] bg-gradient-to-t from-[#ff2351]/0 rounded flex flex-col">
			<div class="flex flex-row items-center gap-2">
				<i
					class="fas fa-location-dot text-[#ff2351] text-2xl ml-3 drop-shadow-[0_0_10px_rgba(255,35,81,1)]"></i>
				<div class="flex flex-col">
					<span class="text-[#ff2351] font-montserrat text-lg">{{ streetName }}</span>
					<span class="text-white font-montserrat text-sm -mt-1 font-normal">{{ zoneName }}</span>
				</div>
			</div>
			<transition name="marker-fade">
				<div v-if="hasActiveMarker" class="ml-3 mt-1 flex flex-row items-center gap-2 animate-fade-in">
					<i
						class="fas fa-map-marker-alt text-[#ff2351] text-sm drop-shadow-[0_0_5px_rgba(255,35,81,0.8)]"></i>
					<span class="text-white/80 font-montserrat text-text-sm">Distanta pana la punct: <span
							class="text-[#ff2351] font-bold">{{ markerDistance }}</span> metrii</span>
				</div>
			</transition>
		</div>

		<transition name="progress-bar-fade">
			<div v-if="progressBarVisible"
				class="fixed bottom-32 left-1/2 -translate-x-1/2 bg-red-500/0 flex flex-col w-[16vw] h-[14vh]">
				<span class="font-soloist-straight text-[#ff2351] text-lg -skew-y-3 -skew-x-3 animate-slide-in-left">{{
					progressBarTitle }}</span>
				<span v-if="progressBarCanCancel"
					class="font-montserrat text-white/80 font-normal text-sm -skew-y-3 -skew-x-3 animate-slide-in-left animation-delay-100">Asteapta
					pana cand actiunea se termina sau apasa <span class="text-[#ff2351] font-extrabold">ESC</span>
					pentru a anula!</span>
				<span v-else
					class="font-montserrat text-white/80 font-normal text-sm -skew-y-3 -skew-x-3 animate-slide-in-left animation-delay-100">Asteapta
					pana cand actiunea se termina...</span>
				<div class="w-full h-[2vh] mt-3 flex flex-row gap-[0.3vw] items-center -skew-y-3 -skew-x-3">
					<div v-for="i in 10" :key="i" class="h-full flex-1 rounded-sm transition-all duration-150" :class="i <= Math.ceil(currentProgress / 10)
						? 'bg-[#ff2351] shadow-[0_0_8px_rgba(255,35,81,0.6)] scale-y-110'
						: 'bg-white/20 scale-y-100'
						" :style="{ transitionDelay: `${i * 20}ms` }"></div>
				</div>
			</div>
		</transition>
		<transition name="drift-fade">
			<div v-if="driftActive && driftMultiplier >= 1"
				class="fixed top-9 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4">
				<template v-if="driftFailed">
					<div class="flex flex-col text-center items-center justify-center">
						<span
							class="text-white font-montserrat text-xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">Drift</span>
						<span
							class="text-[#ff0048] font-montserrat text-5xl -mt-2 drop-shadow-[0_0_15px_rgba(255,0,72,0.7)] animate-pulse">ESUAT</span>
					</div>
				</template>
				<template v-else>
					<div class="relative w-28 h-24 flex items-center justify-center">
						<svg class="absolute inset-0 w-28 h-24" viewBox="0 0 110 100">
							<defs>
								<path id="rombus"
									d="M 55,12 C 58,12 67,20 80,35 C 93,50 93,50 80,65 C 67,80 58,88 55,88 C 52,88 43,80 30,65 C 17,50 17,50 30,35 C 43,20 52,12 55,12 Z" />
							</defs>
							<use href="#rombus" fill="none" stroke="rgba(255, 255, 255, 0.2)" stroke-width="4" />
							<use href="#rombus" fill="none" stroke="#ff0048" stroke-width="4"
								:stroke-dasharray="rombusLength"
								:stroke-dashoffset="rombusLength * (1 - driftProgress / 100)"
								style="transition: stroke-dashoffset 0.1s linear" />
						</svg>
						<div class="relative z-10 flex flex-col items-center transition-transform duration-300"
							:class="multiplierPulse ? 'scale-125' : 'scale-100'">
							<span
								class="text-[#ff0048] font-montserrat text-3xl font-bold drop-shadow-[0_0_10px_rgba(255,0,72,0.8)]">x{{
									driftMultiplier }}</span>
						</div>
					</div>
					<div class="flex flex-col text-center items-start justify-center">
						<span
							class="text-white font-montserrat text-xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">Drift
							Combo</span>
						<span
							class="text-[#ff0048] font-montserrat text-5xl -mt-2 drop-shadow-[0_0_15px_rgba(255,0,72,0.7)]">{{
								Math.round(driftDistance) }}m</span>
						<transition name="drift-fade">
							<span v-if="showReward"
								class="text-[#309f34] font-montserrat text-2xl mt-1 drop-shadow-[0_0_10px_rgba(145,255,149,0.8)] animate-pulse">+${{
									driftReward.toLocaleString() }}</span>
						</transition>
					</div>
				</template>
			</div>
		</transition>
		<div v-if="talkToNpcVisible"
			class="w-screen h-screen fixed flex flex-col justify-between top-0 left-0 bg-radient-circle-c from-transparent from-20% to-black/90">
			<div class="w-full flex-col items-center flex justify-center mt-10">
				<span class="text-white font-montserrat text-5xl">{{ npcName }}</span>
				<span class="text-white/50 font-montserrat">{{ npcDescription }}</span>
			</div>
			<div class="w-full h-full flex justify-center mb-12 items-end">
				<div class="grid grid-cols-2 grid-rows-2 items-center justify-center">
					<div v-for="(btn, index) in npcButtons" :key="index"
						:style="{ width: btnWidth + 'px', height: btnHeight + 'px' }"
						@click="handleNpcButtonClick(btn.id)"
						class="talknpc-card relative flex mx-5 my-2 items-center justify-center transition-all duration-200 cursor-pointer">
						<div class="talknpc-glow"></div>
						<div class="absolute inset-0" v-html="talkToNPCButton"></div>
						<div class="relative z-10 flex flex-row items-center gap-3 w-full px-5">
							<div class="w-9 h-9 flex shrink-0 items-center justify-center rounded-md bg-white/10">
								<i :class="[btn.icon, 'text-white text-lg']"></i>
							</div>
							<div class="flex flex-col flex-1 min-w-0">
								<span class="text-white font-montserrat text-sm uppercase truncate">{{ btn.text
								}}</span>
								<span class="text-white/50 font-montserrat text-[8px] leading-tight break-words">Click
									to
									interact</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onUnmounted, onBeforeUnmount, nextTick, reactive } from 'vue';
import ProgressLib from '../ProgressLib.vue';
import DashLib from '../DashLib.vue';
import WaveyBoxes from '../WaveyBoxes.vue';
import { formatMoney } from '../../utils/formatMoney';

const mp = window.mp;

// WaveBox alternate toggling state
const showAltStatus = ref(false);
let statusCycleTimeout;

const cycleStatusDisplay = () => {
	showAltStatus.value = true;
	statusCycleTimeout = setTimeout(() => {
		showAltStatus.value = false;
		statusCycleTimeout = setTimeout(cycleStatusDisplay, 5000);
	}, 3000);
};

// CNN Ads Queue System
const cnnAdQueue = ref([]);
const currentAd = ref(null);
const cnnAdProgress = ref(0);
const cnnAdDuration = 10000; // 10 seconds

const missions = ref([])
const keybinds = ref([])

function handleHudUpdateKeybinds(keybindsJson) {
	try {
		keybinds.value = JSON.parse(keybindsJson);
	} catch (e) {
		console.error('[HudNou] Failed to parse keybinds:', e);
	}
}

function handleHudAddCNNAd(type, content, phoneNumber, playerName, playerSurname) {
	addCNNAd(type, content, phoneNumber, playerName, playerSurname);
}

function handleHudVoiceRange(rangeIndex) {
	voiceRange.value = rangeIndex;
}

if (mp) {
	mp.events.add('Hud:UpdateKeybinds', handleHudUpdateKeybinds);
	mp.events.add('Hud:AddCNNAd', handleHudAddCNNAd);
	mp.events.add('hud:updateVoiceRange', handleHudVoiceRange);
}

missions.value.push({
	title: 'Livreaza coletele',
	desc: 'Mai ai de livrat 12 colete',
	done: true,
})

missions.value.push({
	title: 'Livreaza coletele',
	desc: 'Mai ai de livrat 12 colete',
	done: false,
})


missions.value.push({
	title: 'Livreaza coletele',
	desc: 'Mai ai de livrat 12 colete',
	done: true,
})


missions.value.push({
	title: 'Livreaza coletele',
	desc: 'Mai ai de livrat 12 colete',
	done: false,
})


let cnnAdTimer = null;
let cnnAdProgressInterval = null;
let isProcessingAd = false;

const addCNNAd = (type, content, phoneNumber, playerName, playerSurname) => {
	const ad = {
		type,
		content,
		phoneNumber,
		playerName,
		playerSurname
	};
	cnnAdQueue.value.push(ad);
	processNextAd();
};

const processNextAd = () => {
	if (isProcessingAd || currentAd.value) return;
	if (cnnAdQueue.value.length === 0) return;

	isProcessingAd = true;
	currentAd.value = cnnAdQueue.value.shift();
	cnnAdProgress.value = 0;

	const startTime = Date.now();

	// Update progress bar smoothly
	cnnAdProgressInterval = setInterval(() => {
		const elapsed = Date.now() - startTime;
		const progress = Math.min((elapsed / cnnAdDuration) * 100, 100);
		cnnAdProgress.value = progress;

		if (progress >= 100) {
			clearInterval(cnnAdProgressInterval);
		}
	}, 50);

	// Hide ad after duration
	cnnAdTimer = setTimeout(() => {
		currentAd.value = null;
		cnnAdProgress.value = 0;
		isProcessingAd = false;

		// Process next ad after 2 seconds
		setTimeout(() => {
			processNextAd();
		}, 2000);
	}, cnnAdDuration);
};

// CNN Ad events handled in the mp.events block above

onBeforeUnmount(() => {
	if (cnnAdTimer) clearTimeout(cnnAdTimer);
	if (cnnAdProgressInterval) clearInterval(cnnAdProgressInterval);
});

// Notifications
const notificationQueue = ref([]);
const currentNotification = ref(null);
const isProcessing = ref(false);
const moneyVisible = ref(false);
const progressBarVisible = ref(false);
const currentProgress = ref(0);
const progressBarTitle = ref('Loading...');
const progressBarCanCancel = ref(true);
let progressInterval = null;

// TextUI
const showTextUI = ref(false);
const tasta = ref('E');
const text = ref('to open the trunk');
const titlu = ref('Actiune');
const actions = ref([]);
let hideTimer = null;

// HUD Data
const playerId = ref(0);
const onlinePlayers = ref(0);
const bankMoney = ref(0);
const cashMoney = ref(0);
const streetName = ref('Necunoscut');
const zoneName = ref('Necunoscut');
const hunger = ref(100);
const thirst = ref(100);
const health = ref(100);
const armor = ref(0);
const markerDistance = ref(0);
const hasActiveMarker = ref(false);
const voiceRange = ref(1);
const hasWeaponEquipped = ref(false);
const currentWeaponName = ref('Weapon');
const currentAmmoInClip = ref(0);
const currentAmmoReserve = ref(0);
const compassHeading = ref(0);
const showCrosshairMenu = ref(false);
const selectedCrosshair = ref(1);
const crosshairColor = ref('#ffffff');
const crosshairSize = ref(16);
const draftSelectedCrosshair = ref(1);
const draftCrosshairColor = ref('#ffffff');
const draftCrosshairSize = ref(16);
const hideCrosshair = ref(false);
const draftHideCrosshair = ref(false);

// --- Crosshair Color Picker (HSV) ---
const chSatValBox = ref(null);
const chHueSlider = ref(null);
const chIsDraggingSV = ref(false);
const chIsDraggingHue = ref(false);
const chHsv = reactive({ h: 0, s: 0, v: 100 });
const chSvCursor = reactive({ x: 0, y: 0 });
const chHueCursor = ref(0);
const chHueHex = computed(() => chHsvToHex(chHsv.h, 100, 100));

function chHsvToRgb(h, s, v) {
	s /= 100;
	v /= 100;
	const c = v * s,
		x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
		m = v - c;
	let r = 0,
		g = 0,
		b = 0;
	if (h < 60) {
		r = c;
		g = x;
	} else if (h < 120) {
		r = x;
		g = c;
	} else if (h < 180) {
		g = c;
		b = x;
	} else if (h < 240) {
		g = x;
		b = c;
	} else if (h < 300) {
		r = x;
		b = c;
	} else {
		r = c;
		b = x;
	}
	return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
function chRgbToHex(r, g, b) {
	return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}
function chHsvToHex(h, s, v) {
	const { r, g, b } = chHsvToRgb(h, s, v);
	return chRgbToHex(r, g, b);
}
function chHexToRgb(hex) {
	const clean = hex.replace('#', '');
	if (clean.length !== 6) return null;
	return { r: parseInt(clean.slice(0, 2), 16), g: parseInt(clean.slice(2, 4), 16), b: parseInt(clean.slice(4, 6), 16) };
}
function chHexToHsv(hex) {
	const rgb = chHexToRgb(hex);
	if (!rgb) return;
	const r = rgb.r / 255,
		g = rgb.g / 255,
		b = rgb.b / 255;
	const max = Math.max(r, g, b),
		min = Math.min(r, g, b),
		d = max - min;
	let h = 0;
	if (d !== 0) {
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h = h * 60;
		if (h < 0) h += 360;
	}
	chHsv.h = h;
	chHsv.s = max === 0 ? 0 : (d / max) * 100;
	chHsv.v = max * 100;
	chSvCursor.x = chHsv.s;
	chSvCursor.y = 100 - chHsv.v;
	chHueCursor.value = (chHsv.h / 360) * 100;
}
function chUpdateColorFromHSV() {
	const { r, g, b } = chHsvToRgb(chHsv.h, chHsv.s, chHsv.v);
	draftCrosshairColor.value = chRgbToHex(r, g, b);
}
const chSyncFromHex = () => {
	chHexToHsv(draftCrosshairColor.value);
};
const chHandleMouseMove = (e) => {
	if (chIsDraggingSV.value && chSatValBox.value) {
		const rect = chSatValBox.value.getBoundingClientRect();
		const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
		const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
		chSvCursor.x = (x / rect.width) * 100;
		chSvCursor.y = (y / rect.height) * 100;
		chHsv.s = chSvCursor.x;
		chHsv.v = 100 - chSvCursor.y;
		chUpdateColorFromHSV();
	}
	if (chIsDraggingHue.value && chHueSlider.value) {
		const rect = chHueSlider.value.getBoundingClientRect();
		const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
		chHueCursor.value = (x / rect.width) * 100;
		chHsv.h = (chHueCursor.value / 100) * 360;
		chUpdateColorFromHSV();
	}
};
const chHandleMouseUp = () => {
	chIsDraggingSV.value = false;
	chIsDraggingHue.value = false;
	window.removeEventListener('mousemove', chHandleMouseMove);
	window.removeEventListener('mouseup', chHandleMouseUp);
};
const chStartDragSV = (e) => {
	chIsDraggingSV.value = true;
	chHandleMouseMove(e);
	window.addEventListener('mousemove', chHandleMouseMove);
	window.addEventListener('mouseup', chHandleMouseUp);
};
const chStartDragHue = (e) => {
	chIsDraggingHue.value = true;
	chHandleMouseMove(e);
	window.addEventListener('mousemove', chHandleMouseMove);
	window.addEventListener('mouseup', chHandleMouseUp);
};

const crosshairPresets = [
	{ id: 1, name: 'Classic' },
	{ id: 2, name: 'Dot Plus' },
	{ id: 3, name: 'Ring' },
	{ id: 4, name: 'X' },
	{ id: 5, name: 'Hybrid' },
	{ id: 6, name: 'Tactical T' },
	{ id: 7, name: 'Chevron' },
	{ id: 8, name: 'Wide' },
	{ id: 9, name: 'Scope Dot' },
	{ id: 10, name: 'Ring Dot' }
];
const CROSSHAIR_STORAGE_KEY = 'hud.crosshair.settings.v1';

const displayPlayerId = computed(() => {
	return Number(playerId.value || 0);
});

const displayHealth = computed(() => {
	return Math.round(health.value);
});

const displayArmor = computed(() => {
	return Math.round(armor.value);
});

const COMPASS_STEP_DEGREES = 20;
const COMPASS_VISIBLE_RADIUS = 4;
const COMPASS_BUFFER_ITEMS = 2;
const COMPASS_ITEM_SPACING_VH = 5.2;

const compassCarouselItems = computed(() => {
	const normalized = ((compassHeading.value % 360) + 360) % 360;
	const baseStep = Math.floor(normalized / COMPASS_STEP_DEGREES);
	const fractionalStep = (normalized % COMPASS_STEP_DEGREES) / COMPASS_STEP_DEGREES;
	const minRelative = -COMPASS_VISIBLE_RADIUS - COMPASS_BUFFER_ITEMS;
	const maxRelative = COMPASS_VISIBLE_RADIUS + COMPASS_BUFFER_ITEMS;

	const items = [];

	for (let relative = minRelative; relative <= maxRelative; relative++) {
		const stepIndex = baseStep + relative;
		const rawValue = (((stepIndex * COMPASS_STEP_DEGREES) % 360) + 360) % 360;
		const offsetVh = (relative - fractionalStep) * COMPASS_ITEM_SPACING_VH;
		const visualDistance = Math.abs(relative - fractionalStep);
		const scale = Math.max(0.55, 1 - visualDistance * 0.12);
		const opacity = Math.max(0.14, 1 - visualDistance * 0.18);

		items.push({
			key: `compass-slot-${relative}`,
			label: String(rawValue),
			offsetVh,
			scale,
			opacity
		});
	}

	return items;
});

// Publish Ad Menu
const showPublishAdMenu = ref(false);
const adTypes = ['Anunt comercial', 'Anunt angajare', 'Anunt publicitar'];
const selectedAdType = ref('Anunt comercial');
const adContent = ref('');
const dropdownOpen = ref(false);
const CNN_AD_PRICE_PER_WORD = 75;

const adWordCount = computed(() => {
	return adContent.value.trim() ? adContent.value.trim().split(/\s+/).length : 0;
});

const adPrice = computed(() => {
	return adWordCount.value * CNN_AD_PRICE_PER_WORD;
});

const toggleDropdown = () => {
	dropdownOpen.value = !dropdownOpen.value;
};

const selectAdType = (type) => {
	selectedAdType.value = type;
	dropdownOpen.value = false;
};

const openPublishAdMenu = () => {
	showPublishAdMenu.value = true;
	adContent.value = '';
	selectedAdType.value = 'Anunt comercial';
	dropdownOpen.value = false;
	if (mp) {
		mp.trigger('client:nui:toggleFocus', true);
	}
};

const closePublishAdMenu = () => {
	showPublishAdMenu.value = false;
	dropdownOpen.value = false;
	if (mp) {
		mp.trigger('client:nui:toggleFocus', false);
	}
};

const publishAd = () => {
	if (!adContent.value.trim()) {
		return;
	}
	if (mp) {
		mp.trigger('client:cnn:publishAd', selectedAdType.value, adContent.value.trim());
	}
	closePublishAdMenu();
};

const handleOpenPublishAdMenu = () => {
	openPublishAdMenu();
};

const handleClosePublishAdMenu = () => {
	closePublishAdMenu();
};

const handlePublishAdEscapeKeydown = (e) => {
	if (e.key === 'Escape' && showPublishAdMenu.value) {
		closePublishAdMenu();
	}
};

if (mp) {
	mp.events.add('Hud:OpenPublishAdMenu', handleOpenPublishAdMenu);
	mp.events.add('Hud:ClosePublishAdMenu', handleClosePublishAdMenu);
}

//close publishadmenu on esc
document.addEventListener('keydown', handlePublishAdEscapeKeydown);

// Talk To NPC
const talkToNpcVisible = ref(false);
const npcId = ref(0);
const npcName = ref('');
const npcDescription = ref('');
const npcTag = ref('');
const npcButtons = ref([]);

// Drift counter
const driftActive = ref(false);
const driftDistance = ref(0);
const driftMultiplier = ref(1);
const driftProgress = ref(0); // 0-100 progress to next multiplier
const multiplierPulse = ref(false);
const driftFailed = ref(false);
const driftReward = ref(0);
const showReward = ref(false);
const rombusLength = 260; // Approximate perimeter of the wider rounded diamond path
let driftTimeout = null;
let driftDecayInterval = null;
let lastDriftUpdate = 0;
let lastMultiplier = 1;
let maxMultiplier = 1; // Track highest multiplier achieved

// Speedometer
const speedoVisible = ref(false);

const currentRpm = ref(0);
const doorsLocked = ref(false);
const engineOn = ref(false);
const seatbeltOn = ref(false);
const lightsOn = ref(false);
const hasErrors = ref(false);
const brakeWorn = ref(false);
const espActive = ref(false);
const espFlash = ref(false);
const absActive = ref(false);
const absFlash = ref(false);

const notification_configs = {
	success: {
		glowColor: 'rgba(34, 197, 94, 0.9)', // green-500/90
		textColor: 'text-white',
		icon: 'fas fa-check-circle'
	},
	error: {
		glowColor: 'rgba(255, 35, 81, 0.9)', // #ff2351/90
		textColor: 'text-white',
		icon: 'fas fa-times-circle'
	},
	info: {
		glowColor: 'rgba(59, 130, 246, 0.9)', // blue-500/90
		textColor: 'text-white',
		icon: 'fas fa-info-circle'
	},
	warning: {
		glowColor: 'rgba(245, 158, 11, 0.9)', // amber-500/90
		textColor: 'text-white',
		icon: 'fas fa-exclamation-triangle'
	}
};
const props = defineProps({
	speed: { type: Number, default: 180 },
	gear: { type: Number, default: 6 },
	leftOuter: {
		type: Object,
		default: () => ({ current: 0, max: 1.0, radius: 130, arc: 140, rotate: 180, color: '#11E8FF', roundness: 'butt', strokeWidth: 9 })
	},
	rightOuter: {
		type: Object,
		default: () => ({ current: 2, max: 540, radius: 130, arc: 140, rotate: -40, color: '#FFFFFF', roundness: 'butt', strokeWidth: 9 })
	},
	leftInner: {
		type: Object,
		default: () => ({ current: 2, max: 100, radius: 115, arc: 138, rotate: 180, color: '#fff700', roundness: 'butt', strokeWidth: 5 })
	},
	rightInner: {
		type: Object,
		default: () => ({ current: 2, max: 100, radius: 115, arc: 138, rotate: -40, color: '#FF004C', roundness: 'butt', strokeWidth: 5 })
	}
});

const btnWidth = 248;
const btnHeight = 78;

const talkToNPCButton = computed(
	() => `
    <svg class="" width="${btnWidth}" height="${btnHeight}" viewBox="0 0 ${btnWidth} ${btnHeight}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="mask0_29_61" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0"
            width="${btnWidth}" height="${btnHeight}">
            <rect width="${btnWidth}" height="${btnHeight}" rx="7" fill="#FF2352" />
        </mask>
        <g mask="url(#mask0_29_61)">
            <g filter="url(#filter0_in_29_61)">
                <rect width="${btnWidth}" height="${btnHeight}" rx="7" fill="#FF2352" />
            </g>
            <rect x="${btnWidth - 4.98}" y="-15.8447" width="21.533" height="122.68"
                transform="rotate(30 ${btnWidth - 4.98} -15.8447)" fill="white" fill-opacity="0.07" />
            <rect x="${btnWidth + 26.17}" y="-23.1656" width="36.1748" height="122.68"
                transform="rotate(30 ${btnWidth + 26.17} -23.1656)" fill="white" fill-opacity="0.07" />
        </g>
        <defs>
            <filter id="filter0_in_29_61" x="0" y="0" width="${btnWidth}" height="${btnHeight + 1}"
                filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix"
                    values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feMorphology radius="10" operator="erode" in="SourceAlpha"
                    result="effect1_innerShadow_29_61" />
                <feOffset dy="1" />
                <feGaussianBlur stdDeviation="6.9" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.45 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_29_61" />
                <feTurbulence type="fractalNoise"
                    baseFrequency="0.038022816181182861 0.038022816181182861" stitchTiles="stitch"
                    numOctaves="3" result="noise" seed="557" />
                <feColorMatrix in="noise" type="luminanceToAlpha" result="alphaNoise" />
                <feComponentTransfer in="alphaNoise" result="coloredNoise1">
                    <feFuncA type="discrete"
                        tableValues="0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 " />
                </feComponentTransfer>
                <feComposite operator="in" in2="effect1_innerShadow_29_61" in="coloredNoise1"
                    result="noise1Clipped" />
                <feComponentTransfer in="alphaNoise" result="coloredNoise2">
                    <feFuncA type="discrete"
                        tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 " />
                </feComponentTransfer>
                <feComposite operator="in" in2="effect1_innerShadow_29_61" in="coloredNoise2"
                    result="noise2Clipped" />
                <feFlood flood-color="rgba(0, 0, 0, 0.25)" result="color1Flood" />
                <feComposite operator="in" in2="noise1Clipped" in="color1Flood" result="color1" />
                <feFlood flood-color="rgba(255, 255, 255, 0.25)" result="color2Flood" />
                <feComposite operator="in" in2="noise2Clipped" in="color2Flood" result="color2" />
                <feMerge result="effect2_noise_29_61">
                    <feMergeNode in="effect1_innerShadow_29_61" />
                    <feMergeNode in="color1" />
                    <feMergeNode in="color2" />
                </feMerge>
            </filter>
        </defs>
    </svg>
`
);

// Create reactive refs for gauge values
const currentSpeed = ref(props.speed);
const currentGear = ref(props.gear);
const currentFuel = ref(props.leftInner.current);
const currentEngine = ref(props.rightInner.current);
const currentRPM = ref(props.leftOuter.current);

// Create reactive gauge configs that merge props with current values
const leftOuterConfig = computed(() => ({ ...props.leftOuter, current: currentRPM.value }));
const rightOuterConfig = computed(() => ({ ...props.rightOuter, current: currentSpeed.value }));
const leftInnerConfig = computed(() => ({ ...props.leftInner, current: currentFuel.value }));
const rightInnerConfig = computed(() => ({ ...props.rightInner, current: currentRpm.value }));

function handleSpeedometerEvent(speed, gear, fuel, rpm, engineHealth) {
	// Clamp values according to your new ranges
	const clampedSpeed = Math.max(0, Math.min(540, Number(speed) || 0));
	const clampedGear = Math.max(1, Math.min(7, Number(gear) || 1));
	const clampedFuel = Math.max(0, Math.min(100, Number(fuel) || 0));
	const clampedRPM = Math.max(0, Math.min(1.0, Number(rpm) || 0));
	const clampedEngine = 100; // always 100

	currentSpeed.value = clampedSpeed;
	currentGear.value = clampedGear;
	currentFuel.value = clampedFuel;
	currentRPM.value = clampedRPM;
	currentEngine.value = clampedEngine;
	speedoVisible.value = true;
}
function handleHide() {
	speedoVisible.value = false;
}
function handleSpeedometerUpdateEvent(data) {
	try {
		const parsed = JSON.parse(data);
		const { speed, gear, gas, rpm } = parsed;

		const clampedSpeed = speed;
		const clampedGear = Math.max(1, Math.min(7, Number(gear) || 1));
		const clampedFuel = Math.max(0, Math.min(100, Number(gas) || 0));
		const clampedRPM = Math.max(0, Math.min(1.0, Number(rpm) || 0));
		const clampedEngine = 100; // always 100

		currentSpeed.value = clampedSpeed;
		currentGear.value = clampedGear;
		currentFuel.value = clampedFuel;
		currentRPM.value = clampedRPM;
		currentEngine.value = clampedEngine;
		speedoVisible.value = true;
	} catch (err) {
		console.warn('Invalid speedometer data', err);
	}
}
mp.events.add('client:vehicle:speedometer:hide', handleHide);
mp.events.add('client:vehicle:speedometer', handleSpeedometerEvent);
mp.events.add('client:vehicle:speedometer:update', handleSpeedometerUpdateEvent);

const centerX = 150;
const centerY = 141;

const makeArc = (r, startAngle, endAngle) => {
	const startX = centerX + r * Math.cos(startAngle);
	const startY = centerY + r * Math.sin(startAngle);
	const endX = centerX + r * Math.cos(endAngle);
	const endY = centerY + r * Math.sin(endAngle);
	const large = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
	const sweep = startAngle > endAngle ? 0 : 1;
	return `M ${startX} ${startY} A ${r} ${r} 0 ${large} ${sweep} ${endX} ${endY}`;
};

// Arc generators
const arcPath = (radius, arc, rotate, baseAngle) => {
	const start = ((baseAngle + rotate) * Math.PI) / 180;
	const end = ((baseAngle + rotate - arc) * Math.PI) / 180;
	return makeArc(radius, start, end);
};

const leftOuterD = computed(() => arcPath(props.leftOuter.radius, props.leftOuter.arc, props.leftOuter.rotate, 250));
const rightOuterD = computed(() => arcPath(props.rightOuter.radius, props.rightOuter.arc, props.rightOuter.rotate, 290));
const leftInnerD = computed(() => arcPath(props.leftInner.radius, props.leftInner.arc, props.leftInner.rotate, 250));
const rightInnerD = computed(() => arcPath(props.rightInner.radius, props.rightInner.arc, props.rightInner.rotate, 290));

// Refs + lengths
const leftOuterPath = ref(null);
const rightOuterPath = ref(null);
const leftInnerPath = ref(null);
const rightInnerPath = ref(null);
const leftOuterLength = ref(0);
const rightOuterLength = ref(0);
const leftInnerLength = ref(0);
const rightInnerLength = ref(0);

// Fractions
const leftOuterFraction = computed(() => Math.max(0, Math.min(leftOuterConfig.value.current / leftOuterConfig.value.max, 1)));
const rightOuterFraction = computed(() => Math.max(0, Math.min(rightOuterConfig.value.current / rightOuterConfig.value.max, 1)));
const leftInnerFraction = computed(() => Math.max(0, Math.min(leftInnerConfig.value.current / leftInnerConfig.value.max, 1)));
const rightInnerFraction = computed(() => Math.max(0, Math.min(rightInnerConfig.value.current / rightInnerConfig.value.max, 1)));

// Progress styles as computed properties
const leftOuterStyle = computed(() => ({
	strokeDasharray: `${leftOuterLength.value}px`,
	strokeDashoffset: `${-leftOuterLength.value * (1 - leftOuterFraction.value)}px`,
	transition: 'none'
}));

const rightOuterStyle = computed(() => ({
	strokeDasharray: `${rightOuterLength.value}px`,
	strokeDashoffset: `${rightOuterLength.value * (1 - rightOuterFraction.value)}px`,
	transition: 'none'
}));

const leftInnerStyle = computed(() => ({
	strokeDasharray: `${leftInnerLength.value}px`,
	strokeDashoffset: `${-leftInnerLength.value * (1 - leftInnerFraction.value)}px`,
	transition: 'stroke-dashoffset 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
}));

const rightInnerStyle = computed(() => ({
	strokeDasharray: `${rightInnerLength.value}px`,
	strokeDashoffset: `${rightInnerLength.value * (1 - rightInnerFraction.value)}px`,
	transition: 'stroke-dashoffset 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
}));

// Gear label helpers
const gearLabels = [1, 2, 3, 4, 5, 6, 'R'];
const getDist = (pos, current) => Math.abs(pos - current);
const getOpacity = (dist) => (dist === 0 ? 0.75 : dist === 1 ? 0.5 : dist === 2 ? 0.25 : 0.18);

// Speedo 2 specific computeds
const rpmPercentage = computed(() => Math.round(currentRpm.value * 100));
const rpmColor = computed(() => {
	const rpm = currentRpm.value;
	if (rpm > 0.85) return '#ff0048'; // Red zone
	if (rpm > 0.7) return '#ffaa42'; // Orange zone
	return '#91ff95'; // White/normal zone
});

const gearDisplay = computed(() => {
	const gear = currentGear.value;
	if (gear === 0) return 'N';
	if (gear === 1) return 'N';
	return `D<span class="text-red-500">${gear - 1}</span>`;
});

// Speedo 3 gear display
const currentGearDisplay = computed(() => {
	const gear = currentGear.value;
	const speed = currentSpeed.value;

	// If gear is 0 and moving, it's reverse
	if (gear === 0 && speed > 0) return 'R';
	// If gear is 0 and not moving, it's neutral
	if (gear === 0) return 'N';
	// Otherwise show the gear number
	return gear;
});

// Speedo 3 formatted speed with leading zeros at lower opacity
const formattedSpeed = computed(() => {
	const speed = Math.round(currentSpeed.value);
	const speedStr = speed.toString().padStart(3, '0');

	// Find first non-zero digit
	let firstNonZero = 0;
	for (let i = 0; i < speedStr.length; i++) {
		if (speedStr[i] !== '0') {
			firstNonZero = i;
			break;
		}
	}

	// If all zeros, show all at low opacity
	if (speed === 0) {
		return speedStr
			.split('')
			.map((digit) => `<span class="inline-block w-[0.4em] text-center opacity-30">${digit}</span>`)
			.join('');
	}

	// Apply low opacity to leading zeros with fixed width
	return speedStr
		.split('')
		.map((digit, i) =>
			i < firstNonZero
				? `<span class="inline-block w-[0.4em] text-center opacity-30">${digit}</span>`
				: `<span class="inline-block w-[0.4em] text-center">${digit}</span>`
		)
		.join('');
});

// Speedo 3 gear color based on RPM
const gearColor = computed(() => {
	const rpm = currentRpm.value;
	if (rpm >= 0.85) return '#ff0048';
	return '#ffffff';
});

const gearBorderColor = computed(() => {
	const rpm = currentRpm.value;
	if (rpm >= 0.85) return '#ff0048';
	return 'rgba(255, 255, 255, 0.1)';
});

// Icon colors based on vehicle state
const engineIconColor = computed(() => (!engineOn.value ? '#ef4444' : 'rgba(255, 255, 255, 0.5)'));
const lightsIconColor = computed(() => (lightsOn.value ? '#ef4444' : 'rgba(255, 255, 255, 0.5)'));
const lockIconColor = computed(() => (doorsLocked.value ? '#ef4444' : 'rgba(255, 255, 255, 0.5)'));

// Warning indicators in top labels
const espWarning = computed(() => {
	// If ESP is actively intervening, flash yellow regardless of errors
	if (espActive.value && espFlash.value) return 'yellow';
	if (espActive.value) return 'yellow';
	// If there are errors, show red
	if (hasErrors.value) return 'red';
	// Default inactive state
	return 'inactive';
});

const absWarning = computed(() => {
	// If ABS is actively braking, flash yellow
	if (absActive.value && absFlash.value) return 'yellow';
	if (absActive.value) return 'yellow';
	// If brakes are worn, show red
	if (brakeWorn.value) return 'red';
	// Default inactive state
	return 'inactive';
});

const faultWarning = computed(() => hasErrors.value || brakeWorn.value);

// Check if a dash should be active based on RPM
const isDashActive = (dashIndex) => {
	const totalDashes = 21;
	const activeDashes = Math.ceil(currentRpm.value * totalDashes);
	return dashIndex <= activeDashes;
};

// Fuel ring calculations
const fuelCircumference = computed(() => {
	const radius = 28;
	return 2 * Math.PI * radius;
});

const fuelOffset = computed(() => {
	const fraction = Math.max(0, Math.min(currentFuel.value / 100, 1));
	return fuelCircumference.value * (1 - fraction);
});

const fuelColor = computed(() => {
	const fuel = currentFuel.value;
	if (fuel <= 20) return '#ff0048'; // Red
	if (fuel <= 50) return '#ffaa42'; // Orange
	return '#FFF000'; // Cyan
});

// Formatted cash display
const formattedCash = computed(() => {
	return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(cashMoney.value);
});

// Function to update path lengths
const updatePathLengths = async () => {
	await nextTick();
	if (leftOuterPath.value) leftOuterLength.value = leftOuterPath.value.getTotalLength();
	if (rightOuterPath.value) rightOuterLength.value = rightOuterPath.value.getTotalLength();
	if (leftInnerPath.value) leftInnerLength.value = leftInnerPath.value.getTotalLength();
	if (rightInnerPath.value) rightInnerLength.value = rightInnerPath.value.getTotalLength();
};

// Update path lengths when component becomes visible
watch(speedoVisible, (newVal) => {
	if (newVal) {
		updatePathLengths();
	}
});

const seatbeltstatus = ref(false);
const seatbeltAudio = new Audio('/assets/seatbelt-chime.mp3');
seatbeltAudio.loop = true;
seatbeltAudio.volume = 0.0; // Start at 0 for fade-in
const seatbeltAudioBuckle = new Audio('/assets/seatbelt-toggle.mp3');
seatbeltAudioBuckle.volume = 0.1;

let seatbeltFadeInterval = null;

const currentTime = ref('');
const currentDay = ref('');

const updateClock = () => {
	const now = new Date();
	const hours = String(now.getHours()).padStart(2, '0');
	const minutes = String(now.getMinutes()).padStart(2, '0');
	currentTime.value = `${hours}:${minutes}`;

	const daysRo = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
	currentDay.value = daysRo[now.getDay()];
};

let clockInterval = null;

// Fade audio volume helper
function fadeAudioVolume(audio, targetVolume, duration = 500) {
	if (seatbeltFadeInterval) clearInterval(seatbeltFadeInterval);

	const startVolume = audio.volume;
	const volumeDelta = targetVolume - startVolume;
	const steps = 20;
	const stepDuration = duration / steps;
	const stepVolume = volumeDelta / steps;

	let currentStep = 0;
	seatbeltFadeInterval = setInterval(() => {
		currentStep++;
		audio.volume = Math.max(0, Math.min(1, startVolume + stepVolume * currentStep));

		if (currentStep >= steps) {
			clearInterval(seatbeltFadeInterval);
			seatbeltFadeInterval = null;
			audio.volume = targetVolume;
		}
	}, stepDuration);
}

const handleSeatbeltUpdate = (status) => {
	// console.log("seatbelt:updatestatus", status);
	if (seatbeltstatus.value !== status) {
		seatbeltstatus.value = status;

		if (!status) {
			// Seatbelt NOT equipped - play warning chime
			seatbeltAudio.play().catch(() => { });
			fadeAudioVolume(seatbeltAudio, 0.1, 500); // Fade in over 500ms
		} else {
			// Seatbelt equipped - stop chime
			fadeAudioVolume(seatbeltAudio, 0.0, 500); // Fade out over 500ms
			setTimeout(() => {
				seatbeltAudio.pause();
				seatbeltAudio.currentTime = 0;
			}, 500);
		}
	}
};

const handleSeatbeltBuckle = () => {
	seatbeltAudioBuckle.currentTime = 0;
	seatbeltAudioBuckle.play().catch(() => { });
};

mp.events.add('seatbelt:updatestatus', handleSeatbeltUpdate);
mp.events.add('seatbelt:buckle', handleSeatbeltBuckle);

const handleHudUpdate = (payload) => {
	try {
		const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
		playerId.value = Number(data.id || 0);
		onlinePlayers.value = Number(data.onlinePlayers || 0);
		bankMoney.value = Number(data.bank || 0);
		cashMoney.value = Number(data.cashMoney || 0);
		streetName.value = data.streetName || 'Necunoscut';
		zoneName.value = data.intersectionName || 'Necunoscut';
		hunger.value = Math.max(0, Math.min(100, Number(data.hunger ?? 100)));
		thirst.value = Math.max(0, Math.min(100, Number(data.thirst ?? 100)));
		health.value = Math.max(0, Math.min(100, Number(data.health ?? 100)));
		armor.value = Math.max(0, Math.min(100, Number(data.armor ?? 0)));
	} catch (error) {
		console.error('[HudNou] Failed to parse Hud:Update payload', error);
	}
};

const handleHudMarkerDistance = (distance) => {
	if (distance > 0) {
		markerDistance.value = Math.round(distance);
		hasActiveMarker.value = true;
	} else {
		hasActiveMarker.value = false;
		markerDistance.value = 0;
	}
};

const handleHudToggleMoney = () => {
	moneyVisible.value = true;
	setTimeout(() => {
		moneyVisible.value = false;
	}, 3000);
};

const handleCompassUpdate = (payload) => {
	try {
		const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
		const heading = Number(data.heading);
		if (!Number.isFinite(heading)) return;

		compassHeading.value = ((heading % 360) + 360) % 360;
	} catch (error) {
		console.error('[HudNou] Failed to parse Hud:CompassUpdate payload', error);
	}
};

const isCrosshairPreset = (presetId, ...types) => {
	return types.includes(presetId);
};

const getCrosshairStroke = (size) => {
	return Math.max(2, Math.min(8, size / 5));
};

const getCrosshairDotRadius = (size) => {
	return Math.max(2, Math.min(7, size / 4));
};

const openCrosshairMenu = () => {
	draftSelectedCrosshair.value = selectedCrosshair.value;
	draftCrosshairColor.value = crosshairColor.value;
	draftCrosshairSize.value = crosshairSize.value;
	draftHideCrosshair.value = hideCrosshair.value;
	// Sync HSV picker to current color
	chHexToHsv(crosshairColor.value);
	showCrosshairMenu.value = true;
};

const closeCrosshairMenu = () => {
	showCrosshairMenu.value = false;
	if (mp) {
		mp.trigger('Hud:CrosshairMenuClose');
	}
};

const saveCrosshairSettings = () => {
	selectedCrosshair.value = Math.max(1, Math.min(10, Number(draftSelectedCrosshair.value) || 1));
	crosshairColor.value = draftCrosshairColor.value || '#ffffff';
	crosshairSize.value = Math.max(8, Math.min(36, Number(draftCrosshairSize.value) || 16));
	hideCrosshair.value = draftHideCrosshair.value;

	try {
		localStorage.setItem(
			CROSSHAIR_STORAGE_KEY,
			JSON.stringify({
				preset: selectedCrosshair.value,
				color: crosshairColor.value,
				size: crosshairSize.value,
				hide: hideCrosshair.value
			})
		);
	} catch (error) {
		console.error('[HudNou] Failed to persist crosshair settings', error);
	}

	closeCrosshairMenu();
};

const loadCrosshairSettings = () => {
	try {
		const rawSettings = localStorage.getItem(CROSSHAIR_STORAGE_KEY);
		if (!rawSettings) return;

		const parsedSettings = JSON.parse(rawSettings);
		selectedCrosshair.value = Math.max(1, Math.min(10, Number(parsedSettings.preset) || 1));
		crosshairColor.value = parsedSettings.color || '#ffffff';
		crosshairSize.value = Math.max(8, Math.min(36, Number(parsedSettings.size) || 16));
		hideCrosshair.value = Boolean(parsedSettings.hide);
	} catch (error) {
		console.error('[HudNou] Failed to load crosshair settings', error);
	}
};

const handleWeaponUpdate = (payload) => {
	try {
		const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
		const hasWeapon = Boolean(data.hasWeapon);

		hasWeaponEquipped.value = hasWeapon;

		if (!hasWeapon) {
			currentWeaponName.value = 'Weapon';
			currentAmmoInClip.value = 0;
			currentAmmoReserve.value = 0;
			return;
		}

		currentWeaponName.value = data.weaponName || 'Weapon';
		currentAmmoInClip.value = Math.max(0, Number(data.ammoInClip) || 0);
		currentAmmoReserve.value = Math.max(0, Number(data.totalAmmo) || 0);
	} catch (error) {
		console.error('[HudNou] Failed to parse Hud:WeaponUpdate payload', error);
	}
};

// Also try on mount in case it's visible from start
onMounted(() => {
	if (speedoVisible.value) {
		updatePathLengths();
	}

	// Start WaveyBoxes alternating cycle
	statusCycleTimeout = setTimeout(cycleStatusDisplay, 5000);

	updateClock();
	clockInterval = setInterval(updateClock, 1000);

	// Register HUD events when component is mounted
	mp.events.add('Hud:Update', handleHudUpdate);
	mp.events.add('Hud:MarkerDistance', handleHudMarkerDistance);
	mp.events.add('Hud:ToggleMoney', handleHudToggleMoney);
	mp.events.add('Hud:WeaponUpdate', handleWeaponUpdate);
	mp.events.add('Hud:CompassUpdate', handleCompassUpdate);
	mp.events.add('Hud:OpenCrosshairMenu', openCrosshairMenu);

	loadCrosshairSettings();

	// Notify client that HUD is ready
	mp.trigger('cef:hud:ready');
});
const processQueue = () => {
	if (isProcessing.value || notificationQueue.value.length === 0) {
		return;
	}

	isProcessing.value = true;
	const notification = notificationQueue.value.shift();
	currentNotification.value = notification;
	let audio = new Audio('/assets/sunetnotificari.mp3');
	audio.volume = 0.1;
	audio.play();

	setTimeout(() => {
		currentNotification.value = null;
		setTimeout(() => {
			isProcessing.value = false;
			processQueue();
		}, 300); // Wait for fade out animation
	}, notification.duration);
};
// Notification System
const showNotification = (type, title, message, duration = 3000) => {
	const config = notification_configs[type] || notification_configs.info;
	const notification = {
		id: Date.now(),
		type,
		title,
		message,
		duration,
		glowColor: config.glowColor,
		textColor: config.textColor,
		icon: config.icon
	};

	notificationQueue.value.push(notification);
	processQueue();
};

// Watch for new notifications in queue
watch(
	() => notificationQueue.value.length,
	() => {
		processQueue();
	}
);

const setTextUIVisible = (v) => {
	showTextUI.value = v;
};

const scheduleTextUIHide = (duration = 500) => {
	if (hideTimer) clearTimeout(hideTimer);
	hideTimer = setTimeout(() => {
		setTextUIVisible(false);
		hideTimer = null;
	}, duration);
};

const handleSpeedometerHudUpdate = (data) => {
	try {
		const parsed = typeof data === 'string' ? JSON.parse(data) : data;
		currentSpeed.value = Math.round(parsed.speedInKm || 0);

		currentRpm.value = parsed.rpm; // Convert 0-1 to 0-8000
		currentFuel.value = Math.round(parsed.fuel ?? 100);
		seatbeltOn.value = parsed.seatbelt || false;
		engineOn.value = parsed.engine || false;
		doorsLocked.value = parsed.doorsLocked || false;
		lightsOn.value = parsed.lightsOn || false;
		hasErrors.value = parsed.hasErrors || false;
		brakeWorn.value = parsed.brakeWorn || false;
		espActive.value = parsed.espActive || false;
		espFlash.value = parsed.espFlash || false;
		absActive.value = parsed.absActive || false;
		absFlash.value = parsed.absFlash || false;

		// Gear mapping from server
		if (parsed.gear !== undefined) {
			currentGear.value = parsed.gear;
		}

		// Drift tracking
		const now = Date.now();
		const isDrifting = parsed.isDrifting || false;
		const lateralVelocity = parsed.lateralVelocity || 0;
		const driftFailure = parsed.driftFailure || false;
		const espIsActive = parsed.espActive || false; // Check if ESP is active from parsed data

		// Handle drift failure
		if (driftFailure && driftActive.value) {
			driftFailed.value = true;
			// Hide failed message after 2 seconds
			setTimeout(() => {
				driftFailed.value = false;
				driftActive.value = false;
				driftDistance.value = 0;
				driftMultiplier.value = 1;
				driftProgress.value = 0;
				lastMultiplier = 1;
				if (driftDecayInterval) {
					clearInterval(driftDecayInterval);
					driftDecayInterval = null;
				}
				if (driftTimeout) {
					clearTimeout(driftTimeout);
					driftTimeout = null;
				}
			}, 2000);
			return; // Don't process further drift logic
		}

		if (isDrifting && lateralVelocity > 4.5 && currentSpeed.value > 15 && !espIsActive) {
			// Active drifting
			if (!driftActive.value) {
				driftActive.value = true;
				driftDistance.value = 0;
				driftMultiplier.value = 1;
				driftProgress.value = 0;
				lastMultiplier = 1;
				maxMultiplier = 1;
				driftFailed.value = false;
			}

			// Calculate distance (approximate based on lateral velocity and time)
			const deltaTime = (now - lastDriftUpdate) / 1000; // seconds
			const distanceGain = lateralVelocity * deltaTime;
			driftDistance.value += distanceGain;

			// Calculate progress gain based on angle (lateral velocity)
			// Higher lateral velocity = steeper angle = faster progress gain
			const angleMultiplier = Math.max(1, Math.min(3, lateralVelocity / 6)); // 1x to 3x speed based on angle
			const progressGain = angleMultiplier * deltaTime * 15; // ~15% per second at 1x, ~45% at 3x

			driftProgress.value = Math.min(100, driftProgress.value + progressGain);

			// Check if we reached 100% to increase multiplier
			if (driftProgress.value >= 100 && driftMultiplier.value < 10) {
				driftMultiplier.value++;
				maxMultiplier = Math.max(maxMultiplier, driftMultiplier.value);
				driftProgress.value = 0; // Reset progress for next level
				// Trigger pulse animation
				multiplierPulse.value = true;
				setTimeout(() => {
					multiplierPulse.value = false;
				}, 300);
			}

			// Clear decay interval while actively drifting
			if (driftDecayInterval) {
				clearInterval(driftDecayInterval);
				driftDecayInterval = null;
			}

			// Reset timeout
			if (driftTimeout) clearTimeout(driftTimeout);
			driftTimeout = setTimeout(() => {
				// Determine decay speed based on drift activity
				const someDrift = lateralVelocity > 2 && currentSpeed.value > 10;
				const decayRate = someDrift ? 2 : 8; // Slower decay if some drift, faster if none

				// Start decay when not drifting
				driftDecayInterval = setInterval(() => {
					driftProgress.value -= decayRate;

					if (driftProgress.value <= 0) {
						driftProgress.value = 0;
						// Decrease multiplier
						if (driftMultiplier.value > 1) {
							driftMultiplier.value--;
							driftProgress.value = 100; // Reset to 100 for previous level
							// Trigger pulse animation
							multiplierPulse.value = true;
							setTimeout(() => {
								multiplierPulse.value = false;
							}, 300);
						} else {
							// Calculate reward before hiding
							const finalDistance = driftDistance.value;
							if (finalDistance >= 20) {
								// Minimum 20m for reward
								const reward = Math.round(finalDistance * maxMultiplier * 0.1);
								driftReward.value = reward;
								showReward.value = true;
								// Trigger server reward
								if (mp) {
									mp.trigger('drift:claimReward', reward);
								}
								// Hide reward after 3 seconds
								setTimeout(() => {
									showReward.value = false;
								}, 3000);
							}
							// Hide when multiplier reaches 0
							setTimeout(() => {
								driftActive.value = false;
								driftDistance.value = 0;
								driftMultiplier.value = 1;
								lastMultiplier = 1;
								maxMultiplier = 1;
							}, 500);
							if (driftDecayInterval) {
								clearInterval(driftDecayInterval);
								driftDecayInterval = null;
							}
						}
					}
				}, 100);
			}, 1000); // Start decay after 1 second of no drifting
		} else if (driftActive.value && !driftFailed.value) {
			// No drift detected - faster decay
			if (!driftDecayInterval && !driftTimeout) {
				driftTimeout = setTimeout(() => {
					driftDecayInterval = setInterval(() => {
						driftProgress.value -= 8; // Fast decay

						if (driftProgress.value <= 0) {
							driftProgress.value = 0;
							if (driftMultiplier.value > 1) {
								driftMultiplier.value--;
								driftProgress.value = 100;
								multiplierPulse.value = true;
								setTimeout(() => {
									multiplierPulse.value = false;
								}, 300);
							} else {
								// Calculate reward before hiding
								const finalDistance = driftDistance.value;
								if (finalDistance >= 20) {
									// Minimum 20m for reward
									const reward = Math.round(finalDistance * maxMultiplier * 0.1);
									driftReward.value = reward;
									showReward.value = true;
									// Trigger server reward
									if (mp) {
										mp.trigger('drift:claimReward', reward);
									}
									// Hide reward after 3 seconds
									setTimeout(() => {
										showReward.value = false;
									}, 3000);
								}
								// Hide when multiplier reaches 0
								setTimeout(() => {
									driftActive.value = false;
									driftDistance.value = 0;
									driftMultiplier.value = 1;
									lastMultiplier = 1;
									maxMultiplier = 1;
								}, 500);
								if (driftDecayInterval) {
									clearInterval(driftDecayInterval);
									driftDecayInterval = null;
								}
							}
						}
					}, 100);
				}, 500); // Faster timeout when no drift
			}
		}

		lastDriftUpdate = now;

		if (!speedoVisible.value) {
			speedoVisible.value = true;
		}
	} catch (e) {
		console.error('Speedometer data parse error:', e);
	}
};

const handleSpeedometerOff = () => {
	speedoVisible.value = false;
};

const handleTextUIShow = (...args) => {
	// Handle case where arguments might be a single object or JSON string
	// args[0] = key/json, args[1] = value, args[2] = title, etc.
	let parsedData = {
		key: args[0],
		value: args[1],
		title: args[2],
		duration: args[3],
		extraActions: args[4] || []
	};

	if (args.length === 1 && typeof args[0] === 'string') {
		try {
			parsedData = JSON.parse(args[0]);
		} catch (e) {
			// Not JSON, treat as single key string or do nothing
			// If it's just a key string, defaults will handle the rest
		}
	} else if (args.length === 1 && typeof args[0] === 'object') {
		parsedData = args[0];
	}

	// Validate and set defaults
	const finalKey = parsedData.key && typeof parsedData.key === 'string' ? parsedData.key : 'E';
	const finalValue = parsedData.value && typeof parsedData.value === 'string' ? parsedData.value : 'Interact';
	const finalTitle = parsedData.title && typeof parsedData.title === 'string' ? parsedData.title : 'Actiune';
	const finalDuration = parsedData.duration && typeof parsedData.duration === 'number' ? parsedData.duration : 500;
	const finalExtraActions = Array.isArray(parsedData.extraActions) ? parsedData.extraActions : [];

	// Avoid flickering: if content is same and UI is visible, just extend timer
	if (showTextUI.value && tasta.value === finalKey && text.value === finalValue) {
		scheduleTextUIHide(finalDuration);
		return;
	}

	// Set reactive values
	tasta.value = finalKey;
	text.value = finalValue;
	titlu.value = finalTitle;
	actions.value = [
		{ key: finalKey, label: finalValue },
		...finalExtraActions
			.filter((action) => action && typeof action === 'object' && action.key && action.label)
			.map((action) => ({
				key: action.key,
				label: action.label
			}))
	];

	setTextUIVisible(true);
	scheduleTextUIHide(finalDuration);
};

// MP Events for Speedometer
if (mp) {
	mp.events.add('speedometer', handleSpeedometerHudUpdate);

	// fuel:hudUpdate removed — speedometer event already updates currentFuel every frame

	mp.events.add('speedometerOff', handleSpeedometerOff);
	mp.events.add('textui:show', handleTextUIShow);

	// HUD Update Event
}

// Progress Bar Function
function startProgress(data) {
	// Clear any existing interval
	if (progressInterval) {
		clearInterval(progressInterval);
		progressInterval = null;
	}

	// Extract data
	const { title, duration, canCancel } = typeof data === 'string' ? JSON.parse(data) : data;

	// Reset progress
	currentProgress.value = 0;
	progressBarTitle.value = title || 'Loading...';
	progressBarCanCancel.value = canCancel !== false;
	progressBarVisible.value = true;

	// Calculate steps (progress goes to 100%)
	const steps = 100;
	const intervalTime = duration / steps;

	let currentStep = 0;

	progressInterval = setInterval(() => {
		currentStep++;
		currentProgress.value = currentStep;

		if (currentStep >= 100) {
			clearInterval(progressInterval);
			progressInterval = null;

			// Hide after a brief delay to show completion
			setTimeout(() => {
				progressBarVisible.value = false;
				// Notify client that progress completed
				if (mp) {
					mp.trigger('progressbar:completed');
				}
			}, 500);
		}
	}, intervalTime);
}

// Function to cancel progress
function cancelProgress() {
	if (progressInterval) {
		clearInterval(progressInterval);
		progressInterval = null;
	}
	progressBarVisible.value = false;
	currentProgress.value = 0;

	// Notify client that progress was cancelled
	if (mp) {
		mp.trigger('progressbar:cancelled');
	}
}

// Handle NPC button clicks
function handleNpcButtonClick(buttonId) {
	if (mp) {
		mp.trigger('talktonpc:buttonClick', npcId.value, buttonId);
	}
	talkToNpcVisible.value = false;
}

// Handle ESC key to close NPC dialog or cancel progress
function handleKeyDown(event) {
	if (event.key === 'Escape') {
		if (showCrosshairMenu.value) {
			closeCrosshairMenu();
			return;
		}

		// Cancel progress bar if active and cancellable
		if (progressBarVisible.value && progressBarCanCancel.value) {
			cancelProgress();
			return;
		}

		// Close NPC dialog
		if (talkToNpcVisible.value) {
			if (mp) {
				mp.trigger('talktonpc:close');
			}
			talkToNpcVisible.value = false;
		}
	}
}
const handleNotificationsShow = (data) => {
	try {
		const parsed = typeof data === 'string' ? JSON.parse(data) : data;

		showNotification(parsed.type, parsed.title, parsed.message, parsed.duration);
	} catch (e) {
		console.error(e);
	}
};

const handleProgressbarStart = (data) => {
	startProgress(data);
};

const handleProgressbarStop = () => {
	cancelProgress();
};

mp.events.add('Notifications:Show', handleNotificationsShow);

// Progress Bar Events
mp.events.add('progressbar:start', handleProgressbarStart);
mp.events.add('progressbar:stop', handleProgressbarStop);
// Register ESC key listener
onMounted(() => {
	window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
	clearTimeout(statusCycleTimeout);
	if (clockInterval) clearInterval(clockInterval);
	if (seatbeltFadeInterval) clearInterval(seatbeltFadeInterval);

	seatbeltAudio.pause();
	seatbeltAudio.currentTime = 0;
	seatbeltAudioBuckle.pause();
	seatbeltAudioBuckle.currentTime = 0;

	document.removeEventListener('keydown', handlePublishAdEscapeKeydown);
	window.removeEventListener('keydown', handleKeyDown);
	mp.events.remove('Hud:UpdateKeybinds', handleHudUpdateKeybinds);
	mp.events.remove('Hud:AddCNNAd', handleHudAddCNNAd);
	mp.events.remove('hud:updateVoiceRange', handleHudVoiceRange);
	mp.events.remove('Hud:OpenPublishAdMenu', handleOpenPublishAdMenu);
	mp.events.remove('Hud:ClosePublishAdMenu', handleClosePublishAdMenu);
	mp.events.remove('Hud:Update', handleHudUpdate);
	mp.events.remove('Hud:MarkerDistance', handleHudMarkerDistance);
	mp.events.remove('Hud:ToggleMoney', handleHudToggleMoney);
	mp.events.remove('Hud:WeaponUpdate', handleWeaponUpdate);
	mp.events.remove('Hud:CompassUpdate', handleCompassUpdate);
	mp.events.remove('Hud:OpenCrosshairMenu', openCrosshairMenu);
	mp.events.remove('client:vehicle:speedometer:hide', handleHide);
	mp.events.remove('client:vehicle:speedometer', handleSpeedometerEvent);
	mp.events.remove('client:vehicle:speedometer:update', handleSpeedometerUpdateEvent);
	mp.events.remove('speedometer', handleSpeedometerHudUpdate);
	mp.events.remove('speedometerOff', handleSpeedometerOff);
	mp.events.remove('textui:show', handleTextUIShow);
	mp.events.remove('Notifications:Show', handleNotificationsShow);
	mp.events.remove('progressbar:start', handleProgressbarStart);
	mp.events.remove('progressbar:stop', handleProgressbarStop);
	mp.events.remove('seatbelt:updatestatus', handleSeatbeltUpdate);
	mp.events.remove('seatbelt:buckle', handleSeatbeltBuckle);
});

// Expose function to window for testing
if (typeof window !== 'undefined') {
	window.startProgress = startProgress;
	window.cancelProgress = cancelProgress;
}
</script>

<style scoped>
.notification-fade-enter-active,
.notification-fade-leave-active {
	transition: opacity 0.3s ease;
}

.bg-radial-gradient {
	background: radial-gradient(circle, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 70%);
}

.notification-fade-enter-from,
.notification-fade-leave-to {
	opacity: 0;
}

.compass-fade-mask {
	-webkit-mask-image: linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%);
	mask-image: linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%);
}

svg path {
	will-change: stroke-dashoffset;
}

/* TextUI Animations */
@keyframes circle-swap-outer {

	0%,
	100% {
		border-color: rgba(255, 35, 81, 0.8);
	}

	50% {
		border-color: rgba(255, 255, 255, 0.9);
	}
}

@keyframes circle-swap-inner {

	0%,
	100% {
		border-color: rgba(255, 255, 255, 0.4);
	}

	50% {
		border-color: rgba(255, 35, 81, 0.9);
	}
}

@keyframes glow-pulse {

	0%,
	100% {
		opacity: 0.8;
		transform: scale(1);
	}

	50% {
		opacity: 1;
		transform: scale(1.1);
	}
}

@keyframes text-pop {

	0%,
	100% {
		transform: scale(1);
		text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
	}

	50% {
		transform: scale(1.15);
		text-shadow:
			0 0 20px rgba(255, 255, 255, 0.9),
			0 0 30px rgba(255, 35, 81, 0.6);
	}
}

@keyframes fade-in-up {
	0% {
		opacity: 0;
		transform: translateY(10px);
	}

	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

.animate-circle-swap-outer {
	animation: circle-swap-outer 2s ease-in-out infinite;
}

.animate-circle-swap-inner {
	animation: circle-swap-inner 2s ease-in-out infinite;
}

.animate-glow-pulse {
	animation: glow-pulse 2s ease-in-out infinite;
}

.animate-text-pop {
	animation: text-pop 2s ease-in-out infinite;
}

.animate-fade-in-up {
	animation: fade-in-up 0.5s ease-out;
}

/* Fade Icon Transition */
.fade-icon-enter-active,
.fade-icon-leave-active {
	transition: opacity 0.4s ease;
}

.fade-icon-enter-from,
.fade-icon-leave-to {
	opacity: 0;
}

/* Progress Bar Animations */
.progress-bar-fade-enter-active {
	animation: progress-bar-enter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.progress-bar-fade-leave-active {
	animation: progress-bar-leave 0.3s ease-in;
}

@keyframes progress-bar-enter {
	0% {
		opacity: 0;
		transform: translateX(-50%) translateY(20px) scale(0.95);
	}

	100% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}
}

@keyframes progress-bar-leave {
	0% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}

	100% {
		opacity: 0;
		transform: translateX(-50%) translateY(20px) scale(0.95);
	}
}

@keyframes slide-in-left {
	0% {
		opacity: 0;
		transform: translateX(-30px) skewY(-3deg) skewX(-3deg);
	}

	100% {
		opacity: 1;
		transform: translateX(0) skewY(-3deg) skewX(-3deg);
	}
}

.animate-slide-in-left {
	animation: slide-in-left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.animation-delay-100 {
	animation-delay: 100ms;
}

/* Talk to NPC button pop */
.talknpc-card {
	filter: drop-shadow(0 10px 25px rgba(255, 35, 82, 0.25)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.45));
	transform: scale(1.12);
	transition:
		transform 0.25s ease,
		filter 0.25s ease,
		saturation 0.25s ease;
}

.talknpc-card:hover {
	transform: scale(1.18) translateY(-4px);
	filter: drop-shadow(0 14px 30px rgba(255, 35, 82, 0.35)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55));
}

.talknpc-glow {
	position: absolute;
	inset: -12px;
	background:
		radial-gradient(circle at 30% 30%, rgba(255, 35, 82, 0.25), transparent 55%),
		radial-gradient(circle at 70% 70%, rgba(255, 255, 255, 0.12), transparent 60%);
	filter: blur(14px);
	opacity: 0.85;
	z-index: 0;
	pointer-events: none;
}

/* TextUI Fade Animation */
.textui-fade-enter-active {
	animation: textui-enter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.textui-fade-leave-active {
	animation: textui-leave 0.25s ease-in forwards;
}

/* Marker Distance Fade Animation */
.marker-fade-enter-active,
.marker-fade-leave-active {
	transition: all 0.3s ease;
}

.marker-fade-enter-from,
.marker-fade-leave-to {
	opacity: 0;
	transform: translateY(-10px);
}

.animate-fade-in {
	animation: fade-in-up 0.3s ease-out;
}

/* Drift Counter Fade Animation */
.drift-fade-enter-active {
	animation: drift-enter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.drift-fade-leave-active {
	animation: drift-leave 0.3s ease-in;
}

@keyframes drift-enter {
	0% {
		opacity: 0;
		transform: translateX(-50%) translateY(-20px) scale(0.8);
	}

	100% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}
}

@keyframes drift-leave {
	0% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}

	100% {
		opacity: 0;
		transform: translateX(-50%) translateY(-20px) scale(0.8);
	}
}

@keyframes textui-enter {
	0% {
		opacity: 0;
		transform: translateX(-50%) translateY(15px) scale(0.9);
	}

	100% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}
}

@keyframes textui-leave {
	0% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}

	100% {
		opacity: 0;
		transform: translateX(-50%) translateY(15px) scale(0.9);
	}
}

@keyframes textui-leave {
	0% {
		opacity: 1;
		transform: translateX(-50%) translateY(0) scale(1);
	}

	100% {
		opacity: 0;
		transform: translateX(-50%) translateY(15px) scale(0.9);
	}
}

/* CNN Ad Animations */
.cnn-ad-enter-active {
	animation: cnn-ad-enter 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.cnn-ad-leave-active {
	animation: cnn-ad-leave 0.6s cubic-bezier(0.6, -0.28, 0.735, 0.045);
}

@keyframes cnn-ad-enter {
	0% {
		opacity: 0;
		transform: translateX(100%) rotateY(90deg) scale(0.5);
		filter: blur(20px) brightness(2);
	}

	50% {
		transform: translateX(5%) rotateY(5deg) scale(1.05);
		filter: blur(5px) brightness(1.3);
	}

	100% {
		opacity: 1;
		transform: translateX(0) rotateY(0deg) scale(1);
		filter: blur(0) brightness(1);
	}
}

@keyframes cnn-ad-leave {
	0% {
		opacity: 1;
		transform: translateX(0) rotateY(0deg) scale(1);
		filter: blur(0) brightness(1);
	}

	30% {
		transform: translateX(5%) scale(0.95);
		filter: blur(2px);
	}

	100% {
		opacity: 0;
		transform: translateX(120%) rotateY(90deg) scale(0.3);
		filter: blur(15px) brightness(0.5);
	}
}

/* Shimmer effect for progress bar */
@keyframes shimmer {
	0% {
		transform: translateX(-100%);
	}

	100% {
		transform: translateX(100%);
	}
}

.animate-shimmer {
	animation: shimmer 2s infinite;
}

/* Dropdown Fade Animation */
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
	transition: all 0.2s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
	opacity: 0;
	transform: translateY(-10px);
}

/* Ad Menu Fade Animation */
.ad-menu-fade-enter-active {
	animation: ad-menu-enter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.ad-menu-fade-leave-active {
	animation: ad-menu-leave 0.3s ease-in;
}

@keyframes ad-menu-enter {
	0% {
		opacity: 0;
		transform: translate(-50%, -50%) scale(0.8);
	}

	100% {
		opacity: 1;
		transform: translate(-50%, -50%) scale(1);
	}
}

@keyframes ad-menu-leave {
	0% {
		opacity: 1;
		transform: translate(-50%, -50%) scale(1);
	}

	100% {
		opacity: 0;
		transform: translate(-50%, -50%) scale(0.8);
	}
}
</style>