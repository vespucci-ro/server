<template>
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none select-none font-gilroy-bold">
        <transition-group name="notification">
            <div v-for="notif in notifications" :key="notif.id" :class="[
                'border-l-4 shadow-2xl w-[350px] overflow-hidden pointer-events-auto relative rounded-r-md',
                notif.reward ? 'bg-[#1a2d1a] border-green-500' : 'bg-[#2d1a1a] border-red-500'
            ]">
                <div class="p-3 relative z-10 flex items-center gap-3">
                    <div :class="[
                        'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                        notif.reward ? 'bg-green-500/20' : 'bg-red-500/20'
                    ]">
                        <i :class="[
                            'text-lg',
                            notif.reward ? 'fa-solid fa-check text-green-500' : 'fa-solid fa-fire-extinguisher text-red-500'
                        ]"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-red-500 text-[10px] uppercase font-bold tracking-wider">DISPATCH</span>
                            <span class="text-white/40 text-[10px] font-gilroy-regular">ACUM</span>
                        </div>
                        <h3 class="text-white text-sm font-bold uppercase truncate leading-tight">
                            {{ notif.reward ? 'Incendiu Stins' : 'Incendiu Raportat' }}
                        </h3>
                        <div class="flex items-center gap-1.5 mt-1">
                            <i class="fa-solid fa-location-dot text-red-500/70 text-xs"></i>
                            <span class="text-white/80 text-xs font-gilroy-medium truncate">{{ notif.street }}</span>
                        </div>
                        <div v-if="notif.reward" class="flex items-center gap-1.5 mt-1">
                            <i class="fa-solid fa-dollar-sign text-green-500/70 text-xs"></i>
                            <span class="text-green-400 text-xs font-gilroy-bold">+${{ notif.reward }}</span>
                        </div>
                    </div>
                </div>

                <div class="h-0.5 bg-red-900/30 w-full absolute bottom-0 left-0">
                    <div :class="[
                        'h-full transition-all duration-[50ms] ease-linear',
                        notif.reward ? 'bg-green-500' : 'bg-red-500'
                    ]" :style="{ width: notif.progress + '%' }"></div>
                </div>
            </div>
        </transition-group>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const mp = window.mp; // RAGE MP
const notifications = ref([]);
let notificationId = 0;

function addNotification(data) {
    const id = notificationId++;
    const duration = 5000; // 5 seconds
    const intervalTime = 50;
    const steps = duration / intervalTime;
    const decrement = 100 / steps;

    const notif = {
        id,
        street: data.street || 'Zonă Necunoscută',
        reward: data.reward || null,
        progress: 100
    };

    notifications.value.push(notif);

    // Auto-remove loop
    const interval = setInterval(() => {
        const index = notifications.value.findIndex(n => n.id === id);
        if (index !== -1) {
            notifications.value[index].progress -= decrement;
            if (notifications.value[index].progress <= 0) {
                removeNotification(id);
                clearInterval(interval);
            }
        } else {
            clearInterval(interval);
        }
    }, intervalTime);

    // Play sound if possible (optional)
    if (mp && mp.trigger) {
        // mp.trigger('playSound', 'beep'); // Example if sound system exists
    }
}

function removeNotification(id) {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index !== -1) notifications.value.splice(index, 1);
}

// Event Listeners
const onNotification = (dataJson) => {
    try {
        const data = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
        addNotification(data);
    } catch (e) {
        console.error('[FireNotification] Parse error:', e);
    }
};

onMounted(() => {
    if (mp && mp.events) {
        mp.events.add('fireman:notification', onNotification);
    }
});

onUnmounted(() => {
    if (mp && mp.events) {
        mp.events.remove('fireman:notification', onNotification);
    }
});
</script>

<style scoped>
.notification-enter-active {
    animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.notification-leave-active {
    animation: slideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideIn {
    from {
        transform: translateX(100%) scale(0.95);
        opacity: 0;
    }

    to {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
}

@keyframes slideOut {
    from {
        transform: translateX(0);
        opacity: 1;
    }

    to {
        transform: translateX(100%);
        opacity: 0;
    }
}
</style>
