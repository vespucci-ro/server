<template>
	<div class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60">
		<div class="w-[70vh] max-h-[80vh] bg-[#121212] text-white rounded-lg shadow-2xl p-4 flex flex-col gap-3">
			<div class="flex items-center justify-between">
				<div>
					<h2 class="text-lg font-bold">Weapon Attachments Debug</h2>
					<p class="text-xs text-white/60">{{ weaponName }} ({{ weaponHash }})</p>
				</div>
				<button class="text-white/70 hover:text-white" @click="close">✕</button>
			</div>

			<div class="flex gap-2">
				<button
					v-for="tab in tabs"
					:key="tab"
					class="px-3 py-1 rounded text-xs"
					:class="activeTab === tab ? 'bg-[#ff3251]' : 'bg-white/10'"
					@click="activeTab = tab"
				>
					{{ tab }}
				</button>
			</div>

			<div class="overflow-y-auto max-h-[55vh] pr-1">
				<div v-if="activeTab === 'Attachments'" class="grid grid-cols-2 gap-2">
					<button
						v-for="item in categories.attachments"
						:key="item.id"
						class="px-3 py-2 text-xs rounded border"
						:class="isSelected(item.id) ? 'border-[#ff3251] bg-[#ff3251]/20' : 'border-white/10 bg-white/5'"
						@click="toggleAttachment(item.id)"
					>
						{{ item.component_name }}
					</button>
				</div>

				<div v-else-if="activeTab === 'Camo'" class="grid grid-cols-2 gap-2">
					<button
						v-for="item in categories.camo"
						:key="item.id"
						class="px-3 py-2 text-xs rounded border"
						:class="selectedCamo === item.id ? 'border-[#ff3251] bg-[#ff3251]/20' : 'border-white/10 bg-white/5'"
						@click="selectCamo(item.id)"
					>
						{{ item.component_name }}
					</button>
				</div>

				<div v-else-if="activeTab === 'Rounds'" class="grid grid-cols-2 gap-2">
					<button
						v-for="item in categories.rounds"
						:key="item.id"
						class="px-3 py-2 text-xs rounded border"
						:class="selectedRounds === item.id ? 'border-[#ff3251] bg-[#ff3251]/20' : 'border-white/10 bg-white/5'"
						@click="selectRounds(item.id)"
					>
						{{ item.component_name }}
					</button>
				</div>

				<div v-else-if="activeTab === 'Tint'" class="grid grid-cols-4 gap-2">
					<button
						v-for="tint in tints"
						:key="tint"
						class="px-3 py-2 text-xs rounded border"
						:class="selectedTint === tint ? 'border-[#ff3251] bg-[#ff3251]/20' : 'border-white/10 bg-white/5'"
						@click="selectTint(tint)"
					>
						Tint {{ tint }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
	initialPayload: {
		type: [String, Object],
		default: null
	}
});

const emit = defineEmits(['request-close']);

const mp = window.mp;
const weaponName = ref('');
const weaponHash = ref(0);
const categories = ref({ attachments: [], camo: [], rounds: [] });
const tints = ref([]);

const tabs = ['Attachments', 'Camo', 'Rounds', 'Tint'];
const activeTab = ref('Attachments');

const selectedAttachments = ref(new Set());
const selectedCamo = ref(null);
const selectedRounds = ref(null);
const selectedTint = ref(0);

function isSelected(id) {
	return selectedAttachments.value.has(id);
}

function applyState() {
	const components = [
		...Array.from(selectedAttachments.value),
		...(selectedCamo.value ? [selectedCamo.value] : []),
		...(selectedRounds.value ? [selectedRounds.value] : [])
	];

	if (mp) {
        console.log('Applying weapon attachments state:', {
            weaponHash: weaponHash.value,
            components,
            tint: selectedTint.value
        });
		mp.trigger('WeaponAttachments:Apply', JSON.stringify({
			weaponHash: weaponHash.value,
			components,
			tint: selectedTint.value
		}));
	}
}

function toggleAttachment(hash) {
	if (selectedAttachments.value.has(hash)) selectedAttachments.value.delete(hash);
	else selectedAttachments.value.add(hash);
	applyState();
}

function selectCamo(hash) {
	selectedCamo.value = selectedCamo.value === hash ? null : hash;
	applyState();
}

function selectRounds(hash) {
	selectedRounds.value = selectedRounds.value === hash ? null : hash;
	applyState();
}

function selectTint(tint) {
	selectedTint.value = tint;
	applyState();
}

function close() {
	emit('request-close');
	if (mp) mp.trigger('WeaponAttachments:Close');
}

const applyPayload = (payloadJson) => {
	if (!payloadJson) return;

	const payload = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
		weaponName.value = payload.weaponName;
		weaponHash.value = payload.weaponHash;
		categories.value = payload.categories || { attachments: [], camo: [], rounds: [] };
		tints.value = payload.tints || [];

		const state = payload.state || { components: [], tint: 0 };
		const allComponents = new Set(state.components || []);
		selectedCamo.value = payload.categories?.camo?.find((c) => allComponents.has(c.id))?.id || null;
		selectedRounds.value = payload.categories?.rounds?.find((c) => allComponents.has(c.id))?.id || null;
		const camoIds = new Set((payload.categories?.camo || []).map((c) => c.id));
		const roundsIds = new Set((payload.categories?.rounds || []).map((c) => c.id));
		selectedAttachments.value = new Set(
			(state.components || []).filter((id) => !camoIds.has(id) && !roundsIds.has(id))
		);
		selectedTint.value = typeof state.tint === 'number' ? state.tint : 0;
	};

watch(
	() => props.initialPayload,
	(value) => {
		if (value) {
			applyPayload(value);
		}
	},
	{ immediate: true }
);
</script>
