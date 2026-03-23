<template>
	<Transition enter-active-class="transition-opacity duration-150 ease-out" enter-from-class="opacity-0"
		enter-to-class="opacity-100" leave-active-class="transition-opacity duration-100 ease-in"
		leave-from-class="opacity-100" leave-to-class="opacity-0">
		<div v-if="visible"
			class="fixed inset-0 w-full h-full pl-10 z-[99999] bg-gray-800/0 bg-opacity-75 flex items-center justify-center select-none"
			:class="{ 'cursor-grabbing': isDragging, 'cursor-default': !isDragging }" @mouseup="onGlobalMouseUp"
			@mousemove="onGlobalMouseMove">
			<img class="w-screen fixed top-0 left-0 h-screen opacity-[0.3]" :src="'/assets/topografic.avif'" />

			<div class="absolute top-0 left-0 w-full h-full z-[1] bg-zinc-950/90  transition-opacity duration-100">
				<div class="absolute inset-0 flex items-center justify-center w-full h-full pointer-events-none">
					<svg class="opacity-10 w-screen h-screen transition-opacity duration-100" width="1920" height="1080"
						viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
						<circle cx="959.672" cy="540" r="953" stroke="white" stroke-opacity="0.05" stroke-width="14" />
					</svg>
				</div>
			</div>

			<Transition enter-active-class=" duration-75 ease-out" enter-from-class="opacity-0 scale-95"
				enter-to-class="opacity-100 scale-100" leave-active-class=" duration-50 ease-in"
				leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">

				<div v-if="visible" class="fixed inset-0 z-[100000] flex items-center justify-center pointer-events-none">
					<div class="w-[1920px] h-[1080px] shrink-0 relative flex items-center justify-center origin-center pointer-events-auto"
						:style="{ transform: `scale(${inventoryScale})` }">
						<div ref="mainContainer" class="relative gap-[48px] duration-300"
							:class="[containerClasses, { 'px-[96px]': closetVisible }]">
					<div
						class="flex flex-col justify-start w-[378px] h-full gap-[32px] font-montserrat leading-[1] duration-75">
						<div class="flex items-center gap-[8px] duration-75">
							<i
								class="fas fa-user flex w-[49px] h-[49px] text-[#171717] items-center justify-center rounded-[8px] bg-[#fe3c5f] text-[22px]"></i>
							<div>
								<h2 class="text-white/60 text-[14px] font-light uppercase">CARACTER</h2>
								<p class="text-white text-[16px] uppercase font-semibold">PERSONALIZARE</p>
							</div>
						</div>
						<div class="flex flex-col justify-between w-full h-full">
							<div class="flex w-full items-start justify-between">
								<div class="flex flex-col gap-[8px]">
									<div v-for="(slotData, idx) in leftIcons" :key="`l-${idx}`"
										class="relative group flex items-center justify-center w-[86px] h-[86px] rounded-[10px] bg-radient-circle-c from-zinc-950/30 to-zinc-400/5 border-[2px] border-white/5 duration-75 hover:opacity-100 cursor-pointer slot-interactive"
										:class="isSlotUndressed(slotData) ? 'opacity-30' : 'opacity-100'"
										:data-clothing-left="idx"
										@mousedown="onSlotMouseDown($event, 'clothingLeft', idx, clothingLeftItems[idx])"
										@click="toggleClothingSlot(slotData)"
										@contextmenu.prevent="openMenu($event, 'clothingLeft', idx)">

										<div
											class="pointer-events-none absolute -top-[35px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-[100] whitespace-nowrap scale-90 group-hover:scale-100">
											<div
												class="bg-zinc-950/95 border border-white/10 px-[12px] py-[6px] rounded-[6px] text-white text-[13px] font-montserrat font-semibold shadow-2xl">
												{{ clothingLeftItems[idx]?.label || slotData.label }}
											</div>
										</div>

										<div v-if="isDragging && draggedItemData?.type === 'clothingLeft' && draggedItemData?.index === idx"
											class="absolute inset-0 bg-black/50 z-10"></div>

										<template v-if="clothingLeftItems[idx]">
											<img :src="clothingLeftItems[idx].image" alt=""
												@error="(e) => e.target.style.opacity = '0'"
												class="z-[4] relative flex w-[54px] h-auto object-contain max-h-[54px] pointer-events-none"
												draggable="false">
											<div
												class="absolute right-[4px] bottom-[4px] text-[11px] text-white/50 font-montserrat z-[3]">
												<i :class="`fas ${slotData.icon}`"></i>
											</div>
										</template>
										<template v-else>
											<i
												:class="`fas ${slotData.icon} text-white/30 group-hover:text-[#fe3c5f]/70 text-[25px] transition-colors duration-200`"></i>
										</template>
									</div>
								</div>
								<div class="w-full h-[467px] relative flex items-center justify-center">
									<img src="/assets/caracter.webp" alt="Character"
										class="w-auto h-full scale-[0.8] -z-[10] opacity-80 object-contain pointer-events-none select-none" />
								</div>
								<div class="flex flex-col gap-[8px]">
									<div v-for="(slotData, idx) in rightIcons" :key="`r-${idx}`"
										class="relative group flex items-center justify-center w-[86px] h-[86px] rounded-[10px] bg-radient-circle-c from-zinc-950/30 to-zinc-400/5 border-[2px] border-white/5 duration-75 hover:opacity-100 cursor-pointer slot-interactive"
										:class="isSlotUndressed(slotData) ? 'opacity-30' : 'opacity-100'"
										:data-clothing-right="idx"
										@mousedown="onSlotMouseDown($event, 'clothingRight', idx, clothingRightItems[idx])"
										@click="toggleClothingSlot(slotData)"
										@contextmenu.prevent="openMenu($event, 'clothingRight', idx)">

										<div
											class="pointer-events-none absolute -top-[35px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-[100] whitespace-nowrap scale-90 group-hover:scale-100">
											<div
												class="bg-zinc-950/95 border border-white/10 px-[12px] py-[6px] rounded-[6px] text-white text-[13px] font-montserrat font-semibold shadow-2xl">
												{{ clothingRightItems[idx]?.label || slotData.label }}
											</div>
										</div>

										<div v-if="isDragging && draggedItemData?.type === 'clothingRight' && draggedItemData?.index === idx"
											class="absolute inset-0 bg-black/50 z-10"></div>

										<template v-if="clothingRightItems[idx]">
											<img :src="clothingRightItems[idx].image" alt=""
												@error="(e) => e.target.style.opacity = '0'"
												class="z-[4] relative flex w-[54px] h-auto object-contain max-h-[54px] pointer-events-none"
												draggable="false">
											<div
												class="absolute right-[4px] bottom-[4px] text-[11px] text-white/50 font-montserrat z-[3]">
												<i :class="`fas ${slotData.icon}`"></i>
											</div>
										</template>
										<template v-else>
											<i
												:class="`fas ${slotData.icon} text-white/30 group-hover:text-[#fe3c5f]/70 text-[25px] transition-colors duration-200`"></i>
										</template>
									</div>
								</div>
							</div>

							<div class="flex flex-col items-center justify-center gap-[12px]">
								<div class="w-full flex justify-between gap-[16px] items-center">
									<div class="flex w-1/2 h-[3px] rounded-full bg-white/5"></div>
									<p class="text-white/60 text-[14px] uppercase font-semibold whitespace-nowrap">
										SLOTURI</p>
									<div class="flex w-1/2 h-[3px] rounded-full bg-white/5"></div>
								</div>
								<div class="flex flex-row justify-between gap-[8px] items-center w-full">
									<div v-for="n in 4"
										:key="`fast-${n}-${leftSideItems[n] ? leftSideItems[n].id : 'empty'}`"
										class="relative group flex w-[86px] h-[86px] slot-interactive" :data-left-slot="n"
										@mousedown="onSlotMouseDown($event, 'leftSideItems', n, leftSideItems[n])"
										@contextmenu.prevent="openMenu($event, 'leftSideItems', n)">

										<div class="relative flex w-full h-full rounded-[10px] bg-radient-circle-c from-zinc-950/30 to-zinc-400/5 border-[2px] border-white/5 items-center justify-center duration-75 hover:border-[#fe3c5f]/50"
											:class="{ 'opacity-50': isDragging && draggedItemData?.type === 'leftSideItems' && draggedItemData?.index === n }">

											<div
												class="pointer-events-none absolute -top-[35px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-[100] whitespace-nowrap scale-90 group-hover:scale-100">
												<div
													class="bg-zinc-950/95 border border-white/10 px-[12px] py-[6px] rounded-[6px] text-white text-[13px] font-montserrat font-semibold shadow-2xl">
													{{ leftSideItems[n]?.label || ('Slot Rapid ' + n) }}
												</div>
											</div>

											<template v-if="leftSideItems[n]?.image">
												<div
													class="absolute right-[4px] top-[4px] text-[11px] text-white/60 font-montserrat z-[3]">
													x{{ leftSideItems[n].quantity }}</div>
												<img :src="leftSideItems[n].image" alt=""
													@error="(e) => e.target.style.opacity = '0'"
													class="z-[4] relative flex w-[54px] h-auto object-contain max-h-[54px] pointer-events-none"
													draggable="false">

												<!-- <div v-if="typeof leftSideItems[n].metadata?.durability === 'number'"
													class="absolute bottom-0 left-0 w-full h-[2px] z-[5]">
													<div class="h-full duration-300" :style="{
														width: Math.max(0, Math.min(100, leftSideItems[n].metadata.durability)) + '%',
														backgroundColor: getDurabilityColor(leftSideItems[n].metadata.durability)
													}">
													</div>
												</div> -->
											</template>
											<template v-else>
												<div
													class="flex flex-row items-center justify-center gap-[4px] opacity-30">
													<div v-for="i in 3" :key="i"
														class="flex w-[6px] h-[6px] bg-white/30 rounded-full">
													</div>
												</div>
											</template>

											<div
												class="absolute bottom-[-1.5vh] left-1/2 -translate-x-1/2 w-[32px] h-[32px] flex text-[16px] font-montserrat font-bold bg-[#fe3c5f] items-center justify-center text-[#1a1a1a] rounded-[6px] duration-75 group-hover:scale-110 pointer-events-none">
												{{ n }}
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div
						class="flex flex-col justify-between min-w-[591px] max-w-[591px] h-full gap-[32px] -mr-[32px] duration-75">
						<div class="flex flex-row w-full justify-between items-center gap-[16px] duration-75">
							<div class="flex flex-row justify-between items-center w-2/3">
								<div class="flex flex-row justify-start items-center gap-[8px]">
									<i
										class="fas fa-backpack flex w-[49px] h-[49px] text-[#171717] items-center justify-center leading-[1] rounded-[8px] bg-[#fe3c5f] text-[22px]"></i>
									<div class="flex flex-col leading-[1] w-max">
										<h2 class="text-white/60 text-[14px] font-light font-montserrat uppercase">
											Principal</h2>
										<p class="text-white text-[16px] uppercase font-montserrat font-semibold">
											Inventar</p>
									</div>
								</div>
								<div class="flex flex-row gap-[4px] items-center">
									<div v-if="selectedItemsCount > 0"
										class="flex items-center gap-[4px] mr-[8px] px-[8px] py-[4px] bg-[#fe3c5f]/20 border border-[#fe3c5f]/40 rounded-[6px]">
										<i class="fas fa-check-double text-[#fe3c5f] text-[14px]"></i>
										<span class="text-[#fe3c5f] text-[14px] font-montserrat">{{
											selectedItemsCount }}</span>
									</div>
									<i class="fas fa-weight-hanging text-white/60 text-[14px] mt-[2px]"></i>
									<span class="text-white/60 text-[14px] font-light font-montserrat uppercase">
										<span class="text-white/100 text-[19px] mr-[2px]">{{ inventoryTotalWeight
										}}</span>
										<span class="mr-[2px]">/</span>{{ playerWeight }} KG
									</span>
								</div>
							</div>
							<div
								class="flex flex-row w-1/3 mr-[32px] h-[32px] items-center justify-end gap-[8px]">
								<div class="relative">
									<div class="cursor-pointer duration-75 hover:scale-110 active:scale-95 text-[15px] text-white/40 hover:text-[#fe3c5f]"
										@click="showSortDropdown = !showSortDropdown">
										<i class="fa-solid fa-sort"></i>
									</div>
									<div v-if="showSortDropdown"
										class="absolute top-full right-0 mt-2 w-[162px] bg-zinc-950/95 border border-white/10 rounded-[6px] shadow-2xl z-[200] overflow-hidden">
										<div
											class="px-3 py-2 text-[12px] text-white/40 uppercase font-bold border-b border-white/5">
											Sortează</div>
										<div class="px-3 py-2 text-[13px] text-white hover:bg-[#fe3c5f]/20 cursor-pointer duration-75 font-montserrat"
											@click="sortInventory('compact')">
											<i class="fa-solid fa-compress mr-2"></i> Compactare
										</div>
										<div class="px-3 py-2 text-[13px] text-white hover:bg-[#fe3c5f]/20 cursor-pointer duration-75 font-montserrat"
											@click="sortInventory('quantity')">
											<i class="fa-solid fa-arrow-down-9-1 mr-2"></i> Cantitate
										</div>
									</div>
								</div>

								<button @click="showOnlyKeys = !showOnlyKeys"
									class="h-full px-[8px] rounded-[4px] border-[2px] transition-all flex items-center justify-center gap-[5px]"
									:class="showOnlyKeys ? 'bg-[#fe3c5f] border-[#fe3c5f] text-white' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10 hover:text-white/80'">
									<i class="fas fa-key text-[14px]"></i>
									<span class="text-[11px] font-montserrat font-bold uppercase"
										v-if="showOnlyKeys">Chei</span>
								</button>
								<div class="flex flex-row gap-[8px] items-center justify-start px-[8px] flex-1 h-full bg-white/5 border-[2px] border-white/10 rounded-[4px] transition-opacity hover:bg-white/10"
									:class="searchQuery ? 'opacity-100' : 'opacity-50'">
									<i class="fas fa-search text-[14px]"
										:class="searchQuery ? 'text-[#fe3c5f]' : 'text-white/30'"></i>
									<input type="text" v-model="searchQuery"
										class="flex w-full h-full bg-transparent outline-none font-montserrat text-white placeholder:text-white/30 text-[11px]"
										placeholder="CAUTĂ...">
								</div>
							</div>
						</div>

						<div class="flex flex-col gap-[8px] w-full h-full">
							<div
								class="flex flex-row flex-wrap w-full flex-1 gap-[8px] overflow-y-auto items-start justify-start content-start pr-[8px]">
								<template v-if="isLoading">
									<div class="absolute inset-0 flex items-center justify-center z-20">
										<span class="text-white text-[22px] font-bold animate-pulse">SE ÎNCARCĂ...</span>
									</div>
								</template>
								<template v-else>
									<template v-for="(item, index) in filteredInventory"
										:key="`inv-${index}-${item ? item.id : 'empty'}`">
										<div v-if="index < 42"
											class="relative overflow-hidden group flex w-[86px] bg-black/20 h-[86px] slot-interactive"
											:data-inventory-slot="index" :class="{
												'opacity-20': searchQuery && !item,
												'ring-[2px] rounded-[12px] scale-[0.95] ring-[#fe3c5f] ring-offset-[2px] ring-offset-zinc-950': isSlotSelected('inventory', index)
											}" @mousedown="onSlotMouseDown($event, 'inventory', index, item)"
											@contextmenu.prevent="openMenu($event, 'inventory', index)">

											<div
												class="pointer-events-none absolute -top-[35px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-[100] whitespace-nowrap scale-90 group-hover:scale-100">
												<div
													class="bg-zinc-950/95 border border-white/10 px-[12px] py-[6px] rounded-[6px] text-white text-[13px] font-montserrat font-semibold shadow-2xl">
													{{ item?.label || 'Slot gol' }}
												</div>
											</div>

											<div v-if="item"
												class="hidden group-hover:block absolute rounded-b-[12px] blur-[20px] w-[22px] h-[97px] z-[1] top-[-5.5vh] left-1/2 -translate-x-1/2 bg-[#fe3c5f]/40 duration-100 pointer-events-none">
											</div>

											<div v-if="isSlotSelected('inventory', index)"
												class="absolute top-[4px] left-[4px] w-[12px] h-[12px] bg-[#fe3c5f] rounded-full z-[5] flex items-center justify-center pointer-events-none">
												<i class="fas fa-check text-white text-[9px]"></i>
											</div>

											<div class="relative flex w-full h-full rounded-[10px] bg-radient-circle-c from-zinc-950/30 to-zinc-400/5 border-[2px] border-white/5 items-center justify-center overflow-hidden duration-75 hover:border-white/20"
												:class="{ 'opacity-50': isDragging && draggedItemData?.type === 'inventory' && draggedItemData?.index === index }">

												<template v-if="item">
													<div
														class="absolute right-[4px] top-[4px] text-[11px] text-white/60 font-montserrat z-[3]">
														x{{ item.quantity }}</div>
													<img :src="item.image" alt=""
														@error="(e) => e.target.style.opacity = '0'"
														class="z-[4] relative flex w-[54px] h-auto object-contain max-h-[54px] pointer-events-none select-none"
														draggable="false">
												</template>
											</div>
										</div>
									</template>
								</template>
							</div>
						</div>
					</div>



					<div class="flex flex-col justify-between h-full gap-[32px] duration-100"
						:class="{ 'opacity-0 pointer-events-none': !closetVisible && !craftingMode, 'opacity-100 min-w-[548px]': closetVisible || craftingMode }">

						<template v-if="closetVisible && !craftingMode">
							<div class="flex flex-row w-full justify-between items-center gap-[16px]">
								<div class="flex flex-row justify-between items-center w-full">
									<div class="flex flex-row justify-start items-center gap-[8px]">
										<i
											:class="`fas ${secondaryIcon} flex w-[49px] h-[49px] text-[#171717] items-center justify-center leading-[1] rounded-[8px] bg-[#fe3c5f] text-[22px]`"></i>
										<div class="flex flex-col leading-[1] w-max">
											<h2
												class="text-white/60 text-[14px] font-light font-montserrat uppercase">
												SECUNDAR</h2>
											<p class="text-white text-[16px] uppercase font-montserrat font-semibold">
												{{ isArmory ? 'Armurărie' : (currentSecondaryType === 'Trunk' ?
													'Portbagaj' : (currentSecondaryType === 'GloveBox' ? 'Torpedou' :
														(currentSecondaryType === 'Chest' ? 'Cufăr' : currentSecondaryType)))
												}}<span v-if="currentSecondaryType === 'Trunk'"
													class="text-white/60 text-[11px]">(VEHICUL)</span>
											</p>
										</div>
									</div>
									<div class="flex flex-row gap-[4px] items-center mr-[20px]">
										<i class="fas fa-weight-hanging text-white/60 text-[14px] mt-[2px]"></i>
										<span class="text-white/60 text-[14px] font-light font-montserrat uppercase">
											<span class="text-white/100 text-[19px] mr-[2px]">{{ closetTotalWeight
											}}</span>
											<span class="mr-[2px]">/</span>{{ closetMaxWeight === Infinity ? '∞' :
												closetMaxWeight }} KG
										</span>
									</div>
								</div>
							</div>

							<div
								class="flex flex-row flex-wrap w-full h-full gap-[8px] overflow-y-auto items-start justify-start content-start pr-[8px]">
								<template v-if="isClosetLoading">
									<div class="absolute inset-0 flex items-center justify-center z-20">
										<span class="text-white text-[22px] font-bold animate-pulse">SE ÎNCARCĂ...</span>
									</div>
								</template>
								<template v-else>
									<div v-for="(item, index) in closet"
										:key="`closet-${index}-${item ? item.id : 'empty'}`"
										class="relative group overflow-hidden flex w-[86px] h-[86px] slot-interactive"
										:data-closet-slot="index"
										@mousedown="onSlotMouseDown($event, 'closet', index, item)"
										@contextmenu.prevent="openMenu($event, 'closet', index)">

										<div
											class="pointer-events-none absolute -top-[35px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-[100] whitespace-nowrap scale-90 group-hover:scale-100">
											<div
												class="bg-zinc-950/95 border border-white/10 px-[12px] py-[6px] rounded-[6px] text-white text-[13px] font-montserrat font-semibold shadow-2xl">
												{{ item?.label || 'Slot gol' }}
											</div>
										</div>
										<div v-if="item"
											class="hidden group-hover:block absolute rounded-b-[12px] blur-[20px] w-[54px] h-[97px] z-[1] top-[-5.5vh] left-1/2 -translate-x-1/2 bg-[#fe3c5f]/40 duration-100 pointer-events-none">
										</div>

										<div class="relative flex w-full h-full rounded-[10px] bg-radient-circle-c from-zinc-950/30 to-zinc-400/5 border-[2px] border-white/5 items-center justify-center duration-75 hover:border-white/30"
											:class="{ 'opacity-50': isDragging && draggedItemData?.type === 'closet' && draggedItemData?.index === index }">

											<template v-if="item">
												<div
													class="absolute right-[4px] top-[4px] text-[11px] text-white/60 font-montserrat z-[3]">
													x{{ item.quantity }}</div>
												<img :src="item.image" alt=""
													class="z-[4] relative flex w-[54px] h-auto object-contain max-h-[54px] pointer-events-none"
													draggable="false">
											</template>
										</div>
									</div>
								</template>
							</div>
						</template>

						<template v-else-if="craftingMode">
							<div class="flex flex-col w-full h-full gap-[24px]">
								<div class="flex flex-row w-full justify-start items-center gap-[8px]">
									<i
										class="fas fa-hammer flex w-[49px] h-[49px] text-[#171717] items-center justify-center leading-[1] rounded-[8px] bg-[#fe3c5f] text-[22px]"></i>
									<div class="flex flex-col leading-[1]">
										<h2 class="text-white/60 text-[14px] font-light font-montserrat uppercase">
											Sistem</h2>
										<p class="text-white text-[16px] uppercase font-montserrat font-semibold">
											Fabricare (Crafting)</p>
									</div>
								</div>
								<div v-if="craftingInProgress"
									class="w-full bg-white/5 border border-white/10 rounded-[10px] p-[12px]">
									<div class="flex justify-between items-center mb-[4px] font-montserrat">
										<span class="text-white text-[16px]">Se fabrică {{ currentCraftingItem?.label
										}}...</span>
										<span class="text-white/60 text-[14px]">{{ Math.ceil(craftingTimeLeft / 1000)
										}}s</span>
									</div>
									<div class="w-full bg-black/30 rounded-full h-[11px] overflow-hidden">
										<div class="bg-[#fe3c5f] h-full duration-100 ease-linear"
											:style="{ width: craftingProgress + '%' }"></div>
									</div>
								</div>
								<div class="flex flex-col gap-[8px] h-full overflow-y-auto pr-[8px]">
									<div v-for="(recipe, index) in craftableItems" :key="index"
										class="bg-gradient-to-b from-white/[0.08] to-white/[0.02] border-[2px] border-white/10 rounded-[10px] p-[12px]">
										<div class="flex items-center gap-[12px] cursor-pointer"
											@click="toggleCraftingDropdown(index)">
											<img :src="recipe.result.image"
												class="w-[54px] h-[54px] object-contain bg-black/20 rounded-[6px] p-[4px]" />
											<div class="flex-1 font-montserrat">
												<div class="flex justify-between items-center">
													<span class="text-white font-semibold text-[16px]">{{
														recipe.result.label }}</span>
													<i class="fas fa-chevron-down text-white/60 text-[16px]"
														:class="{ 'rotate-180': openDropdowns.includes(index) }"></i>
												</div>
												<div class="text-white/40 text-[14px] mt-[4px]">x{{
													recipe.result.quantity
												}} / {{ recipe.craftTime / 1000 }}s timp fabricare</div>
											</div>
										</div>
										<div v-if="openDropdowns.includes(index)"
											class="mt-[12px] pt-[12px] border-t border-white/10 font-montserrat">
											<div class="grid grid-cols-2 gap-[8px] mb-[12px]">
												<div v-for="mat in recipe.materials" :key="mat.name"
													class="flex items-center gap-[8px] bg-black/20 p-[8px] rounded-[10px]">
													<img :src="mat.image" class="w-[32px] h-[32px] object-contain" />
													<div class="flex flex-col leading-none">
														<span class="text-white/70 text-[12px]">{{ mat.label }}</span>
														<span class="text-[14px]"
															:class="recipe.canCraft ? 'text-[#fe3c5f]' : 'text-red-400'">x{{
																mat.quantity }}</span>
													</div>
												</div>
											</div>
											<button @click="startCrafting(recipe)"
												:disabled="!recipe.canCraft || craftingInProgress"
												class="w-full py-[8px] bg-[#fe3c5f] text-[#1a1a1a] font-bold rounded-[10px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#fe3c5f]/90 duration-75 text-[16px] hover:scale-[1.02]">
												<span v-if="craftingInProgress">Se fabrică...</span>
												<span v-else-if="!recipe.canCraft">Materiale insuficiente</span>
												<span v-else>FABRICĂ OBIECT</span>
											</button>
										</div>
									</div>
								</div>
							</div>
						</template>
					</div>
				</div>
			</div>
			</div>
			</Transition>

			<Transition enter-active-class=" duration-100 ease-out"
				enter-from-class="opacity-0 scale-95 translate-y-[-0.93vh]"
				enter-to-class="opacity-100 scale-100 translate-y-0" leave-active-class=" duration-75 ease-in"
				leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
				<div v-if="showMenu" ref="contextMenu"
					class="fixed z-[100001] w-[302px] bg-zinc-950/95 rounded-[8px] overflow-hidden font-montserrat shadow-2xl"
					:style="{ left: menuLeft + 'px', top: menuTop + 'px', transform: `scale(${inventoryScale})`, transformOrigin: 'top left' }" @click.stop @mousedown.stop>

					<div class="p-[16px] border-b border-white/5">
						<div class="flex items-start justify-between gap-[12px]">
							<div class="flex-1 min-w-0">
								<h3 v-if="menuMode === 'multi'"
									class="text-white font-bold text-[19px] uppercase truncate tracking-wide">
									{{ selectedItemsCount }} OBIECTE SELECTATE
								</h3>
								<h3 v-else class="text-white font-bold text-[19px] uppercase truncate tracking-wide">
									{{ currentItem?.name }}
								</h3>
								<div v-if="menuMode !== 'multi'"
									class="flex items-center gap-[8px] mt-[8px] text-[14px]">
									<span
										class="px-[8px] py-[2px] bg-[#fe3c5f]/10 text-[#fe3c5f] rounded-[4px] font-semibold">x{{
											currentItem?.quantity }}</span>
									<span class="text-white/40">•</span>
									<span class="text-white/50">{{ (currentItem?.weight *
										currentItem?.quantity).toFixed(1) }}
										KG</span>
								</div>
							</div>
						</div>
						<p v-if="currentItemDescription && menuMode !== 'multi'"
							class="mt-[12px] text-[14px] text-white/40 leading-relaxed whitespace-pre-line">{{
								currentItemDescription }}</p>
						<p v-if="menuMode === 'multi'" class="mt-[12px] text-[14px] text-white/40 leading-relaxed">
							Efectuează acțiuni pe mai multe obiecte deodată
						</p>
					</div>
					<div class="p-[12px]" :data-menu-mode="menuMode">
						<template v-if="menuMode === 'multi'">
							<div class="space-y-[4px]">
								<div class="grid grid-cols-2 gap-[4px]">
									<button @click="performDrop"
										class="py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-red-500/20 border border-white/5 hover:border-red-500/30 rounded-[8px] duration-75 uppercase font-semibold ">
										ARUNCĂ TOT
									</button>
									<button @click="performGive"
										class="py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold ">
										OFERĂ TOT
									</button>
								</div>
								<button @click="clearSelection(); showMenu = false"
									class="w-full py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold ">
									CURĂȚĂ SELECȚIA
								</button>
							</div>
						</template>

						<template v-else-if="menuMode === 'main'">
							<div class="space-y-[4px]">
								<button v-if="!isArmory && currentItem?.can_use !== false" @click="handleAction('use')"
									class="w-full py-[12px] text-[16px] font-bold text-white bg-gradient-to-r from-[#fe3c5f] to-[#ff5070] hover:from-[#ff4d6d] hover:to-[#ff6080] rounded-[8px] duration-75 uppercase tracking-wider shadow-lg hover:scale-[1.02]">
									FOLOSEȘTE OBIECT
								</button>
								<button v-if="isArmory" @click="handleAction('take')"
									class="w-full py-[12px] text-[16px] font-bold text-white bg-gradient-to-r from-[#fe3c5f] to-[#ff5070] hover:from-[#ff4d6d] hover:to-[#ff6080] rounded-[8px] duration-75 uppercase tracking-wider shadow-lg hover:scale-[1.02]">
									IA OBIECT
								</button>
								<button v-if="!isArmory && (currentSlot?.type?.startsWith('clothing') || currentItem?.type === 'clothing' || currentItem?.propOrComponent)" @click="handleAction('toggleClothing')"
									class="w-full py-[12px] text-[16px] font-bold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-[8px] duration-75 uppercase tracking-wider shadow-lg hover:scale-[1.02] mt-[4px]">
									PUNE / SCOATE
								</button>

								<div class="grid grid-cols-2 gap-[4px] pt-[4px]">
									<button v-if="!isArmory" @click="handleAction('drop')"
										class="py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-red-500/20 border border-white/5 hover:border-red-500/30 rounded-[8px] duration-75 uppercase font-semibold ">
										ARUNCĂ
									</button>
									<button v-if="!isArmory" @click="handleAction('give')"
										class="py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold ">
										OFERĂ
									</button>
									<button v-if="currentItem?.quantity > 1" @click="handleAction('split')"
										class="py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold "
										:class="{ 'col-span-2': isArmory }">
										ÎMPARTE
									</button>
								</div>

								<button v-if="currentItem?.isWeapon" @click="handleAction('unloadAmmo')"
									class="w-full mt-[4px] py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold ">
									SCOATE GLOANȚELE
								</button>

								<button v-if="currentItem?.isWeapon && currentItem?.metadata?.components?.length > 0"
									@click="handleAction('attachments')"
									class="w-full mt-[4px] py-[10px] text-[14px] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[8px] duration-75 uppercase font-semibold ">
									VEZI ACCESORII
								</button>
							</div>
						</template>

						<template v-else-if="menuMode === 'split'">
							<div
								class="space-y-[12px] p-[12px] bg-white/5 rounded-[8px] border border-white/5 animate-in fade-in duration-100">
								<div class="flex items-center justify-between">
									<label
										class="text-[14px] text-white/60 uppercase font-semibold tracking-wide">Cantitate
										Împărțire</label>
									<span class="text-[13px] text-white/40">Max {{
										(currentItem?.quantity ?? 1) - 1
									}}</span>
								</div>
								<input type="number" v-model="actionAmount" min="1"
									:max="(currentItem?.quantity ?? 1) - 1"
									class="no-spinner w-full bg-black/40 border-[2px] border-white/10 focus:border-[#fe3c5f] rounded-[8px] px-[12px] py-[10px] text-white text-[17px] outline-none duration-75">
								<div class="flex gap-[8px] pt-[4px]">
									<button @click="performSplit"
										class="flex-1 py-[10px] bg-gradient-to-r from-[#fe3c5f] to-[#ff5070] text-white rounded-[8px] text-[15px] font-bold uppercase hover:from-[#ff4d6d] hover:to-[#ff6080] duration-75 ">
										Împarte
									</button>
									<button @click="cancelAction"
										class="flex-1 py-[10px] bg-white/10 hover:bg-white/15 text-white/80 rounded-[8px] text-[15px] font-semibold uppercase duration-75 ">
										Anulează
									</button>
								</div>
							</div>
						</template>

						<template v-else-if="menuMode === 'give' || menuMode === 'take'">
							<div
								class="space-y-[12px] p-[12px] bg-white/5 rounded-[8px] border border-white/5 animate-in fade-in duration-100">
								<div class="flex items-center justify-between">
									<label class="text-[14px] text-white/60 uppercase font-semibold tracking-wide">
										Cantitate {{ isArmory ? 'Luată' : 'Oferită' }}
									</label>
									<span class="text-[13px] text-white/40">Max {{ currentItem?.quantity
									}}</span>
								</div>
								<input type="number" v-model="actionAmount" min="1" :max="currentItem?.quantity"
									class="no-spinner w-full bg-black/40 border-[2px] border-white/10 focus:border-[#fe3c5f] rounded-[8px] px-[12px] py-[10px] text-white text-[17px] outline-none duration-75">
								<div class="flex gap-[8px] pt-[4px]">
									<button @click="isArmory ? performTake() : performGive()"
										class="flex-1 py-[10px] bg-gradient-to-r from-[#fe3c5f] to-[#ff5070] text-white rounded-[8px] text-[15px] font-bold uppercase hover:from-[#ff4d6d] hover:to-[#ff6080] duration-75 ">
										{{ isArmory ? 'Ia' : 'Oferă' }}
									</button>
									<button @click="cancelAction"
										class="flex-1 py-[10px] bg-white/10 hover:bg-white/15 text-white/80 rounded-[8px] text-[15px] font-semibold uppercase duration-75 ">
										Anulează
									</button>
								</div>
							</div>
						</template>

					</div>

				</div>
			</Transition>


			<div v-if="isDragging && draggedItemData" class="fixed z-[999999] pointer-events-none" :style="{ left: ghostStyle.left, top: ghostStyle.top, transform: `translate(-50%, -50%) scale(${inventoryScale})`, transformOrigin: 'top left' }">
				<div class="w-[86px] h-[86px] flex items-center justify-center">
					<img :src="draggedItemData.item.image"
						class="w-[65px] h-[65px] object-contain drop-shadow-2xl opacity-90 scale-110" />
					<div
						class="absolute right-0 top-0 bg-[#fe3c5f] text-black text-[11px] font-bold px-[4px] rounded-[4px]">
						x{{
							draggedItemData.item.quantity }}</div>
				</div>
			</div>

			<Transition enter-active-class=" duration-100 ease-out" enter-from-class="opacity-0"
				enter-to-class="opacity-100" leave-active-class=" duration-75 ease-in" leave-from-class="opacity-100"
				leave-to-class="opacity-0">
				<div v-if="showAttachmentsModal"
					class="fixed inset-0 z-[100002] flex items-center justify-center bg-black/80 "
					@click="closeAttachmentsModal">
					<Transition enter-active-class=" duration-100 ease-out"
						enter-from-class="opacity-0 scale-95 translate-y-[16px]"
						enter-to-class="opacity-100 scale-100 translate-y-0" leave-active-class=" duration-75 ease-in"
						leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
						<div v-if="showAttachmentsModal"
							class="bg-[#1a1a1a] border-[2px] border-white/10 rounded-[12px] p-[24px] w-[540px] max-h-[864px] overflow-y-auto font-montserrat shadow-2xl"
							@click.stop
							:style="{ transform: `scale(${inventoryScale})`, transformOrigin: 'center' }">
							<div class="flex justify-between items-start mb-[24px]">
								<div>
									<h2 class="text-[27px] text-white font-bold uppercase">
										Accesorii Armă
									</h2>
									<p class="text-[#fe3c5f] text-[16px]">{{ currentItem?.name }}</p>
								</div>
								<button @click="closeAttachmentsModal"
									class="text-white/40 hover:text-white text-[32px] leading-none duration-75 hover:scale-110">&times;</button>
							</div>

							<div class="space-y-[16px]">
								<div
									v-if="currentItem?.metadata?.components?.filter(c => c.equipped !== false).length > 0">
									<h4
										class="text-green-400 text-[16px] uppercase font-bold mb-[8px] flex items-center gap-[8px]">
										<i class="fas fa-check-circle"></i> Instalate
									</h4>
									<div class="space-y-[8px]">
										<div v-for="comp in currentItem.metadata.components.filter(c => c.equipped !== false)"
											:key="comp.key"
											class="bg-green-500/10 border border-green-500/20 rounded-[4px] p-[12px] text-white flex items-center gap-[12px]">
											<div class="w-[8px] h-[8px] rounded-full bg-green-400"></div>
											<span class="text-[16px]">{{
												formatComponentName(comp.key)
											}}</span>
										</div>
									</div>
								</div>

								<div
									v-if="currentItem?.metadata?.components?.filter(c => c.equipped === false).length > 0">
									<h4
										class="text-white/40 text-[16px] uppercase font-bold mb-[8px] mt-[16px] flex items-center gap-[8px]">
										<i class="fas fa-circle"></i> Disponibile
									</h4>
									<div class="space-y-[8px]">
										<div v-for="comp in currentItem.metadata.components.filter(c => c.equipped === false)"
											:key="comp.key"
											class="bg-white/5 border border-white/10 rounded-[4px] p-[12px] text-white/60 flex items-center gap-[12px]">
											<div class="w-[8px] h-[8px] rounded-full bg-white/20"></div>
											<span class="text-[16px]">{{
												formatComponentName(comp.key)
											}}</span>
										</div>
									</div>
								</div>

								<div v-if="currentItem?.metadata?.tint > 0"
									class="mt-[16px] pt-[16px] border-t border-white/10">
									<div
										class="bg-[#fe3c5f]/10 border border-[#fe3c5f]/30 rounded-[4px] p-[12px] flex items-center gap-[12px]">
										<i class="fas fa-palette text-[#fe3c5f] text-[22px]"></i>
										<div>
											<p class="text-white font-bold text-[16px]">Temă Armă (Tint)</p>
											<p class="text-white/60 text-[14px]">Nivel {{
												currentItem.metadata.tint
											}}
											</p>
										</div>
									</div>
								</div>

								<div v-if="!currentItem?.metadata?.components || currentItem.metadata.components.length === 0"
									class="flex flex-col items-center justify-center py-[32px] gap-[8px]">
									<span class="text-white/40 text-[43px]">📦</span>
									<span class="text-white/60 text-[16px]">Nicio accesoriu instalat</span>
								</div>
							</div>
						</div>
					</Transition>
				</div>
			</Transition>
		</div>
	</Transition>

	<Transition enter-active-class="transition-all duration-200 ease-out"
		enter-from-class="opacity-0 translate-x-[32px]" enter-to-class="opacity-100 translate-x-0"
		leave-active-class="transition-all duration-150 ease-in" leave-from-class="opacity-100 translate-x-0"
		leave-to-class="opacity-0 translate-x-[32px]">
		<div v-if="false"
			class="fixed top-1/2 right-[24px] -translate-y-1/2 z-[99999] flex items-center gap-[12px] px-[16px] py-[12px] bg-zinc-900 border border-[#fe3c5f] rounded-[8px] shadow-xl">

			<div
				class="flex items-center justify-center w-[56px] h-[56px] bg-zinc-800 rounded-[6px] border border-white/10">
				<img :src="usedItemData.image" alt="Item" class="w-[48px] h-[48px] object-contain" />
			</div>

			<div class="flex flex-col gap-[2px] pr-[4px]">
				<span class="text-[#fe3c5f] text-[12px] font-montserrat uppercase">Folosit</span>
				<span class="text-white text-[16px] font-montserrat">{{ usedItemData.label }}</span>
			</div>
		</div>
	</Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue';

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);
const updateDimensions = () => {
    windowWidth.value = window.innerWidth;
    windowHeight.value = window.innerHeight;
};
const inventoryScale = computed(() => Math.min(windowWidth.value / 1920, windowHeight.value / 1080));

