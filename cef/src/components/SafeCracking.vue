<template>
    <div id="game-root">
        <div class="safe-wrapper">

            <!-- HUD -->
            <div class="hud">
                <div>
                    <div class="hud-label">Elapsed</div>
                    <div class="timer-display" :class="{ warn: timeLeft <= 20 && timeLeft > 10, dead: timeLeft <= 10 }">
                        {{ formattedTime }}
                    </div>
                </div>
                <div style="text-align:right">
                    <div class="hud-label">System</div>
                    <div class="status-led">
                        <div class="led-dot" :class="{ active: gameState !== 'lost', fail: gameState === 'lost' }">
                        </div>
                        <span class="sys-status" :class="gameState">{{ statusLabel }}</span>
                    </div>
                </div>
            </div>

            <!-- Safe Body -->
            <div class="safe-body">
                <div class="bolt bolt-tl"></div>
                <div class="bolt bolt-tr"></div>
                <div class="bolt bolt-bl"></div>
                <div class="bolt bolt-br"></div>
                <div class="hinge hinge-top"></div>
                <div class="hinge hinge-bot"></div>
                <div class="handle-bar">
                    <div class="handle-grip"></div>
                </div>

                <!-- Door Plate -->
                <div class="door-plate">
                    <div class="brand-strip">VAULTEC S-7</div>

                    <!-- Dial Assembly -->
                    <div class="dial-assembly" ref="assemblyRef" @mousedown="startDrag" @touchstart.prevent="startDrag">
                        <div class="dial-bezel">
                            <canvas ref="tickCanvas" width="220" height="220"></canvas>
                        </div>
                        <div class="pointer-arrow"></div>
                        <div class="dial-face" :style="{ transform: `rotate(${rotation}deg)` }">
                            <div class="dial-etch"></div>
                            <div class="dial-etch2"></div>
                            <div class="dial-notch"></div>
                            <div class="dial-knob">
                                <div class="dial-knob-inner"></div>
                            </div>
                        </div>
                        <div class="value-badge">{{ currentVal.toString().padStart(2, '0') }}</div>
                    </div>

                    <!-- Code Panel -->
                    <div class="code-panel">
                        <div class="code-panel-label">Combination Lock</div>
                        <div class="code-slots">
                            <div v-for="(_, i) in targetSequence" :key="i" class="code-slot" :class="{
                                filled: i < discovered.length,
                                current: i === discovered.length && gameState === 'playing'
                            }">
                                {{ i < discovered.length ? discovered[i].toString().padStart(2, '0') : '--' }} </div>
                            </div>
                        </div>

                        <div class="hint-line">Rotate dial · Press ENTER to lock in</div>
                    </div>

                    <!-- Won Overlay -->
                    <Transition name="overlay-fade">
                        <div v-if="gameState === 'won'" class="overlay overlay-won">
                            <div style="font-size:36px;margin-bottom:4px">🔓</div>
                            <div class="overlay-title">Vault Opened</div>
                            <div class="overlay-sub">Access granted · Security bypassed</div>
                            <button class="reset-btn" @click="resetGame">Reset System</button>
                        </div>
                    </Transition>

                    <!-- Lost Overlay -->
                    <Transition name="overlay-fade">
                        <div v-if="gameState === 'lost'" class="overlay overlay-lost">
                            <div style="font-size:36px;margin-bottom:4px">🔒</div>
                            <div class="overlay-title">Lockout</div>
                            <div class="overlay-sub">Security triggered · Access denied</div>
                            <button class="reset-btn" @click="resetGame">Reset System</button>
                        </div>
                    </Transition>
                </div>

            </div>
        </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// ── Config ────────────────────────────────────────────────────────────────────
const TOTAL_TIME = 60
const targetSequence = [15, 42, 88, 7]

// ── State ─────────────────────────────────────────────────────────────────────
const timeLeft = ref(TOTAL_TIME)
const discovered = ref([])
const rotation = ref(0)
const currentVal = ref(0)
const gameState = ref('playing') // 'playing' | 'won' | 'lost'

const assemblyRef = ref(null)
const tickCanvas = ref(null)

