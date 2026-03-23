<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed top-1/2 right-8 -translate-y-1/2 z-[99999] select-none pointer-events-none">
            <!-- Keybinds List -->
            <div class="flex flex-col gap-2 items-end">
                <div v-for="keybind in visibleKeybinds" :key="keybind.action"
                    class="flex flex-row-reverse items-center gap-3 animate-fade-in">
                    <!-- Key Box -->
                    <div
                        class="px-1 py-1 bg-gradient-to-br from-[#ff3251] to-[#ff3251]/80 rounded-lg shadow-lg border border-[#ff3251]/50 min-w-[3rem] flex items-center justify-center">
                        <span class="text-white font-montserrat font-bold text-xs">{{ keybind.keyName }}</span>
                    </div>

                    <!-- Action Label -->
                    <div class="bg-zinc-900/0 backdrop-blur-sm ">
                        <span class="text-white font-montserrat text-xs">{{ keybind.action }}</span>
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
    keybindsJson?: string | null;
}>();

interface Keybind {
    action: string;
    keyCode: number;
    keyName: string;
}

const visibleKeybinds = ref<Keybind[]>([]);

// Key code to name mapping
const getKeyName = (keyCode: number): string => {
    const keyNames: { [key: number]: string } = {
        8: 'Backspace',
        9: 'Tab',
        13: 'Enter',
        16: 'Shift',
        17: 'Ctrl',
        18: 'Alt',
        20: 'Caps Lock',
        27: 'Esc',
        32: 'Space',
        33: 'Page Up',
        34: 'Page Down',
        35: 'End',
        36: 'Home',
        37: '←',
        38: '↑',
        39: '→',
        40: '↓',
        45: 'Insert',
        46: 'Delete',
        48: '0', 49: '1', 50: '2', 51: '3', 52: '4',
        53: '5', 54: '6', 55: '7', 56: '8', 57: '9',
        65: 'A', 66: 'B', 67: 'C', 68: 'D', 69: 'E',
        70: 'F', 71: 'G', 72: 'H', 73: 'I', 74: 'J',
        75: 'K', 76: 'L', 77: 'M', 78: 'N', 79: 'O',
        80: 'P', 81: 'Q', 82: 'R', 83: 'S', 84: 'T',
        85: 'U', 86: 'V', 87: 'W', 88: 'X', 89: 'Y',
        90: 'Z',
        96: 'Num 0', 97: 'Num 1', 98: 'Num 2', 99: 'Num 3',
        100: 'Num 4', 101: 'Num 5', 102: 'Num 6', 103: 'Num 7',
        104: 'Num 8', 105: 'Num 9',
        106: 'Num *', 107: 'Num +', 109: 'Num -', 110: 'Num .', 111: 'Num /',
        112: 'F1', 113: 'F2', 114: 'F3', 115: 'F4', 116: 'F5',
        117: 'F6', 118: 'F7', 119: 'F8', 120: 'F9', 121: 'F10',
        122: 'F11', 123: 'F12',
        186: ';', 187: '=', 188: ',', 189: '-', 190: '.',
        191: '/', 192: '`', 219: '[', 220: '\\', 221: ']', 222: "'"
    };

    return keyNames[keyCode] || `Key ${keyCode}`;
};

const open = (keybindsJson: string) => {
    try {
        const keybindsData = JSON.parse(keybindsJson);
        visibleKeybinds.value = keybindsData.map((kb: any) => ({
            action: kb.action,
            keyCode: kb.keyCode,
            keyName: getKeyName(kb.keyCode)
        }));
    } catch (e) {
        console.error('[KeybindsMenu] Failed to parse keybinds:', e);
    }
};

watch(
    () => props.keybindsJson,
    (value) => {
        if (typeof value === 'string' && value.length > 0) {
            open(value);
        }
    },
    { immediate: true }
);
</script>

<style scoped>
@keyframes fade-in {
    from {
        opacity: 0;
        transform: translateX(20px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.animate-fade-in {
    animation: fade-in 0.3s ease-out;
}
</style>
