<template>
    <div class="w-full h-full flex flex-col bg-[#111216] text-white font-montserrat">
        <!-- Header -->
        <div class="px-4 pt-12 pb-4">
            <h1 class="text-2xl font-semibold">Settings</h1>
            <div class="mt-3">
                <div class="bg-white/10 rounded-xl px-3 py-2 text-white/70 text-xs flex items-center gap-2">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <span>Caută</span>
                </div>
            </div>
        </div>

        <div class="flex-1 overflow-y-auto pb-8">
            <!-- Wireless -->
            <div class="px-4">
                <div class="text-[10px] uppercase text-white/40">Wireless & rețea</div>
                <div class="mt-2 rounded-2xl bg-white/10 border border-white/5 overflow-hidden">
                    <div class="row">
                        <div class="icon bg-orange-500/80"><i class="fa-solid fa-plane"></i></div>
                        <div class="flex-1">
                            <div class="text-sm">Airplane Mode</div>
                        </div>
                        <button @click="extraSettings.airplane = !extraSettings.airplane" :class="toggleClass(extraSettings.airplane)">
                            <span :class="toggleKnob(extraSettings.airplane)"></span>
                        </button>
                    </div>
                    <div class="row">
                        <div class="icon bg-blue-500/80"><i class="fa-solid fa-wifi"></i></div>
                        <div class="flex-1 text-sm">Wi‑Fi</div>
                        <button @click="extraSettings.wifi = !extraSettings.wifi" :class="toggleClass(extraSettings.wifi)">
                            <span :class="toggleKnob(extraSettings.wifi)"></span>
                        </button>
                    </div>
                    <div class="row">
                        <div class="icon bg-blue-400/80"><i class="fa-brands fa-bluetooth-b"></i></div>
                        <div class="flex-1 text-sm">Bluetooth</div>
                        <button @click="extraSettings.bluetooth = !extraSettings.bluetooth" :class="toggleClass(extraSettings.bluetooth)">
                            <span :class="toggleKnob(extraSettings.bluetooth)"></span>
                        </button>
                    </div>
                    <div class="row">
                        <div class="icon bg-green-500/80"><i class="fa-solid fa-tower-broadcast"></i></div>
                        <div class="flex-1 text-sm">Personal Hotspot</div>
                        <button @click="extraSettings.hotspot = !extraSettings.hotspot" :class="toggleClass(extraSettings.hotspot)">
                            <span :class="toggleKnob(extraSettings.hotspot)"></span>
                        </button>
                    </div>
                </div>
                <div class="text-[10px] text-white/40 mt-1">* doar pentru aspect</div>
            </div>

            <!-- Sounds -->
            <div class="px-4 mt-6">
                <div class="text-[10px] uppercase text-white/40">Sunete</div>
                <div class="mt-2 rounded-2xl bg-white/10 border border-white/5 overflow-hidden p-4 space-y-4">
                    <div>
                        <div class="flex items-center justify-between text-xs text-white/70 mb-2">
                            <span>Volum apel</span>
                            <span>{{ extraSettings.callVolume }}%</span>
                        </div>
                        <input type="range" v-model.number="extraSettings.callVolume" min="0" max="100" class="slider" />
                    </div>
                    <div>
                        <div class="flex items-center justify-between text-xs text-white/70 mb-2">
                            <span>Volum notificări</span>
                            <span>{{ extraSettings.notificationVolume }}%</span>
                        </div>
                        <input type="range" v-model.number="extraSettings.notificationVolume" min="0" max="100" class="slider" />
                    </div>
                    <div class="row no-border">
                        <div class="icon bg-purple-500/80"><i class="fa-solid fa-mobile-screen-button"></i></div>
                        <div class="flex-1 text-sm">Vibrații</div>
                        <button @click="extraSettings.vibration = !extraSettings.vibration" :class="toggleClass(extraSettings.vibration)">
                            <span :class="toggleKnob(extraSettings.vibration)"></span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Display & Wallpaper -->
            <div class="px-4 mt-6">
                <div class="text-[10px] uppercase text-white/40">Afișaj</div>
                <div class="mt-2 rounded-2xl bg-white/10 border border-white/5 overflow-hidden">
                    <div class="row">
                        <div class="icon bg-yellow-500/80"><i class="fa-solid fa-sun"></i></div>
                        <div class="flex-1">
                            <div class="text-sm">Luminozitate</div>
                            <div class="text-[10px] text-white/50">{{ phoneData.brightness }}%</div>
                        </div>
                    </div>
                    <div class="px-4 pb-4">
                        <input type="range" v-model.number="phoneData.brightness" @input="debounceSave" min="10" max="100" class="slider" />
                    </div>
                    <div class="row">
                        <div class="icon bg-blue-400/80"><i class="fa-solid fa-expand"></i></div>
                        <div class="flex-1">
                            <div class="text-sm">Mărime Telefon</div>
                            <div class="text-[10px] text-white/50">{{ phoneData.scale }}%</div>
                        </div>
                    </div>
                    <div class="px-4 pb-4">
                        <input type="range" v-model.number="phoneData.scale" @input="debounceSave" min="60" max="140" class="slider" />
                    </div>
                    <div class="row">
                        <div class="icon bg-pink-500/80"><i class="fa-solid fa-image"></i></div>
                        <div class="flex-1">
                            <div class="text-sm">Wallpaper</div>
                            <div class="text-[10px] text-white/50">Link imagine</div>
                        </div>
                        <i class="fa-solid fa-chevron-right text-white/40 text-xs"></i>
                    </div>
                    <div class="px-4 pb-4">
                        <input
                            type="text"
                            v-model="phoneData.background"
                            @blur="saveSettings"
                            placeholder="https://example.com/image.png"
                            class="w-full bg-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder-white/30 focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            <!-- Privacy -->
            <div class="px-4 mt-6">
                <div class="text-[10px] uppercase text-white/40">Confidențialitate</div>
                <div class="mt-2 rounded-2xl bg-white/10 border border-white/5 overflow-hidden">
                    <div class="row">
                        <div class="icon bg-rose-500/80"><i class="fa-solid fa-user-shield"></i></div>
                        <div class="flex-1 text-sm">Permisiuni aplicații</div>
                        <i class="fa-solid fa-chevron-right text-white/40 text-xs"></i>
                    </div>
                    <div class="px-4 pb-4 space-y-2">
                        <div
                            v-for="app in permissionApps"
                            :key="app.id"
                            class="flex items-center justify-between"
                        >
                            <div class="flex items-center gap-2">
                                <div class="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px]" :style="{ backgroundColor: app.color }">
                                    <i :class="app.icon"></i>
                                </div>
                                <span class="text-white text-xs">{{ app.name }}</span>
                            </div>
                            <button @click="togglePermission(app.id)" :class="toggleClass(extraSettings.permissions[app.id])">
                                <span :class="toggleKnob(extraSettings.permissions[app.id])"></span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- General -->
            <div class="px-4 mt-6">
                <div class="text-[10px] uppercase text-white/40">General</div>
                <div class="mt-2 rounded-2xl bg-white/10 border border-white/5 overflow-hidden">
                    <div class="row">
                        <div class="icon bg-green-500/80"><i class="fa-solid fa-phone"></i></div>
                        <div class="flex-1">
                            <div class="text-sm">Număr telefon</div>
                            <div class="text-[10px] text-white/50">{{ phoneData.phoneNumber || 'Loading...' }}</div>
                        </div>
                    </div>
                    <div class="row no-border">
                        <div class="icon bg-blue-500/80"><i class="fa-solid fa-bell"></i></div>
                        <div class="flex-1 text-sm">Silent Mode</div>
                        <button @click="toggleSilent" :class="toggleClass(phoneData.isSilent)">
                            <span :class="toggleKnob(phoneData.isSilent)"></span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, reactive, watch } from 'vue';
