<template>
    <!--
        The component now renders its own SVG wrapper.
        The size of the SVG is dynamically calculated based on the radius and strokeWidth
        to ensure the arc is perfectly centered and visible.
    -->
    <svg :width="svgSize" :height="svgSize" :viewBox="`0 0 ${svgSize} ${svgSize}`" fill="none"
        xmlns="http://www.w3.org/2000/svg">

        <!--
            We use a single <g> that is translated to the center of the viewBox
            to correctly position the paths, which are calculated relative to (0,0).
        -->
        <g :transform="`translate(${center}, ${center})`">

            <!-- Background ring -->
            <path :d="pathD" :stroke="colorBg" :stroke-width="strokeWidth" :stroke-linecap="validatedRoundness"
                fill="none" />

            <!-- Progress bar (fill) -->
            <path ref="progressPath" :d="pathD" :stroke="colorFill" :stroke-width="strokeWidth + 0.5"
                :stroke-linecap="validatedRoundness" fill="none" :style="progressStyle" />

        </g>
    </svg>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'

const props = defineProps({
    // Configuration properties
    radius: { type: Number, required: true, default: 130 },
    arc: { type: Number, default: 360 }, // The angle of the arc in degrees
    rotate: { type: Number, default: 0 }, // Rotation offset in degrees
    baseAngle: { type: Number, default: 270 }, // Starting point for the arc calculation (e.g., 270 is straight up)

    // Style properties
    colorBg: { type: String, default: '#FFFFFF50' },
    colorFill: { type: String, default: '#11E8FF' },
    strokeWidth: { type: Number, default: 9 },
    roundness: { type: [String, Number], default: 'round' }, // Accepts 'round', 'butt', or number (treated as 'round' if truthy)

    // Data properties
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    current: { type: Number, default: 0 },
    transition: { type: String, default: 'stroke-dashoffset 0.5s ease-out' },

    // Direction: 'left' (negative offset for fill) or 'right' (positive offset for fill)
    direction: { type: String, default: 'left', validator: (v) => ['left', 'right'].includes(v) }
});

// === Dynamic Sizing and Center Calculation ===
// The center point of the circle relative to the SVG container (0,0)
const center = computed(() => props.radius + props.strokeWidth / 2);
// The total size of the SVG container (diameter + stroke width)
const svgSize = computed(() => center.value * 2);

// Validate roundness input
const validatedRoundness = computed(() => {
    const val = String(props.roundness).toLowerCase();
    if (val === 'round' || val === '1') return 'round';
    return 'butt';
});

// === ARC PATH GENERATION (Modified to be relative to (0,0) instead of (150, 141)) ===
const makeArc = (r, startAngle, endAngle) => {
    // The path is now calculated assuming the circle's center is at (0, 0) of the <g> transform.
    // This is because we translate the <g> in the template.
    const startX = r * Math.cos(startAngle)
    const startY = r * Math.sin(startAngle)
    const endX = r * Math.cos(endAngle)
    const endY = r * Math.sin(endAngle)

    const large = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0
    // sweep-flag: The original logic from your first component
    const sweep = startAngle > endAngle ? 0 : 1

    return `M ${startX} ${startY} A ${r} ${r} 0 ${large} ${sweep} ${endX} ${endY}`
}

// ProgressLib.vue
// ...
const pathD = computed(() => {
    // CRITICAL FIX: If arc is 360, slightly reduce it to allow SVG to draw a full circle path.
    const effectiveArc = props.arc >= 360 ? 359.99 : props.arc;

    // Convert to radians for Math.cos/sin
    const start = (props.baseAngle + props.rotate) * Math.PI / 180
    // Use effectiveArc
    const end = (props.baseAngle + props.rotate - effectiveArc) * Math.PI / 180
    return makeArc(props.radius, start, end)
})
// ...

// === PROGRESS TRACKING LOGIC ===
const progressPath = ref(null)
const pathLength = ref(0)

const progressFraction = computed(() => {
    const clampedCurrent = Math.max(props.min, Math.min(props.current, props.max))
    return (clampedCurrent - props.min) / (props.max - props.min)
})

const progressStyle = computed(() => {
    const length = pathLength.value
    let offset;

    if (props.direction === 'left') {
        // 'Left' (counter-clockwise fill direction from the start point)
        offset = -length * (1 - progressFraction.value)
    } else {
        // 'Right' (clockwise fill direction from the start point)
        offset = length * (1 - progressFraction.value)
    }

    return {
        strokeDasharray: `${length}px`,
        strokeDashoffset: `${offset}px`,
        transition: props.transition,
    }
})

// Function to update path length
const updatePathLength = async () => {
    await nextTick()
    if (progressPath.value) {
        // Wait one more tick if total length is still 0 (can happen with complex render loops)
        if (progressPath.value.getTotalLength() === 0) {
            await nextTick();
        }
        pathLength.value = progressPath.value.getTotalLength()
    }
}

onMounted(updatePathLength)
watch(() => [props.radius, props.arc, props.rotate, props.baseAngle], updatePathLength);
watch(() => props.strokeWidth, updatePathLength);
</script>

<style scoped>
svg path {
    will-change: stroke-dashoffset;
}
</style>
