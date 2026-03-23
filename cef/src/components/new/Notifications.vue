<template>
	<div class="notif-wrap">
		<TransitionGroup name="notif" tag="div" class="notif-list">
			<div v-for="n in visibleNotifications" :key="n.id" :class="['notif-card', `notif-${n.type}`]">

				<!-- Icon Bubble -->
				<div class="notif-icon">
					<i :class="['fas', getIcon(n.type)]"></i>
				</div>

				<!-- Content -->
				<div class="notif-body">
					<h4 class="notif-title">{{ n.title }}</h4>
					<p class="notif-msg">{{ n.message }}</p>
				</div>

				<!-- Bottom Progress Bar -->
				<div class="notif-progress-track">
					<div class="notif-progress-fill" :style="{ transform: `scaleX(${getProgress(n)})` }"></div>
				</div>

			</div>
		</TransitionGroup>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';

interface Notification {
	id: number;
	type: 'success' | 'error' | 'warning' | 'info';
	title: string;
	message: string;
	duration: number;
	startTime: number;
}

const notifications = ref<Notification[]>([]);
const MAX_VISIBLE = 50;
let nextId = 0;

const visibleNotifications = computed(() => notifications.value.slice(0, MAX_VISIBLE));

const now = ref(Date.now());
const timer = setInterval(() => {
	now.value = Date.now();
}, 50);

onUnmounted(() => clearInterval(timer));

const getProgress = (n: Notification): number => {
	const elapsed = now.value - n.startTime;
	return 1 - Math.min(Math.max(elapsed / n.duration, 0), 1);
};

const getIcon = (type: string): string => {
	switch (type) {
		case 'error':
			return 'fa-xmark';
		case 'warning':
			return 'fa-exclamation';
		case 'success':
			return 'fa-check';
		case 'info':
		default:
			return 'fa-info';
	}
};

const normalizeNotificationType = (rawType: string): Notification['type'] => {
	const normalized = String(rawType || '').trim().toLowerCase();

	if (['success', 'succes', 'ok', 'done'].includes(normalized)) return 'success';
	if (['error', 'err', 'failed', 'fail'].includes(normalized)) return 'error';
	if (['warning', 'warn', 'attention', 'avertizare'].includes(normalized)) return 'warning';
	if (['info', 'information', 'informaton', 'informative', 'infomation'].includes(normalized)) return 'info';

	return 'info';
};

const addNotification = (type: string, title: string, message: string, duration: number) => {
	const id = nextId++;
	const normalizedType = normalizeNotificationType(type);
	notifications.value.push({
		id,
		type: normalizedType,
		title: title || normalizedType.toUpperCase(),
		message,
		duration: duration || 5000,
		startTime: Date.now()
	});

	let audio = new Audio('sunetnotificari.mp3');
	audio.volume = 0.3;
	audio.play().catch(() => { }); // Catch error if browser blocks auto-play

	setTimeout(() => {
		const idx = notifications.value.findIndex((n) => n.id === id);
		if (idx !== -1) notifications.value.splice(idx, 1);
	}, duration || 5000);
};

if (window.mp) {
	(window as any).addNotification = addNotification;
}
</script>

<style scoped>
/* ── Layout ───────────────────────────────────────── */
.notif-wrap {
	position: fixed;
	bottom: 2.5rem;
	left: 50%;
	transform: translateX(-50%);
	z-index: 99999999999;
	pointer-events: none;
}

.notif-list {
	display: flex;
	flex-direction: column;
	/* Puts newest at the bottom naturally */
	align-items: center;
	gap: 0.8rem;
}

/* ── Card ─────────────────────────────────────────── */
.notif-card {
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: 0.9rem;
	width: 320px;
	padding: 1rem 1.1rem 1.1rem;
	background: #18181cd3;
	/* Solid sleek dark background, no backdrop-filter */
	border: 1px solid rgba(255, 255, 255, 0.06);
	border-radius: 14px;
	box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
	overflow: hidden;
	transform: translateZ(0);
	will-change: transform, opacity;
}

/* ── Icon ─────────────────────────────────────────── */
.notif-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 34px;
	height: 34px;
	flex-shrink: 0;
	border-radius: 50%;
	font-size: 15px;
}

/* Theme Colors: Main is #ff3251 */
.notif-information .notif-icon {
	background: rgba(255, 50, 81, 0.15);
	color: #ff3251;
}

.notif-success .notif-icon {
	background: rgba(16, 185, 129, 0.15);
	color: #10b981;
}

.notif-warning .notif-icon {
	background: rgba(245, 158, 11, 0.15);
	color: #f59e0b;
}

.notif-info .notif-icon {
	background: rgba(245, 158, 11, 0.15);
	color: #f59e0b;
}

.notif-error .notif-icon {
	background: rgba(239, 68, 68, 0.15);
	color: #ef4444;
}

/* ── Text ─────────────────────────────────────────── */
.notif-body {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	min-width: 0;
	padding-top: 0.15rem;
}

.notif-title {
	margin: 0;
	font-family: 'Montserrat', system-ui, sans-serif;
	font-weight: 700;
	font-size: 13.5px;
	color: #ffffff;
	letter-spacing: 0.02em;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.notif-msg {
	margin: 0;
	font-family: 'Montserrat', system-ui, sans-serif;
	font-weight: 500;
	font-size: 11.5px;
	color: #a1a1aa;
	line-height: 1.45;
	word-break: break-word;
}

/* ── Progress bar ─────────────────────────────────── */
.notif-progress-track {
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 3px;
	background: rgba(255, 255, 255, 0.05);
	overflow: hidden;
}

.notif-progress-fill {
	position: absolute;
	inset: 0;
	transform-origin: left center;
	transition: transform 0.05s linear;
}

.notif-information .notif-progress-fill {
	background: #ff3251;
}

.notif-success .notif-progress-fill {
	background: #10b981;
}

.notif-warning .notif-progress-fill {
	background: #f59e0b;
}

.notif-error .notif-progress-fill {
	background: #ef4444;
}

/* ── Animations (Bottom Pop-Up) ───────────────────── */
.notif-enter-active {
	animation: pop-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.notif-leave-active {
	animation: pop-out 0.3s cubic-bezier(0.36, 0, 0.66, -0.56) forwards;
	position: absolute;
	/* Ensures smooth list collapsing */
}

.notif-move {
	transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pop-in {
	from {
		opacity: 0;
		transform: translateY(40px) scale(0.9);
	}

	to {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}

@keyframes pop-out {
	from {
		opacity: 1;
		transform: scale(1);
	}

	to {
		opacity: 0;
		transform: scale(0.9) translateY(30vh);
	}
}
</style>