import { Core } from "@/core";

async function syncHudVariables(player: PlayerMp): Promise<void> {
    try {
        if (!player || !mp.players.exists(player)) return;

        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return;

        const hunger = playerData.hunger ?? 100;
        const thirst = playerData.thirst ?? 100;
        const bank = playerData.money?.bank || 0;
        const cash = playerData.money?.cash || 0;
        const onlinePlayers = mp.players.length;

        if (player.getVariable('hunger') !== hunger) player.setVariable('hunger', Math.round(hunger));
        if (player.getVariable('thirst') !== thirst) player.setVariable('thirst', Math.round(thirst));
        if (player.getVariable('bank') !== bank) player.setVariable('bank', bank);
        if (player.getVariable('cash') !== cash) player.setVariable('cash', cash);
        if (player.getVariable('onlinePlayers') !== onlinePlayers) player.setVariable('onlinePlayers', onlinePlayers);
    } catch {
        // Silent fail - player might have disconnected or not fully initialized yet
    }
}

// Update HUD variables for all players (only syncs over network when changed)
// OPTIMIZATION: Stagger updates to prevent CPU spikes and reduce redundant global calls
setInterval(() => {
    const players = mp.players.toArray();
    if (players.length === 0) return;

    const onlineCount = players.length;
    const delayInterval = 2000 / onlineCount;

    players.forEach((player, index) => {
        setTimeout(async () => {
            try {
                if (!player || !mp.players.exists(player)) return;

                const playerData = await Core.GetPlayerData(player);
                if (!playerData) return;

                const hunger = playerData.hunger ?? 100;
                const thirst = playerData.thirst ?? 100;
                const bank = playerData.money?.bank || 0;
                const cash = playerData.money?.cash || 0;

                // Sync variables only if they actually changed (RAGE:MP handles this, but we double check to be safe)
                if (player.getVariable('hunger') !== hunger) player.setVariable('hunger', Math.round(hunger));
                if (player.getVariable('thirst') !== thirst) player.setVariable('thirst', Math.round(thirst));
                if (player.getVariable('bank') !== bank) player.setVariable('bank', bank);
                if (player.getVariable('cash') !== cash) player.setVariable('cash', cash);
                
                // Only update online players if it actually changed
                if (player.getVariable('onlinePlayers') !== onlineCount) {
                    player.setVariable('onlinePlayers', onlineCount);
                }
            } catch {
                // Silent fail
            }
        }, index * delayInterval);
    });
}, 2000);

mp.events.add('playerJoin', (player: PlayerMp) => {
    setTimeout(() => {
        syncHudVariables(player);
    }, 1000);
});

mp.events.add('playerSpawn', (player: PlayerMp) => {
    setTimeout(() => {
        syncHudVariables(player);
    }, 250);
});
