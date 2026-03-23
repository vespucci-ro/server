<template>
    <div class="slots-wrapper" v-if="false">
        <div class="slots-main-container">
            <!-- Top Navigation Bar -->
            <div class="top-nav">
                <div class="top-nav-left">
                    <button class="icon-btn back-btn">
                        <span class="icon">◀</span>
                    </button>
                    <div class="stat-pill balance-pill">
                        <span class="coin-icon">💰</span>
                        <span class="pill-value">{{ balance.toLocaleString() }}</span>
                    </div>
                </div>

                <div class="top-nav-center">
                    <button class="buy-coins-btn">BUY COINS</button>
                </div>

                <div class="top-nav-right">
                    <div class="stat-pill coins-pill">
                        <span class="pill-value">99</span>
                        <span class="star-icon">⭐</span>
                    </div>
                    <button class="icon-btn menu-btn" @click="close">
                        <span class="icon">☰</span>
                    </button>
                </div>
            </div>

            <!-- Main Reel Game Area -->
            <div class="game-area">
                <div class="reels-gold-frame">
                    <div class="reels-inner-container">
                        <!-- 5 Reels -->
                        <div v-for="(reel, rIdx) in reels" :key="rIdx" class="reel-column">
                            <div class="reel-window">
                                <div class="reel-strip" :style="getReelStyle(rIdx)">
                                    <!-- Visible Symbols -->
                                    <div v-for="(symbol, sIdx) in reel.symbols" :key="sIdx" class="symbol-box"
                                        :class="{ 'win-glow': isSymbolInWin(rIdx, sIdx) }">
                                        <div class="symbol-inner">
                                            <span class="symbol-render"
                                                :style="{ filter: isSpinning ? 'blur(4px)' : 'none' }">
                                                {{ symbol.icon }}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- SVG Win Lines -->
                        <svg class="win-lines-layer" v-if="showWinLines">
                            <path v-for="(line, lIdx) in activeWinLines" :key="lIdx" :d="line.path"
                                class="win-line-path" :style="{ stroke: line.color }" />
                        </svg>
                    </div>
                </div>
            </div>

            <!-- Bottom Control Panel -->
            <div class="bottom-panel">
                <div class="bp-left">
                    <div class="payout-pill total-bet">
                        <span class="pill-label">TOTAL BET</span>
                        <div class="pill-controls">
                            <button class="control-btn minus" @click="adjustBet(-10)">-</button>
                            <span class="pill-value">{{ currentBet.toLocaleString() }}</span>
                            <button class="control-btn plus" @click="adjustBet(10)">+</button>
                        </div>
                    </div>
                </div>

                <div class="bp-center">
                    <div class="payout-pill win-pill">
                        <span class="pill-label">WIN</span>
                        <span class="pill-value large">{{ currentWin.toLocaleString() }}</span>
                    </div>
                </div>

                <div class="bp-right">
                    <button class="max-bet-btn">MAX BET</button>
                    <div class="spin-btn-container" @click="startSpin">
                        <button class="spin-btn" :disabled="isSpinning || balance < currentBet">
                            <span class="label">SPIN</span>
                            <span class="sub-label">HOLD TO SPIN</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Big Win Announcer Overlay -->
            <transition name="big-win-anim">
                <div class="big-win-overlay" v-if="currentWin > (currentBet * 5)">
                    <div class="announcer-content">
                        <div class="label">BIG WIN!</div>
                        <div class="amount">${{ currentWin.toLocaleString() }}</div>
                        <div class="coins-explosion"></div>
                    </div>
                </div>
            </transition>

            <!-- Gamble UI (Double or Nothing) -->
            <transition name="fade">
                <div class="gamble-overlay" v-if="showGamble">
                    <div class="gamble-modal">
                        <div class="gamble-header">DOUBLE OR NOTHING</div>
                        <div class="gamble-payout">Potential: ${{ currentWin * 2 }}</div>

                        <!-- Card Flip Area -->
                        <div class="card-scene">
                            <div class="gamble-card" :class="{ 'flipped': isFlipping }">
                                <div class="card-face card-back">
                                    <div class="card-logo">A</div>
                                </div>
                                <div class="card-face card-front" :class="gambleResult?.color">
                                    <div class="card-top-left">
                                        <span class="rank">{{ gambleResult?.rank }}</span>
                                        <span class="suit">{{ gambleResult?.suit }}</span>
                                    </div>
                                    <div class="card-center">
                                        {{ gambleResult?.suit }}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Gamble Controls -->
                        <div class="gamble-controls" v-if="!isFlipping && !gambleResolved">
                            <button class="pick-btn red" @click="gamblePick('red')">RED</button>
                            <button class="pick-btn black" @click="gamblePick('black')">BLACK</button>
                        </div>

                        <!-- Post Gamble Actions -->
                        <div class="gamble-results" v-if="gambleResolved">
                            <div class="gamble-status" :class="gambleSuccess ? 'win' : 'lose'">
                                {{ gambleSuccess ? 'YOU WON!' : 'YOU LOST!' }}
                            </div>
                            <button class="collect-btn" @click="collectGamble">
                                {{ gambleSuccess ? 'COLLECT / CONTINUE' : 'EXIT' }}
                            </button>
                        </div>

                        <button v-if="!gambleResolved" class="skip-btn" @click="collectWin">ONLY COLLECT</button>
                    </div>
                </div>
            </transition>

            <!-- Gamble Prompt -->
            <transition name="slide-up">
                <button v-if="canGamble && !showGamble" class="gamble-prompt-btn" @click="showGamble = true">
                    GAMBLE THIS WIN?
                </button>
            </transition>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';