// --- PROPS & SETUP ---
const props = defineProps({
	showCrafting: { type: Boolean, default: false },
	initialData: { type: [String, Object], default: null },
	openNonce: { type: Number, default: 0 },
	closeNonce: { type: Number, default: 0 }
});
const emit = defineEmits(['request-close']);
const mp = window.mp; // Global RageMP object

// --- DATA STRUCTURES ---
const equippedSlots = {
	leftSideItems: { 0: 35, 1: 36, 2: 37, 3: 38, 4: 39, 5: 40, 6: 41 },
	rightSideClothing: { 0: 42, 1: 43, 2: 44, 3: 45, 4: 46, 5: 47, 6: 48 }
};

const leftIcons = ref([
	{ icon: 'fa-hat-cowboy', label: 'Șapcă', id: 0, type: 'prop' },
	{ icon: 'fa-mask', label: 'Mască', id: 1, type: 'component' },
	{ icon: 'fa-shirt', label: 'Jachetă', id: 11, type: 'component' },
	{ icon: 'fa-hand-back-fist', label: 'Mănuși', id: 3, type: 'component' },
	{ icon: 'fa-person', label: 'Pantaloni', id: 4, type: 'component' },
	{ icon: 'fa-shoe-prints', label: 'Pantofi', id: 6, type: 'component' }
]);
const rightIcons = ref([
	{ icon: 'fa-clock', label: 'Ceas', id: 6, type: 'prop' },
	{ icon: 'fa-glasses', label: 'Ochelari', id: 1, type: 'prop' },
	{ icon: 'fa-scarf', label: 'Fular', id: 7, type: 'component' },
	{ icon: 'fa-shield-halved', label: 'Vesta (Kevlar)', id: 9, type: 'component' },
	{ icon: 'fa-headphones', label: 'Căști', id: 2, type: 'prop' },
	{ icon: 'fa-backpack', label: 'Ghiozdan', id: 5, type: 'component' }
]);

