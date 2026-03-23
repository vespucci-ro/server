<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="visible"
            class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
            @click.self="close">

            <div class="relative w-[500px] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden border border-zinc-800"
                :class="{ 'w-[600px]': view === 'list' }">

                <!-- Header -->
                <div
                    class="w-full relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div class="z-[2] flex flex-row items-center gap-3">
                        <i class="fas fa-box-open text-white text-2xl"></i>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-bold text-lg">Chest Admin Dashboard</span>
                            <span class="text-white/80 font-montserrat font-light text-xs">Manage Faction & Map
                                Chests</span>
                        </div>
                    </div>
                    <button @click="close"
                        class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- LIST VIEW -->
                <div v-if="view === 'list'" class="flex flex-col">
                    <div class="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar flex flex-col gap-3">
                        <div v-if="chests.length === 0" class="text-white/50 text-center font-montserrat py-8">
                            Nu există cufere active pe hartă.
                        </div>

                        <div v-for="chest in chests" :key="chest.id"
                            class="bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex flex-col gap-3 hover:border-zinc-600 transition-colors">
                            <div class="flex justify-between items-start">
                                <div class="flex flex-col">
                                    <span class="text-white font-montserrat font-bold">{{ chest.name }}</span>
                                    <span class="text-white/60 font-montserrat text-xs">
                                        {{ chest.factionId ? 'Facțiune: ' + getFactionName(chest.factionId) :
                                            (chest.ownerId ? 'Jucător: ' + chest.ownerId : 'Public') }}
                                    </span>
                                </div>
                                <span
                                    class="bg-zinc-950 px-2 py-1 rounded text-white/80 font-montserrat text-xs border border-zinc-700">
                                    ID: {{ chest.id }}
                                </span>
                            </div>

                            <div class="flex items-center gap-2 mt-2">
                                <button @click="teleportTo(chest.id)" title="Teleport"
                                    class="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white py-1.5 rounded transition-colors text-sm font-montserrat flex justify-center items-center gap-2">
                                    <i class="fas fa-location-arrow"></i> TP
                                </button>
                                <button @click="editChest(chest)" title="Edit"
                                    class="flex-1 bg-zinc-700 hover:bg-blue-600/80 text-white py-1.5 rounded transition-colors text-sm font-montserrat flex justify-center items-center gap-2">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button @click="deleteChest(chest.id)" title="Delete"
                                    class="flex-1 bg-zinc-700 hover:bg-red-600/80 text-white py-1.5 rounded transition-colors text-sm font-montserrat flex justify-center items-center gap-2">
                                    <i class="fas fa-trash"></i> Șterge
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="bg-zinc-800/50 p-6 flex border-t border-zinc-800">
                        <button @click="openCreate"
                            class="w-full bg-[#ff3251] hover:bg-[#e02248] text-white py-2.5 rounded font-montserrat text-sm font-semibold transition-all shadow-[#ff3251]/20 shadow-lg">
                            <i class="fas fa-plus mr-2"></i> Creează Cufăr Nou Aici
                        </button>
                    </div>
                </div>

                <!-- FORM VIEW -->
                <div v-if="view === 'form'" class="flex flex-col">
                    <div class="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <!-- Name Input -->
                        <div class="flex flex-col gap-1.5">
                            <label class="text-white/60 font-montserrat text-xs uppercase tracking-wide">Nume
                                Cufăr</label>
                            <input v-model="formData.name" type="text" placeholder="Ex: Armurărie Facțiune"
                                class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm border border-zinc-700 focus:border-[#ff3251] transition-all">
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <!-- Max Weight -->
                            <div class="flex flex-col gap-1.5">
                                <label class="text-white/60 font-montserrat text-xs uppercase tracking-wide">Greutate
                                    Max.</label>
                                <input v-model.number="formData.maxWeight" type="number" step="0.1" min="1"
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm border border-zinc-700 focus:border-[#ff3251] transition-all">
                            </div>

                            <!-- Slots -->
                            <div class="flex flex-col gap-1.5">
                                <label
                                    class="text-white/60 font-montserrat text-xs uppercase tracking-wide">Sloturi</label>
                                <input v-model.number="formData.slots" type="number" min="1" max="100"
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm border border-zinc-700 focus:border-[#ff3251] transition-all">
                            </div>
                        </div>

                        <!-- Authorization Section -->
                        <div class="mt-2 pt-4 border-t border-zinc-800 flex flex-col gap-4">
                            <span
                                class="text-[#ff3251] font-montserrat font-bold text-sm uppercase tracking-wider">Autorizare</span>

                            <!-- Faction Dropdown -->
                            <div class="flex flex-col gap-1.5 relative" ref="dropdownRef">
                                <label class="text-white/60 font-montserrat text-xs uppercase tracking-wide">Alocat
                                    Către Facțiune</label>
                                <div @click="isDropdownOpen = !isDropdownOpen"
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 flex items-center justify-between font-montserrat text-sm border transition-all cursor-pointer select-none"
                                    :class="isDropdownOpen ? 'border-[#ff3251]' : 'border-zinc-700'">
                                    <span :class="formData.factionId === null ? 'text-white/60' : 'text-white'">
                                        {{ selectedFactionLabel }}
                                    </span>
                                    <i class="fas fa-chevron-down text-white/50 transition-transform duration-300"
                                        :class="{ 'rotate-180': isDropdownOpen }"></i>
                                </div>
                                <transition enter-active-class="transition duration-200 ease-out"
                                    enter-from-class="transform scale-95 opacity-0"
                                    enter-to-class="transform scale-100 opacity-100"
                                    leave-active-class="transition duration-150 ease-in"
                                    leave-from-class="transform scale-100 opacity-100"
                                    leave-to-class="transform scale-95 opacity-0">
                                    <div v-if="isDropdownOpen"
                                        class="absolute top-[60px] left-0 w-full bg-zinc-800 border border-zinc-700 rounded-md shadow-xl z-50 overflow-hidden">
                                        <div class="max-h-48 overflow-y-auto custom-scrollbar">
                                            <div @click="selectFaction(null)"
                                                class="px-4 py-2.5 hover:bg-[#ff3251]/20 cursor-pointer font-montserrat text-sm transition-colors text-white/60"
                                                :class="{ 'bg-zinc-700': formData.factionId === null }">-- Niciuna
                                                (Public sau Jucător) --</div>
                                            <div v-for="faction in availableFactions" :key="faction.id"
                                                @click="selectFaction(faction.id)"
                                                class="px-4 py-2.5 hover:bg-[#ff3251]/20 cursor-pointer font-montserrat text-sm transition-colors text-white"
                                                :class="{ 'bg-zinc-700 text-[#ff3251] font-semibold': formData.factionId === faction.id }">
                                                [{{ faction.id }}] {{ faction.name }}</div>
                                        </div>
                                    </div>
                                </transition>
                            </div>

                            <div class="flex flex-col gap-1.5">
                                <label class="text-white/60 font-montserrat text-xs uppercase tracking-wide">Alocat
                                    Către Jucător (DB_ID)</label>
                                <input v-model.number="formData.ownerId" type="number"
                                    placeholder="Lasă gol pentru public"
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm border border-zinc-700 focus:border-[#ff3251] transition-all placeholder:text-white/20">
                            </div>
                        </div>

                        <!-- Action Permissions -->
                        <div class="mt-2 pt-4 border-t border-zinc-800 flex flex-col gap-3">
                            <span
                                class="text-[#ff3251] font-montserrat font-bold text-sm uppercase tracking-wider">Permisiuni
                                Interacțiune</span>

                            <label @click.prevent="formData.permissions.allowPut = !formData.permissions.allowPut"
                                class="flex items-center gap-3 cursor-pointer group">
                                <div class="relative w-10 h-5 rounded-full transition-colors"
                                    :class="formData.permissions.allowPut ? 'bg-[#ff3251]' : 'bg-zinc-700'">
                                    <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform"
                                        :class="{ 'translate-x-5': formData.permissions.allowPut }"></div>
                                </div>
                                <span
                                    class="text-white font-montserrat text-sm group-hover:text-white/80 transition-colors">Permite
                                    adăugarea itemelor (Put)</span>
                            </label>

                            <label @click.prevent="formData.permissions.allowTake = !formData.permissions.allowTake"
                                class="flex items-center gap-3 cursor-pointer group">
                                <div class="relative w-10 h-5 rounded-full transition-colors"
                                    :class="formData.permissions.allowTake ? 'bg-[#ff3251]' : 'bg-zinc-700'">
                                    <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform"
                                        :class="{ 'translate-x-5': formData.permissions.allowTake }"></div>
                                </div>
                                <span
                                    class="text-white font-montserrat text-sm group-hover:text-white/80 transition-colors">Permite
                                    extragerea itemelor (Take)</span>
                            </label>

                            <label @click.prevent="formData.permissions.isDispenser = !formData.permissions.isDispenser"
                                class="flex items-center gap-3 cursor-pointer group mt-2 bg-zinc-800/50 p-2 rounded border border-zinc-700">
                                <div class="relative w-10 h-5 rounded-full transition-colors"
                                    :class="formData.permissions.isDispenser ? 'bg-blue-500' : 'bg-zinc-700'">
                                    <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform"
                                        :class="{ 'translate-x-5': formData.permissions.isDispenser }"></div>
                                </div>
                                <div class="flex flex-col">
                                    <span class="text-white font-montserrat text-sm font-semibold">Infinite Items</span>
                                    <span class="text-white/50 font-montserrat text-xs">Jucătorii copiază itemele în loc
                                        să le consume.</span>
                                </div>
                            </label>
                        </div>

                        <!-- Predefined Items -->
                        <div class="mt-2 pt-4 border-t border-zinc-800 flex flex-col gap-3">
                            <div class="flex justify-between items-center">
                                <span
                                    class="text-[#ff3251] font-montserrat font-bold text-sm uppercase tracking-wider">Iteme
                                    Predefinite</span>
                                <button @click="addItem"
                                    class="text-white bg-zinc-700 hover:bg-zinc-600 px-2 py-1 rounded text-xs font-montserrat transition-colors">
                                    <i class="fas fa-plus mr-1"></i> Adaugă Item
                                </button>
                            </div>

                            <div v-if="formData.predefinedItems && formData.predefinedItems.length > 0"
                                class="flex flex-col gap-2">
                                <div v-for="(item, index) in formData.predefinedItems" :key="index"
                                    class="flex gap-2 items-center">
                                    <input v-model="item.name" type="text" placeholder="Nume item (ex: water)"
                                        class="w-[60%] bg-zinc-800 text-white border border-zinc-700 rounded px-2 py-1 text-sm font-montserrat focus:border-[#ff3251] outline-none">
                                    <input v-model.number="item.amount" type="number" min="1" placeholder="Cantitate"
                                        class="w-[30%] bg-zinc-800 text-white border border-zinc-700 rounded px-2 py-1 text-sm font-montserrat focus:border-[#ff3251] outline-none">
                                    <button @click="removeItem(index)"
                                        class="w-[10%] text-red-400 hover:text-red-500 flex justify-center items-center">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div v-else class="text-white/40 text-xs font-montserrat italic">
                                Nu există iteme predefinite setate.
                            </div>
                        </div>

                    </div>

                    <!-- Footer Buttons -->
                    <div class="bg-zinc-800/50 p-6 flex flex-row items-center gap-4 border-t border-zinc-800">
                        <button @click="view = 'list'"
                            class="flex-1 py-2.5 rounded text-white font-montserrat text-sm font-semibold hover:bg-zinc-700 transition-colors border border-zinc-600">
                            Înapoi la Listă
                        </button>
                        <button @click="submit" :disabled="!isFormValid" :class="[
                            'flex-1 py-2.5 rounded font-montserrat text-sm font-semibold transition-all shadow-lg',
                            isFormValid ? 'bg-[#ff3251] text-white hover:bg-[#e02248] shadow-[#ff3251]/20' : 'bg-zinc-700 text-zinc-500 cursor-not-allowed shadow-none'
                        ]">
                            {{ isEditing ? 'Salvează' : 'Creează' }}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const view = ref<'list' | 'form'>('list');
const availableFactions = ref<any[]>([]);
const chests = ref<any[]>([]);
const isDropdownOpen = ref(false);
const isEditing = ref(false);
const editId = ref<number | null>(null);

const formData = ref({
    name: 'Cufăr',
    maxWeight: 100.0,
    slots: 20,
    factionId: null as number | null,
    ownerId: null as number | null,
    permissions: {
        allowPut: true,
        allowTake: true,
        isDispenser: false
    },
    predefinedItems: [] as { name: string, amount: number }[]
});

const isFormValid = computed(() => {
    return formData.value.name.length >= 3 && formData.value.maxWeight > 0 && formData.value.slots > 0;
});

const selectedFactionLabel = computed(() => {
    if (formData.value.factionId === null) return '-- Niciuna (Public sau Jucător) --';
    const faction = availableFactions.value.find(f => f.id === formData.value.factionId);
    return faction ? `[${faction.id}] ${faction.name}` : '-- Niciuna (Public sau Jucător) --';
});

const getFactionName = (id: number) => {
    const f = availableFactions.value.find(f => f.id === id);
    return f ? f.name : 'Unknown';
};

const selectFaction = (id: number | null) => {
    formData.value.factionId = id;
    isDropdownOpen.value = false;
};

const addItem = () => {
    if (!formData.value.predefinedItems) formData.value.predefinedItems = [];
    formData.value.predefinedItems.push({ name: '', amount: 1 });
}

const removeItem = (idx: number) => {
    formData.value.predefinedItems.splice(idx, 1);
}

const openCreate = () => {
    isEditing.value = false;
    editId.value = null;
    formData.value = {
        name: 'Cufăr Specific',
        maxWeight: 100.0,
        slots: 20,
        factionId: null,
        ownerId: null,
        permissions: { allowPut: true, allowTake: true, isDispenser: false },
        predefinedItems: []
    };
    view.value = 'form';
};

const editChest = (chest: any) => {
    isEditing.value = true;
    editId.value = chest.id;
    // ensure permissions object is complete
    const perms = chest.permissions || {};
    formData.value = {
        name: chest.name || 'Cufăr',
        maxWeight: chest.maxWeight || 100.0,
        slots: chest.slots || 20,
        factionId: chest.factionId || null,
        ownerId: chest.ownerId || null,
        permissions: {
            allowPut: perms.allowPut !== undefined ? perms.allowPut : true,
            allowTake: perms.allowTake !== undefined ? perms.allowTake : true,
            isDispenser: perms.isDispenser || false
        },
        predefinedItems: chest.predefinedItems || [] // Array of items
    };
    view.value = 'form';
};

const deleteChest = (id: number) => {
    if (window.mp) {
        window.mp.trigger('chestadmin:delete', id);
        // Optimistically remove
        chests.value = chests.value.filter(c => c.id !== id);
    }
};

const teleportTo = (id: number) => {
    if (window.mp) {
        window.mp.trigger('chestadmin:teleport', id);
    }
};

const openDashboard = (factionsJson: string, chestsJson: string) => {
    try {
        availableFactions.value = JSON.parse(factionsJson);
    } catch (e) {
        availableFactions.value = [];
    }

    try {
        chests.value = JSON.parse(chestsJson);
    } catch (e) {
        chests.value = [];
    }

    view.value = 'list';
    visible.value = true;
};

const updateDashboard = (chestsJson: string) => {
    try {
        chests.value = JSON.parse(chestsJson);
    } catch (e) {
        // ignore
    }
}

const close = () => {
    visible.value = false;
    isDropdownOpen.value = false;
    if (window.mp) {
        window.mp.trigger('chestadmin:close');
    }
};

const submit = () => {
    if (!isFormValid.value) return;

    // cleanup empty items
    formData.value.predefinedItems = formData.value.predefinedItems.filter(i => i.name && i.name.trim().length > 0 && i.amount > 0);

    const payload = { ...formData.value, id: editId.value };
    if (!payload.ownerId) payload.ownerId = null;

    if (window.mp) {
        if (isEditing.value) {
            window.mp.trigger('chestadmin:edit', JSON.stringify(payload));
        } else {
            window.mp.trigger('chestadmin:submit', JSON.stringify(payload));
        }
    }
    view.value = 'list'; // switch back and wait for data refresh
};

// Listeners
const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && visible.value) {
        close();
    }
};

onMounted(() => {
    document.addEventListener('keydown', handleKeydown);
    if (window.mp) {
        // Updated payload to (state, factionsJson, chestsJson)
        window.mp.events.add('chestadmin:toggle', (state: boolean, factionsJson: string, chestsJson: string) => {
            if (state) openDashboard(factionsJson, chestsJson);
            else close();
        });

        window.mp.events.add('chestadmin:updateList', (chestsJson: string) => {
            updateDashboard(chestsJson);
        });
    }
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
    if (window.mp) {
        window.mp.events.remove('chestadmin:toggle');
        window.mp.events.remove('chestadmin:updateList');
    }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(39, 39, 42, 0.5);
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.5);
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.8);
}
</style>
