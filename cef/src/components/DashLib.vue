<template>
  <div
    class="relative flex items-center justify-center select-none"
    :style="{ width: pxToVh(size), height: pxToVh(size) }"
  >

    <div
      v-for="(tick, i) in ticks"
      :key="i"
      class="absolute top-1/2 left-1/2 transition-all duration-300 ease-out"
      :class="[tickClass, tick.active && enableProgressColor ? activeClass : inactiveClass]"
      :style="{
        width: pxToVh(tickWidth),
        height: pxToVh(tickHeight),
        backgroundColor: getTickColor(tick),
        boxShadow: shouldGlow(tick) ? `0 0 ${pxToVh(10)} ${getTickColor(tick)}` : 'none',
        transform: `translate(-50%, -50%) rotate(${tick.rotation}deg) translateY(-${pxToVh(radius)})`
      }"
    ></div>

    <div v-if="showLabels" class="absolute inset-0 pointer-events-none">
      <div
        v-for="(label, i) in labels"
        :key="`lbl-${i}`"
        class="absolute top-1/2 left-1/2 flex items-center justify-center"
        :class="labelClass"
        :style="{
          width: '0px',
          height: '0px',
          color: label.active && enableProgressColor ? colorFill : colorText,
          opacity: getLabelOpacity(label),
          transform: `rotate(${label.rotation}deg) translateY(-${pxToVh(radius + labelDistance)}) rotate(${-label.rotation}deg)`
        }"
      >
        <span class="whitespace-nowrap">{{ label.formattedValue }}</span>
      </div>
    </div>

    <div
      v-if="showPointer"
      class="absolute top-1/2 left-1/2 flex items-center justify-center pointer-events-none"
      :style="{
        width: '0px',
        height: '0px',
        transform: `rotate(${pointerRotation - 90}deg)`,
        transition: 'transform 0.1s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      }"
    >
      <div
        class="absolute top-1/2"
        :style="{
          left: pxToVh(pointerInnerRadius),
          width: pointerLength
            ? pxToVh(pointerLength)
            : pxToVh((pointerOuterRadius || radius) - pointerInnerRadius),
          height: pxToVh(pointerStrokeWidth),
          backgroundColor: colorFill,
          transform: 'translateY(-50%)',
          transformOrigin: 'left center'
        }"
      >
        <div
            class="absolute right-0 top-1/2 -translate-y-1/2 rounded-full"
            :style="{
                width: pxToVh(pointerStrokeWidth * 3),
                height: pxToVh(pointerStrokeWidth * 3),
                backgroundColor: colorFill,
                boxShadow: `0 0 ${pxToVh(10)} ${colorFill}`
            }"
        ></div>
      </div>
    </div>

    <div class="relative z-10">
      <slot :value="Math.round(current)"></slot>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'

// --- HELPER FUNCTION ---
// Converts standard 1080p pixel values to purely dynamic vh units
const pxToVh = (px) => `${(px / 1080) * 100}vh`;

const props = defineProps({
  // === CONFIGURATION ===
  // You can safely pass normal pixel values here again!
  radius: { type: Number, default: 120 },
  arc: { type: Number, default: 280 },
  baseAngle: { type: Number, default: 0 },

  // === DATA ===
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  current: { type: Number, default: 50 },

  // === TICKS ===
  dashCount: { type: Number, default: 30 },
  tickWidth: { type: Number, default: 12 },
  tickHeight: { type: Number, default: 3 },
  tickClass: { type: String, default: 'rounded-full' },
  activeClass: { type: String, default: '' },
  inactiveClass: { type: String, default: '' },

  // === STYLING ===
  colorFill: { type: String, default: '#ff0048' },
  colorBg: { type: String, default: 'rgba(255, 255, 255, 0.2)' },
  colorText: { type: String, default: '#ffffff' },
  glow: { type: Boolean, default: true },

  // === COLOR LOGIC ===
  enableProgressColor: { type: Boolean, default: true },
  redlineCount: { type: Number, default: 0 },
  colorRedline: { type: String, default: '#ea580c' },

  // === LABELS ===
  showLabels: { type: Boolean, default: false },
  labelDistance: { type: Number, default: 25 },
  labelInterval: { type: Number, default: 5 },
  labelClass: { type: String, default: 'text-xs font-bold' },
  labelPrecision: { type: Number, default: 0 },

  // === POINTER ===
  showPointer: { type: Boolean, default: false },
  pointerInnerRadius: { type: Number, default: 0 },
  pointerOuterRadius: { type: Number, default: null },
  pointerLength: { type: Number, default: null },
  pointerStrokeWidth: { type: Number, default: 2 },
});

// Size calculation kept in standard numbers, then converted in template
const size = computed(() => (props.radius + Math.max(0, props.labelDistance) + 40) * 2);

const progress = computed(() => {
  const clamped = Math.max(props.min, Math.min(props.current, props.max));
  return (clamped - props.min) / (props.max - props.min);
});

const ticks = computed(() => {
  const result = [];
  const count = props.dashCount;
  const startAngle = props.baseAngle - (props.arc / 2);
  const step = props.arc >= 360 ? (props.arc / count) : (props.arc / (count - 1));
  const activeCount = Math.round(progress.value * (count - 1));

  for (let i = 0; i < count; i++) {
    const isActive = i <= activeCount;
    const isRedline = i >= (count - props.redlineCount);
    result.push({ index: i, rotation: startAngle + (i * step), active: isActive, isRedline: isRedline });
  }
  return result;
});

const getTickColor = (tick) => {
  if (tick.active && props.enableProgressColor) return props.colorFill;
  if (tick.isRedline) return props.colorRedline;
  return props.colorBg;
};

const shouldGlow = (tick) => {
  if (!props.glow) return false;
  if (tick.active && props.enableProgressColor) return true;
  if (tick.isRedline) return true;
  return false;
};

// === LABEL LOGIC ===
const labels = computed(() => {
  if (!props.showLabels) return [];
  const result = [];
  const count = props.dashCount;
  const startAngle = props.baseAngle - (props.arc / 2);
  const step = props.arc >= 360 ? (props.arc / count) : (props.arc / (count - 1));

  for (let i = 0; i < count; i++) {
    if (i % props.labelInterval === 0) {
        const fraction = props.arc >= 360 ? (i / count) : (i / (count - 1));
        const rawVal = props.min + (fraction * (props.max - props.min));
        const formattedValue = rawVal.toFixed(props.labelPrecision);
        const rotation = startAngle + (i * step);

        result.push({
            formattedValue,
            rotation,
            fraction,
            active: fraction <= progress.value
        })
    }
  }
  return result;
});

const pointerRotation = computed(() => {
  const startAngle = props.baseAngle - (props.arc / 2);
  return startAngle + (progress.value * props.arc);
});

const getLabelOpacity = (label) => {
  if (!props.enableProgressColor) return 0.6;
  const labelFraction = label.fraction;
  if (progress.value < labelFraction - 0.05) return 0.3;
  if (progress.value >= labelFraction) return 1;
  const distance = (labelFraction - progress.value) / 0.05; 
  return 0.3 + (0.7 * (1 - distance)); 
};
</script>

<style scoped>
.rounded-full { border-radius: 9999px; }
.transition-all { transition-property: all; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 300ms; }
</style>