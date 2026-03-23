<template>
	<!-- Root Container with Transition -->
	<img v-if="visible" :src="`assets/characters/bg.webp`" alt="BG"
		class="absolute top-0 left-0 w-full h-full object-cover" />
	<img v-if="visible" :src="`assets/characters/bg.webp`" alt="BG"
		class="absolute top-0 left-0 w-full h-full object-cover scale-x-[-1]" />
	<Transition name="inventory-fade">
		<div v-if="visible"
			class="absolute top-0 left-0 w-full h-full items-center justify-center flex overflow-hidden select-none z-[1000]">

			<!-- Background Images -->


			<!-- Main Interface -->
			<div class="relative w-[147vh] h-[82vh] flex-col flex z-[1001]">

				<!-- Top Header -->
				<div class="Top relative">
					<!-- Decorative SVG Line -->
					<svg class="absolute ml-[-2vh]" width="473" height="257" viewBox="0 0 473 257" fill="none"
						xmlns="http://www.w3.org/2000/svg">
						<path
							d="M-46 -197V256M-23.5 -197V256M-0.5 -197V256M22 -197V256M44.5 -197V256M67 -197V256M90 -197V256M112.5 -197V256M135.5 -197V256M158 -197V256M181 -197V256M203.5 -197V256M226 -197V256M248.5 -197V256M271.5 -197V256M294 -197V256M316.5 -197V256M339 -197V256M362 -197V256M384.5 -197V256M407.5 -197V256M430 -197V256M452.5 -197V256M475 -197V256M498 -197V256M520.5 -197V256M-45.25 256.5L520.75 256.5M-45.25 233.5L520.75 233.5M-45.25 211.5L520.75 211.5M-45.25 188.5L520.75 188.5M-45.25 165.5L520.75 165.5M-45.25 142.5L520.75 142.5M-45.25 120.5L520.75 120.5M-45.25 97.5L520.75 97.5M-45.25 75.5L520.75 75.5M-45.25 52.5L520.75 52.5M-45.25 29.5L520.75 29.5M-45.25 7.50003L520.75 7.50002M-45.25 -15.5L520.75 -15.5M-45.25 -38.5L520.75 -38.5M-45.25 -60.5L520.75 -60.5M-45.25 -83.5L520.75 -83.5M-45.25 -106.5L520.75 -106.5M-45.25 -128.5L520.75 -128.5M-45.25 -151.5L520.75 -151.5M-45.25 -174.5L520.75 -174.5M-45.25 -196.5L520.75 -196.5"
							stroke="url(#paint0_radial_697_962)" />
						<defs>
							<radialGradient id="paint0_radial_697_962" cx="0" cy="0" r="1"
								gradientUnits="userSpaceOnUse"
								gradientTransform="translate(237.375 -4.15084e-06) rotate(90) scale(256.5 376.227)">
								<stop stop-color="white" stop-opacity="0.31" />
								<stop offset="0.615385" stop-color="#999999" stop-opacity="0" />
							</radialGradient>
						</defs>
					</svg>

					<div class="left">
						<svg width="20" height="38" viewBox="0 0 23 42" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path d="M18 1L3 1C1.89543 1 1 1.89543 1 3L1 38" stroke="white" stroke-opacity="0.24" />
							<rect width="2" height="2" transform="matrix(0 1 1 0 21 0)" fill="white" />
							<rect width="2" height="2" transform="matrix(0 1 1 0 0 40)" fill="white" />
						</svg>
						<span class="server-name">VESPUCCI <span>INVENTORY</span></span>
						<div class="description">
							<i class="fa-solid fa-square-info"></i>
							<span>Manage your items, equipment, and storage efficiently.</span>
						</div>
					</div>
					<div class="right">
						<div class="money-container">
							<span>$</span>
							<span class="money">{{ formatMoney(playerMoney) }}</span>
						</div>
						<div class="box" @click="closeInventory"><i class="fa-solid fa-x"></i></div>
					</div>
				</div>

				<div class="horizontal-line"></div>

				<div class="inventory-data">
					<!-- Left Column: Player Inventory -->
					<div class="player-inventory">
						<div class="header">
							<div class="header-text">
								<div class="box"><i class="fa-solid fa-backpack"></i></div>
								<span>Backpack</span>
							</div>
							<div class="relative">
								<svg width="65" height="65" viewBox="0 0 60 35">
									<path d="M 5 30 A 25 25 0 0 1 55 30" fill="none" stroke="#FF21E120"
										stroke-width="6" />
									<path d="M 5 30 A 25 25 0 0 1 55 30" fill="none" stroke="#FF72EC" stroke-width="6"
										:stroke-dasharray="circumference"
										:stroke-dashoffset="circumference * (1 - playerWeightPercent / 100)" />
								</svg>
								<span
									class="space absolute top-[59%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[1.3vh] font-bold text-white">
									{{ playerCurrentWeight.toFixed(1) }}kg
								</span>
							</div>
						</div>

						<div class="navbar">
							<div class="left">
								<div class="button active">
									<i class="fas fa-layer-group"></i>
									<span>All Items</span>
								</div>
							</div>
							<div class="search">
								<input type="text" v-model="searchQuery" placeholder="Search..." />
								<i class="fa-solid fa-search"></i>
							</div>
						</div>

						<div class="grid">
							<div class="box" v-for="(item, index) in filteredInventory"
								:key="`inv-${index}-${item ? item.id : 'empty'}`"
								:class="{ 'opacity-50': searchQuery && !item, 'selected': isSlotSelected('inventory', index) }"
								:draggable="!!item" @dragstart="startDrag($event, 'inventory', index)"
								@drop="drop('inventory', index)" @dragover.prevent
								@click="toggleSlotSelection('inventory', index, $event)"
								@contextmenu.prevent="openMenu($event, 'inventory', index)">
								<template v-if="item">
									<img :src="`/assets/items/${item.name}.webp`" alt="item" class="item">
									<span class="cantitate">x{{ item.quantity }}</span>
									<div class="durabilitate" v-if="item.metadata && item.metadata.durability">
										<div class="fill" :style="{ width: item.metadata.durability + '%' }"></div>
									</div>
									<div v-if="item.metadata?.equipped"
										class="absolute bottom-1 left-1 text-[1vh] text-[#FF72EC]">
										<i class="fas fa-crosshairs"></i>
									</div>
								</template>
							</div>
						</div>
					</div>

					<div class="vertical-line"></div>

					<!-- Middle Column: Clothing & Fast Slots -->
					<div class="clothing-fast-slots">
						<div class="header">
							<div class="header-text">
								<div class="box"><i class="fa-solid fa-t-shirt"></i></div>
								<span>Character clothes</span>
							</div>
						</div>

						<div class="clothes">
							<!-- Left Side Clothing Props -->
							<div class="left">
								<div class="box" v-for="(item, idx) in leftIcons" :key="`l-${idx}`"
									:class="isSlotUndressed('left', idx) ? 'off' : 'on'"
									@click="toggleClothingSlot(idx, 'left')" :title="item.label">
									<i :class="`fas ${item.icon}`"></i>
								</div>
							</div>

							<!-- Character Image -->
							<div class="flex-1 flex justify-center items-center opacity-50 relative">
								<!-- <img src="/images/character-placeholder.webp" class="h-[90%] object-contain"
								style="filter: drop-shadow(0 0 10px rgba(255,255,255,0.2))" /> -->
							</div>

							<!-- Right Side Clothing Props -->
							<div class="right">
								<div class="box" v-for="(item, idx) in rightIcons" :key="`r-${idx}`"
									:class="isSlotUndressed('right', idx) ? 'off' : 'on'"
									@click="toggleClothingSlot(idx, 'right')" :title="item.label">
									<i :class="`fas ${item.icon}`"></i>
								</div>
							</div>
						</div>

						<div class="header">
							<div class="header-text">
								<div class="box"><i class="fa-solid fa-hammer"></i></div>
								<span>Fast Slots</span>
							</div>
						</div>

						<div class="fast-slots">
							<div class="slot" v-for="i in 4" :key="i"
								:class="{ 'active': leftSideItems[i]?.metadata?.equipped }"
								:draggable="!!leftSideItems[i]?.name" @dragstart="startDrag($event, 'leftSideItems', i)"
								@drop="drop('leftSideItems', i)" @dragover.prevent
								@contextmenu.prevent="openMenu($event, 'leftSideItems', i)">
								<img v-if="leftSideItems[i]" :src="`/assets/items/${leftSideItems[i].name}.webp`"
									alt="item" class="item">
								<span v-else>{{ i }}</span>
								<span v-if="leftSideItems[i]"
									class="absolute bottom-1 right-1 text-[1vh] text-white/50">x{{
										leftSideItems[i].quantity }}</span>
							</div>
						</div>
					</div>

					<div class="vertical-line"></div>

					<!-- Right Column: Secondary Inventory (Trunk/Closet) -->
					<div class="second-inventory">
						<div class="header">
							<div class="header-text">
								<div class="box"><i :class="`fas ${secondaryIcon}`"></i></div>
								<span>{{ currentSecondaryType }}</span>
							</div>
							<div class="relative" v-if="closetVisible">
								<svg width="65" height="65" viewBox="0 0 60 35">
									<path d="M 5 30 A 25 25 0 0 1 55 30" fill="none" stroke="#FF21E120"
										stroke-width="6" />
									<path d="M 5 30 A 25 25 0 0 1 55 30" fill="none" stroke="#FF72EC" stroke-width="6"
										:stroke-dasharray="circumference"
										:stroke-dashoffset="circumference * (1 - closetWeightPercent / 100)" />
								</svg>
								<span
									class="space absolute top-[59%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[1.3vh] font-bold text-white">
									{{ closetCurrentWeight.toFixed(1) }}kg
								</span>
							</div>
						</div>

						<div class="navbar" v-if="closetVisible">
							<div class="left">
								<div class="button active">
									<i class="fas fa-box-open"></i>
									<span>Storage</span>
								</div>
							</div>
						</div>

						<div class="grid" v-if="closetVisible">
							<div class="box" v-for="(item, index) in closet"
								:key="`closet-${index}-${item ? item.id : 'empty'}`" :draggable="!!item"
								@dragstart="startDrag($event, 'closet', index)" @drop="drop('closet', index)"
								@dragover.prevent @contextmenu.prevent="openMenu($event, 'closet', index)">
								<template v-if="item">
									<img :src="`/assets/items/${item.name}.webp`" alt="item" class="item">
									<span class="cantitate">x{{ item.quantity }}</span>
								</template>
							</div>
						</div>
						<div class="grid flex items-center justify-center text-white/20 uppercase" v-else>
							<span>No Secondary Storage Open</span>
						</div>
					</div>
				</div>
			</div>

			<!-- CONTEXT MENU (Reused Logic) -->
			<!-- CONTEXT MENU (Redesigned) -->
			<!-- CONTEXT MENU (New User Design) -->
			<div v-if="showMenu" class="context-menu" :style="{ left: menuLeft + 'px', top: menuTop + 'px' }"
				@click.stop @mouseenter="onMenuMouseEnter" @mouseleave="onMenuMouseLeave">

				<!-- Header -->
				<div class="context-header">
					<div class="context-item-preview" v-if="currentItem">
						<img :src="`/assets/items/${currentItem.name}.webp`" alt="item" />
					</div>
					<div class="context-item-info">
						<span class="item-name">{{ menuTitle }}</span>
						<span class="item-description" v-if="menuMode !== 'multi'">{{ currentItem?.description || `No
							description
							available.` }}</span>
					</div>
				</div>

				<!-- Stats -->
				<div class="item-stats" v-if="menuMode !== 'multi' && currentItem">
					<span class="stat"><i class="fas fa-layer-group"></i> x{{ currentItem.quantity }}</span>
					<span class="stat"><i class="fas fa-weight-hanging"></i> {{ (currentItem.weight *
						currentItem.quantity).toFixed(2) }}kg</span>
				</div>

				<div class="context-divider"
					v-if="menuMode === 'main' || ['drop', 'split', 'give', 'take'].includes(menuMode)">
				</div>

				<div class="context-actions">
					<!-- Main Actions -->
					<template v-if="menuMode === 'main'">
						<div v-if="!isArmory && currentItem?.can_use !== false" class="action-btn"
							@click="handleAction('use')">
							<i class="fas fa-hand-pointer"></i>
							<span>USE</span>
						</div>
						<div v-if="isArmory" class="action-btn" @click="handleAction('take')">
							<i class="fas fa-hand-holding"></i>
							<span>TAKE</span>
						</div>
						<div v-if="!isArmory" class="action-btn" @click="handleAction('give')">
							<i class="fas fa-handshake"></i>
							<span>GIVE</span>
						</div>
						<div v-if="currentItem?.quantity > 1" class="action-btn" @click="handleAction('split')">
							<i class="fas fa-arrows-alt-h"></i>
							<span>SPLIT</span>
						</div>
						<div v-if="currentItem?.isWeapon && currentItem?.metadata?.components?.length"
							class="action-btn" @click="handleAction('attachments')">
							<i class="fas fa-cog"></i>
							<span>MODS</span>
						</div>
						<div v-if="!isArmory" class="action-btn delete" @click="handleAction('drop')">
							<i class="fas fa-trash"></i>
						</div>
					</template>

					<!-- Input & Confirm Actions -->
					<template v-else-if="['drop', 'split', 'give', 'take'].includes(menuMode)">
						<div class="w-full flex flex-col gap-2">
							<div class="flex justify-between text-white/50 text-[1.1vh]">
								<span class="uppercase font-bold">{{ menuMode }} AMOUNT</span>
								<span>MAX: {{ menuMode === 'split' ? (currentItem?.quantity - 1) : currentItem?.quantity
								}}</span>
							</div>
							<input type="number" v-model="actionAmount" min="1" :max="currentItem?.quantity"
								class="w-full bg-black/40 border border-white/10 rounded p-1 text-white text-center font-[Agency FB] text-[2vh] outline-none focus:border-[#FF72EC]"
								autofocus />
							<div class="flex gap-2 mt-1">
								<div class="action-btn" @click="confirmAction" style="justify-content: center;">
									<span style="color: #FF72EC;">CONFIRM</span>
								</div>
								<div class="action-btn" @click="cancelAction"
									style="justify-content: center; opacity: 0.7;">
									<span>CANCEL</span>
								</div>
							</div>
						</div>
					</template>
				</div>
			</div>
		</div>
	</Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