let timerInterval = null
let audioCtx = null
let lastClickVal = null
let isDragging = false

// ── Computed ──────────────────────────────────────────────────────────────────
const formattedTime = computed(() => {
    const m = Math.floor(timeLeft.value / 60).toString().padStart(2, '0')
    const s = (timeLeft.value % 60).toString().padStart(2, '0')
    return `${m}:${s}`
})

const statusLabel = computed(() => {
    if (gameState.value === 'won') return 'UNLOCKED'
    if (gameState.value === 'lost') return 'LOCKOUT'
    return 'ARMED'
})

// ── Audio Engine ──────────────────────────────────────────────────────────────
function getAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    return audioCtx
}

function noiseBurst(ac, duration, filterFreq, filterQ, gain, startTime) {
    const bufSize = Math.ceil(ac.sampleRate * duration)
    const buf = ac.createBuffer(1, bufSize, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1

    const src = ac.createBufferSource()
    src.buffer = buf

    const bpf = ac.createBiquadFilter()
    bpf.type = 'bandpass'
    bpf.frequency.value = filterFreq
    bpf.Q.value = filterQ

    const g = ac.createGain()
    g.gain.setValueAtTime(gain, startTime)
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration)

    src.connect(bpf); bpf.connect(g); g.connect(ac.destination)
    src.start(startTime); src.stop(startTime + duration + 0.01)
}

function addTone(ac, freq, type, dur, vol, startTime, detune = 0) {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.value = freq
    osc.detune.value = detune
    g.gain.setValueAtTime(vol, startTime)
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur)
    osc.connect(g); g.connect(ac.destination)
    osc.start(startTime); osc.stop(startTime + dur + 0.01)
}

function playTick() {
    const ac = getAudio(), t = ac.currentTime
    noiseBurst(ac, 0.018, 3200, 8, 0.35, t)
    noiseBurst(ac, 0.040, 280, 3, 0.15, t)
    addTone(ac, 2800, 'sine', 0.06, 0.04, t)
}

function playClickHint() {
    const ac = getAudio(), t = ac.currentTime
    noiseBurst(ac, 0.055, 800, 2.5, 0.7, t)
    noiseBurst(ac, 0.080, 200, 1.5, 0.5, t)
    noiseBurst(ac, 0.030, 4000, 6, 0.25, t)
    addTone(ac, 1200, 'sine', 0.18, 0.12, t)
    addTone(ac, 600, 'sine', 0.14, 0.08, t)
}

function playSuccess() {
    const ac = getAudio(), t = ac.currentTime
    noiseBurst(ac, 0.12, 150, 1.5, 0.9, t)
    noiseBurst(ac, 0.06, 600, 3, 0.5, t)
    noiseBurst(ac, 0.04, 3500, 5, 0.2, t)
    addTone(ac, 900, 'sine', 0.30, 0.15, t + 0.04)
    addTone(ac, 450, 'sine', 0.35, 0.10, t + 0.04)
}

function playUnlock() {
    const ac = getAudio(), t = ac.currentTime
        ;[0, 0.14, 0.28, 0.42].forEach((d, i) => {
            const vol = 0.8 - i * 0.1
            noiseBurst(ac, 0.1, 200 - i * 20, 2, vol, t + d)
            noiseBurst(ac, 0.05, 1000 + i * 200, 4, vol * 0.4, t + d)
        })
    noiseBurst(ac, 0.4, 80, 1, 1.0, t + 0.55)
    noiseBurst(ac, 0.2, 300, 2, 0.6, t + 0.55)
    addTone(ac, 320, 'sine', 0.8, 0.20, t + 0.55)
    addTone(ac, 160, 'sine', 1.0, 0.25, t + 0.55)
}

function playFail() {
    const ac = getAudio(), t = ac.currentTime
    for (let i = 0; i < 4; i++) {
        const on = t + i * 0.18
        addTone(ac, 90, 'sawtooth', 0.12, 0.6, on)
        addTone(ac, 180, 'square', 0.12, 0.3, on)
        noiseBurst(ac, 0.12, 600, 1.5, 0.2, on)
    }
    addTone(ac, 55, 'sawtooth', 0.7, 0.4, t)
}

