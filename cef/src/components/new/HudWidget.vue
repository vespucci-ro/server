<template>
  <div class="hud-widget !hidden">
    <div class="weather-panel">

      <div class="sky-layers">
        <div class="sky night" :class="{ active: currentPeriod === 'night' }"></div>
        <div class="sky sunrise" :class="{ active: currentPeriod === 'sunrise' }"></div>
        <div class="sky day" :class="{ active: currentPeriod === 'day' }"></div>
        <div class="sky sunset" :class="{ active: currentPeriod === 'sunset' }"></div>
        <div class="sky overcast" :class="{ active: isOvercast || currentWeatherCategory === 'fog' }"></div>
      </div>

      <div class="bg-effects">
        <div class="stars" v-if="currentPeriod === 'night' && !isOvercast"></div>
        <div class="shooting-stars" v-if="currentPeriod === 'night' && currentWeatherCategory === 'clear'">
          <i v-for="n in 2" :key="'ss' + n"
            :style="{ '--delay': Math.random() * 5 + 's', '--top': Math.random() * 30 + '%' }"></i>
        </div>

        <div class="trees"></div>

        <div class="precipitation rain" v-if="currentWeatherCategory === 'rain' || weather === 'THUNDER'">
          <i v-for="n in 12" :key="'r' + n"
            :style="{ '--delay': Math.random() + 's', '--x': Math.random() * 100 + '%' }"></i>
        </div>

        <div class="precipitation snow" v-if="currentWeatherCategory === 'snow'">
          <i v-for="n in 18" :key="'s' + n"
            :style="{ '--delay': Math.random() * 2 + 's', '--x': Math.random() * 100 + '%', '--duration': (Math.random() * 2 + 2.5) + 's' }"></i>
        </div>

        <div class="fog-container" v-if="currentWeatherCategory === 'fog'">
          <div class="fog-layer layer-1"></div>
          <div class="fog-layer layer-2"></div>
        </div>

        <div class="lightning" v-if="weather.toUpperCase() === 'THUNDER'"></div>
      </div>

      <div class="weather-icon-container">
        <div class="icon moon" v-if="currentWeatherCategory === 'clear' && currentPeriod === 'night'"></div>
        <div class="icon sun" v-if="currentWeatherCategory === 'clear' && currentPeriod === 'day'">
          <div class="sun-rays"></div>
        </div>
        <div class="icon sun sunrise-sun"
          v-if="currentWeatherCategory === 'clear' && (currentPeriod === 'sunrise' || currentPeriod === 'sunset')">
        </div>
        <div class="icon cloud" v-if="currentWeatherCategory === 'clouds' || isOvercast">
          <div class="cloud-puff p1"></div>
          <div class="cloud-puff p2"></div>
        </div>
      </div>

      <div class="time-container">
        <span class="period">{{ currentPeriod.toUpperCase() }}</span>
        <span class="time">{{ time }}</span>
      </div>

    </div>

    <div class="nav-panel">
      <div class="nav-info">
        <span class="distance">{{ distance }}</span>
        <span class="street">{{ street }}</span>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>

      <div class="nav-button">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 7.5L4 14.5L5.5 16L12 10.5L18.5 16L20 14.5L12 7.5Z" fill="#3D85F0" transform="translate(0, 3)" />
          <path d="M12 7.5L4 14.5L5.5 16L12 10.5L18.5 16L20 14.5L12 7.5Z" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  time: { type: String, default: '12:00' },
  weather: { type: String, default: 'CLEAR' },
  street: { type: String, default: 'Unknown' },
  distance: { type: String, default: '0KM' },
  progress: { type: Number, default: 0 }
});

// Expanded time periods for smoother visual transitions
const currentPeriod = computed(() => {
  const [hours] = props.time.split(':').map(Number);
  if (hours >= 5 && hours < 8) return 'sunrise';
  if (hours >= 8 && hours < 18) return 'day';
  if (hours >= 18 && hours < 21) return 'sunset';
  return 'night';
});

const currentWeatherCategory = computed(() => {
  const w = props.weather.toUpperCase();
  if (['EXTRASUNNY', 'CLEAR'].includes(w)) return 'clear';
  if (['RAIN', 'THUNDER', 'CLEARING'].includes(w)) return 'rain';
  if (['SNOW', 'BLIZZARD', 'SNOWLIGHT', 'XMAS'].includes(w)) return 'snow';
  if (['CLOUDS', 'SMOG', 'OVERCAST'].includes(w)) return 'clouds';
  if (['FOGGY', 'NEUTRAL'].includes(w)) return 'fog';
  return 'clear';
});