// --- State ---
const visible = ref(false); // Controls visibility of the whole UI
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

// SVG Calculation
const circumference = computed(() => { const radius = 25; return Math.PI * radius; });

// Clothing
const undressedSlots = ref(new Set());
const leftIcons = ref([
	{ icon: 'fa-mask', label: 'Mask', type: 'component', id: 1 },
	{ icon: 'fa-shirt', label: 'Top', type: 'component', id: 11 },
	{ icon: 'fa-hand-back-fist', label: 'Gloves', type: 'none', id: -1 },
	{ icon: 'fa-person', label: 'Legs', type: 'component', id: 4 },
	{ icon: 'fa-shoe-prints', label: 'Shoes', type: 'component', id: 6 }
]);
const rightIcons = ref([
	{ icon: 'fa-stopwatch', label: 'Watch', type: 'prop', id: 6 },
	{ icon: 'fa-glasses', label: 'Glasses', type: 'prop', id: 1 },
	{ icon: 'fa-hat-cowboy', label: 'Hat', type: 'prop', id: 0 },
	{ icon: 'fa-ear-listen', label: 'Ears', type: 'prop', id: 2 },
	{ icon: 'fa-bag-shopping', label: 'Bag', type: 'component', id: 5 }
]);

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

const secondaryIcon = computed(() => {
	if (isArmory.value) return 'fa-shield-alt';
	if (currentSecondaryType.value === 'Trunk') return 'fa-car';
	if (currentSecondaryType.value === 'Glovebox') return 'fa-box-open';
	return 'fa-box';
});

