<template>

  <div class="notification-system-wrapper ">
    <TransitionGroup name="notif-list" tag="div" class="notification-container">
      <div v-for="notif in activeNotifications" :key="notif.id" class="notif-card "
        :class="['theme-' + notif.theme, 'layout-' + notif.layout]" :style="{ '--duration': notif.duration + 'ms' }">
        <template v-if="notif.layout === 'standard' || notif.layout === 'action'">
          <div class="hex-icon-container">
            <svg class="hex-bg" viewBox="0 0 48 54" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 2.5L44.5 14.5V39.5L24 51.5L3.5 39.5V14.5L24 2.5Z" stroke="var(--theme-color)"
                stroke-width="3" fill="var(--theme-hex-bg)" />
            </svg>
            <i :class="notif.icon" class="icon-inner"></i>
          </div>
          <div class="text-content">
            <h4 class="title">{{ notif.title }}</h4>

            <p v-if="notif.layout === 'standard'" class="desc">{{ notif.text }}</p>

            <p v-else-if="notif.layout === 'action'" class="desc action-desc">
              <kbd class="key-bind">{{ notif.actionKey }}</kbd> {{ notif.text }}
            </p>
          </div>
        </template>

        <template v-else-if="notif.layout === 'progress'">
          <div class="progress-header">
            <div class="text-content">
              <h4 class="title">{{ notif.title }}</h4>
              <p class="desc">{{ notif.text }}</p>
            </div>
            <i :class="notif.icon" class="corner-icon"></i>
          </div>
          <div class="progress-track">
            <div class="progress-fill"></div>
          </div>
        </template>

      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const activeNotifications = ref([]);
let notifIdCounter = 0;

const normalizeNotificationType = (rawType) => {
  const normalized = String(rawType || '').trim().toLowerCase();

  const infoAliases = ['info', 'information', 'informaton', 'informative', 'infomation'];
  const successAliases = ['success', 'succes', 'ok', 'done'];
  const warningAliases = ['warning', 'warn', 'attention', 'avertizare'];
  const errorAliases = ['error', 'err', 'fail', 'failed'];

  if (successAliases.includes(normalized)) return 'success';
  if (warningAliases.includes(normalized)) return 'warning';
  if (errorAliases.includes(normalized)) return 'error';
  if (infoAliases.includes(normalized)) return 'info';

  return 'info';
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'success':
      return 'fa-solid fa-check';
    case 'error':
      return 'fa-solid fa-xmark';
    case 'warning':
      return 'fa-solid fa-exclamation';
    default:
      return 'fa-solid fa-info';
  }
};

const buildLegacyNotification = (rawType, args) => {
  const type = normalizeNotificationType(rawType);

  // Supported legacy shapes:
  // 1) (type, title, text, duration)
  // 2) (type, text, duration)
  // 3) (type, duration)
  let title = 'Notificare';
  let text = '';
  let dur = 4000;

  if (typeof args[0] === 'number') {
    // (type, duration)
    dur = args[0];
  } else if (typeof args[0] === 'string' && typeof args[1] === 'number') {
    // (type, text, duration)
    text = args[0];
    dur = args[1];
    title = type.charAt(0).toUpperCase() + type.slice(1);
  } else {
    // (type, title, text, duration)
    title = args[0] || 'Notificare';
    text = args[1] || '';
    dur = typeof args[2] === 'number' ? args[2] : 4000;
  }

  return {
    config: {
      theme: type,
      title,
      text,
      layout: 'standard',
      icon: getNotificationIcon(type)
    },
    duration: dur
  };
};

const addNotificationInternal = (config, duration = 4000) => {
  const id = notifIdCounter++;
  const safeConfig = { ...(config || {}) };
  const normalizedTheme = normalizeNotificationType(safeConfig.theme || safeConfig.type);

  const notif = {
    id,
    duration,
    ...safeConfig,
    theme: normalizedTheme,
    icon: safeConfig.icon || getNotificationIcon(normalizedTheme)
  };

  activeNotifications.value.push(notif);
  let s = new Audio('/notifsound.mp3')
  s.volume = 0.05;
  s.play();

  // Auto-remove after duration
  if (duration > 0) {
    setTimeout(() => {
      removeNotificationInternal(id);
    }, duration);
  }
};

const removeNotificationInternal = (id) => {
  activeNotifications.value = activeNotifications.value.filter(n => n.id !== id);
};

onMounted(() => {
  window.addNotification = (config, ...args) => {
    // If it's a simple legacy call (type, title, text, duration)
    if (typeof config === 'string') {
      const legacy = buildLegacyNotification(config, args);
      addNotificationInternal(legacy.config, legacy.duration);
      return;
    }

    addNotificationInternal(config, args[0] || 4000);
  };
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

.notification-system-wrapper {
  position: fixed;
  inset: 0;
  pointer-events: none;
  font-family: 'Inter', sans-serif;
  overflow: hidden;
}

/* Positioning Center-Right - Scaled down width */
.notification-container {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 250px;
  max-height: 90vh;
  z-index: 9999;
}

/* Theme Colors */
.theme-info {
  --theme-color: #0bc9a9;
  --theme-gradient-start: #162f2c;
  --theme-hex-bg: #0e2421;
}

.theme-success {
  --theme-color: #26d05f;
  --theme-gradient-start: #1b3223;
  --theme-hex-bg: #11281a;
}

.theme-warning {
  --theme-color: #f7ca18;
  --theme-gradient-start: #2e2a16;
  --theme-hex-bg: #272210;
}

.theme-error {
  --theme-color: #fc3042;
  --theme-gradient-start: #30171a;
  --theme-hex-bg: #291214;
}

/* Base Card Styles */
.notif-card {
  display: flex;
  align-items: center;
  background: linear-gradient(90deg, var(--theme-gradient-start) 0%, #161616 18%, #161616 100%);
  border: 1px solid #2a2a2a;
  border-radius: 10px;
  padding: 10px 14px;
  min-height: 56px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.8);
  pointer-events: auto;
  box-sizing: border-box;
}

.hex-icon-container {
  position: relative;
  width: 36px;
  height: 40px;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hex-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.icon-inner {
  position: relative;
  z-index: 2;
  color: var(--theme-color);
  font-size: 15px;
}

.text-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.title {
  margin: 0 0 2px 0;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.desc {
  margin: 0;
  color: #909090;
  font-size: 11px;
  font-weight: 400;
}

.action-desc {
  display: flex;
  align-items: center;
  gap: 5px;
}

.key-bind {
  background-color: #ffffff;
  color: #000000;
  font-size: 9px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 3px;
  font-family: inherit;
  text-transform: uppercase;
}

/* Layout: Progress */
.layout-progress {
  flex-direction: column;
  align-items: stretch;
  padding: 10px 14px 12px 14px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.corner-icon {
  color: var(--theme-color);
  font-size: 14px;
}

.progress-track {
  width: 100%;
  height: 4px;
  background-color: #2a2a2a;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--theme-color);
  border-radius: 4px;
  box-shadow: 0 0 8px var(--theme-color);
  animation: depleteProgress var(--duration) linear forwards;
}

@keyframes depleteProgress {
  0% {
    width: 100%;
  }

  100% {
    width: 0%;
  }
}

/* Animations */
.notif-list-enter-active,
.notif-list-leave-active {
  transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.1);
}

.notif-list-enter-from,
.notif-list-leave-to {
  opacity: 0;
  transform: translateX(40px) scale(0.95);
}

.notif-list-move {
  transition: transform 0.35s ease;
}
</style>