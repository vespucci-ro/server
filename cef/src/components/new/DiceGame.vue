<template>
    <div class="dice-game-overlay" v-if="isOpen">
        <!-- View: Invitation Creator (Initiator) -->
        <div v-if="view === 'invite_creator'" class="dice-game-container invite-container">
            <div class="header">
                <div class="header-content">
                    <h1>Meci de barbut</h1>
                    <p>Setează miza jocului pentru a-i trimite invitația lui {{ opponentName }}</p>
                </div>
                <button class="close-btn" @click="close">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="invite-card">
                <div class="invite-text-section">
                    <h3>Inițiază o provocare</h3>
                    <p>
                        Alege suma pe care vrei să o pariezi împotriva lui <span class="highlight">{{ opponentName
                            }}</span>.
                        Dacă acceptă, suma va fi reținută din portofelul vostru cash.
                    </p>
                </div>

                <div class="bet-inputs">
                    <div class="input-box">
                        <span class="label">Adversar</span>
                        <div class="value-display">{{ opponentName }}</div>
                    </div>
                    <div class="input-box editable">
                        <span class="label">Suma de joc</span>
                        <div class="amount-wrapper">
                            <span class="currency">$</span>
                            <input type="number" v-model.number="betAmount" @input="validateBet" min="1" />
                        </div>
                    </div>
                </div>
            </div>

            <div class="actions">
                <button class="action-btn cancel" @click="close">
                    Anulează
                </button>
                <button class="action-btn confirm" @click="sendInvite">
                    Trimite Invitația
                </button>
            </div>
        </div>

        <!-- View: Active Game / Results -->
        <div v-if="view === 'game'" class="dice-game-container game-container">
            <!-- Header -->
            <div class="header">
                <div class="header-content">
                    <h1>Meci joc de zaruri</h1>
                    <p>Vezi desfășurarea meciului și câștigătorul mai jos</p>
                </div>
                <button class="close-btn" @click="closeGame">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <!-- Players Section -->
            <div class="players-grid">
                <!-- Player 1 -->
                <div class="player-card" :class="{ 'winner': winner === 1 }">
                    <div class="player-info">
                        <div class="avatar-container">
                            <div class="system-avatar">
                                <i class="fas fa-user-astronaut"></i>
                            </div>
                        </div>
                        <div class="details">
                            <span class="name">Tu</span>
                            <span class="role">Jucător 1</span>
                        </div>
                    </div>
                    <div class="dice-section">
                        <div class="dice-slots" :class="{ 'rolling-anim': isRolling }">
                            <div class="dice-slot">
                                <i v-if="results.player[0]" :class="getDiceIcon(results.player[0])"></i>
                                <span v-else>?</span>
                            </div>
                            <div class="dice-slot">
                                <i v-if="results.player[1]" :class="getDiceIcon(results.player[1])"></i>
                                <span v-else>?</span>
                            </div>
                        </div>
                        <div class="total-box">
                            {{ results.playerTotal || 'N/A' }}
                        </div>
                    </div>
                </div>

                <!-- Player 2 -->
                <div class="player-card" :class="{ 'winner': winner === 2 }">
                    <div class="player-info">
                        <div class="avatar-container">
                            <div class="system-avatar">
                                <i class="fas fa-user-astronaut"></i>
                            </div>
                        </div>
                        <div class="details">
                            <span class="name">{{ opponentName }}</span>
                            <span class="role">Jucător 2</span>
                        </div>
                    </div>
                    <div class="dice-section">
                        <div class="dice-slots" :class="{ 'rolling-anim': isRolling }">
                            <div class="dice-slot">
                                <i v-if="results.system[0]" :class="getDiceIcon(results.system[0])"></i>
                                <span v-else>?</span>
                            </div>
                            <div class="dice-slot">
                                <i v-if="results.system[1]" :class="getDiceIcon(results.system[1])"></i>
                                <span v-else>?</span>
                            </div>
                        </div>
                        <div class="total-box">
                            {{ results.systemTotal || 'N/A' }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bet Info -->
            <div class="bet-info-bar">
                <div class="bet-item">
                    <span class="label">Sumă în joc</span>
                    <span class="value money">${{ betAmount.toLocaleString() }}</span>
                </div>
                <div class="divider"></div>
                <div class="bet-item">
                    <span class="label">Profit sesiune</span>
                    <span class="value" :class="{ 'profit': sessionEarnings > 0, 'loss': sessionEarnings < 0 }">
                        {{ sessionEarnings >= 0 ? '+' : '-' }}${{ Math.abs(sessionEarnings).toLocaleString() }}
                    </span>
                </div>
            </div>

            <!-- Footer / Status -->
            <div class="status-box" :class="{ 'result-active': winner !== 0 }">
                <div class="status-content">
                    <template v-if="winner === 1">
                        <h3 class="win-text">Ai câștigat!</h3>
                        <p>Felicitări! Ai câștigat ${{ betAmount.toLocaleString() }}.</p>
                    </template>
                    <template v-else-if="winner === 2">
                        <h3 class="loss-text">Ai pierdut!</h3>
                        <p>Ai pierdut ${{ betAmount.toLocaleString() }} în favoarea lui {{ opponentName }}.</p>
                    </template>
                    <template v-else-if="winner === 3">
                        <h3>Egalitate!</h3>
                        <p>Nimeni nu a câștigat, suma a fost returnată.</p>
                    </template>
                    <template v-else-if="isRolling">
                        <h3 class="spin-text text-amber-500">Se decriptează zarurile...</h3>
                        <p>Așteptăm finalizarea calculelor de la server.</p>
                    </template>
                    <template v-else-if="!hasRolled">
                        <h3>Rândul tău</h3>
                        <p>Apasă pe buton pentru a da cu zarul.</p>
                    </template>
                    <template v-else>
                        <h3 class="spin-text text-amber-500">În desfășurare</h3>
                        <p>Așteptăm ca adversarul să dea cu zarul...</p>
                    </template>
                </div>
                <div class="status-icon" :class="{ 'spin': isRolling || (!hasRolled && winner === 0) }">
                    <i v-if="isRolling" class="fas fa-sync-alt"></i>
                    <i v-else-if="winner === 1" class="fas fa-trophy text-[#FF3251]"></i>
                    <i v-else-if="winner === 2" class="fas fa-skull"></i>
                    <i v-else class="fas fa-dice"></i>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="actions">
                <button v-if="winner === 0" class="action-btn confirm" @click="rollDice"
                    :disabled="hasRolled || winner !== 0">
                    {{ hasRolled ? 'Se așteaptă...' : 'Dă cu zarul' }}
                </button>
                <button v-if="winner !== 0" class="action-btn cancel" @click="closeGame">
                    Închide
                </button>
                <button v-if="winner !== 0" class="action-btn confirm" @click="playAgain">
                    Joacă din nou
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';

const isOpen = ref(false);
const view = ref<'invite_creator' | 'game'>('invite_creator');
const betAmount = ref<number>(100);
const opponentId = ref(0);
const opponentName = ref('');
const sessionEarnings = ref(0);
const mp = window.mp;

const hasRolled = ref(false);
const isRolling = ref(false);
const winner = ref(0); // 0: none, 1: player, 2: opponent, 3: draw

const results = reactive<{ player: (number | null)[], system: (number | null)[], playerTotal: number, systemTotal: number }>({
    player: [null, null],
    system: [null, null],
    playerTotal: 0,
    systemTotal: 0
});

let rollAnimInterval: any = null;

const getDiceIcon = (value: number | null) => {
    const icons: Record<number, string> = {
        1: 'fas fa-dice-one',
        2: 'fas fa-dice-two',
        3: 'fas fa-dice-three',
        4: 'fas fa-dice-four',
        5: 'fas fa-dice-five',
        6: 'fas fa-dice-six'
    };
    return value ? icons[value] : 'fas fa-dice-d6';
};

const validateBet = () => {
    if (betAmount.value < 1) betAmount.value = 1;
};

const sendInvite = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('diceGame:sendInvite', opponentId.value, betAmount.value);
    }
    close();
};

