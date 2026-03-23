<template>
  <div class="wave-hex-outer" :style="outerStyles">
    <!--
      The hexagon is drawn as an SVG clip-path applied to a square div.
      A <clipPath> with a polygon of 6 points clips everything inside
      to a flat-top hexagon shape.
    -->
    <svg width="0" height="0" style="position:absolute">
      <defs>
        <clipPath :id="clipId" clipPathUnits="objectBoundingBox">
          <!-- Pointy-top hexagon (sharp corners at top & bottom), normalised 0–1 -->
          <polygon :points="hexPoints" />
        </clipPath>
      </defs>
    </svg>

    <!-- Clipped inner container -->
    <div class="wave-hex-inner" :style="innerStyles">

      <!-- Wave layers — same seamless technique as WaveBox -->
      <div
        v-for="(w, i) in waveList"
        :key="i"
        class="wave-track"
        :style="{
          animationDuration:  w.duration,
          animationDelay:     w.delay,
          animationDirection: w.dir,
          zIndex:             i + 1,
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

      <!-- Edge highlight: a second hex SVG drawn on top as a stroke -->
      <svg class="hex-border" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <polygon
          :points="hexPointsSvg"
          fill="none"
          :stroke="shades.edgeLight"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
        />
        <!-- Darker bottom-right stroke for depth -->
        <polygon
          :points="hexPointsSvg"
          fill="none"
          :stroke="shades.edgeDark"
          stroke-width="3"
          vector-effect="non-scaling-stroke"
          stroke-dasharray="60 100"
          stroke-dashoffset="-20"
        />
      </svg>

      <!-- Gloss sheen -->
      <div class="gloss" />

      <!-- Slot -->
      <div v-if="hasSlot" class="slot-wrapper">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, useSlots } from 'vue'

// ─────────────────────────────────────────────────────────
const TILE = 400

const props = defineProps({
  /** Primary accent color — all shades derived automatically */
  color:  { type: String, default: '#1ac8c8' },
  /** Outer bounding-box size in px (the hex fits inside this square) */
  size:   { type: Number, default: 80 },
  /** 0 = waves at bottom, 1 = waves at top */
  level:  { type: Number, default: 0.48 },
  /** Seconds for one full cycle of the front wave */
  speed:  { type: Number, default: 5 },
})

const slots   = useSlots()
const hasSlot = computed(() => !!slots.default)

// ─────────────────────────────────────────────────────────
// Unique clip-path ID (avoids collisions when multiple instances rendered)
// ─────────────────────────────────────────────────────────
const clipId = `wave-hex-clip-${Math.random().toString(36).slice(2, 8)}`

// ─────────────────────────────────────────────────────────
// Pointy-top hexagon points
// Normalised (0–1) for clipPath objectBoundingBox
// and in SVG 0–100 space for the border overlay
// ─────────────────────────────────────────────────────────
function flatHexPoints(scale = 1, cx = 0.5, cy = 0.5) {
  // Pointy-top (sharp corner at top & bottom): 90° start offset
  const r = 0.5 * scale
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * (60 * i + 90)
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
  })
}

// For CSS clipPath (objectBoundingBox, values 0–1)
const hexPoints = computed(() => {
  // slight inset so the clip doesn't cut exactly at the pixel edge
  return flatHexPoints(0.98).map(([x, y]) => `${x},${y}`).join(' ')
})

// For the SVG border overlay (viewBox 0 0 100 100)
const hexPointsSvg = computed(() => {
  return flatHexPoints(0.92, 50, 50).map(([x, y]) => `${x * 100},${y * 100}`).join(' ')
})

// ─────────────────────────────────────────────────────────
// Color utilities (identical to WaveBox)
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
       + cl(alpha * 255).toString(16).padStart(2,'0')
}

const shades = computed(() => {
  const base = parseCSSColor(props.color)
  const BLK  = { r:0,   g:0,   b:0   }
  const WHT  = { r:255, g:255, b:255 }
  const NEAR = { r:12,  g:15,  b:18  }
  const bg   = lerp(lerp(base, BLK, 0.80), NEAR, 0.55)
  return {
    bg,
    darkest:   toHex(lerp(base, BLK, 0.62), 0.82),
    dark:      toHex(lerp(base, BLK, 0.38), 0.88),
    base:      toHex(lerp(base, BLK, 0.08), 0.93),
    light:     toHex(lerp(base, WHT, 0.45), 0.30),
    // Hex border colours
    edgeLight: toHex(lerp(base, WHT, 0.30), 0.45),
    edgeDark:  toHex(lerp(base, BLK, 0.70), 0.60),
  }
})