const filteredInventory = computed(() => {
	// Exclude items already in fast slots to prevent duplication visually if needed,
	// though usually GTA inventories allow seeing them in both or mark them.
	// For this design, we just filter by search.
	return inventory.value.map(item => {
		if (!item) return null;

		// Check if item is in fast slots
		const isEquippedInFastSlot = leftSideItems.value.some(fastItem => fastItem && fastItem === item);
		if (isEquippedInFastSlot) return null;

		if (searchQuery.value && !item.label.toLowerCase().includes(searchQuery.value.toLowerCase())) {
			return null;
		}
		return item;
	});
});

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

function formatMoney(amount) {
	return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function updateWeights() {
	playerCurrentWeight.value = inventory.value.reduce((acc, item) => acc + (item ? (item.weight * item.quantity) : 0), 0);
	closetCurrentWeight.value = closet.value.reduce((acc, item) => acc + (item ? (item.weight * item.quantity) : 0), 0);
}

// Open / Update / Close
function openInventory(data) {
	visible.value = true;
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

		while (closet.value.length < (data.secondary.slots || 20)) closet.value.push(null);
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

		while (closet.value.length < (data.secondary.slots || 20)) closet.value.push(null);
	}
	updateWeights();
}

// Interaction
function openMenu(event, container, index) {
	const item = container === 'inventory' ? inventory.value[index] :
		container === 'closet' ? closet.value[index] :
			leftSideItems.value[index];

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
		const item = (fromContainer === 'inventory') ? inventory.value[fromIndex] : leftSideItems.value[fromIndex];
		if (item) {
			window.mp.trigger('Inventory:UpdateFastSlot', index, item.id);
			// Fix duplication: clear source slot if drag origin was also specific fast slot
			if (fromContainer === 'leftSideItems' && fromIndex !== index) {
				window.mp.trigger('Inventory:UpdateFastSlot', fromIndex, null);
			}
		}
	} else if (fromContainer === 'leftSideItems' && container === 'inventory') {
		// Remove from fast slot
		const item = leftSideItems.value[fromIndex];
		window.mp.trigger('Inventory:UpdateFastSlot', fromIndex, null);

		// If dropped on a specific inventory slot, move the item there
		if (item && item.slot !== undefined && item.slot !== index) {
			window.mp.trigger('Inventory:MoveItem', item.slot, index);
		}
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
		if (!item) return; // Should not happen if drag started
		// Use TransferItem to move within the same container
		window.mp.trigger('Inventory:TransferItem', rawSecondaryType.value, secondaryIdentifier.value, fromIndex, rawSecondaryType.value, secondaryIdentifier.value, index, item.quantity);
	}
}