const rollDice = () => {
    if (hasRolled.value) return;
    hasRolled.value = true;

    if (typeof mp !== 'undefined') {
        mp.trigger('diceGame:roll');
    }
};

const playAgain = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('diceGame:playAgain');
    }
};

const startVisualRoll = () => {
    isRolling.value = true;
    if (rollAnimInterval) clearInterval(rollAnimInterval);

    rollAnimInterval = setInterval(() => {
        if (!results.playerTotal) {
            results.player = [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
        }
        if (!results.systemTotal) {
            results.system = [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
        }
    }, 100);
};

const stopVisualRoll = () => {
    isRolling.value = false;
    if (rollAnimInterval) {
        clearInterval(rollAnimInterval);
        rollAnimInterval = null;
    }
};

const resetGameState = () => {
    hasRolled.value = false;
    isRolling.value = false;
    winner.value = 0;
    results.player = [null, null];
    results.system = [null, null];
    results.playerTotal = 0;
    results.systemTotal = 0;
    stopVisualRoll();
};

const close = () => {
    isOpen.value = false;
    if (typeof mp !== 'undefined') {
        mp.trigger('diceGame:closeCreator');
    }
};

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen.value) {
        close();
    }
});

const closeGame = () => {
    isOpen.value = false;
    if (typeof mp !== 'undefined') {
        mp.trigger('diceGame:leaveGame');
    }
}

