<template>
    <div class="w-full h-full flex flex-col bg-white text-cyan-600 font-montserrat">
        <div class="px-4 pt-10 pb-2 flex items-center justify-between">
            <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-pink-500/15 text-pink-500 flex items-center justify-center text-sm font-semibold">V</div>
                <div>
                    <div class="text-sm font-semibold">Vaymo</div>
                    <div class="text-[10px] text-black/50">On your way</div>
                </div>
            </div>
            <button @click="reset" class="w-8 h-8 rounded-full bg-black/5 text-black/60 flex items-center justify-center">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="px-4 pb-2">
            <div class="flex items-center gap-2 rounded-2xl bg-cyan-500/10 px-3 py-2">
                <i class="fa-solid fa-magnifying-glass text-cyan-600/60 text-xs"></i>
                <span class="text-xs text-cyan-700/70">Where to?</span>
            </div>
        </div>

        <div class="px-4 pb-2">
            <div class="rounded-xl bg-cyan-500/10 text-cyan-700 text-[11px] px-3 py-2">
                <span v-if="state === 'idle'">Tap call to request a ride.</span>
                <span v-else-if="state === 'select'">Select your destination on the map.</span>
                <span v-else-if="state === 'confirm'">Confirm your ride details.</span>
                <span v-else-if="state === 'finding'">Finding a driver near you...</span>
                <span v-else-if="state === 'finished'">Ride finished. Thanks for riding!</span>
                <span v-else>Driver en route. ETA: {{ etaLabel }}</span>
            </div>
        </div>

        <div class="flex-1 relative">
            <GTAVMapTest
                class="w-full h-full"
                :markers="markers"
                @map-click-game="onMapClick"
            />

            <div
                v-if="state === 'confirm' || state === 'enroute'"
                class="absolute left-4 right-4 p-3 rounded-xl bg-white/95 border border-black/10 text-xs shadow text-cyan-700"
                :style="detailsStyle"
            >
                <div class="flex items-center justify-between">
                            <span class="text-cyan-700/70">Distance</span>
                            <span class="text-cyan-700">{{ distanceLabel }}</span>
                </div>
                <div class="mt-1 flex items-center justify-between">
                            <span class="text-cyan-700/70">Ride cost</span>
                            <span class="text-cyan-700">{{ costLabel }}</span>
                </div>
                <div v-if="state === 'enroute'" class="mt-1 flex items-center justify-between">
                            <span class="text-cyan-700/70">ETA</span>
                            <span class="text-cyan-700">{{ etaLabel }}</span>
                </div>
            </div>

            <transition name="sheet">
                <div
                    v-if="isSheetOpen"
                    class="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white border-t border-black/10 px-4 pt-3 pb-4 overflow-y-auto text-cyan-700"
                    :style="sheetStyle"
                >
                    <div
                        class="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-2 rounded-full bg-black/20 cursor-row-resize"
                        @mousedown="startResize"
                        @touchstart="startResize"
                        aria-label="Resize ride menu"
                    />
                    <div class="flex items-center justify-between text-[11px] text-cyan-700/70">
                        <span>Vaymo categories</span>
                        <div class="flex items-center gap-2">
                            <span v-if="state === 'select'">Tap map to choose</span>
                            <button
                                class="text-[11px] text-cyan-700/80"
                                @click="toggleSheet"
                                aria-label="Collapse ride menu"
                            >
                                Hide
                            </button>
                        </div>
                    </div>

                    <div class="mt-2 space-y-2">
                        <button
                            v-for="option in rideOptions"
                            :key="option.id"
                            @click="selectOption(option)"
                            class="w-full flex items-center justify-between px-3 py-2 rounded-2xl border text-xs"
                            :class="selectedOption?.id === option.id ? 'border-cyan-400 bg-cyan-500/10' : 'border-black/10 bg-black/5'"
                        >
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-[10px] text-cyan-700/70">CAR</div>
                                <div class="text-left">
                                    <div class="text-sm font-semibold">{{ option.label }}</div>
                                    <div class="text-cyan-700/70">${{ option.baseFare }} + ${{ option.perKm }}/km</div>
                                </div>
                            </div>
                            <div class="text-cyan-700/70">{{ option.speedLabel }}</div>
                        </button>
                    </div>

                    <div class="mt-3 flex items-center justify-between text-xs">
                        <div class="text-cyan-700/70">Card</div>
                        <div class="font-semibold text-cyan-700">Vaymo Pay</div>
                    </div>

                    <button
                        class="mt-3 w-full py-3 rounded-2xl text-sm font-semibold"
                        :class="state === 'confirm' ? 'bg-cyan-500 text-white' : 'bg-black/10 text-black/40'"
                        :disabled="state !== 'confirm'"
                        @click="state === 'confirm' ? confirmRide() : undefined"
                    >
                        {{ confirmButtonLabel }}
                    </button>
                </div>
            </transition>

            <div
                v-if="!isSheetOpen"
                class="absolute bottom-0 left-0 right-0 h-12"
                @mouseenter="openSheet"
                @click="openSheet"
            />

            <button
                v-if="!isSheetOpen"
                class="absolute bottom-6 left-1/2 -translate-x-1/2 w-14 h-1.5 rounded-full bg-black/20"
                @click="openSheet"
                aria-label="Open ride menu"
            />

            <div v-if="state === 'enroute'" class="absolute bottom-6 left-4 right-4">
                <button
                    @click="reset"
                    class="w-full py-3 rounded-2xl bg-cyan-500 text-white text-sm"
                >
                    Cancel
                </button>
            </div>

            <div v-if="state === 'finding'" class="absolute inset-0">
                <div class="absolute inset-0 bg-gradient-to-br from-cyan-500 via-cyan-600 to-sky-700"></div>
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.25),transparent_55%)]"></div>
                <div class="relative z-10 w-full h-full flex items-center justify-center text-white">
                    <div class="w-[85%] rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xl shadow-2xl p-6 text-center">
                        <div class="w-14 h-14 mx-auto rounded-full bg-white/20 text-white flex items-center justify-center text-2xl font-semibold vaymo-pulse">⚡</div>
                        <div class="mt-4 text-base font-semibold">Finding driver</div>
                        <div class="mt-2 text-xs text-white/80">We’re matching you with a nearby Vaymo.</div>
                    </div>
                </div>
            </div>

            <div v-if="state === 'finished'" class="absolute inset-0">
                <div class="absolute inset-0 bg-gradient-to-br from-sky-600 via-cyan-600 to-cyan-500"></div>
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(255,255,255,0.2),transparent_60%)]"></div>
                <div class="relative z-10 w-full h-full flex items-center justify-center text-white">
                    <div class="w-[85%] rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xl shadow-2xl p-6 text-center">
                        <div class="w-14 h-14 mx-auto rounded-full bg-white/20 text-white flex items-center justify-center text-2xl font-semibold">✓</div>
                        <div class="mt-4 text-base font-semibold">Ride finished</div>
                        <div class="mt-2 text-xs text-white/80">Hope you enjoyed the trip.</div>
                        <button
                            class="mt-5 w-full py-2.5 rounded-2xl bg-white text-cyan-700 text-sm font-semibold"
                            @click="reset"
                        >
                            Done
                        </button>
                    </div>
                </div>
            </div>

            <div v-if="state === 'failed'" class="absolute inset-0">
                <div class="absolute inset-0 bg-gradient-to-br from-red-600 via-red-700 to-rose-800"></div>
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15),transparent_60%)]"></div>
                <div class="relative z-10 w-full h-full flex items-center justify-center text-white">
                    <div class="w-[85%] rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xl shadow-2xl p-6 text-center">
                        <div class="w-14 h-14 mx-auto rounded-full bg-white/20 text-white flex items-center justify-center text-2xl font-semibold">✕</div>
                        <div class="mt-4 text-base font-semibold">Vaymo nu a putut ajunge la tine</div>
                        <div class="mt-2 text-xs text-white/80">Ne pare rău. Banii au fost returnați.</div>
                        <button
                            class="mt-5 w-full py-2.5 rounded-2xl bg-white text-red-700 text-sm font-semibold"
                            @click="reset"
                        >
                            OK
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import GTAVMapTest from '../../new/GTAVMapTest.vue';