// Clothing
function toggleClothingSlot(index, side) {
	const key = `${side}-${index}`;
	if (undressedSlots.value.has(key)) undressedSlots.value.delete(key);
	else undressedSlots.value.add(key);

	if (window.mp) window.mp.trigger('Clothing:ToggleSlot', side, index);
}
function isSlotUndressed(side, index) { return undressedSlots.value.has(`${side}-${index}`); }

// Selection
function toggleSlotSelection(container, index, event) {
	if (!event.ctrlKey) return;
	// ... logic for multi select ...
}
function isSlotSelected(container, index) { return false; } // Simplified for now

// Lifecycle
onMounted(() => {
	window.addEventListener('keyup', (e) => {
		if (e.key === 'Escape' && visible.value) closeInventory();
	});

	// Expose to Game - Always overwrite to ensure fresh reference
	window.inventoryApp = { openInventory, closeInventory, updateInventory };
});

onUnmounted(() => {
	if (window.inventoryApp) delete window.inventoryApp;
});
</script>

<style scoped>
/* Importing Google Fonts if not available globally */
@import url('https://fonts.googleapis.com/css2?family=Agency+FB:wght@700&display=swap');
/* Assuming Purista Medium is local, fallback to sans-serif */

::-webkit-scrollbar {
	display: none;
}

