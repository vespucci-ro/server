<template>
    <div class="poker-wrapper" v-if="isOpen">
        <!-- Main Centered Game Container -->
        <div class="compact-table">

            <!-- Top Right Exit (Moved inside the menu) -->
            <div class="exit-container" @click="close">
                <button class="exit-btn">X</button>
                <div class="exit-text">IEȘIRE</div>
            </div>

            <!-- Casino Felt Area -->
            <div class="felt-area">
                <div class="felt-border-inner"></div>

                <!-- Dealer Area (Top) -->
                <div class="dealer-section">
                    <div class="dealer-profile">
                        <div class="avatar-holder mini">
                            <div class="avatar"><span class="emoji-avatar"
                                    style="background: radial-gradient(circle, #333, #111);">🤵</span></div>
                        </div>
                        <div class="dealer-details">
                            <div class="name">CASA</div>
                            <div class="score-badge" v-if="gameState !== 'betting'">
                                SCOR: {{ dealerScoreDisplay }}
                            </div>
                        </div>
                    </div>

                    <!-- Dealer Cards (Animated) -->
                    <transition-group name="card-deal" tag="div" class="cards-row">
                        <template v-if="dealerHand.length === 0">
                            <div class="community-card back" v-for="i in 2" :key="'placeholder-' + i">
                                <div class="lion-stamp">🦁</div>
                            </div>
                        </template>
                        <template v-else>
                            <div v-for="(card, index) in dealerHand" :key="card.id" class="community-card"
                                :class="{ 'back': card.hidden, 'up': !card.hidden }">
                                <template v-if="!card.hidden">
                                    <div class="top" :class="card.colorClass">
                                        <span>{{ card.rank }}</span> <span class="suit">{{ card.suitSymbol }}</span>
                                    </div>
                                    <div class="mid" :class="card.colorClass">{{ card.suitSymbol }}</div>
                                    <div class="bot" :class="card.colorClass">
                                        <span>{{ card.rank }}</span> <span class="suit">{{ card.suitSymbol }}</span>
                                    </div>
                                </template>
                                <template v-else>
                                    <div class="lion-stamp">🦁</div>
                                </template>
                            </div>
                        </template>
                    </transition-group>
                </div>

                <!-- Center Table Print -->
                <div class="table-print">
                    <div class="crown text-shadow">👑</div>
                    <div class="pays-text">BLACKJACK PLĂTEȘTE 3 LA 2</div>
                    <div class="stands-text">DEALERUL SE OPREȘTE LA 17</div>

                    <div class="waiting-badge mt-3"
                        :class="{ 'win-text': gameResult === 'win' || gameResult === 'blackjack', 'lose-text': gameResult === 'lose' || gameResult === 'bust' }">
                        <span>◄</span> {{ gameMessage }} <span>►</span>
                    </div>
                </div>

                <!-- Player Area (Bottom of Felt) -->
                <div class="player-section">
                    <!-- Player Cards Fan (Animated) -->
                    <transition-group name="card-fan" tag="div" class="player-cards-fan">
                        <div v-for="(card, index) in playerHand" :key="card.id" class="card main-c"
                            :style="getCardStyle(index, playerHand.length)">
                            <div class="top" :class="card.colorClass">
                                <span>{{ card.rank }}</span><span class="suit">{{ card.suitSymbol }}</span>
                            </div>
                            <div class="mid" :class="card.colorClass">{{ card.suitSymbol }}</div>
                            <div class="bot" :class="card.colorClass">
                                <span>{{ card.rank }}</span><span class="suit">{{ card.suitSymbol }}</span>
                            </div>
                        </div>
                    </transition-group>

                    <div class="main-avatar-holder"
                        :class="{ 'winner-glow': gameResult === 'win' || gameResult === 'blackjack' }">
                        <div class="main-avatar">
                            <span class="emoji-avatar"
                                style="background: radial-gradient(circle, #f09433, #dc2743);">🧔‍♂️</span>
                        </div>
                        <div class="winner-badge" v-if="gameResult === 'win' || gameResult === 'blackjack'">CÂȘTIGĂTOR
                        </div>
                    </div>
                    <transition name="fade">
                        <div class="score-badge mt-2" v-if="gameState !== 'betting'">
                            SCORUL MEU: {{ playerScore }}
                        </div>
                    </transition>
                </div>
            </div>

            <!-- Bottom Action & Control Bar -->
            <div class="control-bar">

                <!-- Player Info & Balance -->
                <div class="player-stats">
                    <div class="stat-row">
                        <span class="player-name">BALANȚA MEA</span>
                        <transition name="fade">
                            <span class="stat up" v-if="lastWin > 0">+${{ lastWin }} ⬆</span>
                        </transition>
                    </div>
                    <div class="chips-info">
                        <span class="chip-icon"></span> ${{ balance }}
                    </div>
                    <transition name="fade">
                        <div class="current-bet mt-1" v-if="currentBet > 0">
                            PARIU: <span class="text-gold">${{ currentBet }}</span>
                        </div>
                    </transition>
                </div>

                <!-- Action Controls (Animated Transitions Between Phases) -->
                <div class="action-controls">
                    <transition name="fade-slide" mode="out-in">

                        <!-- Betting Phase -->
                        <div v-if="gameState === 'betting'" class="controls-wrapper" key="betting">
                            <!-- Custom Bet Input -->
                            <div class="custom-bet-row mb-1">
                                <input type="number" v-model.number="customBetInput" class="custom-bet-input"
                                    placeholder="Sumă..." @keyup.enter="applyCustomBet" />
                                <button class="preset add-btn" @click="applyCustomBet"><span>ADAUGĂ</span></button>
                            </div>
                            <!-- Presets -->
                            <div class="bet-presets mb-2">
                                <button class="preset" @click="addBet(10)"><span>+10</span></button>
                                <button class="preset" @click="addBet(100)"><span>+100</span></button>
                                <button class="preset" @click="addBet(500)"><span>+500</span></button>
                            </div>
                            <!-- Actions -->
                            <div class="buttons-row">
                                <button class="act-btn fold" @click="clearBet"
                                    :disabled="currentBet === 0"><span>ȘTERGE</span></button>
                                <button class="act-btn all-in" @click="addBet(balance)"
                                    :disabled="balance === 0"><span>TOT</span></button>
                                <button class="act-btn pot text-xl" @click="dealCards"
                                    :disabled="currentBet === 0"><span>ÎMPARTE</span></button>
                            </div>
                        </div>

                        <!-- Playing Phase -->
                        <div v-else-if="gameState === 'playerTurn'" class="controls-wrapper controls-center"
                            key="playing">
                            <div class="buttons-row mt-3">
                                <button class="act-btn raise" @click="doubleDown"
                                    :disabled="balance < currentBet || playerHand.length > 2"><span>DUBLEAZĂ</span></button>
                                <button class="act-btn check" @click="stand"><span>STAI</span></button>
                                <button class="act-btn call text-xl" @click="hit"><span>TRAGE</span></button>
                            </div>
                        </div>

                        <!-- Game Over Phase -->
                        <div v-else-if="gameState === 'gameOver'" class="controls-wrapper controls-center"
                            key="gameover">
                            <div class="buttons-row mt-3">
                                <button class="act-btn pot text-xl w-full" @click="resetGame"><span>JOACĂ DIN
                                        NOU</span></button>
                            </div>
                        </div>

                    </transition>
                </div>

            </div>
        </div>

        <!-- Small chat and help icons -->
        <div class="corner-icon bottom-left">💬</div>
        <div class="corner-icon bottom-right">❓</div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const isOpen = ref(false);
