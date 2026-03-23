<template>
    <div class="w-full h-full flex flex-col gap-2">
        <!-- Controls -->
        <div class="bg-[#212941] p-2 flex gap-2 items-center">
            <button
                @click="toggleMarkers('static')"
                :class="showStatic ? 'bg-blue-500' : 'bg-[#171d2f]'"
                class="px-3 py-1 text-white text-xs font-gilroy-bold uppercase transition hover:bg-blue-600"
            >
                <i class="fa-solid fa-map-pin mr-1"></i>
                Locații Statice
            </button>
            <button
                @click="toggleMarkers('backup')"
                :class="showBackup ? 'bg-red-500' : 'bg-[#171d2f]'"
                class="px-3 py-1 text-white text-xs font-gilroy-bold uppercase transition hover:bg-red-600"
            >
                <i class="fa-solid fa-bell mr-1"></i>
                Backup Activ ({{ backupMarkers.length }})
            </button>
            <button
                @click="clearOldBackups"
                class="px-3 py-1 bg-[#171d2f] hover:bg-[#1e2538] text-white/60 hover:text-white text-xs font-gilroy-bold uppercase transition"
            >
                <i class="fa-solid fa-trash mr-1"></i>
                Curăță Vechi
            </button>
            <button
                @click="toggleMarkers('officers')"
                :class="showOfficers ? 'bg-green-600' : 'bg-[#171d2f]'"
                class="px-3 py-1 text-white text-xs font-gilroy-bold uppercase transition hover:bg-green-700 ml-auto"
            >
                <i class="fa-solid fa-user-shield mr-1"></i>
                Ofițeri ON DUTY ({{ officerMarkers.length }})
            </button>

            <!-- Vehicle tracking by plate -->
            <div class="flex items-center gap-2 ml-4">
                <input
                    v-model="trackPlate"
                    type="text"
                    placeholder="Număr înmatriculare"
                    class="px-2 py-1 bg-[#171d2f] text-white text-xs font-gilroy-regular border border-white/10 focus:outline-none focus:border-blue-500 w-40"
                />
                <button
                    @click="startTrackVehicle"
                    class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-gilroy-bold uppercase transition"
                >
                    <i class="fa-solid fa-car mr-1"></i>
                    Urmărește vehicul
                </button>
            </div>
        </div>

        <!-- Map -->
        <div class="flex-1 bg-[#171d2f]">
            <GTAVMapTest ref="mapComponent" :markers="visibleMarkers" />
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, inject } from 'vue';
import GTAVMapTest from '../GTAVMapTest.vue';

const mp = window.mp;

const mapComponent = ref(null);
const showStatic = ref(true);
const showBackup = ref(true);
const showOfficers = ref(true);

// Inject global backup markers from parent
const globalBackupMarkers = inject('globalBackupMarkers', ref([]));

// Inject global static markers from parent (BlipManager)
const globalStaticMarkers = inject('globalStaticMarkers', ref([]));

// Inject global live officer markers
const globalOfficerMarkers = inject('globalOfficerMarkers', ref([]));

// Inject global tracked vehicle markers
const globalTrackedVehicleMarkers = inject('globalTrackedVehicleMarkers', ref([]));

// Fallback static location markers (if BlipManager is empty)
const fallbackStaticMarkers = ref([
    {
        id: 'marker1',
        gameX: -75.625,
        gameY: -819.129,
        label: 'Politie HQ',
        color: '#3b82f6',
        blipId: 60
    },
    {
        id: 'marker2',
        gameX: 0,
        gameY: 0,
        label: 'Centru',
        color: '#ef4444',
        blipId: 93
    },
    {
        id: 'marker3',
        gameX: 150.5,
        gameY: -500.2,
        label: 'Spital',
        color: '#22c55e',
        blipId: 61
    },
    {
        id: 'marker4',
        gameX: -200.8,
        gameY: 300.4,
        label: 'Banca',
        color: '#eab308',
        blipId: 108
    },
    {
        id: 'marker5',
        gameX: 400.3,
        gameY: -900.1,
        label: 'Magazin Arme',
        color: '#f97316',
        blipId: 110
    },
    {
        id: 'marker6',
        gameX: -600.7,
        gameY: 200.5,
        label: 'Benzinarie',
        color: '#06b6d4',
        blipId: 361
    },
    {
        id: 'marker7',
        gameX: 250.4,
        gameY: 450.8,
        label: 'Magazin 24/7',
        color: '#84cc16',
        blipId: 52
    },
    {
        id: 'marker8',
        gameX: -450.2,
        gameY: -650.3,
        label: 'Garaj Mecanic',
        color: '#a855f7',
        blipId: 402
    }
]);

