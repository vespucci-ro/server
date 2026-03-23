<template>
    <div
        v-if="isVisible"
        class="w-[70vw] overflow-hidden h-[50vw] flex flex-col items-center justify-between bg-[#212941] fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        :class="[fontSizeClass, accentClass]"
        :style="customStyles"
    >
        <!-- Top panel -->
        <div class="w-full h-fit pr-3 bg-[#171d2f] flex flex-row items-center justify-between">
            <div class="flex flex-row items-center">
                <img :src="`/assets/mdtpolitie/lspdbadge.webp`" class="w-12 h-12 m-4" />
                <div class="flex flex-col font-gilroy-bold">
                    <h1 class="text-yellow-400 text-2xl font-bold">Sistem de Date al Politiei</h1>
                    <h2 class="text-white/50 font-gilroy-light text-sm">Departamentul de Politie Los Santos</h2>
                </div>
            </div>
            <div class="flex flex-row items-center gap-1 bg-white px-2 py-1" v-if="mdtSettings.showBadge">
                <span class="text-black/70 font-gilroy-light">({{ myDetails.id }})</span>
                <span class="text-black text-sm font-gilroy-bold">{{ myDetails.name }}</span>
                <span class="text-black/50 text-sm font-gilroy-bold">|</span>
                <span class="text-black/90 text-sm font-gilroy-regular">{{ myDetails.rank }}</span>
            </div>
            <div class="flex items-center gap-2">
                <!-- Notifications Button -->
                <button
                    @click="toggleNotifications"
                    class="relative px-3 py-1 text-xs font-gilroy-bold transition bg-[#212941] hover:bg-[#252d47] text-white"
                >
                    <i class="fa-solid fa-bell text-lg"></i>
                    <span v-if="unreadNotifications > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-gilroy-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {{ unreadNotifications > 9 ? '9+' : unreadNotifications }}
                    </span>
                </button>
                <button
                    @click="toggleDuty"
                    class="px-3 py-1 text-xs font-gilroy-bold transition"
                    :class="myDetails.status === 'ON_DUTY' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-500 hover:bg-gray-600 text-white'"
                >
                    <i class="fa-solid fa-briefcase mr-1"></i>
                    {{ myDetails.status === 'ON_DUTY' ? 'ON DUTY' : 'OFF DUTY' }}
                </button>
                <button @click="closeMDT" class="text-white/60 hover:text-red-500 transition">
                    <i class="fa-solid fa-times text-xl"></i>
                </button>
            </div>
        </div>

        <!-- Notifications Panel -->
        <div v-if="showNotificationsPanel" class="absolute top-16 right-3 bg-[#212941] border-l-4 border-blue-500 w-[450px] max-h-[500px] z-50 shadow-2xl">
            <div class="p-3 bg-[#171d2f] flex items-center justify-between border-b border-white/5">
                <div class="text-white font-gilroy-bold text-sm uppercase">Notificări</div>
                <button @click="clearAllNotifications" class="text-white/60 hover:text-white text-xs font-gilroy-bold uppercase">
                    <i class="fa-solid fa-trash mr-1"></i>
                    Șterge Tot
                </button>
            </div>
            <div class="overflow-y-auto max-h-[440px]">
                <div v-if="allNotifications.length === 0" class="p-8 text-center text-white/40 text-sm">
                    Nicio notificare
                </div>
                <div
                    v-else
                    v-for="notif in allNotifications"
                    :key="notif.id"
                    class="p-3 border-b border-white/5 hover:bg-[#1e2538] transition cursor-pointer"
                    :class="notif.read ? 'opacity-60' : ''"
                    @click="markAsRead(notif.id)"
                >
                    <div class="flex items-start gap-3">
                        <i :class="getNotifIcon(notif.priority)" class="text-lg mt-1"></i>
                        <div class="flex-1">
                            <div class="text-white font-gilroy-bold text-sm">{{ notif.title }}</div>
                            <div class="text-white/60 text-xs font-gilroy-regular">{{ notif.officer }}</div>
                            <div class="text-white/80 text-xs font-gilroy-regular mt-1">{{ notif.message }}</div>
                            <div class="flex items-center justify-between mt-2">
                                <div class="text-white/40 text-xs">{{ formatNotifTime(notif.time) }}</div>
                                <button
                                    v-if="notif.hasLocation"
                                    @click.stop="openNotifLocation(notif)"
                                    class="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-2 py-1 text-xs font-gilroy-bold uppercase"
                                >
                                    <i class="fa-solid fa-map-marker-alt mr-1"></i>
                                    Vezi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="w-full flex-1 flex flex-row items-center justify-between overflow-hidden">
            <!-- Left panel -->
            <div class="w-[40px] h-full bg-[#171d2f] flex flex-col justify-end items-start">
                <button
                    v-for="btn in navBtns"
                    :key="btn.id"
                    @click="togglePage(btn.id)"
                    class="w-full h-10 flex flex-col items-center justify-center transition relative group border-b-[4px] hover-accent-border"
                    :class="openPages.includes(btn.id) ? 'bg-[#252d47]' : 'border-transparent'"
                    :style="openPages.includes(btn.id) ? { borderBottomColor: getAccentColorValue(mdtSettings.accentColor) } : {}"
                >
                    <i :class="`fa-solid fa-${btn.icon} text-white text-lg`"></i>
                    <span class="absolute left-full ml-2 px-3 py-1 bg-[#171d2f] text-white text-sm font-gilroy-regular whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none">
                        {{ btn.label }}
                    </span>
                </button>
            </div>
            <!-- Main content area -->
            <div class="w-full h-full flex flex-row gap-2 p-1 bg-[#212941] overflow-hidden">
                <template v-for="pageId in openPages" :key="pageId">
                    <div
                        class="h-full bg-[#171d2f] flex flex-col overflow-hidden relative group"
                        :style="{ width: pageWidths[pageId] + 'px', minWidth: '300px' }"
                    >
                        <!-- Page header -->
                        <div class="w-full h-10 bg-[#1a2138] flex items-center justify-between px-3">
                            <span class="text-white font-gilroy-bold text-sm">{{ getPageLabel(pageId) }}</span>
                            <button @click="closePage(pageId)" class="text-white/60 hover:text-white transition">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </div>
                        <!-- Page content -->
                        <div class="w-full h-full overflow-auto p-3">
                            <component
                                :is="getPageComponent(pageId)"
                                @openRecord="openRecordDetail"
                                @createRecord="openCreateRecord"
                                @recordCreated="onRecordCreated"
                                @openIncident="openIncidentDetail"
                                @createIncident="openCreateIncident"
                                @incidentCreated="onIncidentCreated"
                                @openFine="openFineDetail"
                                @createFine="openCreateFine"
                                @fineCreated="onFineCreated"
                                @openVehicle="openVehicleDetail"
                                @createVehicle="openCreateVehicle"
                                @vehicleCreated="onVehicleCreated"
                                @openReport="openReportDetail"
                                @createReport="openCreateReport"
                                @reportCreated="onReportCreated"
                                @openComplaint="openComplaintDetail"
                                @createComplaint="openCreateComplaint"
                                @complaintCreated="onComplaintCreated"
                                @openOfficer="openOfficerDetail"
                                @settingsChanged="onSettingsChanged"
                                :isBoss="myDetails.isBoss"
                                v-bind="pageParams[pageId] || {}"
                            />
                        </div>
                        <!-- Resize handle -->
                        <div
                            class="absolute top-0 right-0 w-2 h-full cursor-ew-resize hover:bg-blue-500/30 transition opacity-0 group-hover:opacity-100"
                            @mousedown="startResize($event, pageId)"
                        ></div>
                    </div>
                </template>
            </div>
        </div>
        <!-- bottom panel(date(dd/mm/yyy hh:mm in right side)) -->
        <div v-if="mdtSettings.showDateTime" class="w-full h-fit pr-3 bg-[#171d2f] flex flex-row items-center justify-end">
            <span class="text-lime-400 text-xs font-gilroy-regular py-2">
                {{ new Date().toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' }) }}
                {{ new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }) }}
            </span>
        </div>
    </div>

    <!-- Notification System (Always visible even when MDT is closed) -->
    <MDTNotification ref="notificationManager" />