// ── Tick Canvas ───────────────────────────────────────────────────────────────
function drawTicks() {
    const canvas = tickCanvas.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 220, 220)
    const cx = 110, cy = 110, r = 100
    for (let i = 0; i < 100; i++) {
        const angle = (i / 100) * Math.PI * 2 - Math.PI / 2
        const isMajor = i % 5 === 0
        const inner = r - (isMajor ? 14 : 7)
        ctx.beginPath()
        ctx.moveTo(cx + inner * Math.cos(angle), cy + inner * Math.sin(angle))
        ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle))
        ctx.strokeStyle = isMajor ? 'rgba(200,247,58,0.35)' : 'rgba(100,120,60,0.2)'
        ctx.lineWidth = isMajor ? 2 : 1
        ctx.stroke()
        if (isMajor) {
            const tx = cx + (inner - 14) * Math.cos(angle)
            const ty = cy + (inner - 14) * Math.sin(angle)
            ctx.save()
            ctx.translate(tx, ty)
            ctx.rotate(angle + Math.PI / 2)
            ctx.fillStyle = 'rgba(150,180,80,0.5)'
            ctx.font = '9px monospace'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(i === 0 ? '0' : i, 0, 0)
            ctx.restore()
        }
    }
}

// ── Game Logic ────────────────────────────────────────────────────────────────
function startTimer() {
    clearInterval(timerInterval)
    timerInterval = setInterval(() => {
        if (gameState.value !== 'playing') return
        timeLeft.value--
        if (timeLeft.value <= 0) { timeLeft.value = 0; triggerFail() }
    }, 1000)
}

function triggerFail() {
    gameState.value = 'lost'
    clearInterval(timerInterval)
    playFail()
}

function triggerWin() {
    gameState.value = 'won'
    clearInterval(timerInterval)
    playUnlock()
}

function resetGame() {
    gameState.value = 'playing'
    timeLeft.value = TOTAL_TIME
    discovered.value = []
    currentVal.value = 0
    rotation.value = 0
    lastClickVal = null
    startTimer()
}

// ── Dial Interaction ──────────────────────────────────────────────────────────
function calcAngle(clientX, clientY) {
    const rect = assemblyRef.value.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let angle = Math.atan2(clientX - cx, cy - clientY) * (180 / Math.PI)
    if (angle < 0) angle += 360
    return angle
}

function updateDial(clientX, clientY) {
    if (gameState.value !== 'playing') return
    const angle = calcAngle(clientX, clientY)
    rotation.value = angle

    let val = Math.round(((360 - angle) % 360) / 3.6)
    if (val === 100) val = 0

    if (val !== currentVal.value) {
        currentVal.value = val
        playTick()
    }

    const target = targetSequence[discovered.value.length]
    if (val === target && lastClickVal !== val) {
        playClickHint()
        lastClickVal = val
    } else if (val !== target) {
        lastClickVal = null
    }
}

function startDrag(e) {
    if (gameState.value !== 'playing') return
    getAudio()
    isDragging = true
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    const cy = e.touches ? e.touches[0].clientY : e.clientY
    updateDial(cx, cy)
    window.addEventListener('mousemove', onDrag)
    window.addEventListener('touchmove', onDrag, { passive: false })
    window.addEventListener('mouseup', stopDrag)
    window.addEventListener('touchend', stopDrag)
}

function onDrag(e) {
    if (!isDragging) return
    if (e.type === 'touchmove') e.preventDefault()
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    const cy = e.touches ? e.touches[0].clientY : e.clientY
    updateDial(cx, cy)
}

function stopDrag() {
    isDragging = false
    window.removeEventListener('mousemove', onDrag)
    window.removeEventListener('touchmove', onDrag)
    window.removeEventListener('mouseup', stopDrag)
    window.removeEventListener('touchend', stopDrag)
}

