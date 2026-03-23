import { Chat } from "@/chat";
import { Core } from "@/core";
import { DiscordLogger } from "../utils/discord-logger";

// Jail start position
const jailStartPos = {
    x: -1711.980224609375,
    y: 124.26795196533203,
    z: 64.37163543701172,
    heading: -44.45537567138672
};

// Jail checkpoints
const jailCheckpoints = [
    {
        name: "jailcp",
        x: -1703.3729248046875,
        y: 138.038818359375,
        z: 64.37163543701172,
        heading: -27.295291900634766
    },
    {
        name: "jailcp",
        x: -1705.9752197265625,
        y: 160.80523681640625,
        z: 64.37142181396484,
        heading: 33.031436920166016
    },
    {
        name: "jailcp",
        x: -1720.3731689453125,
        y: 181.3618621826172,
        z: 64.37145233154297,
        heading: 32.05167007446289
    },
    {
        name: "jailcp",
        x: -1731.6507568359375,
        y: 194.57235717773438,
        z: 64.37146759033203,
        heading: 62.2293701171875
    },
    {
        name: "jailcp",
        x: -1751.0482177734375,
        y: 197.9613800048828,
        z: 64.37141418457031,
        heading: 97.95899200439453
    },
    {
        name: "jailcp",
        x: -1772.1646728515625,
        y: 179.79942321777344,
        z: 64.37177276611328,
        heading: 159.00192260742188
    },
    {
        name: "jailcp",
        x: -1766.0067138671875,
        y: 151.5325927734375,
        z: 64.37177276611328,
        heading: -147.39295959472656
    },
    {
        name: "jailcp",
        x: -1751.3758544921875,
        y: 130.12835693359375,
        z: 64.37177276611328,
        heading: -145.06675720214844
    },
    {
        name: "jailcp",
        x: -1723.1783447265625,
        y: 119.56558990478516,
        z: 64.37165069580078,
        heading: -88.47572326660156
    }
];

// Admin Jail Command
Chat.RegisterCommand('ajail', async (player: PlayerMp, args: string[]) => {
    const [idStr, cpCountStr, ...reasonParts] = args;

    if (!idStr || !cpCountStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /ajail [id] [checkpointsCount] [reason]', 'system');
        return;
    }

    const targetId = parseInt(idStr);
    const cpCount = parseInt(cpCountStr);
    const reason = reasonParts.join(' ');

    if (isNaN(targetId) || isNaN(cpCount) || cpCount < 1) {
        Chat.SendMessageToPlayer(player, 'ID și numărul de checkpoint-uri trebuie să fie valide!', 'error');
        return;
    }

    const targetPlayer = Core.GetPlayerById(targetId);
    if (!targetPlayer) {
        Chat.SendMessageToPlayer(player, `Jucătorul cu ID ${targetId} nu a fost găsit!`, 'error');
        return;
    }

    const adminData = await Core.GetPlayerData(player);
    const targetData = await Core.GetPlayerData(targetPlayer);

    if (!adminData || !targetData) {
        Chat.SendMessageToPlayer(player, 'Eroare la încărcarea datelor!', 'error');
        return;
    }

    // Add punishment to database
    if (!targetData.punishments) targetData.punishments = [];
    targetData.punishments.push({
        type: 'ajail',
        jailedBy: adminData.name,
        jailedByLevel: adminData.admin || 0,
        checkpointsCount: cpCount,
        reason: reason,
        timestamp: new Date().toISOString()
    });

    // Generate random dimension for isolation (1000-9999)
    const jailDimension = Math.floor(Math.random() * 9000) + 1000;

    // Set jailed status
    targetData.jailed = {
        checkpoints: cpCount,
        reason: reason,
        jailedBy: adminData.name,
        jailedByLevel: adminData.admin || 0,
        timestamp: new Date().toISOString(),
        dimension: jailDimension
    };

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Set dimension
    targetPlayer.dimension = jailDimension;

    // Teleport to jail start
    targetPlayer.position = new mp.Vector3(jailStartPos.x, jailStartPos.y, jailStartPos.z);
    targetPlayer.heading = jailStartPos.heading;

    // Notify client to enable jail mode
    targetPlayer.call('Jail:Start', [jailCheckpoints]);

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) i-a dat admin jail lui ${targetName} pentru ${cpCount} checkpoint-uri pe motiv: ${reason}`,
        'admin'
    );

    // Log to Discord
    DiscordLogger.logPunishment(
        'jail',
        adminData.name,
        adminData.admin || 0,
        targetName,
        targetData.id,
        reason,
        `${cpCount} checkpoints`
    );

    Chat.SendMessageToPlayer(player, `L-ai băgat la închisoare pe ${targetName} pentru ${cpCount} checkpoint-uri.`, 'success');
}, 1);

// Admin Unjail Command
Chat.RegisterCommand('aunjail', async (player: PlayerMp, args: string[]) => {
    const [idStr] = args;

    if (!idStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /aunjail [id]', 'system');
        return;
    }

    const targetId = parseInt(idStr);
    if (isNaN(targetId)) {
        Chat.SendMessageToPlayer(player, 'ID invalid!', 'error');
        return;
    }

    const targetPlayer = Core.GetPlayerById(targetId);
    if (!targetPlayer) {
        Chat.SendMessageToPlayer(player, `Jucătorul cu ID ${targetId} nu a fost găsit!`, 'error');
        return;
    }

    const adminData = await Core.GetPlayerData(player);
    const targetData = await Core.GetPlayerData(targetPlayer);

    if (!adminData || !targetData) {
        Chat.SendMessageToPlayer(player, 'Eroare la încărcarea datelor!', 'error');
        return;
    }

    if (!targetData.jailed || targetData.jailed.checkpoints <= 0) {
        Chat.SendMessageToPlayer(player, 'Acest jucător nu este la închisoare!', 'error');
        return;
    }

    // Clear jail status
    targetData.jailed = { checkpoints: 0 };

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Reset dimension
    targetPlayer.dimension = 0;

    // Teleport to initial spawn
    const { Config } = await import('../../shared/config');
    targetPlayer.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
    targetPlayer.heading = Config.InitialSpawn.heading;

    // Notify client to disable jail mode
    targetPlayer.call('Jail:End');

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) l-a scos din închisoare pe ${targetName}`,
        'admin'
    );

    Chat.SendMessageToPlayer(player, `L-ai scos din închisoare pe ${targetName}.`, 'success');
}, 1);

