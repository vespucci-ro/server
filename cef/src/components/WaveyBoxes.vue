<template>
  <div class="wave-box" :style="boxStyles">
    <!--
      SEAMLESS LOOP TECHNIQUE:
      Each wave layer is its own absolutely-positioned div (wave-track).
      Inside it sits an SVG that is exactly 200% the box width (= 2 tiles).
      The wave path fills that 2-tile SVG, where tile 2 is an EXACT repeat of tile 1
      (guaranteed by whole-integer harmonics summed over one tile period).
      We animate the track's `left` from 0% → -100% (= one full tile shift).
      When it reaches -100% it snaps back to 0% — which looks identical because
      tile 2 is a perfect copy of tile 1. Zero visible seam, ever.
    -->
    <div
      v-for="(w, i) in waveList"
      :key="i"
      class="wave-track"
      :style="{
        animationDuration:  w.duration,
        animationDelay:     w.delay,
        animationDirection: w.dir,
        zIndex:             i,
      }"
    >
      <svg
        class="wave-svg"
        :viewBox="`0 0 ${TILE * 2} 200`"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path :d="w.path" :fill="w.fill" />
      </svg>
    </div>

    <div class="gloss" />

    <div v-if="hasSlot" class="slot-wrapper">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { computed, useSlots } from 'vue'

// ─────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────
const TILE = 400   // one seamless tile in SVG units (viewBox width / 2)

// ─────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────
const props = defineProps({
  color:  { type: String, default: '#1ac8c8' },
  /**
   * Uniform size (width & height). Ignored for a given axis if
   * `width` or `height` is provided explicitly.
   */
  size:   { type: Number, default: 80 },
  /** Explicit width in px. Overrides `size` for the horizontal axis. */
  width:  { type: Number, default: null },
  /** Explicit height in px. Overrides `size` for the vertical axis. */
  height: { type: Number, default: null },
  radius: { type: Number, default: 16 },
  /** 0 = waves at bottom, 1 = waves at top */
  level:  { type: Number, default: 0.50 },
  /** Seconds for one full cycle of the front wave */
  speed:  { type: Number, default: 5 },
})

const slots   = useSlots()
const hasSlot = computed(() => !!slots.default)

// ─────────────────────────────────────────────────────────
// Resolved dimensions
// ─────────────────────────────────────────────────────────
const resolvedWidth  = computed(() => props.width  ?? props.size)
const resolvedHeight = computed(() => props.height ?? props.size)

// ─────────────────────────────────────────────────────────
// Color utilities
// ─────────────────────────────────────────────────────────
function parseCSSColor(css) {
  if (typeof document === 'undefined') return { r: 26, g: 200, b: 200 }
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#000'; ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return { r, g, b }
}
function lerp(a, b, t) {
  return { r: a.r+(b.r-a.r)*t, g: a.g+(b.g-a.g)*t, b: a.b+(b.b-a.b)*t }
}
function toHex({ r, g, b }, alpha = 1) {
  const cl = v => Math.max(0, Math.min(255, Math.round(v)))
  return '#' + [r,g,b].map(v=>cl(v).toString(16).padStart(2,'0')).join('')
        + cl(alpha*255).toString(16).padStart(2,'0')
}

const shades = computed(() => {
  const base = parseCSSColor(props.color)
  const BLK  = { r:0,  g:0,  b:0   }
  const WHT  = { r:255,g:255,b:255 }
  const NEAR = { r:14, g:16, b:18  }
  const bg   = lerp(lerp(base, BLK, 0.78), NEAR, 0.50)
  return {
    bg,
    darkest: toHex(lerp(base, BLK, 0.62), 0.82),
    dark:    toHex(lerp(base, BLK, 0.38), 0.88),
    base:    toHex(lerp(base, BLK, 0.08), 0.93),
    light:   toHex(lerp(base, WHT, 0.45), 0.32),
  }
})

// ─────────────────────────────────────────────────────────
// Wave path generator — irregular via summed harmonics
// ─────────────────────────────────────────────────────────
/**
 * Builds a seamlessly-tiling SVG path spanning 2 tiles (TILE*2 units wide).
 *
 * Seamlessness guarantee:
 *   y(x) = Σ  A_k · sin(2π · k · x / TILE  +  φ_k)
 *   where k is always a positive INTEGER.
 *   → y(0) === y(TILE) in both value AND all derivatives → perfect tile join.
 *   We draw tile 0…TILE then repeat the same formula for TILE…2·TILE.
 *   CSS animates left: 0 → -50% (= -TILE in SVG units), then snaps to 0.
 *
 * Irregularity: each layer receives multiple harmonics with different
 * amplitudes and random-ish phase offsets, producing a natural ocean feel.
 *
 * @param {Array}  harmonics  [{k, amp, phase}, …]  — integers k only!
 * @param {number} yBase      midline in viewBox coords
 * @param {number} res        points per tile
 */
