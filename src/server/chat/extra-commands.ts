import { Chat } from ".";
import { Core } from "../core";
import { Faction } from "../database/models/Factions";

// ===== /a - Staff/Admin Chat =====
Chat.RegisterCommand('a', async (player: PlayerMp, args: string[]) => {
    if (args.length === 0) {
        return Chat.SendMessageToPlayer(player, 'Folosire: /a [mesaj]', 'error');
    }

    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return;

    const message = args.join(' ');
    const playerName = playerData.character?.name
        ? `${playerData.character.name} ${playerData.character.surname}`
        : playerData.name;

    // Send to all online admins (admin level >= 1)
    mp.players.forEach(async (target: PlayerMp) => {
        try {
            if (!mp.players.exists(target)) return;
            if (!target.getVariable('loggedIn')) return;
            const targetData = await Core.GetPlayerData(target);
            if (targetData && targetData.admin >= 1) {
                target.call('Client:Chat:AddMessage', [
                    `[STAFF] ${playerName} (${playerData.id}): ${message}`,
                    'staff'
                ]);
            }
        } catch (e) { }
    });
}, 1);

// ===== /f - Faction Chat =====
Chat.RegisterCommand('f', async (player: PlayerMp, args: string[]) => {
    if (args.length === 0) {
        return Chat.SendMessageToPlayer(player, 'Folosire: /f [mesaj]', 'error');
    }

    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return;

    const message = args.join(' ');
    const playerName = playerData.character?.name
        ? `${playerData.character.name} ${playerData.character.surname}`
        : playerData.name;

    // Find player's faction
    let playerFaction: any = null;
    const factions = await Faction.findAll();
    for (const faction of factions) {
        const members = (faction as any).members || [];
        const isMember = members.find((m: any) => m.id === playerData.id);
        if (isMember) {
            playerFaction = faction;
            break;
        }
    }

    if (!playerFaction) {
        return Chat.SendMessageToPlayer(player, 'Nu ești într-o facțiune.', 'error');
    }

    const factionMembers = (playerFaction as any).members || [];
    const factionName = (playerFaction as any).name;

    // Send to all online faction members
    mp.players.forEach(async (target: PlayerMp) => {
        try {
            if (!mp.players.exists(target)) return;
            if (!target.getVariable('loggedIn')) return;
            const targetData = await Core.GetPlayerData(target);
            if (!targetData) return;

            const isTargetMember = factionMembers.find((m: any) => m.id === targetData.id);
            if (isTargetMember) {
                target.call('Client:Chat:AddMessage', [
                    `[${factionName}] ${playerName} (${playerData.id}): ${message}`,
                    'faction'
                ]);
            }
        } catch (e) { }
    });
}, 0);

// ===== /roalert - RO Alert (Admin) =====
Chat.RegisterCommand('roalert', async (player: PlayerMp, args: string[]) => {
    if (args.length === 0) {
        return Chat.SendMessageToPlayer(player, 'Folosire: /roalert [mesaj]', 'error');
    }

    const message = args.join(' ');

    // Send to all players
    mp.players.call('roalert:show', [message, 15000]);

    const playerData = await Core.GetPlayerData(player);
    const playerName = playerData?.character?.name
        ? `${playerData.character.name} ${playerData.character.surname}`
        : player.name;

    Chat.SendMessageToAll(`[RO-ALERT] ${playerName}: ${message}`, 'system');
}, 1);

// ===== /anno - Admin Announce =====
Chat.RegisterCommand('anno', async (player: PlayerMp, args: string[]) => {
    if (args.length === 0) {
        return Chat.SendMessageToPlayer(player, 'Folosire: /anno [mesaj]', 'error');
    }

    const message = args.join(' ');

    // Send to all players
    mp.players.call('anno:show', [message, 10000]);

    const playerData = await Core.GetPlayerData(player);
    const playerName = playerData?.character?.name
        ? `${playerData.character.name} ${playerData.character.surname}`
        : player.name;

    Chat.SendMessageToAll(`[ANUNȚ ADMIN] ${playerName}: ${message}`, 'system');
}, 1);

import { Outfits } from '../players/outfits';

// ===== /aduty - Admin Duty =====
Chat.RegisterCommand('aduty', async (player: PlayerMp, args: string[]) => {
    const playerData = await Core.GetPlayerData(player);
    if (!playerData || playerData.admin < 1) {
        return Chat.SendMessageToPlayer(player, 'Nu ai acces la această comandă.', 'error');
    }

    const currentDuty = player.getVariable('aduty') || false;
    const newDuty = !currentDuty;
    
    player.setVariable('aduty', newDuty);

    if (newDuty) {
        // Turning ON duty
        const adminLevel = playerData.admin;
        let outfitName = `admin${adminLevel}`;
        if (adminLevel > 6) {
            outfitName = 'outfitowner';
        }

        const loaded = await Outfits.load(player, outfitName);
        if (!loaded) {
            Chat.SendMessageToPlayer(player, `Nu ai setat outfitul ${outfitName} pentru nivelul tău de admin. Duty activat fară outfit.`, 'error');
        }

        Chat.SendMessageToPlayer(player, 'Ai intrat la datorie.', 'success');
    } else {
        // Turning OFF duty
        await Outfits.unload(player);
        Chat.SendMessageToPlayer(player, 'Ai ieșit de la datorie.', 'error');
    }
}, 1);