const handleShowInviteCreator = (data: any) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
    opponentId.value = parsed.targetId;
    opponentName.value = parsed.targetName;
    betAmount.value = 1000;
    view.value = 'invite_creator';
    isOpen.value = true;
};

const handleShowGame = (data: any) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
    opponentName.value = parsed.opponentName;
    betAmount.value = parsed.betAmount;
    view.value = 'game';
    resetGameState();
    isOpen.value = true;
};

const handleShowResults = (data: any) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;

    // Animate for a brief moment before resolving
    startVisualRoll();
    setTimeout(() => {
        stopVisualRoll();
        results.player = parsed.playerDice;
        results.system = parsed.opponentDice;
        results.playerTotal = parsed.playerTotal;
        results.systemTotal = parsed.opponentTotal;
        winner.value = parsed.winner; // 1 = you win, 2 = opponent wins, 3 = draw

        if (winner.value === 1) sessionEarnings.value += betAmount.value;
        else if (winner.value === 2) sessionEarnings.value -= betAmount.value;
    }, 1200);
};

onMounted(() => {
    mp.events.add('diceGame:showInviteCreator', handleShowInviteCreator);
    mp.events.add('diceGame:showGame', handleShowGame);
    mp.events.add('diceGame:showResults', handleShowResults);

    // Hide if vehicle gets destroyed or smth external interrupts
    mp.events.add('diceGame:forceClose', () => {
        isOpen.value = false;
    });
});

onUnmounted(() => {
    stopVisualRoll();
    mp.events.remove('diceGame:showInviteCreator', handleShowInviteCreator);
    mp.events.remove('diceGame:showGame', handleShowGame);
    mp.events.remove('diceGame:showResults', handleShowResults);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700;900&display=swap');

.dice-game-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Montserrat', sans-serif;
    z-index: 1000;
}

.dice-game-container {
    width: 620px;
    background: rgba(18, 18, 18, 0.98);
    border-radius: 24px;
    padding: 30px;
    position: relative;
    overflow: hidden;
}

.dice-game-container::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle at center top, rgba(255, 50, 81, 0.1) 0%, transparent 60%);
    pointer-events: none;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 30px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    padding-bottom: 15px;
}

.header h1 {
    color: white;
    font-weight: 800;
    font-size: 24px;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.header p {
    color: rgba(255, 255, 255, 0.4);
    font-size: 13px;
    margin: 5px 0 0 0;
}

.close-btn {
    background: rgba(255, 255, 255, 0.05);
    border: none;
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.close-btn:hover {
    background: #FF3251;
}

/* Invite Screen Specifics */
.invite-card {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    padding: 25px;
    margin-bottom: 25px;
}

.invite-text-section h3 {
    margin: 0;
    color: white;
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 12px;
}

.invite-text-section p {
    color: rgba(255, 255, 255, 0.5);
    font-size: 14px;
    line-height: 1.6;
}

.highlight {
    color: white;
    font-weight: 700;
}

.bet-inputs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 25px;
}

.input-box {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    padding: 15px 20px;
    display: flex;
    flex-direction: column;
}

.input-box.editable {
    border-color: rgba(255, 50, 81, 0.3);
    background: rgba(255, 50, 81, 0.05);
}

.input-box .label {
    color: rgba(255, 255, 255, 0.3);
    font-size: 10px;
    text-transform: uppercase;
    font-weight: 700;
    letter-spacing: 1px;
    margin-bottom: 8px;
}

.input-box .value-display {
    color: white;
    font-weight: 600;
    font-size: 16px;
}

.amount-wrapper {
    display: flex;
    align-items: center;
    gap: 5px;
}

.amount-wrapper .currency {
    color: #FF3251;
    font-weight: 800;
    font-size: 18px;
}

.input-box input {
    background: transparent;
    border: none;
    color: white;
    font-family: inherit;
    font-size: 20px;
    font-weight: 700;
    width: 100%;
    outline: none;
    -webkit-appearance: none;
    appearance: none;
}

input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

/* Game Grid and Cards */
.players-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
}