// Use global backup markers instead of local
const backupMarkers = globalBackupMarkers;

// Live officer markers
const officerMarkers = globalOfficerMarkers;

// Tracked vehicle markers
const trackedVehicleMarkers = globalTrackedVehicleMarkers;

const trackPlate = ref('');

const visibleMarkers = computed(() => {
    const markers = [];
    if (showStatic.value) {
        // Use globalStaticMarkers from BlipManager if available, otherwise fallback
        const staticSource = globalStaticMarkers.value.length > 0 ? globalStaticMarkers.value : fallbackStaticMarkers.value;
        markers.push(...staticSource);
    }
    if (showBackup.value) {
        markers.push(...backupMarkers.value);
    }
    if (showOfficers.value) {
        markers.push(...officerMarkers.value);
    }

    // Always show tracked vehicles if any are present
    if (trackedVehicleMarkers.value && trackedVehicleMarkers.value.length > 0) {
        markers.push(...trackedVehicleMarkers.value);
    }

    console.log('[MAP] visibleMarkers computed. Static:', showStatic.value, 'Backup:', showBackup.value, 'Total:', markers.length);
    console.log('[MAP] Static source:', globalStaticMarkers.value.length > 0 ? 'BlipManager' : 'Fallback');
    console.log('[MAP] Backup markers:', JSON.stringify(backupMarkers.value));

    return markers;
});

function toggleMarkers(type) {
    if (type === 'static') {
        showStatic.value = !showStatic.value;
    } else if (type === 'backup') {
        showBackup.value = !showBackup.value;
    } else if (type === 'officers') {
        showOfficers.value = !showOfficers.value;
    }
}

function addBackupMarker(data) {
    // This function is now handled by parent component (MDTPolitie.vue)
    // which adds markers to globalBackupMarkers
    console.log('[MAP] Backup marker should be in global store');
}

function clearOldBackups() {
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000;
    backupMarkers.value = backupMarkers.value.filter(marker => {
        return (now - marker.time) < fiveMinutes;
    });

    console.log('[MAP] Cleared old backup markers');
}

function startTrackVehicle() {
    const plate = trackPlate.value.trim();
    if (!plate || !mp || !mp.events) return;

    console.log('[MAP] Starting vehicle tracking for plate:', plate);
    mp.events.call('mdt:map:startTrackVehicle', plate);
}

function getPriorityColor(priority) {
    const colors = {
        'URGENT': '#ef4444',
        'HIGH': '#f97316',
        'MEDIUM': '#eab308',
        'LOW': '#22c55e'
    };
    return colors[priority] || '#3b82f6';
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
}

onMounted(() => {
    console.log('[MAP] MapPage mounted, backup markers count:', backupMarkers.value.length);

    // Request blips from client ONLY if we don't already have static markers
    if (mp && mp.events && (!globalStaticMarkers.value || globalStaticMarkers.value.length === 0)) {
        console.log('[MAP] Requesting blips from client (no cached static markers)...');
        mp.events.call('mdt:map:requestBlips');
    } else {
        console.log('[MAP] Using cached static markers, not requesting blips again. Count:', globalStaticMarkers.value.length);
    }
});

onUnmounted(() => {
    console.log('[MAP] MapPage unmounted');
});
</script>