// Handle checkpoint completion from client
mp.events.add('Jail:CheckpointReached', async (player: PlayerMp) => {
    const playerData = await Core.GetPlayerData(player);
    if (!playerData || !playerData.jailed || playerData.jailed.checkpoints <= 0) return;

    // Decrease checkpoint count
    playerData.jailed.checkpoints--;

    await Core.SavePlayer(player, playerData);
    await Core.SavePlayerToDatabase(player);

    if (playerData.jailed.checkpoints <= 0) {
        // Jail complete - clear jail status
        playerData.jailed = { checkpoints: 0 };
        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);

        // Reset dimension
        player.dimension = 0;

        // Teleport to initial spawn
        const { Config } = await import('../../shared/config');
        player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
        player.heading = Config.InitialSpawn.heading;

        player.call('Jail:End');

        Chat.SendMessageToPlayer(player, 'Ai terminat pedeapsa! Ai fost eliberat.', 'success');
    } else {
        Chat.SendMessageToPlayer(player, `Checkpoint-uri rămase: ${playerData.jailed.checkpoints}`, 'system');
    }
});

// Handle player join - check if still jailed
mp.events.add('playerJoin', async (player: PlayerMp) => {
    // Wait a bit for player data to load
    setTimeout(async () => {
        if (!mp.players.exists(player)) return;

        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return;

        if (playerData.jailed && playerData.jailed.checkpoints > 0) {
            // Player is still jailed, teleport back to jail
            const jailDimension = playerData.jailed.dimension || Math.floor(Math.random() * 9000) + 1000;

            // Set dimension
            player.dimension = jailDimension;

            // Update dimension in database if not set
            if (!playerData.jailed.dimension) {
                playerData.jailed.dimension = jailDimension;
                await Core.SavePlayer(player, playerData);
                await Core.SavePlayerToDatabase(player);
            }

            player.position = new mp.Vector3(jailStartPos.x, jailStartPos.y, jailStartPos.z);
            player.heading = jailStartPos.heading;

            // Notify client to enable jail mode
            player.call('Jail:Start', [jailCheckpoints]);

            Chat.SendMessageToPlayer(player, `Ești încă la închisoare. Checkpoint-uri rămase: ${playerData.jailed.checkpoints}`, 'error');
        }
    }, 2000);
});

console.log('[JAIL] Admin jail system loaded');
