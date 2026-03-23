<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue';
import Dropdown from './Dropdown.vue';

const props = defineProps({
    initialData: {
        type: [String, Array],
        default: null
    },
    initialDoors: {
        type: [String, Array],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

onUnmounted(() => {
    if (timeInterval) clearInterval(timeInterval);
    window.removeEventListener('keydown', handleKeydown);
    if (window.mp) {
        window.mp.events.remove('faction:ui_receivePlayerPos', handlePlayerPos);
    }
});

const handleKeydown = (e) => {
    if (e.key === 'Escape') close();
};

const factions = ref([]);
const selectedFaction = ref(null);
const activeTab = ref('general'); // general, ranks, members, garages, vehicles, doors
const allDoors = ref([]);
const doorFilter = ref('');
const currentTime = ref('12:00');
const pendingPosCallback = ref(null);

const updateTime = () => {
    const now = new Date();
    currentTime.value = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
};
let timeInterval;

// Modal State
const modal = ref({
    show: false,
    type: 'input', // 'input' or 'confirm'
    title: '',
    message: '',
    inputValue: '',
    callback: null
});

const showModal = (options) => {
    modal.value = {
        show: true,
        type: options.type || 'input',
        title: options.title || '',
        message: options.message || '',
        inputValue: '',
        callback: options.callback
    };
    nextTick(() => {
        if (options.type === 'input') {
            // focus input?
        }
    });
};

const handleModalSubmit = () => {
    const { callback, type, inputValue } = modal.value;
    modal.value.show = false;
    modal.value.callback = null;

    if (callback) {
        if (type === 'input') callback(inputValue);
        else callback(true);
    }
};

const handleModalCancel = () => {
    modal.value.show = false;
};

// Data Handling
onMounted(() => {
    updateTime();
    timeInterval = setInterval(updateTime, 1000);

    if (window.mp) {
        window.mp.events.add('faction:ui_receivePlayerPos', handlePlayerPos);
    }
    window.addEventListener('keydown', handleKeydown);
});

const normalizeFactions = (parsed) => {
    if (!Array.isArray(parsed)) return [];
    parsed.forEach(f => {
        if (f.chests) {
            f.chests.forEach(c => {
                if (c.allowPut === undefined) c.allowPut = true;
                if (c.allowTake === undefined) c.allowTake = true;
            });
        }
    });
    return parsed;
};

const applyFactionData = (data) => {
    try {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        const normalized = normalizeFactions(parsed);
        factions.value = normalized;
        if (selectedFaction.value) {
            const updated = factions.value.find((f) => f.id === selectedFaction.value.id);
            if (updated) selectedFaction.value = updated;
        } else if (factions.value.length > 0) {
            selectedFaction.value = factions.value[0];
        }
    } catch (e) {
        console.error('[FactionAdmin] Error parsing data:', e);
    }
};

const applyDoorsData = (doorsData) => {
    try {
        const parsed = typeof doorsData === 'string' ? JSON.parse(doorsData) : doorsData;
        allDoors.value = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error('[FactionAdmin] Error parsing doors data:', e);
        allDoors.value = [];
    }
};

const handlePlayerPos = (posJson) => {
    if (pendingPosCallback.value) {
        const pos = JSON.parse(posJson);
        pendingPosCallback.value(pos);
        pendingPosCallback.value = null;
    }
};

watch(
    () => props.initialData,
    (data) => {
        if (data == null) return;
        applyFactionData(data);
    },
    { immediate: true }
);

watch(
    () => props.initialDoors,
    (doorsData) => {
        if (doorsData == null) return;
        applyDoorsData(doorsData);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        activeTab.value = 'general';
        if (props.initialData != null) {
            applyFactionData(props.initialData);
        }
        if (props.initialDoors != null) {
            applyDoorsData(props.initialDoors);
        }
    }
);

const close = () => {
    if (window.mp) window.mp.trigger('faction:closeAdmin');
    emit('request-close');
};

const selectFaction = (faction) => {
    if (!faction.factionType) faction.factionType = 'legala';
    if (faction.factionType === 'mafie' && !faction.zone) faction.zone = '';
    selectedFaction.value = faction;
    activeTab.value = 'general';
};

const saveFaction = () => {
    if (window.mp && selectedFaction.value) {
        window.mp.trigger('faction:ui_update', selectedFaction.value.id, JSON.stringify(selectedFaction.value));
    }
};

const createFaction = () => {
    showModal({
        type: 'input',
        title: 'New Faction',
        message: 'Enter faction name:',
        callback: (name) => {
            if (name && window.mp) window.mp.trigger('faction:ui_create', name);
        }
    });
};

const deleteFaction = (id) => {
    showModal({
        type: 'confirm',
        title: 'Delete Faction',
        message: 'Are you sure you want to permanently delete this faction?',
        callback: (confirmed) => {
            if (confirmed && window.mp) {
                window.mp.trigger('faction:ui_delete', id);
                if (selectedFaction.value?.id === id) selectedFaction.value = null;
            }
        }
    });
};

// Ranks
const addRank = () => {
    if (!selectedFaction.value) return;
    showModal({
        type: 'input',
        title: 'Add Rank',
        message: 'Rank Name:',
        callback: (name) => {
            if (name) {
                const newId = selectedFaction.value.ranks.length > 0 ? Math.max(...selectedFaction.value.ranks.map((r) => r.id)) + 1 : 1;
                selectedFaction.value.ranks.push({ id: newId, name: name, label: name, isBoss: false });
                saveFaction();
            }
        }
    });
};

const removeRank = (id) => {
    if (!selectedFaction.value) return;
    showModal({
        type: 'confirm',
        title: 'Remove Rank',
        message: 'Remove this rank? Ensure no members are assigned to it first.',
        callback: (confirmed) => {
            if (confirmed) {
                selectedFaction.value.ranks = selectedFaction.value.ranks.filter((r) => r.id !== id);
                saveFaction();
            }
        }
    });
};

// Members
const addMember = () => {
    if (!selectedFaction.value) return;
    showModal({
        type: 'input',
        title: 'Add Member',
        message: 'Enter Player Server ID:',
        callback: (playerId) => {
            if (playerId) {
                const firstRank = selectedFaction.value.ranks[0] || { id: 0, name: 'default' };
                window.mp.trigger('faction:ui_addMember', selectedFaction.value.id, parseInt(playerId), JSON.stringify(firstRank));
            }
        }
    });
};

const removeMember = (id) => {
    showModal({
        type: 'confirm',
        title: 'Kick Member',
        message: 'Are you sure you want to kick this member?',
        callback: (confirmed) => {
            if (confirmed) window.mp.trigger('faction:ui_removeMember', selectedFaction.value.id, id);
        }
    });
};

const changeMemberRank = (member, rankId) => {
    const rank = selectedFaction.value.ranks.find((r) => r.id === parseInt(rankId));
    if (rank) {
        member.rank = rank;
        if (window.mp) {
            window.mp.trigger('faction:ui_updateRank', selectedFaction.value.id, member.id, JSON.stringify(rank));
        }
    }
};

// Garages
const addGarage = () => {
    if (!selectedFaction.value) return;
    showModal({
        type: 'input',
        title: 'Add Garage',
        message: 'Garage Name:',
        callback: (name) => {
            if (name) {
                selectedFaction.value.garages.push({ type: 'land', name });
                saveFaction();
            }
        }
    });
};

const updateGaragePos = (garage) => {
    showModal({
        type: 'confirm',
        title: 'Update Garage Position',
        message: 'Set garage entrance to your current location?',
        callback: (confirmed) => {
            if (confirmed) {
                requestPlayerPos((pos) => {
                    garage.position = { x: pos.x, y: pos.y, z: pos.z, h: pos.h };
                    saveFaction();
                });
            }
        }
    });
};

// Vehicles
const addVehicle = () => {
    if (!selectedFaction.value) return;
    showModal({
        type: 'input',
        title: 'Add Vehicle',
        message: 'Vehicle Model:',
        callback: (model) => {
            if (model) {
                selectedFaction.value.vehicles.push({ type: 'land', model, plate: 'FAC', name: model, requiredrank: 0 });
                saveFaction();
            }
        }
    });
};

// Chests
const addChest = () => {
    if (!selectedFaction.value) return;
    if (!selectedFaction.value.chests) selectedFaction.value.chests = [];
    showModal({
        type: 'input',
        title: 'New Chest',
        message: 'Chest Name:',
        callback: (name) => {
            if (name) {
                const newId = selectedFaction.value.chests.length > 0 ? Math.max(...selectedFaction.value.chests.map(c => c.id || 0)) + 1 : 1;
                selectedFaction.value.chests.push({
                    id: newId,
                    name: name,
                    position: null,
                    rankPut: 0,
                    rankTake: 0,
                    allowPut: true,
                    allowTake: true,
                    isInfinite: false,
                    items: [],
                    showItems: false
                });
                saveFaction();
            }
        }
    });
};

const updateChestPos = (chest) => {
    showModal({
        type: 'confirm',
        title: 'Update Chest Position',
        message: 'Set chest location to your current position?',
        callback: (confirmed) => {
            if (confirmed) {
                requestPlayerPos((pos) => {
                    chest.position = { x: pos.x, y: pos.y, z: pos.z };
                    saveFaction();
                });
            }
        }
    });
};

const addChestItem = (chest) => {
    showModal({
        type: 'input',
        title: 'Add Item Template',
        message: 'Item spawn name (e.g. weapon_pistol):',
        callback: (val) => {
            if (val) {
                if (!chest.items) chest.items = [];
                chest.items.push({ name: val, quantity: 1, price: 0 });
                saveFaction();
            }
        }
    });
};

// Helpers
const requestPlayerPos = (callback) => {
    if (window.mp) {
        pendingPosCallback.value = callback;
        window.mp.trigger('faction:ui_requestPlayerPos');
    }
};

const setHQPos = () => {
    showModal({
        type: 'confirm',
        title: 'Set HQ Position',
        message: 'Update HQ position to your current location?',
        callback: (confirmed) => {
            if (confirmed) {
                requestPlayerPos((pos) => {
                    selectedFaction.value.hq_pos = { x: pos.x, y: pos.y, z: pos.z };
                    saveFaction();
                });
            }
        }
    });
};

// Doors
const filteredDoors = computed(() => {
    if (!selectedFaction.value) return [];
    let doors = allDoors.value;
    if (doorFilter.value.trim()) {
        const filter = doorFilter.value.toLowerCase();
        doors = doors.filter(door =>
            door.name.toLowerCase().includes(filter) ||
            (door.factionOrJob && door.factionOrJob.toLowerCase().includes(filter))
        );
    }
    return doors;
});

const isDoorSelected = (doorId) => {
    if (!selectedFaction.value || !selectedFaction.value.doorAccess) return false;
    return selectedFaction.value.doorAccess.includes(doorId);
};

const isDoorUnavailable = (door) => {
    if (!door.factionOrJob) return false;
    if (!selectedFaction.value) return false;
    return door.factionOrJob !== selectedFaction.value.name;
};

const toggleDoorAccess = (doorId, event) => {
    if (!selectedFaction.value) return;
    const door = allDoors.value.find(d => d.id === doorId);
    if (!door) return;
    if (isDoorUnavailable(door)) return;

    if (!selectedFaction.value.doorAccess) selectedFaction.value.doorAccess = [];
    const index = selectedFaction.value.doorAccess.indexOf(doorId);

    if (event && event.ctrlKey) {
        if (index > -1) selectedFaction.value.doorAccess.splice(index, 1);
        else selectedFaction.value.doorAccess.push(doorId);
    } else {
        if (index > -1) selectedFaction.value.doorAccess.splice(index, 1);
        else selectedFaction.value.doorAccess.push(doorId);
    }
    saveFaction();
};
</script>

<template>
    <div
        class="fixed inset-0 flex items-center justify-center bg-black/50 overflow-hidden font-sans text-white">
        <!-- Tablet Frame -->
        <div
            class="relative w-[95vw] h-[90vh] max-w-7xl bg-gray-900 rounded-xl shadow-2xl overflow-hidden border border-gray-700 flex flex-col">

            <!-- Status Bar -->
            <div
                class="h-8 bg-gray-800 border-b border-gray-700 flex justify-between items-center px-4 text-xs text-gray-400 select-none">
                <span>{{ currentTime }}</span>
                <div class="flex gap-2">
                    <i class="ri-wifi-line"></i>
                    <i class="ri-battery-charge-line"></i>
                </div>
            </div>

            <!-- Content Area -->
            <div class="flex flex-1 overflow-hidden">
                <!-- Sidebar -->
                <div class="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
                    <div class="p-4 border-b border-gray-700 flex justify-between items-center">
                        <h2 class="text-lg font-bold">Factions</h2>
                        <button class="p-1 hover:bg-gray-700 rounded text-green-400 transition-colors"
                            @click="createFaction">
                            <i class="ri-add-line text-xl"></i>
                        </button>
                    </div>

                    <div class="flex-1 overflow-y-auto">
                        <div v-if="factions.length === 0" class="p-4 text-center text-gray-500 text-sm italic">
                            No factions found.
                        </div>
                        <div v-for="faction in factions" :key="faction.id"
                            class="p-3 border-b border-gray-700/50 cursor-pointer hover:bg-gray-700/50 transition-colors flex justify-between group"
                            :class="{ 'bg-blue-900/30 border-l-4 border-l-blue-500': selectedFaction && selectedFaction.id === faction.id }"
                            @click="selectFaction(faction)">
                            <div>
                                <div class="font-medium truncate w-40">{{ faction.name }}</div>
                                <div class="text-xs text-gray-500">ID: {{ faction.id }}</div>
                            </div>
                            <button class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-1"
                                @click.stop="deleteFaction(faction.id)">
                                <i class="ri-delete-bin-line"></i>
                            </button>
                        </div>
                    </div>

                    <div class="p-4 border-t border-gray-700">
                        <button
                            class="w-full py-2 bg-red-600/20 hover:bg-red-600/40 text-red-200 rounded transition-colors text-sm"
                            @click="close">
                            Close Tablet
                        </button>
                    </div>
                </div>

                <!-- Main Content -->
                <div class="flex-1 flex flex-col bg-gray-900">
                    <div v-if="selectedFaction" class="flex-1 flex flex-col overflow-hidden">
                        <!-- Header -->
                        <div
                            class="h-16 px-6 border-b border-gray-700 flex items-center justify-between bg-gray-800/50">
                            <div>
                                <h1 class="text-2xl font-bold">{{ selectedFaction.name }}</h1>
                                <span
                                    class="text-xs px-2 py-0.5 bg-green-900/50 text-green-400 rounded-full border border-green-800">Active</span>
                            </div>
                            <button
                                class="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm font-medium transition-colors"
                                @click="saveFaction">
                                <i class="ri-save-line"></i> Save Changes
                            </button>
                        </div>

                        <!-- Tabs -->
                        <div class="px-6 pt-4 border-b border-gray-700 flex gap-1">
                            <button
                                v-for="tab in ['general', 'ranks', 'members', 'chests', 'garages', 'vehicles', 'doors']"
                                :key="tab"
                                class="px-4 py-2 rounded-t-md text-sm font-medium transition-colors border-t border-l border-r border-transparent"
                                :class="activeTab === tab ? 'bg-gray-900 text-blue-400 border-gray-700 relative top-[1px]' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'"
                                @click="activeTab = tab">
                                {{ tab.charAt(0).toUpperCase() + tab.slice(1) }}
                            </button>
                        </div>

                        <!-- Tab Content -->
                        <div class="flex-1 overflow-y-auto p-6">

                            <!-- General -->
                            <div v-if="activeTab === 'general'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div class="bg-gray-800 rounded-lg p-5 border border-gray-700 shadow-sm">
                                    <h3
                                        class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">
                                        Basic Info</h3>
                                    <div class="space-y-4">
                                        <div>
                                            <label class="block text-xs text-gray-500 mb-1">Faction Name</label>
                                            <input type="text" v-model="selectedFaction.name"
                                                class="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors">
                                        </div>
                                        <div class="grid grid-cols-2 gap-4">
                                            <div>
                                                <label class="block text-xs text-gray-500 mb-1">Type</label>
                                                <Dropdown
                                                    :options="[{ value: 'legala', label: 'Legala' }, { value: 'mafie', label: 'Mafie' }]"
                                                    v-model="selectedFaction.factionType"
                                                    @update:modelValue="saveFaction" />
                                            </div>
                                            <div v-if="selectedFaction.factionType === 'mafie'">
                                                <label class="block text-xs text-gray-500 mb-1">Zone</label>
                                                <input type="text" v-model="selectedFaction.zone"
                                                    class="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="bg-gray-800 rounded-lg p-5 border border-gray-700 shadow-sm">
                                    <h3
                                        class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">
                                        Blip Settings</h3>
                                    <div class="grid grid-cols-3 gap-4">
                                        <div>
                                            <label class="block text-xs text-gray-500 mb-1">Sprite ID</label>
                                            <input type="number" v-model.number="selectedFaction.blip"
                                                class="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                        </div>
                                        <div>
                                            <label class="block text-xs text-gray-500 mb-1">Color ID</label>
                                            <input type="number" v-model.number="selectedFaction.blipColor"
                                                class="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                        </div>
                                        <div>
                                            <label class="block text-xs text-gray-500 mb-1">Scale</label>
                                            <input type="number" step="0.1" v-model.number="selectedFaction.blipScale"
                                                class="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                        </div>
                                    </div>
                                </div>

                                <div class="bg-gray-800 rounded-lg p-5 border border-gray-700 shadow-sm md:col-span-2">
                                    <div class="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                                        <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                                            Headquarters</h3>
                                        <button
                                            class="text-xs px-3 py-1.5 bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 rounded border border-blue-500/30 transition-colors"
                                            @click="setHQPos">
                                            <i class="ri-map-pin-line mr-1"></i> Set to My Position
                                        </button>
                                    </div>
                                    <div v-if="selectedFaction.hq_pos"
                                        class="text-sm text-gray-300 font-mono bg-black/20 p-3 rounded">
                                        X: {{ selectedFaction.hq_pos.x.toFixed(2) }} | Y: {{
                                            selectedFaction.hq_pos.y.toFixed(2) }} | Z: {{
                                            selectedFaction.hq_pos.z.toFixed(2) }}
                                    </div>
                                    <div v-else class="text-sm text-gray-500 italic">No position set.</div>
                                </div>
                            </div>

                            <!-- Ranks -->
                            <div v-if="activeTab === 'ranks'"
                                class="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
                                <div
                                    class="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-800/50">
                                    <h3 class="font-bold">Rank Structure</h3>
                                    <button
                                        class="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm text-white transition-colors flex items-center gap-1"
                                        @click="addRank">
                                        <i class="ri-add-line"></i> Add Rank
                                    </button>
                                </div>
                                <table class="w-full text-left bg-gray-800/20">
                                    <thead class="bg-gray-900/50 text-xs uppercase text-gray-400">
                                        <tr>
                                            <th class="px-4 py-3 font-medium">ID</th>
                                            <th class="px-4 py-3 font-medium">Logic Name</th>
                                            <th class="px-4 py-3 font-medium">Display Label</th>
                                            <th class="px-4 py-3 font-medium text-center">Is Boss</th>
                                            <th class="px-4 py-3 font-medium text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-700 text-sm">
                                        <tr v-for="rank in selectedFaction.ranks" :key="rank.id"
                                            class="hover:bg-gray-700/50">
                                            <td class="px-4 py-3 text-gray-400 font-mono">{{ rank.id }}</td>
                                            <td class="px-4 py-3"><input type="text" v-model="rank.name"
                                                    class="bg-transparent border-b border-gray-600 focus:border-blue-500 focus:outline-none w-full py-1">
                                            </td>
                                            <td class="px-4 py-3"><input type="text" v-model="rank.label"
                                                    class="bg-transparent border-b border-gray-600 focus:border-blue-500 focus:outline-none w-full py-1">
                                            </td>
                                            <td class="px-4 py-3 text-center">
                                                <input type="checkbox" v-model="rank.isBoss" @change="saveFaction"
                                                    class="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-800">
                                            </td>
                                            <td class="px-4 py-3 text-right">
                                                <button class="text-red-400 hover:text-red-300 p-1"
                                                    @click="removeRank(rank.id)">
                                                    <i class="ri-delete-bin-line"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <!-- Members -->
                            <div v-if="activeTab === 'members'"
                                class="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
                                <div
                                    class="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-800/50">
                                    <h3 class="font-bold">Members</h3>
                                    <button
                                        class="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm text-white transition-colors flex items-center gap-1"
                                        @click="addMember">
                                        <i class="ri-user-add-line"></i> Add Member
                                    </button>
                                </div>
                                <table class="w-full text-left">
                                    <thead class="bg-gray-900/50 text-xs uppercase text-gray-400">
                                        <tr>
                                            <th class="px-4 py-3 font-medium">ID</th>
                                            <th class="px-4 py-3 font-medium">Name</th>
                                            <th class="px-4 py-3 font-medium">Rank</th>
                                            <th class="px-4 py-3 font-medium text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-700 text-sm">
                                        <tr v-for="member in selectedFaction.members" :key="member.id"
                                            class="hover:bg-gray-700/50">
                                            <td class="px-4 py-3 text-gray-400 font-mono">{{ member.id }}</td>
                                            <td class="px-4 py-3 font-bold">{{ member.name }}</td>
                                            <td class="px-4 py-3 w-48">
                                                <Dropdown :modelValue="member.rank.id"
                                                    :options="selectedFaction.ranks.map(r => ({ label: r.label, value: r.id }))"
                                                    @update:modelValue="(val) => changeMemberRank(member, val)" />
                                            </td>
                                            <td class="px-4 py-3 text-right">
                                                <button class="text-red-400 hover:text-red-300 p-1"
                                                    @click="removeMember(member.id)">
                                                    <i class="ri-user-unfollow-line"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <!-- Chests -->
                            <div v-if="activeTab === 'chests'">
                                <div class="flex justify-end mb-4">
                                    <button
                                        class="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm text-white transition-colors flex items-center gap-1"
                                        @click="addChest">
                                        <i class="ri-archive-line"></i> New Chest
                                    </button>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div v-for="(chest, idx) in selectedFaction.chests" :key="idx"
                                        class="bg-gray-800 rounded-lg border border-gray-700 p-4 transition-all"
                                        :class="{ 'md:col-span-2 ring-1 ring-blue-500/30': chest.showItems || chest.isInfinite }">

                                        <!-- Chest Header -->
                                        <div class="flex justify-between items-start mb-4">
                                            <div class="flex-1 mr-4">
                                                <label class="block text-xs text-gray-500 mb-1">Chest Name</label>
                                                <input type="text" v-model="chest.name"
                                                    class="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500">
                                            </div>
                                            <div class="text-right">
                                                <div v-if="chest.position" class="text-xs text-gray-400 font-mono mb-1">
                                                    {{ chest.position.x.toFixed(0) }}, {{ chest.position.y.toFixed(0)
                                                    }}, {{ chest.position.z.toFixed(0) }}
                                                </div>
                                                <button
                                                    class="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300"
                                                    @click="updateChestPos(chest)">Update Pos</button>
                                            </div>
                                        </div>

                                        <!-- Permissions Config -->
                                        <div class="grid grid-cols-2 gap-4 mb-4 bg-black/20 p-3 rounded-lg">
                                            <!-- Allow Put Logic -->
                                            <div class="space-y-2">
                                                <div class="flex items-center gap-2">
                                                    <input type="checkbox" v-model="chest.allowPut"
                                                        class="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500">
                                                    <span class="text-sm font-medium">Allow Put</span>
                                                </div>
                                                <div v-if="chest.allowPut" class="pl-6">
                                                    <label class="block text-xs text-gray-500 mb-1">Min Rank</label>
                                                    <Dropdown v-model="chest.rankPut"
                                                        :options="[{ label: 'None', value: 0 }, ...selectedFaction.ranks.map(r => ({ label: r.label, value: r.id }))]" />
                                                </div>
                                            </div>
                                            <!-- Allow Take Logic -->
                                            <div class="space-y-2">
                                                <div class="flex items-center gap-2">
                                                    <input type="checkbox" v-model="chest.allowTake"
                                                        class="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500">
                                                    <span class="text-sm font-medium">Allow Take</span>
                                                </div>
                                                <div v-if="chest.allowTake" class="pl-6">
                                                    <label class="block text-xs text-gray-500 mb-1">Min Rank</label>
                                                    <Dropdown v-model="chest.rankTake"
                                                        :options="[{ label: 'None', value: 0 }, ...selectedFaction.ranks.map(r => ({ label: r.label, value: r.id }))]" />
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Infinite Config -->
                                        <div
                                            class="flex items-center gap-3 p-3 bg-blue-900/20 rounded-lg border border-blue-500/20 mb-4">
                                            <input type="checkbox" v-model="chest.isInfinite"
                                                class="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500">
                                            <div>
                                                <div class="text-sm font-bold text-blue-100">Infinite Supply</div>
                                                <div class="text-xs text-blue-300/70">Enable for shops/armories. Items
                                                    reset on open.</div>
                                            </div>
                                        </div>

                                        <!-- Items Config -->
                                        <div v-if="chest.showItems || chest.isInfinite"
                                            class="border-t border-gray-700 pt-4 mt-4 animate-fade-in-down">
                                            <div class="flex justify-between items-center mb-2">
                                                <h4 class="text-sm font-bold text-gray-300">Item Configuration</h4>
                                                <button
                                                    class="text-xs px-2 py-1 bg-green-600/20 text-green-400 hover:bg-green-600/30 rounded border border-green-500/30"
                                                    @click="addChestItem(chest)">
                                                    + Add Item
                                                </button>
                                            </div>
                                            <div class="bg-gray-900/50 rounded p-2 max-h-48 overflow-y-auto space-y-2">
                                                <div v-if="!chest.items || chest.items.length === 0"
                                                    class="text-center text-xs text-gray-600 italic py-2">No items.
                                                </div>
                                                <div v-for="(item, iIdx) in chest.items" :key="iIdx"
                                                    class="flex gap-2 items-center">
                                                    <input type="text" v-model="item.name" placeholder="Name"
                                                        class="flex-1 bg-gray-800 border-none rounded px-2 py-1 text-xs text-white placeholder-gray-600 ring-1 ring-gray-700 focus:ring-blue-500">
                                                    <input type="number" v-model.number="item.quantity"
                                                        placeholder="Qty"
                                                        class="w-16 bg-gray-800 border-none rounded px-2 py-1 text-xs text-white text-center ring-1 ring-gray-700 focus:ring-blue-500">
                                                    <div class="relative w-20">
                                                        <span
                                                            class="absolute left-2 top-1 text-xs text-gray-500">$</span>
                                                        <input type="number" v-model.number="item.price"
                                                            class="w-full bg-gray-800 border-none rounded pl-4 pr-1 py-1 text-xs text-white text-right ring-1 ring-gray-700 focus:ring-blue-500">
                                                    </div>
                                                    <button class="text-red-500 hover:text-red-400 p-1"
                                                        @click="chest.items.splice(iIdx, 1); saveFaction()">
                                                        <i class="ri-close-line"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="flex gap-2 pt-4 justify-end border-t border-gray-700 mt-2">
                                            <button
                                                class="px-3 py-1.5 text-xs font-medium rounded border transition-colors"
                                                :class="chest.showItems ? 'bg-blue-600 border-blue-500 text-white' : 'bg-transparent border-gray-600 text-gray-400 hover:text-white'"
                                                @click="chest.showItems = !chest.showItems">
                                                {{ chest.showItems ? 'Deselect Items' : 'Config Items' }}
                                            </button>
                                            <button
                                                class="px-3 py-1.5 text-xs font-medium rounded border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors"
                                                @click="selectedFaction.chests.splice(idx, 1); saveFaction()">
                                                Remove
                                            </button>
                                        </div>

                                    </div>
                                </div>
                            </div>

                            <!-- Garages -->
                            <div v-if="activeTab === 'garages'"
                                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div v-for="(garage, idx) in selectedFaction.garages" :key="idx"
                                    class="bg-gray-800 rounded-lg border border-gray-700 p-4">
                                    <div class="flex justify-between items-start mb-3">
                                        <div
                                            class="bg-gray-700 rounded-full w-8 h-8 flex items-center justify-center text-gray-400">
                                            <i class="ri-parking-box-line"></i>
                                        </div>
                                        <button class="text-red-400 hover:text-red-300"
                                            @click="selectedFaction.garages.splice(idx, 1); saveFaction()">
                                            <i class="ri-delete-bin-line"></i>
                                        </button>
                                    </div>
                                    <div class="space-y-3">
                                        <div>
                                            <label class="text-xs text-gray-500">Name</label>
                                            <input type="text" v-model="garage.name"
                                                class="w-full bg-gray-700 border-none rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500">
                                        </div>
                                        <div>
                                            <label class="text-xs text-gray-500">Type</label>
                                            <div class="flex gap-1" v-if="true">
                                                <!-- Could use dropdown, but simple toggle is nice too? sticking to Dropdown -->
                                                <Dropdown v-model="garage.type"
                                                    :options="[{ label: 'Land', value: 'land' }, { label: 'Air', value: 'air' }, { label: 'Sea', value: 'sea' }]" />
                                            </div>
                                        </div>
                                        <button
                                            class="w-full py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-300 flex justify-between px-3 items-center"
                                            @click="updateGaragePos(garage)">
                                            <span>Update Pos</span>
                                            <i class="ri-map-pin-line"
                                                :class="garage.position ? 'text-green-400' : 'text-gray-500'"></i>
                                        </button>
                                    </div>
                                </div>
                                <button
                                    class="bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-lg p-4 flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 hover:border-gray-500 transition-colors h-full min-h-[200px]"
                                    @click="addGarage">
                                    <i class="ri-add-circle-line text-3xl mb-2"></i>
                                    <span class="text-sm font-medium">Add Garage</span>
                                </button>
                            </div>

                            <!-- Vehicles -->
                            <div v-if="activeTab === 'vehicles'">
                                <div class="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
                                    <div
                                        class="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-800/50">
                                        <h3 class="font-bold">Fleet</h3>
                                        <button
                                            class="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm text-white transition-colors"
                                            @click="addVehicle">
                                            <i class="ri-add-line"></i> Add Vehicle
                                        </button>
                                    </div>
                                    <table class="w-full text-left">
                                        <thead class="bg-gray-900/50 text-xs uppercase text-gray-400">
                                            <tr>
                                                <th class="px-4 py-3">Model</th>
                                                <th class="px-4 py-3">Plate</th>
                                                <th class="px-4 py-3">Type</th>
                                                <th class="px-4 py-3">Min Rank</th>
                                                <th class="px-4 py-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody class="divide-y divide-gray-700 text-sm">
                                            <tr v-for="(veh, vIdx) in selectedFaction.vehicles" :key="vIdx"
                                                class="hover:bg-gray-700/50">
                                                <td class="px-4 py-3"><input type="text" v-model="veh.model"
                                                        class="bg-transparent border-none w-full focus:ring-0 text-white font-mono">
                                                </td>
                                                <td class="px-4 py-3"><input type="text" v-model="veh.plate"
                                                        class="bg-transparent border-none w-24 focus:ring-0 text-yellow-500 font-mono uppercase">
                                                </td>
                                                <td class="px-4 py-3 w-32">
                                                    <Dropdown v-model="veh.type"
                                                        :options="[{ label: 'Land', value: 'land' }, { label: 'Air', value: 'air' }, { label: 'Sea', value: 'sea' }]" />
                                                </td>
                                                <td class="px-4 py-3 w-40">
                                                    <Dropdown v-model="veh.requiredrank"
                                                        :options="[{ label: 'None', value: 0 }, ...selectedFaction.ranks.map(r => ({ label: r.label, value: r.id }))]" />
                                                </td>
                                                <td class="px-4 py-3 text-right">
                                                    <button class="text-red-400 hover:text-red-300"
                                                        @click="selectedFaction.vehicles.splice(vIdx, 1); saveFaction()">
                                                        <i class="ri-delete-bin-line"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <!-- Doors -->
                            <div v-if="activeTab === 'doors'">
                                <div
                                    class="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden flex flex-col h-[600px]">
                                    <div class="p-4 border-b border-gray-700 bg-gray-800/50">
                                        <input type="text" v-model="doorFilter" placeholder="Search doors..."
                                            class="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2 text-sm focus:border-blue-500 focus:outline-none">
                                    </div>
                                    <div
                                        class="flex-1 overflow-y-auto p-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                        <div v-for="door in filteredDoors" :key="door.id"
                                            class="p-3 rounded border transition-all cursor-pointer relative" :class="[
                                                isDoorSelected(door.id) ? 'bg-blue-900/20 border-blue-500' : 'bg-gray-700/30 border-gray-700 hover:bg-gray-700',
                                                isDoorUnavailable(door) ? 'opacity-50 cursor-not-allowed grayscale' : ''
                                            ]" @click="toggleDoorAccess(door.id, $event)">

                                            <div class="flex justify-between items-start">
                                                <div class="font-medium text-sm truncate pr-2">{{ door.name }}</div>
                                                <i class="ri-door-lock-line"
                                                    :class="isDoorSelected(door.id) ? 'text-blue-400' : 'text-gray-500'"></i>
                                            </div>
                                            <div class="text-xs text-gray-500 mt-1 flex justify-between">
                                                <span>ID: {{ door.id }}</span>
                                                <span v-if="door.factionOrJob" class="text-orange-400">{{
                                                    door.factionOrJob }}</span>
                                            </div>
                                            <div v-if="isDoorSelected(door.id)"
                                                class="absolute top-0 right-0 w-3 h-3 bg-blue-500 rounded-bl"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal -->
        <div v-if="modal.show"
            class="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div
                class="bg-gray-800 rounded-lg shadow-2xl border border-gray-700 w-full max-w-md p-6 transform transition-all scale-100">
                <h3 class="text-xl font-bold mb-2">{{ modal.title }}</h3>
                <p class="text-gray-400 mb-6 text-sm">{{ modal.message }}</p>

                <input v-if="modal.type === 'input'" ref="modalInput" v-model="modal.inputValue" type="text"
                    class="w-full bg-gray-900 border border-gray-600 rounded px-4 py-2 mb-6 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white"
                    @keyup.enter="handleModalSubmit">

                <div class="flex justify-end gap-3">
                    <button class="px-4 py-2 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                        @click="handleModalCancel">Cancel</button>
                    <button
                        class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
                        @click="handleModalSubmit">Confirm</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style>
/*
  Imports mostly handled by Tailwind but some basic reset or scrollbar styling
  might be nicely added here if globals aren't present.
*/
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

::-webkit-scrollbar-track {
    background: #1f2937;
}

::-webkit-scrollbar-thumb {
    background: #4b5563;
    border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
    background: #6b7280;
}

/* Animations */
.animate-fade-in-down {
    animation: fadeInDown 0.3s ease-out;
}

@keyframes fadeInDown {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
