<template>
	<Transition name="slide-up">
		<div class="w-[40vh] h-[50vh] fixed bottom-0 z-[1000000] right-0 bg-red-500/0">
			<div class="w-full h-full relative">
				<!-- Buttons -->
				<!-- Volume Control Button (Left) -->
				<div class="absolute bg-blue-500/0 hover:bg-blue-500/0 h-[20vh] w-[4vh] z-[10] -top-[4vh] rounded-full left-[16vh] cursor-ew-resize transition-all select-none"
					@mouseenter="showVolumeTooltip = true" @mouseleave="!isDragging && (showVolumeTooltip = false)"
					@mousedown="startVolumeDrag">
					<div v-if="showVolumeTooltip || isDragging"
						class="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none">
						Volume: {{ volume }}%
					</div>
				</div>

				<!-- Connect/Disconnect Button (Middle Left) -->
				<div :class="isConnected ? 'bg-yellow-500/0 hover:bg-yellow-500/0' : 'bg-green-500/0 hover:bg-green-500/0'"
					class="absolute h-[4vh] w-[5.5vh] z-10 top-[10vh] rounded-full left-[20.5vh] cursor-pointer transition-all"
					@mouseenter="showDisconnectTooltip = true" @mouseleave="showDisconnectTooltip = false"
					@click="toggleConnection">
					<div v-if="showDisconnectTooltip"
						class="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
						{{ isConnected ? 'Disconnect' : 'Connect' }}
					</div>
				</div>

				<!-- Hide Button (Right) -->
				<div class="absolute bg-red-500/0 hover:bg-red-500/0 h-[4vh] w-[5.5vh] z-10 top-[10vh] rounded-full left-[27vh] cursor-pointer transition-all"
					@mouseenter="showHideTooltip = true" @mouseleave="showHideTooltip = false" @click="hideWalkie">
					<div v-if="showHideTooltip"
						class="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
						Hide
					</div>
				</div>
				<!-- Buttons -->
				<!-- Screen -->
				<div
					class="absolute top-[16.3vh] left-[17vh] rounded-xl w-[15.5vh] h-[9.5vh] bg-black p-2 flex flex-col">
					<!-- Header -->
					<div class="w-full h-fit flex flex-row items-center justify-between">
						<span class="text-white/30 font-montserrat font-medium text-xs">Statie Radio</span>
						<div class="flex flex-row items-center gap-1">
							<span class="text-white/40 font-montserrat font-medium text-xs">{{ currentPresetIndex + 1
							}}/{{ presets.length }}</span>
							<span class="text-lime-600 font-montserrat font-bold text-xs">{{ currentFreq }}</span>
							<span class="text-lime-600 font-montserrat font-bold text-xs">MHz</span>
						</div>
					</div>
					<!-- Header -->
					<textarea
						class="w-full h-full text-center z-[1000] text-4xl -mt-1 bg-black/30 font-bold text-white font-montserrat p-2 rounded resize-none outline-none  transition-all"
						v-model="currentFreq" @input="handleInput"></textarea>
					<!-- Screen -->
				</div>
				<!-- Screen -->
				<img :src="`/assets/walkietalkie.webp`" class="absolute -top-[6vh] left-[5vh] h-[60vh]" />
			</div>
		</div>
	</Transition>
</template>
<script setup>
import { ref, nextTick, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
	initialData: {
		type: [String, Object],
		default: null
	}
});

const emit = defineEmits(['request-close']);

const DEFAULT_PRESETS = ['32', '50', '75', '100', '150'];

const presets = ref([...DEFAULT_PRESETS]);
const currentPresetIndex = ref(0);
const currentFreq = ref(presets.value[0]);
const volume = ref(50);
const showVolumeTooltip = ref(false);
const showHideTooltip = ref(false);
const showDisconnectTooltip = ref(false);
const isConnected = ref(false);
const isDragging = ref(false);
const dragStartX = ref(0);
const dragStartVolume = ref(0);
const mp = window.mp;

