<template>
	<div class="w-full h-full flex flex-col bg-[#f5f5f7] text-black font-montserrat relative">
		<div class="absolute top-0 left-0 right-0 z-10 px-4 pt-10 pb-2 flex items-center gap-3 backdrop-blur-md bg-transparent border-b border-white/30">
			<button
				class="w-9 h-9 rounded-full bg-white/60 backdrop-blur-md shadow border border-white/40 text-black/60 flex items-center justify-center"
				@click="goHome"
				:disabled="!activeSite"
			>
				<i class="fa-solid fa-chevron-left"></i>
			</button>
			<div class="flex-1">
				<div class="flex items-center gap-2 rounded-2xl bg-white/60 backdrop-blur-md border border-white/40 px-3 py-2 shadow-sm">
					<i class="fa-solid fa-magnifying-glass text-black/40 text-xs"></i>
					<input
						v-model="query"
						@keydown.enter.prevent="submitSearch"
						type="text"
						class="flex-1 bg-transparent text-xs outline-none"
						:placeholder="activeSite ? activeSite.url : 'Search the web'"
					/>
					<button
						v-if="query"
						class="text-black/40"
						@click="query = ''"
					>
						<i class="fa-solid fa-xmark"></i>
					</button>
				</div>
				<div class="text-[10px] text-black/50 mt-1">Vaymo Search</div>
			</div>
		</div>

		<div class="flex-1 min-h-0 overflow-hidden">
			<div v-if="!activeSite" class="h-full overflow-y-auto px-4 pb-6 pt-28">
				<div class="rounded-2xl bg-white border border-black/10 p-4 shadow-sm">
					<div class="text-xs text-black/50">Search engine</div>
					<div class="text-base font-semibold mt-1">Vaymo Search</div>
					<p class="text-xs text-black/60 mt-1">Type a query or open a curated site below.</p>
					<button class="mt-3 px-4 py-2 rounded-full bg-[#00A1DE] text-white text-xs" @click="submitSearch">
						Search
					</button>
				</div>

				<div class="mt-4">
					<div class="text-xs text-black/50 mb-2">Websites</div>
					<div class="grid grid-cols-2 gap-3">
						<button
							v-for="site in filteredSites"
							:key="site.id"
							class="rounded-2xl bg-white border border-black/10 p-3 text-left shadow-sm"
							@click="openSite(site.id)"
						>
							<div class="w-8 h-8 rounded-full bg-[#00A1DE]/10 text-[#00A1DE] flex items-center justify-center text-xs font-semibold">
								{{ site.name.slice(0, 1) }}
							</div>
							<div class="text-sm font-semibold mt-2">{{ site.name }}</div>
							<div class="text-[10px] text-black/50 mt-1">{{ site.url }}</div>
						</button>
					</div>
				</div>

				<div v-if="query" class="mt-5">
					<div class="text-xs text-black/50">Search results for</div>
					<div class="text-sm font-semibold mt-1">“{{ query }}”</div>
					<div class="mt-2 space-y-2">
						<div
							v-for="site in searchResults"
							:key="site.id"
							class="rounded-2xl bg-white border border-black/10 p-3"
						>
							<div class="text-sm font-semibold">{{ site.name }}</div>
							<div class="text-[10px] text-black/50">{{ site.url }}</div>
							<p class="text-xs text-black/60 mt-1">{{ site.description }}</p>
							<button class="mt-2 text-xs text-[#00A1DE]" @click="openSite(site.id)">Open</button>
						</div>
						<div v-if="searchResults.length === 0" class="text-xs text-black/50">No sites matched your query.</div>
					</div>
				</div>
			</div>

			<div v-else class="h-full overflow-y-auto pt-12">
				<div class="flex items-center justify-between px-4 py-2 border-b border-black/10 bg-white/80">
					<div>
						<div class="text-xs text-black/50">Now viewing</div>
						<div class="text-sm font-semibold">{{ activeSite.name }}</div>
					</div>
					<button class="text-xs text-[#00A1DE]" @click="goHome">Home</button>
				</div>
				<component :is="activeSite.component" class="min-h-0" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { websites } from '../websites';

const query = ref('');
const activeSiteId = ref<string | null>(null);

const activeSite = computed(() => websites.value.find((site) => site.id === activeSiteId.value) || null);

const filteredSites = computed(() => {
	if (!query.value) return websites.value;
	const q = query.value.toLowerCase();
	return websites.value.filter((site) => site.name.toLowerCase().includes(q) || site.description.toLowerCase().includes(q));
});

const searchResults = computed(() => {
	if (!query.value) return [];
	return filteredSites.value.slice(0, 6);
});

const openSite = (id: string) => {
	activeSiteId.value = id;
};

const goHome = () => {
	activeSiteId.value = null;
};

const submitSearch = () => {
	if (!query.value) return;
	const match = filteredSites.value[0];
	if (match && match.name.toLowerCase() === query.value.toLowerCase()) {
		openSite(match.id);
	}
};
</script>