// --- CLOTHING LOGIC ---
const undressedSlots = ref(new Set());
const toggleClothingSlot = (item) => {
	const key = `${item.type}-${item.id}`;
	if (undressedSlots.value.has(key)) undressedSlots.value.delete(key);
	else undressedSlots.value.add(key);
	mp.trigger('Clothing:ToggleSlot', item.type, item.id);
};
const isSlotUndressed = (item) => undressedSlots.value.has(`${item.type}-${item.id}`);
const setUndressedSlots = (keys) => { undressedSlots.value = new Set(keys); };

// --- STATE MANAGEMENT ---
const visible = ref(false);
const isLoading = ref(false);
const isClosetLoading = ref(false);
const craftingMode = ref(props.showCrafting);
const inventory = ref(Array(42).fill(null));
const leftSideItems = ref(Array(7).fill(null));
const rightSideClothing = ref(Array(7).fill(null));

const clothingLeftItems = ref(Array(6).fill(null));
const clothingRightItems = ref(Array(6).fill(null));

const fastSlotItemIds = ref(new Set());
const playerWeight = ref(0);
const playerCurrentWeight = ref(0);
const primaryIdentifier = ref(null);
const searchQuery = ref('');
const showOnlyKeys = ref(false);

// Secondary Inventory
const closetVisible = ref(false);
const closet = ref(Array(15).fill(null));
const closetMaxWeight = ref(20);
const closetCurrentWeight = ref(0);
const secondaryIdentifier = ref(null);
const isArmory = ref(false);
const currentSecondaryType = ref('Closet');

