<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const mp = window.mp;
const STORAGE_KEY = 'police-radar-ui-v1';

const enabled = ref(false);
const visible = ref(false);
const hasTarget = ref(false);
const hasFrontTarget = ref(false);
const hasRearTarget = ref(false);
const frontSpeedKmh = ref(0);
const rearSpeedKmh = ref(0);
const frontPlate = ref('N/A');
const rearPlate = ref('N/A');
const frontDistanceM = ref(null);
const rearDistanceM = ref(null);
const hudVisible = ref(true);

const posX = ref(86);
const posY = ref(50);
const scalePercent = ref(100);

const panelRef = ref(null);
const dragging = ref(false);
const dragOffsetX = ref(0);
const dragOffsetY = ref(0);

const isPanelVisible = computed(() => visible.value && hudVisible.value);
const frontSpeedDisplay = computed(() => {
    if (!hasFrontTarget.value) return '--';
    return String(Math.max(0, Math.round(frontSpeedKmh.value))).padStart(2, '0');
});
const rearSpeedDisplay = computed(() => {
    if (!hasRearTarget.value) return '--';
    return String(Math.max(0, Math.round(rearSpeedKmh.value))).padStart(2, '0');
});
const patrolSpeedDisplay = computed(() => {
    if (!hasTarget.value) return '00';

    const sourceSpeed = hasFrontTarget.value
        ? frontSpeedKmh.value
        : rearSpeedKmh.value;

    return String(Math.max(0, Math.round(sourceSpeed))).padStart(2, '0');
});

function parsePayload(payload) {
    if (typeof payload === 'string') {
        try {
            return JSON.parse(payload);
        } catch {
            return null;
        }
    }

    return payload;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            posX: clamp(posX.value, 8, 92),
            posY: clamp(posY.value, 10, 90),
            scalePercent: clamp(scalePercent.value, 75, 140)
        }));
    } catch {
        // Ignore storage errors in embedded browsers.
    }
}

function loadSettings() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            return;
        }

        const parsed = JSON.parse(stored);
        posX.value = clamp(Number(parsed?.posX || 86), 8, 92);
        posY.value = clamp(Number(parsed?.posY || 50), 10, 90);
        scalePercent.value = clamp(Number(parsed?.scalePercent || 100), 75, 140);
    } catch {
        posX.value = 86;
        posY.value = 50;
        scalePercent.value = 100;
    }
}

function handleRadarState(payload) {
    const parsed = parsePayload(payload);
    if (!parsed) {
        return;
    }

    enabled.value = Boolean(parsed.enabled);
    visible.value = Boolean(parsed.visible);
}

function handleRadarUpdate(payload) {
    const parsed = parsePayload(payload);
    if (!parsed) {
        return;
    }

    hasTarget.value = Boolean(parsed.hasTarget);
    hasFrontTarget.value = Boolean(parsed.hasFrontTarget);
    hasRearTarget.value = Boolean(parsed.hasRearTarget);

    frontSpeedKmh.value = Number(parsed.frontSpeedKmh || 0);
    rearSpeedKmh.value = Number(parsed.rearSpeedKmh || 0);

    frontPlate.value = String(parsed.frontPlate || 'N/A');
    rearPlate.value = String(parsed.rearPlate || 'N/A');

    if (parsed.frontDistanceM === null || parsed.frontDistanceM === undefined) {
        frontDistanceM.value = null;
    } else {
        frontDistanceM.value = Number(parsed.frontDistanceM || 0);
    }

    if (parsed.rearDistanceM === null || parsed.rearDistanceM === undefined) {
        rearDistanceM.value = null;
    } else {
        rearDistanceM.value = Number(parsed.rearDistanceM || 0);
    }
}

function handleRadarHide() {
    visible.value = false;
    hasTarget.value = false;
    hasFrontTarget.value = false;
    hasRearTarget.value = false;
    frontSpeedKmh.value = 0;
    rearSpeedKmh.value = 0;
    frontPlate.value = 'N/A';
    rearPlate.value = 'N/A';
    frontDistanceM.value = null;
    rearDistanceM.value = null;
}