function handleKeydown(e) {
    if (e.key !== 'Enter' || gameState.value !== 'playing') return
    getAudio()
    const target = targetSequence[discovered.value.length]
    if (currentVal.value === target) {
        discovered.value = [...discovered.value, currentVal.value]
        playSuccess()
        if (discovered.value.length === targetSequence.length) triggerWin()
    } else {
        triggerFail()
    }
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
    drawTicks()
    startTimer()
    window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
    clearInterval(timerInterval)
    stopDrag()
    window.removeEventListener('keydown', handleKeydown)
    if (audioCtx) audioCtx.close()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&display=swap');

#game-root {
    min-height: 100vh;
    display: none;
    align-items: center;
    justify-content: center;
    background: transparent;
    padding: 2rem 1rem;
    font-family: 'Share Tech Mono', monospace;
}

.safe-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
}

/* ── HUD ─────────────────────────────────────────────────────────────────── */
.hud {
    width: 380px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #111;
    border: 1px solid #2a2a2a;
    border-bottom: none;
    padding: 10px 18px;
    border-radius: 6px 6px 0 0;
}

.hud-label {
    font-size: 9px;
    letter-spacing: 3px;
    color: #444;
    text-transform: uppercase;
}

.timer-display {
    font-family: 'Orbitron', monospace;
    font-size: 28px;
    font-weight: 700;
    color: #c8f73a;
    text-shadow: 0 0 12px rgba(200, 247, 58, 0.5);
    letter-spacing: 4px;
    transition: color 0.3s, text-shadow 0.3s;
}

.timer-display.warn {
    color: #ff8c00;
    text-shadow: 0 0 12px rgba(255, 140, 0, 0.6);
}

.timer-display.dead {
    color: #ff3333;
    text-shadow: 0 0 12px rgba(255, 51, 51, 0.6);
}

.status-led {
    display: flex;
    align-items: center;
    gap: 6px;
}

.led-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #1a3a00;
    box-shadow: 0 0 4px #000;
    transition: all 0.3s;
}

.led-dot.active {
    background: #c8f73a;
    box-shadow: 0 0 8px rgba(200, 247, 58, 0.8);
}

.led-dot.fail {
    background: #ff3333;
    box-shadow: 0 0 8px rgba(255, 51, 51, 0.8);
}

.sys-status {
    font-size: 9px;
    letter-spacing: 2px;
    color: #333;
    transition: color 0.3s;
}

.sys-status.won {
    color: #5a8a00;
}

.sys-status.lost {
    color: #7a2222;
}

/* ── Safe Body ───────────────────────────────────────────────────────────── */
.safe-body {
    width: 380px;
    background: linear-gradient(160deg, #2c2c2c 0%, #1a1a1a 40%, #141414 100%);
    border: 3px solid #333;
    border-top: 2px solid #444;
    border-bottom: 4px solid #0d0d0d;
    border-radius: 0 0 12px 12px;
    padding: 28px 28px 32px;
    position: relative;
    box-shadow:
        inset 0 2px 0 rgba(255, 255, 255, 0.04),
        inset 0 -3px 0 rgba(0, 0, 0, 0.5),
        8px 8px 30px rgba(0, 0, 0, 0.8),
        -2px 0 20px rgba(0, 0, 0, 0.5);
}

/* Bolts */
.bolt {
    position: absolute;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #555, #222);
    border: 1px solid #444;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 2px 4px rgba(0, 0, 0, 0.5);
}

.bolt::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 8px;
    height: 1px;
    background: #1a1a1a;
    transform: translate(-50%, -50%) rotate(45deg);
    box-shadow: 0 0 0 1px #1a1a1a, 0 4px 0 #1a1a1a;
}

.bolt-tl {
    top: 14px;
    left: 14px;
}

.bolt-tr {
    top: 14px;
    right: 14px;
}

.bolt-bl {
    bottom: 18px;
    left: 14px;
}

.bolt-br {
    bottom: 18px;
    right: 14px;
}