const close = () => {
    isOpen.value = false;
    if (typeof mp !== 'undefined') mp.trigger('blackjack:close');
};

// --- Blackjack Game State ---
const gameState = ref('betting'); // betting, playerTurn, dealerTurn, gameOver
const gameMessage = ref('PLASEAZĂ PARIUL');
const gameResult = ref(''); // win, lose, push, bust, blackjack

const balance = ref(0);
const currentBet = ref(0);
const customBetInput = ref(null);
const lastWin = ref(0);
const isProcessing = ref(false);

const playerHand = ref([]);
const dealerHand = ref([]);
const playerScore = ref(0);
const dealerScoreDisplay = ref(0);

const mp = window.mp;

// --- Game Actions ---
const addBet = (amount) => {
    if (gameState.value !== 'betting') return;
    const actualAmount = Math.min(amount, balance.value);
    if (actualAmount > 0) {
        currentBet.value += actualAmount;
        balance.value -= actualAmount;
    }
};

const applyCustomBet = () => {
    if (!customBetInput.value || isNaN(customBetInput.value) || customBetInput.value <= 0) return;
    addBet(customBetInput.value);
    customBetInput.value = null; // reset input
};

const clearBet = () => {
    if (gameState.value !== 'betting') return;
    balance.value += currentBet.value;
    currentBet.value = 0;
};