// Permissions
const closetAllowPut = ref(true);
const closetAllowTake = ref(true);
const closetAllowRearrange = ref(true);

const showSortDropdown = ref(false);

const sortInventory = (mode) => {
	const items = inventory.value.filter(i => i !== null);
	if (mode === 'quantity') {
		items.sort((a, b) => (b.quantity || 1) - (a.quantity || 1));
	}

	const newItems = Array(42).fill(null);
	const payload = [];

	items.forEach((item, index) => {
		newItems[index] = item;
		payload.push({ id: item.id, slot: index });
	});

	inventory.value = newItems;
	mp.trigger('nui:inventory:action', 'rearrange', 'inventory', primaryIdentifier.value, payload);
	showSortDropdown.value = false;
};

// Context Menu
const showMenu = ref(false);
const menuLeft = ref(0);
const menuTop = ref(0);
const contextMenu = ref(null);
const currentSlot = ref(null);
const menuMode = ref('main');
const actionAmount = ref(1);

// Multi-select
const selectedSlots = ref([]);
const isCtrlPressed = ref(false);

// Modals
const showAttachmentsModal = ref(false);

// Crafting
const craftableItems = ref([]);
const openDropdowns = ref([]);
const craftingInProgress = ref(false);
const currentCraftingItem = ref(null);
const craftingProgress = ref(0);
const craftingTimeLeft = ref(0);
let craftingInterval = null;

