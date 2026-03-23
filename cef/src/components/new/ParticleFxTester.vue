<template>
    <div class="fixed inset-0 z-[1300] pointer-events-none">
        <div class="absolute inset-0 bg-black/25"></div>

        <aside
            class="absolute right-0 top-0 h-full w-[440px] pointer-events-auto border-l border-white/10 bg-[#0d1118]/95 text-white shadow-2xl ">
            <div class="flex h-full flex-col">
                <header class="border-b border-white/10 px-4 py-4">
                    <div class="flex items-start justify-between gap-2">
                        <div>
                            <h2 class="text-lg font-black uppercase tracking-wider">ParticleFX Tester</h2>
                            <p class="text-xs text-white/60">Pick an effect, tune color/scale, spawn 3-4m ahead.</p>
                        </div>
                        <button
                            class="mt-0.5 rounded border border-white/20 px-2 py-1 text-xs text-white/80 transition hover:border-white/60 hover:text-white"
                            @click="closeTester">
                            X
                        </button>
                    </div>
                </header>

                <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                    <section class="space-y-2">
                        <label class="text-[11px] font-semibold uppercase tracking-wider text-white/70">Effect</label>
                        <div class="relative" ref="dropdownRoot">
                            <button
                                class="flex w-full items-center justify-between rounded border border-white/15 bg-white/5 px-3 py-2 text-left text-sm transition hover:border-white/35"
                                @click="dropdownOpen = !dropdownOpen">
                                <span class="truncate">{{ selectedLabel }}</span>
                                <span class="ml-2 text-white/60">{{ dropdownOpen ? '▲' : '▼' }}</span>
                            </button>

                            <div v-if="dropdownOpen"
                                class="absolute left-0 right-0 top-[calc(100%+6px)] z-20 rounded border border-white/20 bg-[#0b0f15] p-2 shadow-xl">
                                <input v-model="search" type="text" placeholder="Search dict or particle name..."
                                    class="w-full rounded border border-white/20 bg-white/5 px-2 py-1.5 text-sm outline-none placeholder:text-white/40 focus:border-[#fe3c5f]" />

                                <div class="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
                                    <button v-for="item in visibleItems" :key="item.key"
                                        class="w-full rounded border px-2 py-1.5 text-left text-xs transition" :class="selectedKey === item.key
                                            ? 'border-[#fe3c5f]/70 bg-[#fe3c5f]/20 text-white'
                                            : 'border-white/10 bg-white/5 text-white/85 hover:border-white/35'"
                                        @click="selectEffect(item)">
                                        <div class="truncate font-semibold">{{ item.fx }}</div>
                                        <div class="truncate text-[10px] text-white/55">{{ item.dict }}</div>
                                    </button>
                                </div>

                                <div class="mt-2 text-[10px] text-white/50">
                                    Showing {{ visibleItems.length }} / {{ filteredItems.length }}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section class="space-y-2">
                        <div class="flex items-center justify-between">
                            <label
                                class="text-[11px] font-semibold uppercase tracking-wider text-white/70">Scale</label>
                            <span class="text-xs font-mono text-white/75">{{ scale.toFixed(2) }}</span>
                        </div>
                        <input v-model.number="scale" type="range" min="0.10" max="10.00" step="0.05"
                            class="w-full accent-[#fe3c5f]" />

                        <button
                            class="mt-1 flex h-9 w-full items-center justify-between rounded border px-3 text-xs font-semibold uppercase tracking-wide transition"
                            :class="continuousPreview
                                ? 'border-[#fe3c5f]/70 bg-[#fe3c5f]/18 text-white'
                                : 'border-white/15 bg-white/5 text-white/75 hover:border-white/35'"
                            @click="toggleContinuousPreview">
                            <span>Continuous Preview</span>
                            <span>{{ continuousPreview ? 'ON' : 'OFF' }}</span>
                        </button>
                    </section>

                    <section class="space-y-2">
                        <div class="flex items-center justify-between">
                            <label class="text-[11px] font-semibold uppercase tracking-wider text-white/70">Hex
                                Color</label>
                            <div class="h-6 w-10 border border-white/20" :style="{ backgroundColor: tempColor.hex }">
                            </div>
                        </div>

                        <div ref="satValBox"
                            class="relative aspect-square w-full cursor-crosshair overflow-hidden rounded border border-white/15"
                            @mousedown="startDragSV">
                            <div class="absolute inset-0" :style="{ backgroundColor: hueHex }"></div>
                            <div class="absolute inset-0 bg-gradient-to-r from-white to-transparent"></div>
                            <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                            <div class="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white pointer-events-none"
                                :style="{ left: svCursor.x + '%', top: svCursor.y + '%' }">
                                <div class="m-auto mt-[4px] h-1.5 w-1.5 rounded-full bg-[#fe3c5f]"></div>
                            </div>
                        </div>

                        <div ref="hueSlider"
                            class="relative h-3 w-full cursor-pointer overflow-hidden rounded border border-white/15"
                            @mousedown="startDragHue"
                            style="background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);">
                            <div class="absolute bottom-0 top-0 w-2 -translate-x-1/2 border border-black bg-white pointer-events-none"
                                :style="{ left: hueCursor + '%' }"></div>
                        </div>

                        <div class="flex items-center gap-2 rounded border border-white/10 bg-white/5 px-2 py-2">
                            <span class="text-xs font-black uppercase tracking-wider text-[#fe3c5f]">HEX</span>
                            <input v-model="tempColor.hex" maxlength="7" placeholder="#FF7700"
                                class="w-full bg-transparent text-right font-mono text-sm uppercase tracking-widest outline-none"
                                @input="onHexInput" />
                        </div>
                    </section>
                </div>

                <footer class="space-y-2 border-t border-white/10 p-4">
                    <button
                        class="h-10 w-full rounded border border-[#fe3c5f]/70 bg-[#fe3c5f]/20 text-sm font-semibold uppercase tracking-wide transition hover:bg-[#fe3c5f]/35"
                        @click="spawn">
                        Spawn Effect
                    </button>
                    <button
                        class="h-9 w-full rounded border border-white/15 bg-white/5 text-xs font-semibold uppercase tracking-wide text-white/85 transition hover:border-white/35"
                        @click="closeTester">
                        Close
                    </button>
                </footer>
            </div>
        </aside>
    </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';

