import { Core } from "@/core"
import { Faction } from "../database/models/Factions"
import { getActiveVipType } from "../utils/vip-utils"

interface Command {
    name: string;
    callback: (player: PlayerMp, args: string[]) => void | Promise<void>;
    adminlevel: number;
}

// Helper to get player's faction name
async function getPlayerFactionName(playerId: number): Promise<string | null> {
    try {
        const factions = await Faction.findAll();
        for (const faction of factions) {
            const members = (faction as any).members || [];
            const member = members.find((m: any) => m.id === playerId);
            if (member) {
                return (faction as any).name;
            }
        }
        return null;
    } catch (e) {
        console.error('[CHAT] Error getting faction:', e);
        return null;
    }
}

interface Chat {
    commands: Map<string, Command>
    SendMessageToPlayer: (player: PlayerMp, message: string, type: string) => void
    SendMessageToAll: (message: string, type: string) => void
    SendMessageToNearbyPlayers: (player: PlayerMp, message: string, type: string, radius: number) => void
    RegisterCommand: (name: string, callback: (player: PlayerMp, args: string[]) => void | Promise<void>, adminlevel: number) => void
    DoesCommandExist: (name: string) => boolean,
    Clear: () => void
}

export const Chat: Chat = {
    commands: new Map<string, Command>(),
    Clear: () => {
        mp.players.call('Client:Chat:Clear')
    },
    SendMessageToPlayer: async (player: PlayerMp, message: string, type: string) => {
        let msg = `${message}`
        player.call('Client:Chat:AddMessage', [msg, type])
    },
    SendMessageToAll: (message: string, type: string) => {
        mp.players.call('Client:Chat:AddMessage', [message, type])
    },
    SendMessageToNearbyPlayers: async (player: PlayerMp, message: string, type: string, radius: number) => {
        let playerData = await Core.GetPlayerData(player)
        let msg = `${playerData.name} (${playerData.id}): ${message}`

        // OPTIMIZATION: Use forEachInRange instead of full player list iteration
        mp.players.forEachInRange(player.position, radius, (targetPlayer) => {
            if (player.dimension === targetPlayer.dimension) {
                targetPlayer.call('Client:Chat:AddMessage', [msg, type])
            }
        })
    },
    RegisterCommand: (name: string, callback: (player: PlayerMp, args: string[]) => void | Promise<void>, adminlevel: number) => {
        const normalized = String(name || '').trim().toLowerCase();
        if (!normalized) return;
        Chat.commands.set(normalized, { name: normalized, callback, adminlevel })
    },
    DoesCommandExist: (name: string) => {
        return Chat.commands.has(String(name || '').trim().toLowerCase())
    }
}

mp.events.add('Server:Chat:SendMessage', async (player: PlayerMp, message: string) => {
    let playerData = await Core.GetPlayerData(player)
    if (!playerData) return;

    const normalizedMessage = String(message || '').trim();

    if (normalizedMessage.startsWith('/')) {
        const payload = normalizedMessage.slice(1).trim();
        if (!payload) return;

        const firstSpace = payload.indexOf(' ');
        const commandName = (firstSpace === -1 ? payload : payload.slice(0, firstSpace)).toLowerCase();
        const argsRaw = firstSpace === -1 ? '' : payload.slice(firstSpace + 1).trim();
        const args = argsRaw ? argsRaw.split(/\s+/) : [];

        const command = Chat.commands.get(commandName);
        if (command) {
            if (command.adminlevel > playerData.admin) {
                Chat.SendMessageToPlayer(player, 'Nu ai nivelul necesar pentru a folosi aceasta comanda', 'error')
                return
            }

            // Enforce aduty for admin commands
            if (command.adminlevel > 0 && commandName !== 'aduty') {
                const isDuty = player.getVariable('aduty');
                if (!isDuty) {
                    Chat.SendMessageToPlayer(player, 'Trebuie să fii la datorie (/aduty) pentru a folosi comenzi de admin.', 'error');
                    return;
                }
            }

            // Log admin commands to Discord
            if (command.adminlevel > 0) {
                void (async () => {
                    try {
                        const { DiscordLogger } = await import('../utils/discord-logger');

                        const playerName = (playerData.character && playerData.character.name)
                            ? `${playerData.character.name} ${playerData.character.surname}`
                            : playerData.name;

                        const argsStr = args.length > 0 ? args.join(' ') : 'none';
                        const serial = player.serial || 'unknown';
                        const rgscId = player.rgscId || 'unknown';
                        const ip = player.ip || 'unknown';

                        const details = `Command: /${commandName} | Args: ${argsStr} | Serial: ${serial} | RGSC: ${rgscId} | IP: ${ip}`;
                        await DiscordLogger.logAdminAction(playerName, playerData.admin || 0, `Command: /${commandName}`, 'None', details);
                    } catch (err) {
                        console.error('[CHAT] Discord logging failed:', err);
                    }
                })();
            }

            try {
                const result = command.callback(player, args);
                if (result instanceof Promise) {
                    await result;
                }
            } catch (e) {
                console.error(`[CHAT] Error executing command /${commandName}:`, e)
                Chat.SendMessageToPlayer(player, 'A apărut o eroare la executarea comenzii!', 'error');
            }
        } else {
            Chat.SendMessageToPlayer(player, 'Aceasta comanda nu exista!', 'error')
        }
        return
    }

    // Check if player is muted
    if (playerData.muted && playerData.muted.until > Date.now()) {
        const remainingMinutes = Math.ceil((playerData.muted.until - Date.now()) / 60000);
        Chat.SendMessageToPlayer(
            player,
            `Ești muted pentru încă ${remainingMinutes} minute. Motiv: ${playerData.muted.reason}`,
            'error'
        );
        return;
    }

    // Get faction name if player is in one
    const factionName = await getPlayerFactionName(playerData.id);
    const vipType = getActiveVipType(playerData);

    let msg = `${playerData.name} (${playerData.id}): ${message}`

    // Send with metadata
    mp.players.call('Client:Chat:AddMessageWithMeta', [msg, 'normal', playerData.admin || 0, factionName || '', vipType || ''])
})
