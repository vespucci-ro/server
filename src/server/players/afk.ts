import { Core } from '@/core';
import { Config } from '../../shared/config';
import { getActiveVipType } from '@/utils/vip-utils';

// AFK Management - Server Side
// Tracks player AFK state and kicks when time limit exceeded

const afkPlayers = new Map<number, {
    startedAt: number;
    maxSeconds: number;
}>();

function getMaxAfkSeconds(playerData: any): number {
    const vipType = getActiveVipType(playerData);
    const vipMaxMinutes = Config.AFK.vipMaxMinutes as Record<string, number>;
    if (vipType && vipMaxMinutes[vipType]) {
        return vipMaxMinutes[vipType] * 60;
    }
    return Config.AFK.defaultMaxMinutes * 60;
}

// Player went idle
mp.events.add('AFK:PlayerIdle', async (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;

    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return;

    const maxSeconds = getMaxAfkSeconds(playerData);

    afkPlayers.set(player.id, {
        startedAt: Date.now(),
        maxSeconds: maxSeconds
    });

    // Set shared variable so all clients can see this player is AFK
    player.setVariable('afkSince', Date.now());

    // Tell client the max time
    player.call('AFK:SetMaxTime', [maxSeconds]);
});

// Player returned from AFK
mp.events.add('AFK:PlayerReturned', (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;
    afkPlayers.delete(player.id);
    player.setVariable('afkSince', null);
});

// Clean up on disconnect
mp.events.add('playerQuit', (player: PlayerMp) => {
    afkPlayers.delete(player.id);
    try { player.setVariable('afkSince', null); } catch (_) { }
});

// Periodic check - kick players who exceeded their AFK limit
setInterval(() => {
    const now = Date.now();

    afkPlayers.forEach((data, playerId) => {
        const player = mp.players.at(playerId);
        if (!player || !mp.players.exists(player)) {
            afkPlayers.delete(playerId);
            return;
        }

        const elapsedSeconds = (now - data.startedAt) / 1000;
        if (elapsedSeconds >= data.maxSeconds) {
            // Kick the player
            console.log('[AFK] Kicking player ' + player.name + ' for exceeding AFK limit (' + Math.round(data.maxSeconds / 60) + ' min)');
            player.call('AFK:Kicked');
            player.kick('Ai fost dat afara pentru ca ai stat AFK prea mult timp.');
            afkPlayers.delete(playerId);
        }
    });
}, (Config.AFK.checkIntervalSeconds || 5) * 1000);
