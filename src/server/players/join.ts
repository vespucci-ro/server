import { Account } from "@/database/models/Accounts";
import { Players, dbIdToPlayer } from "./livecache";
import { Core } from "@/core";
import { InventoryManager } from "@/inventory";
import { DiscordLogger } from "@/utils/discord-logger";
import { isPlayerVerified, checkPlayerInDiscordServer } from '../discord/verification';


mp.events.add('playerReady', async (_player: PlayerMp) => {

});
mp.events.add('playerJoin', async (player: PlayerMp) => {
    try {
        let account = await Account.findOne({
            where: {
                rgscid: player.rgscId
            }
        });

        let isNewAccount = false;

        if (!account) {
            account = await Account.create({
                name: player.name,
                rgscid: player.rgscId,
                serial: player.serial,
                ip: player.ip
            });
            isNewAccount = true;

            // Check player still exists after async account creation
            if (!mp.players.exists(player)) {
                console.log(`[SERVER] Player disconnected during account creation`);
                return;
            }
        }

        const data = account.get({ plain: true });
        Players.set(parseInt(player.rgscId), data);
        if (data.id) dbIdToPlayer.set(data.id, player);

        // OPTIMIZATION: Broadcast basic info to everyone for nametags ONCE on join
        // instead of every time data updates.
        let dataToBroadcast = {
            id: player.id,
            dbid: data.id,
            name: player.name,
            admin: data.admin,
        };
        mp.players.call('Core:SendToAllData', [JSON.stringify(dataToBroadcast)]);

        // Sync RGSC ID for client usage (e.g. ownership checks)
        player.setVariable('rgscId', parseInt(player.rgscId));

        // Discord Verification Disabled
        // Proceed directly to full initialization

        // Proceed to full initialization
        await initializePlayer(player, account, isNewAccount);

    } catch (error) {
        const playerName = mp.players.exists(player) ? player.name : 'disconnected player';
        console.error(`[SERVER] Error in playerJoin event for ${playerName}:`, error);
    }
});

export async function initializePlayer(player: PlayerMp, account: any, isNewAccount: boolean) {
    try {
        // Check player still exists before proceeding
        if (!mp.players.exists(player)) {
            console.log(`[SERVER] Player disconnected before initialization`);
            return;
        }

        const data = account.get({ plain: true });

        if (data.position) {
            player.position = new mp.Vector3(data.position.x, data.position.y, data.position.z);
            player.heading = data.position.heading;
        }

        // If no character created yet (or is new account), set to unique dimension for character creation
        if (isNewAccount || !data.character || !data.character.name || !data.character.clothes) {
            // Use player ID + 1000 to ensure unique dimension per player and avoid dimension 0
            player.dimension = player.id + 1000;
            // Spawn inside casino penthouse interior for character creation
            player.position = new mp.Vector3(985.5306396484375, 58.91606521606445, 116.20152282714844);
            player.heading = 4.8189849853515625;
            console.log(`[SERVER] Player ${player.name} set to dimension ${player.dimension} for character creation.`);
        } else {
            player.dimension = 0;
        }

        // Restore cuffed state if player was cuffed before disconnect
        if (data.cuffed) {
            player.setVariable('cuffed', true);
            // Trigger client-side handcuff loop
            setTimeout(() => {
                if (mp.players.exists(player)) {
                    mp.players.call('client:handcuffs:startLoop', [player.id]);
                }
            }, 1000);
        }

        console.log(`[SERVER] Jucatorul ${player.name} a intrat pe server.`);

        // Log to Discord
        DiscordLogger.logPlayerJoin(data.name || player.name, data.id, player.serial);

        // Check player still exists before loading inventory
        if (mp.players.exists(player)) {
            const inventory = await InventoryManager.loadPlayerInventory(player);

            // Check again after async inventory load
            if (mp.players.exists(player)) {
                if (inventory) {
                    await InventoryManager.updatePlayerInventory(player, inventory);
                    console.log(`[INVENTORY] Loaded and Synced inventory for ${player.name}`);
                } else {
                    console.log(`[INVENTORY] Failed to load inventory for ${player.name}`);
                }
            }
        }
    } catch (error) {
        const playerName = mp.players.exists(player) ? player.name : 'disconnected player';
        console.error(`[SERVER] Error initializing player ${playerName}:`, error);
    }
}

mp.events.add('playerQuit', async (player: PlayerMp, exitType: string, reason: string) => {
    const playerName = player.name;
    const playerRgscId = player.rgscId;

    try {
        // We capture this before any await to avoid "Expired multiplayer object" errors
        const rgscId = player.rgscId;

        const playerData = await Core.GetPlayerData(player);

        await Core.SavePlayerToDatabase(player, rgscId)
        Players.delete(parseInt(playerRgscId));
        console.log(`[SERVER] Jucatorul ${playerName} a iesit de pe server.`)

        // Log to Discord
        if (playerData) {
            DiscordLogger.logPlayerLeave(playerData.name || playerName, playerData.id, reason || exitType || 'Unknown');
        }
    } catch (error) {
        console.error(`[SERVER] Error in playerQuit event for ${playerName}:`, error);
    }
});