const state = ref<'idle' | 'select' | 'confirm' | 'finding' | 'enroute' | 'finished' | 'failed'>('idle');
const playerPos = ref<{ gameX: number; gameY: number; gameZ: number } | null>(null);
const destination = ref<{ gameX: number; gameY: number; gameZ: number } | null>(null);
const vehiclePos = ref<{ gameX: number; gameY: number; gameZ: number } | null>(null);
const etaSeconds = ref<number | null>(null);
const isSheetOpen = ref(true);
const sheetHeight = ref(320);
const minSheetHeight = 180;
const maxSheetHeight = 520;
let isResizing = false;
let resizeStartY = 0;
let resizeStartHeight = 0;

const rideOptions = [
    { id: 'normal', label: 'Normal', model: 'vivanite2', driveSpeed: 70, baseFare: 25, perKm: 3, speedLabel: '70 km/h' },
    { id: 'comfort', label: 'Comfort', model: 'modelx', driveSpeed: 80, baseFare: 35, perKm: 4, speedLabel: '80 km/h' },
    { id: 'vip', label: 'VIP', model: 'teslas', driveSpeed: 90, baseFare: 45, perKm: 5, speedLabel: '90 km/h' },
];
const selectedOption = ref(rideOptions[0]);

const distanceToDestination = computed(() => {
    if (!playerPos.value || !destination.value) return null;
    const dx = destination.value.gameX - playerPos.value.gameX;
    const dy = destination.value.gameY - playerPos.value.gameY;
    return Math.sqrt(dx * dx + dy * dy);
});

