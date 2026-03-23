/**
 * Discord Verification System - Server Side
 */

import { Account } from '../database/models/Accounts';
import { addBotRpc, callBotProc } from '../discord';

// Store pending verifications: code -> { rgscId, timestamp }
const pendingVerifications = new Map<string, { rgscId: string; timestamp: number }>();

// Clean expired codes (older than 10 minutes)
setInterval(() => {
    const now = Date.now();
    const expireTime = 10 * 60 * 1000; // 10 minutes

    for (const [code, data] of pendingVerifications.entries()) {
        if (now - data.timestamp > expireTime) {
            pendingVerifications.delete(code);
            console.log(`[Discord Verification] Expired code: ${code}`);
        }
    }
}, 60000); // Check every minute

/**
 * Player initiates verification
 */
mp.events.add('server:discord:startVerification', (player: PlayerMp, code: string) => {
    try {
        console.log(`[Discord Verification] Player ${player.name} (${player.rgscId}) started verification with code: ${code}`);

        // Store pending verification
        pendingVerifications.set(code, {
            rgscId: player.rgscId,
            timestamp: Date.now()
        });

        // Notify Discord bot about new verification code
        callBotProc('registerVerificationCode', [code, player.rgscId, player.name])
            .then(() => {
                console.log(`[Discord Verification] Code ${code} registered with Discord bot`);
            })
            .catch(err => {
                console.error(`[Discord Verification] Failed to register code with bot:`, err);
            });

    } catch (error) {
        console.error('[Discord Verification] Error starting verification:', error);
        if (mp.players.exists(player)) {
            player.call('client:discord:verificationResult', [JSON.stringify({
                success: false,
                message: 'Eroare la inițierea verificării'
            })]);
        }
    }
});

import { Config } from '../../shared/config';

/**
 * Discord bot calls this when user verifies with /verify command
 */
addBotRpc('completeVerification', async (code: string, discordId: string, discordUsername: string) => {
    try {
        console.log(`[Discord Verification] Completing verification for code: ${code}, Discord ID: ${discordId}`);

        // Find pending verification
        const pending = pendingVerifications.get(code);

        if (!pending) {
            console.log(`[Discord Verification] Code not found or expired: ${code}`);
            return { success: false, error: 'Cod invalid sau expirat' };
        }

        // Check if Discord ID is already linked to another account
        const existingAccount = await Account.findOne({
            where: { discord_id: discordId }
        });

        if (existingAccount && existingAccount.get('rgscid') !== parseInt(pending.rgscId)) {
            console.log(`[Discord Verification] Discord ID ${discordId} already linked to another account`);
            return { success: false, error: 'Acest cont Discord este deja legat de alt cont' };
        }

        // Update account with Discord ID
        const account = await Account.findOne({
            where: { rgscid: parseInt(pending.rgscId) }
        });

        if (!account) {
            console.error(`[Discord Verification] Account not found for rgscId: ${pending.rgscId}`);
            return { success: false, error: 'Cont nu a fost găsit' };
        }

        await account.update({ discord_id: discordId });

        // Update live cache to prevent overwriting with null on disconnect
        import('../players/livecache').then(({ Players }) => {
            const cachedData = Players.get(parseInt(pending.rgscId));
            if (cachedData) {
                cachedData.discord_id = discordId;
            }
        });

        // Remove pending verification
        pendingVerifications.delete(code);

        // Find player and notify
        const player = mp.players.toArray().find(p => p.rgscId === pending.rgscId);
        if (player && mp.players.exists(player)) {

            // Handle spawn / teleport logic based on config and character status
            player.setVariable('discordPending', false);

            const isNewAccount = !account.getDataValue('character');

            // Resume standard player initialization
            import('../players/join').then(({ initializePlayer }) => {
                initializePlayer(player, account, isNewAccount);
            });

            // Stop any visual blurring & freezing on client side
            player.call('client:discord:verificationResult', [JSON.stringify({
                success: true,
                username: discordUsername,
                message: 'Verificare reușită!'
            })]);

            console.log(`[Discord Verification] Player ${player.name} successfully verified and spawned at ${Config.InitialSpawn.x}, ${Config.InitialSpawn.y}, ${Config.InitialSpawn.z}`);
        } else if (player) {
            console.log(`[Discord Verification] Player disconnected before verification completed`);
        }

        return { success: true, message: 'Verificare completă' };

    } catch (error) {
        console.error('[Discord Verification] Error completing verification:', error);
        return { success: false, error: 'Eroare la completarea verificării' };
    }
});

/**
 * Check if player is verified (has discord_id)
 */
export async function isPlayerVerified(player: PlayerMp): Promise<boolean> {
    try {
        // Check if player still exists before accessing properties
        if (!mp.players.exists(player)) {
            return false;
        }

        const account = await Account.findOne({
            where: { rgscid: player.rgscId }
        });
        //@ts-ignore
        return account && account.get('discord_id') !== null;
    } catch (error) {
        console.error('[Discord Verification] Error checking verification:', error);
        return false;
    }
}

/**
 * Check if player is still in Discord server
 */
export async function checkPlayerInDiscordServer(player: PlayerMp): Promise<boolean> {
    try {
        // Check if player still exists before accessing properties
        if (!mp.players.exists(player)) {
            return false;
        }

        const account = await Account.findOne({
            where: { rgscid: player.rgscId }
        });

        if (!account || !account.get('discord_id')) {
            return false;
        }

        const discordId = account.get('discord_id') as string;

        // Ask Discord bot to check if user is in server
        const result = await callBotProc('checkUserInServer', [discordId]);

        return result.inServer === true;

    } catch (error) {
        // If the bot is down or RPC fails, we assume the user is still in the server
        // This prevents wiping discord_id from valid users when bot is offline
        console.error('[Discord Verification] Error checking Discord membership (failing open):', error);
        return true;
    }
}

console.log('[Discord Verification] Server-side system loaded');