function buildWavePath(harmonics, yBase, res = 200) {
  const BOTTOM = 200

  function y(x) {
    return yBase + harmonics.reduce((sum, h) => {
      return sum + h.amp * Math.sin(2 * Math.PI * h.k * x / TILE + h.phase)
    }, 0)
  }

  // Sample 2 tiles
  const totalPts = res * 2 + 1
  const pts = Array.from({ length: totalPts }, (_, i) => {
    const x = (i / (res * 2)) * TILE * 2
    return [x, y(x)]
  })

  // Catmull-Rom → cubic Bézier conversion for smooth curves
  function catmullToBezier(p0, p1, p2, p3, tension = 0.4) {
    return [
      [p1[0] + (p2[0] - p0[0]) * tension, p1[1] + (p2[1] - p0[1]) * tension],
      [p2[0] - (p3[0] - p1[0]) * tension, p2[1] - (p3[1] - p1[1]) * tension],
    ]
  }

  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const [cp1, cp2] = catmullToBezier(p0, p1, p2, p3)
    d += ` C ${cp1[0].toFixed(2)} ${cp1[1].toFixed(2)}, ${cp2[0].toFixed(2)} ${cp2[1].toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }

  d += ` L ${TILE * 2} ${BOTTOM} L 0 ${BOTTOM} Z`
  return d
}

// ─────────────────────────────────────────────────────────
// Wave layer definitions
// ─────────────────────────────────────────────────────────
const waveList = computed(() => {
  const yBase = 200 * (1 - props.level)
  const s     = props.shades ?? shades.value  // alias

  // Each layer: multiple integer harmonics for organic irregularity.
  // Phases are fixed (deterministic) but chosen to look natural.
  return [
    // Back layer — big slow swells
    {
      path: buildWavePath([
        { k: 1, amp: 14, phase: 0 },
        { k: 2, amp:  6, phase: 1.1 },
        { k: 3, amp:  3, phase: 2.4 },
      ], yBase + 44),
      fill:      shades.value.darkest,
      duration:  `${props.speed * 1.9}s`,
      delay:     '0s',
      dir:       'normal',
    },
    // Mid layer
    {
      path: buildWavePath([
        { k: 1, amp: 11, phase: 0.8 },
        { k: 2, amp:  7, phase: 2.0 },
        { k: 3, amp:  2, phase: 0.3 },
        { k: 5, amp:  1, phase: 1.7 },
      ], yBase + 22),
      fill:      shades.value.dark,
      duration:  `${props.speed * 1.35}s`,
      delay:     '-2.1s',
      dir:       'normal',
    },
    // Front layer — most visible
    {
      path: buildWavePath([
        { k: 1, amp:  9, phase: 1.5 },
        { k: 2, amp:  5, phase: 0.6 },
        { k: 4, amp:  3, phase: 2.9 },
        { k: 5, amp:  2, phase: 1.2 },
      ], yBase),
      fill:      shades.value.base,
      duration:  `${props.speed}s`,
      delay:     '-1.3s',
      dir:       'normal',
    },
    // Shimmer — small fast chop on top
    {
      path: buildWavePath([
        { k: 2, amp:  6, phase: 2.2 },
        { k: 3, amp:  4, phase: 0.4 },
        { k: 5, amp:  2, phase: 1.8 },
        { k: 7, amp:  1, phase: 3.1 },
      ], yBase - 24),
      fill:      shades.value.light,
      duration:  `${props.speed * 0.75}s`,
      delay:     '-3.7s',
      dir:       'reverse',
    },
  ]
})

// ─────────────────────────────────────────────────────────
// Box styles
// ─────────────────────────────────────────────────────────
const boxStyles = computed(() => ({
  width:        `${resolvedWidth.value}px`,
  height:       `${resolvedHeight.value}px`,
  borderRadius: `${props.radius}px`,
  background:   toHex(shades.value.bg),
}))
</script>

<style scoped>
/* ── Container ── */
.wave-box {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    inset 0 -3px 10px rgba(0,0,0,0.50),
    inset 0  1px  2px rgba(255,255,255,0.07),
    0 6px 20px rgba(0,0,0,0.55);
}

/*
  wave-track:
  - position: absolute, full height of the box
  - width: 200% so it holds two side-by-side SVG tiles
  - animated left: 0 → -50% of its own width = -100% of box width = -1 tile
  - step-end is NOT used; we use linear + the snap is invisible because
    tile[1] is pixel-identical to tile[0]
*/
.wave-track {
  position: absolute;
  top: 0;
  left: 0;
  width: 200%;
  height: 100%;
  animation: waveScroll linear infinite;
  will-change: transform;
}

@keyframes waveScroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

/* SVG fills its track div */
.wave-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* Gloss */
.gloss {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(255,255,255,0.09)  0%,
    rgba(255,255,255,0.02)  42%,
    transparent             56%
  );
}

/* Slot */
.slot-wrapper {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  filter: drop-shadow(0 1px 3px rgba(0,0,0,0.6));
}
</style>