const rideCost = computed(() => {
    if (!distanceToDestination.value) return null;
    const baseFare = selectedOption.value.baseFare;
    const perKm = selectedOption.value.perKm;
    const km = distanceToDestination.value / 1000;
    return Math.ceil(baseFare + km * perKm);
});
const mp = window.mp;
const markers = computed(() => {
    const list: any[] = [];
    if (playerPos.value) {
        list.push({ id: 'player', gameX: playerPos.value.gameX, gameY: playerPos.value.gameY, label: 'You', color: '#22c55e', blipId: 1 });
    }
    if (destination.value) {
        list.push({ id: 'destination', gameX: destination.value.gameX, gameY: destination.value.gameY, label: 'Destination', color: '#f59e0b', blipId: 8 });
    }
    if (vehiclePos.value) {
        list.push({ id: 'vaymo', gameX: vehiclePos.value.gameX, gameY: vehiclePos.value.gameY, label: 'Vaymo', color: '#ec4899', blipId: 225 });
    }
    return list;
});

const etaLabel = computed(() => {
    if (!etaSeconds.value) return '--';
    const mins = Math.floor(etaSeconds.value / 60);
    const secs = etaSeconds.value % 60;
    if (mins <= 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
});

const distanceLabel = computed(() => {
    if (!distanceToDestination.value) return '--';
    const km = distanceToDestination.value / 1000;
    return km >= 1 ? `${km.toFixed(2)} km` : `${Math.round(distanceToDestination.value)} m`;
});

const costLabel = computed(() => {
    if (!rideCost.value) return '--';
    return `$${rideCost.value}`;
});

const detailsStyle = computed(() => ({
    bottom: isSheetOpen.value ? `${sheetHeight.value + 24}px` : '5.5rem',
}));

const sheetStyle = computed(() => ({
    height: `${sheetHeight.value}px`,
}));

const confirmButtonLabel = computed(() => {
    if (state.value !== 'confirm') return 'Select destination on map';
    return `Confirm ${selectedOption.value.label}`;
});

const callRide = () => {
    state.value = 'select';
    isSheetOpen.value = true;
    if (typeof mp !== 'undefined') mp.trigger('phone:vaymo:call');
};

const selectOption = (option: typeof rideOptions[number]) => {
    selectedOption.value = option;
};

const onMapClick = (payload: { gameX: number; gameY: number }) => {
    if (state.value !== 'idle' && state.value !== 'select' && state.value !== 'confirm') return;
    const z = playerPos.value?.gameZ || 0;
    destination.value = { gameX: payload.gameX, gameY: payload.gameY, gameZ: z };
    state.value = 'confirm';
};

const confirmRide = () => {
    if (!destination.value) return;
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:vaymo:setDestination', JSON.stringify({
            gameX: destination.value.gameX,
            gameY: destination.value.gameY,
            gameZ: destination.value.gameZ,
            model: selectedOption.value.model,
            driveSpeed: selectedOption.value.driveSpeed,
            cost: rideCost.value,
        }));
    }
    state.value = 'enroute';
};