const isOpen = ref(true);
const close = () => { isOpen.value = false; };

const symbolsPool = [
    { icon: '🍒', color: '#ff0000', value: 5 },
    { icon: '🍉', color: '#ff4b2b', value: 20 },
    { icon: '💎', color: '#55e866', value: 50 },
    { icon: '7️⃣', color: '#FF3251', value: 100 },
    { icon: '🔔', color: '#fed33f', value: 30 },
    { icon: '�', color: '#ffcc00', value: 10 },
    { icon: '🍇', color: '#a81cff', value: 15 },
    { icon: '🍊', color: '#ff8800', value: 12 },
    { icon: '�', color: '#ff2266', value: 18 },
    { icon: '🍀', color: '#00ff77', value: 40 },
    { icon: '💰', color: '#fed33f', value: 75 },
];

const balance = ref(1000000000); // 1 Billion from image
const currentBet = ref(750000);
const currentWin = ref(0);
const isSpinning = ref(false);
const showWinLines = ref(false);
const showGamble = ref(false);
const canGamble = ref(false);

// Gamble State
const isFlipping = ref(false);
const gambleResolved = ref(false);
const gambleSuccess = ref(false);
const gambleResult = ref(null);

const reels = reactive(Array.from({ length: 5 }, () => ({
    symbols: Array.from({ length: 15 }, () => ({ ...symbolsPool[Math.floor(Math.random() * symbolsPool.length)] })),
    offset: -1200, // Starting offset
    finalSymbols: []
})));

const activeWinLines = ref([]);
const winningPositions = ref([]);

const adjustBet = (amount) => {
    if (isSpinning.value) return;
    const next = currentBet.value + amount;
    if (next >= 10 && next <= balance.value) currentBet.value = next;
};

const getReelStyle = (idx) => {
    const reel = reels[idx];
    return {
        transform: `translateY(${reel.offset}px)`,
        transition: isSpinning.value ? 'none' : 'transform 2s cubic-bezier(0.1, 0, 0.1, 1)'
    };
};

const isSymbolInWin = (rIdx, sIdx) => {
    // Check if index matches the last 3 symbols in the strip
    return winningPositions.value.some(pos => pos.r === rIdx && pos.s === sIdx);
};

const tick = () => {
    if (!isSpinning.value) return;
    reels.forEach(reel => {
        reel.offset += 50;
        if (reel.offset >= -300) {
            reel.offset = -1200;
        }
    });
    requestAnimationFrame(tick);
};

const startSpin = () => {
    if (isSpinning.value) return;

    balance.value -= currentBet.value;
    isSpinning.value = true;
    showWinLines.value = false;
    currentWin.value = 0;
    canGamble.value = false;
    winningPositions.value = [];

    tick();

    // Sequence stop
    reels.forEach((reel, i) => {
        setTimeout(() => {
            stopReel(i);
            if (i === 4) {
                setTimeout(finalizeSpin, 2100);
            }
        }, 1500 + i * 400);
    });
};