.ctx-btn {
	@apply w-full py-2 text-[1.4vh] text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded duration-75 uppercase font-semibold text-center;
}

.ctx-btn.primary {
	@apply bg-gradient-to-r from-[#FF4242] to-[#D13030] text-white shadow-lg border-0;
}

.Top {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	z-index: 2;
}

.Top .left {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 1.25vh;
}

.Top .left .server-name {
	font-family: 'Agency FB', sans-serif;
	color: transparent;
	-webkit-text-fill-color: transparent;
	background: radial-gradient(116.65% 138.39% at 50% 9.82%, #FFFFFF 0%, #6B6B6B 100%);
	-webkit-background-clip: text;
	background-clip: text;
	font-weight: 700;
	font-size: 4vh;
	text-transform: uppercase;
}

.Top .left .server-name span {
	background: linear-gradient(90deg, #FF72EC 0%, #FF21E1 100%);
	-webkit-text-fill-color: transparent;
	background-clip: text;
	text-shadow: 0vh 0vh 1.701vh #FF72EC;
}

.Top .right {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 1.5vh;
}

.Top .right .box {
	width: 4vh;
	height: 4vh;
	background: radial-gradient(151.98% 89.53% at 50% 50%, rgba(255, 69, 69, 0.1674) 0%, rgba(70, 17, 17, 0.0999) 100%);
	border-radius: 0.2vh;
	display: flex;
	justify-content: center;
	align-items: center;
	position: relative;
	font-size: 1.5vh;
	color: #FF4242;
	cursor: pointer;
}

.Top .right .box::before {
	content: '';
	position: absolute;
	inset: 0;
	background: linear-gradient(#FF424200 25%, #FF4242 100%);
	border-radius: inherit;
	padding: 0.2vh;
	-webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
	-webkit-mask-composite: xor;
	mask-composite: exclude;
	z-index: 1;
	pointer-events: none;
	opacity: 0.37;
}

.description {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 0.8vh;
}

.description i {
	color: white;
	font-size: 1.2vh;
}

.description span {
	width: 23vh;
	font-family: 'Purista Medium', sans-serif;
	font-weight: 500;
	font-size: 1.2vh;
	line-height: 1.5vh;
	color: rgba(255, 255, 255, 0.5);
}

.horizontal-line {
	width: 100%;
	height: 2px;
	background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.2) 49.52%, rgba(255, 255, 255, 0) 100%);
}

.vertical-line {
	height: 100%;
	width: 2px;
	background: linear-gradient(0deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.2) 49.52%, rgba(255, 255, 255, 0) 100%);
}

.inventory-data {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	width: 100%;
	height: 100%;
	gap: 2vh;
	position: relative;
	margin-top: 1vh;
}

.inventory-data .player-inventory,
.inventory-data .second-inventory {
	display: flex;
	height: 100%;
	width: 37%;
	border-radius: 1vh;
	flex-direction: column;
}

.inventory-data .clothing-fast-slots {
	display: flex;
	height: 100%;
	width: 28.5%;
	flex-direction: column;
	border-radius: 1vh;
	gap: 2vh;
}

.header {
	display: flex;
	flex-direction: row;
	gap: 1.25vh;
	width: 100%;
	height: fit-content;
	justify-content: space-between;
}

.header .header-text .box {
	width: 4.3vh;
	height: 4.3vh;
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.44) 0%, rgba(77, 77, 77, 0.36) 100%);
	border: 0.09vh solid rgba(255, 255, 255, 0.23);
	border-radius: 0.18vh;
	display: flex;
	justify-content: center;
	align-items: center;
	text-shadow: 0 0 0.981vh #ffffff70;
}

