import { Chat } from "@/chat";
import { Core } from "@/core";
import { Ban } from "../database/models/Bans";
import { Op } from "sequelize";
import { DiscordLogger } from "../utils/discord-logger";

// Freeze Command
Chat.RegisterCommand('freeze', async (player: PlayerMp, args: string[]) => {
    const [idStr] = args;

    if (!idStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /freeze [id]', 'system');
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

    // Freeze player
    targetPlayer.call('client:disableAllControls', [true]);

    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToPlayer(player, `L-ai înghețat pe ${targetName}.`, 'success');
    Chat.SendMessageToPlayer(targetPlayer, `Ai fost înghețat de ${adminData.name}.`, 'warning');
}, 1);

// Unfreeze Command
Chat.RegisterCommand('unfreeze', async (player: PlayerMp, args: string[]) => {
    const [idStr] = args;

    if (!idStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /unfreeze [id]', 'system');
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

    // Unfreeze player
    targetPlayer.call('client:disableAllControls', [false]);

    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    Chat.SendMessageToPlayer(player, `L-ai dezghețat pe ${targetName}.`, 'success');
    Chat.SendMessageToPlayer(targetPlayer, `Ai fost dezghețat de ${adminData.name}.`, 'success');
}, 1);

// Kick Command
Chat.RegisterCommand('kick', async (player: PlayerMp, args: string[]) => {
    const [idStr, ...reasonParts] = args;

    if (!idStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /kick [id] [reason]', 'system');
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

    // Add kick to punishments
    if (!targetData.punishments) targetData.punishments = [];
    targetData.punishments.push({
        type: 'kick',
        kickedBy: adminData.name,
        kickedByLevel: adminData.admin || 0,
        reason: reason,
        timestamp: new Date().toISOString()
    });

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;

    // Announce
    Chat.SendMessageToAll(
        `${targetName} a fost dat afară de ${adminData.name} (nivel ${adminData.admin}). Motiv: ${reason}`,
        'admin'
    );

    // Log to Discord
    DiscordLogger.logPunishment(
        'kick',
        adminData.name,
        adminData.admin || 0,
        targetName,
        targetData.id,
        reason
    );

    // Kick player
    targetPlayer.kick(`Ai fost dat afară de ${adminData.name}. Motiv: ${reason}`);
}, 3);

// Ban Command
Chat.RegisterCommand('ban', async (player: PlayerMp, args: string[]) => {
    const [idStr, daysStr, ...reasonParts] = args;

    if (!idStr || !daysStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /ban [id] [days(9999=perma)] [reason]', 'system');
        return;
    }

    const targetId = parseInt(idStr);
    const days = parseInt(daysStr);
    const reason = reasonParts.join(' ');

    if (isNaN(targetId) || isNaN(days) || days < 1) {
        Chat.SendMessageToPlayer(player, 'ID și numărul de zile trebuie să fie valide!', 'error');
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

    // Calculate expiration (9999 days = permanent)
    const isPermanent = days >= 9999;
    const expiresAt = isPermanent ? null : new Date(Date.now() + (days * 24 * 60 * 60 * 1000));

    // Get all player identifiers
    const serial = targetPlayer.serial || 'unknown';
    const rgscId = targetPlayer.rgscId || 'unknown';
    const ip = targetPlayer.ip || 'unknown';
    const socialClub = targetPlayer.socialClub || 'unknown';

    // Create ban record
    await Ban.create({
        playerDbId: targetData.id,
        playerName: targetData.name,
        serial: serial,
        rgscId: rgscId,
        ip: ip,
        socialClub: socialClub,
        reason: reason,
        bannedBy: adminData.name,
        bannedByLevel: adminData.admin || 0,
        bannedAt: new Date(),
        expiresAt: expiresAt,
        active: true
    });

    // Add ban to punishments
    if (!targetData.punishments) targetData.punishments = [];
    targetData.punishments.push({
        type: 'ban',
        bannedBy: adminData.name,
        bannedByLevel: adminData.admin || 0,
        days: days,
        permanent: isPermanent,
        reason: reason,
        timestamp: new Date().toISOString()
    });

    await Core.SavePlayer(targetPlayer, targetData);
    await Core.SavePlayerToDatabase(targetPlayer);

    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;
    const banDuration = isPermanent ? 'PERMANENT' : `${days} zile`;

    // Announce
    Chat.SendMessageToAll(
        `${targetName} a fost banat ${banDuration} de ${adminData.name} (nivel ${adminData.admin}). Motiv: ${reason}`,
        'admin'
    );

    // Log to Discord
    DiscordLogger.logPunishment(
        'ban',
        adminData.name,
        adminData.admin || 0,
        targetName,
        targetData.id,
        reason,
        banDuration
    );

    // Kick player with ban message
    targetPlayer.kick(`Ai fost banat ${banDuration}. Motiv: ${reason}`);
}, 5);

// Unban Command
Chat.RegisterCommand('unban', async (player: PlayerMp, args: string[]) => {
    const [dbIdStr] = args;

    if (!dbIdStr) {
        Chat.SendMessageToPlayer(player, 'Usage: /unban [dbid]', 'system');
        return;
    }

    const dbId = parseInt(dbIdStr);
    if (isNaN(dbId)) {
        Chat.SendMessageToPlayer(player, 'Database ID invalid!', 'error');
        return;
    }

    const adminData = await Core.GetPlayerData(player);
    if (!adminData) {
        Chat.SendMessageToPlayer(player, 'Eroare la încărcarea datelor!', 'error');
        return;
    }

    // Find active bans for this player
    const bans = await Ban.findAll({
        where: {
            playerDbId: dbId,
            active: true
        }
    });

    if (bans.length === 0) {
        Chat.SendMessageToPlayer(player, `Nu există ban-uri active pentru jucătorul cu DB ID ${dbId}.`, 'error');
        return;
    }

    // Deactivate all bans
    for (const ban of bans) {
        await ban.update({ active: false });
    }

    const playerName = (bans[0] as any).playerName;
    Chat.SendMessageToAll(
        `${playerName} (DB ID: ${dbId}) a fost unbanat de ${adminData.name} (nivel ${adminData.admin})`,
        'admin'
    );

    Chat.SendMessageToPlayer(player, `L-ai unbanat pe ${playerName}.`, 'success');
}, 5);

// Check Ban Command
Chat.RegisterCommand('checkban', async (player: PlayerMp, args: string[]) => {
    const adminData = await Core.GetPlayerData(player);
    if (!adminData) return;

    let targetPlayer: PlayerMp | null;
    let targetData: any;

    if (args.length > 0) {
        // Check specific player by ID
        const targetId = parseInt(args[0]);
        if (isNaN(targetId)) {
            Chat.SendMessageToPlayer(player, 'ID invalid!', 'error');
            return;
        }

        targetPlayer = Core.GetPlayerById(targetId);
        if (!targetPlayer) {
            Chat.SendMessageToPlayer(player, `Jucătorul cu ID ${targetId} nu a fost găsit!`, 'error');
            return;
        }

        targetData = await Core.GetPlayerData(targetPlayer);
        if (!targetData) {
            Chat.SendMessageToPlayer(player, 'Eroare la încărcarea datelor!', 'error');
            return;
        }
    } else {
        // Check yourself
        targetPlayer = player;
        targetData = adminData;
    }

    // Get identifiers
    const serial = targetPlayer.serial || 'unknown';
    const rgscId = targetPlayer.rgscId || 'unknown';
    const ip = targetPlayer.ip || 'unknown';
    const socialClub = targetPlayer.socialClub || 'unknown';

    const ban = await Ban.findOne({
        where: {
            active: true,
            [Op.or]: [
                { serial: serial },
                { rgscId: rgscId },
                { ip: ip },
                { socialClub: socialClub }
            ]
        }
    });

    const targetName = targetData.character?.name ? `${targetData.character.name} ${targetData.character.surname}` : targetData.name;

    if (!ban) {
        Chat.SendMessageToPlayer(player, `${targetName} nu are niciun ban activ.`, 'success');
        return;
    }

    const banData = ban as any;
    const isPermanent = !banData.expiresAt;
    const expiresIn = isPermanent ? 'PERMANENT' : Math.ceil((new Date(banData.expiresAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000));

    Chat.SendMessageToPlayer(player, `Ban activ găsit pentru ${targetName}:`, 'warning');
    Chat.SendMessageToPlayer(player, `Motiv: ${banData.reason}`, 'system');
    Chat.SendMessageToPlayer(player, `Banat de: ${banData.bannedBy} (nivel ${banData.bannedByLevel})`, 'system');
    Chat.SendMessageToPlayer(player, `Durată: ${isPermanent ? 'PERMANENT' : `${expiresIn} zile rămase`}`, 'system');
}, 1);

// Offline Ban Command
Chat.RegisterCommand('offlineban', async (player: PlayerMp, args: string[]) => {
    const [dbIdStr, daysStr, ...reasonParts] = args;

    if (!dbIdStr || !daysStr || reasonParts.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /offlineban [dbid] [days(9999=perma)] [reason]', 'system');
        return;
    }

    const dbId = parseInt(dbIdStr);
    const days = parseInt(daysStr);
    const reason = reasonParts.join(' ');

    if (isNaN(dbId) || isNaN(days) || days < 1) {
        Chat.SendMessageToPlayer(player, 'Database ID și numărul de zile trebuie să fie valide!', 'error');
        return;
    }

    const adminData = await Core.GetPlayerData(player);
    if (!adminData) {
        Chat.SendMessageToPlayer(player, 'Eroare la încărcarea datelor!', 'error');
        return;
    }

    // Check if player is online
    const onlinePlayer = Core.GetPlayerById(dbId);
    if (onlinePlayer) {
        Chat.SendMessageToPlayer(player, 'Jucătorul este online! Folosește /ban în loc.', 'error');
        return;
    }

    // Find existing bans to get player info
    const existingBan = await Ban.findOne({
        where: { playerDbId: dbId }
    });

    let playerName = 'Unknown';
    if (existingBan) {
        playerName = (existingBan as any).playerName;
    }

    // Calculate expiration (9999 days = permanent)
    const isPermanent = days >= 9999;
    const expiresAt = isPermanent ? null : new Date(Date.now() + (days * 24 * 60 * 60 * 1000));

    // Create ban record with placeholder identifiers (will be updated on next join)
    await Ban.create({
        playerDbId: dbId,
        playerName: playerName,
        serial: 'offline',
        rgscId: 'offline',
        ip: 'offline',
        socialClub: 'offline',
        reason: reason,
        bannedBy: adminData.name,
        bannedByLevel: adminData.admin || 0,
        bannedAt: new Date(),
        expiresAt: expiresAt,
        active: true
    });

    const banDuration = isPermanent ? 'PERMANENT' : `${days} zile`;

    // Announce
    Chat.SendMessageToAll(
        `${playerName} (DB ID: ${dbId}) a fost banat offline ${banDuration} de ${adminData.name} (nivel ${adminData.admin}). Motiv: ${reason}`,
        'admin'
    );

    Chat.SendMessageToPlayer(player, `L-ai banat offline pe ${playerName}.`, 'success');
}, 5);

// Cleanup Command
Chat.RegisterCommand('cleanup', async (player: PlayerMp, args: string[]) => {
    const [radiusStr, timeStr] = args;

    const radius = radiusStr ? parseFloat(radiusStr) : 0;
    const time = timeStr ? parseInt(timeStr) : 0;

    if (isNaN(radius) || isNaN(time) || radius < 0 || time < 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /cleanup [radius(0=global)] [time(0=instant)]', 'system');
        return;
    }

    const adminData = await Core.GetPlayerData(player);
    if (!adminData) return;

    const isGlobal = radius === 0;
    const isInstant = time === 0;

    let vehiclesToDelete: VehicleMp[] = [];

    if (isGlobal) {
        // Delete all UNOCCUPIED vehicles
        mp.vehicles.forEach((veh) => {
            if (mp.vehicles.exists(veh) && veh.getOccupants().length === 0) {
                vehiclesToDelete.push(veh);
            }
        });
    } else {
        // Delete UNOCCUPIED vehicles in radius
        mp.vehicles.forEach((veh) => {
            if (mp.vehicles.exists(veh) && veh.dimension === player.dimension && veh.getOccupants().length === 0) {
                const distance = veh.position.subtract(player.position).length();
                if (distance <= radius) {
                    vehiclesToDelete.push(veh);
                }
            }
        });
    }

    const deleteVehicles = () => {
        let deleted = 0;
        vehiclesToDelete.forEach((veh) => {
            if (mp.vehicles.exists(veh) && veh.getOccupants().length === 0) {
                // Destroy attached trailer first (if any) to avoid orphan entities
                if ((veh as any).trailer) {
                    try {
                        const trailer = (veh as any).trailer as VehicleMp;
                        if (mp.vehicles.exists(trailer)) {
                            trailer.destroy();
                        }
                    } catch (e) {
                        console.log(`[Cleanup] Error destroying trailer: ${e}`);
                    }
                }
                veh.destroy();
                deleted++;
            }
        });

        Chat.SendMessageToAll(
            `${deleted} mașini au fost șterse.`,
            'admin'
        );

        // Tell all clients to also cleanup any unoccupied client-side vehicles
        mp.players.call('Admin:CleanupVehicles', [radius, player.position.x, player.position.y, player.position.z]);
    };

    if (isInstant) {
        deleteVehicles();
    } else {
        Chat.SendMessageToAll(
            `Adminul ${adminData.name} a dat drumul la cleanup, acesta va fi în ${time} secunde.`,
            'warning'
        );
        setTimeout(deleteVehicles, time * 1000);
    }
}, 2);

// Check for bans on player join
mp.events.add('playerJoin', async (player: PlayerMp) => {
    try {
        // Get all player identifiers
        const serial = player.serial || 'unknown';
        const rgscId = player.rgscId || 'unknown';
        const ip = player.ip || 'unknown';
        const socialClub = player.socialClub || 'unknown';

        // Check for active ban
        const ban = await Ban.findOne({
            where: {
                active: true,
                [Op.or]: [
                    { serial: serial },
                    { rgscId: rgscId },
                    { ip: ip },
                    { socialClub: socialClub }
                ]
            }
        });

        if (ban) {
            const banData = ban as any;

            // Check if ban expired
            if (banData.expiresAt && new Date(banData.expiresAt) < new Date()) {
                await ban.update({ active: false });
                return; // Ban expired, allow join
            }

            const isPermanent = !banData.expiresAt;
            const expiresIn = isPermanent ? 'PERMANENT' : Math.ceil((new Date(banData.expiresAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
            const daysRemainingStr = isPermanent ? 'PERMANENT' : `${expiresIn} zile`;

            // Log to Discord
            DiscordLogger.logBanAttempt(
                banData.playerName,
                banData.playerDbId,
                serial,
                rgscId,
                ip,
                socialClub,
                banData.reason,
                `${banData.bannedBy} (Level ${banData.bannedByLevel})`,
                daysRemainingStr
            );

            player.kick(
                `Ești banat de pe server.\n` +
                `Motiv: ${banData.reason}\n` +
                `Banat de: ${banData.bannedBy}\n` +
                `Durată: ${daysRemainingStr}`
            );
        }
    } catch (e) {
        console.error('[BAN] Error checking ban on join:', e);
    }
});

console.log('[MODERATION] Advanced moderation system loaded');