import { appConfig, phoneData } from '../composables/index.js';

let saveTimeout = null;
let extraSaveTimeout = null;

const extraSettingsKey = 'phone-settings-extra-v2';

const extraSettings = reactive({
    callVolume: 70,
    notificationVolume: 70,
    vibration: true,
    wifi: true,
    bluetooth: false,
    hotspot: false,
    airplane: false,
    permissions: {},
});

const permissionApps = computed(() => {
    return Object.entries(appConfig)
        .map(([id, app]) => ({ id, name: app.name, icon: app.icon, color: app.color }))
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(0, 8);
});

const closeApp = () => {
    phoneData.value.currentApp = null;
};

const toggleSilent = () => {
    phoneData.value.isSilent = !phoneData.value.isSilent;
    if (phoneData.value.isSilent) {
        phoneData.value.volume = 0;
    }
    saveSettings();
};

const loadExtraSettings = () => {
    try {
        const saved = localStorage.getItem(extraSettingsKey);
        if (saved) {
            const parsed = JSON.parse(saved);
            Object.assign(extraSettings, parsed || {});
        }
    } catch (e) {
        // ignore
    }

    permissionApps.value.forEach((app) => {
        if (extraSettings.permissions[app.id] === undefined) {
            extraSettings.permissions[app.id] = true;
        }
    });

};

const saveExtraSettings = () => {
    if (extraSaveTimeout) clearTimeout(extraSaveTimeout);
    extraSaveTimeout = setTimeout(() => {
        localStorage.setItem(extraSettingsKey, JSON.stringify(extraSettings));
    }, 300);
};

const togglePermission = (appId) => {
    extraSettings.permissions[appId] = !extraSettings.permissions[appId];
};


const saveSettings = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:settings:update', phoneData.value.brightness, phoneData.value.volume, phoneData.value.isSilent, phoneData.value.background, phoneData.value.scale);
    }
};

const debounceSave = () => {
    if (saveTimeout) {
        clearTimeout(saveTimeout);
    }
    saveTimeout = setTimeout(() => {
        saveSettings();
    }, 500);
};

watch(
    () => extraSettings,
    () => saveExtraSettings(),
    { deep: true }
);

onMounted(() => {
    loadExtraSettings();
});

const toggleClass = (value) => {
    return [
        'relative w-12 h-7 rounded-full transition-all duration-200',
        value ? 'bg-blue-500/80' : 'bg-white/20'
    ];
};

const toggleKnob = (value) => {
    return [
        'absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-lg transition-all duration-200',
        value ? 'right-0.5' : 'left-0.5'
    ];
};
</script>

<style scoped>
/* iOS-style rows */
.row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.row.no-border {
    border-bottom: none;
}

.icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 12px;
}

.slider {
    width: 100%;
    height: 6px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 999px;
    appearance: none;
    cursor: pointer;
}

.slider::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: white;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.35);
}

.slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: white;
    border: none;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.35);
}
</style>