const reset = () => {
    const hadActive = state.value !== 'idle' || destination.value || vehiclePos.value;
    state.value = 'idle';
    destination.value = null;
    vehiclePos.value = null;
    etaSeconds.value = null;
    isSheetOpen.value = true;
    if (hadActive && typeof mp !== 'undefined') mp.trigger('phone:vaymo:cancel');
};

const toggleSheet = () => {
    isSheetOpen.value = !isSheetOpen.value;
};

const openSheet = () => {
    isSheetOpen.value = true;
};

const startResize = (event: MouseEvent | TouchEvent) => {
    isResizing = true;
    resizeStartY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    resizeStartHeight = sheetHeight.value;

    window.addEventListener('mousemove', onResizeMove);
    window.addEventListener('mouseup', stopResize);
    window.addEventListener('touchmove', onResizeMove, { passive: false });
    window.addEventListener('touchend', stopResize);
};

const onResizeMove = (event: MouseEvent | TouchEvent) => {
    if (!isResizing) return;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    const delta = resizeStartY - clientY;
    const next = Math.min(maxSheetHeight, Math.max(minSheetHeight, resizeStartHeight + delta));
    sheetHeight.value = next;
    if ('touches' in event) event.preventDefault();
};

const stopResize = () => {
    if (!isResizing) return;
    isResizing = false;
    window.removeEventListener('mousemove', onResizeMove);
    window.removeEventListener('mouseup', stopResize);
    window.removeEventListener('touchmove', onResizeMove);
    window.removeEventListener('touchend', stopResize);
};

onMounted(() => {
    if (typeof mp === 'undefined') return;

    mp.events.add('phone:vaymo:state', (payload: string) => {
        const data = payload ? JSON.parse(payload) : {};
        state.value = data.state || 'idle';
    });

    mp.events.add('phone:vaymo:playerPos', (payload: string) => {
        const data = payload ? JSON.parse(payload) : {};
        playerPos.value = { gameX: data.gameX, gameY: data.gameY, gameZ: data.gameZ };
    });

    mp.events.add('phone:vaymo:vehicle', (payload: string) => {
        const data = payload ? JSON.parse(payload) : {};
        if (!data.vehicleId) return;
        state.value = 'enroute';
    });

    mp.events.add('phone:vaymo:vehicleUpdate', (payload: string) => {
        const data = payload ? JSON.parse(payload) : {};
        if (!data.hasVehicle) return;
        vehiclePos.value = { gameX: data.gameX, gameY: data.gameY, gameZ: data.gameZ };
        etaSeconds.value = data.etaSeconds || null;
    });

    mp.events.add('phone:vaymo:stateSnapshot', (payload: string) => {
        const data = payload ? JSON.parse(payload) : {};
        if (data.state) state.value = data.state;
        if (data.destination) {
            destination.value = { gameX: data.destination.x, gameY: data.destination.y, gameZ: data.destination.z };
        }
        if (data.vehicle) {
            vehiclePos.value = { gameX: data.vehicle.gameX, gameY: data.vehicle.gameY, gameZ: data.vehicle.gameZ };
        }
        if (typeof data.etaSeconds === 'number') {
            etaSeconds.value = data.etaSeconds;
        }
        if (data.model) {
            const match = rideOptions.find((opt) => opt.model === data.model);
            if (match) selectedOption.value = match;
        }
    });

    mp.trigger('phone:vaymo:requestState');
});
</script>

<style scoped>
.sheet-enter-active,
.sheet-leave-active {
    transition: transform 220ms ease, opacity 220ms ease;
}

.sheet-enter-from,
.sheet-leave-to {
    transform: translateY(40px);
    opacity: 0;
}

.sheet-enter-to,
.sheet-leave-from {
    transform: translateY(0);
    opacity: 1;
}

.vaymo-pulse {
    animation: vaymo-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes vaymo-pulse {
    0%, 100% {
        opacity: 1;
        transform: scale(1);
    }
    50% {
        opacity: 0.6;
        transform: scale(1.15);
    }
}
</style>
