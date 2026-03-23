<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const mp = window.mp;
const STORAGE_KEY = 'police-codes-ui-v1';

const visible = ref(false);
const hudVisible = ref(true);
const posX = ref(26);
const posY = ref(120);

const panelRef = ref(null);
const dragging = ref(false);
const dragOffsetX = ref(0);
const dragOffsetY = ref(0);

const codes = [
    { code: '10-98', label: 'Misiune Finalizata!' },
    { code: '10-97', label: 'Sosire La Scena!' },
    { code: '10-91', label: 'Verificare Persoana!' },
    { code: '10-90', label: 'Vehicul Furat!' },
    { code: '10-78', label: 'Necesita Asistenta!' },
    { code: '10-76', label: 'Incep O Urmarire!' },
    { code: '10-66', label: 'Persoana Suspecta!' },
    { code: '10-55', label: 'Conducere Sub Influenta Alcoolului!' },
    { code: '10-45', label: 'Cadavru!' },
    { code: '10-30', label: 'Jaf In Desfasurare!' },
    { code: '10-29', label: 'Verificare Mandate!' },
    { code: '10-28', label: 'Verificare Proprietar Vehicul!' },
    { code: '10-27', label: 'Verificare Permis!' },
    { code: '10-25', label: 'Raport!' },
    { code: '10-24', label: 'Misiune Completa!' },
    { code: '10-22', label: 'Anulare Apel!' },
    { code: '10-23', label: 'Ajuns La Locatie!' },
    { code: '10-20', label: 'Locatie!' },
    { code: '10-15', label: 'Suspect In Custodie!' },
    { code: '10-8', label: 'In Serviciu!' },
    { code: '10-7', label: 'In Afara Serviciului!' },
    { code: '10-6', label: 'Ocupat!' },
    { code: '10-4', label: 'Am Inteles!' },
    { code: '10-1', label: 'Ofiter In Pericol!' },
    { code: '10-0', label: 'Suspect Pierdut!' }
];

const isPanelVisible = computed(() => visible.value && hudVisible.value);

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            posX: Math.round(Math.max(8, posX.value)),
            posY: Math.round(Math.max(8, posY.value))
        }));
    } catch {
        // Ignore storage issues in embedded browser.
    }
}

function loadSettings() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            return;
        }

        const parsed = JSON.parse(stored);
        posX.value = Math.max(8, Number(parsed?.posX || 26));
        posY.value = Math.max(8, Number(parsed?.posY || 120));
    } catch {
        posX.value = 26;
        posY.value = 120;
    }
}

function handleToggle() {
    visible.value = !visible.value;
}

function handleHide() {
    visible.value = false;
}

function handleShow() {
    visible.value = true;
}

function handleToggleHud(toggle) {
    hudVisible.value = Boolean(toggle);
}

function onMouseMove(event) {
    if (!dragging.value) {
        return;
    }

    const panelWidth = panelRef.value?.offsetWidth || 320;
    const panelHeight = panelRef.value?.offsetHeight || 420;
    const viewportWidth = window.innerWidth || 1920;
    const viewportHeight = window.innerHeight || 1080;

    const nextX = event.clientX - dragOffsetX.value;
    const nextY = event.clientY - dragOffsetY.value;

    posX.value = clamp(nextX, 8, Math.max(8, viewportWidth - panelWidth - 8));
    posY.value = clamp(nextY, 8, Math.max(8, viewportHeight - panelHeight - 8));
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

onMounted(() => {
    loadSettings();

    mp.events.add('PoliceCodes:Toggle', handleToggle);
    mp.events.add('PoliceCodes:Hide', handleHide);
    mp.events.add('PoliceCodes:Show', handleShow);
    mp.events.add('ToggleHud', handleToggleHud);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
});

onUnmounted(() => {
    mp.events.remove('PoliceCodes:Toggle', handleToggle);
    mp.events.remove('PoliceCodes:Hide', handleHide);
    mp.events.remove('PoliceCodes:Show', handleShow);
    mp.events.remove('ToggleHud', handleToggleHud);

    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
});
</script>

<template>
    <div
        v-show="isPanelVisible"
        ref="panelRef"
        class="police-codes"
        :style="{
            left: `${posX}px`,
            top: `${posY}px`
        }"
    >
        <div class="codes-shell">
            <div class="codes-header" @mousedown.prevent="startDrag">
                <span>CODURI POLITIE</span>
                <span class="codes-hint">/coduri</span>
            </div>

            <div class="codes-list">
                <div v-for="entry in codes" :key="entry.code" class="codes-row">
                    <span class="code-tag">{{ entry.code }}</span>
                    <span class="code-label">- {{ entry.label }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.police-codes {
    position: fixed;
    z-index: 1650;
    pointer-events: none;
}

.codes-shell {
    width: min(420px, 34vw);
    min-width: 280px;
    background: rgb(0 0 0 / 80%);
    border: 1px solid rgb(255 255 255 / 12%);
    border-radius: 10px;
    box-shadow: 0 12px 34px rgb(0 0 0 / 45%);
    overflow: hidden;
    pointer-events: auto;
    user-select: none;
    backdrop-filter: blur(4px);
}

.codes-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    background: rgb(255 255 255 / 7%);
    border-bottom: 1px solid rgb(255 255 255 / 10%);
    font-family: 'Montserrat', sans-serif;
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    color: #f8f8f8;
    cursor: grab;
}

.codes-header:active {
    cursor: grabbing;
}

.codes-hint {
    color: rgb(255 255 255 / 65%);
    font-size: 0.75rem;
}

.codes-list {
    display: flex;
    flex-direction: column;
    max-height: min(48vh, 520px);
    overflow-y: auto;
    padding: 8px 10px;
    gap: 3px;
}

.codes-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-family: 'Montserrat', sans-serif;
    color: #f3f3f3;
    font-size: 0.78rem;
    line-height: 1.28;
}

.code-tag {
    color: #5ab0ff;
    font-weight: 700;
    min-width: 48px;
}

.code-label {
    color: rgb(255 255 255 / 92%);
}

@media (max-width: 900px) {
    .codes-shell {
        width: min(92vw, 420px);
        min-width: 260px;
    }
}
</style>