const dealCards = () => {
    if (currentBet.value === 0 || isProcessing.value) return;
    isProcessing.value = true;
    if (typeof mp !== 'undefined') mp.trigger('blackjack:bet', currentBet.value);

    lastWin.value = 0;
    gameResult.value = '';
    gameMessage.value = 'SE ÎMPART CĂRȚILE...';
};

const hit = () => {
    if (gameState.value !== 'playerTurn' || isProcessing.value) return;
    isProcessing.value = true;
    if (typeof mp !== 'undefined') mp.trigger('blackjack:hit');
};

const doubleDown = () => {
    if (gameState.value !== 'playerTurn' || balance.value < currentBet.value || isProcessing.value) return;
    isProcessing.value = true;
    if (typeof mp !== 'undefined') mp.trigger('blackjack:double');
};

const stand = () => {
    if (gameState.value !== 'playerTurn' || isProcessing.value) return;
    isProcessing.value = true;
    if (typeof mp !== 'undefined') mp.trigger('blackjack:stand');
};

const resetGame = () => {
    currentBet.value = 0;
    playerHand.value = [];
    dealerHand.value = [];
    gameState.value = 'betting';
    gameMessage.value = 'PLASEAZĂ PARIUL';
    gameResult.value = '';
};

// --- Dynamic Card Styling (Fanning Effect) ---
const getCardStyle = (index, total) => {
    const offset = index - (total - 1) / 2;
    const rotation = offset * 12;
    const translateX = offset * 25;
    const translateY = Math.abs(offset) * 8;

    return {
        transform: `rotate(${rotation}deg) translate(${translateX}px, ${translateY}px)`,
        zIndex: index + 1
    };
};

const handleUpdate = (data) => {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    gameState.value = parsed.gameState;
    gameMessage.value = parsed.gameMessage;
    gameResult.value = parsed.gameResult;
    currentBet.value = parsed.currentBet;
    playerHand.value = parsed.playerHand;
    dealerHand.value = parsed.dealerHand;
    playerScore.value = parsed.playerScore;
    dealerScoreDisplay.value = parsed.dealerScore;
    balance.value = parsed.balance;

    // Unlock UI if it's the player's turn or game is over
    if (parsed.gameState === 'playerTurn' || parsed.gameState === 'gameOver' || parsed.gameState === 'betting') {
        isProcessing.value = false;
    }

    if (parsed.gameState === 'gameOver') {
        if (parsed.gameResult === 'win' || parsed.gameResult === 'blackjack') {
            lastWin.value = parsed.currentBet * (parsed.gameResult === 'blackjack' ? 1.5 : 1);
        } else if (parsed.gameResult === 'push') {
            lastWin.value = 0;
        }
    }
};

onMounted(() => {
    if (typeof mp !== 'undefined') {
        mp.events.add('blackjack:open', (initialBalance) => {
            balance.value = initialBalance;
            isOpen.value = true;
            resetGame();
        });

        mp.events.add('blackjack:update', handleUpdate);
    }
});