function handleToggleHud(toggle) {
    hudVisible.value = Boolean(toggle);
}

function onMouseMove(event) {
    if (!dragging.value) {
        return;
    }

    const viewportWidth = window.innerWidth || 1920;
    const viewportHeight = window.innerHeight || 1080;

    const nextX = ((event.clientX - dragOffsetX.value) / viewportWidth) * 100;
    const nextY = ((event.clientY - dragOffsetY.value) / viewportHeight) * 100;

    posX.value = clamp(nextX, 8, 92);
    posY.value = clamp(nextY, 10, 90);
}

function onMouseUp() {
    if (!dragging.value) {
        return;
    }

    dragging.value = false;
    saveSettings();
}

function startDrag(event) {
    if (!panelRef.value) {
        return;
    }

    const rect = panelRef.value.getBoundingClientRect();
    dragging.value = true;
    dragOffsetX.value = event.clientX - rect.left;
    dragOffsetY.value = event.clientY - rect.top;
}

watch(scalePercent, () => {
    scalePercent.value = clamp(scalePercent.value, 75, 140);
    saveSettings();
});

watch([posX, posY], () => {
    posX.value = clamp(posX.value, 8, 92);
    posY.value = clamp(posY.value, 10, 90);
});

onMounted(() => {
    loadSettings();

    mp.events.add('PoliceRadar:State', handleRadarState);
    mp.events.add('PoliceRadar:Update', handleRadarUpdate);
    mp.events.add('PoliceRadar:Hide', handleRadarHide);
    mp.events.add('ToggleHud', handleToggleHud);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
});

onUnmounted(() => {
    mp.events.remove('PoliceRadar:State', handleRadarState);
    mp.events.remove('PoliceRadar:Update', handleRadarUpdate);
    mp.events.remove('PoliceRadar:Hide', handleRadarHide);
    mp.events.remove('ToggleHud', handleToggleHud);

    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
});
</script>

<template>
    <div
        v-show="isPanelVisible"
        ref="panelRef"
        class="police-radar"
        :style="{
            left: `${posX}%`,
            top: `${posY}%`,
            transform: `translate(-50%, -50%) scale(${scalePercent / 100})`
        }"
    >
        <div class="radar-shell">
            <div class="drag-handle" @mousedown.prevent="startDrag">
                <span>POLICE RADAR</span>
                <span class="status" :class="{ active: enabled }">{{ enabled ? 'ON' : 'OFF' }}</span>
            </div>

            <div class="radar-body">
                <div class="speed-grid">
                    <div class="speed-cell">
                        <div class="cell-label">FRONT</div>
                        <div class="digit amber">{{ frontSpeedDisplay }}</div>
                    </div>

                    <div class="speed-cell">
                        <div class="cell-label">FAST</div>
                        <div class="digit red">{{ frontSpeedDisplay }}</div>
                    </div>

                    <div class="speed-cell">
                        <div class="cell-label">REAR</div>
                        <div class="digit amber">{{ rearSpeedDisplay }}</div>
                    </div>

                    <div class="speed-cell">
                        <div class="cell-label">FAST</div>
                        <div class="digit red">{{ rearSpeedDisplay }}</div>
                    </div>
                </div>

                <div class="patrol-block">
                    <div class="unit-title">RS 9000</div>
                    <div class="digit green">{{ patrolSpeedDisplay }}</div>
                    <div class="unit-subtitle">PATROL SPEED</div>
                    <div class="plate-line">
                        F: {{ hasFrontTarget ? frontPlate : 'N/A' }}<span v-if="hasFrontTarget && frontDistanceM !== null"> • {{ frontDistanceM }}m</span>
                    </div>
                    <div class="plate-line">
                        R: {{ hasRearTarget ? rearPlate : 'N/A' }}<span v-if="hasRearTarget && rearDistanceM !== null"> • {{ rearDistanceM }}m</span>
                    </div>
                    <div class="led-row">
                        <span class="led" :class="{ on: enabled }"></span>
                        <span class="led" :class="{ on: hasFrontTarget }"></span>
                        <span class="led" :class="{ on: hasRearTarget }"></span>
                    </div>
                </div>
            </div>

            <div class="radar-size-control">
                <span>Size</span>
                <input v-model.number="scalePercent" type="range" min="75" max="140" step="1" />
                <span>{{ scalePercent }}%</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
