<template>
	<div class="w-full h-full flex flex-col text-slate-900 font-montserrat relative overflow-hidden bg-[#f6f8fb]">
		<div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle at 8% -10%, rgba(14,165,233,0.35) 0%, rgba(14,165,233,0) 46%), radial-gradient(circle at 92% 110%, rgba(10,70,150,0.24) 0%, rgba(10,70,150,0) 50%);"></div>
		<div class="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0f2744] to-transparent opacity-90 pointer-events-none"></div>

		<div class="relative z-20 px-4 pt-10 pb-3">
			<div class="rounded-2xl border border-white/30 bg-white/80 backdrop-blur-xl shadow-[0_20px_42px_rgba(10,36,68,0.2)] p-2.5 flex items-center gap-2.5">
				<button
					class="w-9 h-9 rounded-xl bg-[#102946] text-white disabled:opacity-40 flex items-center justify-center"
					@click="goHome"
					:disabled="!activeSite"
				>
					<i class="fa-solid fa-chevron-left text-xs"></i>
				</button>
				<div class="flex-1 rounded-xl bg-white border border-slate-200 px-3 py-2.5 flex items-center gap-2">
					<i class="fa-solid fa-magnifying-glass text-slate-400 text-xs"></i>
					<input
						v-model="query"
						@keydown.enter.prevent="submitSearch"
						type="text"
						class="flex-1 bg-transparent text-xs outline-none text-slate-700"
						:placeholder="activeSite ? activeSite.url : 'Search city websites'"
					/>
					<button v-if="query" class="text-slate-400" @click="query = ''">
						<i class="fa-solid fa-xmark"></i>
					</button>
				</div>
				<button class="w-9 h-9 rounded-xl bg-[#00A1DE] text-white flex items-center justify-center shadow-lg shadow-cyan-500/35" @click="submitSearch">
					<i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
				</button>
			</div>
			<div class="px-1 mt-2 flex items-center justify-between">
				<div class="text-[10px] font-semibold tracking-[0.18em] text-white/80 uppercase">Vaymo Browser</div>
				<div class="text-[10px] text-white/70">{{ activeSite ? activeSite.url : 'Secure city web' }}</div>
			</div>
		</div>

		<div class="relative z-10 flex-1 min-h-0 overflow-hidden">
			<div v-if="!activeSite" class="h-full overflow-y-auto px-4 pt-2 pb-6">
				<div class="rounded-3xl p-4 border border-[#123a72]/15 bg-gradient-to-br from-[#113867] via-[#0d2d53] to-[#0a223f] text-white shadow-[0_18px_50px_rgba(10,35,70,0.38)]">
					<div class="flex items-start justify-between gap-3">
						<div>
							<div class="text-[11px] uppercase tracking-[0.22em] text-white/70 font-semibold">Start Page</div>
							<div class="mt-2 text-2xl font-black leading-tight">City network browser</div>
							<p class="mt-1.5 text-xs text-white/80">Portal pentru joburi, servicii si utilitati locale.</p>
						</div>
						<div class="w-12 h-12 rounded-2xl border border-white/20 bg-white/10 flex items-center justify-center">
							<i class="fa-solid fa-globe text-lg"></i>
						</div>
					</div>

					<div class="mt-4 rounded-2xl border border-emerald-300/30 bg-emerald-400/15 px-3 py-2.5">
						<div class="text-[10px] uppercase tracking-[0.18em] text-emerald-100/85">Starter Jobs Update</div>
						<div class="text-xs mt-1 text-emerald-50">Pompier: 0h | Servicii de curatenie: 0h</div>
					</div>

					<div class="mt-4 grid grid-cols-3 gap-2">
						<button
							v-for="term in quickSearches"
							:key="term"
							class="rounded-xl bg-white/12 border border-white/20 px-2 py-1.5 text-[10px] font-semibold hover:bg-white/22 transition-colors"
							@click="runQuickSearch(term)"
						>
							{{ term }}
						</button>
					</div>
				</div>

				<div class="mt-4 rounded-3xl border border-slate-200 bg-white/85 backdrop-blur-md p-4 shadow-[0_12px_28px_rgba(20,45,80,0.14)]">
					<div class="flex items-center justify-between mb-3">
						<div class="text-xs text-slate-500 font-semibold uppercase tracking-[0.16em]">Quick Launch</div>
						<div class="text-[10px] text-slate-500">{{ websites.length }} sites</div>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<button
							v-for="site in filteredSites"
							:key="site.id"
							class="rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-[0_8px_18px_rgba(23,48,86,0.12)] hover:-translate-y-0.5 hover:shadow-[0_14px_26px_rgba(23,48,86,0.18)] transition-all"
							@click="openSite(site.id)"
						>
							<div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00A1DE]/20 to-[#123a72]/20 text-[#123a72] flex items-center justify-center text-xs font-bold uppercase">
								{{ site.name.slice(0, 1) }}
							</div>
							<div class="text-sm font-semibold mt-2 leading-tight text-slate-800">{{ site.name }}</div>
							<div class="text-[10px] text-slate-500 mt-1 truncate">{{ site.url }}</div>
						</button>
					</div>
				</div>

				<div v-if="query" class="mt-4 rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-md p-4 shadow-[0_10px_22px_rgba(20,45,80,0.12)]">
					<div class="text-xs text-slate-500 font-semibold uppercase tracking-[0.16em]">Search Results</div>
					<div class="text-sm font-semibold mt-1 text-[#123a72]">"{{ query }}"</div>
					<div class="mt-2.5 space-y-2.5">
						<div
							v-for="site in searchResults"
							:key="site.id"
							class="rounded-2xl border border-slate-200 bg-white p-3"
						>
							<div class="flex items-start justify-between gap-3">
								<div>
									<div class="text-sm font-semibold text-slate-800">{{ site.name }}</div>
									<div class="text-[10px] text-slate-500 mt-0.5">{{ site.url }}</div>
								</div>
								<button class="text-[10px] px-2.5 py-1 rounded-full bg-[#123a72] text-white" @click="openSite(site.id)">Open</button>
							</div>
							<p class="text-xs text-slate-600 mt-2">{{ site.description }}</p>
						</div>
						<div v-if="searchResults.length === 0" class="text-xs text-slate-500">No websites matched your query.</div>
					</div>
				</div>
			</div>

			<div v-else class="h-full overflow-y-auto pt-2 pb-4">
				<div class="px-4">
					<div class="rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md p-3 flex items-center justify-between shadow-[0_10px_24px_rgba(22,45,80,0.14)]">
						<div>
							<div class="text-[10px] text-slate-500 uppercase tracking-[0.16em]">Live Tab</div>
							<div class="text-sm font-semibold text-[#123a72]">{{ activeSite.name }}</div>
							<div class="text-[10px] text-slate-500 mt-0.5">{{ activeSite.url }}</div>
						</div>
						<button class="text-[11px] px-3 py-1.5 rounded-full bg-[#123a72] text-white" @click="goHome">Home</button>
					</div>
				</div>
				<div class="mt-3">
					<component :is="activeSite.component" class="min-h-0" />
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { websites } from '../websites';
import type { WebsiteConfig } from '../websites';

const query = ref('');
const activeSiteId = ref<string | null>(null);
const quickSearches = ['jobs', 'garage', 'maps', 'banking', 'auctions', 'news'];

const activeSite = computed(() => websites.value.find((site) => site.id === activeSiteId.value) || null);

const filteredSites = computed<WebsiteConfig[]>(() => {
	const list = websites.value;
	if (!query.value.trim()) return list;
	const q = query.value.trim().toLowerCase();
	return list.filter((site) =>
		site.name.toLowerCase().includes(q) ||
		site.description.toLowerCase().includes(q) ||
		site.url.toLowerCase().includes(q)
	);
});

const searchResults = computed<WebsiteConfig[]>(() => {
	if (!query.value.trim()) return [];
	return filteredSites.value.slice(0, 8);
});

const openSite = (id: string) => {
	activeSiteId.value = id;
};

const goHome = () => {
	activeSiteId.value = null;
};

const runQuickSearch = (term: string) => {
	query.value = term;
	submitSearch();
};

const submitSearch = () => {
	const normalized = query.value.trim().toLowerCase();
	if (!normalized) return;

	const exact = filteredSites.value.find((site) => site.name.toLowerCase() === normalized || site.id.toLowerCase() === normalized);
	if (exact) {
		openSite(exact.id);
	}
};
</script>
