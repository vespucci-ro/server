<template>
	<div v-if="visible" class="w-screen h-screen bg-zinc-950/95 flex flex-col fixed top-0 left-0 select-none z-[1000]">
		<div class="w-[10vw] h-[20vw] bg-pink-400 blur-[20vw] absolute top-0 left-1/2 -translate-x-1/2"></div>

		<div class="w-full p-12 h-fit flex flex-row justify-between items-center gap-2">
			<div class="flex flex-row items-center gap-2">
				<div class="flex flex-col">
					<span class="font-montserrat font-bold text-white/50">CLICK DREAPTA PE UN OBIECT</span>
					<span class="font-montserrat font-bold text-white/30">PENTRU A VEDEA INFORMATII</span>
				</div>
				<i class="fa-sharp fa-solid fa-computer-mouse-button-right text-white text-3xl"></i>
			</div>
			<div class="w-[25vw] h-[1.5px] bg-white/10"></div>
			<div class="flex flex-row items-center gap-4">
				<span class="font-montserrat font-bold text-white">GREUTATE</span>
				<div class="relative flex -mb-8 items-center justify-center">
					<ProgressLib
						class=""
						:radius="40"
						:stroke-width="2"
						:arc="180"
						:rotate="90"
						direction="left"
						:color-bg="'#FFFFFF30'"
						:color-fill="'#fd6eff'"
						:current="playerWeightPercent"
						:max="100"
					/>
					<i class="fa-thin fa-backpack text-white absolute text-2xl mb-1"></i>
				</div>
				<div class="flex flex-row items-center gap-1">
					<span class="font-montserrat text-white text-xl">{{ playerCurrentWeight.toFixed(1) }}</span>
					<span class="font-montserrat font-bold font-bold text-white text-xl">/</span>
					<span class="font-montserrat text-white/50 text-sm">{{ playerWeight }} KG</span>
				</div>
			</div>
			<div class="w-[25vw] h-[1.5px] bg-white/10"></div>
			<div class="flex flex-row items-center gap-2">
				<div class="flex flex-col text-end">
					<span class="font-montserrat font-bold text-white/50">APASA ESC</span>
					<span class="font-montserrat font-bold text-white/30">PENTRU A IESI DIN INVENTAR</span>
				</div>
				<div
					class="w-9 h-9 text-black rounded-xl bg-white flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
					@click="closeInventory"
				>
					<span class="font-montserrat font-bold text-md">ESC</span>
				</div>
			</div>
		</div>

		<div class="flex flex-row items-center w-full h-full">
			<!-- FAST ACCESS (Left Side) -->
			<div class="flex flex-row items-center gap-4 px-6">
				<div class="flex flex-col gap-6">
					<fieldset
						v-for="i in fastAccessSlotsCount"
						:key="i"
						class="w-24 h-24 border border-white/30 rounded-sm bg-transparent m-0 p-0 group hover:border-white/50 transition-colors duration-200 relative"
						:draggable="!!leftSideItems[i]?.name"
						@dragstart="startDrag($event, 'leftSideItems', i)"
						@drop="drop('leftSideItems', i)"
						@dragover.prevent
						@contextmenu.prevent="openMenu($event, 'leftSideItems', i)"
					>
						<legend class="px-3 ml-2 text-white/30 text-xs group-hover:text-white/60 transition-colors">
							<span class="font-montserrat font-bold text-white/50">{{ i }}</span>
						</legend>
						<div class="w-full h-full flex items-center justify-center -mt-3">
							<template v-if="leftSideItems[i]">
								<img :src="`/assets/items/${leftSideItems[i].name}.webp`" alt="item" class="w-[70%] h-[70%] mt-3 object-contain" />
								<span class="absolute bottom-1 right-2 text-xs text-white/70 font-bold">x{{ leftSideItems[i].quantity }}</span>
							</template>
						</div>
					</fieldset>
				</div>
				<span class="font-montserrat text-white/30 [writing-mode:vertical-lr] rotate-[360deg]"> ACCESS RAPID </span>
			</div>

			<div class="flex flex-col ml-[15vw] mt-[5vh] h-full w-fit">
				<!-- POCKETS (First 6 Slots of Inventory) -->
				<div class="flex flex-col">
					<span class="font-montserrat font-bold text-white/50">BUZUNARE</span>
					<div class="flex flex-row items-center gap-4">
						<fieldset
							v-for="(slot, i) in 6"
							:key="i"
							class="w-24 h-24 border border-white/30 rounded-sm bg-transparent m-0 p-0 group hover:border-white/50 transition-colors duration-200 relative"
							:draggable="!!inventory[i]?.name"
							@dragstart="startDrag($event, 'inventory', i)"
							@drop="drop('inventory', i)"
							@dragover.prevent
							@contextmenu.prevent="openMenu($event, 'inventory', i)"
						>
							<legend class="px-1 ml-2 text-white/30 text-xs group-hover:text-white/60 transition-colors">
								<i class="fa-solid fa-plus"></i>
							</legend>
							<div class="w-full h-full flex items-center justify-center -mt-3">
								<template v-if="inventory[i] && !isInFastAccess(inventory[i])">
									<img :src="`/assets/items/${inventory[i].name}.webp`" alt="item" class="w-[70%] h-[70%] object-contain" />
									<span class="absolute bottom-1 right-2 text-xs text-white/70 font-bold">x{{ inventory[i].quantity }}</span>
									<!-- Optional Durability Bar -->
									<div v-if="inventory[i].metadata?.durability" class="absolute bottom-1 left-1 w-[80%] h-[2px] bg-gray-700">
										<div class="h-full bg-blue-500" :style="{ width: inventory[i].metadata.durability + '%' }"></div>
									</div>
								</template>
							</div>
						</fieldset>
					</div>
				</div>

				<div class="flex flex-row gap-8 mt-12">
					<!-- BACKPACK (Remaining Inventory) -->
					<div class="flex flex-col">
						<div class="flex flex-row items-center gap-1">
							<span class="font-montserrat font-bold text-white/50">BACKPACK</span>
							<span class="font-montserrat text-xs -mb-1 text-white/50">
								{{ hasBackpack ? 'DISPONIBIL' : 'INDISPONIBIL' }}
							</span>
						</div>
						<div class="relative">
							<div class="grid grid-cols-6 items-center gap-4" :class="{ 'blur-[2px] opacity-50 pointer-events-none': !hasBackpack }">
								<!-- Loop start from index 6 to 35 (30 slots) -->
								<fieldset
									v-for="i in backpackSlots"
									:key="i"
									class="w-24 h-24 border border-white/30 rounded-sm bg-transparent m-0 p-0 group hover:border-white/50 transition-colors duration-200 relative"
									:draggable="!!inventory[i + 5]?.name"
									@dragstart="startDrag($event, 'inventory', i + 5)"
									@drop="drop('inventory', i + 5)"
									@dragover.prevent
									@contextmenu.prevent="openMenu($event, 'inventory', i + 5)"
								>
									<legend class="px-2 ml-2 text-white/30 text-xs group-hover:text-white/60 transition-colors">
										<span class="font-montserrat font-bold text-white/50">{{ i }}</span>
									</legend>
									<div class="w-full h-full flex items-center justify-center -mt-3">
										<template v-if="inventory[i + 5] && !isInFastAccess(inventory[i + 5])">
											<img
												:src="`/assets/items/${inventory[i + 5].name}.webp`"
												alt="item"
												class="w-[70%] h-[70%] object-contain"
											/>
											<span class="absolute bottom-1 right-2 text-xs text-white/70 font-bold"
												>x{{ inventory[i + 5].quantity }}</span
											>
										</template>
									</div>
								</fieldset>
							</div>
							<div v-if="!hasBackpack" class="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center z-10">
								<span class="font-montserrat font-bold text-white text-xl drop-shadow-lg"
									>NU AI <span class="font-montserrat font-bold text-pink-300">RUCSAC</span></span
								>
								<span class="font-montserrat text-white/50 text-sm">ECHIPEAZA UNUL PENTRU SLOTURI EXTRA</span>
							</div>
						</div>
					</div>

					<!-- SECONDARY (Trunk, Closet etc) -->
					<div v-if="secondaryInventoryOpen" class="flex flex-col -mt-[0vh] ml-[3vw]">
						<div class="flex flex-row items-center gap-1">
							<span class="font-montserrat font-bold text-white/50">SECUNDAR</span>
							<span class="text-white/50 font-montserrat">(( {{ secondaryIdentifier || currentSecondaryType }} ))</span>
							<span class="text-white/50 font-montserrat text-sm ml-2">
								{{ closetCurrentWeight.toFixed(1) }} / {{ closetMaxWeight }} KG
							</span>
						</div>
						<div class="relative">
							<div class="grid grid-cols-6 items-center gap-4">
								<!-- Reuse backpackSlots count or closet length -->
								<fieldset
									v-for="(item, index) in closet"
									:key="index"
									class="w-24 h-24 border border-white/30 rounded-sm bg-transparent m-0 p-0 group hover:border-white/50 transition-colors duration-200 relative"
									:draggable="!!item"
									@dragstart="startDrag($event, 'closet', index)"
									@drop="drop('closet', index)"
									@dragover.prevent
									@contextmenu.prevent="openMenu($event, 'closet', index)"
								>
									<legend class="px-2 ml-2 text-white/30 text-xs group-hover:text-white/60 transition-colors">
										<span class="font-montserrat font-bold text-white/50">{{ index + 1 }}</span>
									</legend>
									<div class="w-full h-full flex items-center justify-center -mt-3">
										<template v-if="item">
											<img :src="`/assets/items/${item.name}.webp`" alt="item" class="w-[70%] h-[70%] object-contain" />
											<span class="absolute bottom-1 right-2 text-xs text-white/70 font-bold">x{{ item.quantity }}</span>
										</template>
									</div>
								</fieldset>
							</div>
						</div>
					</div>

					<!-- CLOTHING (Visible when Secondary is closed) -->
					<div v-else class="flex flex-col ml-[3vw] -mt-[12vh]">
						<div class="flex flex-row items-center gap-1 mb-3">
							<span class="font-montserrat font-bold text-white/50">IMBRACAMINTE</span>
						</div>
						<div class="relative">
							<div class="grid grid-cols-2 items-center gap-4">
								<fieldset
									v-for="(item, index) in clothingSlots"
									:key="index"
									class="w-24 h-24 border border-white/30 rounded-sm bg-transparent m-0 p-0 group hover:border-white/50 transition-colors duration-200 cursor-pointer"
									:class="{ 'col-span-1 justify-self-center': index === 0, 'opacity-50': isSlotUndressed(index) }"
									@click="toggleClothingSlot(index)"
								>
									<legend class="px-2 ml-2 text-white/30 text-xs group-hover:text-white/60 transition-colors">
										<span class="font-montserrat font-bold text-white/50">{{ item.name }}</span>
									</legend>

									<div
										class="w-full h-full flex items-center justify-center -mt-1 [&>svg]:w-12 [&>svg]:h-12 [&>svg]:fill-white/80 [&>svg]:stroke-white/80"
									>
										<div class="scale-150 opacity-50" v-html="item.svg"></div>
									</div>
								</fieldset>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="flex flex-row items-center justify-center w-full h-[9vh] gap-4 bg-white/[0.01]">
			<i class="fa-solid fa-arrow-right text-white/50 -mr-4"></i>
			<i class="fas fa-user text-white/50 text-2xl"></i>
			<div class="flex flex-col text-xs">
				<span class="font-montserrat font-bold text-white/50">TRAGE ITEMUL AICI</span>
				<span class="font-montserrat font-bold text-white/50">PENTRU A-IL OFERII CELUI MAI APROPIAT JUCATOR</span>
			</div>
		</div>

		<!-- CONTEXT MENU -->
		<div
			v-if="showMenu"
			class="fixed min-w-[220px] bg-zinc-950/80 border border-white/10 rounded-xl flex flex-col gap-1 p-2 z-[9999] shadow-2xl animate-fade-in"
			:style="{ left: menuLeft + 'px', top: menuTop + 'px' }"
			@click.stop
			@mouseenter="onMenuMouseEnter"
			@mouseleave="onMenuMouseLeave"
		>
			<!-- Header -->
			<div class="flex items-center gap-3 p-2 border-b border-white/5 mb-1 bg-white/5 rounded-lg">
				<div class="relative w-10 h-10 bg-black/20 rounded-md flex items-center justify-center overflow-hidden border border-white/5">
					<img v-if="currentItem" :src="`/assets/items/${currentItem.name}.webp`" class="w-[85%] h-[85%] object-contain drop-shadow-sm" />
				</div>
				<div class="flex flex-col overflow-hidden">
					<span class="text-white font-bold text-sm uppercase tracking-wide truncate block w-full">{{ menuTitle }}</span>
					<span class="text-white/40 text-[10px] font-medium truncate block w-full max-w-[120px]" v-if="menuMode !== 'multi'">
						{{ currentItem?.description || 'No Description' }}
					</span>
				</div>
			</div>

			<!-- Actions -->
			<div class="flex flex-col gap-1 px-1 pb-1">
				<template v-if="menuMode === 'main'">
					<button
						v-if="!isArmory && currentItem?.can_use !== false"
						class="group flex items-center justify-between w-full px-3 py-2 rounded-lg bg-transparent hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200"
						@click="handleAction('use')"
					>
						<div class="flex items-center gap-2">
							<i
								class="fa-solid fa-hand-pointer text-[10px] w-4 text-center opacity-50 group-hover:opacity-100 group-hover:text-pink-400 transition-all"
							></i>
							<span class="font-bold text-xs tracking-wider">USE</span>
						</div>
					</button>

					<button
						v-if="isArmory"
						class="group flex items-center justify-between w-full px-3 py-2 rounded-lg bg-transparent hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200"
						@click="handleAction('take')"
					>
						<div class="flex items-center gap-2">
							<i
								class="fa-solid fa-arrow-right text-[10px] w-4 text-center opacity-50 group-hover:opacity-100 group-hover:text-pink-400 transition-all"
							></i>
							<span class="font-bold text-xs tracking-wider">TAKE</span>
						</div>
					</button>

					<button
						v-if="!isArmory"
						class="group flex items-center justify-between w-full px-3 py-2 rounded-lg bg-transparent hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200"
						@click="handleAction('give')"
					>
						<div class="flex items-center gap-2">
							<i
								class="fa-solid fa-gift text-[10px] w-4 text-center opacity-50 group-hover:opacity-100 group-hover:text-pink-400 transition-all"
							></i>
							<span class="font-bold text-xs tracking-wider">GIVE</span>
						</div>
					</button>

					<button
						v-if="currentItem?.quantity > 1"
						class="group flex items-center justify-between w-full px-3 py-2 rounded-lg bg-transparent hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200"
						@click="handleAction('split')"
					>
						<div class="flex items-center gap-2">
							<i
								class="fa-solid fa-arrows-split-up-and-left text-[10px] w-4 text-center opacity-50 group-hover:opacity-100 group-hover:text-pink-400 transition-all"
							></i>
							<span class="font-bold text-xs tracking-wider">SPLIT</span>
						</div>
					</button>

					<div class="h-px bg-white/5 my-1 mx-2"></div>

					<button
						v-if="!isArmory"
						class="group flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400/70 hover:text-red-400 transition-all duration-200"
						@click="handleAction('drop')"
					>
						<div class="flex items-center gap-2">
							<i class="fa-solid fa-trash text-[10px] w-4 text-center opacity-50 group-hover:opacity-100 transition-all"></i>
							<span class="font-bold text-xs tracking-wider">DROP</span>
						</div>
					</button>
				</template>

				<!-- Sub-menus (Drop/Split etc) -->
				<template v-else-if="['drop', 'split', 'give', 'take'].includes(menuMode)">
					<div class="bg-black/20 p-3 rounded-lg border border-white/5 mt-1">
						<div class="flex justify-between text-white/50 text-[10px] uppercase font-bold mb-3">
							<span>{{ menuMode }} Amount</span>
							<span class="text-pink-400/70">Max: {{ currentItem?.quantity }}</span>
						</div>
						<input
							type="number"
							v-model="actionAmount"
							min="1"
							:max="currentItem?.quantity"
							class="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-white text-center outline-none focus:border-pink-500/50 text-sm font-bold mb-3 transition-colors"
						/>

						<div class="grid grid-cols-2 gap-2">
							<button
								class="py-2 bg-pink-600/20 hover:bg-pink-600/30 text-pink-300 rounded text-[10px] font-bold transition-colors uppercase tracking-wider"
								@click="confirmAction"
							>
								Confirm
							</button>
							<button
								class="py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded text-[10px] font-bold transition-colors uppercase tracking-wider"
								@click="cancelAction"
							>
								Cancel
							</button>
						</div>
					</div>
				</template>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import ProgressLib from '../ProgressLib.vue';

