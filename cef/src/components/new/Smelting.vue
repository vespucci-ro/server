<template>
    <transition name="smelt-fade" appear>
        <section v-if="visible" class="smelt-shell" role="dialog" aria-label="Smelting Refinery">
            <header class="smelt-header">
                <div>
                    <p class="smelt-eyebrow">industrial refinery</p>
                    <h2>Smelting Station</h2>
                </div>
                <button type="button" class="smelt-close" @click="closeUi">×</button>
            </header>

            <div class="smelt-grid">
                <button
                    v-for="recipe in recipes"
                    :key="recipe.oreItem"
                    type="button"
                    class="smelt-tile"
                    :class="{ active: selectedOre === recipe.oreItem }"
                    :disabled="isProcessing"
                    @click="selectedOre = recipe.oreItem"
                >
                    <div class="smelt-item-head">
                        <img :src="recipe.oreImage" :alt="recipe.oreLabel" @error="setFallbackImage" />
                        <span>{{ recipe.oreLabel }}</span>
                    </div>
                    <div class="smelt-arrow">→</div>
                    <div class="smelt-item-head">
                        <img :src="recipe.outputImage" :alt="recipe.outputLabel" @error="setFallbackImage" />
                        <span>{{ recipe.outputLabel }}</span>
                    </div>
                    <div class="smelt-tile-foot">
                        <span>Owned: {{ recipe.oreCount }}</span>
                        <span>{{ Math.round(recipe.durationMs / 1000) }}s</span>
                    </div>
                </button>
            </div>

            <div class="smelt-controls">
                <div class="smelt-progress-wrap">
                    <div class="smelt-progress-track">
                        <div class="smelt-progress-fill" :style="{ width: `${progress}%` }"></div>
                    </div>
                    <span>{{ Math.round(progress) }}%</span>
                </div>

                <button type="button" class="smelt-run" :disabled="!canStart" @click="startSmelting">
                    {{ isProcessing ? 'Processing...' : 'Start Smelting' }}
                </button>
            </div>

            <p v-if="statusMessage" class="smelt-status" :class="statusOk ? 'ok' : 'error'">{{ statusMessage }}</p>
        </section>
    </transition>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const mp = window.mp;

const visible = ref(false);
const recipes = ref([]);
const selectedOre = ref('');
const isProcessing = ref(false);
const progress = ref(0);
const statusMessage = ref('');
const statusOk = ref(false);

let progressInterval = null;
let processStartedAt = 0;
let processDurationMs = 0;

function parsePayload(payload) {
    if (typeof payload !== 'string') return payload;
    try {
        return JSON.parse(payload);
    } catch {
        return null;
    }
}

function stopProgressTimer() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
}

function applyPayload(payload) {
    const parsed = parsePayload(payload);
    const parsedRecipes = Array.isArray(parsed?.recipes) ? parsed.recipes : [];

    recipes.value = parsedRecipes.map((entry) => ({
        oreItem: String(entry.oreItem || ''),
        outputItem: String(entry.outputItem || ''),
        oreImage: String(entry.oreImage || `/assets/items/${entry.oreItem}.webp`),
        outputImage: String(entry.outputImage || `/assets/items/${entry.outputItem}.webp`),
        oreLabel: String(entry.oreLabel || entry.oreItem || 'Ore'),
        outputLabel: String(entry.outputLabel || entry.outputItem || 'Output'),
        oreCount: Number(entry.oreCount || 0),
        durationMs: Number(entry.durationMs || parsed?.defaultDurationMs || 15000)
    }));

    if (!recipes.value.find((r) => r.oreItem === selectedOre.value)) {
        selectedOre.value = recipes.value[0]?.oreItem || '';
    }
}

const selectedRecipe = computed(() => recipes.value.find((recipe) => recipe.oreItem === selectedOre.value) || null);
const canStart = computed(() => {
    if (!selectedRecipe.value || isProcessing.value) return false;
    return Number(selectedRecipe.value.oreCount || 0) >= 1;
});

function startSmelting() {
    if (!canStart.value || !mp || !selectedRecipe.value) return;

    statusMessage.value = '';
    mp.trigger('smelting:start', selectedRecipe.value.oreItem);
}

function closeUi() {
    visible.value = false;
    stopProgressTimer();
    isProcessing.value = false;
    progress.value = 0;

    if (mp) mp.trigger('smelting:close');
}

function startProgress(durationMs) {
    stopProgressTimer();

    processStartedAt = Date.now();
    processDurationMs = Math.max(500, Number(durationMs || 15000));
    isProcessing.value = true;
    progress.value = 0;

    progressInterval = setInterval(() => {
        const elapsed = Date.now() - processStartedAt;
        const ratio = Math.min(1, elapsed / processDurationMs);
        progress.value = ratio * 100;

        if (ratio >= 1) {
            stopProgressTimer();
        }
    }, 40);
}

function handleOpen(payload) {
    applyPayload(payload);
    statusMessage.value = '';
    visible.value = true;
}

function handleUpdate(payload) {
    applyPayload(payload);
}

function handleStarted(payload) {
    const parsed = parsePayload(payload);
    statusOk.value = true;
    statusMessage.value = 'Smelting in progress...';
    startProgress(Number(parsed?.durationMs || selectedRecipe.value?.durationMs || 15000));
}

