import { Core } from "@/core";

interface GameSession {
    id: string; // e.g. "player1Id_player2Id"
    player1: PlayerMp;
    player2: PlayerMp;
    betAmount: number;
    player1Roll: [number, number] | null;
    player2Roll: [number, number] | null;
    playAgainCount: number; // tracks how many want to play again
}

const activeGames = new Map<string, GameSession>();
const finishedGames = new Map<string, GameSession>(); // keeping finished games for a bit to allow "Play Again"

// Helper to get active game for a player
const getPlayerGame = (player: PlayerMp): GameSession | undefined => {
    for (const game of activeGames.values()) {
        if (game.player1 === player || game.player2 === player) {
            return game;
        }
    }
    return undefined;
};

// 1. Send invite from Initiator to Target
mp.events.add('diceGame:sendInvite', (player: PlayerMp, targetId: number, betAmount: number) => {
    // Basic validation
    betAmount = Math.floor(betAmount);
    if (!betAmount || betAmount < 1) {
        player.outputChatBox("!{FF0000}[Eroare] !{FFFFFF}Suma invalidă.");
        return;
    }

    const targetPlayer = mp.players.at(targetId);
    if (!targetPlayer || !mp.players.exists(targetPlayer) || targetPlayer === player) {
        player.outputChatBox("!{FF0000}[Eroare] !{FFFFFF}Jucătorul nu a fost găsit sau ești chiar tu.");
        return;
    }

    // Check distance
    const dist = (p1: Vector3, p2: Vector3) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2) + Math.pow(p1.z - p2.z, 2));
    if (dist(player.position, targetPlayer.position) > 5.0) {
        player.outputChatBox("!{FF0000}[Eroare] !{FFFFFF}Jucătorul este prea departe.");
        return;
    }

    // Cancel any pending rematch
    for (const [gId, g] of finishedGames.entries()) {
        if (g.player1 === player || g.player2 === player) {
            finishedGames.delete(gId);
        }
    }

    // Send Invite to target UI
    targetPlayer.call('diceGame:showInvite', [JSON.stringify({
        requesterId: player.id,
        requesterName: player.name || `ID ${player.id}`,
        betAmount: betAmount
    })]);

    player.outputChatBox(`!{00FF00}[Barbut] !{FFFFFF}Ai trimis o invitație lui ${targetPlayer.name} pe $${betAmount.toLocaleString()}.`);
});

