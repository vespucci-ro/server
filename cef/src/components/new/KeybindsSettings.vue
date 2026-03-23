<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
            @click.self="close">

            <div class="relative w-[50vw] max-h-[70vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <!-- Header -->
                <div
                    class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                    <div class="z-[2] flex flex-row items-center gap-3">
                        <i class="fas fa-keyboard text-white text-2xl"></i>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-bold text-xl">Keybind Settings</span>
                            <span class="text-white/80 font-montserrat font-light text-sm">Customize your
                                controls</span>
                        </div>
                    </div>
                    <button @click="close"
                        class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- Input Listener Overlay -->
                <!-- Only visible when waiting for user to press a key -->
                <div v-if="listeningAction"
                    class="absolute inset-0 bg-black/80 z-[100] flex flex-col items-center justify-center backdrop-blur-sm">
                    <i class="fas fa-keyboard text-[#ff3251] text-6xl mb-6 animate-pulse"></i>
                    <h2 class="text-white font-montserrat font-bold text-2xl mb-2">Press any key</h2>
                    <p class="text-white/50 font-montserrat">Binding for: <span class="text-white font-bold">{{
                        listeningAction }}</span></p>
                    <p class="text-white/30 font-montserrat text-sm mt-8">Press ESC to cancel</p>
                </div>

                <!-- Search & Actions -->
                <div class="w-full flex justify-between items-center px-6 py-4 bg-zinc-800/50">
                    <div class="relative w-1/2">
                        <input v-model="searchQuery" type="text" placeholder="Search for action..."
                            class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 pl-10 outline-none font-montserrat text-sm placeholder:text-white/30 focus:ring-2 focus:ring-[#ff3251]/50 transition-all">
                        <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm"></i>
                    </div>
                    <button @click="resetAllKeybinds"
                        class="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 px-4 py-2 rounded font-montserrat text-sm font-semibold transition-colors flex items-center gap-2">
                        <i class="fas fa-undo"></i>
                        Reset All Defaults
                    </button>
                </div>

                <!-- Keybinds List -->
                <div class="flex-1 overflow-y-auto px-6 py-4">
                    <div v-if="filteredKeybinds.length === 0" class="text-center py-12">
                        <i class="fas fa-ghost text-white/20 text-6xl mb-4"></i>
                        <p class="text-white/50 font-montserrat text-lg">No hotkeys found</p>
                    </div>

                    <div v-else class="grid grid-cols-1 gap-3">
                        <div v-for="kb in filteredKeybinds" :key="kb.action"
                            class="flex items-center justify-between bg-zinc-800/40 hover:bg-zinc-800/70 p-4 rounded-lg border border-zinc-700/50 transition-all">

                            <div class="flex items-center gap-4">
                                <i class="fas fa-gamepad text-[#ff3251]/50 text-xl w-6 text-center"></i>
                                <span class="text-white font-montserrat font-medium text-lg">{{ kb.action }}</span>
                            </div>

                            <div class="flex items-center gap-4">
                                <!-- Toggle Important -->
                                <button @click="toggleImportant(kb.action)"
                                    class="text-xl transition-all hover:scale-110 active:scale-90"
                                    :class="kb.important ? 'text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]' : 'text-zinc-600 hover:text-white/30'">
                                    <i :class="kb.important ? 'fas fa-star' : 'far fa-star'"></i>
                                </button>

                                <!-- Reset individual bind -->
                                <button v-if="kb.keyCode !== kb.defaultKeyCode" @click="resetKeybind(kb.action)"
                                    class="text-zinc-500 hover:text-zinc-300 transition-colors"
                                    title="Reset to default">
                                    <i class="fas fa-undo-alt text-sm"></i>
                                </button>

                                <!-- The button that captures input -->
                                <button @click="startListening(kb.action)"
                                    class="min-w-[5rem] px-4 py-2 bg-gradient-to-br from-[#ff3251] to-[#ff3251]/80 rounded-lg shadow-lg border border-[#ff3251]/50 flex items-center justify-center hover:scale-105 active:scale-95 transition-all group">
                                    <span class="text-white font-montserrat font-bold group-hover:hidden">{{
                                        getKeyName(kb.keyCode) }}</span>
                                    <span
                                        class="text-white/80 font-montserrat text-sm hidden group-hover:block">Change</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div
                    class="w-full px-6 py-3 bg-zinc-800/50 border-t border-zinc-700/50 flex justify-between items-center">
                    <span class="text-white/40 font-montserrat text-xs">Total keybinds: {{ visibleKeybinds.length
                        }}</span>
                    <div class="flex items-center gap-4">
                        <span class="text-white/40 font-montserrat text-xs">Press <strong
                                class="text-[#ff3251]">ESC</strong> to close</span>
                        <button @click="close"
                            class="px-6 py-2 bg-zinc-700 hover:bg-zinc-600 rounded text-white font-montserrat text-sm font-semibold transition-colors">
                            Close
                        </button>
                    </div>
                </div>

            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
    keybindsJson?: string | null;
}>();

const emit = defineEmits(['request-close']);

interface KeybindData {
    action: string;
    keyCode: number;
    defaultKeyCode?: number;
    important: boolean;
}

