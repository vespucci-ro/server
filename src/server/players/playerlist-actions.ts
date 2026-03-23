// Server-side admin action handlers for player list
import { Players } from '../players/livecache';
import { Core } from '../core';
import { Chat } from '../chat';
import { ADMIN_ACTIONS, AdminActionType } from '../admin/actions-config';

// Handle admin action from player list
mp.events.add('playerlist:adminAction', async (player: PlayerMp, action: AdminActionType, targetId: number) => {
    try {
        console.log(`[PlayerList] Admin action: ${player.name} -> ${action} on player ${targetId}`);

        // Get admin player data
        const adminData = Players.get(parseInt(player.rgscId));
        if (!adminData) return;

        // Check if action exists
        const actionConfig = ADMIN_ACTIONS[action];
        if (!actionConfig) {
            console.error(`[PlayerList] Invalid action: ${action}`);
            return;
        }

        // Check admin level
        if ((adminData.admin || 0) < actionConfig.minLevel) {
            Chat.SendMessageToPlayer(player, `You need admin level ${actionConfig.minLevel} to use this action!`, 'error');
            return;
        }

        // Get target player
        const targetPlayer = Core.GetPlayerById(targetId);
        if (!targetPlayer) {
            Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
            return;
        }

        const targetData = await Core.GetPlayerData(targetPlayer);
        if (!targetData) {
            Chat.SendMessageToPlayer(player, 'Failed to load target player data!', 'error');
            return;
        }

        // Execute action
        switch (action) {
            case 'tpto':
                player.position = targetPlayer.position;
                Chat.SendMessageToPlayer(player, `Te-ai teleportat la jucatorul ${targetData.name} (ID: ${targetId})`, 'admin');
                break;

            case 'tptome':
                targetPlayer.position = player.position;
                Chat.SendMessageToPlayer(player, `L-ai teleportat pe ${targetData.name} (ID: ${targetId}) la tine`, 'admin');
                Chat.SendMessageToPlayer(targetPlayer, `Un administrator te-a teleportat la el.`, 'admin');
                break;

            default:
                console.error(`[PlayerList] Unhandled action: ${action}`);
        }
    } catch (e) {
        console.error('[PlayerList] Admin action error:', e);
    }
});