onUnmounted(() => {
    if (typeof mp !== 'undefined') {
        mp.events.remove('blackjack:open', null);
        mp.events.remove('blackjack:update', handleUpdate);
    }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,700;0,800;0,900;1,800&display=swap');

.poker-wrapper {
    position: fixed;
    inset: 0;
    z-index: 99999;
    font-family: 'Montserrat', sans-serif;
    color: #fff;
    overflow: hidden;
    user-select: none;
    display: flex;
    justify-content: center;
    align-items: center;
}

/* COMPACT GAME CONTAINER */
.compact-table {
    width: 90%;
    max-width: 650px;
    height: 90vh;
    max-height: 850px;
    display: flex;
    flex-direction: column;
    background: #14171d;
    border-radius: 40px;
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.9), inset 0 0 0 2px rgba(255, 255, 255, 0.05);
    position: relative;
}

/* EXIT BUTTON (Moved inside table) */
.exit-container {
    position: absolute;
    top: 25px;
    right: 25px;
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 50;
    cursor: pointer;
}

.exit-container:hover .exit-btn {
    filter: brightness(1.2);
}

.exit-btn {
    background: #fb2e4c;
    color: #fff;
    width: 45px;
    height: 35px;
    font-weight: 900;
    border: none;
    border-radius: 4px;
    font-size: 18px;
    transform: skew(-10deg);
    cursor: pointer;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

.exit-text {
    background: #fceb8b;
    color: #111;
    padding: 2px 8px;
    font-size: 9px;
    font-weight: 900;
    border-radius: 2px;
    margin-top: -6px;
    z-index: 2;
    transform: skew(-10deg);
}

/* FELT AREA */
.felt-area {
    flex: 1;
    background: radial-gradient(circle at center, #2b3342, #1d222b);
    border-radius: 40px 40px 0 0;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    padding: 30px 20px 20px;
}

.felt-border-inner {
    position: absolute;
    inset: 15px;
    border: 3px solid rgba(255, 255, 255, 0.05);
    border-radius: 25px 25px 0 0;
    pointer-events: none;
}

/* TOP: DEALER SECTION */
.dealer-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    z-index: 10;
}

.dealer-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 15px;
    background: rgba(0, 0, 0, 0.3);
    padding: 5px 20px 5px 5px;
    border-radius: 40px;
    border: 1px solid rgba(255, 255, 255, 0.05);
}

.avatar-holder.mini {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    padding: 2px;
    background: linear-gradient(135deg, #aaa, #333);
}

.avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #222;
    overflow: hidden;
}

.emoji-avatar {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 26px;
}

.dealer-details .name {
    font-weight: 900;
    font-size: 11px;
    color: #999;
    letter-spacing: 0.5px;
}

.score-badge {
    background: #1e2128;
    padding: 3px 10px;
    border-radius: 8px;
    border: 1px solid #333;
    font-size: 11px;
    font-weight: 900;
    color: #fff;
    letter-spacing: 0.5px;
    display: inline-block;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

/* CARDS ROW (DEALER) */
.cards-row {
    display: flex;
    gap: 10px;
    min-height: 110px;
    justify-content: center;
    position: relative;
}

.community-card {
    width: 75px;
    height: 110px;
    border-radius: 6px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.4);
    position: relative;
    background: #fff;
    border: 1px solid #aaa;
    transition: all 0.3s;
}

.community-card.back {
    background: radial-gradient(circle at center, #2e4fff, #1b35b8);
    border: 2px solid rgba(255, 255, 255, 0.2);
}

.community-card.back .lion-stamp {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 30px;
    border: 2px dashed rgba(255, 255, 255, 0.4);
    border-radius: 50%;
    padding: 5px;
    opacity: 0.7;
}

.community-card .top {
    position: absolute;
    top: 5px;
    left: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 0.9;
    font-size: 20px;
    font-weight: 900;
}

.community-card .bot {
    position: absolute;
    bottom: 5px;
    right: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 0.9;
    font-size: 20px;
    font-weight: 900;
    transform: rotate(180deg);
}

.community-card .mid {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 35px;
}

/* MIDDLE: TABLE PRINT */
.table-print {
    text-align: center;
    z-index: 1;
    transform: translateY(-20px);
    opacity: 0.8;
}

.crown {
    font-size: 45px;
    margin-bottom: -10px;
    text-shadow: 0 5px 15px rgba(0, 0, 0, 0.8);
}

.pays-text {
    font-size: 22px;
    font-weight: 900;
    color: #fceb8b;
    letter-spacing: -0.5px;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
}

.stands-text {
    font-size: 12px;
    font-weight: 800;
    color: #aaa;
    letter-spacing: 1px;
}

.waiting-badge {
    background: rgba(20, 23, 29, 0.8);
    border: 1px solid #2b3342;
    padding: 8px 30px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 900;
    color: #fff;
    letter-spacing: 1px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    transition: all 0.3s;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
}

.waiting-badge span {
    color: #666;
}

.win-text {
    color: #41d752;
    border-color: #41d752;
    box-shadow: 0 0 15px rgba(65, 215, 82, 0.4);
}

.lose-text {
    color: #fb2e4c;
    border-color: #fb2e4c;
    box-shadow: 0 0 15px rgba(251, 46, 76, 0.4);
}

/* BOTTOM: PLAYER SECTION */
.player-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 10;
    position: relative;
    padding-bottom: 10px;
}

.player-cards-fan {
    position: absolute;
    top: -65px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 80px;
    z-index: -1;
}

.player-cards-fan .card {
    position: absolute;
    width: 60px;
    height: 90px;
    background: #fff;
    border-radius: 5px;
    border: 1px solid #aaa;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.6);
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    transform-origin: bottom center;
}

.player-cards-fan .card .top {
    position: absolute;
    top: 4px;
    left: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 16px;
    font-weight: 900;
    line-height: 0.9;
}

.player-cards-fan .card .bot {
    position: absolute;
    bottom: 4px;
    right: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 16px;
    font-weight: 900;
    line-height: 0.9;
    transform: rotate(180deg);
}

.player-cards-fan .card .mid {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 28px;
}

.main-avatar-holder {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    padding: 4px;
    background: linear-gradient(135deg, #777, #222);
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
    position: relative;
    transition: all 0.3s;
}

.main-avatar-holder.winner-glow {
    background: linear-gradient(135deg, #41d752, #249130);
    box-shadow: 0 0 30px #41d752;
}

.main-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #111;
    overflow: hidden;
}

.main-avatar .emoji-avatar {
    font-size: 45px;
}

.winner-badge {
    background: #41d752;
    color: #111;
    padding: 3px 12px;
    border-radius: 15px;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 1px;
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    border: 2px solid #fff;
    white-space: nowrap;
}

/* CONTROL BAR (BOTTOM DARK AREA) */
.control-bar {
    padding: 20px 25px;
    background: #1a1c22;
    border-radius: 0 0 40px 40px;
    border-top: 2px solid #2b3342;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: inset 0 10px 20px rgba(0, 0, 0, 0.3);
    min-height: 120px;
}

.player-stats {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.stat-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 900;
    font-size: 12px;
}

.player-name {
    color: #ccc;
    letter-spacing: 0.5px;
}

.stat.up {
    color: #41d752;
}

.chips-info {
    background: rgba(0, 0, 0, 0.5);
    padding: 5px 12px;
    border-radius: 15px;
    display: inline-flex;
    align-items: center;
    border: 1px solid #333;
    color: #41d752;
    font-size: 16px;
    font-weight: 900;
    letter-spacing: 0.5px;
}

.chip-icon {
    display: inline-block;
    width: 14px;
    height: 14px;
    background: #41d752;
    border-radius: 50%;
    border: 2px dashed #fff;
    margin-right: 6px;
}

.current-bet {
    font-size: 12px;
    font-weight: 900;
    color: #888;
}

.text-gold {
    color: #fed33f;
}

.action-controls {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    min-width: 250px;
}

.controls-wrapper {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    width: 100%;
}

.controls-center {
    justify-content: center;
    height: 100%;
    padding-top: 10px;
}

/* Custom Bet Input */
.custom-bet-row {
    display: flex;
    gap: 8px;
    align-items: stretch;
    width: 100%;
    margin-bottom: 8px;
}

.custom-bet-input {
    flex: 1;
    background: #101216;
    border: 1px solid #333;
    color: #fff;
    padding: 6px 10px;
    border-radius: 4px;
    font-family: 'Montserrat', sans-serif;
    font-size: 12px;
    font-weight: 800;
    outline: none;
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
    transition: all 0.3s;
}

.custom-bet-input:focus {
    border-color: #41d752;
}

/* Add custom arrow styling removal for webkit */
.custom-bet-input::-webkit-outer-spin-button,
.custom-bet-input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

.add-btn {
    background: #41d752 !important;
    color: #111 !important;
    border-color: #41d752 !important;
}

.add-btn:hover {
    background: #56e866 !important;
}

.bet-presets {
    display: flex;
    gap: 8px;
    width: 100%;
    justify-content: flex-end;
}

.preset {
    background: #2b3342;
    color: #fff;
    border: 1px solid #444;
    border-radius: 4px;
    padding: 4px 12px;
    font-size: 11px;
    font-weight: 900;
    transform: skew(-10deg);
    cursor: pointer;
    transition: all 0.2s;
}

.preset:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.preset:hover:not(:disabled) {
    background: #3c465a;
    border-color: #41d752;
    color: #41d752;
}

.preset>span {
    display: inline-block;
    transform: skew(10deg);
}

.buttons-row {
    display: flex;
    gap: 8px;
    width: 100%;
    justify-content: flex-end;
}

.act-btn {
    height: 42px;
    min-width: 90px;
    padding: 0 15px;
    background: #262a33;
    border: none;
    border-radius: 4px;
    color: #fff;
    font-size: 13px;
    font-weight: 900;
    transform: skew(-15deg);
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.act-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    filter: grayscale(1);
}

.act-btn:hover:not(:disabled) {
    filter: brightness(1.2);
    transform: skew(-15deg) translateY(-2px);
}

.act-btn>span {
    display: inline-block;
    transform: skew(15deg);
    letter-spacing: 0.5px;
}

.act-btn.call {
    color: #5caded;
    border-bottom: 3px solid #5caded;
}

.act-btn.check {
    color: #fed33f;
    border-bottom: 3px solid #fed33f;
}

.act-btn.fold {
    background: #fb2e4c;
    color: #111;
}

.act-btn.raise {
    background: #47e256;
    color: #111;
}

.act-btn.all-in {
    border-bottom: 3px solid #111;
    background: #1f2229;
}

.act-btn.pot {
    background: #2b45ed;
    color: #fff;
    border-bottom: 3px solid #1b35b8;
}

.text-red {
    color: #f22e41;
}

.text-black {
    color: #1c1e22;
}

.mt-1 {
    margin-top: 5px;
}

.mt-2 {
    margin-top: 10px;
}

.mt-3 {
    margin-top: 15px;
}

.mb-1 {
    margin-bottom: 5px;
}

.mb-2 {
    margin-bottom: 10px;
}

.w-full {
    width: 100%;
    min-width: 100%;
}

.text-xl {
    font-size: 16px !important;
}

/* ANIMATIONS */
/* Card Dealing Animation */
.card-deal-enter-active,
.card-fan-enter-active {
    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.card-deal-enter-from {
    opacity: 0;
    transform: translateY(-50px) scale(0.5);
}

.card-fan-enter-from {
    opacity: 0;
    transform: translateY(-30px) scale(0.5) !important;
}

/* Fade Transitions for UI Elements */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Fade-Slide for Action Bar Menus */
.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s ease;
}

.fade-slide-enter-from {
    opacity: 0;
    transform: translateY(15px);
}

.fade-slide-leave-to {
    opacity: 0;
    transform: translateY(-15px);
}

/* MISC ICONS */
.corner-icon {
    position: absolute;
    bottom: 25px;
    width: 45px;
    height: 45px;
    background: #22262d;
    border-radius: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 20px;
    color: #41d752;
    border: 1px solid #313742;
    cursor: pointer;
    z-index: 20;
}

.corner-icon.bottom-left {
    left: 25px;
}

.corner-icon.bottom-right {
    right: 25px;
}

@media (max-width: 600px) {
    .control-bar {
        flex-direction: column;
        align-items: stretch;
        gap: 15px;
        padding: 15px;
    }

    .action-controls {
        align-items: stretch;
    }

    .buttons-row {
        justify-content: space-between;
    }

    .act-btn {
        min-width: 0;
        flex: 1;
        text-align: center;
    }
}
</style>