// --- State ---
const visible = ref(false); // Controls visibility if needed, or we rely on parent
const inventory = ref(Array(42).fill(null));
const leftSideItems = ref(Array(6).fill(null)); // Slots 1-5
const closet = ref(Array(20).fill(null));

const playerMoney = ref(0);
const playerWeight = ref(50); // Max Weight
const playerCurrentWeight = ref(0);
const closetMaxWeight = ref(20);
const closetCurrentWeight = ref(0);

const searchQuery = ref('');
const closetVisible = ref(false);
const isArmory = ref(false);
const currentSecondaryType = ref('Closet');
const secondaryIdentifier = ref(null);
const rawSecondaryType = ref('');
const allowPut = ref(true);
const allowTake = ref(true);
const allowRearrange = ref(false);

const fastAccessSlotsCount = ref(5);
const pocketsCount = ref(6);
const backpackSlots = ref(30);

// Drag & Drop
const isDragging = ref(false);
const dragData = ref(null);

// Context Menu
const showMenu = ref(false);
const menuLeft = ref(0);
const menuTop = ref(0);
const menuMode = ref('main'); // main, drop, give, split, multi
const currentSlot = ref(null); // [container, index]
const actionAmount = ref(1);
const selectedSlots = ref([]);
const isCtrlPressed = ref(false);
const hasEnteredMenu = ref(false);