</template>
<script setup>
import { ref, computed, h, onMounted, onUnmounted, provide } from 'vue';

// Initialize mp object
const mp = window.mp;

const isVisible = ref(false);

import DashboardPage from './MDTPolitiePages/DashboardPage.vue';
import RecordsPage from './MDTPolitiePages/RecordsPage.vue';
import MapPage from './MDTPolitiePages/MapPage.vue';
import BackupCodesPage from './MDTPolitiePages/BackupCodesPage.vue';
import RecordDetailPage from './MDTPolitiePages/RecordDetailPage.vue';
import CreateRecordPage from './MDTPolitiePages/CreateRecordPage.vue';
import LogsPage from './MDTPolitiePages/LogsPage.vue';
import IncidentsPage from './MDTPolitiePages/IncidentsPage.vue';
import IncidentDetailPage from './MDTPolitiePages/IncidentDetailPage.vue';
import CreateIncidentPage from './MDTPolitiePages/CreateIncidentPage.vue';
import FinesPage from './MDTPolitiePages/FinesPage.vue';
import FineDetailPage from './MDTPolitiePages/FineDetailPage.vue';
import CreateFinePage from './MDTPolitiePages/CreateFinePage.vue';
import VehiclesPage from './MDTPolitiePages/VehiclesPage.vue';
import VehicleDetailPage from './MDTPolitiePages/VehicleDetailPage.vue';
import CreateVehiclePage from './MDTPolitiePages/CreateVehiclePage.vue';
import WantedPage from './MDTPolitiePages/WantedPage.vue';
import SettingsPage from './MDTPolitiePages/SettingsPage.vue';
import ReportsPage from './MDTPolitiePages/ReportsPage.vue';
import ReportDetailPage from './MDTPolitiePages/ReportDetailPage.vue';
import CreateReportPage from './MDTPolitiePages/CreateReportPage.vue';
import ComplaintsPage from './MDTPolitiePages/ComplaintsPage.vue';
import ComplaintDetailPage from './MDTPolitiePages/ComplaintDetailPage.vue';
import CreateComplaintPage from './MDTPolitiePages/CreateComplaintPage.vue';
import RosterPage from './MDTPolitiePages/RosterPage.vue';
import OfficerDetailPage from './MDTPolitiePages/OfficerDetailPage.vue';
import MDTNotification from './MDTNotification.vue';

