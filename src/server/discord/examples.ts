/**
 * Example usage of Discord RPC system
 * Import functions from discord module to use throughout your server code
 */

import { addBotRpc, callBotProc, sendDiscordNotification, sendDiscordEmbed } from '../discord';

// Example 1: Send notification when player joins
mp.events.add('playerJoin', async (player: PlayerMp) => {
    const channelId = 'YOUR_DISCORD_CHANNEL_ID'; // Replace with your Discord channel ID

    try {
        await sendDiscordEmbed(channelId, {
            title: '🟢 Player Joined',
            description: `**${player.name}** has joined the server`,
            color: 0x00FF00,
            fields: [
                { name: 'Player Name', value: player.name, inline: true },
                { name: 'Player ID', value: player.id.toString(), inline: true },
                { name: 'Total Online', value: mp.players.length.toString(), inline: true }
            ],
            timestamp: true,
            footer: 'Server Events'
        });
    } catch (error) {
        console.error('[Example] Failed to send join notification:', error);
    }
});

// Example 2: Send notification when player leaves
mp.events.add('playerQuit', async (player: PlayerMp, exitType: string, reason: string) => {
    const channelId = 'YOUR_DISCORD_CHANNEL_ID';

    try {
        await sendDiscordEmbed(channelId, {
            title: '🔴 Player Left',
            description: `**${player.name}** has left the server`,
            color: 0xFF0000,
            fields: [
                { name: 'Player Name', value: player.name, inline: true },
                { name: 'Reason', value: reason || 'Disconnected', inline: true },
                { name: 'Total Online', value: (mp.players.length - 1).toString(), inline: true }
            ],
            timestamp: true,
            footer: 'Server Events'
        });
    } catch (error) {
        console.error('[Example] Failed to send quit notification:', error);
    }
});

// Example 3: Custom RPC - Allow Discord bot to get server info
addBotRpc('getServerInfo', () => {
    return {
        playerCount: mp.players.length,
        maxPlayers: 100,
        gamemode: 'Roleplay',
        version: '1.0.0',
        uptime: process.uptime()
    };
});

// Example 4: Custom RPC - Allow Discord bot to send in-game announcement
addBotRpc('sendAnnouncement', (message: string) => {
    mp.players.broadcast(`[ANNOUNCEMENT] ${message}`);
    return {
        success: true,
        playersNotified: mp.players.length
    };
});

// Example 5: Custom RPC - Get player by name
addBotRpc('findPlayerByName', (playerName: string) => {
    const player = mp.players.toArray().find(p =>
        p.name.toLowerCase().includes(playerName.toLowerCase())
    );

    if (!player) {
        return { found: false };
    }

    return {
        found: true,
        id: player.id,
        name: player.name,
        ping: player.ping,
        ip: player.ip
    };
});

// Example 6: Admin command - Send message from game to Discord
mp.events.addCommand('discordmsg', async (player: PlayerMp, fullText: string) => {
    // Check if player is admin (implement your own admin check)
    // if (!player.isAdmin) return;

    const channelId = 'YOUR_DISCORD_CHANNEL_ID';

    try {
        await sendDiscordNotification(channelId, `**${player.name}** says: ${fullText}`);
        player.outputChatBox('Message sent to Discord!');
    } catch (error) {
        player.outputChatBox('Failed to send message to Discord');
    }
});

// Example 7: Call Discord bot procedure directly
async function notifyAdmins(message: string) {
    const adminChannelId = 'YOUR_ADMIN_CHANNEL_ID';

    try {
        const result = await callBotProc('sendDiscordMessage', [adminChannelId, `🚨 ADMIN ALERT: ${message}`]);
        console.log('[Example] Admin notification sent:', result);
    } catch (error) {
        console.error('[Example] Failed to notify admins:', error);
    }
}

// Example 8: Get Discord bot status
async function checkDiscordBotStatus() {
    try {
        // Call a simple procedure to check if bot is responding
        const playerCount = await callBotProc('getOnlinePlayers', []);
        console.log('[Example] Discord bot is responsive. Player count:', playerCount);
        return true;
    } catch (error) {
        console.error('[Example] Discord bot is not responding:', error);
        return false;
    }
}

// Example 9: Periodic server status update to Discord
setInterval(async () => {
    const statusChannelId = 'YOUR_STATUS_CHANNEL_ID';

    try {
        await sendDiscordEmbed(statusChannelId, {
            title: '📊 Server Status Update',
            description: 'Hourly server statistics',
            color: 0x0099FF,
            fields: [
                { name: '👥 Players Online', value: mp.players.length.toString(), inline: true },
                { name: '⏱️ Uptime', value: `${Math.floor(process.uptime() / 3600)}h`, inline: true },
                { name: '💾 Memory', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true }
            ],
            timestamp: true,
            footer: 'Automated Status Update'
        });
    } catch (error) {
        console.error('[Example] Failed to send status update:', error);
    }
}, 3600000); // Every hour

console.log('[Example] Discord RPC examples loaded');
