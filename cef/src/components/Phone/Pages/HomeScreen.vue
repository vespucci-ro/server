<template>
    <div class="w-full h-full relative">
        <!-- Blurred background layer -->
        <div class="absolute inset-0 bg-cover bg-center " :style="{ backgroundImage: `url(${phoneData.background})` }"></div>

        <!-- HomeScreen components -->
        <div class="absolute inset-0 h-full flex flex-col">
            <HomeApps class="flex-1" />
            <div class="mt-auto">
                <BottomAppBar />
            </div>
        </div>
    </div>
</template>

<script setup>
import { phoneData } from '../composables';
import BottomAppBar from '../components/HomeScreen/BottomAppBar.vue';
import HomeApps from '../components/HomeScreen/HomeApps.vue';
</script>
