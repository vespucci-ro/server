<template>
    <div v-if="visible" class="fixed inset-0 z-[9200] pointer-events-auto">
        <div class="absolute inset-0 bg-black/70" @click="closeWizard"></div>
        <div class="absolute inset-0 flex items-center justify-center p-4">
            <div class="w-full max-w-6xl bg-[#11161d] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                <div class="px-5 py-3 border-b border-white/10 flex items-center justify-between">
                    <div>
                        <h2 class="text-white text-lg font-semibold">Planting Wizard</h2>
                        <p class="text-white/60 text-xs">Configure fields and inspect active plant definitions</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button
                            class="px-3 py-1.5 text-xs rounded bg-[#1f7a5f] text-white hover:bg-[#23936f] transition"
                            @click="reloadFromServer">
                            Reload
                        </button>
                        <button
                            class="px-3 py-1.5 text-xs rounded bg-[#70292a] text-white hover:bg-[#8f3234] transition"
                            @click="closeWizard">
                            Close
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-0">
                    <div class="p-5 border-b lg:border-b-0 lg:border-r border-white/10">
                        <h3 class="text-white text-sm font-semibold mb-3">Plant Definitions</h3>
                        <div class="max-h-[45vh] overflow-auto space-y-2 pr-1">
                            <div v-for="definition in definitions" :key="definition.id"
                                class="bg-[#18202a] border border-white/10 rounded p-3">
                                <div class="flex items-center justify-between">
                                    <span class="text-white font-semibold text-sm">{{ definition.label }}</span>
                                    <span class="text-white/60 text-xs">{{ definition.id }}</span>
                                </div>
                                <div class="text-white/70 text-xs mt-1">Seed: {{ definition.seedItem }} | Harvest: {{
                                    definition.harvestItem }}</div>
                                <div class="text-white/70 text-xs mt-1">Fields: {{ (definition.allowedFieldIds ||
                                    []).join(', ') || '-' }}</div>
                            </div>
                        </div>
                    </div>

                    <div class="p-5">
                        <h3 class="text-white text-sm font-semibold mb-3">Generate Field Snippet</h3>
                        <div class="grid grid-cols-2 gap-2">
                            <input v-model="draft.id"
                                class="col-span-1 bg-[#0c1117] border border-white/15 rounded px-3 py-2 text-xs text-white"
                                placeholder="Field ID" />
                            <input v-model="draft.name"
                                class="col-span-1 bg-[#0c1117] border border-white/15 rounded px-3 py-2 text-xs text-white"
                                placeholder="Field Name" />
                            <input v-model="draft.minZ"
                                class="col-span-1 bg-[#0c1117] border border-white/15 rounded px-3 py-2 text-xs text-white"
                                placeholder="minZ" />
                            <input v-model="draft.maxZ"
                                class="col-span-1 bg-[#0c1117] border border-white/15 rounded px-3 py-2 text-xs text-white"
                                placeholder="maxZ" />
                            <textarea v-model="draft.pointsRaw"
                                class="col-span-2 bg-[#0c1117] border border-white/15 rounded px-3 py-2 text-xs text-white min-h-[150px]"
                                placeholder='Points JSON, ex: [{"x": 100.0, "y": 200.0}, {"x": 101.0, "y": 201.0}, {"x": 99.5, "y": 203.1}]'></textarea>
                        </div>

                        <div class="mt-3 flex items-center gap-2">
                            <button
                                class="px-3 py-2 text-xs rounded bg-[#1f5b94] text-white hover:bg-[#276ead] transition"
                                @click="generateSnippet">
                                Generate
                            </button>
                            <button
                                class="px-3 py-2 text-xs rounded bg-[#505b66] text-white hover:bg-[#616d79] transition"
                                @click="copySnippet">
                                Copy
                            </button>
                        </div>

                        <div class="mt-3 bg-[#0c1117] border border-white/15 rounded p-3">
                            <div class="text-white/80 text-xs mb-2">Snippet Output</div>
                            <pre
                                class="text-[#9fd2ff] text-xs whitespace-pre-wrap break-words max-h-[180px] overflow-auto">{{ snippetOutput || 'No snippet yet.' }}</pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const definitions = ref([]);
const fields = ref([]);
const snippetOutput = ref('');

const draft = ref({
    id: '',
    name: '',
    minZ: '',
    maxZ: '',
    pointsRaw: '[]',
});

function parsePayload(payload) {
    try {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        definitions.value = Array.isArray(parsed?.definitions) ? parsed.definitions : [];
        fields.value = Array.isArray(parsed?.fields) ? parsed.fields : [];
    } catch {
        definitions.value = [];
        fields.value = [];
    }
}

function handleOpen(payload) {
    parsePayload(payload);
    visible.value = true;
}

function handleReloaded(payload) {
    parsePayload(payload);
}

function handleFieldSnippet(snippet) {
    snippetOutput.value = String(snippet || '');
}

function closeWizard() {
    visible.value = false;
    if (typeof window !== 'undefined' && window.mp) {
        window.mp.trigger('PlantingWizard:Close');
    }
}

function reloadFromServer() {
    if (typeof window !== 'undefined' && window.mp) {
        window.mp.trigger('PlantingWizard:ReloadRequest');
    }
}

function generateSnippet() {
    let parsedPoints = [];
    try {
        parsedPoints = JSON.parse(String(draft.value.pointsRaw || '[]'));
    } catch {
        parsedPoints = [];
    }

    if (typeof window !== 'undefined' && window.mp) {
        window.mp.trigger('PlantingWizard:GenerateFieldSnippet', JSON.stringify({
            id: String(draft.value.id || '').trim(),
            name: String(draft.value.name || '').trim(),
            minZ: Number(draft.value.minZ || 0),
            maxZ: Number(draft.value.maxZ || 0),
            points: parsedPoints,
        }));
    }
}

async function copySnippet() {
    const value = String(snippetOutput.value || '');
    if (!value) return;

    try {
        await navigator.clipboard.writeText(value);
    } catch {
        // ignored in embedded browser
    }
}

onMounted(() => {
    if (typeof window !== 'undefined' && window.mp && window.mp.events) {
        window.mp.events.add('PlantingWizard:Open', handleOpen);
        window.mp.events.add('PlantingWizard:Reloaded', handleReloaded);
        window.mp.events.add('PlantingWizard:FieldSnippet', handleFieldSnippet);
    }
});

onUnmounted(() => {
    if (typeof window !== 'undefined' && window.mp && window.mp.events) {
        window.mp.events.remove('PlantingWizard:Open', handleOpen);
        window.mp.events.remove('PlantingWizard:Reloaded', handleReloaded);
        window.mp.events.remove('PlantingWizard:FieldSnippet', handleFieldSnippet);
    }
});
</script>
