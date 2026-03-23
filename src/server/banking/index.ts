import { Core } from "../core";
import { BankingTransaction } from "../database/models/Transactions";
import { DiscordLogger } from "../utils/discord-logger";

const updateClientTransactions = async (player: PlayerMp) => {
    try {
        const transactions = await BankingTransaction.findAll({
            where: {
                sender_rgscId: parseInt(player.rgscId)
            },
            order: [['created_at', 'DESC']],
            limit: 10
        });

        const history = transactions.map(t => ({
            type: t.getDataValue('type'),
            amount: t.getDataValue('amount'),
            description: t.getDataValue('description'),
            date: t.getDataValue('created_at'),
            receiver: t.getDataValue('receiver_name')
        }));

        player.call('client:banking:history', [JSON.stringify(history)]);
    } catch (e) {
        console.error("Error fetching transactions:", e);
    }
}

mp.events.add('server:banking:withdraw', async (player: PlayerMp, amount: number) => {
    if (!player || !mp.players.exists(player)) return;
    if (amount <= 0) return player.call('Notifications:Show', ['error', 'Error', `Suma invalida.`])

    const data = await Core.GetPlayerData(player);
    if (!data) return;

    if (!data.money) data.money = { cash: 0, bank: 0 };

    if (data.money.bank < amount) {
        return player.call('Notifications:Show', ['error', 'Error', `Fonduri insuficiente in banca.`])
    }

    data.money.bank -= amount;
    data.money.cash += amount;

    await Core.SavePlayer(player, data);
    await Core.SavePlayerToDatabase(player);

    // Save Transaction
    await BankingTransaction.create({
        sender_rgscId: parseInt(player.rgscId),
        sender_name: data.name,
        type: 'withdraw',
        amount: amount,
        description: 'Retragere ATM/Banca'
    });

    player.call('Notifications:Show', ['success', 'Success', `Ai retras $${Core.FormatMoney(amount)}.`])
    player.call('client:banking:update', [data.money.bank, data.money.cash]);
    await updateClientTransactions(player);

    // Log to Discord
    DiscordLogger.logTransaction(data.name, data.id, 'Withdraw', amount, 'Retragere ATM/Banca');
});

mp.events.add('server:banking:deposit', async (player: PlayerMp, amount: number) => {
    if (!player || !mp.players.exists(player)) return;
    if (amount <= 0) return player.call('Notifications:Show', ['error', 'Error', `Suma invalida.`])

    const data = await Core.GetPlayerData(player);
    if (!data) return;

    if (!data.money) data.money = { cash: 0, bank: 0 };

    if (data.money.cash < amount) {
        return player.call('Notifications:Show', ['error', 'Error', `Nu ai suficient cash.`])
    }

    data.money.cash -= amount;
    data.money.bank += amount;

    await Core.SavePlayer(player, data);
    await Core.SavePlayerToDatabase(player);

    // Save Transaction
    await BankingTransaction.create({
        sender_rgscId: parseInt(player.rgscId),
        sender_name: data.name,
        type: 'deposit',
        amount: amount,
        description: 'Depunere Banca'
    });

    player.call('Notifications:Show', ['success', 'Success', `Ai depus $${Core.FormatMoney(amount)}.`])
    player.call('client:banking:update', [data.money.bank, data.money.cash]);
    await updateClientTransactions(player);

    // Log to Discord
    DiscordLogger.logTransaction(data.name, data.id, 'Deposit', amount, 'Depunere Banca');
});

mp.events.add('server:banking:transfer', async (player: PlayerMp, amount: number, targetId: string) => {
    if (!player || !mp.players.exists(player)) return;
    if (amount <= 0) return player.call('Notifications:Show', ['error', 'Error', `Suma invalida.`])

    const targetIdInt = parseInt(targetId);
    if (isNaN(targetIdInt)) return player.call('Notifications:Show', ['error', 'Error', `ID Destinatar invalid.`])

    if (targetIdInt === player.id) {
        return player.call('Notifications:Show', ['error', 'Error', `Nu iti poti transfera bani tie.`])
    }

    const targetPlayer = Core.GetPlayerById(targetIdInt);
    if (!targetPlayer || !mp.players.exists(targetPlayer)) {
        return player.call('Notifications:Show', ['error', 'Error', `Jucatorul nu a fost gasit sau nu este conectat.`])
    }

    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return;
    if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

    if (playerData.money.bank < amount) {
        return player.call('Notifications:Show', ['error', 'Error', `Fonduri insuficiente in banca pentru transfer.`])
    }

    const targetData = await Core.GetPlayerData(targetPlayer);
    if (!targetData) return player.call('Notifications:Show', ['error', 'Error', `Eroare la procesarea datelor destinatarului.`])
    if (!targetData.money) targetData.money = { cash: 0, bank: 0 };

    playerData.money.bank -= amount;
    targetData.money.bank += amount;

    await Core.SavePlayer(player, playerData);
    await Core.SavePlayerToDatabase(player);

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Save Sender Transaction
    await BankingTransaction.create({
        sender_rgscId: parseInt(player.rgscId),
        sender_name: playerData.name,
        receiver_name: targetData.name,
        type: 'transfer_sent',
        amount: amount,
        description: `Transfer catre ${targetData.name}`
    });

    // Save Receiver Transaction (Optional, but good for history)
    await BankingTransaction.create({
        sender_rgscId: parseInt(targetPlayer.rgscId),
        sender_name: targetData.name,
        receiver_name: playerData.name,
        type: 'transfer_received',
        amount: amount,
        description: `Transfer de la ${playerData.name}`
    });


    player.call('Notifications:Show', ['success', 'Success', `Ai transferat $${Core.FormatMoney(amount)} catre ${targetData.name || 'Jucator'}.`])
    targetPlayer.call('Notifications:Show', ['success', 'Success', `Ai primit $${Core.FormatMoney(amount)} de la ${playerData.name || 'Cineva'}.`])

    player.call('client:banking:update', [playerData.money.bank, playerData.money.cash]);
    await updateClientTransactions(player);

    // Also update target's history/balance if needed
    targetPlayer.call('client:banking:update', [targetData.money.bank, targetData.money.cash]);
    await updateClientTransactions(targetPlayer);

    // Log to Discord
    DiscordLogger.logTransaction(playerData.name, playerData.id, 'Transfer', amount, `Transfer catre ${targetData.name}`);
});

mp.events.add('server:banking:requestData', async (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;
    const data = await Core.GetPlayerData(player);
    if (data && data.money) {
        player.call('client:banking:update', [data.money.bank, data.money.cash, data.name || "Unknown"]);
        await updateClientTransactions(player);
    }
});