/* Hinges */
.hinge {
    position: absolute;
    left: -14px;
    width: 10px;
    height: 28px;
    background: linear-gradient(to right, #222, #333, #222);
    border-radius: 3px;
    border: 1px solid #111;
}

.hinge-top {
    top: 30px;
}

.hinge-bot {
    bottom: 30px;
}

/* Handle */
.handle-bar {
    position: absolute;
    right: -20px;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 80px;
    background: linear-gradient(to right, #2a2a2a, #3a3a3a, #2a2a2a);
    border-radius: 3px;
    border: 1px solid #111;
    box-shadow: 3px 3px 8px rgba(0, 0, 0, 0.6);
}

.handle-grip {
    position: absolute;
    left: 2px;
    right: 2px;
    top: 10px;
    bottom: 10px;
    background: repeating-linear-gradient(0deg,
            transparent, transparent 4px,
            rgba(0, 0, 0, 0.3) 4px, rgba(0, 0, 0, 0.3) 5px);
    border-radius: 2px;
}

/* ── Door Plate ──────────────────────────────────────────────────────────── */
.door-plate {
    background: linear-gradient(175deg, #252525 0%, #1c1c1c 50%, #181818 100%);
    border: 2px solid #2a2a2a;
    border-top: 1px solid #3a3a3a;
    border-radius: 8px;
    padding: 24px 20px 20px;
    position: relative;
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.03),
        inset 0 -2px 6px rgba(0, 0, 0, 0.4);
}

.brand-strip {
    position: absolute;
    top: -1px;
    left: 50%;
    transform: translateX(-50%);
    background: #1a1a1a;
    border: 1px solid #2e2e2e;
    border-radius: 0 0 4px 4px;
    padding: 3px 16px;
    font-family: 'Orbitron', monospace;
    font-size: 8px;
    font-weight: 900;
    letter-spacing: 5px;
    color: #3a3a3a;
}

/* ── Dial ────────────────────────────────────────────────────────────────── */
.dial-assembly {
    position: relative;
    width: 220px;
    height: 220px;
    margin: 16px auto 20px;
    cursor: grab;
    user-select: none;
    touch-action: none;
}

.dial-assembly:active {
    cursor: grabbing;
}

.dial-bezel {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(ellipse at 30% 25%, #3a3a3a 0%, #222 40%, #161616 100%);
    border: 3px solid #111;
    box-shadow:
        0 0 0 2px #2a2a2a,
        0 0 0 4px #111,
        0 8px 24px rgba(0, 0, 0, 0.9),
        inset 0 2px 4px rgba(255, 255, 255, 0.05),
        inset 0 -4px 8px rgba(0, 0, 0, 0.6);
}

.dial-face {
    position: absolute;
    inset: 22px;
    border-radius: 50%;
    background: radial-gradient(ellipse at 35% 30%, #2d2d2d 0%, #1a1a1a 60%, #121212 100%);
    border: 2px solid #111;
    box-shadow:
        inset 0 2px 4px rgba(255, 255, 255, 0.04),
        inset 0 -3px 8px rgba(0, 0, 0, 0.7),
        0 0 0 1px #0a0a0a;
    will-change: transform;
}

.dial-etch {
    position: absolute;
    inset: 10px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.04);
}

.dial-etch2 {
    position: absolute;
    inset: 25px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.03);
}

.dial-notch {
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%);
    width: 4px;
    height: 16px;
    background: linear-gradient(to bottom, #c8f73a, #7aaa00);
    border-radius: 2px;
    box-shadow: 0 0 6px rgba(200, 247, 58, 0.6);
    z-index: 3;
}

.dial-knob {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(ellipse at 35% 30%, #4a4a4a 0%, #2a2a2a 60%, #1a1a1a 100%);
    border: 2px solid #111;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    z-index: 5;
}

.dial-knob-inner {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 20px;
    height: 20px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #555, #1a1a1a);
    border: 1px solid #333;
}

.pointer-arrow {
    position: absolute;
    top: 2px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 7px solid transparent;
    border-right: 7px solid transparent;
    border-top: 12px solid #ff3333;
    filter: drop-shadow(0 2px 4px rgba(255, 0, 0, 0.4));
    z-index: 10;
}

.value-badge {
    position: absolute;
    bottom: -14px;
    left: 50%;
    transform: translateX(-50%);
    background: #0d0d0d;
    border: 1px solid #2a2a2a;
    border-radius: 4px;
    padding: 4px 14px;
    font-family: 'Orbitron', monospace;
    font-size: 20px;
    font-weight: 700;
    color: #c8f73a;
    letter-spacing: 3px;
    text-shadow: 0 0 8px rgba(200, 247, 58, 0.4);
    min-width: 80px;
    text-align: center;
    z-index: 10;
}

/* ── Code Panel ──────────────────────────────────────────────────────────── */
.code-panel {
    background: #0d0d0d;
    border: 1px solid #222;
    border-radius: 6px;
    padding: 12px 14px 10px;
    margin-top: 18px;
}

.code-panel-label {
    font-size: 8px;
    letter-spacing: 3px;
    color: #333;
    text-align: center;
    margin-bottom: 10px;
    text-transform: uppercase;
}

.code-slots {
    display: flex;
    gap: 8px;
    justify-content: center;
}

.code-slot {
    width: 54px;
    height: 44px;
    background: #111;
    border: 1px solid #222;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Orbitron', monospace;
    font-size: 16px;
    font-weight: 700;
    color: #2a2a2a;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
}

.code-slot::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.03);
}

.code-slot.filled {
    color: #c8f73a;
    border-color: #3a5a00;
    background: #0d1a00;
    box-shadow: inset 0 0 10px rgba(200, 247, 58, 0.1);
    text-shadow: 0 0 8px rgba(200, 247, 58, 0.5);
}

.code-slot.current {
    border-color: #555;
    color: #444;
    animation: pulse-slot 1.5s ease-in-out infinite;
}

@keyframes pulse-slot {

    0%,
    100% {
        border-color: #444;
        box-shadow: none;
    }

    50% {
        border-color: #666;
        box-shadow: inset 0 0 8px rgba(255, 255, 255, 0.03);
    }
}

.hint-line {
    font-size: 9px;
    letter-spacing: 2px;
    color: #333;
    text-align: center;
    margin-top: 14px;
    text-transform: uppercase;
}

/* ── Overlays ────────────────────────────────────────────────────────────── */
.overlay {
    position: absolute;
    inset: 0;
    border-radius: 0 0 12px 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    z-index: 50;
}

.overlay-won {
    background: rgba(0, 20, 0, 0.92);
    border: 1px solid #2a5a00;
}

.overlay-lost {
    background: rgba(20, 0, 0, 0.92);
    border: 1px solid #5a0000;
}

.overlay-title {
    font-family: 'Orbitron', monospace;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 4px;
    text-align: center;
}

.overlay-won .overlay-title {
    color: #c8f73a;
    text-shadow: 0 0 20px rgba(200, 247, 58, 0.6);
}

.overlay-lost .overlay-title {
    color: #ff3333;
    text-shadow: 0 0 20px rgba(255, 51, 51, 0.6);
}

.overlay-sub {
    font-size: 10px;
    letter-spacing: 3px;
    text-align: center;
}

.overlay-won .overlay-sub {
    color: #5a8a00;
}

.overlay-lost .overlay-sub {
    color: #7a2222;
}

.reset-btn {
    font-family: 'Orbitron', monospace;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 3px;
    padding: 10px 24px;
    background: transparent;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s;
    text-transform: uppercase;
    margin-top: 8px;
}

.overlay-won .reset-btn {
    color: #c8f73a;
    border: 1px solid #3a6a00;
}

.overlay-won .reset-btn:hover {
    background: rgba(200, 247, 58, 0.1);
    border-color: #c8f73a;
}

.overlay-lost .reset-btn {
    color: #ff3333;
    border: 1px solid #5a0000;
}

.overlay-lost .reset-btn:hover {
    background: rgba(255, 51, 51, 0.1);
    border-color: #ff3333;
}

/* ── Overlay transition ──────────────────────────────────────────────────── */
.overlay-fade-enter-active,
.overlay-fade-leave-active {
    transition: opacity 0.35s ease;
}

.overlay-fade-enter-from,
.overlay-fade-leave-to {
    opacity: 0;
}
</style>