const normalizeFrequency = (raw) => {
	const parsed = Number.parseFloat(String(raw || '').replace(',', '.'));
	if (!Number.isFinite(parsed) || parsed < 0 || parsed > 999) return '';

	const fixed = (Math.round(parsed * 100) / 100).toFixed(2);
	return fixed.replace(/\.00$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
};

// ========================================
// Audio System
// ========================================

// ========================================
// Audio System
// ========================================
const audioCtx = ref(null);
const audioElements = {
	connect: null
};
const audioBuffers = {
	connectReversed: null
};

// Helper: Resume AudioContext on user interaction
const resumeAudioContext = () => {
	if (audioCtx.value && audioCtx.value.state === 'suspended') {
		audioCtx.value.resume().catch(e => console.error('[Radio] Resume failed:', e));
	}
};

const loadAndReverseAudio = async (url) => {
	try {
		const response = await fetch(url);
		const arrayBuffer = await response.arrayBuffer();
		if (audioCtx.value) {
			const buffer = await audioCtx.value.decodeAudioData(arrayBuffer);
			return reverseBuffer(buffer);
		}
	} catch (e) {
		console.error(`[Radio] Failed to load/reverse audio ${url}:`, e);
	}
	return null;
};

const reverseBuffer = (buffer) => {
	if (!buffer) return null;
	const channels = buffer.numberOfChannels;
	const rate = buffer.sampleRate;
	const len = buffer.length;
	const newBuffer = audioCtx.value.createBuffer(channels, len, rate);

	for (let i = 0; i < channels; i++) {
		const data = buffer.getChannelData(i);
		const newData = newBuffer.getChannelData(i);
		// Copy and reverse
		for (let j = 0, k = len - 1; j < len; j++, k--) {
			newData[j] = data[k];
		}
	}
	return newBuffer;
};

const initAudio = async () => {
	// Initialize HTML5 Audio (Reliable/Standard)
	audioElements.connect = new Audio('/assets/radioconnect.mp3');
	audioElements.connect.volume = 0.5;



	// Initialize Web Audio (For Reversed Effects)
	try {
		// @ts-ignore
		const AudioContext = window.AudioContext || window.webkitAudioContext;
		audioCtx.value = new AudioContext();

		const [connectRev] = await Promise.all([
			loadAndReverseAudio('/assets/radioconnect.mp3')
		]);

		audioBuffers.connectReversed = connectRev;
	} catch (e) {
		console.error('[Radio] Audio init failed:', e);
	}

	// Add interaction listeners to unlock AudioContext
	document.addEventListener('mousedown', resumeAudioContext);
	document.addEventListener('keydown', resumeAudioContext);
};

const playWebAudioSound = (buffer, volume) => {
	if (!audioCtx.value || !buffer) return;

	resumeAudioContext();

	try {
		const source = audioCtx.value.createBufferSource();
		source.buffer = buffer;

		const gainNode = audioCtx.value.createGain();
		gainNode.gain.value = volume;

		source.connect(gainNode);
		gainNode.connect(audioCtx.value.destination);

		source.start(0);
	} catch (e) {
		console.error('[Radio] Error playing WebAudio sound:', e);
	}
};

const playConnectSound = () => {
	if (audioElements.connect) {
		audioElements.connect.currentTime = 0;
		audioElements.connect.play().catch(e => console.error('[Radio] Play connect failed:', e));
	}
	resumeAudioContext();
};

const playConnectSoundReversed = () => playWebAudioSound(audioBuffers.connectReversed, 0.5);

// Register mp.events when component mounts
const registerEvents = () => {
	if (!mp) return;

	// Listen for connection state changes
	mp.events.add('radio:connected', (connected) => {
		isConnected.value = connected;
	});

	// Listen for server setting presets
	mp.events.add('radio:setPresets', (data) => {
		if (data.presets) {
			presets.value = data.presets.map((freq) => normalizeFrequency(freq)).filter((freq) => !!freq);
			if (presets.value.length > 0) {
				currentFreq.value = presets.value[currentPresetIndex.value] || presets.value[0];
			}
		}
	});

	// Listen for audio playback commands
	mp.events.add('radio:playConnectSound', () => {
		playConnectSound();
	});

	mp.events.add('radio:playConnectSoundReversed', () => {
		playConnectSoundReversed();
	});
};



// Notify client of frequency change
const notifyFrequencyChange = (frequency) => {
	if (mp) {
		mp.trigger('radio:frequencyChanged', frequency);
	}
};

// Notify client of volume change
const notifyVolumeChange = (vol) => {
	if (mp) {
		mp.trigger('radio:volumeChanged', vol);
	}
};

// Save presets to client
const savePresets = () => {
	if (mp) {
		mp.trigger('radio:savePresets', JSON.stringify(presets.value));
	}
};

// Update current preset when frequency is manually changed
watch(currentFreq, (newFreq) => {
	const normalized = normalizeFrequency(newFreq);
	if (!normalized) return;

	if (normalized !== currentFreq.value) {
		currentFreq.value = normalized;
		return;
	}

	if (normalized !== presets.value[currentPresetIndex.value]) {
		presets.value[currentPresetIndex.value] = normalized;
		savePresets();
		notifyFrequencyChange(normalized);
	}
});

// Watch volume changes
watch(volume, (newVolume) => {
	notifyVolumeChange(newVolume);
});

const handleInput = (event) => {
	const textarea = event.target;
	const cursorPos = textarea.selectionStart;
	const value = textarea.value;

	// Only allow numbers and decimal point
	let filtered = value.replace(/[^0-9.]/g, '');

	// Prevent multiple decimal points
	const parts = filtered.split('.');
	if (parts.length > 2) {
		filtered = parts[0] + '.' + parts.slice(1).join('');
	}

	// Limit to 3 digits before decimal, 2 after
	const [integerPart, decimalPart] = filtered.split('.');

	let result = integerPart ? integerPart.slice(0, 3) : '';
	if (decimalPart !== undefined) {
		result += '.' + decimalPart.slice(0, 2);
	} else if (filtered.includes('.')) {
		result += '.';
	}

	currentFreq.value = normalizeFrequency(result) || result;

	// Restore cursor position
	nextTick(() => {
		const diff = value.length - result.length;
		textarea.selectionStart = textarea.selectionEnd = Math.max(0, cursorPos - diff);
	});
};

// Volume drag functionality
const startVolumeDrag = (event) => {
	isDragging.value = true;
	dragStartX.value = event.clientX;
	dragStartVolume.value = volume.value;
	showVolumeTooltip.value = true; // Keep tooltip visible while dragging
	event.preventDefault();
	event.stopPropagation();
};

const handleMouseMove = (event) => {
	if (!isDragging.value) return;

	event.preventDefault();
	event.stopPropagation();

	const deltaX = event.clientX - dragStartX.value;
	const volumeChange = Math.round(deltaX / 2); // Adjust sensitivity
	let newVolume = dragStartVolume.value + volumeChange;

	// Clamp between 0 and 100
	newVolume = Math.max(0, Math.min(100, newVolume));
	volume.value = newVolume;
};

const handleMouseUp = (event) => {
	if (isDragging.value) {
		event.preventDefault();
		event.stopPropagation();
	}
	isDragging.value = false;
};

const hideWalkie = () => {
	emit('request-close');
	if (mp) {
		mp.trigger('radio:uiClosed');
	}
};

const disconnectRadio = () => {
	if (mp) {
		mp.trigger('radio:disconnect');
		isConnected.value = false;
	}
};

const connectRadio = () => {
	if (mp) {
		mp.trigger('radio:connect');
		isConnected.value = true;
	}
};

const toggleConnection = () => {
	if (isConnected.value) {
		disconnectRadio();
	} else {
		connectRadio();
	}
};

// Preset navigation
const switchPreset = (direction) => {
	const newIndex = direction === 'left'
		? (currentPresetIndex.value - 1 + presets.value.length) % presets.value.length
		: (currentPresetIndex.value + 1) % presets.value.length;

	currentPresetIndex.value = newIndex;
	currentFreq.value = normalizeFrequency(presets.value[newIndex]) || presets.value[newIndex];
	notifyFrequencyChange(currentFreq.value);
};

const handleKeyDown = (event) => {
	if (event.key === 'ArrowLeft') {
		event.preventDefault();
		switchPreset('left');
	} else if (event.key === 'ArrowRight') {
		event.preventDefault();
		switchPreset('right');
	} else if (event.key === 'Escape') {
		event.preventDefault();
		hideWalkie();
	}
};

const applyOpenData = (dataInput) => {
	if (!dataInput) return;
	const data = typeof dataInput === 'string' ? JSON.parse(dataInput) : dataInput;

	if (data.presets) {
		presets.value = data.presets.map((freq) => normalizeFrequency(freq)).filter((freq) => !!freq);
		currentPresetIndex.value = 0;
		currentFreq.value = presets.value[0];
	}
	if (data.frequency) {
		currentFreq.value = normalizeFrequency(data.frequency) || data.frequency;
	}
	if (data.volume !== undefined) {
		volume.value = data.volume;
	}
	if (data.connected !== undefined) {
		isConnected.value = data.connected;
	}

	notifyFrequencyChange(currentFreq.value);
};

registerEvents();

onMounted(() => {
	initAudio();
	document.addEventListener('mousemove', handleMouseMove, { passive: false });
	document.addEventListener('mouseup', handleMouseUp, { passive: false });
	document.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
	document.removeEventListener('mousemove', handleMouseMove);
	document.removeEventListener('mouseup', handleMouseUp);
	document.removeEventListener('keydown', handleKeyDown);
});

watch(
	() => props.initialData,
	(value) => {
		if (value) {
			applyOpenData(value);
		}
	},
	{ immediate: true }
);
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
	transition: transform 0.4s ease, opacity 0.4s ease;
}

.slide-up-enter-from {
	transform: translateY(100%);
	opacity: 0;
}

.slide-up-enter-to {
	transform: translateY(0);
	opacity: 1;
}

.slide-up-leave-from {
	transform: translateY(0);
	opacity: 1;
}

.slide-up-leave-to {
	transform: translateY(100%);
	opacity: 0;
}
</style>
