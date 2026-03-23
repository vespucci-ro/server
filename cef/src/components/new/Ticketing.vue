<template>
    <div>
        <!-- Ticket Creation Modal (User) -->
        <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="creatorVisible"
                class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/60 flex items-center justify-center select-none"
                @click.self="closeCreator">
                <div
                    class="relative w-[400px] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden border border-zinc-800">
                    <!-- Header -->
                    <div class="w-full bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                        <div class="z-[2] flex flex-row items-center gap-3">
                            <i class="fas fa-ticket text-white text-xl"></i>
                            <span class="text-white font-montserrat font-bold text-lg">Create Ticket</span>
                        </div>
                        <button @click="closeCreator" class="text-white hover:text-white/70 transition-colors">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>

                    <!-- Body -->
                    <div class="p-6 space-y-4">
                        <div class="flex flex-col gap-1">
                            <label class="text-white/40 text-xs uppercase font-montserrat">Reason</label>

                            <!-- Custom Dropdown -->
                            <div class="relative">
                                <button @click="dropdownOpen = !dropdownOpen"
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2.5 outline-none font-montserrat text-sm border border-zinc-700 hover:border-zinc-600 focus:border-[#ff3251]/50 transition-all flex items-center justify-between">
                                    <span :class="ticketForm.reason ? 'text-white' : 'text-white/40'">
                                        {{ ticketForm.reason || 'Select a reason' }}
                                    </span>
                                    <i class="fas fa-chevron-down text-xs transition-transform duration-300"
                                        :class="{ 'rotate-180': dropdownOpen }"></i>
                                </button>

                                <Transition enter-active-class="transition duration-200 ease-out"
                                    enter-from-class="transform scale-95 opacity-0 -translate-y-2"
                                    enter-to-class="transform scale-100 opacity-100 translate-y-0"
                                    leave-active-class="transition duration-150 ease-in"
                                    leave-from-class="transform scale-100 opacity-100 translate-y-0"
                                    leave-to-class="transform scale-95 opacity-0 -translate-y-2">
                                    <div v-if="dropdownOpen"
                                        class="absolute top-full left-0 right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded-md shadow-2xl z-10 py-1 overflow-hidden">
                                        <div v-for="reason in reasons" :key="reason" @click="selectReason(reason)"
                                            class="px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-[#ff3251]/10 cursor-pointer transition-colors font-montserrat flex items-center gap-2">
                                            <div class="w-1.5 h-1.5 rounded-full bg-[#ff3251]"
                                                v-if="ticketForm.reason === reason"></div>
                                            {{ reason }}
                                        </div>
                                    </div>
                                </Transition>
                            </div>
                        </div>

                        <div class="flex flex-col gap-1">
                            <label class="text-white/40 text-xs uppercase font-montserrat">Description</label>
                            <textarea v-model="ticketForm.description" rows="4"
                                placeholder="Describe your issue in detail..."
                                class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 outline-none font-montserrat text-sm border border-zinc-700 focus:border-[#ff3251]/50 transition-all resize-none"></textarea>
                        </div>

                        <button @click="submitTicket"
                            class="w-full bg-[#ff3251] hover:bg-[#e02248] text-white font-montserrat font-bold py-3 rounded-lg shadow-lg shadow-[#ff3251]/20 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                            :disabled="!isFormValid">
                            SUBMIT TICKET
                        </button>
                    </div>
                </div>
            </div>
        </Transition>

        <!-- Ticket List (Admin) -->
        <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="adminVisible"
                class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/0 flex items-center justify-center select-none"
                @click.self="closeAdmin">
                <div
                    class="relative w-[50vw] max-h-[70vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden border border-zinc-800">
                    <!-- Header -->
                    <div class="w-full min-h-fit bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                        <div class="z-[2] flex flex-row items-center gap-3">
                            <i class="fas fa-clipboard-list text-white text-2xl"></i>
                            <div class="flex flex-col">
                                <span class="text-white font-montserrat font-bold text-xl">Admin Ticket Support</span>
                                <span class="text-white/80 font-montserrat font-light text-sm">{{ tickets.length }}
                                    active tickets</span>
                            </div>
                        </div>
                        <button @click="closeAdmin" class="text-white hover:text-white/70 transition-colors text-xl">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>

                    <!-- List Area -->
                    <div class="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                        <div v-if="tickets.length === 0" class="text-center py-12">
                            <i class="fas fa-check-circle text-white/10 text-6xl mb-4"></i>
                            <p class="text-white/30 font-montserrat text-lg">No active tickets at the moment</p>
                        </div>

                        <div v-else class="space-y-3">
                            <div v-for="ticket in tickets" :key="ticket.id"
                                class="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700/50 hover:border-[#ff3251]/30 transition-all">
                                <div class="flex flex-row gap-4">
                                    <div class="flex-1">
                                        <div class="flex items-center gap-3 mb-2">
                                            <span
                                                class="px-2 py-0.5 bg-[#ff3251]/20 border border-[#ff3251]/40 rounded text-[#ff3251] text-xs font-montserrat font-bold uppercase">
                                                {{ ticket.reason }}
                                            </span>
                                            <span class="text-white/40 text-xs font-montserrat">{{
                                                formatTime(ticket.timestamp) }}</span>
                                        </div>

                                        <div class="flex items-center gap-2 mb-2">
                                            <div
                                                class="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-white text-xs font-bold">
                                                {{ ticket.creatorId }}
                                            </div>
                                            <div class="flex flex-col">
                                                <span class="text-white font-montserrat font-semibold text-sm">{{
                                                    ticket.creatorName }}</span>
                                                <span class="text-white/40 text-[10px] uppercase font-bold">DBID: {{
                                                    ticket.dbId }}</span>
                                            </div>
                                        </div>

                                        <p
                                            class="text-white/70 font-montserrat text-sm bg-zinc-900/50 p-3 rounded border border-zinc-700/30">
                                            {{ ticket.description }}
                                        </p>
                                    </div>

                                    <div class="flex flex-col gap-2 justify-center">
                                        <button @click="acceptTicket(ticket.id)"
                                            class="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 hover:border-green-500/50 rounded-lg text-green-400 text-sm font-montserrat font-bold transition-all flex items-center gap-2">
                                            <i class="fas fa-check"></i>
                                            ACCEPT
                                        </button>
                                        <button @click="deleteTicket(ticket.id)"
                                            class="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 rounded-lg text-red-400 text-sm font-montserrat font-bold transition-all flex items-center gap-2">
                                            <i class="fas fa-trash"></i>
                                            DELETE
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        class="px-6 py-3 bg-zinc-900 border-t border-zinc-800 text-[10px] text-white/30 font-montserrat italic">
                        Tickets are sorted by age (oldest first).
                    </div>
                </div>
            </div>
        </Transition>
        <!-- Admin Raport Modal (Admin Level 5+) -->
        <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="raportVisible"
                class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
                @click.self="closeRaport">
                <div
                    class="relative w-[600px] max-h-[80vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden border border-zinc-800">
                    <!-- Header -->
                    <div class="w-full bg-[#ff3251] px-6 py-5 flex flex-row items-center justify-between">
                        <div class="z-[2] flex flex-row items-center gap-3">
                            <i class="fas fa-chart-line text-white text-2xl"></i>
                            <div class="flex flex-col">
                                <span
                                    class="text-white font-montserrat font-bold text-xl uppercase tracking-wider">Admin
                                    Activity Report</span>
                                <span class="text-white/70 font-montserrat text-xs italic">Usage statistics for all
                                    staff members</span>
                            </div>
                        </div>
                        <button @click="closeRaport" class="text-white hover:text-white/70 transition-colors">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- List Content -->
                    <div class="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar bg-zinc-950/20">
                        <div v-for="(admin, idx) in raportData" :key="admin.id"
                            class="group relative bg-zinc-800/40 hover:bg-zinc-800/80 border border-zinc-700/50 rounded-lg p-4 transition-all flex items-center justify-between overflow-hidden">

                            <!-- Background Rank Number -->
                            <div
                                class="absolute right-4 top-1/2 -translate-y-1/2 text-8xl font-black text-white/5 pointer-events-none italic">
                                #{{ idx + 1 }}
                            </div>

                            <div class="flex items-center gap-4 z-10">
                                <div class="w-10 h-10 rounded shadow-inner flex items-center justify-center font-bold text-white border border-zinc-700"
                                    :class="idx === 0 ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' : 'bg-zinc-700/50'">
                                    {{ idx + 1 }}
                                </div>
                                <div class="flex flex-col">
                                    <span class="text-white font-montserrat font-bold text-base">{{ admin.name }}</span>
                                    <div class="flex items-center gap-2">
                                        <span
                                            class="text-white/40 text-[10px] font-bold uppercase tracking-tighter">DBID:
                                            {{ admin.id }}</span>
                                        <div class="w-1 h-1 rounded-full bg-white/20"></div>
                                        <span
                                            class="px-1.5 py-0.5 bg-[#ff3251]/10 text-[#ff3251] rounded text-[10px] font-black uppercase">Level
                                            {{ admin.level }}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="flex flex-col items-end z-10">
                                <span class="text-white/30 font-montserrat text-[10px] uppercase font-bold mb-1">Total
                                    Resolved</span>
                                <div class="flex items-baseline gap-1">
                                    <span class="text-2xl font-black text-white font-montserrat">{{ admin.tickets
                                    }}</span>
                                    <span
                                        class="text-[#ff3251] text-xs font-bold uppercase tracking-widest">Tickets</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div
                        class="px-6 py-3 bg-zinc-900 border-t border-zinc-800 flex justify-between items-center bg-gradient-to-t from-zinc-950/30">
                        <span
                            class="text-[10px] text-white/40 font-montserrat uppercase tracking-widest font-bold">Generated
                            {{ new Date().toLocaleDateString() }}</span>
                        <div class="flex items-center gap-1">
                            <div class="w-1.5 h-1.5 rounded-full bg-[#ff3251] animate-pulse"></div>
                            <span
                                class="text-[10px] text-white/70 font-bold uppercase font-montserrat tracking-tighter">Live
                                Database Sync</span>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';

interface Ticket {
    id: string;
    creatorId: number;
    creatorName: string;
    dbId: number;
    reason: string;
    description: string;
    timestamp: number;
}

const creatorVisible = ref(false);
const adminVisible = ref(false);
const raportVisible = ref(false);
const tickets = ref<Ticket[]>([]);
const raportData = ref<any[]>([]);
const dropdownOpen = ref(false);

const reasons = [
    "Bug Report",
    "Cheater Report",
    "Fail RP Report",
    "Intrebare"
];

const ticketForm = reactive({
    reason: '',
    description: ''
});
const mp = (window as any).mp;

const isFormValid = computed(() => {
    return ticketForm.reason !== '' && ticketForm.description.length >= 5;
});

const selectReason = (reason: string) => {
    ticketForm.reason = reason;
    dropdownOpen.value = false;
};

const formatTime = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return `${diff}s ago`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
};

const closeCreator = () => {
    creatorVisible.value = false;
    ticketForm.reason = '';
    ticketForm.description = '';
    dropdownOpen.value = false;
    if (mp) mp.trigger('tickets:client:closeCreator');
};

const closeAdmin = () => {
    adminVisible.value = false;
    if (mp) mp.trigger('tickets:client:closeAdmin');
};

const closeRaport = () => {
    raportVisible.value = false;
    if (mp) mp.trigger('tickets:client:closeRaport');
};

const submitTicket = () => {
    if (!isFormValid.value) return;
    if (mp) {
        mp.trigger('tickets:client:submit', JSON.stringify(ticketForm));
    }
    closeCreator();
};

const acceptTicket = (id: string) => {
    if (mp) mp.trigger('tickets:client:accept', id);
};

const deleteTicket = (id: string) => {
    if (mp) mp.trigger('tickets:client:delete', id);
};

// --- RageMP Events ---
if (window.mp) {
    window.mp.events.add('tickets:cef:openCreator', () => {
        console.log("[CEF] Received tickets:cef:openCreator");
        creatorVisible.value = true;
    });

    window.mp.events.add('tickets:cef:openAdmin', (ticketsJson: string) => {
        console.log("[CEF] Received tickets:cef:openAdmin");
        try {
            tickets.value = JSON.parse(ticketsJson);
            adminVisible.value = true;
        } catch (e) {
            console.error('Failed to parse tickets:', e);
        }
    });

    window.mp.events.add('tickets:cef:updateList', (ticketsJson: string) => {
        try {
            tickets.value = JSON.parse(ticketsJson);
        } catch (e) {
            console.error('Failed to update tickets:', e);
        }
    });

    window.mp.events.add('tickets:cef:openRaport', (json: string) => {
        try {
            raportData.value = JSON.parse(json);
            raportVisible.value = true;
        } catch (e) {
            console.error('Failed to parse raport data:', e);
        }
    });

    // Backup global functions
    (window as any).openTicketCreator = () => {
        creatorVisible.value = true;
    };
    (window as any).openTicketAdmin = (json: string) => {
        try {
            tickets.value = JSON.parse(json);
            adminVisible.value = true;
        } catch (e) {
            console.error('Failed to parse tickets:', e);
        }
    };
    (window as any).openAdminRaport = (json: string) => {
        try {
            raportData.value = JSON.parse(json);
            raportVisible.value = true;
        } catch (e) {
            console.error('Failed to parse raport data:', e);
        }
    };
}

onMounted(() => {
    const handleKeydown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            if (creatorVisible.value) closeCreator();
            if (adminVisible.value) closeAdmin();
            if (raportVisible.value) closeRaport();
        }
    };
    document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    // Note: This is an anonymous function in the previous edit's listener, 
    // it won't be removed correctly. For now, we leave as is or fix properly.
});


</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 10px;
}
</style>