// 2. Target responds to invite
mp.events.add('diceGame:respondToInvite', async (player: PlayerMp, requesterId: number, betAmount: number, accepted: boolean) => {
    const requester = mp.players.at(requesterId);

    if (!requester || !mp.players.exists(requester)) {
        if (accepted) player.outputChatBox("!{FF0000}[Eroare] !{FFFFFF}Inițiatorul nu mai este pe server.");
        return;
    }

    if (!accepted) {
        requester.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${player.name} a respins invitația ta.`);
        return;
    }

    // Both accepted. Check funds.
    let reqData: any;
    let targetData: any;
    try {
        reqData = await Core.GetPlayerData(requester);
        targetData = await Core.GetPlayerData(player);

        if (!reqData || !targetData) {
            player.call('diceGame:forceClose');
            return;
        }

        if (!reqData.money || reqData.money.cash < betAmount) {
            requester.outputChatBox("!{FF0000}[Barbut] !{FFFFFF}Nu ai suficienți bani (cash).");
            player.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${requester.name} nu are suficienți bani.`);
            player.call('diceGame:forceClose');
            return;
        }

        if (!targetData.money || targetData.money.cash < betAmount) {
            player.outputChatBox("!{FF0000}[Barbut] !{FFFFFF}Nu ai suficienți bani (cash).");
            requester.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${player.name} nu are suficienți bani.`);
            player.call('diceGame:forceClose');
            return;
        }
    } catch (e) {
        player.call('diceGame:forceClose');
        return;
    }

    // Prevent joining multiple games
    if (getPlayerGame(requester)) {
        player.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${requester.name} este deja într-un joc.`);
        player.call('diceGame:forceClose');
        return;
    }
    if (getPlayerGame(player)) {
        requester.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${player.name} este deja într-un joc.`);
        player.call('diceGame:forceClose');
        return;
    }

    try {
        // Deduct money immediately to prevent exploits
        reqData.money.cash -= betAmount;
        targetData.money.cash -= betAmount;

        await Core.SavePlayer(requester, reqData);
        await Core.SavePlayer(player, targetData);

        const gameId = `${requester.id}_${player.id}_${Date.now()}`;
        const gameSession: GameSession = {
            id: gameId,
            player1: requester,
            player2: player,
            betAmount: betAmount,
            player1Roll: null,
            player2Roll: null,
            playAgainCount: 0
        };

        activeGames.set(gameId, gameSession);

        // Notify clients to open Game UI
        requester.call('diceGame:showGame', [JSON.stringify({
            opponentName: player.name || `ID ${player.id}`,
            betAmount: betAmount
        })]);

        player.call('diceGame:showGame', [JSON.stringify({
            opponentName: requester.name || `ID ${requester.id}`,
            betAmount: betAmount
        })]);

        requester.outputChatBox(`!{00FF00}[Barbut] !{FFFFFF}Jocul a început cu ${player.name}. Miza: $${betAmount.toLocaleString()}`);
        player.outputChatBox(`!{00FF00}[Barbut] !{FFFFFF}Jocul a început cu ${requester.name}. Miza: $${betAmount.toLocaleString()}`);
    } catch (e) {
        player.call('diceGame:forceClose');
    }
});


// 3. Roll Dice
mp.events.add('diceGame:roll', async (player: PlayerMp) => {
    const game = getPlayerGame(player);
    if (!game) return;

    // Roll two dice
    const roll: [number, number] = [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];

    if (game.player1 === player && !game.player1Roll) {
        game.player1Roll = roll;
    } else if (game.player2 === player && !game.player2Roll) {
        game.player2Roll = roll;
    } else {
        return; // Already rolled
    }

    // Notify the other player that this player rolled
    const opponent = game.player1 === player ? game.player2 : game.player1;
    if (mp.players.exists(opponent)) {
        opponent.call('diceGame:opponentRolled');
    }

    // Check if both rolled
    if (game.player1Roll && game.player2Roll) {
        // Resolve Game
        const p1Total = game.player1Roll[0] + game.player1Roll[1];
        const p2Total = game.player2Roll[0] + game.player2Roll[1];

        // Ensure players exist for payouts
        const p1Exists = mp.players.exists(game.player1);
        const p2Exists = mp.players.exists(game.player2);

        let p1Data = p1Exists ? await Core.GetPlayerData(game.player1) : null;
        let p2Data = p2Exists ? await Core.GetPlayerData(game.player2) : null;

        // Determine winner: 1 (Player1), 2 (Player2), 3 (Draw)
        // From Player1's perspective: 1 = Win, 2 = Lose, 3 = Draw
        // From Player2's perspective: 1 = Win, 2 = Lose, 3 = Draw
        let p1WinnerState = 3;
        let p2WinnerState = 3;

        const pot = game.betAmount * 2;

        if (p1Total > p2Total) {
            p1WinnerState = 1; // P1 wins
            p2WinnerState = 2; // P2 loses
            if (p1Data) {
                p1Data.money.cash += pot;
                await Core.SavePlayer(game.player1, p1Data);
                await Core.SavePlayerToDatabase(game.player1);
            }
        } else if (p2Total > p1Total) {
            p1WinnerState = 2; // P1 loses
            p2WinnerState = 1; // P2 wins
            if (p2Data) {
                p2Data.money.cash += pot;
                await Core.SavePlayer(game.player2, p2Data);
                await Core.SavePlayerToDatabase(game.player2);
            }
        } else {
            // Draw - refund
            if (p1Data) {
                p1Data.money.cash += game.betAmount;
                await Core.SavePlayer(game.player1, p1Data);
                await Core.SavePlayerToDatabase(game.player1);
            }
            if (p2Data) {
                p2Data.money.cash += game.betAmount;
                await Core.SavePlayer(game.player2, p2Data);
                await Core.SavePlayerToDatabase(game.player2);
            }
        }

        // Send results
        if (p1Exists) {
            game.player1.call('diceGame:showResults', [JSON.stringify({
                playerDice: game.player1Roll,
                opponentDice: game.player2Roll,
                playerTotal: p1Total,
                opponentTotal: p2Total,
                winner: p1WinnerState
            })]);
            game.player1.outputChatBox(`!{FFAA00}[Barbut] !{FFFFFF}Ai obținut ${p1Total}, adversarul a obținut ${p2Total}.`);
        }

        if (p2Exists) {
            game.player2.call('diceGame:showResults', [JSON.stringify({
                playerDice: game.player2Roll,
                opponentDice: game.player1Roll,
                playerTotal: p2Total,
                opponentTotal: p1Total,
                winner: p2WinnerState
            })]);
            game.player2.outputChatBox(`!{FFAA00}[Barbut] !{FFFFFF}Ai obținut ${p2Total}, adversarul a obținut ${p1Total}.`);
        }

        // Clean up
        finishedGames.set(game.id, game);
        activeGames.delete(game.id);

        // Auto-delete from finished games after 30 seconds if they don't click play again
        setTimeout(() => {
            if (finishedGames.has(game.id)) {
                finishedGames.delete(game.id);
            }
        }, 30000);
    }
});

// 4. Play Again
mp.events.add('diceGame:playAgain', async (player: PlayerMp) => {
    // Check if player has a recently finished game where they are participant
    let recentGame: GameSession | undefined;
    for (const game of finishedGames.values()) {
        if (game.player1 === player || game.player2 === player) {
            recentGame = game;
            break;
        }
    }

    if (!recentGame) {
        player.outputChatBox("!{FF0000}[Barbut] !{FFFFFF}Meciul a expirat. Trimite o nouă invitație.");
        player.call('diceGame:forceClose');
        return;
    }

    recentGame.playAgainCount = (recentGame.playAgainCount || 0) + 1;

    const opponent = recentGame.player1 === player ? recentGame.player2 : recentGame.player1;

    if (recentGame.playAgainCount < 2) {
        player.outputChatBox("!{FFAA00}[Barbut] !{FFFFFF}Ai cerut revanșa. Așteptăm adversarul...");
        if (mp.players.exists(opponent)) {
            opponent.outputChatBox(`!{FFAA00}[Barbut] !{FFFFFF}${player.name} vrea să joace din nou pe $${recentGame.betAmount.toLocaleString()}!`);
        }
    } else {
        // Both want to play again
        finishedGames.delete(recentGame.id);

        if (!mp.players.exists(opponent)) {
            player.outputChatBox(`!{FF0000}[Eroare] !{FFFFFF}Adversarul nu mai este online.`);
            player.call('diceGame:forceClose');
            return;
        }

        const betAmount = recentGame.betAmount;

        // Check funds
        const pData = await Core.GetPlayerData(player);
        const oppData = await Core.GetPlayerData(opponent);

        if (!pData || !oppData) return;

        if (!pData.money || pData.money.cash < betAmount) {
            player.outputChatBox("!{FF0000}[Barbut] !{FFFFFF}Nu ai suficienți bani (cash) pentru revanșă.");
            opponent.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${player.name} nu are suficienți bani.`);
            player.call('diceGame:forceClose');
            opponent.call('diceGame:forceClose');
            return;
        }

        if (!oppData.money || oppData.money.cash < betAmount) {
            opponent.outputChatBox("!{FF0000}[Barbut] !{FFFFFF}Nu ai suficienți bani (cash) pentru revanșă.");
            player.outputChatBox(`!{FF0000}[Barbut] !{FFFFFF}${opponent.name} nu are suficienți bani.`);
            player.call('diceGame:forceClose');
            opponent.call('diceGame:forceClose');
            return;
        }

        // Deduct
        pData.money.cash -= betAmount;
        oppData.money.cash -= betAmount;

        await Core.SavePlayer(player, pData);
        await Core.SavePlayer(opponent, oppData);

        // Make new session matching old one layout
        const newGame: GameSession = {
            id: `${recentGame.player1.id}_${recentGame.player2.id}_${Date.now()}`,
            player1: recentGame.player1,
            player2: recentGame.player2,
            betAmount: betAmount,
            player1Roll: null,
            player2Roll: null,
            playAgainCount: 0
        };

        activeGames.set(newGame.id, newGame);

        // Tell clients to restart UI states
        player.call('diceGame:showGame', [JSON.stringify({
            opponentName: opponent.name || `ID ${opponent.id}`,
            betAmount: betAmount
        })]);

        opponent.call('diceGame:showGame', [JSON.stringify({
            opponentName: player.name || `ID ${player.id}`,
            betAmount: betAmount
        })]);

        player.outputChatBox(`!{00FF00}[Barbut] !{FFFFFF}Revanșa a început! Miza: $${betAmount.toLocaleString()}`);
        opponent.outputChatBox(`!{00FF00}[Barbut] !{FFFFFF}Revanșa a început! Miza: $${betAmount.toLocaleString()}`);
    }
});