.header .header-text {
	font-family: 'Agency FB', sans-serif;
	font-weight: 700;
	font-size: 2.7vh;
	text-transform: uppercase;
	background: radial-gradient(116.65% 138.39% at 50% 9.82%, #fff 0%, #6B6B6B 100%);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	display: flex;
	align-items: center;
	gap: 1vh;
}

.header .header-text i {
	font-size: 1.7vh;
	color: #fff;
}

.clothing-fast-slots .clothes {
	display: flex;
	height: 62%;
	width: 100%;
	justify-content: space-between;
	padding-top: 5vh;
}

.clothing-fast-slots .clothes .left,
.clothing-fast-slots .clothes .right {
	display: flex;
	flex-direction: column;
	gap: 1.5vh;
}

.clothing-fast-slots .clothes .box {
	width: 4.3vh;
	height: 4.3vh;
	border-radius: 0.18vh;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;
}

.clothing-fast-slots .clothes .box.on {
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.24) 0%, rgba(77, 77, 77, 0.16) 100%);
	border: 0.09vh solid rgba(255, 255, 255, 0.13);
	text-shadow: 0 0 0.981vh #ffffff70;
}

.clothing-fast-slots .clothes .box.on i {
	font-size: 1.2vh;
	color: white;
}

.clothing-fast-slots .clothes .box.off {
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 69, 69, 0.12) 0%, rgba(70, 17, 17, 0.08) 100%);
	border: 0.09vh solid rgba(255, 69, 69, 0.1);
	text-shadow: 0 0 0.981vh #FF424270;
}

.clothing-fast-slots .clothes .box.off i {
	color: #FF4242;
	opacity: 0.3;
}

.fast-slots {
	display: flex;
	justify-content: space-between;
	width: 100%;
}

.fast-slots .slot {
	width: 8.95vh;
	height: 8.95vh;
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.12) 0%, rgba(77, 77, 77, 0.08) 100%);
	border: 0.1vh solid rgba(255, 255, 255, 0.12);
	border-radius: 0.4vh;
	display: flex;
	justify-content: center;
	align-items: center;
	font-family: 'Agency FB', sans-serif;
	font-weight: 700;
	font-size: 5vh;
	color: rgba(255, 255, 255, 0.6);
	position: relative;
}

.fast-slots .slot.active {
	border: 0.1vh solid rgba(255, 114, 236, 0.32);
	box-shadow: 0vh 0.4vh 0vh rgba(255, 114, 236, 0.11), inset 0vh -0.3vh 0.78vh rgba(255, 114, 236, 0.3);
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 114, 236, 0.2) 0%, rgba(132, 20, 113, 0.16) 100%);
}

.fast-slots .slot img {
	max-width: 5.48vh;
	height: 6vh;
	object-fit: contain;
}

.navbar {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	margin-top: 1vh;
	width: 100%;
	height: 2vh;
}

.navbar .left .button {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	gap: 1vh;
	padding: 0vh 2vh;
	cursor: pointer;
	height: 3vh;
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.33) 0%, rgba(77, 77, 77, 0.27) 100%);
	border: 0.1vh solid rgba(255, 255, 255, 0.17);
	border-radius: 0.2vh;
}

.navbar .left .button.active {
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 114, 236, 0.264) 0%, rgba(132, 20, 113, 0.216) 100%);
	border: 0.1vh solid rgba(255, 114, 236, 0.372);
	box-shadow: 0vh 0.4vh 0vh rgba(255, 114, 236, 0.114), inset 0vh -0.3vh 0.78vh rgba(255, 114, 236, 0.3);
}

.navbar .left .button span,
.navbar .left .button i {
	font-family: 'Purista Medium';
	font-size: 1.2vh;
	color: rgba(255, 255, 255, 0.34);
}

.navbar .left .button.active span,
.navbar .left .button.active i {
	color: #FF72EC;
	text-shadow: 0vh 0vh 1.11vh rgba(255, 114, 236, 0.36);
}

