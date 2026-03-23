<template>
	<div v-if="false"
		class="fixed z-[90] pointer-events-none h-[60vh] w-[20vh] flex flex-col items-center justify-start -translate-x-1/2 -translate-y-1/2"
		:style="{ left: `${screenX * 100}%`, top: `${screenY * 100}%` }">
		<div
			class="min-w-[14vh] min-h-[14vh] rounded-full border-4 border-[#ff3251]/10 flex items-center justify-center bg-radient-circle-c from-transparent to-[200%] to-[#ff3251] ">
			<div class="w-[12vh] h-[12vh]  border-4 border-[#ff3251]/40 rounded-full flex items-center justify-center ">
				<i class="fas fa-map-marker-alt  text-[#ff3251] text-4xl"></i>
			</div>
		</div>
		<div
			class="relative w-[3vh] -mt-[3.5rem] h-full bg-gradient-to-b from-[#ff3251]/50 to-transparent waypoint-bar-mask">
			<span
				class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-white font-montserrat italic text-xl">{{
					formattedDistance }}</span>
		</div>
	</div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const mp = window.mp;

const visible = ref(false);
const screenX = ref(0.5);
const screenY = ref(0.5);
const distance = ref(0);

const formattedDistance = computed(() => {
	const meters = Math.max(0, Math.round(distance.value));
	return `${meters.toLocaleString('ro-RO')} metrii`;
});

const onWaypointUpdate = (payload) => {
	try {
		const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};

		visible.value = Boolean(data.visible);
		if (!visible.value) return;

		const nextX = Number(data.screenX);
		const nextY = Number(data.screenY);

		screenX.value = Number.isFinite(nextX) ? Math.max(0, Math.min(1, nextX)) : 0.5;
		screenY.value = Number.isFinite(nextY) ? Math.max(0, Math.min(1, nextY)) : 0.5;
		distance.value = Math.max(0, Number(data.distance) || 0);
	} catch {
		visible.value = false;
	}
};

onMounted(() => {
	if (!mp) return;
	mp.events.add('Hud:WaypointUpdate', onWaypointUpdate);
});

onUnmounted(() => {
	if (!mp) return;
	mp.events.remove('Hud:WaypointUpdate', onWaypointUpdate);
});
</script>

<style scoped>
.waypoint-bar-mask {
	-webkit-mask-image: radial-gradient(circle at 50% 0, transparent 0, transparent 5vh, black 5.05vh);
	mask-image: radial-gradient(circle at 50% 0, transparent 0, transparent 5vh, black 5.05vh);
}
</style>
