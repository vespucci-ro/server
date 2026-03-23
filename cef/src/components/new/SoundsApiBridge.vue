<script setup>
import { onMounted, onUnmounted } from 'vue';
import { spatialAudio } from '../../composables/spatialAudio';

const mp = window.mp;

const parseJsonIfNeeded = (payload) => {
    if (typeof payload !== 'string') return payload;
    try {
        return JSON.parse(payload);
    } catch {
        return null;
    }
};

const handleSoundsPlay = (payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    spatialAudio.play(parsed);
};

const handleSoundsStop = (soundId, fadeOutMs) => {
    const parsedFadeOut = Number(fadeOutMs);
    const fadeOutOverride = Number.isFinite(parsedFadeOut) ? parsedFadeOut : undefined;
    spatialAudio.stop(String(soundId || ''), fadeOutOverride);
};

const handleSoundsStopAll = () => {
    spatialAudio.stopAll();
};

const handleSoundsSetListener = (payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    spatialAudio.setListener(parsed);
};

const handleSoundsSetPosition = (soundId, payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    spatialAudio.setPosition(String(soundId || ''), parsed);
};

const handleSoundsSetEnvironment = (soundId, payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    spatialAudio.setEnvironment(String(soundId || ''), parsed);
};

const handleSoundsSetPlayback = (soundId, payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    spatialAudio.setPlayback(String(soundId || ''), parsed);
};

const handleSoundsSyncMultiple = (payload) => {
    const parsed = parseJsonIfNeeded(payload);
    if (!parsed) return;
    
    if (parsed.positions) {
        for (const [soundId, pos] of Object.entries(parsed.positions)) {
            spatialAudio.setPosition(soundId, pos);
        }
    }
    
    if (parsed.environments) {
        for (const [soundId, env] of Object.entries(parsed.environments)) {
            spatialAudio.setEnvironment(soundId, env);
        }
    }
};

onMounted(() => {
    mp.events.add('Sounds:Play', handleSoundsPlay);
    mp.events.add('Sounds:Stop', handleSoundsStop);
    mp.events.add('Sounds:StopAll', handleSoundsStopAll);
    mp.events.add('Sounds:SetListener', handleSoundsSetListener);
    mp.events.add('Sounds:SetPosition', handleSoundsSetPosition);
    mp.events.add('Sounds:SetEnvironment', handleSoundsSetEnvironment);
    mp.events.add('Sounds:SetPlayback', handleSoundsSetPlayback);
    mp.events.add('Sounds:SyncMultiple', handleSoundsSyncMultiple);
});

onUnmounted(() => {
    mp.events.remove('Sounds:Play', handleSoundsPlay);
    mp.events.remove('Sounds:Stop', handleSoundsStop);
    mp.events.remove('Sounds:StopAll', handleSoundsStopAll);
    mp.events.remove('Sounds:SetListener', handleSoundsSetListener);
    mp.events.remove('Sounds:SetPosition', handleSoundsSetPosition);
    mp.events.remove('Sounds:SetEnvironment', handleSoundsSetEnvironment);
    mp.events.remove('Sounds:SetPlayback', handleSoundsSetPlayback);
    mp.events.remove('Sounds:SyncMultiple', handleSoundsSyncMultiple);
});
</script>

<template>
    <div style="display: none" />
</template>