@font-face {
    font-family: 'DSEG7Classic';
    src: url('/assets/fonts/dseg/DSEG7Classic-Bold.woff2') format('woff2');
    font-weight: 700;
    font-style: normal;
    font-display: swap;
}

.police-radar {
    position: fixed;
    z-index: 1600;
    pointer-events: none;
}

.radar-shell {
    width: clamp(360px, 30vw, 520px);
    background: linear-gradient(180deg, #0a0a0a, #060606);
    border: 2px solid #111;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.7);
    overflow: hidden;
    pointer-events: auto;
    user-select: none;
    font-family: 'Rajdhani', sans-serif;
}

.drag-handle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    background: #0e0e0e;
    color: #d2d2d2;
    border-bottom: 1px solid #1f1f1f;
    font-size: 0.8rem;
    letter-spacing: 0.1em;
    cursor: grab;
}

.drag-handle:active {
    cursor: grabbing;
}

.status {
    font-weight: 700;
    color: #b93b3b;
    font-size: 0.72rem;
}

.status.active {
    color: #3ecf71;
}

.radar-body {
    display: flex;
    gap: 10px;
    padding: 10px;
    background: #050505;
}

.speed-grid {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 6px;
}

.speed-cell {
    background: #111;
    border: 1px solid #1f1f1f;
    border-radius: 6px;
    padding: 4px 7px;
}

.cell-label {
    color: #d0d0d0;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.09em;
    margin-bottom: 2px;
}

.digit {
    background: #070707;
    border: 1px solid #1b1b1b;
    border-radius: 4px;
    font-family: 'DSEG7Classic', 'Courier New', monospace;
    font-size: 2rem;
    line-height: 1;
    font-weight: 700;
    text-align: center;
    padding: 4px 0;
    letter-spacing: 0.08em;
}

.digit.amber {
    color: #ffb01f;
    text-shadow: 0 0 8px rgba(255, 176, 31, 0.65);
}

.digit.red {
    color: #ff2f2f;
    text-shadow: 0 0 8px rgba(255, 47, 47, 0.65);
}

.digit.green {
    color: #3aff3a;
    text-shadow: 0 0 8px rgba(58, 255, 58, 0.65);
    font-size: 2.25rem;
}

.patrol-block {
    width: 36%;
    min-width: 130px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: #0c0c0c;
    border: 1px solid #1f1f1f;
    border-radius: 6px;
    padding: 6px;
}

.unit-title {
    text-align: center;
    color: #e8e8e8;
    font-size: 0.72rem;
    letter-spacing: 0.09em;
    font-weight: 700;
}

.unit-subtitle {
    text-align: center;
    color: #d0d0d0;
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    font-weight: 700;
}

.plate-line {
    text-align: center;
    color: #ffdb71;
    font-family: 'Courier New', monospace;
    font-size: 0.72rem;
}

.led-row {
    display: flex;
    justify-content: center;
    gap: 8px;
}

.led {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #3a1e1e;
    border: 1px solid #5f2525;
}

.led.on {
    background: #32ff6f;
    border-color: #7fffaa;
    box-shadow: 0 0 8px rgba(80, 255, 130, 0.8);
}

.radar-size-control {
    display: grid;
    grid-template-columns: 40px 1fr 44px;
    align-items: center;
    gap: 8px;
    padding: 8px 10px 9px;
    font-size: 0.72rem;
    color: #9f9f9f;
    border-top: 1px solid #181818;
}

.radar-size-control input {
    width: 100%;
}

@media (max-width: 900px) {
    .radar-shell {
        width: min(92vw, 440px);
    }

    .patrol-block {
        width: 38%;
        min-width: 122px;
    }

    .digit {
        font-size: 1.75rem;
    }
}
</style>
