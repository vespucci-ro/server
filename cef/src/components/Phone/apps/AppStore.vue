<template>
	<div class="w-full h-full flex flex-col bg-[#0b0d12] text-white font-montserrat">
		<div class="px-4 pt-12 pb-4 border-b border-white/10 flex items-center justify-between">
			<button @click="closeApp" class="text-white/80 hover:text-white transition-colors">
				<i class="fa-solid fa-chevron-left text-lg"></i>
			</button>
			<h1 class="text-base font-semibold">App Store</h1>
			<button @click="requestStoreData" class="text-white/70 hover:text-white transition-colors">
				<i class="fa-solid fa-rotate-right text-sm"></i>
			</button>
		</div>

		<div class="px-4 py-3 border-b border-white/10">
			<div class="relative">
				<i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm"></i>
				<input
					v-model="searchQuery"
					type="text"
					placeholder="Search apps"
					class="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-400/60"
				/>
			</div>
		</div>

		<div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
			<div v-if="filteredApps.length === 0" class="text-center text-white/50 text-sm py-8">
				No apps found.
			</div>

			<div
				v-for="app in filteredApps"
				:key="app.id"
				class="rounded-2xl border border-white/10 bg-white/5 p-3"
			>
				<div class="flex items-start gap-3">
					<div class="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg shrink-0"
						:style="{ backgroundColor: app.color || '#1d4ed8' }">
						<i :class="app.icon || 'fa-solid fa-mobile-screen'"></i>
					</div>

					<div class="flex-1 min-w-0">
						<div class="flex items-center justify-between gap-2">
							<div class="min-w-0">
								<p class="text-sm font-semibold truncate">{{ app.name }}</p>
								<p class="text-[11px] text-white/50 truncate">{{ app.description }}</p>
							</div>
							<span class="text-[11px] text-white/50 shrink-0">{{ Number(app.sizeMb || 0).toFixed(0) }} MB</span>
						</div>

						<div class="mt-2" v-if="downloadState[app.id]?.downloading">
							<div class="flex items-center justify-between text-[11px] text-white/60 mb-1">
								<span>Downloading...</span>
								<span>{{ downloadState[app.id].speedMbps.toFixed(1) }} MB/s</span>
							</div>
							<div class="h-2 rounded-full bg-black/40 overflow-hidden border border-white/10">
								<div class="h-full bg-blue-500 transition-all duration-150" :style="`width:${downloadState[app.id].progress}%`"></div>
							</div>
						</div>
					</div>
				</div>

				<div class="mt-3 flex justify-end">
					<button
						v-if="isInstalled(app.id)"
						@click="uninstallApp(app)"
						class="px-4 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold"
					>
						Uninstall
					</button>
					<button
						v-else
						@click="startInstall(app)"
						:disabled="downloadState[app.id]?.downloading"
						class="px-4 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{{ downloadState[app.id]?.downloading ? 'Downloading' : 'Install' }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { phoneData } from '../composables/index.js';

const apps = ref([]);
const installedApps = ref([]);
const searchQuery = ref('');
const downloadState = ref({});

const APP_VISUALS = {
	vaymo: { icon: 'fa-solid fa-taxi', color: '#0ea5e9' },
	auctions: { icon: 'fa-solid fa-gavel', color: '#8b5cf6' },
	fotogram: { icon: 'fa-brands fa-instagram', color: '#E1306C' },
	gasstation: { icon: 'fa-solid fa-gas-pump', color: '#ff3251' }
};

const activeIntervals = new Map();

const filteredApps = computed(() => {
	const search = String(searchQuery.value || '').trim().toLowerCase();
	if (!search) return apps.value;
	return apps.value.filter((app) => {
		const name = String(app.name || '').toLowerCase();
		const description = String(app.description || '').toLowerCase();
		return name.includes(search) || description.includes(search);
	});
});

const closeApp = () => {
	phoneData.value.currentApp = null;
};

const isInstalled = (appId) => {
	return installedApps.value.includes(appId) || (Array.isArray(phoneData.value.installedApps) && phoneData.value.installedApps.includes(appId));
};

const requestStoreData = () => {
	if (typeof mp === 'undefined') return;
	mp.trigger('phone:appstore:get');
};

const handleStoreData = (payload) => {
	try {
		const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
		apps.value = Array.isArray(parsed?.apps)
			? parsed.apps.map((app) => {
				const visual = APP_VISUALS[String(app?.id || '')] || {};
				return {
					...app,
					icon: app?.icon || visual.icon || 'fa-solid fa-mobile-screen',
					color: app?.color || visual.color || '#1d4ed8'
				};
			})
			: [];
		installedApps.value = Array.isArray(parsed?.installedApps) ? parsed.installedApps : [];
	} catch (e) {
		console.error('[PHONE APPSTORE UI] Invalid store payload:', e);
	}
};

const handleInstallResult = (payload) => {
	try {
		const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
		if (!parsed?.success) return;
		installedApps.value = Array.isArray(parsed.installedApps) ? parsed.installedApps : installedApps.value;
	} catch (e) {
		console.error('[PHONE APPSTORE UI] Invalid install payload:', e);
	}
};

const startInstall = (app) => {
	if (!app || !app.id || isInstalled(app.id)) return;
	if (downloadState.value[app.id]?.downloading) return;

	const appSizeMb = Math.max(1, Number(app.sizeMb || 1));
	downloadState.value[app.id] = {
		downloading: true,
		progress: 0,
		speedMbps: 0
	};

	const interval = setInterval(() => {
		const speedMbps = 4 + Math.random() * 16;
		const downloadedMb = (downloadState.value[app.id].progress / 100) * appSizeMb;
		const nextDownloaded = Math.min(appSizeMb, downloadedMb + speedMbps * 0.2);
		const progress = Math.min(100, (nextDownloaded / appSizeMb) * 100);

		downloadState.value[app.id] = {
			...downloadState.value[app.id],
			speedMbps,
			progress
		};

		if (progress >= 100) {
			clearInterval(interval);
			activeIntervals.delete(app.id);
			downloadState.value[app.id] = {
				downloading: false,
				progress: 100,
				speedMbps
			};

			if (typeof mp !== 'undefined') {
				mp.trigger('phone:appstore:install', app.id);
			}
		}
	}, 200);

	activeIntervals.set(app.id, interval);
};

const uninstallApp = (app) => {
	if (!app || !app.id) return;
	if (typeof mp !== 'undefined') {
		mp.trigger('phone:appstore:uninstall', app.id);
	}
};

onMounted(() => {
	if (typeof mp === 'undefined') return;
	mp.events.add('phone:appstore:data', handleStoreData);
	mp.events.add('phone:appstore:installResult', handleInstallResult);
	requestStoreData();
});

onBeforeUnmount(() => {
	for (const interval of activeIntervals.values()) {
		clearInterval(interval);
	}
	activeIntervals.clear();
});
</script>