.player-card {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.04);
    border-radius: 16px;
    padding: 20px;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.player-card.winner {
    border-color: rgba(255, 50, 81, 0.6);
    background: rgba(255, 50, 81, 0.08);
    transform: translateY(-4px);
    box-shadow: 0 15px 35px rgba(255, 50, 81, 0.15);
}

.player-info {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
}

.avatar-container {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.05);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.5);
}

.system-avatar {
    font-size: 20px;
    color: rgba(255, 255, 255, 0.4);
}

.player-card.winner .system-avatar {
    color: #FF3251;
}

.player-info .details {
    display: flex;
    flex-direction: column;
}

.player-info .name {
    color: white;
    font-weight: 700;
    font-size: 16px;
}

.player-info .role {
    color: rgba(255, 255, 255, 0.3);
    font-size: 10px;
    text-transform: uppercase;
    font-weight: 700;
    margin-top: 2px;
}

.dice-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(0, 0, 0, 0.2);
    padding: 15px;
    border-radius: 12px;
}

.dice-slots {
    display: flex;
    gap: 10px;
}

.rolling-anim .dice-slot {
    animation: shake 0.2s infinite;
}

@keyframes shake {
    0% {
        transform: rotate(0deg);
    }

    25% {
        transform: rotate(5deg) translateY(-2px);
    }

    50% {
        transform: rotate(0deg);
    }

    75% {
        transform: rotate(-5deg) translateY(2px);
    }

    100% {
        transform: rotate(0deg);
    }
}

.dice-slot {
    width: 45px;
    height: 45px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

.dice-slot i {
    color: #FF3251;
    filter: drop-shadow(0 2px 5px rgba(255, 50, 81, 0.4));
}

.total-box {
    background: rgba(255, 255, 255, 0.05);
    padding: 8px 16px;
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 800;
    min-width: 50px;
    text-align: center;
    font-size: 14px;
    border: 1px solid rgba(255, 255, 255, 0.05);
}

.player-card.winner .total-box {
    background: #FF3251;
    color: white;
    border-color: #FF3251;
    box-shadow: 0 4px 15px rgba(255, 50, 81, 0.4);
}

.bet-info-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 30px;
    margin-bottom: 20px;
    background: rgba(0, 0, 0, 0.3);
    padding: 15px;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.03);
}

.bet-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
}

.bet-item .label {
    color: rgba(255, 255, 255, 0.2);
    font-size: 10px;
    text-transform: uppercase;
    font-weight: 800;
    letter-spacing: 1px;
}

.bet-item .value {
    font-weight: 800;
    font-size: 16px;
}

.bet-info-bar .divider {
    width: 1px;
    height: 30px;
    background: rgba(255, 255, 255, 0.05);
}

.bet-info-bar .money,
.profit {
    color: #2ecc71;
}

.loss {
    color: #FF3251;
}

.status-box {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
}

.status-content h3 {
    margin: 0;
    color: white;
    font-size: 16px;
    font-weight: 800;
}

.status-content p {
    margin: 6px 0 0 0;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);
}

.status-icon {
    width: 45px;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: rgba(255, 255, 255, 0.2);
    background: rgba(0, 0, 0, 0.3);
    border-radius: 12px;
}

.win-text {
    color: #2ecc71 !important;
}

.loss-text {
    color: #FF3251 !important;
}

.actions {
    display: flex;
    gap: 15px;
}

.action-btn {
    flex: 1;
    height: 55px;
    border-radius: 14px;
    font-weight: 800;
    font-size: 14px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    letter-spacing: 0.5px;
}

.action-btn.confirm {
    background: #FF3251;
    color: white;
    box-shadow: 0 10px 25px rgba(255, 50, 81, 0.25);
}

.action-btn.confirm:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 15px 35px rgba(255, 50, 81, 0.35);
    background: #ff4763;
}

.action-btn.cancel {
    background: rgba(0, 0, 0, 0.4);
    color: rgba(255, 255, 255, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.action-btn.cancel:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
    color: white;
}

.action-btn:disabled {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.3);
    box-shadow: none;
    cursor: not-allowed;
}

.spin {
    animation: spin 3s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}
</style>
