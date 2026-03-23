<template>
    <div class="poker-overlay" v-if="false">
        <div class="poker-container">
            <!-- Table Decoration -->
            <div class="poker-table">
                <div class="inner-felt"></div>
                <div class="table-border"></div>
            </div>

            <!-- Pot Display -->
            <div class="pot-container" v-if="pot > 0">
                <div class="chips-stack">
                    <div v-for="n in 3" :key="n" class="chip-visual" :style="{ transform: `translateY(-${n * 3}px)` }">
                    </div>
                </div>
                <div class="pot-amount">
                    <span class="label">POT</span>
                    <span class="value">${{ pot.toLocaleString() }}</span>
                </div>
            </div>

            <!-- Community Cards -->
            <div class="community-cards">
                <transition-group name="card-deal">
                    <div v-for="(card, index) in communityCards" :key="index" class="card community-card shadow-lg">
                        <img :src="getCardPath(card)" :alt="card.name" />
                    </div>
                </transition-group>
            </div>

            <!-- Players -->
            <div class="players-ring">
                <div v-for="player in players" :key="player.id"
                    :class="['player-seat', `seat-${player.seat}`, { 'active-turn': currentTurn === player.id, 'folded': player.folded }]">
                    <!-- Cards -->
                    <div class="player-cards" v-if="!player.folded">
                        <div v-for="(card, cIdx) in player.cards" :key="cIdx" class="card player-card"
                            :class="{ 'hidden-card': !player.isMe && !showdown }">
                            <img v-if="player.isMe || showdown" :src="getCardPath(card)" :alt="card.name" />
                            <div v-else class="card-back"></div>
                        </div>
                    </div>

                    <!-- Player Info -->
                    <div class="player-info-card">
                        <div class="avatar">
                            <img :src="player.avatar" alt="avatar" />
                            <div class="status-indicator" v-if="currentTurn === player.id"></div>
                        </div>
                        <div class="details">
                            <span class="name">{{ player.name }}</span>
                            <span class="chips">${{ player.chips.toLocaleString() }}</span>
                        </div>
                    </div>

                    <!-- Player Bet -->
                    <div class="player-bet" v-if="player.bet > 0">
                        <div class="bet-chips">
                            <div class="chip-min"></div>
                        </div>
                        <span>${{ player.bet.toLocaleString() }}</span>
                    </div>
                </div>
            </div>

            <!-- Controls (Bottom UI) -->
            <div class="controls-panel shadow-2xl" :class="{ 'visible': isMyTurn }">
                <div class="panel-header">
                    <div class="bet-slider-container">
                        <input type="range" v-model="raiseAmount" :min="minRaise" :max="myChips" step="100"
                            class="bet-slider" />
                        <div class="slider-values">
                            <span>Min: ${{ minRaise }}</span>
                            <span class="current-raise">${{ raiseAmount }}</span>
                            <span>Max: ${{ myChips }}</span>
                        </div>
                    </div>
                </div>
                <div class="panel-actions">
                    <button class="poker-btn fold" @click="fold">FOLD</button>
                    <button class="poker-btn call" @click="call">
                        {{ currentCallAmount > 0 ? `CALL ($${currentCallAmount})` : 'CHECK' }}
                    </button>
                    <button class="poker-btn raise" @click="raise">RAISE TO ${{ raiseAmount }}</button>
                </div>
            </div>

            <!-- Game Status / Winner Overlay -->
            <transition name="fade">
                <div class="winner-overlay" v-if="winnerName">
                    <div class="winner-content">
                        <div class="trophy"><i class="fas fa-trophy"></i></div>
                        <h2>{{ winnerName }} Câștigă!</h2>
                        <p>Total pot: <span class="text-[#FF3251] font-bold">${{ pot.toLocaleString() }}</span></p>
                        <button class="close-btn-game" @click="resetGame">Joacă din nou</button>
                    </div>
                </div>
            </transition>

            <!-- Close Button -->
            <button class="exit-poker" @click="isOpen = false">
                <i class="fas fa-times"></i>
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';

const isOpen = ref(true);
const pot = ref(15000);
const currentTurn = ref(1); // Player 1 (Me)
const showdown = ref(false);
const winnerName = ref(null);
const raiseAmount = ref(1000);
const minRaise = ref(500);