const notificationManager = ref(null);
const showNotificationsPanel = ref(false);
const allNotifications = ref([]);
const unreadNotifications = ref(0);
let notificationIdCounter = 0;

// Global backup markers store
const globalBackupMarkers = ref([]);

// Global static markers from BlipManager
const globalStaticMarkers = ref([]);

// Global live officer position markers
const globalOfficerMarkers = ref([]);

// Global tracked vehicle markers (by plate)
const globalTrackedVehicleMarkers = ref([]);

// Provide to child components
provide('globalBackupMarkers', globalBackupMarkers);
provide('globalStaticMarkers', globalStaticMarkers);
provide('globalOfficerMarkers', globalOfficerMarkers);
provide('globalTrackedVehicleMarkers', globalTrackedVehicleMarkers);

const openPages = ref(['dashboard']);
const pageParams = ref({}); // Store params for each page

// Settings with defaults
const mdtSettings = ref({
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
});

const pageWidths = ref({
    dashboard: 600,
    records: 600,
    map: 800,
    incidents: 600,
    fines: 600,
    vehicles: 600,
    wanted: 600,
    complaints: 600,
    reports: 600,
    roster: 600,
    logs: 600,
    settings: 600
});

let resizingPage = null;
let startX = 0;
let startWidth = 0;

// Keyboard handler
function handleKeyPress(event) {
    if (event.key === 'Escape' && isVisible.value) {
        closeMDT();
    }
}

