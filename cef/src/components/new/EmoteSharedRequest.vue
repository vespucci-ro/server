<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const data = ref(null);
const progress = ref(100);
let raf = null;
let totalDuration = 15000;

function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
}

function startCountdown(expiresAt, duration) {
    stop();
    totalDuration = Math.max(1000, duration);

    const tick = () => {
        const remaining = Math.max(0, expiresAt - Date.now());
        progress.value = (remaining / totalDuration) * 100;
        if (remaining <= 0) {
            data.value = null;
            progress.value = 0;
            return;
        }
        raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
}

function respond(accepted) {
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:emotes:respondShared', Boolean(accepted));
    }
    data.value = null;
    progress.value = 0;
    stop();
}

onMounted(() => {
    if (typeof mp === 'undefined') return;

    mp.events.add('PauseMenu:SharedRequest', (payload) => {
        try {
            const d = typeof payload === 'string' ? JSON.parse(payload) : (payload || {});
            const duration = Math.max(1000, Number(d.expiresInMs || 15000));
            const expiresAt = Number(d.expiresAt) || (Date.now() + duration);
            const realDuration = expiresAt - Date.now();
            data.value = {
                fromName: String(d.fromName || 'Unknown'),
                displayName: String(d.displayName || 'Shared Emote'),
            };
            startCountdown(expiresAt, realDuration);
        } catch {}
    });

    mp.events.add('PauseMenu:SharedRequestClear', () => {
        data.value = null;
        progress.value = 0;
        stop();
    });
});

onUnmounted(() => { stop(); });
</script>

<template>
    <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-4"
    >
        <div
            v-if="data"
            class="fixed bottom-10 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center"
            style="min-width: 340px; max-width: 460px; width: max-content;"
        >
            <div class="w-full rounded-2xl overflow-hidden shadow-2xl" style="background: rgba(10,10,14,0.92); border: 1px solid rgba(255,255,255,0.08);">

                <!-- Body -->
                <div class="flex flex-col items-center gap-4 px-6 pt-5 pb-4">

                    <!-- Text -->
                    <p class="text-center leading-snug" style="font-size: 13px;">
                        <span class="font-bold text-white">{{ data.fromName }}</span>
                        <span class="text-white/60"> vrea sa faca </span>
                        <span class="font-bold" style="color: #ff3251;">{{ data.displayName }}</span>
                        <span class="text-white/60"> cu tine</span>
                    </p>

                    <!-- Buttons -->
                    <div class="flex items-center gap-3 w-full">
                        <!-- Y - Accepta -->
                        <button
                            @click="respond(true)"
                            class="flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-white font-bold uppercase tracking-wider transition-all active:scale-95 hover:brightness-110"
                            style="background: #ff3251; font-size: 12px;"
                        >
                            <span
                                class="inline-flex items-center justify-center rounded-lg text-white font-black"
                                style="width:26px; height:26px; background: rgba(255,255,255,0.18); font-size:13px; letter-spacing:0;"
                            >Y</span>
                            Accepta
                        </button>

                        <!-- N - Refuza -->
                        <button
                            @click="respond(false)"
                            class="flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-white font-bold uppercase tracking-wider transition-all active:scale-95 hover:brightness-110"
                            style="background: #ff3251; font-size: 12px;"
                        >
                            <span
                                class="inline-flex items-center justify-center rounded-lg text-white font-black"
                                style="width:26px; height:26px; background: rgba(255,255,255,0.18); font-size:13px; letter-spacing:0;"
                            >N</span>
                            Refuza
                        </button>
                    </div>
                </div>

                <!-- Progress bar (fills = time remaining, drains to zero) -->
                <div class="w-full" style="height: 3px; background: rgba(255,255,255,0.08);">
                    <div
                        class="h-full"
                        style="background: #ff3251; transition: width 80ms linear;"
                        :style="{ width: progress + '%' }"
                    ></div>
                </div>

            </div>
        </div>
    </Transition>
</template>