// 5. Cancel/Leave Game
const cancelGame = async (game: GameSession, disconnectedPlayer?: PlayerMp) => {
    // Refund both if game wasn't completed
    if (activeGames.has(game.id)) {
        activeGames.delete(game.id);

        const refund = async (p: PlayerMp) => {
            if (mp.players.exists(p)) {
                const data = await Core.GetPlayerData(p);
                if (data) {
                    data.money.cash += game.betAmount;
                    await Core.SavePlayer(p, data);
                    await Core.SavePlayerToDatabase(p);
                    p.outputChatBox("!{FFAA00}[Barbut] !{FFFFFF}Jocul a fost anulat. Miza ți-a fost returnată.");
                }
            } else if (p === disconnectedPlayer) {
                // To avoid money loss for the disconnected player, we would need to push to DB directly,
                // but usually Core.SavePlayerToDatabase handles disconnects automatically.
                // Doing it here just in case:
                try {
                    const data = await Core.GetPlayerData(p); // might fetch from db if memory cleared
                    if (data) {
                        data.money.cash += game.betAmount;
                        import("@/database/models/Accounts").then(m => {
                            m.Account.update(data, { where: { rgscid: p.rgscId } }).catch(() => { })
                        });
                    }
                } catch (e) { }
            }
        };

        await refund(game.player1);
        await refund(game.player2);
    }
};