// Combined mount hook
onMounted(() => {
    const savedSettings = localStorage.getItem('mdt-settings');
    if (savedSettings) {
        Object.assign(mdtSettings.value, JSON.parse(savedSettings));
    }
    applyTheme();

    // Add ESC key listener
    window.addEventListener('keydown', handleKeyPress);

    // Listen for MDT open event
    if (mp && mp.events) {
        mp.events.add('mdt:open', () => {
            isVisible.value = true;
        });

        // Listen for access data from client
        mp.events.add('mdt:setAccess', (dataJson) => {
            const data = JSON.parse(dataJson);
            if (data.success && data.officer) {
                // Ensure rank is always a string, not an object
                let rankString = 'Unknown';
                if (typeof data.officer.rank === 'string') {
                    rankString = data.officer.rank;
                } else if (typeof data.officer.rank === 'number') {
                    rankString = String(data.officer.rank);
                } else if (typeof data.officer.rank === 'object' && data.officer.rank !== null) {
                    // If it's an object, extract the label or name
                    rankString = data.officer.rank.label || data.officer.rank.name || 'Unknown';
                }

                myDetails.value = {
                    name: data.officer.name,
                    id: data.officer.id.toString(),
                    rank: rankString,
                    isBoss: data.isBoss,
                    status: data.officer.status || 'OFF_DUTY'
                };
            }
        });

        // Listen for duty toggle response
        mp.events.add('mdt:dutyToggled', (responseJson) => {
            const response = JSON.parse(responseJson);
            if (response.success) {
                myDetails.value.status = response.status;
            }
        });

        // Listen for backup notifications
        mp.events.add('mdt:notification:add', (dataJson) => {
            try {
                const data = JSON.parse(dataJson);
                addNotificationToList(data);
            } catch (e) {
                console.error('[MDT] Error parsing notification:', e);
            }
        });

        // Listen for map backup markers
        mp.events.add('mdt:map:addBackup', (dataJson) => {
            try {
                console.log('[MDT CEF] ===== RECEIVED MAP BACKUP EVENT =====');
                console.log('[MDT CEF] Raw dataJson:', dataJson);

                const data = JSON.parse(dataJson);
                console.log('[MDT CEF] Parsed data:', JSON.stringify(data));

                // Add to global store
                const markerId = `backup-${Date.now()}-${Math.random()}`;
                const marker = {
                    id: markerId,
                    gameX: data.x,
                    gameY: data.y,
                    label: `${data.code} - ${data.officer}\n${data.description}\n${formatTime(data.time)}`,
                    color: getPriorityColor(data.priority),
                    blipId: 60, // Use police blip icon (same as Police HQ)
                    time: data.time,
                    officer: data.officer,
                    code: data.code,
                    description: data.description,
                    priority: data.priority
                };

                console.log('[MDT CEF] Created marker object:', JSON.stringify(marker));
                globalBackupMarkers.value.push(marker);
                console.log('[MDT CEF] Pushed to globalBackupMarkers. Total count:', globalBackupMarkers.value.length);
                console.log('[MDT CEF] All backup markers:', JSON.stringify(globalBackupMarkers.value));
            } catch (e) {
                console.error('[MDT CEF] Error adding backup marker:', e);
                console.log('[MDT CEF] ERROR:', String(e));
            }
        });

        // Listen for all blips from BlipManager
        mp.events.add('mdt:map:setBlips', (dataJson) => {
            try {
                console.log('[MDT CEF] ===== RECEIVED ALL BLIPS =====');
                console.log('[MDT CEF] Raw dataJson:', dataJson);
                const blips = JSON.parse(dataJson);
                console.log('[MDT CEF] Received', blips.length, 'blips');
                console.log('[MDT CEF] First blip sample:', JSON.stringify(blips[0]));

                // Convert blips to marker format
                globalStaticMarkers.value = blips.map((blip, index) => {
                    const hexColor = getBlipColor(blip.color);
                    console.log(`[MDT CEF] Blip ${index}: color ID ${blip.color} -> ${hexColor}, sprite ${blip.sprite}`);
                    return {
                        id: `blip-${index}`,
                        gameX: blip.x,
                        gameY: blip.y,
                        label: blip.name,
                        color: hexColor,
                        blipId: blip.sprite
                    };
                });

                console.log('[MDT CEF] Added', globalStaticMarkers.value.length, 'static markers from blips');
                console.log('[MDT CEF] globalStaticMarkers sample:', JSON.stringify(globalStaticMarkers.value[0]));
            } catch (e) {
                console.error('[MDT CEF] Error setting blips:', e);
                console.log('[MDT CEF] Error details:', String(e));
            }
        });

        // Listen for live officer position updates (snapshot of all ON_DUTY officers)
        mp.events.add('mdt:map:updateOfficers', (dataJson) => {
            try {
                const updates = JSON.parse(dataJson);

                globalOfficerMarkers.value = updates.map((u) => ({
                    id: `officer-${u.id}`,
                    gameX: u.x,
                    gameY: u.y,
                    label: u.name || `Ofiter #${u.id}`,
                    color: '#3b82f6',
                    blipId: u.sprite || 1
                }));
            } catch (e) {
                console.error('[MDT CEF] Error updating officer markers:', e);
            }
        });

        // Listen for tracked vehicle position updates (by plate)
        mp.events.add('mdt:map:updateTrackedVehicles', (dataJson) => {
            try {
                const updates = JSON.parse(dataJson);

                globalTrackedVehicleMarkers.value = updates.map((v) => ({
                    id: `trackedveh-${v.plate}`,
                    gameX: v.x,
                    gameY: v.y,
                    label: `Vehicul ${v.plate}`,
                    // Same car icon as officers-in-car, but red
                    color: '#ef4444',
                    blipId: 225
                }));
            } catch (e) {
                console.error('[MDT CEF] Error updating tracked vehicle markers:', e);
            }
        });
    }
});

// Cleanup on unmount
onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyPress);
});

// Computed properties for dynamic styling
const fontSizeClass = computed(() => {
    const sizeMap = {
        small: 'mdt-text-small',
        medium: 'mdt-text-medium',
        large: 'mdt-text-large'
    };
    return sizeMap[mdtSettings.value.fontSize] || 'mdt-text-medium';
});

const accentClass = computed(() => {
    return `mdt-theme-${mdtSettings.value.accentColor}`;
});

const customStyles = computed(() => {
    const theme = getThemeColors(mdtSettings.value.accentColor);
    return {
        '--accent-color': theme.accent,
        '--accent-hover': theme.accentHover,
        '--accent-light': theme.accentLight,
        '--bg-primary': theme.bgPrimary,
        '--bg-secondary': theme.bgSecondary,
        '--bg-tertiary': theme.bgTertiary
    };
});

function getThemeColors(color) {
    const themes = {
        blue: {
            accent: '#3b82f6',
            accentHover: '#2563eb',
            accentLight: '#60a5fa',
            bgPrimary: '#212941',
            bgSecondary: '#171d2f',
            bgTertiary: '#1a2138'
        },
        green: {
            accent: '#10b981',
            accentHover: '#059669',
            accentLight: '#34d399',
            bgPrimary: '#1a2e23',
            bgSecondary: '#142419',
            bgTertiary: '#1c2821'
        },
        red: {
            accent: '#ef4444',
            accentHover: '#dc2626',
            accentLight: '#f87171',
            bgPrimary: '#2d1a1a',
            bgSecondary: '#1f1414',
            bgTertiary: '#261717'
        },
        yellow: {
            accent: '#f59e0b',
            accentHover: '#d97706',
            accentLight: '#fbbf24',
            bgPrimary: '#2d2617',
            bgSecondary: '#1f1b10',
            bgTertiary: '#262013'
        },
        purple: {
            accent: '#8b5cf6',
            accentHover: '#7c3aed',
            accentLight: '#a78bfa',
            bgPrimary: '#221a2d',
            bgSecondary: '#18131f',
            bgTertiary: '#1d1726'
        },
        orange: {
            accent: '#f97316',
            accentHover: '#ea580c',
            accentLight: '#fb923c',
            bgPrimary: '#2d1f17',
            bgSecondary: '#1f1610',
            bgTertiary: '#261a13'
        }
    };
    return themes[color] || themes.blue;
}

