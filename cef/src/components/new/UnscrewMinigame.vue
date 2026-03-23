<template>
  <div v-if="visible" class="game-container-transparent" @mousemove="handleMouseMove" @mouseup="stopDrag" @mouseleave="stopDrag">
    <div class="scene-center" ref="sceneRef">
      <svg class="direction-ring" viewBox="0 0 500 500" aria-hidden="true">
        <defs>
          <path id="directionArc" d="M 70 250 Q 250 40 430 250" />
        </defs>
        <text class="direction-text">
          <textPath href="#directionArc" startOffset="50%" text-anchor="middle">
            &lt; - SLABESTE | STRANGE -&gt;
          </textPath>
        </text>
      </svg>

      <div
        class="wheel-wrapper"
        :class="{ 'is-grabbing': isDragging, 'game-won': gameWon }"
        :style="{ transform: `rotate(${rotation}deg)` }"
        @mousedown.prevent="startDrag"
      >
        <img
          class="wheel-image"
          src="/assets/valvewheel.webp"
          alt="Valve wheel"
          draggable="false"
        >
      </div>

      <div class="pressure-ui">
        <div class="phase-chip">{{ phaseLabel }}</div>
        <div class="pressure-header">
          <span>PRESSURE</span>
          <span>{{ Math.round(pressure) }}%</span>
        </div>
        <div class="pressure-track">
          <div class="pressure-fill" :style="{ width: `${pressure}%` }" :class="{ warning: pressure >= 60, danger: pressure >= 85 }" />
        </div>

        <div v-if="phase === 2" class="stabilize-wrap">
          <div class="stabilize-header">
            <span>STABILIZARE</span>
            <span>{{ Math.round(phase2ProgressPercent) }}%</span>
          </div>
          <div class="stabilize-track">
            <div class="stabilize-fill" :style="{ width: `${phase2ProgressPercent}%` }" />
          </div>
        </div>

        <div class="pressure-hint">
          Viteza sigura: {{ Math.round(speedWindow.min) }} - {{ Math.round(speedWindow.max) }} deg/s
          <span v-if="teamBonusPct > 0"> • Team bonus +{{ Math.round(teamBonusPct * 100) }}%</span>
          <span v-if="emergencyRepair"> • Contract urgenta</span>
        </div>
      </div>

      <div v-if="resultText" class="result-banner" :class="resultType">
        {{ resultText }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onBeforeUnmount, onMounted, watch } from 'vue';