// --- CUSTOM DRAG AND DROP STATE ---
const isDragging = ref(false);
const draggedItemData = ref(null); // { type, index, item }
const mousePos = ref({ x: 0, y: 0 });
const dragStartThreshold = 5;
const initialClickPos = ref({ x: 0, y: 0 });
const isMouseDown = ref(false);

// --- INVENTORY SOUNDS ---
const _invMoveAudio = new Audio('/inventorymove.mp3');
_invMoveAudio.volume = 0.3;
const _invClickAudio = new Audio('/buttonclick.mp3');
_invClickAudio.volume = 0.3;
function playInvMove() { _invMoveAudio.currentTime = 0; _invMoveAudio.play().catch(() => { }); }
function playInvClick() { _invClickAudio.currentTime = 0; _invClickAudio.play().catch(() => { }); }

// --- ITEM USAGE POPUP STATE ---

const showItemUsedPopup = ref(false);
const usedItemData = ref(null); // { label, image }
let usedItemTimeout = null;

// --- COMPUTED PROPERTIES ---
const inventoryTotalWeight = computed(() => playerCurrentWeight.value.toFixed(1));
const closetTotalWeight = computed(() => closetCurrentWeight.value.toFixed(1));

const filteredInventory = computed(() => {
	const query = searchQuery.value.toLowerCase().trim();
	return inventory.value.map((item, index) => {
		if (item && fastSlotItemIds.value.has(item.id)) return null;

		if (showOnlyKeys.value) {
			if (!item) return null;
			// Consider "Keys" as items with 'key' in name OR having a plate
			const isKey = item.name?.toLowerCase().includes('key') || (item.metadata && (item.metadata.plate || item.metadata.plate === ''));
			if (!isKey) return null;
		}

		if (!query) return item || null;
		if (!item) return null;
		const matches = item.name?.toLowerCase().includes(query) ||
			item.description?.toLowerCase().includes(query) ||
			item.metadata?.plate?.toLowerCase().includes(query);
		return matches ? item : null;
	});
});

const currentItem = computed(() => {
	if (!currentSlot.value) return null;
	const arr = getArray(currentSlot.value.type).value;
	return arr[currentSlot.value.index];
});

const selectedItemsCount = computed(() => selectedSlots.value.length);
const isSlotSelected = (type, index) => selectedSlots.value.some(slot => slot.type === type && slot.index === index);

const currentItemDescription = computed(() => {
	if (!currentItem.value) return '';
	let desc = currentItem.value.description || '';
	if (currentItem.value.isWeapon && currentItem.value.metadata) {
		const meta = currentItem.value.metadata;
		if (meta.ammo !== undefined) desc += `\n\n━━━━━━━━━━━━━━━━━━━━\n🔫 Muniție: ${meta.ammo} gloanțe`;
		if (meta.tint > 0) desc += `\n🎨 Temă: Nivel ${meta.tint}`;
		if (meta.components?.length > 0) desc += `\n━━━━━━━━━━━━━━\n📦 Accesorii: ${meta.components.filter(c => c.equipped !== false).length}/${meta.components.length} echipate`;
		else desc += '\n━━━━━━━━━━━━━━\n📦 Fără accesorii';
	}
	// Added: Check for plate
	if (currentItem.value && currentItem.value.metadata && currentItem.value.metadata.plate) {
		desc += `\n\n━━━━━━━━━━━━━━━━━━━━\n🚗 Nr. Înmatriculare: ${currentItem.value.metadata.plate}`;
	}
	return desc;
});

const secondaryIcon = computed(() => {
	if (isArmory.value) return 'fa-shield-halved';
	switch (currentSecondaryType.value) {
		case 'Trunk': return 'fa-car-rear';
		case 'GloveBox': return 'fa-car-side';
		case 'Chest': return 'fa-box-archive';
		default: return 'fa-car';
	}
});

const containerClasses = computed(() => ({
	'h-[734px] flex flex-row items-start': true,
	'justify-between': closetVisible.value || craftingMode.value,
	'justify-center': !closetVisible.value && !craftingMode.value,
	'min-w-[1404px]': closetVisible.value || craftingMode.value,
	'w-[1080px]': !closetVisible.value && !craftingMode.value,
}));

const ghostStyle = computed(() => ({
	top: `${mousePos.value.y}px`,
	left: `${mousePos.value.x}px`,
	transform: 'translate(-50%, -50%)'
}));

const getDurabilityColor = (durability) => {
	if (durability > 50) return '#fe3c5f';
	if (durability > 25) return '#eab308'; // Yellow-500
	return '#ef4444'; // Red-500
};

// --- HELPER FUNCTIONS ---
const getArray = (type) => ({
	'inventory': inventory, 'closet': closet, 'leftSideItems': leftSideItems,
	'clothingLeft': clothingLeftItems, 'clothingRight': clothingRightItems
}[type] || inventory);

const getRealSlot = (type, index) => {
	const idx = parseInt(index);
	if (type === 'inventory') return idx;
	if (type === 'closet') {
		const item = closet.value[idx];
		if (item && Number.isInteger(item.realSlot)) return item.realSlot;
		return idx;
	}
	if (type === 'leftSideItems') return 250 + idx; // Map to reserved range 251-254
	if (type === 'clothingLeft') return 100 + idx; // Virtual offset for left icons
	if (type === 'clothingRight') return 200 + idx; // Virtual offset for right icons
	return null;
};

// --- MULTI-SELECT ---
const toggleSlotSelection = (type, index, event) => {
	const item = getArray(type).value[index];
	if (!item || type !== 'inventory') return;

	const existingIndex = selectedSlots.value.findIndex(slot => slot.type === type && slot.index === index);
	if (existingIndex > -1) selectedSlots.value.splice(existingIndex, 1);
	else selectedSlots.value.push({ type, index });
};

const clearSelection = () => { selectedSlots.value = []; };

