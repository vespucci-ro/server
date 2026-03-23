<template>
    <div v-show="players.length > 0"
        class="fixed right-0 top-1/3 transform -translate-y-1/2 flex flex-col gap-[2px] pr-4 pointer-events-none z-[100]">
        <div v-for="player in players" :key="player.id"
            class="flex flex-row items-center justify-end w-[15vw] p-1 bg-gradient-to-l from-[#ff3251]/90 to-transparent">

            <span class="text-white font-bold font-montserrat text-[1.1vh] mr-3 drop-shadow-md">
                {{ player.name }}
            </span>

            <i class="fas fa-microphone text-[1.4vh] drop-shadow-md transition-colors duration-200"
                :class="player.speaking ? 'text-white' : 'text-white/30'"></i>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface RadioPlayer {
    id: number;
    name: string;
    speaking?: boolean;
}

const players = ref<RadioPlayer[]>([]);

const handleUpdateList = (newListData: any) => {
    // NUI.call sends data as string sometimes, ensure parsing
    const newList = typeof newListData === 'string' ? JSON.parse(newListData) : newListData;

    // Merge speaking states to prevent flickering when list updates
    const currentSpeaking = new Map(players.value.map(p => [p.id, p.speaking]));

    players.value = (newList || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        speaking: currentSpeaking.get(p.id) || false
    }));
};

const handleSyncSpeaking = (speakingDataRaw: any) => {
    const speakingData = typeof speakingDataRaw === 'string' ? JSON.parse(speakingDataRaw) : speakingDataRaw;

    const speakMap = new Map<number, boolean>((speakingData || []).map((d: any) => [d.id, Boolean(d.speaking)]));

    players.value = players.value.map(p => ({
        ...p,
        speaking: speakMap.get(p.id) || false
    }));
};

onMounted(() => {
    if (typeof window.mp !== 'undefined') {
        window.mp.events.add('radio:updateList', handleUpdateList);
        window.mp.events.add('radio:syncSpeaking', handleSyncSpeaking);
    }
});

onUnmounted(() => {
    if (typeof window.mp !== 'undefined') {
        window.mp.events.remove('radio:updateList', handleUpdateList);
        window.mp.events.remove('radio:syncSpeaking', handleSyncSpeaking);
    }
});
</script>
