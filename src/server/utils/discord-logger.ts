import { Config } from '../../shared/config';
import axios from 'axios';

interface EmbedField {
    name: string;
    value: string;
    inline?: boolean;
}

interface DiscordEmbed {
    title?: string;
    description?: string;
    color?: number;
    fields?: EmbedField[];
    footer?: {
        text: string;
    };
    timestamp?: string;
}

export class DiscordLogger {
    private static async sendWebhook(webhookUrl: string, embed: DiscordEmbed): Promise<void> {
        if (!webhookUrl || webhookUrl === '') {
            return; // Webhook not configured
        }

        try {
            await axios.post(webhookUrl, {
                embeds: [embed]
            });
        } catch (error) {
            console.error('[DISCORD] Failed to send webhook:', error);
        }
    }

    // Admin Logs
    static async logAdminAction(
        adminName: string,
        adminLevel: number,
        action: string,
        targetName: string,
        details: string
    ): Promise<void> {
        const embed: DiscordEmbed = {
            title: '🛡️ Admin Action',
            color: 0x3498db, // Blue
            fields: [
                { name: 'Admin', value: `${adminName} (Level ${adminLevel})`, inline: true },
                { name: 'Action', value: action, inline: true },
                { name: 'Target', value: targetName, inline: true },
                { name: 'Details', value: details, inline: false }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.AdminLogs, embed);
    }

    // Ban Attempts
    static async logBanAttempt(
        playerName: string,
        playerDbId: number,
        serial: string,
        rgscId: string,
        ip: string,
        socialClub: string,
        banReason: string,
        bannedBy: string,
        daysRemaining: string
    ): Promise<void> {
        const embed: DiscordEmbed = {
            title: '🚫 Banned Player Join Attempt',
            color: 0xe74c3c, // Red
            fields: [
                { name: 'Player', value: `${playerName} (DB ID: ${playerDbId})`, inline: false },
                { name: 'Serial', value: serial, inline: true },
                { name: 'RGSC ID', value: rgscId, inline: true },
                { name: 'IP', value: ip, inline: true },
                { name: 'Social Club', value: socialClub, inline: false },
                { name: 'Ban Reason', value: banReason, inline: false },
                { name: 'Banned By', value: bannedBy, inline: true },
                { name: 'Time Remaining', value: daysRemaining, inline: true }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.BanAttempts, embed);
    }

    // Player Join/Leave
    static async logPlayerJoin(playerName: string, playerDbId: number, serial: string): Promise<void> {
        const embed: DiscordEmbed = {
            title: '✅ Player Joined',
            color: 0x2ecc71, // Green
            fields: [
                { name: 'Player', value: `${playerName} (DB ID: ${playerDbId})`, inline: true },
                { name: 'Serial', value: serial, inline: true }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.PlayerJoin, embed);
    }

    static async logPlayerLeave(playerName: string, playerDbId: number, reason: string): Promise<void> {
        const embed: DiscordEmbed = {
            title: '❌ Player Left',
            color: 0x95a5a6, // Gray
            fields: [
                { name: 'Player', value: `${playerName} (DB ID: ${playerDbId})`, inline: true },
                { name: 'Reason', value: reason, inline: true }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.PlayerJoin, embed);
    }

    // Punishments
    static async logPunishment(
        type: string,
        adminName: string,
        adminLevel: number,
        targetName: string,
        targetDbId: number,
        reason: string,
        duration?: string
    ): Promise<void> {
        const typeEmojis: { [key: string]: string } = {
            ban: '🔨',
            kick: '👢',
            mute: '🔇',
            warn: '⚠️',
            jail: '🔒'
        };

        const typeColors: { [key: string]: number } = {
            ban: 0xe74c3c,    // Red
            kick: 0xe67e22,   // Orange
            mute: 0xf39c12,   // Yellow
            warn: 0xf1c40f,   // Light Yellow
            jail: 0x9b59b6    // Purple
        };

        const fields: EmbedField[] = [
            { name: 'Admin', value: `${adminName} (Level ${adminLevel})`, inline: true },
            { name: 'Target', value: `${targetName} (DB ID: ${targetDbId})`, inline: true },
            { name: 'Reason', value: reason, inline: false }
        ];

        if (duration) {
            fields.push({ name: 'Duration', value: duration, inline: true });
        }

        const embed: DiscordEmbed = {
            title: `${typeEmojis[type] || '📝'} ${type.toUpperCase()}`,
            color: typeColors[type] || 0x95a5a6,
            fields: fields,
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.Punishments, embed);
    }

    // Transactions
    static async logTransaction(
        playerName: string,
        playerDbId: number,
        type: string,
        amount: number,
        details: string
    ): Promise<void> {
        const embed: DiscordEmbed = {
            title: '💰 Transaction',
            color: 0xf1c40f, // Gold
            fields: [
                { name: 'Player', value: `${playerName} (DB ID: ${playerDbId})`, inline: true },
                { name: 'Type', value: type, inline: true },
                { name: 'Amount', value: `$${amount.toLocaleString()}`, inline: true },
                { name: 'Details', value: details, inline: false }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.Transactions, embed);
    }

    // Vehicle Shop
    static async logVehiclePurchase(
        playerName: string,
        playerDbId: number,
        vehicleModel: string,
        price: number,
        shopName: string
    ): Promise<void> {
        const embed: DiscordEmbed = {
            title: '🚗 Vehicle Purchase',
            color: 0x3498db, // Blue
            fields: [
                { name: 'Player', value: `${playerName} (DB ID: ${playerDbId})`, inline: true },
                { name: 'Vehicle', value: vehicleModel, inline: true },
                { name: 'Price', value: `$${price.toLocaleString()}`, inline: true },
                { name: 'Shop', value: shopName, inline: true }
            ],
            timestamp: new Date().toISOString()
        };

        await this.sendWebhook(Config.Webhooks.VehicleShop, embed);
    }
}

console.log('[DISCORD] Discord logger loaded');