const props = defineProps({
    initialPayload: {
        type: [String, Object],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);
const mp = window.mp;

const dropdownRoot = ref(null);
const satValBox = ref(null);
const hueSlider = ref(null);

const search = ref('');
const dropdownOpen = ref(false);
const selectedKey = ref('');
const scale = ref(1.25);
const continuousPreview = ref(false);
let previewSyncTimeout = null;

const allItems = ref([]);

const tempColor = reactive({ hex: '#FF7700', r: 255, g: 119, b: 0 });
const hsv = reactive({ h: 28, s: 100, v: 100 });
const svCursor = reactive({ x: 100, y: 0 });
const hueCursor = ref((hsv.h / 360) * 100);

const closeTester = () => {
    if (continuousPreview.value && mp) {
        mp.trigger('ParticleFxTester:PreviewSet', false, '', '', 1, tempColor.hex);
    }
    continuousPreview.value = false;
    emit('request-close');
    if (mp) mp.trigger('ParticleFxTester:Hide');
};

const syncContinuousPreview = () => {
    if (!mp) return;

    if (!continuousPreview.value || !selectedItem.value) {
        mp.trigger('ParticleFxTester:PreviewSet', false, '', '', Number(scale.value || 1), tempColor.hex);
        return;
    }

    mp.trigger(
        'ParticleFxTester:PreviewSet',
        true,
        selectedItem.value.dict,
        selectedItem.value.fx,
        Number(scale.value || 1),
        tempColor.hex
    );
};

const queuePreviewSync = () => {
    if (previewSyncTimeout) {
        clearTimeout(previewSyncTimeout);
        previewSyncTimeout = null;
    }

    previewSyncTimeout = setTimeout(() => {
        previewSyncTimeout = null;
        syncContinuousPreview();
    }, 90);
};

const toggleContinuousPreview = () => {
    continuousPreview.value = !continuousPreview.value;
    syncContinuousPreview();
};

const normalizeHex = (hex) => {
    const safe = String(hex || '').trim().replace('#', '').toUpperCase();
    if (!/^[0-9A-F]{6}$/.test(safe)) return null;
    return `#${safe}`;
};

const hexToRgb = (hex) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return null;

    const safe = normalized.slice(1);
    return {
        r: parseInt(safe.slice(0, 2), 16),
        g: parseInt(safe.slice(2, 4), 16),
        b: parseInt(safe.slice(4, 6), 16)
    };
};

const rgbToHex = (r, g, b) => {
    const rr = Math.max(0, Math.min(255, Number(r || 0)));
    const gg = Math.max(0, Math.min(255, Number(g || 0)));
    const bb = Math.max(0, Math.min(255, Number(b || 0)));
    return '#' + ((1 << 24) + (rr << 16) + (gg << 8) + bb).toString(16).slice(1).toUpperCase();
};

const rgbToHsv = (r, g, b) => {
    const rr = r / 255;
    const gg = g / 255;
    const bb = b / 255;

    const max = Math.max(rr, gg, bb);
    const min = Math.min(rr, gg, bb);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
        if (max === rr) {
            h = 60 * (((gg - bb) / delta) % 6);
        } else if (max === gg) {
            h = 60 * (((bb - rr) / delta) + 2);
        } else {
            h = 60 * (((rr - gg) / delta) + 4);
        }
    }

    if (h < 0) h += 360;

    const s = max === 0 ? 0 : (delta / max) * 100;
    const v = max * 100;

    return { h, s, v };
};

