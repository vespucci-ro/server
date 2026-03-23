<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';

const props = defineProps({
    modelValue: {
        type: [String, Number, Object],
        default: null
    },
    options: {
        type: Array,
        default: () => []
    },
    placeholder: {
        type: String,
        default: 'Select...'
    },
    disabled: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['update:modelValue', 'change']);

const isOpen = ref(false);
const isUpwards = ref(false);
const dropdownRef = ref(null);
const optionsStyle = ref({});

const updatePosition = () => {
    if (dropdownRef.value) {
        const rect = dropdownRef.value.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const threshold = 210; // maxHeight (200) + gap (10)

        // Check if there is enough space below
        if (viewportHeight - rect.bottom < threshold && rect.top > threshold) {
            isUpwards.value = true;
            optionsStyle.value = {
                bottom: `${viewportHeight - rect.top + 4}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                top: 'auto'
            };
        } else {
            isUpwards.value = false;
            optionsStyle.value = {
                top: `${rect.bottom + 4}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                bottom: 'auto'
            };
        }
    }
};

const toggle = async () => {
    if (!props.disabled) {
        isOpen.value = !isOpen.value;
        if (isOpen.value) {
            await nextTick();
            updatePosition();
        }
    }
};

const close = (e) => {
    if (dropdownRef.value && dropdownRef.value.contains(e.target)) return;
    isOpen.value = false;
};

const handleScroll = () => {
    if (isOpen.value) updatePosition();
};

onMounted(() => {
    document.addEventListener('click', close);
    window.addEventListener('resize', handleScroll);
});

onUnmounted(() => {
    document.removeEventListener('click', close);
    window.removeEventListener('resize', handleScroll);
});

const selectedLabel = computed(() => {
    if (props.modelValue === null || props.modelValue === undefined) return props.placeholder;

    const found = props.options.find(opt => {
        if (typeof opt === 'object' && opt !== null) {
            return opt.value == props.modelValue;
        }
        return opt == props.modelValue;
    });

    if (found) {
        return typeof found === 'object' ? found.label : found;
    }

    return props.modelValue;
});

const select = (option) => {
    const val = typeof option === 'object' && option !== null ? option.value : option;
    emit('update:modelValue', val);
    emit('change', val);
    isOpen.value = false;
};
</script>

<template>
    <div class="custom-dropdown" :class="{ 'disabled': disabled }" ref="dropdownRef" @click.stop="toggle">
        <div class="dropdown-selected" :class="{ 'active': isOpen }">
            <span>{{ selectedLabel }}</span>
            <i class="fa-solid fa-chevron-down ml-auto transition-transform duration-200"
                :class="{ 'rotate-180': isOpen }"></i>
        </div>

        <Teleport to="body">
            <transition :name="isUpwards ? 'fade-up' : 'fade'">
                <div v-if="isOpen" class="dropdown-options" :style="optionsStyle" @click.stop>
                    <div v-for="(opt, idx) in options" :key="idx" class="dropdown-option"
                        :class="{ 'selected': (typeof opt === 'object' ? opt.value : opt) == modelValue }"
                        @click="select(opt)">
                        {{ typeof opt === 'object' ? opt.label : opt }}
                    </div>
                </div>
            </transition>
        </Teleport>
    </div>
</template>

<style scoped>
.custom-dropdown {
    position: relative;
    width: 100%;
    font-family: 'Roboto', sans-serif;
    user-select: none;
}

.dropdown-selected {
    background-color: #2c2c2c;
    border: 1px solid #444;
    border-radius: 4px;
    padding: 10px 12px;
    color: #fff;
    font-size: 0.95rem;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: all 0.2s;
}

.dropdown-selected:hover {
    border-color: #555;
    background-color: #333;
}

.dropdown-selected.active {
    border-color: #42a5f5;
    background-color: #333;
}

.dropdown-selected i {
    transition: transform 0.2s;
}

.dropdown-selected i.rotate {
    transform: rotate(180deg);
}

.dropdown-options {
    position: fixed;
    /* Fixed to body */
    background-color: #252525;
    border: 1px solid #444;
    border-radius: 4px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000000;
    /* Increased Z-Index */
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

.dropdown-option {
    padding: 10px 12px;
    color: #ccc;
    cursor: pointer;
    transition: background 0.2s;
}

.dropdown-option:hover {
    background-color: rgba(255, 255, 255, 0.05);
    color: #fff;
}

.dropdown-option.selected {
    background-color: rgba(66, 165, 245, 0.2);
    color: #42a5f5;
}

.disabled {
    opacity: 0.6;
    pointer-events: none;
}

/* Animations */
.fade-enter-active,
.fade-leave-active,
.fade-up-enter-active,
.fade-up-leave-active {
    transition: opacity 0.2s, transform 0.2s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: translateY(-5px);
}

.fade-up-enter-from,
.fade-up-leave-to {
    opacity: 0;
    transform: translateY(5px);
}
</style>
