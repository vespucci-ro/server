import { initializeRpc, addBotRpc, callBotProc } from './rpc';

// Initialize RPC system
initializeRpc();

// Import verification system
import './verification';

// Example RPC handlers
setupExampleRpcHandlers();

function setupExampleRpcHandlers() {
    // Example: Get player count
    addBotRpc('getPlayerCount', () => {
        const playerCount = mp.players.length;
        console.log(`[Server RPC] Player count requested: ${playerCount}`);
        return playerCount;
    });

    // Example: Get player info
    addBotRpc('getPlayerInfo', (playerId: number) => {
        const player = mp.players.at(playerId);
        if (!player) {
            return { error: 'Player not found' };
        }

        return {
            id: player.id,
            name: player.name,
            ping: player.ping,
            ip: player.ip
        };
    });

    // Example: Get all players
    addBotRpc('getAllPlayers', () => {
        const players = mp.players.toArray().map(player => ({
            id: player.id,
            name: player.name,
            ping: player.ping
        }));

        return players;
    });

    console.log('[Server RPC] Example RPC handlers registered');
}

// Export for use in other modules
export { addBotRpc, callBotProc };

// Example usage function (can be called from other modules)
export async function sendDiscordNotification(channelId: string, message: string) {
    try {
        const result = await callBotProc('sendDiscordMessage', [channelId, message]);
        console.log('[Server RPC] Discord notification sent:', result);
        return result;
    } catch (error) {
        console.error('[Server RPC] Failed to send Discord notification:', error);
        throw error;
    }
}

export async function sendDiscordEmbed(channelId: string, embedData: any) {
    try {
        const result = await callBotProc('sendDiscordEmbed', [channelId, embedData]);
        console.log('[Server RPC] Discord embed sent:', result);
        return result;
    } catch (error) {
        console.error('[Server RPC] Failed to send Discord embed:', error);
        throw error;
    }
}
