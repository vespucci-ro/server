<template>
    <div v-if="!phoneData.locked" class="absolute top-0 left-0 w-full px-3 pt-12 z-50 pointer-events-none">
        <TransitionGroup name="notification">
            <div
                v-for="(notification, index) in notifications"
                :key="notification.id"
                :ref="el => setNotificationRef(notification.id, el)"
                :class="['mb-2', 'p-3', 'bg-black/80', 'backdrop-blur-xl', 'rounded-2xl', 'shadow-xl', 'pointer-events-auto', 'cursor-pointer', 'active:cursor-grabbing', !isDragging(notification.id) && 'transition-all']"
                :style="getCombinedStyle(notification.id)"
                @click="handleNotificationClick(notification)"
                @touchstart="handleTouchStart(notification.id, $event)"
                @touchmove="handleTouchMove(notification.id, $event)"
                @touchend="handleTouchEnd(notification.id)"
                @mousedown="handleTouchStart(notification.id, $event)"
                @mousemove="handleTouchMove(notification.id, $event)"
                @mouseup="handleTouchEnd(notification.id)"
                @mouseleave="handleTouchEnd(notification.id)"
            >
                <div class="flex items-start gap-3">
                    <!-- App Icon -->
                    <div
                        class="relative w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-lg shadow-lg overflow-hidden"
                        :style="{ backgroundColor: notification.color }"
                    >
                        <!-- Gradient overlay -->
                        <div class="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/30"></div>

                        <!-- Dot pattern -->
                        <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 8px 8px;"></div>

                        <!-- Icon -->
                        <i :class="notification.icon" class="relative z-10 drop-shadow-md"></i>

                        <!-- Shine effect -->
                        <div class="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-xl"></div>
                    </div>

                    <!-- Content -->
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-white font-semibold text-sm">{{ notification.appName }}</span>
                            <span class="text-gray-400 text-xs">{{ notification.timestamp }}</span>
                        </div>
                        <div class="text-white font-medium text-sm mb-1">{{ notification.title }}</div>
                        <div class="text-gray-300 text-xs line-clamp-2">{{ notification.description }}</div>
                    </div>
                </div>
            </div>
        </TransitionGroup>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { notifications, phoneData, dismissNotification, activeConversationPhone } from '../composables';

// Handle notification click
const handleNotificationClick = (notification) => {
    // Don't open app if currently dragging
    if (touchStates.value[notification.id]?.isDragging) return;

    // Open the app
    phoneData.value.currentApp = notification.app;

    // For messages, set the active conversation if available
    if (notification.app === 'messages' && notification.conversationPhone) {
        activeConversationPhone.value = notification.conversationPhone;
    }

    // Dismiss the notification
    dismissNotification(notification.id);
};

// Touch/swipe handling
const touchStates = ref({});
const notificationRefs = ref({});
const animationComplete = ref({});
const dragTransforms = ref({});

const setNotificationRef = (id, el) => {
    if (el) {
        notificationRefs.value[id] = el;
        // Mark animation as not complete initially
        if (animationComplete.value[id] === undefined) {
            animationComplete.value[id] = false;
            // Mark as complete after appear animation (0.4s)
            setTimeout(() => {
                animationComplete.value[id] = true;
            }, 400);
        }
    } else {
        delete notificationRefs.value[id];
        delete animationComplete.value[id];
        delete dragTransforms.value[id];
    }
};

const isDragging = (id) => {
    return touchStates.value[id]?.isDragging || false;
};

const getCombinedStyle = (id) => {
    const dragStyle = dragTransforms.value[id] || {};
    return dragStyle;
};

const handleTouchStart = (id, event) => {
    // Don't allow interaction until animation is complete
    if (!animationComplete.value[id]) return;

    const clientY = event.touches ? event.touches[0].clientY : event.clientY;
    touchStates.value[id] = {
        startY: clientY,
        currentY: clientY,
        isDragging: false
    };
};

const handleTouchMove = (id, event) => {
    // Don't allow interaction until animation is complete
    if (!animationComplete.value[id]) return;
    if (!touchStates.value[id]) return;

    const clientY = event.touches ? event.touches[0].clientY : event.clientY;
    const deltaY = clientY - touchStates.value[id].startY;

    // Only allow upward swipes
    if (deltaY < -5) {
        touchStates.value[id].isDragging = true;
        touchStates.value[id].currentY = clientY;

        // Fade out more aggressively as you drag up
        const opacity = Math.max(0, 1 + (deltaY / 80));
        dragTransforms.value[id] = {
            transform: `translateY(${deltaY}px)`,
            opacity: opacity
        };

        // Auto-dismiss if dragged far enough and opacity is very low
        if (opacity <= 0.1 && deltaY < -100) {
            dragTransforms.value[id] = {
                transform: `translateY(-150%)`,
                opacity: 0,
                transition: 'transform 0.15s ease-out, opacity 0.15s ease-out'
            };
            setTimeout(() => {
                dismissNotification(id);
                delete dragTransforms.value[id];
            }, 160);
            delete touchStates.value[id];
        }
    }
};

const handleTouchEnd = (id) => {
    if (!touchStates.value[id]) return;

    const state = touchStates.value[id];
    const deltaY = state.currentY - state.startY;

    // If swiped up more than 50px OR opacity is very low, dismiss
    const currentOpacity = Math.max(0, 1 + (deltaY / 80));
    if ((deltaY < -50 || currentOpacity <= 0.2) && state.isDragging) {
        // Keep current dragged position and animate from there
        dragTransforms.value[id] = {
            transform: `translateY(${deltaY}px)`,
            opacity: currentOpacity,
            transition: 'none'
        };

        // Then animate to fully off-screen
        requestAnimationFrame(() => {
            dragTransforms.value[id] = {
                transform: `translateY(-150%)`,
                opacity: 0,
                transition: 'transform 0.15s ease-out, opacity 0.15s ease-out'
            };
        });

        setTimeout(() => {
            dismissNotification(id);
            // Don't delete dragTransforms here - let it persist through dismissal
            setTimeout(() => {
                delete dragTransforms.value[id];
            }, 100);
        }, 160);
    } else if (state.isDragging) {
        // Reset position with animation
        dragTransforms.value[id] = {
            transform: 'translateY(0)',
            opacity: 1,
            transition: 'transform 0.3s ease-out, opacity 0.3s ease-out'
        };
        // Clear drag transform after animation
        setTimeout(() => {
            delete dragTransforms.value[id];
        }, 300);
    }

    delete touchStates.value[id];
};


</script>

<style scoped>
.notification-enter-active {
    animation: slideDown 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.notification-leave-active {
    animation: slideUp 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-100%);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes slideUp {
    from {
        opacity: 1;
        transform: translateY(0);
    }
    to {
        opacity: 0;
        transform: translateY(-20px);
    }
}
</style>