const isOvercast = computed(() => {
  return ['RAIN', 'THUNDER', 'SNOW', 'BLIZZARD', 'OVERCAST', 'FOGGY', 'SMOG'].includes(props.weather.toUpperCase());
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;800&display=swap');

.hud-widget {
  position: fixed;
  bottom: 20vh;
  left: 25px;
  display: flex;
  height: 54px;
  width: 280px;
  border-radius: 12px;
  background-color: #0A0A0C;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  font-family: 'Montserrat', sans-serif;
  overflow: hidden;
  user-select: none;
  min-width: 280px;
  /* Ensure it doesn't shrink below base width if container allows */
}

/* --- Left Panel (Weather) --- */
.weather-panel {
  position: relative;
  flex: 0 0 35%;
  /* Reduced from 38% to give more room to navigation */
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 10px;
  border-right: 1px solid rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

/* --- Smooth Sky Layers --- */
.sky-layers {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
}

.sky {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0;
  transition: opacity 2s ease-in-out;
  /* Smooth transition when changing time */
}

.sky.active {
  opacity: 1;
}

.sky.night {
  background: linear-gradient(180deg, #15161A 0%, #0E0F12 100%);
}

.sky.sunrise {
  background: linear-gradient(180deg, #4A5568 0%, #ED8936 100%);
}

.sky.day {
  background: linear-gradient(180deg, #244169 0%, #4299E1 100%);
}

.sky.sunset {
  background: linear-gradient(180deg, #2D3748 0%, #9F7AEA 100%);
}

.sky.overcast {
  background: linear-gradient(180deg, rgba(44, 48, 58, 0.85) 0%, rgba(26, 28, 35, 0.95) 100%);
  z-index: 1;
  /* Renders over the active time-of-day sky */
}

/* --- Background Effects --- */
.bg-effects {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  pointer-events: none;
}

.stars {
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(1px 1px at 20% 30%, rgba(255, 255, 255, 0.8), rgba(0, 0, 0, 0)),
    radial-gradient(1.5px 1.5px at 50% 10%, rgba(255, 255, 255, 0.6), rgba(0, 0, 0, 0)),
    radial-gradient(1px 1px at 80% 40%, rgba(255, 255, 255, 0.9), rgba(0, 0, 0, 0));
  opacity: 0.7;
  animation: twinkle 4s infinite alternate;
}

@keyframes twinkle {
  0% {
    opacity: 0.5;
  }

  100% {
    opacity: 0.9;
  }
}

.shooting-stars i {
  position: absolute;
  width: 25px;
  height: 1px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 1), transparent);
  top: var(--top);
  left: -30px;
  transform: rotate(-35deg);
  opacity: 0;
  animation: shoot 8s infinite;
  animation-delay: var(--delay);
}

@keyframes shoot {
  0% {
    transform: translateX(0) translateY(0) rotate(-35deg);
    opacity: 1;
  }

  10% {
    transform: translateX(120px) translateY(80px) rotate(-35deg);
    opacity: 0;
  }

  100% {
    opacity: 0;
  }
}

.trees {
  position: absolute;
  bottom: 0;
  left: -10px;
  width: 120%;
  height: 35px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 40' preserveAspectRatio='none'%3E%3Cpath d='M10,40 L15,25 L12,25 L20,10 L28,25 L25,25 L30,40 Z M35,40 L40,20 L37,20 L45,5 L53,20 L50,20 L55,40 Z M65,40 L70,28 L67,28 L75,15 L83,28 L80,28 L85,40 Z' fill='%230F1014' opacity='0.9'/%3E%3C/svg%3E");
  background-size: cover;
  background-position: bottom;
  z-index: 3;
}

/* Precipitation */
.precipitation {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 4;
}

.precipitation.rain i {
  position: absolute;
  width: 1px;
  height: 12px;
  background: rgba(255, 255, 255, 0.5);
  left: var(--x);
  top: -20px;
  animation: drop 0.6s linear infinite;
  animation-delay: var(--delay);
}

.precipitation.snow i {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.8);
  left: var(--x);
  top: -10px;
  animation: snowDrop var(--duration) ease-in-out infinite;
  animation-delay: var(--delay);
}

@keyframes drop {
  0% {
    transform: translateY(0);
    opacity: 1;
  }

  100% {
    transform: translateY(80px);
    opacity: 0;
  }
}

@keyframes snowDrop {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 1;
  }

  50% {
    transform: translateY(40px) translateX(-10px);
  }

  100% {
    transform: translateY(80px) translateX(-25px);
    opacity: 0;
  }
}

/* Layered Parallax Fog */
.fog-container {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 5;
}

.fog-layer {
  position: absolute;
  bottom: 0;
  height: 100%;
  width: 200%;
  background: linear-gradient(to top, rgba(255, 255, 255, 0.2), transparent);
}

.layer-1 {
  animation: drift 12s linear infinite;
}

.layer-2 {
  background: linear-gradient(to top, rgba(255, 255, 255, 0.1), transparent);
  animation: drift 8s linear infinite reverse;
}

@keyframes drift {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}

/* Lightning Overlay */
.lightning {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: white;
  opacity: 0;
  z-index: 6;
  animation: flash 6s infinite;
}

@keyframes flash {

  0%,
  93%,
  96%,
  100% {
    opacity: 0;
  }

  94%,
  98% {
    opacity: 0.6;
  }
}

/* --- Weather Icons --- */
.weather-icon-container {
  position: relative;
  width: 22px;
  height: 22px;
  margin-right: 6px;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: center;
}

.moon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #E2E2E2 0%, #8A8A8A 100%);
  box-shadow: inset -2px -2px 4px rgba(0, 0, 0, 0.5), 0 0 8px rgba(255, 255, 255, 0.2);
}

.sun {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFD000 0%, #FF7B00 100%);
  box-shadow: 0 0 12px rgba(255, 208, 0, 0.5);
  animation: sunPulse 3s infinite alternate;
}

.sunrise-sun {
  background: linear-gradient(135deg, #FF7B00 0%, #D83121 100%);
  box-shadow: 0 0 12px rgba(216, 49, 33, 0.5);
}

@keyframes sunPulse {
  0% {
    box-shadow: 0 0 8px rgba(255, 208, 0, 0.4);
    transform: scale(0.95);
  }

  100% {
    box-shadow: 0 0 16px rgba(255, 208, 0, 0.8);
    transform: scale(1.05);
  }
}

.cloud {
  position: relative;
  width: 20px;
  height: 12px;
  background: #D1D5DB;
  border-radius: 10px;
  margin-top: 6px;
  animation: float 4s ease-in-out infinite;
}

.cloud .p1,
.cloud .p2 {
  position: absolute;
  background: #D1D5DB;
  border-radius: 50%;
}

.cloud .p1 {
  width: 10px;
  height: 10px;
  top: -5px;
  left: 3px;
}

.cloud .p2 {
  width: 14px;
  height: 14px;
  top: -7px;
  right: 1px;
}

@keyframes float {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-3px);
  }
}

/* --- Time Details --- */
.time-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  z-index: 10;
  line-height: 1;
}

