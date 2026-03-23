<template>
    <div class="absolute top-0 left-0 w-full h-fit mt-3 px-3 flex flex-row items-center z-50 justify-between">
        <div class="flex flex-row items-center gap-2">
           <i class="fa-jelly-fill fa-regular fa-signal-bars-good text-white"></i>
           <i class="fa-utility-fill fa-semibold fa-wifi text-white"></i>
        </div>
        <!-- camera punch -->
        <div class="w-5 h-5 bg-black rounded-full flex items-center justify-center">
            <div class="w-3 h-3 bg-gray-800 rounded-full"></div>
        </div>
        <div class="text-white font-bold font-montserrat text-sm">
            {{ phoneData.time }}
        </div>
    </div>
</template>
<script setup>
import { phoneData } from '../composables';


</script>
