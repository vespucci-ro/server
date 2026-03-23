import { Chat } from "@/chat";
import { Core } from "@/core";
import { DiscordLogger } from "../utils/discord-logger";

// Mute Command
Chat.RegisterCommand('mute', async (player: PlayerMp, args: string[]) => {
    const [idStr, minutesStr, ...reasonParts] = args;

    if (!idStr || !minutesStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /mute [id] [minutes] [reason]', 'system');
        return;
    }

    const targetId = parseInt(idStr);
    const minutes = parseInt(minutesStr);
    const reason = reasonParts.join(' ');

    if (isNaN(targetId) || isNaN(minutes) || minutes < 1) {
        Chat.SendMessageToPlayer(player, 'ID și numărul de minute trebuie să fie valide!', 'error');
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

    // Calculate mute expiration
    const muteUntil = Date.now() + (minutes * 60000);

    // Add punishment to database
    if (!targetData.punishments) targetData.punishments = [];
    targetData.punishments.push({
        type: 'mute',
        mutedBy: adminData.name,
        mutedByLevel: adminData.admin || 0,
        minutes: minutes,
        reason: reason,
        timestamp: new Date().toISOString()
    });

    // Set muted status
    targetData.muted = {
        until: muteUntil,
        reason: reason,
        mutedBy: adminData.name,
        mutedByLevel: adminData.admin || 0
    };

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) l-a muted pe ${targetName} pentru ${minutes} minute pe motiv: ${reason}`,
        'admin'
    );

    // Log to Discord
    DiscordLogger.logPunishment(
        'mute',
        adminData.name,
        adminData.admin || 0,
        targetName,
        targetData.id,
        reason,
        `${minutes} minute`
    );

    Chat.SendMessageToPlayer(player, `L-ai muted pe ${targetName} pentru ${minutes} minute.`, 'success');
}, 5);

// Unmute Command
Chat.RegisterCommand('unmute', async (player: PlayerMp, args: string[]) => {
    const [idStr] = args;

    if (!idStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /unmute [id]', 'system');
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

    if (!targetData.muted || targetData.muted.until <= Date.now()) {
        Chat.SendMessageToPlayer(player, 'Acest jucător nu este muted!', 'error');
        return;
    }

    // Clear mute status
    targetData.muted = { until: 0, reason: '', mutedBy: '', mutedByLevel: 0 };

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) l-a unmuted pe ${targetName}`,
        'admin'
    );

    Chat.SendMessageToPlayer(player, `L-ai unmuted pe ${targetName}.`, 'success');
}, 5);

// Warn Command
Chat.RegisterCommand('warn', async (player: PlayerMp, args: string[]) => {
    const [idStr, ...reasonParts] = args;

    if (!idStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /warn [id] [reason]', 'system');
        return;
    }

    const targetId = parseInt(idStr);
    const reason = reasonParts.join(' ');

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

    // Add warning to punishments
    if (!targetData.punishments) targetData.punishments = [];
    targetData.punishments.push({
        type: 'warn',
        warnedBy: adminData.name,
        warnedByLevel: adminData.admin || 0,
        reason: reason,
        timestamp: new Date().toISOString()
    });

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) l-a avertizat pe ${targetName} pe motiv: ${reason}`,
        'admin'
    );

    // Log to Discord
    DiscordLogger.logPunishment(
        'warn',
        adminData.name,
        adminData.admin || 0,
        targetName,
        targetData.id,
        reason
    );

    Chat.SendMessageToPlayer(player, `L-ai avertizat pe ${targetName}.`, 'success');
    Chat.SendMessageToPlayer(targetPlayer, `Ai primit un avertisment de la ${adminData.name}: ${reason}`, 'warning');
}, 5);

// Unwarn Command (removes last warning)
Chat.RegisterCommand('unwarn', async (player: PlayerMp, args: string[]) => {
    const [idStr] = args;

    if (!idStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /unwarn [id]', 'system');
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

    // Find and remove last warning
    if (!targetData.punishments || targetData.punishments.length === 0) {
        Chat.SendMessageToPlayer(player, 'Acest jucător nu are avertismente!', 'error');
        return;
    }

    // Find last warning
    let lastWarnIndex = -1;
    for (let i = targetData.punishments.length - 1; i >= 0; i--) {
        if (targetData.punishments[i].type === 'warn') {
            lastWarnIndex = i;
            break;
        }
    }

    if (lastWarnIndex === -1) {
        Chat.SendMessageToPlayer(player, 'Acest jucător nu are avertismente!', 'error');
        return;
    }

    // Remove the warning
    targetData.punishments.splice(lastWarnIndex, 1);

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    // Announce
    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToAll(
        `Administrator ${adminData.name} (nivel ${adminData.admin}) i-a șters ultimul avertisment lui ${targetName}`,
        'admin'
    );

    Chat.SendMessageToPlayer(player, `I-ai șters ultimul avertisment lui ${targetName}.`, 'success');
}, 5);

console.log('[MODERATION] Mute/Warn system loaded');
