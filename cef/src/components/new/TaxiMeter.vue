<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
    ratePerKm: {
        type: Number,
        default: 2.5
    },
    baseFare: {
        type: Number,
        default: 3.5
    },
    distanceKm: {
        type: Number,
        default: 0
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

// --- State ---
const distance = ref(0); // in km
const ratePerKm = ref(2.50); // Currency per km
const baseFare = ref(3.50);

// --- Computed ---
const totalFare = computed(() => {
    return (baseFare.value + (distance.value * ratePerKm.value)).toFixed(2);
});

const formattedDistance = computed(() => {
    return distance.value.toFixed(2);
});

watch(
    () => props.openNonce,
    () => {
        ratePerKm.value = Number(props.ratePerKm || 2.5);
        baseFare.value = Number(props.baseFare || 3.5);
        distance.value = 0;
    },
    { immediate: true }
);

watch(
    () => props.distanceKm,
    (dist) => {
        distance.value = Number(dist || 0);
    },
    { immediate: true }
);
</script>

<template>
    <div class="taxi-meter-container">

        <div class="meter-case">
            <div class="screw top-left"></div>
            <div class="screw top-right"></div>
            <div class="screw bottom-left"></div>
            <div class="screw bottom-right"></div>

            <div class="brand-label">
                <span class="brand-name">TAXI-TRONIC</span>
                <span class="model-num">MK-III</span>
            </div>

            <div class="display-bezel">
                <div class="lcd-screen">

                    <div class="status-row">
                        <div class="indicator active">HIRED</div>
                    </div>

                    <div class="data-grid">

                        <div class="data-group main-fare">
                            <span class="label">FARE</span>
                            <div class="digits big-digits">{{ totalFare }}</div>
                        </div>

                        <div class="info-col">
                            <div class="data-group">
                                <span class="label">RATE / KM</span>
                                <div class="digits">{{ ratePerKm.toFixed(2) }}</div>
                            </div>

                            <div class="data-group">
                                <span class="label">DIST (KM)</span>
                                <div class="digits">{{ formattedDistance }}</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    </div>
</template>

<style scoped>
/* Import Digital 7 Font for authentic LCD look */
@import url('https://fonts.cdnfonts.com/css/digital-7-mono');
@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@500;700&display=swap');

/* --- Positioning --- */
.taxi-meter-container {
    position: fixed;
    bottom: 15vh;
    right: 2rem;
    z-index: 9999;
    font-family: 'Roboto', sans-serif;
    user-select: none;
}

/* --- The Physical Case --- */
.meter-case {
    width: 380px;
    background-color: #1a1a1a;
    /* Subtle noise texture via gradient */
    background-image:
        linear-gradient(to bottom, #2a2a2a, #111),
        repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0, 0, 0, 0.1) 2px, rgba(0, 0, 0, 0.1) 4px);
    border-radius: 12px;
    padding: 20px;
    box-shadow:
        0 20px 50px rgba(0, 0, 0, 0.8),
        /* Deep drop shadow */
        inset 0 1px 1px rgba(255, 255, 255, 0.1),
        /* Top highlight */
        inset 0 -2px 5px rgba(0, 0, 0, 0.5);
    /* Bottom shading */
    border: 2px solid #000;
    position: relative;
}