// --- CONTEXT MENU ---
const openMenu = (event, type, index) => {
	isDragging.value = false;
	isMouseDown.value = false;

	const item = getArray(type).value[index];
	if (!item) return;

	if (isSlotSelected(type, index) && selectedSlots.value.length > 1) {
		currentSlot.value = { type, index };
		menuMode.value = 'multi';
		actionAmount.value = 1;
	} else {
		if (!isCtrlPressed.value) clearSelection();
		currentSlot.value = { type, index };
		menuMode.value = 'main';
		actionAmount.value = 1;
	}

	const rect = event.currentTarget.getBoundingClientRect();
	menuLeft.value = rect.right - 30;
	menuTop.value = rect.top + 60;
	if (menuLeft.value + 200 > window.innerWidth) menuLeft.value = rect.left - 200 - 10;
	if (menuTop.value + 300 > window.innerHeight) menuTop.value = rect.bottom - 300;

	showMenu.value = true;
};

const closeMenu = (event) => {
	if (showMenu.value && contextMenu.value && !contextMenu.value.contains(event.target)) {
		showMenu.value = false;
	}
};

// --- CUSTOM MOUSE EVENT HANDLING (DnD) ---

// 1. Mouse Down
const onSlotMouseDown = (event, type, index, item) => {
	if (event.button !== 0) return;

	if (isCtrlPressed.value) {
		toggleSlotSelection(type, index, event);
		return;
	}

	if (!item) return;

	playInvClick();

	isMouseDown.value = true;
	initialClickPos.value = { x: event.clientX, y: event.clientY };
	draggedItemData.value = { type, index, item };
};

// 2. Mouse Move
const onGlobalMouseMove = (event) => {
	if (!isMouseDown.value) return;

	mousePos.value = { x: event.clientX, y: event.clientY };

	if (!isDragging.value) {
		const dx = event.clientX - initialClickPos.value.x;
		const dy = event.clientY - initialClickPos.value.y;
		if (dx * dx + dy * dy > dragStartThreshold * dragStartThreshold) {
			isDragging.value = true;
			showMenu.value = false;
		}
	}
};

// 3. Mouse Up
const onGlobalMouseUp = (event) => {
	if (isDragging.value && draggedItemData.value) {
		handleDrop(event);
	}
	isMouseDown.value = false;
	isDragging.value = false;
	draggedItemData.value = null;
};

// 4. Drop Logic (with Optimistic Update)
const handleDrop = (event) => {
	const targetEl = document.elementFromPoint(event.clientX, event.clientY);
	if (!targetEl) return;

	const slotEl = targetEl.closest('[data-inventory-slot], [data-left-slot], [data-closet-slot], [data-clothing-left], [data-clothing-right]');
	console.log(`[Inventory Drop] Dropped on:`, targetEl);

	if (slotEl) {
		let targetType = null;
		let targetIndex = null;

		if (slotEl.hasAttribute('data-inventory-slot')) {
			targetType = 'inventory';
			targetIndex = parseInt(slotEl.getAttribute('data-inventory-slot'));
		} else if (slotEl.hasAttribute('data-left-slot')) {
			targetType = 'leftSideItems';
			targetIndex = parseInt(slotEl.getAttribute('data-left-slot'));
		} else if (slotEl.hasAttribute('data-closet-slot')) {
			targetType = 'closet';
			targetIndex = parseInt(slotEl.getAttribute('data-closet-slot'));
		} else if (slotEl.hasAttribute('data-clothing-left')) {
			targetType = 'clothingLeft';
			targetIndex = parseInt(slotEl.getAttribute('data-clothing-left'));
		} else if (slotEl.hasAttribute('data-clothing-right')) {
			targetType = 'clothingRight';
			targetIndex = parseInt(slotEl.getAttribute('data-clothing-right'));
		}

		console.log(`[Inventory Drop] Identified target: type=${targetType}, index=${targetIndex}`);

		if (targetType && targetIndex !== null) {
			const source = draggedItemData.value;
			if (source.type === targetType && source.index === targetIndex) return;

			const sourceArr = getArray(source.type).value;
			const targetArr = getArray(targetType).value;
			const sourceItem = sourceArr[source.index];

			console.log(`[Inventory Drop] Source item:`, sourceItem ? sourceItem.label : 'none', source);

			// Clothing slot assignment/removal
			if (targetType === 'clothingLeft' || targetType === 'clothingRight' || source.type === 'clothingLeft' || source.type === 'clothingRight') {
				if (!mp) return;

				console.log(`[Inventory Drop] Clothing action detected. Source: ${source.type}, Target: ${targetType}`);

				// Verify it's a clothing item when dropping into a clothing slot
				if ((targetType === 'clothingLeft' || targetType === 'clothingRight') && source.type !== 'clothingLeft' && source.type !== 'clothingRight') {
					if (sourceItem.type !== 'clothing') {
						console.log(`[Inventory Drop] Invalid type dropping into clothing slot: ${sourceItem.type}`);
						mp.trigger('nui:notify', 'Inventar', 'Acest slot acceptă doar haine/accesorii.', 'error', 3000);
						return;
					}

					// Validate specific slot match
					const targetIcons = targetType === 'clothingLeft' ? leftIcons.value : rightIcons.value;
					const expectedSlot = targetIcons[targetIndex];

					console.log(`[Inventory Drop] Validating slot match. Expected: ${expectedSlot.type}(${expectedSlot.id}), Got: ${sourceItem.propOrComponent}(${sourceItem.componentid})`);

					if (sourceItem.propOrComponent !== expectedSlot.type || sourceItem.componentid !== expectedSlot.id) {
						mp.trigger('nui:notify', 'Inventar', `Aici poți pune doar ${expectedSlot.label}.`, 'error', 3000);
						return;
					}
				}

				// If dropping into clothing slot
				if (targetType === 'clothingLeft' || targetType === 'clothingRight') {
					console.log(`[Inventory Drop] Equipping clothing to slot ${targetIndex}`);
					playInvMove();

					// Visually move immediately
					targetArr[targetIndex] = sourceItem;

					if (source.type === 'inventory') {
						sourceArr[source.index] = null;
					} else if (source.type === 'clothingLeft' || source.type === 'clothingRight') {
						sourceArr[source.index] = null;
					}

					// Send event to server to handle actual equip
					const fromInv = primaryIdentifier.value;
					const toInv = primaryIdentifier.value;
					const fromSlot = getRealSlot(source.type, source.index);
					const toSlot = getRealSlot(targetType, targetIndex);

					console.log(`[Inventory Drop] Triggering moveItem: ${fromInv}[${fromSlot}] -> ${toInv}[${toSlot}]`);
					mp.trigger('nui:inventory:action', 'moveItem', fromInv, fromSlot, toInv, toSlot, 1);

					// Equip the clothing
					console.log(`[Inventory Drop] Triggering Clothing:EquipItem:`, sourceItem.componentid, sourceItem.drawable, sourceItem.textureid, sourceItem.propOrComponent);
					mp.trigger('Clothing:EquipItem', sourceItem.componentid, sourceItem.drawable, sourceItem.textureid, sourceItem.propOrComponent);
					return;
				}

				// If dragging out of clothing slot into inventory
				if ((source.type === 'clothingLeft' || source.type === 'clothingRight') && targetType === 'inventory') {
					console.log(`[Inventory Drop] Unequipping clothing from slot ${source.index}`);
					playInvMove();

					// Visually move immediately
					targetArr[targetIndex] = sourceItem;
					sourceArr[source.index] = null;

					const sourceIcons = source.type === 'clothingLeft' ? leftIcons.value : rightIcons.value;
					const expectedSlot = sourceIcons[source.index];

					const fromInv = primaryIdentifier.value;
					const toInv = primaryIdentifier.value;
					const fromSlot = getRealSlot(source.type, source.index);
					const toSlot = getRealSlot(targetType, targetIndex);

					console.log(`[Inventory Drop] Triggering moveItem: ${fromInv}[${fromSlot}] -> ${toInv}[${toSlot}]`);
					mp.trigger('nui:inventory:action', 'moveItem', fromInv, fromSlot, toInv, toSlot, 1);

					// Unequip clothing
					console.log(`[Inventory Drop] Triggering Clothing:UnequipItem:`, expectedSlot.id, expectedSlot.type);
					mp.trigger('Clothing:UnequipItem', expectedSlot.id, expectedSlot.type);
					return;
				}
			}

			console.log(`[Inventory Drop] Source:`, JSON.parse(JSON.stringify(source)));
			console.log(`[Inventory Drop] Target:`, targetType, targetIndex);
			const fromInv = source.type.startsWith('closet') ? secondaryIdentifier.value : primaryIdentifier.value;
			const toInv = targetType.startsWith('closet') ? secondaryIdentifier.value : primaryIdentifier.value;

			const fromSlot = getRealSlot(source.type, source.index);
			const toSlot = getRealSlot(targetType, targetIndex);

			console.log(`[Inventory Drop] Resolved: fromInv=${fromInv}, toInv=${toInv}, fromSlot=${fromSlot}, toSlot=${toSlot}, primaryId=${primaryIdentifier.value}, secondaryId=${secondaryIdentifier.value}`);

			if (fromSlot === null) return;


			if (fromSlot === null || toSlot === null) {
				console.error(`[Inventory Drop] FAILED: Generic move with null slots. from=${fromSlot}, to=${toSlot}`);
				return;
			}

			// Check if this is a cross-inventory transfer
			const isCrossInventory = (source.type.startsWith('closet') && !targetType.startsWith('closet')) ||
				(!source.type.startsWith('closet') && targetType.startsWith('closet'));

			// Permission Checks
			if (isCrossInventory) {
				// Moving INTO closet (Give/Put)
				if (targetType.startsWith('closet')) {
					if (!closetAllowPut.value) {
						mp.trigger('nui:notify', 'Inventar', 'Nu poti pune obiecte aici.', 'error', 3000);
						return;
					}
				}
				// Moving FROM closet (Take)
				else if (source.type.startsWith('closet')) {
					if (!closetAllowTake.value) {
						mp.trigger('nui:notify', 'Inventar', 'Nu poti lua obiecte de aici.', 'error', 3000);
						return;
					}
				}
			} else if (source.type.startsWith('closet') && targetType.startsWith('closet')) {
				// Rearranging INSIDE closet
				if (!closetAllowRearrange.value) {
					return;
				}
			}

			// Only perform optimistic update for same-inventory moves to prevent duplication
			if (!isCrossInventory && sourceArr && targetArr) {
				const sItem = sourceArr[source.index];
				const tItem = targetArr[targetIndex];

				// Perform local swap for same inventory only
				sourceArr[source.index] = tItem;
				targetArr[targetIndex] = sItem;
			}

			// Send to server - server will send update back
			{
				const quantity = sourceItem?.quantity || 1;
				playInvMove();
				mp.trigger('nui:inventory:action', 'moveItem', fromInv, fromSlot, toInv, toSlot, quantity);
			}
		}
	}
};

