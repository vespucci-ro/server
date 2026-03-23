import { Core } from "@/core";

// Decrease hunger and thirst for all players every 600 seconds (10 minutes)
// OPTIMIZATION: Staggered to prevent database spike
setInterval(() => {
    const players = mp.players.toArray();
    if (players.length === 0) return;

    const delayInterval = 60000 / players.length; // Spread over 1 minute

    players.forEach((player, index) => {
        setTimeout(async () => {
            try {
                if (!mp.players.exists(player)) return;
                const playerData = await Core.GetPlayerData(player);
                if (!playerData) return;
                if (playerData.isDead) return;

                const hungerDecrease = Math.floor(Math.random() * 2) + 1; // 1-2
                const thirstDecrease = Math.floor(Math.random() * 2) + 1; // 1-2

                const currentHunger = playerData.hunger !== undefined && playerData.hunger !== null ? playerData.hunger : 100;
                const currentThirst = playerData.thirst !== undefined && playerData.thirst !== null ? playerData.thirst : 100;

                playerData.hunger = Math.max(0, currentHunger - hungerDecrease);
                playerData.thirst = Math.max(0, currentThirst - thirstDecrease);

                await Core.SavePlayer(player, playerData);
                await Core.SavePlayerToDatabase(player);

                // Notify client of updated values
                player.call('needs:update', [JSON.stringify({ hunger: playerData.hunger, thirst: playerData.thirst })]);
            } catch (err) {
                // Silent fail
            }
        }, index * delayInterval);
    });
}, 600000); // 600 seconds = 10 minutes

console.log('[Needs] Hunger & thirst decay system initialized (10min interval, 1-2 per tick).');
