import { Core } from "../core";
import { Players } from "@/players/livecache";

// Handle drift reward
mp.events.add("server:drift:giveReward", async (player: PlayerMp, reward: number) => {
    if (!player || !mp.players.exists(player)) return;

    // Parse and validate reward
    const rewardAmount = Math.round(parseInt(reward as any));
    if (isNaN(rewardAmount) || rewardAmount <= 0) return;

    // Get player data
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || !playerData.money) return;

    // Add cash reward
    playerData.money.cash += rewardAmount;

    // Save to database
    await Core.SavePlayer(player, playerData);
    await Core.SavePlayerToDatabase(player);

    // Update client
    player.call('client:banking:update', [playerData.money.bank, playerData.money.cash]);
});