function getAccentColorValue(color) {
    return getThemeColors(color).accent;
}

function applyTheme() {
    const theme = getThemeColors(mdtSettings.value.accentColor);
    document.documentElement.style.setProperty('--accent-color', theme.accent);
    document.documentElement.style.setProperty('--accent-hover', theme.accentHover);
    document.documentElement.style.setProperty('--accent-light', theme.accentLight);
    document.documentElement.style.setProperty('--bg-primary', theme.bgPrimary);
    document.documentElement.style.setProperty('--bg-secondary', theme.bgSecondary);
    document.documentElement.style.setProperty('--bg-tertiary', theme.bgTertiary);
}

const navBtns = ref([
    { id: 'dashboard', label: 'Acasa', icon: 'home' },
    { id: 'records', label: 'Caziere', icon: 'folder' },
    { id: 'map', label: 'Harta', icon: 'map' },
    { id: 'backup', label: 'Coduri Backup', icon: 'bell' },
    { id: 'incidents', label: 'Incidente', icon: 'triangle-exclamation' },
    { id: 'fines', label: 'Amenzi', icon: 'file-invoice-dollar' },
    { id: 'vehicles', label: 'Autovehicule', icon: 'car' },
    { id: 'wanted', label: 'Persoane Cautate', icon: 'user-secret' },
    { id: 'complaints', label: 'Reclamatii', icon: 'file-lines' },
    { id: 'reports', label: 'Rapoarte', icon: 'file-pen' },
    { id: 'logs', label: 'Logs', icon: 'list' },
    { id: 'roster', label: 'Personal', icon: 'users' },
    { id: 'settings', label: 'Setari', icon: 'cog' },
]);

const myDetails = ref({
    name: 'Loading...',
    id: '0',
    rank: 'Loading...',
    isBoss: false,
    status: 'OFF_DUTY'
});

function getPageComponent(pageId) {
    // Check for detail pages
    if (pageId.startsWith('record-detail-')) return RecordDetailPage;
    if (pageId.startsWith('incident-detail-')) return IncidentDetailPage;
    if (pageId.startsWith('fine-detail-')) return FineDetailPage;
    if (pageId.startsWith('vehicle-detail-')) return VehicleDetailPage;
    if (pageId.startsWith('report-detail-')) return ReportDetailPage;
    if (pageId.startsWith('complaint-detail-')) return ComplaintDetailPage;
    if (pageId.startsWith('officer-detail-')) return OfficerDetailPage;

    // Check for create pages
    if (pageId === 'create-record') return CreateRecordPage;
    if (pageId === 'create-incident') return CreateIncidentPage;
    if (pageId === 'create-fine') return CreateFinePage;
    if (pageId === 'create-report') return CreateReportPage;
    if (pageId === 'create-complaint') return CreateComplaintPage;
    if (pageId === 'create-vehicle') return CreateVehiclePage;

    // Main pages
    switch (pageId) {
        case 'dashboard': return DashboardPage;
        case 'records': return RecordsPage;
        case 'map': return MapPage;
        case 'backup': return BackupCodesPage;
        case 'incidents': return IncidentsPage;
        case 'fines': return FinesPage;
        case 'vehicles': return VehiclesPage;
        case 'wanted': return WantedPage;
        case 'reports': return ReportsPage;
        case 'complaints': return ComplaintsPage;
        case 'roster': return RosterPage;
        case 'logs': return LogsPage;
        case 'settings': return SettingsPage;
        default: return { template: `<div class="text-white">In constructie...</div>` };
    }
}