const visibleKeybinds = ref<KeybindData[]>([]);
const searchQuery = ref('');
const listeningAction = ref<string | null>(null);

// Open parser
const open = (jsonPayload: string) => {
    try {
        const data = JSON.parse(jsonPayload);
        visibleKeybinds.value = data || [];
        listeningAction.value = null; // reset if previously open
    } catch (e) {
        console.error('[KeybindSettings] failed to parse keybinds', e);
    }
};

const filteredKeybinds = computed(() => {
    if (!searchQuery.value) return visibleKeybinds.value;
    const q = searchQuery.value.toLowerCase();
    return visibleKeybinds.value.filter(kb => kb.action.toLowerCase().includes(q));
});

// Start listening for keypress
const startListening = (action: string) => {
    listeningAction.value = action;
};

// Global key down handler for changing keys
const handleKeydown = (e: KeyboardEvent) => {
    if (listeningAction.value) {
        e.preventDefault();

        if (e.key === 'Escape') {
            // Cancel listening
            listeningAction.value = null;
            return;
        }

        // Change the bind
        const newCode = e.keyCode;
        const targetAction = listeningAction.value;
        const index = visibleKeybinds.value.findIndex(k => k.action === targetAction);

        if (index !== -1) {
            visibleKeybinds.value[index].keyCode = newCode;
            if (window.mp) {
                window.mp.trigger('keybinds:update', targetAction, newCode);
            }
        }

        // Stop listening
        listeningAction.value = null;

    } else if (e.key === 'Escape') {
        close();
    }
};

const toggleImportant = (action: string) => {
    const kb = visibleKeybinds.value.find(k => k.action === action);
    if (kb) {
        kb.important = !kb.important;
        if (window.mp) {
            window.mp.trigger('keybinds:toggleImportant', action);
        }
    }
};

const resetKeybind = (action: string) => {
    if (window.mp) {
        window.mp.trigger('keybinds:reset', action);
    }
    // Optimistic UI update
    const kb = visibleKeybinds.value.find(k => k.action === action);
    if (kb && kb.defaultKeyCode) {
        kb.keyCode = kb.defaultKeyCode;
    }
};

const resetAllKeybinds = () => {
    if (window.mp) {
        window.mp.trigger('keybinds:resetAll');
    }
    // Optimistic UI fully
    visibleKeybinds.value.forEach(kb => {
        if (kb.defaultKeyCode) kb.keyCode = kb.defaultKeyCode;
    });
};

const close = () => {
    listeningAction.value = null;
    searchQuery.value = '';
    emit('request-close');
    if (window.mp) {
        window.mp.trigger('keybindsSettings:close');
    }
};

// Key code generic mapper from your KeybindsMenu.vue
const getKeyName = (keyCode: number): string => {
    const keyNames: { [key: number]: string } = {
        8: 'Backspace', 9: 'Tab', 13: 'Enter', 16: 'Shift', 17: 'Ctrl',
        18: 'Alt', 20: 'Caps Lock', 27: 'Esc', 32: 'Space', 33: 'Page Up',
        34: 'Page Down', 35: 'End', 36: 'Home', 37: '←', 38: '↑', 39: '→',
        40: '↓', 45: 'Insert', 46: 'Delete', 48: '0', 49: '1', 50: '2',
        51: '3', 52: '4', 53: '5', 54: '6', 55: '7', 56: '8', 57: '9',
        65: 'A', 66: 'B', 67: 'C', 68: 'D', 69: 'E', 70: 'F', 71: 'G',
        72: 'H', 73: 'I', 74: 'J', 75: 'K', 76: 'L', 77: 'M', 78: 'N',
        79: 'O', 80: 'P', 81: 'Q', 82: 'R', 83: 'S', 84: 'T', 85: 'U',
        86: 'V', 87: 'W', 88: 'X', 89: 'Y', 90: 'Z',
        96: 'Num 0', 97: 'Num 1', 98: 'Num 2', 99: 'Num 3',
        100: 'Num 4', 101: 'Num 5', 102: 'Num 6', 103: 'Num 7',
        104: 'Num 8', 105: 'Num 9', 106: 'Num *', 107: 'Num +',
        109: 'Num -', 110: 'Num .', 111: 'Num /', 112: 'F1', 113: 'F2',
        114: 'F3', 115: 'F4', 116: 'F5', 117: 'F6', 118: 'F7', 119: 'F8',
        120: 'F9', 121: 'F10', 122: 'F11', 123: 'F12',
        186: ';', 187: '=', 188: ',', 189: '-', 190: '.', 191: '/',
        192: '`', 219: '[', 220: '\\', 221: ']', 222: "'"
    };
    return keyNames[keyCode] || `Key ${keyCode}`;
};

onMounted(() => {
    document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
});

watch(
    () => props.keybindsJson,
    (val) => {
        if (typeof val === 'string' && val.length > 0) open(val);
    },
    { immediate: true }
);

</script>

<style scoped>
/* Custom scrollbar matching player list */
::-webkit-scrollbar {
    width: 8px;
}

::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
}

::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #e02248;
}

@keyframes fade-in {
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