.period {
  font-size: 8.5px;
  font-weight: 700;
  color: #9CA3AF;
  letter-spacing: 0.5px;
  margin-bottom: 2px;
}

.time {
  font-size: 16px;
  font-weight: 800;
  color: #FFFFFF;
  letter-spacing: -0.5px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}

/* --- Right Panel (Navigation) --- */
.nav-panel {
  flex: 1;
  min-width: 0;
  /* CRITICAL: Allows panel to shrink and triggers text ellipsis */
  background-color: #050505;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px 0 10px;
  /* Slightly reduced padding */
}

.nav-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex: 1;
  padding-right: 12px;
  min-width: 0;
}

.distance {
  font-size: 10px;
  font-weight: 700;
  color: #559BFF;
  margin-bottom: 1px;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.street {
  font-size: 11px;
  font-weight: 800;
  color: #FFFFFF;
  margin-bottom: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.progress-track {
  width: 100%;
  height: 3px;
  background-color: #2A2D34;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #559BFF;
  border-radius: 2px;
  transition: width 0.3s ease;
}

.nav-button {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 6px;
  background: linear-gradient(180deg, #5E9CFF 0%, #3672D6 100%);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3), inset 0 -2px 0 rgba(0, 0, 0, 0.2), 0 4px 8px rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
}

.nav-button svg {
  width: 20px;
  height: 20px;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.3));
}
</style>