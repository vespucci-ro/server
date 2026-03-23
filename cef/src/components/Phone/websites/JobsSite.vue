<template>
	<div class="w-full h-full text-white font-montserrat">
		<div class="min-h-full bg-gradient-to-br from-[#0b0f1a] via-[#0f1324] to-[#141a32] px-4 pt-10 pb-6">
			<div class="flex items-center justify-between">
				<div>
					<div class="text-xs text-white/60">jobs://board</div>
					<h1 class="text-2xl font-semibold mt-1">City Jobs</h1>
					<p class="text-sm text-white/60 mt-1">Find work, compare payroll, apply instantly.</p>
				</div>
				<button
					v-if="selectedJob"
					class="text-xs text-white/70 rounded-full px-3 py-1 bg-white/10 border border-white/10"
					@click="selectedJob = null"
				>
					Back
				</button>
			</div>

			<div v-if="!selectedJob" class="mt-6 space-y-4">
				<div class="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl p-4 shadow-xl">
					<div class="flex items-center justify-between">
						<div>
							<div class="text-xs text-white/60">Recommended</div>
							<div class="text-base font-semibold mt-1">Top picks this week</div>
						</div>
						<div class="w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-white/70">
							<i class="fa-solid fa-briefcase"></i>
						</div>
					</div>
				</div>

				<div
					v-for="job in jobs"
					:key="job.id"
					class="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl p-4 shadow-xl"
				>
					<div class="flex items-center gap-4">
						<div class="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-white/70">
							<i class="fa-solid fa-briefcase text-lg"></i>
						</div>
						<div class="flex-1">
							<div class="flex items-center justify-between">
								<h2 class="text-base font-semibold">{{ job.name }}</h2>
								<span class="text-xs text-white/70">{{ job.payment }}</span>
							</div>
							<p class="text-xs text-white/60 mt-1">{{ job.description }}</p>
							<div class="mt-2 flex flex-wrap gap-2">
								<span
									v-for="tag in job.tags"
									:key="tag"
									class="px-2 py-1 rounded-full text-[10px] bg-white/10 text-white/70 border border-white/10"
								>
									{{ tag }}
								</span>
							</div>
						</div>
					</div>
					<div class="mt-3 flex items-center justify-between">
						<button
							class="px-4 py-2 rounded-full bg-white/10 text-xs border border-white/10"
							@click="selectedJob = job"
						>
							View details
						</button>
						<button
							class="px-4 py-2 rounded-full bg-pink-500/80 text-xs"
							@click="selectedJob = job"
						>
							Quick apply
						</button>
					</div>
				</div>
			</div>

			<div v-else class="mt-6">
				<div class="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl p-4 shadow-xl">
					<div class="flex items-center gap-4">
						<div class="w-20 h-20 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-white/70">
							<i class="fa-solid fa-briefcase text-2xl"></i>
						</div>
						<div class="flex-1">
							<h2 class="text-lg font-semibold">{{ selectedJob.name }}</h2>
							<p class="text-xs text-white/60 mt-1">{{ selectedJob.description }}</p>
							<div class="mt-2 text-sm font-semibold text-white">{{ selectedJob.payment }}</div>
						</div>
					</div>

					<div class="mt-4">
						<div class="text-xs text-white/60">Responsibilities</div>
						<ul class="mt-2 space-y-2">
							<li
								v-for="detail in selectedJob.details"
								:key="detail"
								class="rounded-2xl border border-white/10 bg-white/10 p-3 text-xs text-white/70"
							>
								{{ detail }}
							</li>
						</ul>
					</div>

					<button class="mt-4 w-full py-3 rounded-2xl bg-pink-500/80 text-sm">
						Apply now
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { jobs } from './jobs';
import type { JobConfig } from './jobs';

const selectedJob = ref<JobConfig | null>(null);
</script>
