<template>
	<Transition enter-active-class="transition-all duration-700 ease-out" enter-from-class="opacity-0"
		enter-to-class="opacity-100" leave-active-class="transition-all duration-500 ease-in"
		leave-from-class="opacity-100" leave-to-class="opacity-0">
		<div v-if="visible" class="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-none"
			style="background: radial-gradient(ellipse at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.85) 100%);">

			<div class="flex flex-col items-center gap-6 select-none">
				<!-- AFK Icon -->
				<div class="relative">
					<div class="w-24 h-24 rounded-full border-2 border-white/20 flex items-center justify-center"
						style="background: rgba(255,255,255,0.05)">
						<svg class="w-10 h-10 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor"
							stroke-width="1.5">
							<circle cx="12" cy="12" r="10" />
							<path d="M12 6v6l4 2" />
						</svg>
					</div>
					<div class="absolute inset-0 rounded-full border border-white/10 animate-ping"
						style="animation-duration: 3s;" />
				</div>

				<!-- Title -->
				<div class="text-center">
					<h1 class="text-white text-3xl font-bold tracking-wide uppercase"
						style="font-family: 'Montserrat', sans-serif; text-shadow: 0 2px 20px rgba(0,0,0,0.5);">
						ESTI AFK
					</h1>
					<p class="text-white/40 text-xs tracking-[0.3em] uppercase mt-1"
						style="font-family: 'Montserrat', sans-serif;">
						Misca-te pentru a reveni
					</p>
				</div>

				<!-- Timer -->
				<div class="flex flex-col items-center gap-2 mt-2">
					<div class="text-white/90 text-5xl font-bold tabular-nums"
						style="font-family: 'Montserrat', sans-serif; text-shadow: 0 0 30px rgba(255,50,81,0.3);">
						{{ formattedTime }}
					</div>
					<p class="text-white/35 text-[11px] tracking-wider uppercase"
						style="font-family: 'Montserrat', sans-serif;">
						timp ramas
					</p>
				</div>

				<!-- Progress bar -->
				<div class="w-64 h-1 rounded-full overflow-hidden mt-1" style="background: rgba(255,255,255,0.1);">
					<div class="h-full rounded-full transition-all duration-1000 ease-linear"
						:style="{ width: progressPercent + '%', background: progressColor }" />
				</div>

				<!-- VIP promo -->
				<p class="text-white/25 text-[10px] tracking-wider uppercase mt-4 max-w-xs text-center"
					style="font-family: 'Montserrat', sans-serif;">
					{{ promoText }}
				</p>
			</div>
		</div>
	</Transition>

	<!-- 3D AFK Labels above other players -->
	<div v-for="(label, idx) in afkLabels" :key="idx" class="fixed z-[99998] pointer-events-none select-none" :style="{
		left: (label.screenX / 1920 * 100) + 'vw',
		top: (label.screenY / 1080 * 100) + 'vh',
		transform: 'translate(-50%, -100%)'
	}">
		<div class="flex items-center gap-1 px-2 py-0.5 rounded" style="background: rgba(0,0,0,0.6);">
			<span style="color: #ff4444; font-family: 'Montserrat', sans-serif; font-size: 11px; font-weight: 700;">AFK
				de</span>
			<span style="color: #ffffff; font-family: 'Montserrat', sans-serif; font-size: 11px; font-weight: 700;">{{
				label.text }}</span>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const remainingSeconds = ref(0);
const totalSeconds = ref(7200);
const afkLabels = ref([]);
let countdownInterval = null;

const formattedTime = computed(() => {
	const s = Math.max(0, remainingSeconds.value);
	const hours = Math.floor(s / 3600);
	const mins = Math.floor((s % 3600) / 60);
	const secs = Math.floor(s % 60);

	if (hours > 0) {
		return pad(hours) + ':' + pad(mins) + ':' + pad(secs);
	}
	return pad(mins) + ':' + pad(secs);
});

const progressPercent = computed(() => {
	if (totalSeconds.value <= 0) return 100;
	return Math.max(0, Math.min(100, (remainingSeconds.value / totalSeconds.value) * 100));
});

const progressColor = computed(() => {
	const pct = progressPercent.value;
	if (pct > 50) return '#22c55e';
	if (pct > 20) return '#eab308';
	return '#ef4444';
});

const promoText = computed(() => {
	const totalMin = Math.round(totalSeconds.value / 60);
	if (totalMin >= 1440) {
		return 'Esti VIP Diamond — ai ' + Math.round(totalMin / 60) + ' ore AFK permise';
	}
	if (totalMin >= 960) {
		return 'Esti VIP Gold — ai ' + Math.round(totalMin / 60) + ' ore AFK permise';
	}
	if (totalMin >= 480) {
		return 'Esti VIP Silver — ai ' + Math.round(totalMin / 60) + ' ore AFK permise';
	}
	return 'Pentru mai mult timp AFK, achizitioneaza VIP din magazin';
});

function pad(n) {
	return String(n).padStart(2, '0');
}

function startCountdown() {
	stopCountdown();
	countdownInterval = setInterval(() => {
		if (remainingSeconds.value > 0) {
			remainingSeconds.value--;
		}
	}, 1000);
}

function stopCountdown() {
	if (countdownInterval) {
		clearInterval(countdownInterval);
		countdownInterval = null;
	}
}

function handleUpdate(payload) {
	try {
		const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
		if (data.visible) {
			visible.value = true;
			remainingSeconds.value = Number(data.remainingSeconds || 0);
			totalSeconds.value = Number(data.totalSeconds || 7200);
			startCountdown();
		} else {
			visible.value = false;
			stopCountdown();
		}
	} catch (e) {
		console.error('[AFK] Parse error:', e);
	}
}

function handleHide() {
	visible.value = false;
	remainingSeconds.value = 0;
	stopCountdown();
}

function handleLabels(payload) {
	try {
		afkLabels.value = typeof payload === 'string' ? JSON.parse(payload) : payload;
	} catch (e) {
		afkLabels.value = [];
	}
}

onMounted(() => {
	if (typeof mp !== 'undefined') {
		mp.events.add('AFK:Update', handleUpdate);
		mp.events.add('AFK:Hide', handleHide);
		mp.events.add('AFK:Labels', handleLabels);
	}
});

onUnmounted(() => {
	stopCountdown();
	if (typeof mp !== 'undefined') {
		mp.events.remove('AFK:Update', handleUpdate);
		mp.events.remove('AFK:Hide', handleHide);
		mp.events.remove('AFK:Labels', handleLabels);
	}
});
</script>