function handleResult(payload) {
    const parsed = parsePayload(payload);
    stopProgressTimer();

    isProcessing.value = false;
    progress.value = parsed?.ok ? 100 : 0;
    statusOk.value = Boolean(parsed?.ok);
    statusMessage.value = String(parsed?.message || (parsed?.ok ? 'Smelting completed.' : 'Smelting failed.'));
}

function handleForceClose() {
    visible.value = false;
    isProcessing.value = false;
    progress.value = 0;
    statusMessage.value = '';
    stopProgressTimer();
}

function setFallbackImage(event) {
    if (!event?.target) return;
    event.target.src = '/assets/items/box.png';
}

function onKeyDown(event) {
    if (!visible.value) return;
    if (event.key === 'Escape') {
        event.preventDefault();
        closeUi();
    }
}

onMounted(() => {
    window.addEventListener('keydown', onKeyDown);

    if (mp) {
        mp.events.add('smelting:open', handleOpen);
        mp.events.add('smelting:update', handleUpdate);
        mp.events.add('smelting:started', handleStarted);
        mp.events.add('smelting:result', handleResult);
        mp.events.add('smelting:forceClose', handleForceClose);
    }
});

onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown);
    stopProgressTimer();

    if (mp) {
        mp.events.remove('smelting:open', handleOpen);
        mp.events.remove('smelting:update', handleUpdate);
        mp.events.remove('smelting:started', handleStarted);
        mp.events.remove('smelting:result', handleResult);
        mp.events.remove('smelting:forceClose', handleForceClose);
    }
});
</script>

<style scoped>
.smelt-shell {
    position: fixed;
    left: 2.4rem;
    top: 50%;
    transform: translateY(-50%);
    width: min(48rem, 94vw);
    max-height: 84vh;
    border-radius: 18px;
    border: 1px solid #2c3d4c;
    background: linear-gradient(155deg, #111920, #141f29 58%, #0e141b);
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.52);
    color: #e8f0f6;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-family: 'Rajdhani', 'Segoe UI', sans-serif;
}

.smelt-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 16px;
    border-bottom: 1px solid #2f4252;
}

.smelt-eyebrow {
    margin: 0;
    color: #86a3bc;
    text-transform: uppercase;
    letter-spacing: 0.17em;
    font-size: 10px;
}

.smelt-header h2 {
    margin: 2px 0 0;
    font-size: 30px;
    line-height: 1;
}

.smelt-close {
    width: 34px;
    height: 34px;
    border: 1px solid #40556a;
    border-radius: 10px;
    background: #162330;
    color: #e8f0f6;
    cursor: pointer;
    font-size: 22px;
    line-height: 1;
}

.smelt-grid {
    padding: 14px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    overflow: auto;
}

.smelt-tile {
    border: 1px solid #324759;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.02);
    color: #e8f0f6;
    padding: 10px;
    display: grid;
    gap: 8px;
    cursor: pointer;
    text-align: left;
}

.smelt-tile.active {
    border-color: #f28f42;
    box-shadow: inset 0 0 0 1px #f28f42;
}

.smelt-tile:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.smelt-item-head {
    display: grid;
    grid-template-columns: 34px 1fr;
    align-items: center;
    gap: 8px;
}

.smelt-item-head img {
    width: 34px;
    height: 34px;
    object-fit: contain;
}

.smelt-item-head span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.smelt-arrow {
    text-align: center;
    color: #9ab0c3;
}

.smelt-tile-foot {
    display: flex;
    justify-content: space-between;
    color: #a8c0d4;
    font-size: 12px;
}

.smelt-controls {
    padding: 10px 14px 12px;
    border-top: 1px solid #2f4252;
    display: grid;
    gap: 10px;
}

.smelt-progress-wrap {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 8px;
}

.smelt-progress-track {
    height: 10px;
    border-radius: 999px;
    background: #1a2835;
    border: 1px solid #2f4252;
    overflow: hidden;
}

.smelt-progress-fill {
    height: 100%;
    width: 0;
    background: linear-gradient(90deg, #f28f42, #f5c86f);
    transition: width 0.08s linear;
}

.smelt-run {
    height: 40px;
    border-radius: 10px;
    border: 1px solid #99603d;
    background: linear-gradient(180deg, #dc8848, #b66a33);
    color: #fff6ea;
    font-weight: 700;
    cursor: pointer;
}

.smelt-run:disabled {
    cursor: not-allowed;
    opacity: 0.6;
}

.smelt-status {
    margin: 0;
    padding: 10px 14px;
    border-top: 1px solid #2f4252;
    font-size: 13px;
}

.smelt-status.ok {
    color: #8ee3ae;
}

.smelt-status.error {
    color: #ff9b9b;
}

.smelt-fade-enter-active,
.smelt-fade-leave-active {
    transition: opacity 0.18s ease;
}

.smelt-fade-enter-from,
.smelt-fade-leave-to {
    opacity: 0;
}

@media (max-width: 900px) {
    .smelt-shell {
        left: 50%;
        transform: translate(-50%, -50%);
        width: min(46rem, 95vw);
    }

    .smelt-grid {
        grid-template-columns: 1fr;
    }
}
</style>