// --- ACTIONS (Menu) ---
const handleAction = (action) => {
	if (!currentItem.value) return;

	switch (action) {
		case 'toggleClothing': {
			let slotData = null;
			if (currentSlot.value.type === 'clothingLeft') slotData = leftIcons.value[currentSlot.value.index];
			else if (currentSlot.value.type === 'clothingRight') slotData = rightIcons.value[currentSlot.value.index];
			else if (currentItem.value.type === 'clothing' || currentItem.value.propOrComponent) {
				// If it's in inventory, we toggle by its ID/type
				slotData = { type: currentItem.value.propOrComponent, id: currentItem.value.componentid };
			}

			if (slotData) {
				toggleClothingSlot(slotData);
			}
			showMenu.value = false;
			break;
		}
		case 'use':
			if (currentItem.value.can_use === false) {
				mp.trigger('nui:notify', 'Inventar', 'Acest item nu poate fi folosit.', 'error', 3000);
				showMenu.value = false;
				return;
			}
			if (primaryIdentifier.value && currentSlot.value.type !== 'closet') {
				mp.trigger('nui:inventory:action', 'useItem', primaryIdentifier.value, currentItem.value.id);
				closeInventory();
			}
			showMenu.value = false;
			break;
		case 'unloadAmmo':
			console.log(`[VUE] unloadAmmo clicked! primaryIdentifier: ${primaryIdentifier.value}, itemId: ${currentItem.value.id}, isCloset: ${currentSlot.value.type === 'closet'}`);
			if (primaryIdentifier.value && currentSlot.value.type !== 'closet') {
				console.log(`[VUE] unloadAmmo clicked! primaryIdentifier: ${primaryIdentifier.value}, itemId: ${currentItem.value.id}, isCloset: ${currentSlot.value.type === 'closet'}`);
				mp.trigger('nui:inventory:action', 'unloadAmmo', primaryIdentifier.value, currentItem.value.id);
			}
			showMenu.value = false;
			break;
		case 'drop':
			performDrop();
			break;
		case 'split':
			if (currentItem.value.quantity > 1) menuMode.value = 'split';
			break;
		case 'give':
			menuMode.value = 'give';
			break;
		case 'take':
			if (currentItem.value.quantity === 1) performTake();
			else menuMode.value = 'take';
			break;
		case 'attachments':
			showAttachmentsModal.value = true;
			showMenu.value = false;
			break;
	}
	mp.trigger('nui:inventory:requestRefresh');
};

const cancelAction = () => { menuMode.value = 'main'; actionAmount.value = 1; };

// --- PERFORM ACTIONS ---
const performDrop = () => {
	if (!currentSlot.value || currentSlot.value.type === 'closet') return;

	const nonDroppableKeys = new Set(['id_card', 'id_card_driver_license', 'id_card_medics', 'id_card_police']);
	const canDropItem = (item) => item && item.id && item.can_remove !== false && !nonDroppableKeys.has(String(item.key || ''));

	if (selectedSlots.value.length > 1) {
		selectedSlots.value.forEach(({ type, index }) => {
			const item = getArray(type).value[index];
			if (canDropItem(item)) {
				mp.trigger('nui:inventory:action', 'dropItem', item.id, item.quantity);
			} else if (item && item.id) {
				mp.trigger('nui:notify', 'Inventar', 'Acest act nu poate fi aruncat.', 'error', 3000);
			}
		});
		clearSelection();
	} else {
		const item = currentItem.value;
		if (canDropItem(item)) {
			mp.trigger('nui:inventory:action', 'dropItem', item.id, item.quantity);
		} else if (item && item.id) {
			mp.trigger('nui:notify', 'Inventar', 'Acest act nu poate fi aruncat.', 'error', 3000);
		}
	}
	showMenu.value = false;
};

const performSplit = () => {
	const amount = parseInt(actionAmount.value);
	const item = currentItem.value;
	if (!item || !item.id || isNaN(amount) || amount < 1 || amount >= item.quantity) return;

	mp.trigger('nui:inventory:action', 'splitItem', item.id, amount);
	showMenu.value = false;
};

const performGive = () => {
	if (selectedSlots.value.length > 1) {
		selectedSlots.value.forEach(({ type, index }) => {
			const item = getArray(type).value[index];
			if (item && item.id) {
				mp.trigger('nui:inventory:action', 'offerItem', item.id, item.quantity);
			}
		});
		clearSelection();
		showMenu.value = false;
		return;
	}

	const amount = parseInt(actionAmount.value);
	const item = currentItem.value;
	if (!item || !item.id || isNaN(amount) || amount < 1 || amount > item.quantity || currentSlot.value.type === 'closet') return;

	mp.trigger('nui:inventory:action', 'offerItem', item.id, amount);
	showMenu.value = false;
};

const performTake = () => {
	if (!currentItem.value || currentSlot.value.type !== 'closet') return;

	if (!closetAllowTake.value) {
		mp.trigger('nui:notify', 'Inventar', 'Nu poti lua obiecte de aici.', 'error', 3000);
		return;
	}
	const item = currentItem.value;
	const amount = item.quantity > 1 ? parseInt(actionAmount.value) : 1;

	if (isNaN(amount) || amount < 1 || amount > item.quantity) return;

	const emptyIndex = inventory.value.findIndex((i, idx) => !i && idx < 42);
	if (emptyIndex === -1) return;

	const fromSlot = getRealSlot('closet', currentSlot.value.index);
	const toSlot = emptyIndex;

	if (secondaryIdentifier.value && primaryIdentifier.value && fromSlot !== null) {
		mp.trigger('nui:inventory:action', 'moveItem', secondaryIdentifier.value, fromSlot, primaryIdentifier.value, toSlot, amount);
	}
	showMenu.value = false;
};


// --- OTHER UI LOGIC ---
const closeAttachmentsModal = () => showAttachmentsModal.value = false;
const toggleCraftingDropdown = (index) => {
	const idx = openDropdowns.value.indexOf(index);
	if (idx > -1) openDropdowns.value.splice(idx, 1);
	else openDropdowns.value.push(index);
};
const startCrafting = (recipe) => {
	if (!recipe.canCraft || craftingInProgress.value) return;
	craftingInProgress.value = true;
	currentCraftingItem.value = recipe.result;
	craftingProgress.value = 0;
	craftingTimeLeft.value = recipe.craftTime;
	openDropdowns.value = [];
	mp.trigger('nui:inventory:action', 'craftItem', recipe.id, 1);
	craftingInterval = setInterval(() => {
		craftingTimeLeft.value -= 100;
		const elapsed = recipe.craftTime - craftingTimeLeft.value;
		craftingProgress.value = Math.min((elapsed / recipe.craftTime) * 100, 100);
		if (craftingTimeLeft.value <= 0) {
			clearInterval(craftingInterval);
			craftingProgress.value = 100;
			setTimeout(() => {
				craftingInProgress.value = false;
				currentCraftingItem.value = null;
			}, 100);
		}
	}, 100);
};