function getPageLabel(pageId) {
    // Detail pages
    if (pageId.startsWith('record-detail-')) {
        const recordId = pageParams.value[pageId]?.recordId;
        return `Cazier #${recordId}`;
    }
    if (pageId.startsWith('incident-detail-')) {
        const incidentId = pageParams.value[pageId]?.incidentId;
        return `Incident #${incidentId}`;
    }
    if (pageId.startsWith('fine-detail-')) {
        const fineId = pageParams.value[pageId]?.fineId;
        return `Amenda #${fineId}`;
    }
    if (pageId.startsWith('vehicle-detail-')) {
        const vehicleId = pageParams.value[pageId]?.vehicleId;
        return `Vehicul #${vehicleId}`;
    }
    if (pageId.startsWith('report-detail-')) {
        const reportId = pageParams.value[pageId]?.reportId;
        return `Raport #${reportId}`;
    }
    if (pageId.startsWith('complaint-detail-')) {
        const complaintId = pageParams.value[pageId]?.complaintId;
        return `Reclamatie #${complaintId}`;
    }
    if (pageId.startsWith('officer-detail-')) {
        const officerId = pageParams.value[pageId]?.officerId;
        return `Ofiter #${officerId}`;
    }

    // Create pages
    if (pageId === 'create-record') return 'Creaza Cazier';
    if (pageId === 'create-incident') return 'Incident Nou';
    if (pageId === 'create-fine') return 'Amenda Noua';
    if (pageId === 'create-report') return 'Raport Nou';
    if (pageId === 'create-complaint') return 'Reclamatie Noua';
    if (pageId === 'create-vehicle') return 'Adauga Vehicul';

    const btn = navBtns.value.find(b => b.id === pageId);
    return btn?.label || pageId;
}

// Generic function to open detail pages
function openDetailPage(type, id, params) {
    const pageId = `${type}-detail-${id}`;

    // Check if already open
    if (openPages.value.includes(pageId)) {
        return;
    }

    // Max windows allowed (from settings)
    if (openPages.value.length >= mdtSettings.value.maxWindows) {
        return;
    }

    // Store params for this page
    pageParams.value[pageId] = params || { [`${type}Id`]: id };
    pageWidths.value[pageId] = mdtSettings.value.defaultWidth;

    openPages.value.push(pageId);

    // Auto-calculate width
    const availableWidth = window.innerWidth * 0.7 - 60;
    const numPages = openPages.value.length;
    const newWidth = Math.max(300, (availableWidth - (numPages - 1) * 8) / numPages);
    openPages.value.forEach(id => {
        pageWidths.value[id] = newWidth;
    });
}

function openRecordDetail(recordId, source) {
    openDetailPage('record', recordId, { recordId, source: source || 'record' });
}

function openIncidentDetail(incidentId) {
    openDetailPage('incident', incidentId);
}

function openFineDetail(fineId) {
    openDetailPage('fine', fineId);
}

function openVehicleDetail(vehicleId, source) {
    openDetailPage('vehicle', vehicleId, { vehicleId, source: source || 'police' });
}

function openReportDetail(reportId) {
    openDetailPage('report', reportId);
}

function openComplaintDetail(complaintId) {
    openDetailPage('complaint', complaintId);
}

function openOfficerDetail(officerId) {
    openDetailPage('officer', officerId);
}

// Generic function to open create pages
function openCreatePage(type) {
    const pageId = `create-${type}`;

    // Check if already open
    if (openPages.value.includes(pageId)) {
        return;
    }

    // Max windows allowed (from settings)
    if (openPages.value.length >= mdtSettings.value.maxWindows) {
        return;
    }

    pageWidths.value[pageId] = mdtSettings.value.defaultWidth;
    openPages.value.push(pageId);

    // Auto-calculate width
    const availableWidth = window.innerWidth * 0.7 - 60;
    const numPages = openPages.value.length;
    const newWidth = Math.max(300, (availableWidth - (numPages - 1) * 8) / numPages);
    openPages.value.forEach(id => {
        pageWidths.value[id] = newWidth;
    });
}

function openCreateRecord() {
    openCreatePage('record');
}

function openCreateIncident() {
    openCreatePage('incident');
}

function openCreateFine() {
    openCreatePage('fine');
}

function openCreateReport() {
    openCreatePage('report');
}

function openCreateComplaint() {
    openCreatePage('complaint');
}

function openCreateVehicle() {
    openCreatePage('vehicle');
}

function onRecordCreated(recordData) {
    // TODO: Send to backend
    console.log('Record created:', recordData);
    closePage('create-record');
    openRecordDetail(recordData.id);
}

function onIncidentCreated() {
    closePage('create-incident');
    // Could open the newly created incident if we had the ID
}

function onFineCreated() {
    closePage('create-fine');
    // Could open the newly created fine if we had the ID
}

function onReportCreated() {
    closePage('create-report');
    // Could open the newly created report if we had the ID
}

function onComplaintCreated() {
    closePage('create-complaint');
}

function onVehicleCreated() {
    closePage('create-vehicle');
}

function onSettingsChanged(newSettings) {
    Object.assign(mdtSettings.value, newSettings);
    applyTheme();
    console.log('MDT Settings updated:', mdtSettings.value);
}

function togglePage(pageId) {
    const index = openPages.value.indexOf(pageId);
    if (index > -1) {
        openPages.value.splice(index, 1);
    } else {
        // Max windows allowed (from settings)
        if (openPages.value.length >= mdtSettings.value.maxWindows) {
            return;
        }
        openPages.value.push(pageId);
        // Auto-calculate width based on number of pages
        const availableWidth = window.innerWidth * 0.7 - 60; // 70vw - sidebar
        const numPages = openPages.value.length;
        const newWidth = Math.max(300, (availableWidth - (numPages - 1) * 8) / numPages);
        openPages.value.forEach(id => {
            pageWidths.value[id] = newWidth;
        });
    }
}

