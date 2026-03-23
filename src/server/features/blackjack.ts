import { Core } from "@/core";

interface Card {
    id: string;
    suit: string;
    rank: string;
    value: number;
    suitSymbol: string;
    colorClass: string;
    hidden: boolean;
}

interface BlackjackSession {
    player: PlayerMp;
    bet: number;
    playerHand: Card[];
    dealerHand: Card[];
    deck: Card[];
    status: 'betting' | 'playerTurn' | 'dealerTurn' | 'gameOver';
    result: string;
    message: string;
}

const sessions = new Map<number, BlackjackSession>();

const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const getSuitSymbol = (suit: string) => {
    switch (suit) {
        case 'hearts': return '♥';
        case 'diamonds': return '♦';
        case 'clubs': return '♣';
        case 'spades': return '♠';
        default: return '';
    }
};

const getCardColorClass = (suit: string) => {
    return (suit === 'hearts' || suit === 'diamonds') ? 'text-red' : 'text-black';
};

const getCardValue = (rank: string) => {
    if (['J', 'Q', 'K'].includes(rank)) return 10;
    if (rank === 'A') return 11;
    return parseInt(rank);
};

const createDeck = () => {
    let newDeck: Card[] = [];
    let cardIdCounter = 0;
    for (let i = 0; i < 4; i++) {
        for (const suit of suits) {
            for (const rank of ranks) {
                newDeck.push({
                    id: `card_${cardIdCounter++}_${Date.now()}`,
                    suit,
                    rank,
                    value: getCardValue(rank),
                    suitSymbol: getSuitSymbol(suit),
                    colorClass: getCardColorClass(suit),
                    hidden: false
                });
            }
        }
    }
    return newDeck.sort(() => Math.random() - 0.5);
};

const calculateScore = (hand: Card[]) => {
    let score = 0;
    let aces = 0;
    for (const card of hand) {
        if (!card.hidden) {
            score += card.value;
            if (card.rank === 'A') aces += 1;
        }
    }
    while (score > 21 && aces > 0) {
        score -= 10;
        aces -= 1;
    }
    return score;
};

async function syncSession(session: BlackjackSession) {
    const pData = await Core.GetPlayerData(session.player);
    const data = {
        gameState: session.status,
        gameMessage: session.message,
        gameResult: session.result,
        currentBet: session.bet,
        playerHand: session.playerHand,
        dealerHand: session.dealerHand,
        playerScore: calculateScore(session.playerHand),
        dealerScore: calculateScore(session.dealerHand),
        balance: pData ? pData.money.cash : 0
    };
    session.player.call('blackjack:update', [JSON.stringify(data)]);
}

mp.events.add('blackjack:requestOpen', async (player: PlayerMp) => {
    const pData = await Core.GetPlayerData(player);
    if (!pData) return;

    player.call('blackjack:open', [pData.money ? pData.money.cash : 0]);
});

mp.events.add('blackjack:start', async (player: PlayerMp, bet: number) => {
    const pData = await Core.GetPlayerData(player);
    if (!pData || !pData.money || pData.money.cash < bet || bet <= 0) {
        player.outputChatBox("!{FF0000}[Blackjack] !{FFFFFF}Nu ai suficienți bani.");
        return;
    }

    pData.money.cash -= bet;
    await Core.SavePlayer(player, pData);

    const deck = createDeck();
    const playerHand = [deck.pop()!, deck.pop()!];
    const dealerHand = [deck.pop()!, deck.pop()!];
    dealerHand[1].hidden = true;

    const session: BlackjackSession = {
        player,
        bet,
        playerHand,
        dealerHand,
        deck,
        status: 'playerTurn',
        result: '',
        message: 'RÂNDUL TĂU'
    };

    const pScore = calculateScore(playerHand);
    if (pScore === 21) {
        dealerHand[1].hidden = false;
        const dScore = calculateScore(dealerHand);
        if (dScore === 21) {
            session.status = 'gameOver';
            session.result = 'push';
            session.message = 'EGALITATE (BLACKJACK)';
            pData.money.cash += bet;
        } else {
            session.status = 'gameOver';
            session.result = 'blackjack';
            session.message = 'BLACKJACK!';
            pData.money.cash += bet + (bet * 1.5);
        }
        await Core.SavePlayer(player, pData);
    }

    sessions.set(player.id, session);
    await syncSession(session);
});

mp.events.add('blackjack:hit', async (player: PlayerMp) => {
    const session = sessions.get(player.id);
    if (!session || session.status !== 'playerTurn') return;

    session.playerHand.push(session.deck.pop()!);
    const score = calculateScore(session.playerHand);

    if (score > 21) {
        session.status = 'gameOver';
        session.result = 'bust';
        session.message = 'AI DEPĂȘIT!';
    }

    await syncSession(session);
});

mp.events.add('blackjack:double', async (player: PlayerMp) => {
    const session = sessions.get(player.id);
    if (!session || session.status !== 'playerTurn') return;

    const pData = await Core.GetPlayerData(player);
    if (!pData || !pData.money || pData.money.cash < session.bet) {
        player.outputChatBox("!{FF0000}[Blackjack] !{FFFFFF}Nu ai suficienți bani.");
        return;
    }

    pData.money.cash -= session.bet;
    session.bet *= 2;
    await Core.SavePlayer(player, pData);

    session.playerHand.push(session.deck.pop()!);
    const score = calculateScore(session.playerHand);

    if (score > 21) {
        session.status = 'gameOver';
        session.result = 'bust';
        session.message = 'AI DEPĂȘIT!';
        await syncSession(session);
    } else {
        await handleDealerTurn(session);
    }
});

mp.events.add('blackjack:stand', async (player: PlayerMp) => {
    const session = sessions.get(player.id);
    if (!session || session.status !== 'playerTurn') return;

    await handleDealerTurn(session);
});

async function handleDealerTurn(session: BlackjackSession) {
    session.status = 'dealerTurn';
    session.message = 'RÂNDUL CASEI';
    session.dealerHand[1].hidden = false;
    await syncSession(session);

    while (calculateScore(session.dealerHand) < 17) {
        await new Promise(resolve => setTimeout(resolve, 800));
        session.dealerHand.push(session.deck.pop()!);
        await syncSession(session);
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    const dScore = calculateScore(session.dealerHand);
    const pScore = calculateScore(session.playerHand);
    const pData = await Core.GetPlayerData(session.player);
    if (!pData) return;

    if (dScore > 21) {
        session.result = 'win';
        session.message = 'CASA DEPĂȘEȘTE - AI CÂȘTIGAT!';
        pData.money.cash += session.bet * 2;
    } else if (dScore > pScore) {
        session.result = 'lose';
        session.message = 'CASA CÂȘTIGĂ';
    } else if (dScore < pScore) {
        session.result = 'win';
        session.message = 'AI CÂȘTIGAT!';
        pData.money.cash += session.bet * 2;
    } else {
        session.result = 'push';
        session.message = 'EGALITATE';
        pData.money.cash += session.bet;
    }

    session.status = 'gameOver';
    await Core.SavePlayer(session.player, pData);
    await syncSession(session);
}

mp.events.add('blackjack:reset', (player: PlayerMp) => {
    sessions.delete(player.id);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    sessions.delete(player.id);
});
