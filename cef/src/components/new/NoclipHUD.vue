<template>
    <Transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">

        <div v-if="isVisible"
            class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9900] bg-neutral-950/90 border border-neutral-800 rounded-sm shadow-2xl px-5 py-3 flex flex-row items-center gap-6">

            <!-- Title / Icon -->
            <div class="flex items-center gap-2 pr-4 border-r border-neutral-800/80">
                <i class="fas fa-ghost text-[#cf1935] text-sm"></i>
                <span class="text-white font-montserrat font-bold text-[10px] uppercase tracking-widest">Noclip</span>
            </div>

            <!-- Controls -->
            <div class="flex flex-row gap-5">
                <div class="flex items-center gap-2">
                    <div class="flex gap-1">
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">W</kbd>
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">A</kbd>
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">S</kbd>
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">D</kbd>
                    </div>
                    <span
                        class="text-neutral-500 font-montserrat font-medium text-[9px] uppercase tracking-wider">Move</span>
                </div>

                <div class="flex items-center gap-2">
                    <div class="flex gap-1">
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">SPACE</kbd>
                        <span class="text-neutral-600 px-0.5 text-[8px] my-auto">/</span>
                        <kbd
                            class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">Q</kbd>
                    </div>
                    <span
                        class="text-neutral-500 font-montserrat font-medium text-[9px] uppercase tracking-wider">Up/Down</span>
                </div>

                <div class="flex items-center gap-2">
                    <kbd
                        class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">SHIFT</kbd>
                    <span
                        class="text-neutral-500 font-montserrat font-medium text-[9px] uppercase tracking-wider">Fast</span>
                </div>

                <div class="flex items-center gap-2">
                    <kbd
                        class="px-1.5 py-0.5 bg-neutral-800 border border-neutral-700 rounded-sm text-neutral-300 font-mono text-[9px] font-bold">L-ALT</kbd>
                    <span
                        class="text-neutral-500 font-montserrat font-medium text-[9px] uppercase tracking-wider">Slow</span>
                </div>
            </div>

        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);
const mp = window.mp;

const toggleNoclipHud = (state) => {
    isVisible.value = state;
};

onMounted(() => {
    if (mp) {
        mp.events.add('NoclipHUD:Toggle', toggleNoclipHud);
    }
});

onUnmounted(() => {
    if (mp) {
        mp.events.remove('NoclipHUD:Toggle', toggleNoclipHud);
    }
});
</script>

<style scoped>
kbd {
    box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}
</style>
