<template>
	<div class="fixed inset-0 pointer-events-none z-50">
		<div
			v-for="message in messages"
			:key="message.id"
			:style="{
				position: 'absolute',
				left: (message.screenX * scaleX) + 'px',
				top: (message.screenY * scaleY) + 'px',
				transform: 'translate(-50%, -100%)',
				opacity: message.opacity
			}"
			class="px-4 py-1 bg-black/50 rounded-full text-[#ff3251] font-montserrat flex flex-row items-center gap-2"
		>
            <i class="fas fa-comment-dots "></i>
            <span class="!text-white">{{ message.text }}</span>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';

interface RenderMessage {
	id: number;
	text: string;
	screenX: number;
	screenY: number;
	opacity: number;
}

const messages = ref<RenderMessage[]>([]);

const scaleX = computed(() => window.innerWidth / 1920);
const scaleY = computed(() => window.innerHeight / 1080);

const updateMessages = (dataJson: string) => {
	try {
		const data = JSON.parse(dataJson);
		messages.value = data;
	} catch (e) {
		console.error('[ThreeDMe] Failed to parse update data:', e);
	}
};

onMounted(() => {
	if (window.mp) {
		window.mp.events.add('threedme:update', updateMessages);
	}
});

onUnmounted(() => {
	if (window.mp) {
		window.mp.events.remove('threedme:update', updateMessages);
	}
});
</script>

<style scoped>
.threedme-text {
	color:#ff3251;;
	padding: 6px 12px;
	font-size: 14px;
	font-weight: 500;
	white-space: nowrap;
}
</style>
