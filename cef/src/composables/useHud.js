import { ref } from 'vue';

const isHudVisible = ref(true);

export function useHud() {
    const toggleHud = (state) => {
        isHudVisible.value = state;
    };

    return { isHudVisible, toggleHud };
}