mp.events.add('diceGame:leaveGame', async (player: PlayerMp) => {
    const game = getPlayerGame(player);
    if (game) {
        await cancelGame(game);

        // Notify the opponent the game was cancelled
        const opponent = game.player1 === player ? game.player2 : game.player1;
        if (mp.players.exists(opponent)) {
            opponent.call('diceGame:forceClose');
            opponent.outputChatBox("!{FFAA00}[Barbut] !{FFFFFF}Adversarul a anulat meciul.");
        }
    }
});

mp.events.add('diceGame:closeCreator', async (player: PlayerMp) => {
    const game = getPlayerGame(player);
    if (game) {
        await cancelGame(game);

        // Notify the opponent the game was cancelled
        const opponent = game.player1 === player ? game.player2 : game.player1;
        if (mp.players.exists(opponent)) {
            opponent.call('diceGame:forceClose');
            opponent.outputChatBox("!{FFAA00}[Barbut] !{FFFFFF}Adversarul a anulat meciul.");
        }
    }
});

mp.events.add('playerQuit', async (player: PlayerMp) => {
    const game = getPlayerGame(player);
    if (game) {
        const opponent = game.player1 === player ? game.player2 : game.player1;
        if (mp.players.exists(opponent)) {
            opponent.call('diceGame:forceClose');
            opponent.outputChatBox("!{FFAA00}[Barbut] !{FFFFFF}Adversarul a părăsit serverul.");
        }
        await cancelGame(game, player);
    }
});
