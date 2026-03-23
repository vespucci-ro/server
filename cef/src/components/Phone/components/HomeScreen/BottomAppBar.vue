<template>
    <div class="w-full h-fit px-4 mb-3 rounded-xl overflow-hidden">
        <div class="w-full h-full px-2 py-2 bg-black/20 backdrop-blur-md rounded-xl flex flex-row items-center justify-center gap-4">
            <!-- Dock Apps -->
            <div
                v-for="(app, key) in dockApps"
                :key="key"
                class="relative w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl cursor-pointer transition-transform hover:scale-105 shadow-md overflow-hidden"
                :style="{ backgroundColor: app.color }"
                @click="openApp(key)"
            >
                <!-- Background icon (larger, lower opacity) -->
                <i :class="app.icon" class="absolute text-5xl opacity-15"></i>

                <!-- Subtle top highlight -->
                <div class="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent rounded-t-2xl"></div>

                <!-- Icon -->
                <i :class="app.icon" class="relative z-10"></i>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { appConfig, phoneData, isAppInstalled } from '../../composables';

// Filter and sort dock apps
const dockApps = computed(() => {
    return Object.entries(appConfig)
        .filter(([key, app]) => app.location === 'dock' && isAppInstalled(key))
        .sort((a, b) => a[1].pos - b[1].pos)
        .reduce((acc, [key, app]) => {
            acc[key] = app;
            return acc;
        }, {});
});

const openApp = (appKey) => {
    phoneData.value.currentApp = appKey;
};
</script>
