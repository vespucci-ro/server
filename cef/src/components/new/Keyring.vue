<template>
	<!-- Keyring Menu -->
	<Transition enter-active-class="transition-opacity duration-200 ease-out" enter-from-class="opacity-0"
		enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
		leave-from-class="opacity-100" leave-to-class="opacity-0">
		<div
			class="fixed inset-0 w-full h-full z-[99999] bg-black/60 flex items-center justify-center select-none"
			@click.self="close">

			<!-- Keyring Menu Container -->
			<Transition enter-active-class="transition-all duration-200 ease-out" enter-from-class="opacity-0 scale-95"
				enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-150 ease-in"
				leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
				<div
					class="bg-zinc-900 border border-white/20 rounded-2xl shadow-2xl w-[500px] max-h-[70vh] overflow-hidden">

					<!-- Header -->
					<div class="px-6 py-4 border-b border-white/10">
						<div class="flex items-center gap-3">
							<div class="flex items-center justify-center w-10 h-10 bg-[#fe3c5f] rounded-lg">
								<i class="fas fa-key text-white text-lg"></i>
							</div>
							<div>
								<h2 class="text-white text-xl font-gilroy-bold">Key Ring</h2>
								<p class="text-white/50 text-xs">{{ keys.length }} key{{ keys.length !== 1 ? 's' : '' }}</p>
							</div>
						</div>
					</div>

					<!-- Keys List -->
					<div class="px-4 py-3 max-h-[400px] overflow-y-auto">
						<div class="space-y-2">
							<div v-for="(key, index) in keys" :key="index"
								class="bg-white/5 hover:bg-white/10 border rounded-lg p-3 transition-all duration-150 cursor-pointer"
								@click="selectedKey = index"
								:class="selectedKey === index ? 'border-[#fe3c5f] bg-[#fe3c5f]/5' : 'border-white/10'">

								<div class="flex items-center justify-between">
									<div class="flex items-center gap-3">
										<!-- Key Icon -->
										<div class="flex items-center justify-center w-10 h-10 rounded-lg"
											:class="selectedKey === index ? 'bg-[#fe3c5f]/20' : 'bg-white/5'">
											<i class="fas fa-car"
												:class="selectedKey === index ? 'text-[#fe3c5f]' : 'text-white/50'"></i>
										</div>

										<!-- Key Info -->
										<div>
											<p class="text-white font-gilroy-bold">{{ key.plate }}</p>
											<p class="text-white/50 text-sm">{{ key.model || 'Vehicle' }}</p>
										</div>
									</div>

									<!-- Selected Indicator -->
									<div v-if="selectedKey === index"
										class="flex items-center justify-center w-5 h-5 bg-[#fe3c5f] rounded-full">
										<i class="fas fa-check text-white text-xs"></i>
									</div>
								</div>
							</div>
						</div>

						<!-- Empty State -->
						<div v-if="keys.length === 0" class="flex flex-col items-center justify-center py-12 gap-3">
							<i class="fas fa-key text-white/20 text-6xl"></i>
							<p class="text-white/40 text-lg font-gilroy-bold">No keys in keyring</p>
						</div>
					</div>

					<!-- Actions -->
					<div class="px-4 py-3 border-t border-white/10">
						<div class="grid grid-cols-2 gap-2">
							<button @click="close"
								class="py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white font-gilroy-bold text-sm uppercase transition-all duration-150">
								Cancel
							</button>
							<button @click="shareKey" :disabled="selectedKey === null || keys.length === 0"
								class="py-2.5 px-4 bg-[#fe3c5f] hover:bg-[#ff4d6d] disabled:bg-white/10 border border-[#fe3c5f] disabled:border-white/10 rounded-lg text-white font-gilroy-bold text-sm uppercase transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50">
								<i class="fas fa-share mr-1.5"></i>
								Share
							</button>
						</div>
						<p class="text-white/40 text-xs text-center mt-2">
							Share with nearby players (3m)
						</p>
					</div>
				</div>
			</Transition>
		</div>
	</Transition>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
	itemId: {
		type: String,
		default: ''
	},
	keysJson: {
		type: [String, Array],
		default: null
	},
	openNonce: {
		type: Number,
		default: 0
	}
});

const emit = defineEmits(['request-close']);

const mp = window.mp;
const itemId = ref('');
const keys = ref([]);
const selectedKey = ref(null);

const applyPayload = () => {
	itemId.value = props.itemId || '';
	try {
		keys.value = Array.isArray(props.keysJson)
			? props.keysJson
			: (props.keysJson ? JSON.parse(props.keysJson) : []);
	} catch {
		keys.value = [];
	}
	selectedKey.value = null;
};

const close = () => {
	selectedKey.value = null;
	if (mp) {
		mp.trigger('keyring:close');
	}
	emit('request-close');
};

const shareKey = () => {
	if (selectedKey.value !== null && mp) {
		mp.trigger('keyring:shareKey', itemId.value, selectedKey.value);
		close();
	}
};

watch(
	() => [props.itemId, props.keysJson],
	() => {
		applyPayload();
	},
	{ immediate: true }
);

watch(
	() => props.openNonce,
	() => {
		applyPayload();
	}
);

// ESC key handler
const handleKeyDown = (event) => {
	if (event.key === 'Escape') {
		close();
	}
};

onMounted(() => {
	window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
	window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
/* Custom scrollbar */
::-webkit-scrollbar {
	width: 8px;
}

::-webkit-scrollbar-track {
	background: rgba(255, 255, 255, 0.05);
	border-radius: 4px;
}

::-webkit-scrollbar-thumb {
	background: rgba(254, 60, 95, 0.3);
	border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
	background: rgba(254, 60, 95, 0.5);
}
</style>
