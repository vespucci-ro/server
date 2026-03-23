<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const images = ref([]);

const handleUpdate3DImages = (data) => {
	try {
		images.value = JSON.parse(data);
	} catch (e) {
		images.value = [];
	}
};

onMounted(() => {
	if (window.mp) {
		window.mp.events.add('update3DImages', handleUpdate3DImages);
	}
});

onUnmounted(() => {
	if (window.mp) {
		window.mp.events.remove('update3DImages', handleUpdate3DImages);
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
