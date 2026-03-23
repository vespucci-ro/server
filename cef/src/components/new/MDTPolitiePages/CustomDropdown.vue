<template>
    <div class="relative" ref="dropdownRef">
        <button
            @click="toggle"
            class="w-full bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between hover:bg-[#1e2538] transition"
            :class="buttonClass"
        >
            <span>{{ displayText }}</span>
            <i class="fa-solid fa-chevron-down text-xs transition-transform" :class="{ 'rotate-180': isOpen }"></i>
        </button>

        <transition name="dropdown">
            <div
                v-if="isOpen"
                class="absolute top-full left-0 right-0 bg-[#171d2f] border-2 border-blue-500 mt-1 max-h-60 overflow-y-auto z-50 shadow-lg"
                :class="dropdownClass"
            >
                <div
                    v-for="option in options"
                    :key="option.value"
                    @click="selectOption(option)"
                    class="px-3 py-2 text-xs font-gilroy-regular cursor-pointer hover:bg-[#1e2538] transition"
                    :class="[
                        modelValue === option.value ? 'bg-blue-500/20 text-blue-400 font-gilroy-bold' : 'text-white',
                        optionClass
                    ]"
                >
                    {{ option.label }}
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
    modelValue: {
        type: [String, Number, Boolean],
        required: true
    },
    options: {
        type: Array,
        required: true,
        // Array of { value, label }
    },
    placeholder: {
        type: String,
        default: 'Select...'
    },
    buttonClass: {
        type: String,
        default: ''
    },
    dropdownClass: {
        type: String,
        default: ''
    },
    optionClass: {
        type: String,
        default: ''
    }
});

const emit = defineEmits(['update:modelValue']);

const isOpen = ref(false);
const dropdownRef = ref(null);

const displayText = computed(() => {
    const selected = props.options.find(opt => opt.value === props.modelValue);
    return selected ? selected.label : props.placeholder;
});

function toggle() {
    isOpen.value = !isOpen.value;
}

function selectOption(option) {
    emit('update:modelValue', option.value);
    isOpen.value = false;
}

function handleClickOutside(event) {
    if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
        isOpen.value = false;
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
    transition: all 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>