function closePage(pageId) {
    const index = openPages.value.indexOf(pageId);
    if (index > -1) {
        openPages.value.splice(index, 1);
    }
}

function startResize(event, pageId) {
    resizingPage = pageId;
    startX = event.clientX;
    startWidth = pageWidths.value[pageId];

    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
    event.preventDefault();
}

function handleResize(event) {
    if (!resizingPage) return;

    const deltaX = event.clientX - startX;
    const newWidth = Math.max(300, startWidth + deltaX);
    pageWidths.value[resizingPage] = newWidth;
}

function stopResize() {
    resizingPage = null;
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
}

function closeMDT() {
    isVisible.value = false;
    if (window.mp) {
        mp.invoke('focus', false);
    }
    showNotificationsPanel.value = false;

    // Clear map-related global markers so reopening MDT starts clean
    globalStaticMarkers.value = [];
    globalBackupMarkers.value = [];
    globalOfficerMarkers.value = [];
    globalTrackedVehicleMarkers.value = [];

    if (mp && mp.events) {
        mp.events.call('mdt:close');
    }
}

function toggleNotifications() {
    showNotificationsPanel.value = !showNotificationsPanel.value;
}

function addNotificationToList(data) {
    const notif = {
        id: notificationIdCounter++,
        title: data.title || 'Notificare',
        message: data.message || '',
        officer: data.officer || 'Sistem',
        priority: data.priority || 'LOW',
        time: Date.now(),
        hasLocation: data.hasLocation || false,
        location: data.location || null,
        read: false
    };

    allNotifications.value.unshift(notif);
    unreadNotifications.value++;

    // Keep only last 50 notifications
    if (allNotifications.value.length > 50) {
        allNotifications.value = allNotifications.value.slice(0, 50);
    }

    // Show toast notification using MDTNotification component
    if (notificationManager.value) {
        notificationManager.value.addNotification(data);
    }

    console.log('[MDT] Notification added:', notif.title);
}

function markAsRead(id) {
    const notif = allNotifications.value.find(n => n.id === id);
    if (notif && !notif.read) {
        notif.read = true;
        unreadNotifications.value = Math.max(0, unreadNotifications.value - 1);
    }
}

function clearAllNotifications() {
    allNotifications.value = [];
    unreadNotifications.value = 0;
}

function openNotifLocation(notif) {
    if (mp && mp.events) {
        mp.events.call('mdt:backup:openLocation', JSON.stringify({
            x: notif.location.x,
            y: notif.location.y,
            z: notif.location.z,
            officer: notif.officer,
            code: notif.title
        }));
    }
    markAsRead(notif.id);

    // Open map page and add marker
    if (!openPages.value.includes('map')) {
        togglePage('map');
    }
}

function getNotifIcon(priority) {
    const classes = {
        'URGENT': 'fa-solid fa-circle-exclamation text-red-400',
        'HIGH': 'fa-solid fa-bell text-orange-400',
        'MEDIUM': 'fa-solid fa-info-circle text-yellow-400',
        'LOW': 'fa-solid fa-check-circle text-green-400'
    };
    return classes[priority] || 'fa-solid fa-bell text-blue-400';
}

function formatNotifTime(timestamp) {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);
    if (diff < 60) return 'acum';
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m în urmă`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h în urmă`;
    const days = Math.floor(hours / 24);
    return `${days}z în urmă`;
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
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

function getBlipColor(colorId) {
    // GTA V Blip Colors - Complete mapping based on game assets
    const colors = {
        0: '#ffffff', 1: '#e03232', 2: '#51d843', 3: '#4286f4', 4: '#ffffff',
        5: '#f1eb14', 6: '#d2738d', 7: '#8b6bb7', 8: '#f27d93', 9: '#e57f4f',
        10: '#b77c6b', 11: '#86c27f', 12: '#5e9e9e', 13: '#b5a5cb', 14: '#8b7c8b',
        15: '#4ecac3', 16: '#c3a173', 17: '#db8a4b', 18: '#9ec1d3', 19: '#a06280',
        20: '#766952', 21: '#d4a183', 22: '#9d9d9d', 23: '#d27fb0', 24: '#b3d95c',
        25: '#006b6b', 26: '#74cdf5', 27: '#c10dfe', 28: '#e4a100', 29: '#4286f4',
        30: '#0cb5ba', 31: '#ba8e60', 32: '#c7d1de', 33: '#f4f40e', 34: '#f08fa3',
        35: '#fba4a4', 36: '#faf0c4', 37: '#f0f0f0', 38: '#2a5f8c', 39: '#8b8b8b',
        40: '#3d3d3d', 41: '#f5a5c6', 42: '#6bb5d6', 43: '#63d96d', 44: '#e57d27',
        45: '#f0f0f0', 46: '#f1f116', 47: '#ff8200', 48: '#ff00ff', 49: '#f02828',
        50: '#8b50d1', 51: '#ff8e3a', 52: '#365e36', 53: '#a7cbd9', 54: '#25374a',
        55: '#737373', 56: '#876b3f', 57: '#59bfd8', 58: '#5c4e66', 59: '#ed1d1d',
        60: '#f1ef8a', 61: '#d96fd9', 62: '#a1a1a1', 63: '#3e76a8', 64: '#ff7b00',
        65: '#7f6e7f', 66: '#f1ca6a', 67: '#64c8d6', 68: '#64a8d6', 69: '#83d683',
        70: '#f1e75c', 71: '#f1cd5c', 72: '#000000', 73: '#f1d95c', 74: '#74c6e5',
        75: '#e5696a', 76: '#630f0f', 77: '#71c5e5', 78: '#286363', 79: '#8b3030',
        80: '#74c6e5', 81: '#e59b3e', 82: '#7fd683', 83: '#9b59d6', 84: '#5fb6c6',
        85: '#000000'
    };
    return colors[colorId] || '#ffffff';
}

