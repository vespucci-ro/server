<template>
    <div class="w-[20vw] h-[20vw] bg-black/0 p-6 fixed top-0 right-0 flex flex-col">
        <div class="flex flex-row items-center justify-end gap-2">
            <div class="flex flex-row items-center gap-2">
                <div class="w-3 h-3 bg-pink-400/90 flex items-center justify-center rounded-full">
                    <div class="w-1 h-1 bg-pink-600 animate-ping rounded-full">

                    </div>
                </div>
                <!-- ID is typically static per session, but we can update it if needed. Hud:Update provides it. -->
                <span class="text-white font-gilroy-bold">{{ onlinePlayers }}</span>
            </div>
            <div class="flex flex-row items-center gap-2">
                <i class='fas fa-hashtag text-pink-400'></i>
                <span class="text-white font-gilroy-bold">{{ playerId }}</span>
            </div>
            <img :src="`/assets/logovespucci.webp`" class='w-[7vw]' />
        </div>
        <div class="flex flex-col items-end justify-start mt-5 gap-2">
            <div class="flex flex-row items-center gap-2">
                <div class="flex flex-col items-end">
                    <span class="text-white/50 font-gilroy-regular">Cash</span>
                    <div class="flex flex-row items-center gap-1">
                        <span class="text-pink-300">$</span>
                        <span class="text-white font-gilroy-bold -mt-1">{{ formatMoney(cashMoney) }}</span>
                    </div>
                </div>
                <div
                    class="w-8 h-8 bg-transparent border-l-[4px] -mr-7 border-l-pink-400 from-purple-500/50 to-purple-900/50 items-center flex justify-center">
                </div>
            </div>
            <div class="flex flex-row items-center gap-2" v-if="hasWeapon">
                <div class="flex flex-col items-end">
                    <span class="text-white/50 font-gilroy-regular">{{ weaponName }}</span>
                    <div class="flex flex-row items-center text-white/50 gap-1">
                        <span class="text-pink-300"></span>
                        <div class="flex flex-row text-pink-400 font-gilroy-bold items-center gap-1">{{ weaponAmmo }}
                        </div>/
                        <span class="text-white font-gilroy-regular -mt-1">{{ weaponTotalAmmo }}</span>
                    </div>
                </div>
                <div
                    class="w-8 h-8 bg-transparent border-l-[4px] -mr-7 border-l-pink-400 from-purple-500/50 to-purple-900/50 items-center flex justify-center">
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const mp = window.mp;

const playerId = ref(0);
const onlinePlayers = ref(0);
const cashMoney = ref(0);
const hasWeapon = ref(false);
const weaponName = ref('');
const weaponAmmo = ref(0);
const weaponTotalAmmo = ref(0);

const formatMoney = (value) => {
    return new Intl.NumberFormat('de-DE').format(value);
};

// Event Handlers
const onHudUpdate = (data) => {
    // Handling both parsed object or string JSON
    const d = typeof data === 'string' ? JSON.parse(data) : data;
    if (d.id !== undefined) playerId.value = d.id;
    if (d.onlinePlayers !== undefined) onlinePlayers.value = d.onlinePlayers;
    if (d.cash !== undefined) cashMoney.value = d.cash;
};

const onWeaponUpdate = (data) => {
    const d = typeof data === 'string' ? JSON.parse(data) : data;
    hasWeapon.value = d.hasWeapon;
    if (d.hasWeapon) {
        weaponName.value = d.weaponName || 'Unknown';
        weaponAmmo.value = d.ammoInClip || 0;
        weaponTotalAmmo.value = d.totalAmmo || 0;
    }
};

// onMounted(() => {
//     if (mp) {
//         mp.events.add('Hud:Update', onHudUpdate);
//         mp.events.add('Hud:WeaponUpdate', onWeaponUpdate);
//     }
// });

// onUnmounted(() => {
//     if (mp) {
//         mp.events.remove('Hud:Update', onHudUpdate);
//         mp.events.remove('Hud:WeaponUpdate', onWeaponUpdate);
//     }
// });
</script>
<style scoped>
@font-face {
    font-family: 'NFL Chargers 2007';
    font-style: normal;
    font-weight: 400;
    src: local('NFL Chargers 2007'), url('https://fonts.cdnfonts.com/s/12065/NFLCHARG.woff') format('woff');
}
</style>
