<template>
    <transition name="phone-pop">
        <div v-if="phoneData.visible" class="fixed bottom-6 right-6" :style="{ transform: `scale(${phoneScale})`, transformOrigin: 'bottom right' }">
        <div class="rounded-[32px] bg-transparent border-[9px] border-[#1f1b28] relative" style="width: 325px; height: 650px;">
            <!-- Screen area -->
            <div class="absolute inset-0 bg-black rounded-[0.9rem] overflow-hidden">
                <!-- Call Screen (inside phone) -->
                <CallScreen
                    v-if="callState.active || callState.outgoing"
                    :callData="callState.callData"
                    :status="callState.status"
                    @end="endCall"
                />

                <!-- Splash screen -->
                <transition
                    enter-active-class="transition-opacity duration-200 ease-out"
                    enter-from-class="opacity-0"
                    enter-to-class="opacity-100"
                    leave-active-class="transition-opacity duration-200 ease-in"
                    leave-from-class="opacity-100"
                    leave-to-class="opacity-0"
                >
                    <div
                        v-if="splashVisible && splashApp"
                        class="absolute inset-0 z-[9000] flex items-center justify-center"
                        :style="{ backgroundColor: splashApp.color || '#111827' }"
                    >
                        <i :class="splashApp.icon" class="text-white text-5xl"></i>
                    </div>
                </transition>

                <!-- Dynamically load app component -->
                <transition
                    enter-active-class="transition-all duration-300 ease-out"
                    enter-from-class="opacity-0 translate-x-full"
                    enter-to-class="opacity-100 translate-x-0"
                    leave-active-class="transition-all duration-200 ease-in"
                    leave-from-class="opacity-100 translate-x-0"
                    leave-to-class="opacity-0 translate-x-full"
                >
                    <component :is="currentAppComponent" v-if="!callState.active && !callState.outgoing" />
                </transition>

                <!-- Incoming Call notification (inside phone, on top) -->
                <IncomingCall
                    v-if="callState.incoming"
                    :callData="callState.callData"
                    @accept="acceptCall"
                    @decline="declineCall"
                />

                <!-- Always visible components (rendered on top) -->
                <component
                    v-for="(comp, index) in alwaysShowComponents"
                    :key="index"
                    :is="comp"
                />

                <!-- iOS-style home indicator -->
                <div v-if="phoneData.currentApp" class="absolute bottom-2 left-1/2 -translate-x-1/2 z-[10000] pointer-events-auto">
                    <button
                        @click="goHome"
                        class="w-28 h-6 rounded-full flex items-center justify-center"
                        aria-label="Home"
                    >
                        <span class="block w-20 h-1.5 rounded-full bg-white/70 shadow-[0_0_6px_rgba(255,255,255,0.35)]"></span>
                    </button>
                </div>

                <!-- Brightness overlay -->
                <div
                    class="absolute inset-0 bg-black pointer-events-none transition-opacity duration-200 z-[9999]"
                    :style="{ opacity: 1 - (phoneData.brightness / 100) }"
                ></div>
            </div>

            <!-- Left side buttons (Volume) -->
            <div class="absolute -left-[12px] top-[20%] w-[6px] h-[8%] bg-[#282333] rounded-l-md"></div>
            <div class="absolute -left-[12px] top-[30%] w-[6px] h-[8%] bg-[#282333] rounded-l-md"></div>

            <!-- Right side button (Power) -->
            <div class="absolute -right-[12px] top-[25%] w-[6px] h-[10%] bg-[#282333] rounded-r-md"></div>
        </div>
    </div>
    </transition>
</template>
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { phoneData, appConfig, alwaysShowComponents, callState, IncomingCall, CallScreen } from './composables';
import HomeScreen from './Pages/HomeScreen.vue';

// Window scaling logic
const windowHeight = ref(window.innerHeight);
const updateWindowHeight = () => {
    windowHeight.value = window.innerHeight;
};

const phoneScale = computed(() => {
    // Calculate base scale relative to a 1080p design
    const baseScale = Math.min(windowHeight.value / 1080, 1.2);
    // Apply user scale multiplier (60% to 140%)
    const userMultiplier = (phoneData.value.scale || 100) / 100;
    return baseScale * userMultiplier;
});

// Load phone settings and contacts on mount
const setVisible = (visible) => {
    phoneData.value.visible = visible;
    if (!visible) {
        phoneData.value.currentApp = null;
    }
};

// Call functions
const acceptCall = () => {
    if (typeof mp !== 'undefined' && callState.value.callData) {
        mp.trigger('phone:call:accept', callState.value.callData.callKey);
    }
};

const declineCall = () => {
    if (typeof mp !== 'undefined' && callState.value.callData) {
        mp.trigger('phone:call:decline', callState.value.callData.callKey);
    }
};

const endCall = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:call:end');
    }
};

const goHome = () => {
    phoneData.value.currentApp = null;
};

const handleKeyDown = (event) => {
    if (event.key === 'Escape' && phoneData.value.visible) {
        setVisible(false);
    }
};

const splashVisible = ref(false);
const splashAppKey = ref(null);
let splashTimer = null;

const splashApp = computed(() => {
    if (!splashAppKey.value) return null;
    return appConfig[splashAppKey.value] || null;
});

const currentAppComponent = computed(() => {
    // If no app is open, show HomeScreen
    if (!phoneData.value.currentApp) {
        return HomeScreen;
    }

    // Get the app
    const app = appConfig[phoneData.value.currentApp];

    // Check if app exists
    if (!app) {
        console.error(`[Phone] App '${phoneData.value.currentApp}' not found in appConfig`);
        return HomeScreen;
    }

    // Check if component exists
    if (!app.component) {
        console.error(`[Phone] App '${phoneData.value.currentApp}' has no component defined`);
        return HomeScreen;
    }

    return app.component;
});

watch(
    () => phoneData.value.currentApp,
    (next) => {
        if (!next) {
            splashVisible.value = false;
            splashAppKey.value = null;
            if (splashTimer) {
                clearTimeout(splashTimer);
                splashTimer = null;
            }
            return;
        }

        splashAppKey.value = next;
        splashVisible.value = true;

        if (splashTimer) clearTimeout(splashTimer);
        splashTimer = setTimeout(() => {
            splashVisible.value = false;
        }, 350);
    }
);

onMounted(() => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:settings:load');
        mp.events.add('phone:ui:toggle', (visible) => {
            setVisible(!!visible);
        });
        mp.events.add('phone:ui:open', () => setVisible(true));
        mp.events.add('phone:ui:close', () => setVisible(false));
    }

    updateWindowHeight();
    window.addEventListener('resize', updateWindowHeight);
    window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
    window.removeEventListener('resize', updateWindowHeight);
    window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
.phone-pop-enter-active,
.phone-pop-leave-active {
    transition: opacity 200ms ease, transform 220ms ease;
}

.phone-pop-enter-from,
.phone-pop-leave-to {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
}

.phone-pop-enter-to,
.phone-pop-leave-from {
    opacity: 1;
    transform: translateY(0) scale(1);
}
</style>