function toggleDuty() {
    if (window.mp) {
        if (window.mp.events) {
            window.mp.events.call('mdt:roster:toggleDuty');
        } else {
            window.mp.trigger('mdt:roster:toggleDuty');
        }
    }
}
</script>

<style scoped>
/* Font size classes */
.mdt-text-small {
    font-size: 0.75rem; /* 12px */
}

.mdt-text-small :deep(*) {
    font-size: inherit !important;
}

.mdt-text-medium {
    font-size: 0.875rem; /* 14px */
}

.mdt-text-medium :deep(*) {
    font-size: inherit !important;
}

.mdt-text-large {
    font-size: 1rem; /* 16px */
}

.mdt-text-large :deep(*) {
    font-size: inherit !important;
}

/* Apply theme backgrounds globally - using attribute selector for exact match */
:deep([class*="bg-[#212941]"]) {
    background-color: var(--bg-primary) !important;
}

:deep([class*="bg-[#171d2f]"]) {
    background-color: var(--bg-secondary) !important;
}

:deep([class*="bg-[#1a2138]"]) {
    background-color: var(--bg-tertiary) !important;
}

:deep([class*="bg-[#252d47]"]) {
    background-color: color-mix(in srgb, var(--bg-primary) 80%, var(--accent-color) 20%) !important;
}

:deep([class*="bg-[#1e2538]"]) {
    background-color: color-mix(in srgb, var(--bg-secondary) 80%, var(--accent-color) 20%) !important;
}

/* Hover effect for nav buttons */
.hover-accent-border:hover {
    border-bottom-color: var(--accent-color) !important;
}

/* Override button colors with accent color */
:deep(.bg-blue-500) {
    background-color: var(--accent-color) !important;
}

:deep(.hover\:bg-blue-600:hover) {
    background-color: var(--accent-hover) !important;
}

:deep(.bg-green-500) {
    background-color: #10b981 !important;
}

:deep(.hover\:bg-green-600:hover) {
    background-color: #059669 !important;
}

:deep(.bg-yellow-500) {
    background-color: #f59e0b !important;
}

:deep(.hover\:bg-yellow-600:hover) {
    background-color: #d97706 !important;
}

:deep(.bg-red-500) {
    background-color: #ef4444 !important;
}

:deep(.hover\:bg-red-600:hover) {
    background-color: #dc2626 !important;
}

:deep(.bg-orange-500) {
    background-color: #f97316 !important;
}

:deep(.hover\:bg-orange-600:hover) {
    background-color: #ea580c !important;
}

:deep(.bg-purple-500) {
    background-color: #8b5cf6 !important;
}

:deep(.hover\:bg-purple-600:hover) {
    background-color: #7c3aed !important;
}

:deep(.text-blue-400) {
    color: var(--accent-light) !important;
}

:deep(.text-blue-500) {
    color: var(--accent-color) !important;
}

:deep(.border-blue-500) {
    border-color: var(--accent-color) !important;
}

:deep(.ring-blue-500) {
    --tw-ring-color: var(--accent-color) !important;
}

:deep(.focus\:ring-blue-500:focus) {
    --tw-ring-color: var(--accent-color) !important;
}

:deep(.bg-blue-500\/20) {
    background-color: color-mix(in srgb, var(--accent-color) 20%, transparent) !important;
}

:deep(.hover\:bg-blue-500\/30:hover) {
    background-color: color-mix(in srgb, var(--accent-color) 30%, transparent) !important;
}

/* Hover states for backgrounds */
:deep(.hover\:bg-\[#1e2538\]:hover) {
    background-color: color-mix(in srgb, var(--bg-secondary) 70%, var(--accent-color) 30%) !important;
}

:deep(.hover\:bg-\[#252d47\]:hover) {
    background-color: color-mix(in srgb, var(--bg-primary) 70%, var(--accent-color) 30%) !important;
}
</style>
