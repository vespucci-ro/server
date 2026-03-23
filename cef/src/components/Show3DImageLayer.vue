<script setup>
import { ref, onMounted } from 'vue';

const images = ref([]);

onMounted(() => {
	if (window.mp) {
		window.mp.events.add('update3DImages', (data) => {
			try {
				images.value = JSON.parse(data);
			} catch (e) {
				images.value = [];
			}
		});
	}
});
</script>

<template>
	<div class="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
		<div
			v-for="(img, index) in images"
			:key="index"
			class="absolute"
			:style="{
				left: img.x + '%',
				top: img.y + '%',
				transform: `translate(-50%, -50%) scale(${img.scale})`,
				opacity: img.opacity !== undefined ? img.opacity : 1
			}"
		>
			<img :src="img.url" class="h-auto w-auto" />
		</div>
	</div>
</template>

<style scoped>
/* No specific styles needed as we use Tailwind and inline styles for dynamic positioning */
</style>
