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

// Update HUD in round-robin mode to avoid creating many timeout callbacks every cycle.
let hudCursor = 0;
setInterval(async () => {
    const players = mp.players.toArray();
    const onlineCount = players.length;
    if (onlineCount === 0) {
        hudCursor = 0;
        return;
    }

    if (hudCursor >= onlineCount) {
        hudCursor = 0;
    }

    const player = players[hudCursor++];
    if (!player || !mp.players.exists(player)) return;

    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return;

        const hunger = playerData.hunger ?? 100;
        const thirst = playerData.thirst ?? 100;
        const bank = playerData.money?.bank || 0;
        const cash = playerData.money?.cash || 0;

        if (player.getVariable('hunger') !== hunger) player.setVariable('hunger', Math.round(hunger));
        if (player.getVariable('thirst') !== thirst) player.setVariable('thirst', Math.round(thirst));
        if (player.getVariable('bank') !== bank) player.setVariable('bank', bank);
        if (player.getVariable('cash') !== cash) player.setVariable('cash', cash);
        if (player.getVariable('onlinePlayers') !== onlineCount) player.setVariable('onlinePlayers', onlineCount);
    } catch {
        // Silent fail
    }
}, 100);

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