.navbar .search {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 0.6vh 0.8vh;
	gap: 0.8vh;
	width: 18vh;
	height: 3vh;
	background: rgba(255, 255, 255, 0.04);
	border: 0.1vh solid rgba(255, 255, 255, 0.03);
	border-radius: 0.2vh;
}

.navbar .search input {
	background: transparent;
	border: none;
	outline: none;
	color: white;
	font-family: 'Purista Medium';
	font-size: 1vh;
	width: 100%;
}

.navbar .search i {
	color: rgba(255, 255, 255, 0.1);
	font-size: 1.2vh;
}

.grid {
	display: flex;
	width: 100%;
	height: 100%;
	max-height: calc(82vh - 20vh);
	margin-top: 2vh;
	flex-wrap: wrap;
	gap: 1vh;
	overflow-y: auto;
	align-content: flex-start;
}

.grid .box {
	width: 9.18vh;
	height: 9.18vh;
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.12) 0%, rgba(77, 77, 77, 0.08) 100%);
	border: 0.1vh solid rgba(255, 255, 255, 0.12);
	border-radius: 0.4vh;
	display: flex;
	justify-content: center;
	align-items: center;
	position: relative;
	font-family: 'Purista Medium';
	font-weight: 500;
	font-size: 2vh;
	color: rgba(255, 255, 255, 0.6);
	cursor: pointer;
}

.grid .box:hover,
.grid .box.selected {
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 114, 236, 0.2) 0%, rgba(132, 20, 113, 0.16) 100%);
	border: 0.1vh solid rgba(255, 114, 236, 0.32);
	box-shadow: 0vh 0.4vh 0vh rgba(255, 114, 236, 0.11), inset 0vh -0.3vh 0.78vh rgba(255, 114, 236, 0.3);
}

.grid .box .cantitate {
	color: white;
	opacity: 0.3;
	font-family: 'Agency FB', sans-serif;
	font-size: 1.2vh;
	position: absolute;
	top: 0.6vh;
	right: 0.6vh;
	font-weight: bold;
}

.grid .box:hover .cantitate {
	opacity: 1;
	color: #FF21E1;
}

.grid .box img {
	max-width: 5.48vh;
	height: 6vh;
	object-fit: contain;
}

.grid .box .durabilitate {
	position: absolute;
	bottom: 0.6vh;
	left: 0.6vh;
	width: 8vh;
	height: 0.6vh;
	background: rgba(255, 255, 255, 0.1);
	border-radius: 0.3vh;
	overflow: hidden;
}

.grid .box .durabilitate .fill {
	height: 100%;
	background: linear-gradient(270deg, #358844 0%, #5DEE77 100%);
}

.money-container {
	display: flex;
	flex-direction: row;
	align-items: center;
	min-width: 7.1vh;
	box-shadow: 0vh 0vh 1.81vh rgba(115, 255, 125, 0.11);
	border-radius: 0.2vh;
	height: 2.4vh;
	scale: 1.14;
	margin-right: 2px;
}

.money-container span:nth-child(1) {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 2.6vh;
	height: 2.6vh;
	background: #191919;
	font-family: 'Pixelify Sans', sans-serif;
	font-weight: 600;
	font-size: 1.8vh;
	color: #73FF7D;
	text-shadow: 0vh 0vh 1.2vh rgba(115, 255, 125, 0.75);
}

.money-container span:nth-child(2) {
	display: flex;
	align-items: center;
	min-width: 4.4vh;
	justify-content: center;
	padding: 0 0.6vh;
	height: 2.4vh;
	font-family: 'Agency FB', sans-serif;
	font-weight: 700;
	font-size: 1.6vh;
	color: #FFFFFF;
	background: linear-gradient(270deg, #358844 0%, #5DEE77 100%);
}

/* Context Menu Styles */
.context-menu {
	position: fixed;
	z-index: 9999;
	width: 32vh;
	background: radial-gradient(103.25% 103.25% at 50% 0%, rgba(18, 13, 4, 0.91) 0%, rgba(15, 15, 15, 0.89) 100%);
	border-radius: 0.5vh;
	padding: 1.5vh;
}

.context-header {
	display: flex;
	gap: 1.5vh;
	align-items: flex-start;
}

.context-item-preview img {
	max-width: 5vh;
	height: 5.5vh;
	object-fit: contain;
}

.context-item-info {
	display: flex;
	flex-direction: column;
	flex: 1;
}

.context-item-info .item-name {
	font-family: 'Agency FB';
	font-weight: 700;
	font-size: 2.2vh;
	color: #FF72EC;
	text-transform: uppercase;
	text-shadow: 0 0 0.8vh rgba(255, 114, 236, 0.4);
}

.context-item-info .item-description {
	font-family: 'Purista Medium';
	font-weight: 500;
	font-size: 1.1vh;
	color: rgba(255, 255, 255, 0.5);
	line-height: 1.4vh;
}

.item-stats {
	display: flex;
	gap: 1.5vh;
	margin-top: 0.5vh;
}

.item-stats .stat {
	display: flex;
	align-items: center;
	gap: 0.5vh;
	font-family: 'Purista Medium';
	font-weight: 600;
	font-size: 1.1vh;
	color: rgba(255, 255, 255, 0.7);
}

.item-stats .stat i {
	font-size: 1vh;
	color: #FF21E1;
}

.context-divider {
	width: 100%;
	height: 0.1vh;
	background: linear-gradient(90deg, rgba(255, 114, 236, 0) 0%, rgba(255, 114, 236, 0.3) 50%, rgba(255, 114, 236, 0) 100%);
	margin: 1.5vh 0;
}

.context-actions {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 0.8vh;
}

.action-btn {
	display: flex;
	align-items: center;
	gap: 1.2vh;
	width: 100%;
	padding: 1vh 1.5vh;
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.08) 0%, rgba(77, 77, 77, 0.05) 100%);
	border: 0.1vh solid rgba(255, 255, 255, 0.1);
	border-radius: 0.3vh;
	cursor: pointer;
	transition: all 0.2s ease;
}