const props = defineProps({
  initialData: {
    type: [String, Number, Object],
    default: null
  },
  openNonce: {
    type: Number,
    default: 0
  },
  closeNonce: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;

// --- Configuration ---
const TARGET_ROTATION = -1080; // 3 Full turns to unscrew
const MAX_TIGHTEN = 30;        // Block tightening
const MIN_PLAYBACK_RATE = 0.65;
const MAX_PLAYBACK_RATE = 3.5;
const SPEED_FOR_MAX_RATE = 540; // deg/sec
const PRESSURE_GAIN_FAST = 18;
const PRESSURE_GAIN_SLOW = 22;
const PRESSURE_DECAY_STABLE = 20;
const PRESSURE_FAIL_THRESHOLD = 100;
const BASE_FAIL_CHANCE = 0.12;
const EXTRA_FAIL_FROM_PRESSURE = 0.43;
const IDLE_SLOW_TIMEOUT_MS = 220;
const PHASE2_BASE_HOLD_MS = 2400;
const PHASE3_BASE_TIGHTEN_DELTA = 180;
const PHASE3_EMERGENCY_MULTIPLIER = 0.42;

// --- State ---
const isDragging = ref(false);
const rotation = ref(45);        // Start at 45 degrees so it looks ready to turn
const totalRotation = ref(0);
const sceneRef = ref(null);
const gameWon = ref(false);
const visible = ref(false);
const activeWellId = ref(null);
const dragOffset = ref(0);
const prevMouseAngle = ref(0);
const continuousMouseAngle = ref(0);
const lastMoveTime = ref(0);
const hideTimeout = ref(null);
const pressure = ref(0);
const resultText = ref('');
const resultType = ref('');
const phase = ref(1);
const phase2HoldMs = ref(0);
const phase2RequiredHoldMs = ref(PHASE2_BASE_HOLD_MS);
const phase3StartRotation = ref(0);
const phase3TargetDelta = ref(PHASE3_BASE_TIGHTEN_DELTA);
const leakSeverity = ref('medium');
const difficultyScale = ref(1);
const windowTimeScale = ref(1);
const teamBonusPct = ref(0);
const emergencyRepair = ref(false);
const squeakAudio = new Audio('/assets/metalsqueak.mp3');
let pressureInterval = null;

const speedWindow = computed(() => {
  const center = 285;
  const halfWindow = 175 / Math.max(difficultyScale.value, 0.6);
  return {
    min: Math.max(70, center - halfWindow),
    max: Math.min(620, center + halfWindow)
  };
});

const pressureSafeBand = computed(() => {
  const halfRange = 18 / Math.max(difficultyScale.value, 0.7);
  return {
    min: 50 - halfRange,
    max: 50 + halfRange
  };
});

const phaseLabel = computed(() => {
  if (phase.value === 1) return 'Faza 1/3 • Desfiletare';
  if (phase.value === 2) return 'Faza 2/3 • Stabilizeaza presiunea';
  return 'Faza 3/3 • Strangere de siguranta';
});

const phase2ProgressPercent = computed(() => {
  if (phase2RequiredHoldMs.value <= 0) return 0;
  return Math.min(100, Math.max(0, (phase2HoldMs.value / phase2RequiredHoldMs.value) * 100));
});

squeakAudio.preload = 'auto';
squeakAudio.loop = true;
squeakAudio.playbackRate = 1;
squeakAudio.volume = 0.1;

const playSqueak = () => {
  if (squeakAudio.paused) {
    squeakAudio.play().catch(() => {});
  }
};

const pauseSqueak = () => {
  if (!squeakAudio.paused) {
    squeakAudio.pause();
  }
};

const setSqueakRateFromSpeed = (turnSpeedDegPerSec) => {
  const normalized = Math.min(Math.max(turnSpeedDegPerSec / SPEED_FOR_MAX_RATE, 0), 1);
  const playbackRate = MIN_PLAYBACK_RATE + normalized * (MAX_PLAYBACK_RATE - MIN_PLAYBACK_RATE);
  squeakAudio.playbackRate = playbackRate;
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const applyPressureFromSpeed = (turnSpeedDegPerSec, deltaSec) => {
  const minSpeed = speedWindow.value.min;
  const maxSpeed = speedWindow.value.max;

  if (turnSpeedDegPerSec < minSpeed) {
    const severity = (minSpeed - turnSpeedDegPerSec) / Math.max(minSpeed, 1);
    pressure.value += PRESSURE_GAIN_SLOW * severity * deltaSec;
  } else if (turnSpeedDegPerSec > maxSpeed) {
    const severity = (turnSpeedDegPerSec - maxSpeed) / Math.max(maxSpeed, 1);
    pressure.value += PRESSURE_GAIN_FAST * severity * deltaSec;
  } else {
    pressure.value -= PRESSURE_DECAY_STABLE * deltaSec;
  }

  pressure.value = clamp(pressure.value, 0, 100);
};

const sendResultAndClose = (success) => {
  if (hideTimeout.value) {
    clearTimeout(hideTimeout.value);
  }

  hideTimeout.value = setTimeout(() => {
    if (mp && activeWellId.value !== null) {
      mp.trigger('oilwell:minigameResult', success, activeWellId.value);
    }
    closeMinigame(false);
  }, 1200);
};

const failMinigame = (reason = 'Reparatie esuata') => {
  if (resultType.value) return;

  isDragging.value = false;
  pauseSqueak();
  resultType.value = 'fail';
  resultText.value = reason;
  sendResultAndClose(false);
};

const resetState = () => {
  isDragging.value = false;
  rotation.value = 45;
  totalRotation.value = 0;
  gameWon.value = false;
  dragOffset.value = 0;
  prevMouseAngle.value = 0;
  continuousMouseAngle.value = 0;
  lastMoveTime.value = 0;
  pressure.value = 0;
  resultText.value = '';
  resultType.value = '';
  phase.value = 1;
  phase2HoldMs.value = 0;
  phase2RequiredHoldMs.value = PHASE2_BASE_HOLD_MS;
  phase3StartRotation.value = 0;
  phase3TargetDelta.value = PHASE3_BASE_TIGHTEN_DELTA;
  leakSeverity.value = 'medium';
  difficultyScale.value = 1;
  windowTimeScale.value = 1;
  teamBonusPct.value = 0;
  emergencyRepair.value = false;
  squeakAudio.playbackRate = 1;

  if (hideTimeout.value) {
    clearTimeout(hideTimeout.value);
    hideTimeout.value = null;
  }

  pauseSqueak();
};

const closeMinigame = (emitFailure = false) => {
  const wellId = activeWellId.value;
  resetState();
  visible.value = false;
  activeWellId.value = null;

  if (emitFailure && mp && wellId !== null) {
    mp.trigger('oilwell:minigameResult', false, wellId);
  }

  emit('request-close');
};

const openMinigame = (wellInput) => {
  let payload = null;

  if (typeof wellInput === 'string') {
    try {
      payload = JSON.parse(wellInput);
    } catch {
      payload = { wellId: Number(wellInput) };
    }
  } else if (typeof wellInput === 'number') {
    payload = { wellId: Number(wellInput) };
  } else {
    payload = wellInput || { wellId: null };
  }

  activeWellId.value = Number(payload?.wellId);
  resetState();

  leakSeverity.value = String(payload?.severity || 'medium');
  difficultyScale.value = Math.max(0.8, Number(payload?.difficultyScale || 1));
  windowTimeScale.value = Math.max(0.75, Number(payload?.windowTimeScale || 1));
  teamBonusPct.value = Math.max(0, Number(payload?.teamBonusPct || 0));
  emergencyRepair.value = Boolean(payload?.emergency);

  phase2RequiredHoldMs.value = Math.round(PHASE2_BASE_HOLD_MS * windowTimeScale.value);

  const severityTightenFactor = leakSeverity.value === 'high' ? 1.08 : leakSeverity.value === 'low' ? 0.9 : 1;
  const emergencyFactor = emergencyRepair.value ? PHASE3_EMERGENCY_MULTIPLIER : 1;
  phase3TargetDelta.value = Math.round(
    clamp(
      PHASE3_BASE_TIGHTEN_DELTA * windowTimeScale.value * severityTightenFactor * emergencyFactor,
      55,
      220
    )
  );

  visible.value = true;

  if (pressureInterval) {
    clearInterval(pressureInterval);
  }

  pressureInterval = setInterval(() => {
    if (!visible.value || resultType.value) return;

    const now = performance.now();
    if (isDragging.value && now - lastMoveTime.value > IDLE_SLOW_TIMEOUT_MS) {
      applyPressureFromSpeed(0, 0.1);
      if (pressure.value >= PRESSURE_FAIL_THRESHOLD) {
        failMinigame('Presiune prea mare');
      }
      return;
    }

    if (!isDragging.value) {
      pressure.value = Math.max(0, pressure.value - 0.8);
    }

    if (phase.value === 2) {
      const inSafeBand = pressure.value >= pressureSafeBand.value.min && pressure.value <= pressureSafeBand.value.max;
      if (inSafeBand) {
        phase2HoldMs.value = Math.min(phase2RequiredHoldMs.value, phase2HoldMs.value + 100);
      } else {
        phase2HoldMs.value = Math.max(0, phase2HoldMs.value - 140);
      }

      if (phase2HoldMs.value >= phase2RequiredHoldMs.value) {
        phase.value = 3;
        phase3StartRotation.value = totalRotation.value;
      }
    }
  }, 100);
};

const handleEsc = (event) => {
  if (!visible.value) return;
  if (event.key !== 'Escape') return;
  closeMinigame(true);
};

const handleMinigameClose = () => closeMinigame(false);

watch(
  () => props.openNonce,
  () => {
    openMinigame(props.initialData);
  },
  { immediate: true }
);

watch(
  () => props.closeNonce,
  () => {
    handleMinigameClose();
  }
);

onMounted(() => {
  window.addEventListener('keydown', handleEsc);
});

// --- Logic ---
const getMouseAngle = (event) => {
  if (!sceneRef.value) return 0;
  const rect = sceneRef.value.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const radians = Math.atan2(event.clientY - centerY, event.clientX - centerX);
  return radians * (180 / Math.PI);
};

const startDrag = (event) => {
  if (gameWon.value || resultType.value) return;
  const mouseAngle = getMouseAngle(event);
  prevMouseAngle.value = mouseAngle;
  continuousMouseAngle.value = mouseAngle;
  dragOffset.value = rotation.value - mouseAngle;
  lastMoveTime.value = performance.now();
  isDragging.value = true;
  playSqueak();
};

const stopDrag = () => {
  isDragging.value = false;
  pauseSqueak();
};

const handleMouseMove = (event) => {
  if (!isDragging.value || !sceneRef.value || gameWon.value || resultType.value) return;

  const mouseAngle = getMouseAngle(event);

  let mouseDelta = mouseAngle - prevMouseAngle.value;
  if (mouseDelta > 180) mouseDelta -= 360;
  if (mouseDelta < -180) mouseDelta += 360;

  continuousMouseAngle.value += mouseDelta;
  prevMouseAngle.value = mouseAngle;

  const newRotation = continuousMouseAngle.value + dragOffset.value;
  const delta = newRotation - rotation.value;

  // Physics check (Don't allow tightening past start)
  if (totalRotation.value + delta > MAX_TIGHTEN) {
    return;
  }

  rotation.value = newRotation;
  totalRotation.value += delta;

  if (Math.abs(delta) > 0.01) {
    const now = performance.now();
    const elapsedMs = Math.max(now - lastMoveTime.value, 1);
    const elapsedSec = elapsedMs / 1000;
    const turnSpeed = Math.abs(delta) / elapsedSec;

    applyPressureFromSpeed(turnSpeed, elapsedSec);

    setSqueakRateFromSpeed(turnSpeed);
    playSqueak();
    lastMoveTime.value = now;

    if (pressure.value >= PRESSURE_FAIL_THRESHOLD) {
      failMinigame('Presiune prea mare');
      return;
    }
  }

  // Win check
  if (phase.value === 1 && totalRotation.value <= TARGET_ROTATION * windowTimeScale.value) {
    phase.value = 2;
    phase2HoldMs.value = 0;
    return;
  }

  if (phase.value === 3 && totalRotation.value >= phase3StartRotation.value + phase3TargetDelta.value) {
    isDragging.value = false;
    pauseSqueak();

    const failChance = clamp((BASE_FAIL_CHANCE + (pressure.value / 100) * EXTRA_FAIL_FROM_PRESSURE) * difficultyScale.value, 0.08, 0.82);
    if (Math.random() < failChance) {
      failMinigame('Supapa a cedat la finalizare');
      return;
    }

    gameWon.value = true;
    resultType.value = 'success';
    resultText.value = 'Reparatie reusita';
    sendResultAndClose(true);
  }
};

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEsc);

  if (hideTimeout.value) {
    clearTimeout(hideTimeout.value);
  }

  if (pressureInterval) {
    clearInterval(pressureInterval);
    pressureInterval = null;
  }

  pauseSqueak();
  squeakAudio.src = '';
});
</script>