const communityCards = ref([
    { value: 'ace', suit: 'spades' },
    { value: 'king', suit: 'hearts' },
    { value: 'jack', suit: 'spades' },
]);

const players = reactive([
    { id: 1, name: 'Tu', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tu', chips: 45000, bet: 1000, seat: 1, isMe: true, folded: false, cards: [{ value: 'queen', suit: 'spades' }, { value: '10', suit: 'spades' }] },
    { id: 2, name: 'Callum Ross', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Callum', chips: 22000, bet: 1000, seat: 2, isMe: false, folded: false, cards: [null, null] },
    { id: 3, name: 'Paul Reese', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Paul', chips: 15400, bet: 0, seat: 3, isMe: false, folded: true, cards: [null, null] },
    { id: 4, name: 'Elena G.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena', chips: 8500, bet: 500, seat: 4, isMe: false, folded: false, cards: [null, null] },
]);

const isMyTurn = computed(() => currentTurn.value === 1 && !winnerName.value);
const myChips = computed(() => players.find(p => p.isMe)?.chips || 0);
const currentCallAmount = ref(500);

const getCardPath = (card) => {
    if (!card) return '';
    return `/cards/${card.value}_of_${card.suit}.webp`;
};

const fold = () => {
    const me = players.find(p => p.isMe);
    if (me) me.folded = true;
    nextTurn();
};

const call = () => {
    const me = players.find(p => p.isMe);
    if (me) {
        me.chips -= currentCallAmount.value;
        me.bet += currentCallAmount.value;
        pot.value += currentCallAmount.value;
    }
    nextTurn();
};

const raise = () => {
    const me = players.find(p => p.isMe);
    if (me) {
        const totalBet = parseInt(raiseAmount.value);
        me.chips -= totalBet;
        me.bet += totalBet;
        pot.value += totalBet;
    }
    nextTurn();
};

const nextTurn = () => {
    // Demo logic: skip to showdown after my turn
    setTimeout(() => {
        showdown.value = true;
        winnerName.value = 'Tu';
    }, 1000);
};

const resetGame = () => {
    winnerName.value = null;
    showdown.value = false;
    currentTurn.value = 1;
    // ... reset other states for new round
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;900&display=swap');

.poker-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Outfit', sans-serif;
    color: white;
    z-index: 2000;
}

.poker-container {
    position: relative;
    width: 1300px;
    height: 800px;
}

/* Table Design */
.poker-table {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 1000px;
    height: 500px;
    background: #0f4d2f;
    /* Deep green felt */
    border-radius: 250px;
    box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.5);
    z-index: 1;
}

.table-border {
    position: absolute;
    top: -30px;
    left: -30px;
    right: -30px;
    bottom: -30px;
    border: 30px solid #222;
    border-radius: 280px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8);
    pointer-events: none;
}

.inner-felt {
    position: absolute;
    top: 15px;
    left: 15px;
    right: 15px;
    bottom: 15px;
    border: 3px solid rgba(255, 255, 255, 0.05);
    border-radius: 235px;
}

/* Pot & Chips */
.pot-container {
    position: absolute;
    top: 35%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 5;
}

.chip-visual {
    width: 30px;
    height: 10px;
    background: #FF3251;
    border: 2px solid white;
    border-radius: 5px;
    margin-bottom: 2px;
}

.pot-amount {
    background: rgba(0, 0, 0, 0.6);
    padding: 10px 20px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 10px;
}

.pot-amount .label {
    font-size: 10px;
    color: #888;
    letter-spacing: 2px;
}

.pot-amount .value {
    font-size: 20px;
    font-weight: 900;
    color: #FF3251;
}

/* Community Cards */
.community-cards {
    position: absolute;
    top: 55%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    gap: 10px;
    z-index: 5;
}

.card {
    width: 80px;
    height: 115px;
    border-radius: 6px;
    overflow: hidden;
    background: white;
    transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.card img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.card-back {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #1a1a1a 0%, #333 100%);
    border: 4px solid white;
}

/* Players Ring */
.players-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 10;
}

.player-seat {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: all 0.3s;
}

.seat-1 {
    bottom: 50px;
    left: 50%;
    transform: translateX(-50%);
}

/* Me */
.seat-2 {
    bottom: 200px;
    right: 80px;
}

.seat-3 {
    top: 200px;
    right: 80px;
}

.seat-4 {
    top: 50px;
    left: 50%;
    transform: translateX(-50%);
}

.seat-5 {
    top: 200px;
    left: 80px;
}

.seat-6 {
    bottom: 200px;
    left: 80px;
}

.player-info-card {
    background: rgba(18, 18, 18, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 10px 15px;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 180px;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5);
}

.active-turn .player-info-card {
    border-color: #FF3251;
    box-shadow: 0 0 20px rgba(255, 50, 81, 0.3);
}

.folded {
    opacity: 0.5;
    filter: grayscale(1);
}

.avatar {
    width: 45px;
    height: 45px;
    border-radius: 10px;
    background: #333;
    position: relative;
    overflow: hidden;
}

.avatar img {
    width: 100%;
    height: 100%;
}

.status-indicator {
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 100%;
    height: 4px;
    background: #FF3251;
    animation: pulse 1.5s infinite;
}

.details {
    display: flex;
    flex-direction: column;
}

.details .name {
    font-weight: 700;
    font-size: 14px;
}

.details .chips {
    font-size: 12px;
    color: #888;
    font-family: 'monospace';
}

.player-cards {
    display: flex;
    gap: -30px;
    /* Slight overlap */
    margin-bottom: -20px;
    transform: scale(0.85);
}

.player-card {
    box-shadow: -5px 0 10px rgba(0, 0, 0, 0.5);
}

.player-bet {
    margin-top: 10px;
    background: rgba(0, 0, 0, 0.5);
    padding: 5px 12px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
}

.chip-min {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #FF3251;
    border: 2px dashed white;
}

/* Controls Panel */
.controls-panel {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%) translateY(150%);
    background: rgba(18, 18, 18, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 24px;
    padding: 25px;
    width: 600px;
    z-index: 100;
    transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.controls-panel.visible {
    transform: translateX(-50%) translateY(0);
}

.bet-slider-container {
    margin-bottom: 20px;
}

.bet-slider {
    width: 100%;
    accent-color: #FF3251;
    height: 6px;
    border-radius: 3px;
    background: #333;
    -webkit-appearance: none;
    appearance: none;
}

.slider-values {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #666;
    margin-top: 10px;
    font-weight: 700;
}

.current-raise {
    color: #FF3251;
    font-size: 18px;
}

.panel-actions {
    display: grid;
    grid-template-columns: 1fr 1fr 1.5fr;
    gap: 15px;
}

.poker-btn {
    height: 55px;
    border-radius: 14px;
    font-weight: 900;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
}

.poker-btn.fold {
    background: #444;
    color: #888;
}

.poker-btn.call {
    background: #222;
    color: white;
    border: 1px solid #FF3251;
}

.poker-btn.raise {
    background: #FF3251;
    color: white;
}

.poker-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

/* Winner Overlay */
.winner-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    border-radius: 24px;
}

.winner-content {
    text-align: center;
    animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.trophy {
    font-size: 60px;
    color: #FF3251;
    margin-bottom: 20px;
}

.winner-content h2 {
    font-size: 40px;
    font-weight: 900;
    margin-bottom: 10px;
}

.close-btn-game {
    margin-top: 30px;
    padding: 15px 40px;
    background: #FF3251;
    border: none;
    border-radius: 12px;
    color: white;
    font-weight: 900;
    cursor: pointer;
}

/* Animations */
@keyframes pulse {
    0% {
        opacity: 0.5;
    }

    50% {
        opacity: 1;
    }

    100% {
        opacity: 0.5;
    }
}

@keyframes scaleIn {
    from {
        transform: scale(0.5);
        opacity: 0;
    }

    to {
        transform: scale(1);
        opacity: 1;
    }
}

.exit-poker {
    position: absolute;
    top: 20px;
    right: 20px;
    background: rgba(255, 255, 255, 0.05);
    border: none;
    color: white;
    width: 45px;
    height: 45px;
    border-radius: 12px;
    cursor: pointer;
    z-index: 100;
}

.card-deal-enter-active {
    transition: all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.card-deal-enter-from {
    transform: translateY(-200px) rotate(20deg);
    opacity: 0;
}
</style>