// --- DATA HANDLING ---
const formatComponentName = (key) => {
	if (!key) return '';
	return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const updateInventoryData = (data) => {
	const playerData = data.player || data;
	playerWeight.value = playerData.max_weight || 0;
	playerCurrentWeight.value = playerData.current_weight || 0;

	const mappedItems = Array(42).fill(null);
	const clothingLeft = Array(6).fill(null);
	const clothingRight = Array(6).fill(null);
	const rawItems = Array.isArray(playerData.items) ? playerData.items : [];

	const fastSlotItems = Array(7).fill(null);

	rawItems.forEach((item, index) => {
		if (!item) return;
		// Slot is 0-based from server. Fallback to index if undefined.
		// If item.slot is 0, we want 0.
		const slot = typeof item.slot === 'number' ? item.slot : index;

		const metadata = item.metadata || {};
		if (typeof metadata.durability !== 'number') metadata.durability = 100;

		const mapped = {
			id: item.id,
			name: item.label || item.name,
			label: item.label || item.name,
			slot: slot,
			description: item.description,
			image: (item.type === 'clothing' || item.propOrComponent || (item.name && (item.name.startsWith('component') || item.name.startsWith('prop'))))
				? `/assets/clothitems/${item.name}-transparent.webp`
				: `/assets/items/${item.name}.webp`,
			weight: item.weight || 0.1,
			quantity: item.amount || item.quantity,
			isWeapon: item.name && item.name.startsWith('weapon_'),
			key: item.name,
			metadata: metadata,
			can_use: item.can_use !== false,
			can_remove: item.can_remove !== false,
			type: item.type,
			propOrComponent: item.propOrComponent,
			componentid: item.componentid,
			drawable: item.drawable,
			textureid: item.textureid
		};

		if (slot >= 0 && slot < 42) {
			mappedItems[slot] = mapped;
		} else if (slot >= 100 && slot <= 106) {
			const idx = slot - 100;
			if (idx < clothingLeft.length) clothingLeft[idx] = mapped;
		} else if (slot >= 200 && slot <= 206) {
			const idx = slot - 200;
			if (idx < clothingRight.length) clothingRight[idx] = mapped;
		} else if (slot >= 250 && slot <= 256) {
			const idx = slot - 250;
			if (idx < fastSlotItems.length) fastSlotItems[idx] = mapped;
		}
	});

	inventory.value = mappedItems;
	clothingLeftItems.value = clothingLeft;
	clothingRightItems.value = clothingRight;

	leftSideItems.value = Array(7).fill(null);
	fastSlotItemIds.value = new Set();
	if (playerData.fastSlots) {
		Object.keys(playerData.fastSlots).forEach((key) => {
			const slotNum = parseInt(key);
			const itemId = playerData.fastSlots[key];
			// Check relocated items first
			let item = fastSlotItems.find((i) => i && i.id === itemId);
			// Fallback to main inventory (legacy or edge cases)
			if (!item) item = inventory.value.find((i) => i && i.id === itemId);

			console.log(`[FastSlot] Refresh: Slot ${slotNum} ID ${itemId} -> Item found: ${item ? item.label : 'NO'}`);
			if (item && slotNum < leftSideItems.value.length) {
				leftSideItems.value[slotNum] = item;
				fastSlotItemIds.value.add(item.id);
			}
		});
	}

	isLoading.value = false;

	// Also update secondary inventory if present in the data
	if (data.secondary) {
		console.log('[VUE] updateInventoryData: Found secondary data, updating...', data.secondary);
		const secData = data.secondary;
		updateSecondaryData(secData, secData.type);
	} else {
		console.log('[VUE] updateInventoryData: No secondary data in update');
	}
};

const parseFiniteNumber = (value) => {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

const calculateSecondaryItemsWeight = (items) => {
	if (!Array.isArray(items)) return 0;

	return items.reduce((total, item) => {
		if (!item) return total;

		const weight = parseFiniteNumber(item.weight) ?? 0;
		const quantity = parseFiniteNumber(item.amount ?? item.quantity ?? 1) ?? 1;

		return total + weight * quantity;
	}, 0);
};

const updateSecondaryData = (data, type) => {
	console.log('[VUE] updateSecondaryData called:', { type, itemCount: data.items?.length, data });
	const isPlayerSearch = String(data?.type || '').toLowerCase() === 'player_search';
	const maxWeight = parseFiniteNumber(data.maxWeight ?? data.max_weight);
	const serverCurrentWeight = parseFiniteNumber(data.currentWeight ?? data.current_weight);
	const fallbackCurrentWeight = calculateSecondaryItemsWeight(data.items);

	closetMaxWeight.value = type === 'Armory' ? Infinity : (maxWeight ?? 20);
	closetCurrentWeight.value = serverCurrentWeight === null || (serverCurrentWeight === 0 && fallbackCurrentWeight > 0)
		? fallbackCurrentWeight
		: serverCurrentWeight;

	closetAllowPut.value = data.allowPut !== undefined ? data.allowPut : true;
	closetAllowTake.value = data.allowTake !== undefined ? data.allowTake : true;
	closetAllowRearrange.value = data.allowRearrange !== undefined ? data.allowRearrange : true;

	const slotCount = isPlayerSearch ? 49 : (data.slots || 15);
	const newCloset = Array(slotCount).fill(null);
	if (Array.isArray(data.items)) {
		data.items.forEach(item => {
			if (!item) return;
			const rawSlotIndex = typeof item.slot === 'number' ? item.slot : -1;
			let slotIndex = rawSlotIndex;

			if (isPlayerSearch && rawSlotIndex >= 250 && rawSlotIndex <= 256) {
				slotIndex = 42 + (rawSlotIndex - 250);
			}

			console.log('[VUE] Processing secondary item:', { name: item.name, slot: item.slot, slotIndex });
			if (slotIndex >= 0 && slotIndex < slotCount) {
				const metadata = item.metadata || {};
				if (typeof metadata.durability !== 'number') metadata.durability = 100;

				newCloset[slotIndex] = {
					id: item.id,
					name: item.label || item.name,
					description: item.description,
					image: `/assets/items/${item.name || item.key}.webp`,
					slot: slotIndex,
					realSlot: rawSlotIndex,
					weight: item.weight || 0.1,
					quantity: item.amount || item.quantity,
					isWeapon: (item.name || item.key || '').startsWith('weapon_'),
					key: item.name || item.key,
					metadata: metadata,
					can_use: item.can_use !== false,
					can_remove: item.can_remove !== false
				};
			}
		});
	}
	console.log('[VUE] Secondary closet updated:', newCloset.filter(i => i !== null).length, 'items', 'Slots:', slotCount);
	closet.value = newCloset;
	isClosetLoading.value = false;
};

// --- EVENTS ---
const openInventory = (dataOrJson, showCrafting = false) => {
	let data = dataOrJson;
	if (typeof data === 'string') {
		try { data = JSON.parse(data); } catch (e) { console.error('Failed to parse inv', e); return; }
	}

	let playerData = data;
	let secondaryData = null;

	// Check if data contains player/secondary structure
	if (data.player) {
		playerData = data.player;
		secondaryData = data.secondary;
	}

	primaryIdentifier.value = playerData.identifier || playerData.id || 'player';

	// Reset Secondary State
	closetVisible.value = false;
	currentSecondaryType.value = 'Closet';
	isArmory.value = false;

	craftingMode.value = showCrafting;
	visible.value = true;

	if (playerData.isLoading) {
		isLoading.value = true;
		inventory.value = Array(42).fill(null);
		leftSideItems.value = Array(7).fill(null);
	} else {
		updateInventoryData(data);
	}

	// Handle Secondary Payload
	if (secondaryData) {
		closetVisible.value = true;
		secondaryIdentifier.value = secondaryData.id || secondaryData.identifier;
		console.log('[VUE] openInventory: Set secondaryIdentifier:', secondaryIdentifier.value);

		let type = secondaryData.type || 'Closet';
		if (type.includes('trunk')) type = 'Trunk';
		else if (type.includes('glovebox')) type = 'GloveBox';
		else if (type.includes('chest')) type = 'Chest';

		currentSecondaryType.value = type;
		isArmory.value = (type === 'Armory');

		if (secondaryData.isLoading) {
			isClosetLoading.value = true;
			closet.value = Array(15).fill(null);
		} else {
			updateSecondaryData(secondaryData, currentSecondaryType.value);
		}
	}

	mp.trigger('Clothing:RequestSync');
};

const handleSecondaryInventory = (dataJson, type) => {
	const data = JSON.parse(dataJson);
	secondaryIdentifier.value = data.id || data.identifier;
	console.log('[VUE] handleSecondaryInventory: Set secondaryIdentifier:', secondaryIdentifier.value);
	currentSecondaryType.value = type;
	isArmory.value = type === 'Armory';
	closetVisible.value = true;
	craftingMode.value = false;
	visible.value = true;
	if (data.isLoading) {
		isClosetLoading.value = true;
		closet.value = Array(15).fill(null);
	} else {
		updateSecondaryData(data, type);
	}
};

const closeInventory = () => {
	forceCloseInventory();
	mp.trigger('Inventory:Close');
	emit('request-close');
};

const forceCloseInventory = () => {
	visible.value = false;
	showMenu.value = false;
	showAttachmentsModal.value = false;
	clearSelection();
	isCtrlPressed.value = false;
	isDragging.value = false;
};

const displayItemUsedPopup = (itemLabel, itemImage) => {
	if (usedItemTimeout) clearTimeout(usedItemTimeout);

	usedItemData.value = { label: itemLabel, image: itemImage };
	showItemUsedPopup.value = true;

	usedItemTimeout = setTimeout(() => {
		showItemUsedPopup.value = false;
		usedItemData.value = null;
	}, 3000);
};

// MP Event Listeners
mp.events.add('updateInventory', (dataJson) => updateInventoryData(JSON.parse(dataJson)));
mp.events.add('updateSecondaryInventory', (dataJson, type) => updateSecondaryData(JSON.parse(dataJson), type));
mp.events.add('showSecondaryInventory', (d, t) => handleSecondaryInventory(d, t));
mp.events.add('showFactionArmory', (d) => handleSecondaryInventory(d, 'Armory'));
mp.events.add('showGloveBox', (d) => handleSecondaryInventory(d, 'GloveBox'));
mp.events.add('showTrunk', (d) => handleSecondaryInventory(d, 'Trunk'));
mp.events.add('showChest', (d) => handleSecondaryInventory(d, 'Chest'));
mp.events.add('useItemInSlot', (slotIndex) => {
	const index = parseInt(slotIndex);
	if (index >= 1 && index <= 4) {
		// Show popup if inventory is closed
		if (!visible.value && leftSideItems.value[index]) {
			const item = leftSideItems.value[index];
			displayItemUsedPopup(item.name, item.image);
		}
		mp.trigger('nui:inventory:useItemFromSlot', index);
	}
});
mp.events.add('inventory:showItemUsedPopup', (itemLabel, itemImage) => {
	displayItemUsedPopup(itemLabel, itemImage);
});
mp.events.add('refreshSecondaryInventory', () => {
	if (secondaryIdentifier.value && currentSecondaryType.value) {
		setTimeout(() => {
			mp.trigger('client:refreshSecondary', secondaryIdentifier.value, currentSecondaryType.value);
		}, 100);
	}
});

watch(
	() => props.initialData,
	(data) => {
		if (data == null) return;
		openInventory(data, props.showCrafting);
	},
	{ immediate: true }
);

watch(
	() => props.openNonce,
	() => {
		if (props.initialData == null) return;
		openInventory(props.initialData, props.showCrafting);
	}
);

watch(
	() => props.closeNonce,
	() => {
		forceCloseInventory();
	}
);

const handleInventoryKeyDown = (event) => {
	if (event.key === 'Control') isCtrlPressed.value = true;
	if (event.key === 'Escape' && visible.value) {
		if (showMenu.value) showMenu.value = false;
		else if (selectedSlots.value.length > 0) clearSelection();
		else closeInventory();
	}
};

const handleInventoryKeyUp = (event) => {
	if (event.key === 'Control') isCtrlPressed.value = false;
};

onMounted(() => {
	window.addEventListener('resize', updateDimensions);
	document.addEventListener('click', closeMenu);
	document.addEventListener('keydown', handleInventoryKeyDown);
	document.addEventListener('keyup', handleInventoryKeyUp);

	// Internal close (from server/client script) - No Event Trigger
	window.inventoryApp = {
		openInventory,
		closeInventory: forceCloseInventory,
		updateInventory: updateInventoryData,
		setUndressedSlots,
		showItemUsedPopup: displayItemUsedPopup
	};
});

onUnmounted(() => {
	window.removeEventListener('resize', updateDimensions);
	document.removeEventListener('click', closeMenu);
	document.removeEventListener('keydown', handleInventoryKeyDown);
	document.removeEventListener('keyup', handleInventoryKeyUp);
	if (craftingInterval) clearInterval(craftingInterval);
	if (window.inventoryApp) delete window.inventoryApp;
});
</script>