// Clothing
const undressedSlots = ref(new Set());

// Reordered according to Head -> Toe
// 1. Mask (Top, single)
// 2. Pairs: Hat/Glasses -> Earrings/Hoodie -> TShirt/Accessory -> Watch/Mijlocuri -> Pants/Shoes
let clothingSlots = ref([
	{
		name: 'Masti', // 1. HEAD (FACE) - Top Row Center
		svg: `<svg width="26" height="19" viewBox="0 0 26 19" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 6C15.5 6 14.5 6.5 14 8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M3 1C2.46957 1 1.96086 1.21071 1.58579 1.58579C1.21071 1.96086 1 2.46957 1 3V7C1 8.32608 1.52678 9.59785 2.46447 10.5355C3.40215 11.4732 4.67392 12 6 12C7.84771 12.0688 9.61454 12.7756 11 14C12.3855 12.7756 14.1523 12.0688 16 12C17.3261 12 18.5979 11.4732 19.5355 10.5355C20.4732 9.59785 21 8.32608 21 7V3C21 2.46957 20.7893 1.96086 20.4142 1.58579C20.0391 1.21071 19.5304 1 19 1H16C14.1523 1.06882 12.3855 1.77556 11 3C9.61454 1.77556 7.84771 1.06882 6 1H3Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5 6C6.5 6 7.5 6.5 8 8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 1,
		type: 'component',
		side: 'left' // Mask
	},
	{
		name: 'Sapca', // 2. HEAD (TOP)
		svg: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M13.4998 2.06236e-07C13.8727 1.81049e-05 14.2322 0.13892 14.5082 0.389619C14.7842 0.640318 14.957 0.98484 14.9928 1.356L14.9998 1.5V1.582C16.4321 2.16136 17.6659 3.14306 18.5523 4.4085C19.4387 5.67394 19.9397 7.16898 19.9948 8.713L19.9998 9V11C19.9998 11.2479 19.9077 11.487 19.7414 11.6708C19.5751 11.8547 19.3465 11.9702 19.0998 11.995C18.4771 12.0577 17.8671 12.1043 17.2698 12.135C14.4148 14.889 12.1618 16 9.93879 16C8.79479 16 7.74079 15.704 6.72279 15.307C6.20505 15.1 5.69319 14.8786 5.18779 14.643L4.12779 14.154L3.59479 13.914C2.95779 13.631 2.54679 13.578 2.26679 13.584L2.11479 13.591L1.61279 13.653C1.53971 13.6607 1.46627 13.6644 1.39279 13.664C1.18811 13.6658 0.985179 13.6263 0.796159 13.5477C0.607138 13.4692 0.435925 13.3533 0.292789 13.207C0.199794 13.114 0.126064 13.0035 0.0758224 12.882C0.025581 12.7604 -0.000184786 12.6301 9.97563e-07 12.4986C0.000186781 12.3671 0.0263205 12.2368 0.0769051 12.1154C0.12749 11.994 0.201531 11.8838 0.294789 11.791L0.386789 11.711L4.00179 8.899C4.02786 6.83776 4.84859 4.86615 6.29284 3.39525C7.73708 1.92436 9.69337 1.06774 11.7538 1.004L12.0848 1C12.1882 0.707422 12.3799 0.454129 12.6333 0.275028C12.8867 0.095928 13.1895 -0.00016248 13.4998 2.06236e-07ZM5.49979 10.266L3.56279 11.774C3.82012 11.848 4.10112 11.952 4.40579 12.086L4.83879 12.281L6.38779 12.992C6.74879 13.155 7.09779 13.306 7.44879 13.443C8.35279 13.796 9.14379 14 9.93779 14C11.0818 14 12.4158 13.573 14.2298 12.148C11.5258 12.018 8.93279 11.492 6.07579 10.476L5.49979 10.266ZM15.4298 4.076C15.6118 4.526 15.7708 5.001 15.9028 5.49C16.2878 6.918 16.4568 8.553 16.2028 10.174C16.8025 10.1603 17.4017 10.1303 17.9998 10.084V9C17.9998 8.03306 17.7661 7.08044 17.3186 6.22326C16.8712 5.36609 16.2232 4.62877 15.4298 4.076ZM11.9998 3C10.5244 2.99987 9.10071 3.54334 8.00071 4.52657C6.90071 5.5098 6.20154 6.86385 6.03679 8.33C8.93879 9.432 11.5008 9.998 14.1778 10.143C14.4458 8.773 14.3248 7.32 13.9718 6.01C13.6278 4.732 13.0888 3.679 12.5748 3.027C12.3837 3.00881 12.1918 2.9998 11.9998 3Z" fill="white"/>
        </svg>`,
		id: 0,
		type: 'prop',
		side: 'right' // Hat
	},
	{
		name: 'Ochelari', // 2. HEAD (EYES)
		svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2.99997 10C2.75997 10 2.54997 10.09 2.40997 10.25C2.26997 10.4 2.20997 10.62 2.23997 10.86L2.73997 13.85C2.81997 14.5 3.39997 15 3.99997 15H6.99997C7.63997 15 8.35997 14.44 8.49997 13.82L9.55997 10.63C9.59997 10.5 9.56997 10.31 9.49997 10.19C9.38997 10.07 9.21997 10 8.99997 10H2.99997ZM6.99997 17H3.99997C2.37997 17 0.959971 15.74 0.759971 14.14L0.259971 11.15C0.149971 10.3 0.389971 9.5 0.909971 8.92C1.42997 8.34 2.18997 8 2.99997 8H8.99997C9.82997 8 10.58 8.35 11.06 8.96C11.17 9.11 11.27 9.27 11.35 9.45C11.78 9.36 12.22 9.36 12.64 9.45C12.72 9.27 12.82 9.11 12.94 8.96C13.41 8.35 14.16 8 15 8H21C21.81 8 22.57 8.34 23.09 8.92C23.6 9.5 23.84 10.3 23.74 11.11L23.23 14.18C23.04 15.74 21.61 17 20 17H17C15.44 17 13.92 15.81 13.54 14.3L12.64 11.59C12.26 11.31 11.73 11.31 11.35 11.59L10.43 14.37C10.07 15.82 8.55997 17 6.99997 17ZM15 10C14.78 10 14.61 10.07 14.5 10.19C14.42 10.31 14.4 10.5 14.45 10.7L15.46 13.75C15.64 14.44 16.36 15 17 15H20C20.59 15 21.18 14.5 21.25 13.89L21.76 10.82C21.79 10.62 21.73 10.4 21.59 10.25C21.5153 10.1684 21.424 10.1039 21.3222 10.0607C21.2204 10.0176 21.1105 9.99687 21 10H15Z" fill="white"/>
        </svg>`,
		id: 1,
		type: 'prop',
		side: 'right' // Glasses
	},
	{
		name: 'Cercei', // 3. HEAD (EARS)
		svg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M11.5438 1.05C11.1594 1.05938 10.7438 1.20938 10.3313 1.51875L10.6688 1.96875C11.1188 1.63125 11.4969 1.56875 11.7906 1.63438C12.0813 1.7 12.3094 1.9 12.4313 2.17188C12.6781 2.71563 12.5375 3.525 11.3969 3.98125L11.2188 4.05313V5.4625H11.7813V4.425C12.9906 3.85313 13.3063 2.73438 12.9438 1.94063C12.7531 1.52188 12.3875 1.19063 11.9125 1.08438C11.7938 1.05938 11.6719 1.04688 11.5438 1.05ZM4.54376 1.05125C4.15938 1.06125 3.74376 1.20969 3.33126 1.51875L3.66876 1.96875C4.11876 1.63094 4.49688 1.56969 4.79063 1.63531C5.08126 1.70094 5.30938 1.90125 5.43126 2.1725C5.67813 2.71531 5.53751 3.525 4.39688 3.98125L4.21876 4.05313V5.4625H4.78126V4.425C5.99063 3.85313 6.30626 2.73438 5.94376 1.94C5.75313 1.52375 5.38751 1.19281 4.91251 1.08656C4.79376 1.06 4.67188 1.04781 4.54376 1.05125ZM2.78126 6.025V6.9625H6.21876V6.025H2.78126ZM9.78126 6.025V6.9625H13.2188V6.025H9.78126ZM3.91563 7.525L2.17813 9.69688L4.50001 15.5L6.82188 9.69688L5.08438 7.525H3.91563ZM10.9156 7.525L9.17813 9.69688L11.5 15.5L13.8219 9.69688L12.0844 7.525H10.9156ZM4.21876 8.04375V9.025L3.23751 9.26875L4.21876 8.04375ZM4.78126 8.04375L5.75938 9.26875L4.78126 9.025V8.04375ZM11.2188 8.04375V9.025L10.2375 9.26875L11.2188 8.04375ZM11.7813 8.04375L12.7594 9.26875L11.7813 9.025V8.04375ZM4.21876 9.60313V13.2844L2.88126 9.9375L4.21876 9.60313ZM4.78126 9.60313L6.11876 9.9375L4.78126 13.2844V9.60313ZM11.2188 9.60313V13.2844L9.88126 9.9375L11.2188 9.60313ZM11.7813 9.60313L13.1188 9.9375L11.7813 13.2844V9.60313Z" fill="white"/>
        </svg>`,
		id: 2,
		type: 'prop',
		side: 'right' // Ears
	},
	{
		name: 'Hanorac', // 3. TORSO (OUTER)
		svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18.5 11V18.5M18.5 18.5V22H5.5V18.5M18.5 18.5H22V11C22 9.5 21 7.75 19.5 6.5C18 5.25 16 5 16 5L12 9M5.5 18.5H2V11C2 9.5 3 7.75 4.5 6.5C6 5.25 8 5 8 5L12 9M5.5 18.5V11M12 9V13.5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M4.5 6.5C6 5.25 8 5 8 5L12 9L16 5C16 5 18 5.25 19.5 6.5L20.5 4.25L19.5 2H4.5L3.5 4.25L4.5 6.5Z" fill="white" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 11,
		type: 'component',
		side: 'left' // Top
	},
	{
		name: 'Tricou', // 4. TORSO (INNER)
		svg: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.1278 2.46L14.7478 1C14.7478 2.06087 14.3264 3.07828 13.5763 3.82843C12.8261 4.57857 11.8087 5 10.7478 5C9.68698 5 8.66956 4.57857 7.91942 3.82843C7.16927 3.07828 6.74784 2.06087 6.74784 1L2.36784 2.46C1.91523 2.61079 1.53142 2.91842 1.2857 3.32734C1.03997 3.73627 0.948521 4.21956 1.02784 4.69L1.60784 8.16C1.64592 8.39491 1.76652 8.60855 1.94798 8.76251C2.12944 8.91648 2.35987 9.00069 2.59784 9H4.74784V19C4.74784 20.1 5.64784 21 6.74784 21H14.7478C15.2783 21 15.787 20.7893 16.1621 20.4142C16.5371 20.0391 16.7478 19.5304 16.7478 19V9H18.8978C19.1358 9.00069 19.3662 8.91648 19.5477 8.76251C19.7292 8.60855 19.8498 8.39491 19.8878 8.16L20.4678 4.69C20.5472 4.21956 20.4557 3.73627 20.21 3.32734C19.9643 2.91842 19.5805 2.61079 19.1278 2.46Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 8,
		type: 'component',
		side: 'left' // Undershirt (Guess)
	},
	{
		name: 'Accesori', // 4. ARMS/HANDS
		svg: `<svg width="22" height="14" viewBox="0 0 22 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8.75025 4.25222C7.75025 3.25222 4.77125 0.529219 3.41025 0.764219C-0.13675 1.37722 -0.13675 12.1272 3.41025 12.7402C4.77125 12.9752 7.75025 10.2532 8.75025 9.25222M12.7502 4.25222C13.7502 3.25222 16.7293 0.529219 18.0903 0.764219C21.6372 1.37722 21.6372 12.1272 18.0903 12.7402C16.7293 12.9752 13.7502 10.2532 12.7502 9.25222" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M7.75024 6.75221H6.75024M14.7502 6.75221H13.7502M8.25024 6.75221C8.25024 4.65321 8.87224 3.75221 10.7502 3.75221C12.4992 3.75221 13.2502 4.49821 13.2502 6.75221C13.2502 8.85121 12.6282 9.75221 10.7502 9.75221C8.87224 9.75221 8.25024 8.85121 8.25024 6.75221Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 5,
		type: 'component',
		side: 'right' // Bag? Or maybe gloves?
	},
	{
		name: 'Ceas', // 5. WRIST
		svg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10.5 3.5H5.5C4.39543 3.5 3.5 4.39543 3.5 5.5V10.5C3.5 11.6046 4.39543 12.5 5.5 12.5H10.5C11.6046 12.5 12.5 11.6046 12.5 10.5V5.5C12.5 4.39543 11.6046 3.5 10.5 3.5Z" stroke="white" stroke-linejoin="round"/>
        <path d="M5.5 3.5V1.25C5.5 1.1837 5.52634 1.12011 5.57322 1.07322C5.62011 1.02634 5.6837 1 5.75 1H10.25C10.3163 1 10.3799 1.02634 10.4268 1.07322C10.4737 1.12011 10.5 1.1837 10.5 1.25V3.5M10.5 12.5V14.75C10.5 14.8163 10.4737 14.8799 10.4268 14.9268C10.3799 14.9737 10.3163 15 10.25 15H5.75C5.6837 15 5.62011 14.9737 5.57322 14.9268C5.52634 14.8799 5.5 14.8163 5.5 14.75V12.5" stroke="white" stroke-linejoin="round"/>
        </svg>`,
		id: 6,
		type: 'prop',
		side: 'right' // Watch
	},
	{
		name: 'Mijlocuri', // 5. WAIST/MIDDLE
		svg: `<svg width="22" height="14" viewBox="0 0 22 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8.75025 4.25222C7.75025 3.25222 4.77125 0.529219 3.41025 0.764219C-0.13675 1.37722 -0.13675 12.1272 3.41025 12.7402C4.77125 12.9752 7.75025 10.2532 8.75025 9.25222M12.7502 4.25222C13.7502 3.25222 16.7293 0.529219 18.0903 0.764219C21.6372 1.37722 21.6372 12.1272 18.0903 12.7402C16.7293 12.9752 13.7502 10.2532 12.7502 9.25222" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M7.75024 6.75221H6.75024M14.7502 6.75221H13.7502M8.25024 6.75221C8.25024 4.65321 8.87224 3.75221 10.7502 3.75221C12.4992 3.75221 13.2502 4.49821 13.2502 6.75221C13.2502 8.85121 12.6282 9.75221 10.7502 9.75221C8.87224 9.75221 8.25024 8.85121 8.25024 6.75221Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 7,
		type: 'component',
		side: 'left' // Accessories?
	},
	{
		name: 'Pantaloni', // 6. LEGS
		svg: `<svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M11.743 11.7662L10.368 0.76625C10.3415 0.554688 10.2387 0.360082 10.0788 0.218988C9.91899 0.0778943 9.71312 2.20924e-05 9.49991 0H2.24991C2.03669 2.20924e-05 1.83082 0.0778943 1.67097 0.218988C1.51112 0.360082 1.40828 0.554688 1.38178 0.76625L0.00678443 11.7662C-0.00863699 11.8894 0.00230298 12.0144 0.0388784 12.1329C0.0754539 12.2515 0.136828 12.3609 0.218928 12.454C0.301028 12.547 0.401977 12.6215 0.515074 12.6725C0.62817 12.7236 0.750829 12.75 0.874909 12.75H3.41803C3.61267 12.75 3.80175 12.6851 3.95536 12.5655C4.10897 12.446 4.21833 12.2787 4.26616 12.09L5.87491 5.875L7.48303 12.09C7.53089 12.2788 7.64035 12.4462 7.79408 12.5657C7.94782 12.6853 8.13704 12.7501 8.33178 12.75H10.8749C10.999 12.75 11.1216 12.7236 11.2347 12.6725C11.3478 12.6215 11.4488 12.547 11.5309 12.454C11.613 12.3609 11.6744 12.2515 11.7109 12.1329C11.7475 12.0144 11.7585 11.8894 11.743 11.7662ZM10.0762 4.47875C9.63375 4.41518 9.22256 4.214 8.90085 3.90373C8.57913 3.59346 8.36321 3.18982 8.28366 2.75H9.86053L10.0762 4.47875ZM2.24991 0.75H9.49991C9.53052 0.74976 9.56016 0.760764 9.5832 0.780924C9.60624 0.801084 9.62108 0.829 9.62491 0.859375L9.76678 2H1.98303L2.12491 0.859375C2.12874 0.829 2.14358 0.801084 2.16662 0.780924C2.18966 0.760764 2.21929 0.74976 2.24991 0.75ZM1.88928 2.75H3.46616C3.38661 3.18982 3.17069 3.59346 2.84897 3.90373C2.52726 4.214 2.11607 4.41518 1.67366 4.47875L1.88928 2.75ZM3.53928 11.9056C3.53247 11.9326 3.51684 11.9565 3.49487 11.9736C3.47291 11.9907 3.44587 12 3.41803 12H0.874909C0.857093 12.0001 0.839452 11.9965 0.823169 11.9892C0.806887 11.982 0.79234 11.9714 0.780502 11.958C0.768665 11.9447 0.759812 11.929 0.754535 11.912C0.749259 11.895 0.747682 11.8771 0.749909 11.8594L1.57803 5.24188C2.23848 5.1942 2.86231 4.92035 3.34444 4.46646C3.82656 4.01257 4.13752 3.40637 4.22491 2.75H5.49991V4.3275L3.53928 11.9056ZM10.9687 11.9575C10.9569 11.9708 10.9425 11.9815 10.9264 11.9888C10.9102 11.9962 10.8927 12 10.8749 12H8.33178C8.30342 12 8.27591 11.9903 8.25376 11.9726C8.23161 11.9549 8.21615 11.9302 8.20991 11.9025L6.24991 4.3275V2.75H7.52491C7.6123 3.40637 7.92326 4.01257 8.40538 4.46646C8.88751 4.92035 9.51134 5.1942 10.1718 5.24188L10.9999 11.8594C11.002 11.877 11.0002 11.8949 10.9949 11.9118C10.9895 11.9287 10.9805 11.9443 10.9687 11.9575Z" fill="white"/>
        </svg>`,
		id: 4,
		type: 'component',
		side: 'left' // Legs
	},
	{
		name: 'Adidasi', // 6. FEET
		svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.101 18H7.96301C5.02901 18 3.56301 18 2.66801 16.883C0.971008 14.763 2.90501 9.123 4.07601 7C4.47301 9.4 8.56201 9.333 10.051 9C9.05901 7.001 10.383 6.334 11.045 6H11.047C14 9.5 20.315 11.404 21.862 15.219C22.531 16.867 20.625 18 19.101 18Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M2 14C6.165 15.43 8.731 15.844 12.022 14.804C13.019 14.489 13.517 14.331 13.828 14.352C14.138 14.374 14.773 14.669 16.041 15.261C17.624 15.999 19.797 16.424 22 15.358" stroke="white" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M13.5 9.5L15 8M15.5 11L17 9.5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
		id: 6,
		type: 'component',
		side: 'left' // Shoes
	}
]);

const hasBackpack = computed(() => {
	// Check if backpack slot (usually data) is filled or if inventory size > pocket size might be an indicator
	// But for this UI variable, let's assume it's true if we have a bag item or simply hardcode true if not driven by data
	// The previous code had it as a ref(true). Let's keep it ref for now, or derive from inventory size?
	// Let's derive it: if inventory length > 6 (pockets), we have a backpack? logic says yes.
	return true;
});

// --- Computed ---

const playerWeightPercent = computed(() => {
	if (playerWeight.value <= 0) return 0;
	const pct = (playerCurrentWeight.value / playerWeight.value) * 100;
	return Math.min(pct, 100);
});

const closetWeightPercent = computed(() => {
	if (closetMaxWeight.value <= 0) return 0;
	const pct = (closetCurrentWeight.value / closetMaxWeight.value) * 100;
	return Math.min(pct, 100);
});

const secondaryInventoryOpen = computed(() => closetVisible.value);

const currentItem = computed(() => {
	if (!currentSlot.value) return null;
	const [container, index] = currentSlot.value;
	if (container === 'inventory') return inventory.value[index];
	if (container === 'closet') return closet.value[index];
	if (container === 'leftSideItems') return leftSideItems.value[index];
	return null;
});

const selectedItemsCount = computed(() => selectedSlots.value.length);

const menuTitle = computed(() => {
	if (menuMode.value === 'multi') return `${selectedItemsCount.value} SELECTED`;
	return currentItem.value?.label || currentItem.value?.name || '';
});

// --- Functions ---

function isInFastAccess(item) {
	if (!item) return false;
	return leftSideItems.value.some((fastItem) => fastItem && fastItem.id === item.id);
}

function formatMoney(amount) {
	return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function updateWeights() {
	playerCurrentWeight.value = inventory.value.reduce((acc, item) => acc + (item ? item.weight * item.quantity : 0), 0);
	closetCurrentWeight.value = closet.value.reduce((acc, item) => acc + (item ? item.weight * item.quantity : 0), 0);
}

// Open / Update / Close
function openInventory(data) {
	visible.value = true;
	if (window.mp) window.mp.trigger('Clothing:RequestSync'); // Request sync on open
	const playerData = data.player || data;

	// Setup Player Inv
	if (playerData.items) {
		inventory.value = [...playerData.items];
		while (inventory.value.length < 30) inventory.value.push(null); // Ensure min size
	}

	// Setup Money
	if (playerData.money !== undefined) playerMoney.value = playerData.money;

	// Setup Fast Slots
	if (playerData.fastSlots) {
		leftSideItems.value = Array(6).fill(null);
		Object.keys(playerData.fastSlots).forEach((key) => {
			const slotNum = parseInt(key);
			const itemId = playerData.fastSlots[key];
			const item = inventory.value.find((i) => i && i.id === itemId);
			if (item) leftSideItems.value[slotNum] = item;
		});
	}

	playerWeight.value = playerData.maxWeight || 50;

	// Setup Secondary
	if (data.secondary) {
		closetVisible.value = true;
		closet.value = [...data.secondary.items];
		closetMaxWeight.value = data.secondary.maxWeight;

		if (data.secondary.type === 'vehicle_trunk') currentSecondaryType.value = 'Trunk';
		else if (data.secondary.type === 'vehicle_glovebox') currentSecondaryType.value = 'Glovebox';
		else currentSecondaryType.value = 'Storage';

		rawSecondaryType.value = data.secondary.type;
		secondaryIdentifier.value = data.secondary.id;
		allowPut.value = data.secondary.allowPut ?? true;
		allowTake.value = data.secondary.allowTake ?? true;
		allowRearrange.value = data.secondary.allowRearrange ?? false;

		const maxSlots = 30;
		const targetSlots = Math.min(data.secondary.slots || 20, maxSlots);
		while (closet.value.length < targetSlots) closet.value.push(null);
		if (closet.value.length > maxSlots) closet.value = closet.value.slice(0, maxSlots);
	} else {
		closetVisible.value = false;
		closet.value = [];
	}
	updateWeights();
}

function closeInventory() {
	visible.value = false;
	showMenu.value = false;
	if (window.mp) window.mp.trigger('Inventory:Close');
}

function updateInventory(data) {
	// Same logic as open but doesn't set visible=true
	const playerData = data.player || data;
	if (playerData.items) {
		inventory.value = [...playerData.items];
		while (inventory.value.length < 30) inventory.value.push(null);
	}
	if (playerData.fastSlots) {
		leftSideItems.value = Array(6).fill(null);
		Object.keys(playerData.fastSlots).forEach((key) => {
			const slotNum = parseInt(key);
			const itemId = playerData.fastSlots[key];
			const item = inventory.value.find((i) => i && i.id === itemId);
			if (item) leftSideItems.value[slotNum] = item;
		});
	}
	playerWeight.value = playerData.maxWeight || 50;
	if (playerData.money !== undefined) playerMoney.value = playerData.money;

	if (data.secondary) {
		closet.value = [...data.secondary.items];
		closetMaxWeight.value = data.secondary.maxWeight;

		if (data.secondary.allowPut !== undefined) allowPut.value = data.secondary.allowPut;
		if (data.secondary.allowTake !== undefined) allowTake.value = data.secondary.allowTake;
		if (data.secondary.allowRearrange !== undefined) allowRearrange.value = data.secondary.allowRearrange;

		const maxSlots = 30;
		const targetSlots = Math.min(data.secondary.slots || 20, maxSlots);
		while (closet.value.length < targetSlots) closet.value.push(null);
		if (closet.value.length > maxSlots) closet.value = closet.value.slice(0, maxSlots);
	}
	updateWeights();
}

// Interaction
function openMenu(event, container, index) {
	const item = container === 'inventory' ? inventory.value[index] : container === 'closet' ? closet.value[index] : leftSideItems.value[index];

	if (!item) return;

	// Reset menu state
	menuMode.value = 'main';
	actionAmount.value = 1;
	currentSlot.value = [container, index];

	// Calc Position
	menuLeft.value = event.clientX;
	menuTop.value = event.clientY;

	// Boundary check
	if (menuLeft.value + 200 > window.innerWidth) menuLeft.value -= 200;
	if (menuTop.value + 300 > window.innerHeight) menuTop.value -= 300;

	showMenu.value = true;
	hasEnteredMenu.value = false;
}

function onMenuMouseEnter() {
	hasEnteredMenu.value = true;
}

function onMenuMouseLeave() {
	if (hasEnteredMenu.value) {
		showMenu.value = false;
	}
}

function handleAction(action) {
	if (['use', 'attachments'].includes(action)) {
		if (action === 'use') {
			if (window.mp) window.mp.trigger('Inventory:UseItem', currentItem.value.id);
			showMenu.value = false;
		}
		// Handle attachments logic if needed
	} else {
		menuMode.value = action;
	}
}

function confirmAction() {
	if (!currentItem.value || !window.mp) return;
	const id = currentItem.value.id;
	const amt = parseInt(actionAmount.value);

	switch (menuMode.value) {
		case 'drop':
			window.mp.trigger('Inventory:DropItem', id, amt);
			break;
		case 'give':
			window.mp.trigger('Inventory:GiveItem', id, amt);
			break;
		case 'split':
			window.mp.trigger('Inventory:SplitItem', id, amt);
			break;
		case 'take':
			window.mp.trigger('Inventory:TakeItem', id, amt);
			break;
	}
	showMenu.value = false;
}

function cancelAction() {
	menuMode.value = 'main';
}

// Drag & Drop
function startDrag(event, container, index) {
	isDragging.value = true;
	dragData.value = { container, index };
}

function drop(container, index) {
	isDragging.value = false;
	if (!dragData.value) return;

	const { container: fromContainer, index: fromIndex } = dragData.value;
	dragData.value = null;

	if (fromContainer === container && fromIndex === index) return;

	if (!window.mp) return;

	// Logic from old script adapted
	if (container === 'inventory' && fromContainer === 'inventory') {
		window.mp.trigger('Inventory:MoveItem', fromIndex, index);
	} else if (container === 'leftSideItems') {
		// Assign to fast slot
		const item = fromContainer === 'inventory' ? inventory.value[fromIndex] : leftSideItems.value[fromIndex];
		if (item) {
			window.mp.trigger('Inventory:UpdateFastSlot', index, item.id);
			if (fromContainer === 'leftSideItems' && fromIndex !== index) {
				window.mp.trigger('Inventory:UpdateFastSlot', fromIndex, null);
			}
		}
	} else if (fromContainer === 'leftSideItems' && container === 'inventory') {
		// Remove from fast slot
		window.mp.trigger('Inventory:UpdateFastSlot', fromIndex, null);
	} else if (container === 'closet' && fromContainer === 'inventory') {
		if (!allowPut.value) return;
		const item = inventory.value[fromIndex];
		window.mp.trigger('Inventory:TransferItem', 'player', '', fromIndex, rawSecondaryType.value, secondaryIdentifier.value, index, item.quantity);
	} else if (container === 'inventory' && fromContainer === 'closet') {
		if (!allowTake.value) return;
		const item = closet.value[fromIndex];
		window.mp.trigger('Inventory:TransferItem', rawSecondaryType.value, secondaryIdentifier.value, fromIndex, 'player', '', index, item.quantity);
	} else if (container === 'closet' && fromContainer === 'closet') {
		if (!allowRearrange.value) return;
		const item = closet.value[fromIndex];
		if (!item) return;
		window.mp.trigger(
			'Inventory:TransferItem',
			rawSecondaryType.value,
			secondaryIdentifier.value,
			fromIndex,
			rawSecondaryType.value,
			secondaryIdentifier.value,
			index,
			item.quantity
		);
	}
}

// Clothing
function toggleClothingSlot(index) {
	const slot = clothingSlots.value[index];
	// Immediate feedback (optimistic)
	const key = `${slot.type}-${slot.id}`;

	if (undressedSlots.value.has(key)) undressedSlots.value.delete(key);
	else undressedSlots.value.add(key);

	if (window.mp) window.mp.trigger('Clothing:ToggleSlot', slot.type, slot.id);
}

function isSlotUndressed(index) {
	const slot = clothingSlots.value[index];
	const key = `${slot.type}-${slot.id}`;
	return undressedSlots.value.has(key);
}

function setUndressedSlots(keys) {
	undressedSlots.value = new Set(keys);
}

// Selection
function toggleSlotSelection(container, index, event) {
	if (!event.ctrlKey) return;
	// ... logic for multi select ...
}

onMounted(() => {
	window.addEventListener('keyup', (e) => {
		if (e.key === 'Escape') closeInventory();
	});

	window.inventoryApp = { openInventory, closeInventory, updateInventory, setUndressedSlots };
});

onUnmounted(() => {
	if (window.inventoryApp) delete window.inventoryApp;
});
</script>

<style>
@keyframes fade-in {
	from {
		opacity: 0;
		transform: scale(0.95);
	}

	to {
		opacity: 1;
		transform: scale(1);
	}
}

.animate-fade-in {
	animation: fade-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