const stopReel = (idx) => {
    // Determine result symbols
    const result = Array.from({ length: 3 }, () => ({ ...symbolsPool[Math.floor(Math.random() * symbolsPool.length)] }));
    // In a real game, this would be server-authoritative.

    // We add them to the visible strip
    const reel = reels[idx];
    reel.symbols.splice(12, 3, ...result);
    // Smooth stop at the target
    reel.offset = -1200; // Snap to target position
};

const finalizeSpin = () => {
    isSpinning.value = false;
    checkResults();
};

const checkResults = () => {
    // Demonstration win logic
    const demoWin = Math.random() > 0.5;
    if (demoWin) {
        currentWin.value = currentBet.value * (Math.random() > 0.8 ? 12 : 3);
        canGamble.value = true;
        showWinLines.value = true;

        // Horizontal middle line win
        winningPositions.value = [
            { r: 0, s: 13 }, { r: 1, s: 13 }, { r: 2, s: 13 }, { r: 3, s: 13 }, { r: 4, s: 13 }
        ];

        activeWinLines.value = [
            { path: "M 0 150 L 130 150 L 260 150 L 390 150 L 520 150", color: "#fed33f" }
        ];
    }
};

// --- Gamble Logic ---
const gamblePick = (choice) => {
    isFlipping.value = true;

    const cardRanks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const cardSuits = {
        'red': ['♥️', '♦️'],
        'black': ['♠️', '♣️']
    };

    const resultColor = Math.random() > 0.5 ? 'red' : 'black';
    const resultSuit = cardSuits[resultColor][Math.floor(Math.random() * 2)];
    const resultRank = cardRanks[Math.floor(Math.random() * cardRanks.length)];

    gambleResult.value = { color: resultColor, suit: resultSuit, rank: resultRank };

    setTimeout(() => {
        isFlipping.value = false;
        gambleSuccess.value = (choice === resultColor);
        gambleResolved.value = true;

        if (gambleSuccess.value) {
            currentWin.value *= 2;
        } else {
            currentWin.value = 0;
            canGamble.value = false;
        }
    }, 1200);
};

const collectGamble = () => {
    if (gambleSuccess.value) {
        gambleResolved.value = false;
        gambleResult.value = null;
        // Stay in gamble screen to double again or collect
    } else {
        showGamble.value = false;
        gambleResolved.value = false;
        gambleResult.value = null;
    }
};

const collectWin = () => {
    balance.value += currentWin.value;
    currentWin.value = 0;
    showGamble.value = false;
    canGamble.value = false;
    showWinLines.value = false;
    winningPositions.value = [];
    gambleResolved.value = false;
    gambleResult.value = null;
};

