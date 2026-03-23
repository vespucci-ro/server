<template>
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        <transition-group name="notification">
            <div
                v-for="notif in notifications"
                :key="notif.id"
                class="bg-[#212941] border-l-4 shadow-2xl w-[400px] overflow-hidden pointer-events-auto"
                :class="getBorderClass(notif.priority)"
            >
                <div class="p-4">
                    <div class="flex items-start justify-between mb-2">
                        <div class="flex items-center gap-2">
                            <i :class="getIconClass(notif.priority)" class="text-lg"></i>
                            <div>
                                <div class="text-white font-gilroy-bold text-sm">{{ notif.title }}</div>
                                <div class="text-white/60 text-xs font-gilroy-regular">{{ notif.officer }}</div>
                            </div>
                        </div>
                        <button @click="removeNotification(notif.id)" class="text-white/40 hover:text-white transition">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                    <div class="text-white/80 text-sm font-gilroy-regular mb-2">{{ notif.message }}</div>
                    <div class="flex items-center justify-between">
                        <div class="text-white/40 text-xs font-gilroy-regular">
                            <i class="fa-solid fa-clock mr-1"></i>
                            {{ formatTime(notif.time) }}
                        </div>
                        <button
                            v-if="notif.hasLocation"
                            @click="openLocation(notif)"
                            class="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-3 py-1 text-xs font-gilroy-bold transition uppercase"
                        >
                            <i class="fa-solid fa-map-marker-alt mr-1"></i>
                            Vezi Locație
                        </button>
                    </div>
                </div>
                <!-- Progress bar -->
                <div class="h-1 bg-[#171d2f] overflow-hidden">
                    <div
                        class="h-full transition-all duration-[10000ms] ease-linear"
                        :class="getProgressClass(notif.priority)"
                        :style="{ width: notif.progress + '%' }"
                    ></div>
                </div>
            </div>
        </transition-group>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const mp = window.mp;

const notifications = ref([]);
let notificationId = 0;

function addNotification(data) {
    const id = notificationId++;
    const notif = {
        id,
        title: data.title || 'Notificare',
        message: data.message || '',
        officer: data.officer || 'Sistem',
        priority: data.priority || 'LOW',
        time: Date.now(),
        hasLocation: data.hasLocation || false,
        location: data.location || null,
        progress: 100
    };

    notifications.value.push(notif);

    // Auto-remove after 5 seconds
    const interval = setInterval(() => {
        const notification = notifications.value.find(n => n.id === id);
        if (notification) {
            notification.progress -= 1; // 100 / 100 steps = 1% per 100ms
            if (notification.progress <= 0) {
                removeNotification(id);
                clearInterval(interval);
            }
        }
    }, 100);

    // Play sound
    playNotificationSound(data.priority);
}

function removeNotification(id) {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index !== -1) {
        notifications.value.splice(index, 1);
    }
}

function openLocation(notif) {
    if (mp && mp.events) {
        mp.events.call('mdt:backup:openLocation', JSON.stringify({
            x: notif.location.x,
            y: notif.location.y,
            z: notif.location.z,
            officer: notif.officer,
            code: notif.title
        }));
    }
    removeNotification(notif.id);
}

function getBorderClass(priority) {
    const classes = {
        'URGENT': 'border-red-500',
        'HIGH': 'border-orange-500',
        'MEDIUM': 'border-yellow-500',
        'LOW': 'border-green-500'
    };
    return classes[priority] || 'border-blue-500';
}

function getProgressClass(priority) {
    const classes = {
        'URGENT': 'bg-red-500',
        'HIGH': 'bg-orange-500',
        'MEDIUM': 'bg-yellow-500',
        'LOW': 'bg-green-500'
    };
    return classes[priority] || 'bg-blue-500';
}

function getIconClass(priority) {
    const classes = {
        'URGENT': 'fa-solid fa-circle-exclamation text-red-400',
        'HIGH': 'fa-solid fa-bell text-orange-400',
        'MEDIUM': 'fa-solid fa-info-circle text-yellow-400',
        'LOW': 'fa-solid fa-check-circle text-green-400'
    };
    return classes[priority] || 'fa-solid fa-bell text-blue-400';
}

function formatTime(timestamp) {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);
    if (diff < 60) return 'acum';
    const mins = Math.floor(diff / 60);
    return `${mins}m în urmă`;
}

function playNotificationSound(priority) {
    // You can add custom sounds here
    if (priority === 'URGENT') {
        // Play urgent sound
    }
}

onMounted(() => {
    if (mp && mp.events) {
        mp.events.add('mdt:notification:add', (dataJson) => {
            try {
                const data = JSON.parse(dataJson);
                addNotification(data);
            } catch (e) {
                console.error('[MDT Notification] Parse error:', e);
            }
        });
    }
});

onUnmounted(() => {
    if (mp && mp.events) {
        mp.events.remove('mdt:notification:add');
    }
});

defineExpose({
    addNotification
});
</script>

<style scoped>
.notification-enter-active {
    animation: slideIn 0.3s ease-out;
}

.notification-leave-active {
    animation: slideOut 0.3s ease-in;
}

@keyframes slideIn {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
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