/* --- Screws --- */
.screw {
    position: absolute;
    width: 8px;
    height: 8px;
    background: radial-gradient(circle, #555, #222);
    border-radius: 50%;
    box-shadow: inset 1px 1px 1px rgba(0, 0, 0, 0.8);
}

.screw::after {
    /* Screw head slot */
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 60%;
    height: 1px;
    background: #111;
    transform: translate(-50%, -50%) rotate(45deg);
}

.top-left {
    top: 8px;
    left: 8px;
}

.top-right {
    top: 8px;
    right: 8px;
}

.bottom-left {
    bottom: 8px;
    left: 8px;
}

.bottom-right {
    bottom: 8px;
    right: 8px;
}

/* --- Branding --- */
.brand-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    padding: 0 5px;
    color: #888;
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.brand-name {
    font-weight: 700;
    color: #aaa;
}

/* --- The Display Bezel (Recessed Area) --- */
.display-bezel {
    background: #000;
    padding: 10px;
    border-radius: 6px;
    border-bottom: 2px solid #333;
    border-right: 2px solid #333;
    border-top: 2px solid #000;
    border-left: 2px solid #000;
    box-shadow: inset 0 0 15px rgba(0, 0, 0, 1);
    /* Deep inner shadow */
}

/* --- The LCD Screen --- */
.lcd-screen {
    background-color: #101210;
    /* Very dark green/black */
    /* Subtle grid pattern for pixel look */
    background-image: linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
    background-size: 4px 4px;
    padding: 10px;
    border-radius: 2px;
    color: rgba(255, 60, 0, 0.2);
    /* Ghost segments color */
}

/* --- Status Indicators --- */
.status-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
    border-bottom: 1px solid #222;
    padding-bottom: 5px;
}

.indicator {
    font-size: 0.7rem;
    font-weight: bold;
    color: #333;
    /* Off state */
    background: #000;
    padding: 2px 6px;
    border-radius: 2px;
    transition: all 0.2s;
    text-shadow: none;
}

.indicator.active {
    color: #ff3c00;
    /* Red LED color */
    text-shadow: 0 0 5px #ff3c00;
}

/* --- Data Grid Layout --- */
.data-grid {
    display: flex;
    gap: 15px;
}

.main-fare {
    flex: 1.5;
    background: rgba(20, 20, 20, 0.5);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-end;
    padding-right: 10px;
    border: 1px solid #222;
}

.info-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.data-group {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}

/* --- Typography & Digits --- */
.label {
    font-family: 'Roboto', sans-serif;
    font-size: 0.6rem;
    color: #666;
    margin-bottom: -2px;
}

.digits {
    font-family: 'Digital-7 Mono', monospace;
    color: #ff3c00;
    /* Amber/Red LED */
    text-shadow: 0 0 4px rgba(255, 60, 0, 0.6);
    line-height: 1;
    font-size: 1.5rem;
    letter-spacing: 2px;
}

.big-digits {
    font-size: 3.5rem;
    letter-spacing: 4px;
}

/* --- Physical Buttons --- */
.controls {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    gap: 10px;
}

.btn {
    flex: 1;
    border: none;
    font-family: 'Roboto', sans-serif;
    font-weight: 700;
    font-size: 0.75rem;
    padding: 12px 5px;
    border-radius: 4px;
    cursor: pointer;
    color: #ddd;
    text-shadow: 0 -1px 0 #000;

    /* Rubber button feel */
    background: linear-gradient(to bottom, #444, #333);
    box-shadow:
        0 3px 0 #111,
        /* 3D Side */
        0 5px 5px rgba(0, 0, 0, 0.4);
    /* Drop shadow */
    transition: all 0.1s;
}

.btn:active {
    transform: translateY(3px);
    box-shadow: 0 0 0 #111, inset 0 2px 5px rgba(0, 0, 0, 0.5);
}

.btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: 0 3px 0 #111;
}

.btn-action {
    background: linear-gradient(to bottom, #c0392b, #8e44ad);
    /* Reddish tint for main action */
    color: white;
}

.btn-secondary {
    background: linear-gradient(to bottom, #555, #444);
}

.btn-dummy {
    background: linear-gradient(to bottom, #333, #222);
    color: #555;
}

/* --- Media Query for Mobile --- */
@media (max-width: 500px) {
    .taxi-meter-container {
        right: 50%;
        transform: translateX(50%);
        bottom: 10px;
        width: 95%;
    }

    .meter-case {
        width: 100%;
    }
}
</style>