onMounted(() => {
    // Initial symbols
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Titan+One&display=swap');

.slots-wrapper {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: 'Montserrat', sans-serif;
    user-select: none;
    overflow: hidden;
}

.slots-main-container {
    width: 1000px;
    height: 700px;
    background: transparent;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 30px;
    position: relative;
}

/* TOP NAV */
.top-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.stat-pill {
    background: linear-gradient(180deg, #1c1e5d, #0d0f41);
    border: 2px solid #3c54f5;
    border-radius: 50px;
    padding: 5px 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.4);
}

.pill-value {
    font-size: 22px;
    font-weight: 900;
    color: #fff;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.buy-coins-btn {
    background: linear-gradient(180deg, #2ecc71, #27ae60);
    border: 3px solid #fff;
    border-radius: 50px;
    padding: 10px 40px;
    color: #fff;
    font-family: 'Titan One', sans-serif;
    font-size: 20px;
    box-shadow: 0 0 20px rgba(46, 204, 113, 0.5), inset 0 2px 5px rgba(255, 255, 255, 0.5);
    cursor: pointer;
    transition: transform 0.2s;
}

.buy-coins-btn:hover {
    transform: scale(1.05);
}

.icon-btn {
    background: linear-gradient(180deg, #3c54f5, #1c1e5d);
    border: 2px solid #fff;
    width: 45px;
    height: 45px;
    border-radius: 12px;
    color: #fff;
    font-size: 20px;
    cursor: pointer;
}

/* REELS AREA */
.game-area {
    margin: 20px 0;
    display: flex;
    justify-content: center;
}

.reels-gold-frame {
    background: linear-gradient(135deg, #f1c40f, #f39c12);
    padding: 10px;
    border-radius: 30px;
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(241, 196, 15, 0.3);
}

.reels-inner-container {
    background: transparent;
    border-radius: 20px;
    display: flex;
    gap: 4px;
    height: 400px;
    width: 850px;
    overflow: hidden;
    position: relative;
}

.reel-column {
    flex: 1;
    background: #fff;
    border-right: 2px solid #ccc;
    position: relative;
}

.reel-column:last-child {
    border-right: none;
}

.reel-window {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
    background: linear-gradient(180deg, #fff, #f9f9f9, #fff);
}

.reel-strip {
    display: flex;
    flex-direction: column;
    will-change: transform;
}

.symbol-box {
    height: 133.3px;
    /* 400 / 3 */
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 60px;
    transition: transform 0.3s;
}

.win-glow {
    animation: pulseGlow 0.5s infinite alternate;
    z-index: 10;
}

@keyframes pulseGlow {
    from {
        background: rgba(241, 196, 15, 0.1);
        transform: scale(1);
    }

    to {
        background: rgba(241, 196, 15, 0.3);
        transform: scale(1.1);
        box-shadow: 0 0 20px rgba(241, 196, 15, 0.4);
    }
}

.win-lines-layer {
    position: absolute;
    inset: 0;
    z-index: 50;
    pointer-events: none;
}

.win-line-path {
    fill: none;
    stroke-width: 6;
    stroke-linecap: round;
    stroke-dasharray: 2000;
    stroke-dashoffset: 2000;
    filter: drop-shadow(0 0 5px rgba(0, 0, 0, 0.5));
    animation: drawWin 1s forwards ease-out;
}

@keyframes drawWin {
    to {
        stroke-dashoffset: 0;
    }
}

/* BOTTOM PANEL */
.bottom-panel {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
}

.payout-pill {
    background: linear-gradient(180deg, #1c1e5d, #0d0f41);
    border: 3px solid #3c54f5;
    border-radius: 40px;
    padding: 10px 30px;
    text-align: center;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

.pill-label {
    display: block;
    font-size: 11px;
    font-weight: 800;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 2px;
}

.pill-controls {
    display: flex;
    align-items: center;
    gap: 20px;
}

.control-btn {
    background: linear-gradient(180deg, #ff416c, #ff4b2b);
    border: none;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    color: #fff;
    font-weight: 900;
    font-size: 20px;
    cursor: pointer;
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
}

.total-bet .pill-value {
    color: #fff;
    font-size: 24px;
}

.win-pill .pill-value {
    color: #fff;
    font-size: 34px;
    transform: scale(1.1);
    display: inline-block;
    font-family: 'Titan One', sans-serif;
}

.max-bet-btn {
    background: linear-gradient(180deg, #3498db, #2980b9);
    border: 2px solid #fff;
    border-radius: 10px;
    padding: 10px 20px;
    color: #fff;
    font-weight: 900;
    cursor: pointer;
    margin-right: 15px;
    vertical-align: bottom;
    box-shadow: 0 5px 10px rgba(0, 0, 0, 0.3);
}

.spin-btn-container {
    display: inline-block;
}

.spin-btn {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: radial-gradient(circle, #2ecc71, #27ae60);
    border: 5px solid #fff;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-shadow: 0 10px 30px rgba(46, 204, 113, 0.6), inset 0 2px 10px rgba(255, 255, 255, 0.6);
    cursor: pointer;
    transition: transform 0.1s;
}

.spin-btn:active {
    transform: scale(0.9);
}

.spin-btn .label {
    font-family: 'Titan One', sans-serif;
    font-size: 26px;
    line-height: 1;
}

.spin-btn .sub-label {
    font-size: 8px;
    font-weight: 800;
    opacity: 0.8;
}

/* OVERLAYS */
.big-win-overlay {
    position: absolute;
    inset: -30px;
    background: transparent;
    z-index: 1000;
    display: flex;
    justify-content: center;
    align-items: center;
    pointer-events: none;
}

.announcer-content {
    text-align: center;
    animation: winFloat 2s infinite ease-in-out;
}

@keyframes winFloat {

    0%,
    100% {
        transform: translateY(0) scale(1.1);
    }

    50% {
        transform: translateY(-20px) scale(1.2);
    }
}

.announcer-content .label {
    font-family: 'Titan One', sans-serif;
    font-size: 80px;
    color: #fed33f;
    text-shadow: 0 0 20px #f39c12, 5px 5px 0 #000;
}

.announcer-content .amount {
    font-family: 'Titan One', sans-serif;
    font-size: 120px;
    color: #fff;
    text-shadow: 0 0 30px rgba(255, 255, 255, 0.5);
}

/* GAMBLE SYSTEM */
.gamble-overlay {
    position: absolute;
    inset: -30px;
    background: rgba(20, 0, 40, 0.7);
    z-index: 2000;
    display: flex;
    justify-content: center;
    align-items: center;
}

.gamble-modal {
    width: 500px;
    text-align: center;
}

.gamble-header {
    font-family: 'Titan One', sans-serif;
    font-size: 30px;
    color: #fed33f;
}

.gamble-payout {
    font-weight: 800;
    font-size: 20px;
    margin-bottom: 30px;
}

.card-scene {
    width: 160px;
    height: 240px;
    perspective: 1000px;
    margin: 0 auto 40px;
}

.gamble-card {
    width: 100%;
    height: 100%;
    position: relative;
    transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    transform-style: preserve-3d;
}

.gamble-card.flipped {
    transform: rotateY(180deg);
}

.card-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    border-radius: 12px;
    border: 6px solid #fff;
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.card-back {
    background: #ff416c;
    transform: rotateY(0deg);
}

.card-logo {
    font-size: 100px;
    font-weight: 900;
    color: rgba(255, 255, 255, 0.3);
    border: 4px dashed rgba(255, 255, 255, 0.3);
    width: 80px;
    height: 120px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.card-front {
    background: #fff;
    transform: rotateY(180deg);
    color: #000;
    display: flex;
    flex-direction: column;
}

.card-front.red {
    color: #ed213a;
}

.card-front.black {
    color: #232526;
}

.card-top-left {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    flex-direction: column;
    line-height: 0.9;
    align-items: center;
}

.card-top-left .rank {
    font-size: 24px;
    font-weight: 900;
}

.card-top-left .suit {
    font-size: 18px;
}

.card-center {
    font-size: 90px;
}

.gamble-controls {
    display: flex;
    gap: 20px;
    justify-content: center;
}

.pick-btn {
    padding: 15px 40px;
    border-radius: 10px;
    font-weight: 900;
    cursor: pointer;
    border: none;
    font-size: 18px;
    transform: skew(-10deg);
}

.pick-btn.red {
    background: #ed213a;
    color: #fff;
}

.pick-btn.black {
    background: #232526;
    color: #fff;
}

.gamble-results {
    text-align: center;
}

.gamble-status {
    font-family: 'Titan One', sans-serif;
    font-size: 40px;
    margin-bottom: 20px;
}

.gamble-status.win {
    color: #2ecc71;
}

.gamble-status.lose {
    color: #ed213a;
}

.collect-btn {
    background: #fed33f;
    border: none;
    padding: 15px 40px;
    border-radius: 10px;
    font-weight: 900;
    cursor: pointer;
}

.skip-btn {
    margin-top: 30px;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: #fff;
    padding: 10px 20px;
    border-radius: 5px;
    cursor: pointer;
}

.gamble-prompt-btn {
    position: absolute;
    bottom: 120px;
    left: 50%;
    transform: translateX(-50%);
    background: #fed33f;
    color: #111;
    padding: 10px 30px;
    border-radius: 40px;
    font-weight: 900;
    border: 4px solid #fff;
    cursor: pointer;
    box-shadow: 0 0 20px rgba(254, 211, 63, 0.5);
    z-index: 100;
}

/* ANIMATIONS */
.slide-up-enter-active,
.slide-up-leave-active {
    transition: all 0.3s;
}

.slide-up-enter-from,
.slide-up-leave-to {
    transform: translateX(-50%) translateY(100px);
    opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
