<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <h2 class="text-white font-gilroy-bold text-sm">
                <i class="fa-solid fa-cog mr-2"></i>
                Setari MDT
            </h2>
        </div>

        <div class="flex-1 overflow-auto space-y-4 p-3">
            <!-- Theme Settings -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-palette mr-2"></i>
                    Tema
                </div>

                <div class="space-y-3">
                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Culoare Accent</label>
                        <CustomDropdown
                            v-model="settings.accentColor"
                            :options="accentColorOptions"
                            @update:modelValue="saveSettings"
                        />
                    </div>

                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Marime Text</label>
                        <CustomDropdown
                            v-model="settings.fontSize"
                            :options="fontSizeOptions"
                            @update:modelValue="saveSettings"
                        />
                    </div>
                </div>
            </div>

            <!-- Display Settings -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-display mr-2"></i>
                    Afisare
                </div>

                <div class="space-y-2">
                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Afiseaza Badge Personal</span>
                        <input type="checkbox" v-model="settings.showBadge" @change="saveSettings" class="w-4 h-4" />
                    </label>

                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Compact Mode (Lista Densa)</span>
                        <input type="checkbox" v-model="settings.compactMode" @change="saveSettings" class="w-4 h-4" />
                    </label>

                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Afiseaza Data/Ora</span>
                        <input type="checkbox" v-model="settings.showDateTime" @change="saveSettings" class="w-4 h-4" />
                    </label>
                </div>
            </div>

            <!-- Window Settings -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-window-restore mr-2"></i>
                    Ferestre
                </div>

                <div class="space-y-3">
                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Latime Implicita Fereastra (px)</label>
                        <input type="number" v-model.number="settings.defaultWidth" @change="saveSettings" min="300" max="1200" class="w-full bg-[#171d2f] text-white px-2 py-1 text-sm font-gilroy-regular" />
                    </div>

                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Numar Maxim Ferestre</label>
                        <CustomDropdown
                            v-model="settings.maxWindows"
                            :options="maxWindowsOptions"
                            @update:modelValue="saveSettings"
                        />
                    </div>
                </div>
            </div>

            <!-- Notifications -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-bell mr-2"></i>
                    Notificari
                </div>

                <div class="space-y-2">
                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Notificari Incidente Noi</span>
                        <input type="checkbox" v-model="settings.notifyIncidents" @change="saveSettings" class="w-4 h-4" />
                    </label>

                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Notificari Persoane Cautate</span>
                        <input type="checkbox" v-model="settings.notifyWanted" @change="saveSettings" class="w-4 h-4" />
                    </label>

                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Sunet Notificari</span>
                        <input type="checkbox" v-model="settings.notificationSound" @change="saveSettings" class="w-4 h-4" />
                    </label>
                </div>
            </div>

            <!-- Auto-refresh -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-rotate mr-2"></i>
                    Auto-Refresh
                </div>

                <div class="space-y-3">
                    <label class="flex items-center justify-between cursor-pointer">
                        <span class="text-white/60 text-xs font-gilroy-regular">Activat</span>
                        <input type="checkbox" v-model="settings.autoRefresh" @change="saveSettings" class="w-4 h-4" />
                    </label>

                    <div v-if="settings.autoRefresh">
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Interval (secunde)</label>
                        <CustomDropdown
                            v-model="settings.refreshInterval"
                            :options="refreshIntervalOptions"
                            @update:modelValue="saveSettings"
                        />
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-[#212941] p-3">
                <div class="text-white font-gilroy-bold text-sm mb-3">
                    <i class="fa-solid fa-bolt mr-2"></i>
                    Actiuni Rapide
                </div>

                <div class="space-y-2">
                    <button @click="resetToDefaults" class="w-full bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                        <i class="fa-solid fa-rotate-left mr-2"></i>
                        Reseteaza la Default
                    </button>

                    <button @click="exportSettings" class="w-full bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                        <i class="fa-solid fa-download mr-2"></i>
                        Exporta Setari
                    </button>
                </div>
            </div>

            <!-- Info -->
            <div class="bg-[#212941] p-3">
                <div class="text-white/40 text-xs font-gilroy-regular text-center">
                    MDT Version 2.0.0<br/>
                    Ultima actualizare: 25.01.2026
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, watch } from 'vue';
import CustomDropdown from './CustomDropdown.vue';

const emit = defineEmits(['settingsChanged']);

// Default settings
const defaultSettings = {
    accentColor: 'blue',
    fontSize: 'medium',
    showBadge: true,
    compactMode: false,
    showDateTime: true,
    defaultWidth: 600,
    maxWindows: 4,
    notifyIncidents: true,
    notifyWanted: true,
    notificationSound: true,
    autoRefresh: false,
    refreshInterval: 60
};

// Dropdown options
const accentColorOptions = [
    { value: 'blue', label: 'Albastru (Default)' },
    { value: 'green', label: 'Verde' },
    { value: 'red', label: 'Rosu' },
    { value: 'yellow', label: 'Galben' },
    { value: 'purple', label: 'Mov' },
    { value: 'orange', label: 'Portocaliu' }
];

const fontSizeOptions = [
    { value: 'small', label: 'Mic' },
    { value: 'medium', label: 'Mediu (Default)' },
    { value: 'large', label: 'Mare' }
];

const maxWindowsOptions = [
    { value: 2, label: '2 Ferestre' },
    { value: 3, label: '3 Ferestre' },
    { value: 4, label: '4 Ferestre (Default)' },
    { value: 5, label: '5 Ferestre' },
    { value: 6, label: '6 Ferestre' }
];

const refreshIntervalOptions = [
    { value: 10, label: '10 secunde' },
    { value: 30, label: '30 secunde' },
    { value: 60, label: '60 secunde' },
    { value: 120, label: '2 minute' },
    { value: 300, label: '5 minute' }
];

// Load settings from localStorage or use defaults
const savedSettings = localStorage.getItem('mdt-settings');
const settings = reactive(savedSettings ? JSON.parse(savedSettings) : { ...defaultSettings });

function saveSettings() {
    localStorage.setItem('mdt-settings', JSON.stringify(settings));
    emit('settingsChanged', settings);
    console.log('Settings saved:', settings);
}

function resetToDefaults() {
    Object.assign(settings, defaultSettings);
    saveSettings();
}

function exportSettings() {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = 'mdt-settings.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// Watch settings and apply changes
watch(() => settings.accentColor, (newColor) => {
    document.documentElement.style.setProperty('--accent-color', getAccentColor(newColor));
});

watch(() => settings.fontSize, (newSize) => {
    const sizeMap = { small: '0.875rem', medium: '1rem', large: '1.125rem' };
    document.documentElement.style.setProperty('--base-font-size', sizeMap[newSize]);
});

function getAccentColor(color) {
    const colors = {
        blue: '#3b82f6',
        green: '#10b981',
        red: '#ef4444',
        yellow: '#f59e0b',
        purple: '#8b5cf6',
        orange: '#f97316'
    };
    return colors[color] || colors.blue;
}

// Apply initial settings
getAccentColor(settings.accentColor);
</script>
