<template>
	<div>
		<!-- Quick Settings Panel -->
		<Transition name="slide-down">
			<div v-if="isOpen" class="absolute inset-0 w-full !font-montserrat bg-black/70 pointer-events-auto z-40">
				<div class="w-full h-full overflow-y-auto px-3 pt-12 pb-6" @click="!dragState.isDragging && closeSettings()">
					<!-- Header -->
					<div class="flex items-center justify-between mb-6 px-2">
						<h2 class="text-white text-xl font-bold">Quick Settings</h2>
					</div>

					<!-- Settings Grid -->
					<div class="flex flex-row gap-4 px-2" @click.stop>
						<!-- Brightness Slider -->
						<div class="flex-1 bg-white/10 backdrop-blur-md rounded-3xl p-3 shadow-xl flex flex-col items-center gap-3">
						<div class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
								<i class="fa-solid fa-sun text-white text-lg"></i>
							</div>
							<div
								class="relative w-full flex-1 flex flex-col items-center justify-end py-4 cursor-pointer"
								@mousedown="startDrag($event, 'brightness')"
								@touchstart="startDrag($event, 'brightness')"
								@click.stop
							>
								<!-- Slider Track -->
								<div class="relative w-12 h-48 bg-white/10 rounded-full overflow-hidden">
									<!-- Filled portion -->
									<div
										class="absolute bottom-0 left-0 right-0 bg-gradient-to-t bg-white/20 rounded-full transition-all duration-100"
										:style="{ height: ((phoneData.brightness - 10) / 90) * 100 + '%' }"
									></div>

								</div>
								<div class="absolute -bottom-1 text-white/70 text-xs font-semibold">{{ phoneData.brightness }}%</div>
							</div>
						</div>

						<!-- Volume Slider -->
						<div class="flex-1 bg-white/10 backdrop-blur-md rounded-3xl p-3 shadow-xl flex flex-col items-center gap-3">
						<div class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
								<i
									:class="phoneData.isSilent ? 'fa-solid fa-volume-xmark' : phoneData.volume === 0 ? 'fa-solid fa-volume-off' : phoneData.volume < 50 ? 'fa-solid fa-volume-low' : 'fa-solid fa-volume-high'"
									class="text-white text-lg"
								></i>
							</div>
							<div
								class="relative w-full flex-1 flex flex-col items-center justify-end py-4"
								:class="phoneData.isSilent ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'"
								@mousedown="!phoneData.isSilent && startDrag($event, 'volume')"
								@touchstart="!phoneData.isSilent && startDrag($event, 'volume')"
								@click.stop
							>
								<!-- Slider Track -->
								<div class="relative w-12 h-48 bg-white/10 rounded-full overflow-hidden">
									<!-- Filled portion -->
									<div
										class="absolute bottom-0 left-0 right-0 bg-gradient-to-t bg-white/20 rounded-full transition-all duration-100"
										:style="{ height: phoneData.volume + '%' }"
									></div>

								</div>
								<div class="absolute -bottom-1 text-white/70 text-xs font-semibold">{{ phoneData.isSilent ? 'Silent' : phoneData.volume + '%' }}</div>
							</div>
						</div>

						<!-- Silent Mode Toggle -->
						<div class="flex-1 bg-white/10 backdrop-blur-md rounded-3xl p-3 shadow-xl flex flex-col items-center justify-between">
						<div class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
								<i class="fa-solid fa-bell-slash text-white text-lg"></i>
							</div>
							<button
								@click.stop="toggleSilent"
								:class="[
									'relative w-12 h-24 rounded-full transition-all duration-200',
									phoneData.isSilent ? 'bg-blue-500/40 backdrop-blur-sm' : 'bg-white/20 backdrop-blur-sm'
								]"
							>
								<div
									:class="[
										'absolute left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-lg transition-all duration-200',
										phoneData.isSilent ? 'bottom-2' : 'top-2'
									]"
								></div>
							</button>
							<div class="text-white/70 text-xs font-semibold mt-2">
								{{ phoneData.isSilent ? 'On' : 'Off' }}
							</div>
						</div>
					</div>
				</div>
			</div>
		</Transition>

		<!-- Click area for toggle (on top of everything) -->
		<div
			class="absolute top-0 right-0 w-1/2 h-12 pointer-events-auto z-[1000000] cursor-pointer"
			@click="toggleSettings"
		></div>
	</div>
</template>

<script setup>
import { ref } from 'vue';
import { phoneData } from '../composables';

const isOpen = ref(false);
const dragState = ref({
	isDragging: false,
	type: null,
	startY: 0,
	sliderHeight: 192 - 32 // 48 * 4 (h-48 = 12rem = 192px) minus thumb height
});

const toggleSettings = () => {
	isOpen.value = !isOpen.value;
};

const closeSettings = () => {
	isOpen.value = false;
};

const toggleSilent = () => {
	phoneData.value.isSilent = !phoneData.value.isSilent;
	if (phoneData.value.isSilent) {
		phoneData.value.volume = 0;
	}
	saveSettings();
};

const saveSettings = () => {
	if (typeof mp !== 'undefined') {
		mp.trigger('phone:settings:update', phoneData.value.brightness, phoneData.value.volume, phoneData.value.isSilent, phoneData.value.background);
	}
};

const startDrag = (event, type) => {
	event.preventDefault();
	event.stopPropagation();

	dragState.value.isDragging = true;
	dragState.value.type = type;

	const clientY = event.touches ? event.touches[0].clientY : event.clientY;
	dragState.value.startY = clientY;

	// Add move and end listeners
	document.addEventListener('mousemove', onDrag);
	document.addEventListener('mouseup', endDrag);
	document.addEventListener('touchmove', onDrag, { passive: false });
	document.addEventListener('touchend', endDrag);

	// Update value immediately on click/touch
	updateValue(event);
};

const onDrag = (event) => {
	if (!dragState.value.isDragging) return;
	event.preventDefault();
	updateValue(event);
};

const updateValue = (event) => {
	const clientY = event.touches ? event.touches[0].clientY : event.clientY;

	// Find the slider track by looking for the element with w-12 class
	const sliderTrack = event.target.closest('.flex-1').querySelector('.w-12');
	if (!sliderTrack) return;

	const rect = sliderTrack.getBoundingClientRect();

	// Calculate position relative to slider (inverted because Y increases downward)
	const relativeY = rect.bottom - clientY;
	const sliderHeight = rect.height;
	const percentage = Math.max(0, Math.min(100, (relativeY / sliderHeight) * 100));

	if (dragState.value.type === 'brightness') {
		// Brightness is 10-100
		phoneData.value.brightness = Math.round(10 + (percentage / 100) * 90);
	} else if (dragState.value.type === 'volume') {
		phoneData.value.volume = Math.round(percentage);
	}
};

const endDrag = () => {
	dragState.value.isDragging = false;
	dragState.value.type = null;

	// Save settings when drag ends
	saveSettings();

	// Remove listeners
	document.removeEventListener('mousemove', onDrag);
	document.removeEventListener('mouseup', endDrag);
	document.removeEventListener('touchmove', onDrag);
	document.removeEventListener('touchend', endDrag);
};
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-down-enter-from {
	opacity: 0;
	transform: translateY(-100%);
}

.slide-down-leave-to {
	opacity: 0;
	transform: translateY(-100%);
}
</style>