// ─────────────────────────────────────────────────────────
// Wave path generator (identical algorithm to WaveBox)
// ─────────────────────────────────────────────────────────
function buildWavePath(harmonics, yBase, res = 200) {
  const BOTTOM = 200
  function y(x) {
    return yBase + harmonics.reduce((sum, h) =>
      sum + h.amp * Math.sin(2 * Math.PI * h.k * x / TILE + h.phase), 0)
  }
  const totalPts = res * 2 + 1
  const pts = Array.from({ length: totalPts }, (_, i) => {
    const x = (i / (res * 2)) * TILE * 2
    return [x, y(x)]
  })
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
// Wave layers
// ─────────────────────────────────────────────────────────
const waveList = computed(() => {
  const yBase = 200 * (1 - props.level)
  return [
    {
      path: buildWavePath([
        { k:1, amp:14, phase:0   },
        { k:2, amp: 6, phase:1.1 },
        { k:3, amp: 3, phase:2.4 },
      ], yBase + 44),
      fill: shades.value.darkest,
      duration: `${props.speed * 1.9}s`, delay: '0s',    dir: 'normal',
    },
    {
      path: buildWavePath([
        { k:1, amp:11, phase:0.8 },
        { k:2, amp: 7, phase:2.0 },
        { k:3, amp: 2, phase:0.3 },
        { k:5, amp: 1, phase:1.7 },
      ], yBase + 22),
      fill: shades.value.dark,
      duration: `${props.speed * 1.35}s`, delay: '-2.1s', dir: 'normal',
    },
    {
      path: buildWavePath([
        { k:1, amp: 9, phase:1.5 },
        { k:2, amp: 5, phase:0.6 },
        { k:4, amp: 3, phase:2.9 },
        { k:5, amp: 2, phase:1.2 },
      ], yBase),
      fill: shades.value.base,
      duration: `${props.speed}s`, delay: '-1.3s', dir: 'normal',
    },
    {
      path: buildWavePath([
        { k:2, amp: 6, phase:2.2 },
        { k:3, amp: 4, phase:0.4 },
        { k:5, amp: 2, phase:1.8 },
        { k:7, amp: 1, phase:3.1 },
      ], yBase - 24),
      fill: shades.value.light,
      duration: `${props.speed * 0.75}s`, delay: '-3.7s', dir: 'reverse',
    },
  ]
})

// ─────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────
const outerStyles = computed(() => ({
  width:  `${props.size}px`,
  height: `${props.size}px`,
}))

const innerStyles = computed(() => ({
  background:  toHex(shades.value.bg),
  clipPath:    `url(#${clipId})`,
  // Also set as webkit for Safari
  webkitClipPath: `url(#${clipId})`,
}))
</script>

<style scoped>
.wave-hex-outer {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  /* Drop-shadow on the outer wrapper (clip-path kills box-shadow on inner) */
  filter:
    drop-shadow(0 6px 18px rgba(0,0,0,0.55))
    drop-shadow(0 1px 3px rgba(0,0,0,0.4));
}

.wave-hex-inner {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Wave tracks (same as WaveBox) ── */
.wave-track {
  position: absolute;
  top: 0; left: 0;
  width: 200%;
  height: 100%;
  animation: waveScroll linear infinite;
  will-change: transform;
}

@keyframes waveScroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

.wave-svg {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
}

/* ── Hex border SVG overlay ── */
.hex-border {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 20;
  pointer-events: none;
}

/* ── Gloss ── */
.gloss {
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
  background: linear-gradient(
    160deg,
    rgba(255,255,255,0.12)  0%,
    rgba(255,255,255,0.04)  35%,
    transparent             55%
  );
}

/* ── Slot ── */
.slot-wrapper {
  position: relative;
  z-index: 25;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  filter: drop-shadow(0 1px 4px rgba(0,0,0,0.7));
}
</style>