<style scoped>
.game-container-transparent {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  user-select: none;
}

.scene-center {
  width: 500px;
  height: 500px;
  position: relative;
  pointer-events: none;
}

.direction-ring {
  display: none;
  position: absolute;
  inset: 0;
  margin-top: -100px;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}

.direction-text {
  fill: rgba(255, 255, 255, 0.9);
  font-size: 22px;
  font-weight: 700;
  font-family: 'Montserrat', sans-serif;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.wheel-wrapper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: auto;
  z-index: 1;
  transform-origin: 50% 50%;
  cursor: grab;
  transition: transform 0.05s linear, opacity 0.5s ease;
  filter: drop-shadow(0 15px 30px rgba(0,0,0,0.4));
}

.wheel-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

.wheel-wrapper.is-grabbing {
  cursor: grabbing;
}

.pressure-ui {
  position: absolute;
  left: 50%;
  bottom: -64px;
  transform: translateX(-50%);
  width: 360px;
  z-index: 3;
  pointer-events: none;
}

.pressure-header {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.95);
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 6px;
  letter-spacing: 0.8px;
}

.phase-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
  background: rgba(255, 50, 81, 0.22);
  color: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.25);
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
}

.pressure-track {
  width: 100%;
  height: 12px;
  border-radius: 999px;
  background: rgba(15, 15, 15, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.18);
  overflow: hidden;
}

.pressure-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #44d67c 0%, #8de24a 100%);
  transition: width 0.1s linear, background 0.15s ease;
}

.pressure-fill.warning {
  background: linear-gradient(90deg, #f2b94b 0%, #ff9f43 100%);
}

.pressure-fill.danger {
  background: linear-gradient(90deg, #ff6b6b 0%, #ff3251 100%);
}

.pressure-hint {
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.85);
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  letter-spacing: 0.2px;
  text-align: center;
}

.stabilize-wrap {
  margin-top: 8px;
}

.stabilize-header {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.9);
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stabilize-track {
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: rgba(12, 12, 12, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.16);
  overflow: hidden;
}

.stabilize-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #5fc0ff 0%, #3a8dff 100%);
  transition: width 0.1s linear;
}

.result-banner {
  position: absolute;
  left: 50%;
  top: -34px;
  transform: translateX(-50%);
  z-index: 4;
  font-family: 'Montserrat', sans-serif;
  font-weight: 800;
  font-size: 24px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
}

.result-banner.success {
  color: #6ced88;
}

.result-banner.fail {
  color: #ff5c5c;
}

.game-won {
  opacity: 0;
  pointer-events: none;
}
</style>