const hsvToRgb = (h, s, v) => {
    const hh = Number(h || 0);
    const ss = Math.max(0, Math.min(100, Number(s || 0))) / 100;
    const vv = Math.max(0, Math.min(100, Number(v || 0))) / 100;

    const c = vv * ss;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = vv - c;

    let rr = 0;
    let gg = 0;
    let bb = 0;

    if (hh >= 0 && hh < 60) {
        rr = c; gg = x; bb = 0;
    } else if (hh < 120) {
        rr = x; gg = c; bb = 0;
    } else if (hh < 180) {
        rr = 0; gg = c; bb = x;
    } else if (hh < 240) {
        rr = 0; gg = x; bb = c;
    } else if (hh < 300) {
        rr = x; gg = 0; bb = c;
    } else {
        rr = c; gg = 0; bb = x;
    }

    return {
        r: Math.round((rr + m) * 255),
        g: Math.round((gg + m) * 255),
        b: Math.round((bb + m) * 255)
    };
};

const hsvToHex = (h, s, v) => {
    const rgb = hsvToRgb(h, s, v);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
};

const hueHex = computed(() => hsvToHex(hsv.h, 100, 100));

const setHex = (hex) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return;

    tempColor.r = rgb.r;
    tempColor.g = rgb.g;
    tempColor.b = rgb.b;
    tempColor.hex = rgbToHex(rgb.r, rgb.g, rgb.b);

    const converted = rgbToHsv(rgb.r, rgb.g, rgb.b);
    hsv.h = converted.h;
    hsv.s = converted.s;
    hsv.v = converted.v;

    hueCursor.value = (hsv.h / 360) * 100;
    svCursor.x = hsv.s;
    svCursor.y = 100 - hsv.v;
};

const updateColorFromHsv = () => {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    tempColor.r = rgb.r;
    tempColor.g = rgb.g;
    tempColor.b = rgb.b;
    tempColor.hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    hueCursor.value = (hsv.h / 360) * 100;
    svCursor.x = hsv.s;
    svCursor.y = 100 - hsv.v;
};