.action-btn:nth-child(2) {
	width: 82%;
}

.action-btn.delete {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	gap: 10px;
	padding: 1vh;
	width: max-content;
	background: radial-gradient(103.57% 103.57% at 50% 50%, #D2405A 0%, rgba(114, 12, 30, 0.68) 100%);
	border: 1px solid rgba(210, 64, 90, 0.62);
	box-shadow: 0px 4px 8px rgba(210, 64, 90, 0.35), inset 0px -3px 7.8px rgba(210, 64, 90, 0.5);
	border-radius: 4px;
}

.action-btn.delete:hover {
	background: radial-gradient(103.57% 103.57% at 50% 50%, #FF5C6E 0%, rgba(114, 12, 30, 0.68) 100%);
	box-shadow: 0px 4px 12px rgba(255, 92, 110, 0.45), inset 0px -3px 7.8px rgba(255, 92, 110, 0.6);
}

.action-btn.delete:hover i {
	color: #FFFFFF;
	text-shadow: 0 0 0.8vh rgba(255, 92, 110, 0.5);
}

.action-btn.delete i {
	font-size: 1.4vh;
	color: #FFB4B4;
}

.action-btn i {
	font-size: 1.4vh;
	color: rgba(255, 255, 255, 0.5);
	width: 2vh;
	text-align: center;
}

.action-btn span {
	font-family: 'Agency FB';
	font-weight: 700;
	font-size: 1.6vh;
	color: rgba(255, 255, 255, 0.6);
	text-transform: uppercase;
}

.action-btn:hover {
	background: radial-gradient(100% 100% at 50% 0%, rgba(255, 114, 236, 0.2) 0%, rgba(132, 20, 113, 0.16) 100%);
	border: 0.1vh solid rgba(255, 114, 236, 0.32);
	box-shadow: 0vh 0.3vh 0vh rgba(255, 114, 236, 0.11), inset 0vh -0.2vh 0.6vh rgba(255, 114, 236, 0.3);
}

.action-btn:hover i {
	color: #FF72EC;
	text-shadow: 0 0 0.8vh rgba(255, 114, 236, 0.5);
}

.action-btn:hover span {
	color: #FF72EC;
	text-shadow: 0 0 0.8vh rgba(255, 114, 236, 0.4);
}

/* Input Section Styles */
.input-section {
	padding: 0.5vh;
}

.input-header {
	display: flex;
	justify-content: space-between;
	margin-bottom: 1vh;
}

.input-wrapper input {
	width: 100%;
	background: rgba(0, 0, 0, 0.3);
	border: 0.1vh solid rgba(255, 255, 255, 0.1);
	border-radius: 0.4vh;
	padding: 1vh;
	color: white;
	font-family: 'Agency FB';
	font-size: 2vh;
	outline: none;
	text-align: center;
}

.input-wrapper input:focus {
	border-color: #FF72EC;
}

/* Inventory Transition Animations */
.inventory-fade-enter-active {
	transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.inventory-fade-leave-active {
	transition: all 0.3s cubic-bezier(0.4, 0, 0.6, 1);
}

.inventory-fade-enter-from {
	opacity: 0;
	transform: scale(0.95) translateY(20px);
}

.inventory-fade-leave-to {
	opacity: 0;
	transform: scale(0.98) translateY(-10px);
}
</style>