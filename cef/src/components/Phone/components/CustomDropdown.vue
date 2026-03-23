<template>
    <div class="relative">
        <!-- Trigger Button -->
        <button
            @click="toggleDropdown"
            :class="[
                'w-full px-4 py-2 rounded-lg border transition-all text-left flex items-center justify-between',
                isOpen
                    ? 'bg-white/20 border-blue-400 text-white'
                    : 'bg-white/10 border-white/20 text-white/80 hover:bg-white/15'
            ]"
        >
            <span class="truncate text-sm">
                {{ selectedOption?.label || placeholder }}
            </span>
            <i :class="[
                'fa-solid fa-chevron-down transition-transform text-xs',
                isOpen && 'rotate-180'
            ]"></i>
        </button>

        <!-- Dropdown Menu -->
        <div v-if="isOpen" class="absolute top-full left-0 right-0 mt-2 bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto">
            <div v-for="option in options" :key="option.value" class="border-b border-white/10 last:border-b-0">
                <button
                    @click="selectOption(option)"
                    :class="[
                        'w-full px-4 py-2 text-left text-sm transition-all',
                        selectedOption?.value === option.value
                            ? 'bg-blue-500/30 text-blue-300 font-medium'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                    ]"
                >
                    <div class="flex items-center gap-2">
                        <i v-if="selectedOption?.value === option.value" class="fa-solid fa-check text-blue-400 text-xs"></i>
                        <span v-else class="w-4"></span>
                        {{ option.label }}
                    </div>
                </button>
            </div>

            <!-- Empty state -->
            <div v-if="options.length === 0" class="px-4 py-3 text-center text-white/40 text-sm">
                No options available
            </div>
        </div>

        <!-- Backdrop to close dropdown -->
        <div v-if="isOpen" @click="closeDropdown" class="fixed inset-0 z-40"></div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
    options: {
        type: Array,
        required: true
    },
    modelValue: {
        type: [String, Number, Object],
        default: null
    },
    placeholder: {
        type: String,
        default: 'Select an option...'
    }
});

const emit = defineEmits(['update:modelValue']);

const isOpen = ref(false);

const selectedOption = computed(() => {
    if (!props.modelValue) return null;
    return props.options.find(opt => {
        if (typeof opt.value === 'object') {
            return JSON.stringify(opt.value) === JSON.stringify(props.modelValue);
        }
        return opt.value === props.modelValue;
    });
});

const toggleDropdown = () => {
    isOpen.value = !isOpen.value;
};

const closeDropdown = () => {
    isOpen.value = false;
};

const selectOption = (option) => {
    emit('update:modelValue', option.value);
    closeDropdown();
};
</script>

<style scoped>
::-webkit-scrollbar {
    width: 4px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.3);
}
</style>