const onHexInput = () => {
    const parsed = normalizeHex(tempColor.hex);
    if (!parsed) return;
    setHex(parsed);
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const updateSV = (mouseEvent) => {
    if (!satValBox.value) return;

    const rect = satValBox.value.getBoundingClientRect();
    const x = clamp(((mouseEvent.clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((mouseEvent.clientY - rect.top) / rect.height) * 100, 0, 100);

    hsv.s = x;
    hsv.v = 100 - y;
    updateColorFromHsv();
};

const updateHue = (mouseEvent) => {
    if (!hueSlider.value) return;

    const rect = hueSlider.value.getBoundingClientRect();
    const x = clamp(((mouseEvent.clientX - rect.left) / rect.width) * 100, 0, 100);
    hsv.h = (x / 100) * 360;
    updateColorFromHsv();
};

const startDragSV = (event) => {
    updateSV(event);

    const onMove = (moveEvent) => updateSV(moveEvent);
    const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
};

const startDragHue = (event) => {
    updateHue(event);

    const onMove = (moveEvent) => updateHue(moveEvent);
    const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
};

const applyPayload = (payloadRaw) => {
    let parsed = payloadRaw;
    if (typeof payloadRaw === 'string') {
        try {
            parsed = JSON.parse(payloadRaw);
        } catch {
            parsed = {};
        }
    }

    const dictMap = parsed && typeof parsed === 'object' ? parsed : {};
    const nextItems = [];

    for (const [dict, list] of Object.entries(dictMap)) {
        if (!Array.isArray(list)) continue;
        for (const fx of list) {
            const fxName = String(fx || '').trim();
            if (!fxName) continue;
            nextItems.push({
                key: `${dict}:${fxName}`,
                dict,
                fx: fxName,
                label: `${fxName} (${dict})`
            });
        }
    }

    allItems.value = nextItems;

    if (nextItems.length > 0) {
        selectedKey.value = nextItems[0].key;
    }
};

const filteredItems = computed(() => {
    const query = search.value.trim().toLowerCase();
    if (!query) return allItems.value;

    return allItems.value.filter((item) => (
        item.fx.toLowerCase().includes(query) ||
        item.dict.toLowerCase().includes(query)
    ));
});

const visibleItems = computed(() => filteredItems.value.slice(0, 250));

const selectedItem = computed(() => allItems.value.find((item) => item.key === selectedKey.value) || null);
const selectedLabel = computed(() => selectedItem.value ? selectedItem.value.label : 'No particle available');

const selectEffect = (item) => {
    selectedKey.value = item.key;
    dropdownOpen.value = false;
    if (continuousPreview.value) {
        syncContinuousPreview();
    }
};

const spawn = () => {
    if (!mp || !selectedItem.value) return;

    mp.trigger(
        'ParticleFxTester:Spawn',
        selectedItem.value.dict,
        selectedItem.value.fx,
        Number(scale.value || 1),
        tempColor.hex
    );
};

const onWindowClick = (event) => {
    if (!dropdownOpen.value || !dropdownRoot.value) return;
    if (!dropdownRoot.value.contains(event.target)) {
        dropdownOpen.value = false;
    }
};

watch(() => [props.initialPayload, props.openNonce], () => {
    applyPayload(props.initialPayload);
}, { immediate: true });

watch(() => selectedKey.value, () => {
    if (continuousPreview.value) {
        syncContinuousPreview();
    }
});

watch(() => scale.value, () => {
    if (continuousPreview.value) {
        queuePreviewSync();
    }
});

watch(() => tempColor.hex, () => {
    if (continuousPreview.value) {
        queuePreviewSync();
    }
});

onMounted(() => {
    setHex(tempColor.hex);
    window.addEventListener('mousedown', onWindowClick);
});

onUnmounted(() => {
    if (previewSyncTimeout) {
        clearTimeout(previewSyncTimeout);
        previewSyncTimeout = null;
    }

    if (continuousPreview.value && mp) {
        mp.trigger('ParticleFxTester:PreviewSet', false, '', '', Number(scale.value || 1), tempColor.hex);
    }

    window.removeEventListener('mousedown', onWindowClick);
});
</script>

<style scoped>
::-webkit-scrollbar {
    width: 6px;
}

::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.28);
    border-radius: 999px;
}

::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.06);
}
</style>
