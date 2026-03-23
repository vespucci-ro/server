import { PhoneSettings } from '../database/models/PhoneSettings';
import { Players } from '../players/livecache';
import { InventoryManager } from '../inventory/manager';

// Generate unique phone number (format: 123-456)
const generatePhoneNumber = async (): Promise<string> => {
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
        const firstPart = Math.floor(100 + Math.random() * 900); // 100-999
        const secondPart = Math.floor(100 + Math.random() * 900); // 100-999
        const phoneNumber = `${firstPart}-${secondPart}`;

        // Check if this number already exists
        const existing = await PhoneSettings.findOne({
            where: { phoneNumber }
        });

        if (!existing) {
            return phoneNumber;
        }

        attempts++;
    }

    // Fallback: use timestamp-based unique number
    const timestamp = Date.now().toString().slice(-6);
    return `${timestamp.slice(0, 3)}-${timestamp.slice(3)}`;
};

export const PhoneSettingsServer = {
    // Get phone settings for a player
    get: async (player: PlayerMp) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            let settings = await PhoneSettings.findOne({
                where: { ownerId: playerData.id }
            });

            // Create default settings if they don't exist
            if (!settings) {
                const phoneNumber = await generatePhoneNumber();
                settings = await PhoneSettings.create({
                    ownerId: playerData.id,
                    phoneNumber,
                    brightness: 80,
                    volume: 50,
                    isSilent: false,
                    scale: 100,
                    background: "https://i.imgur.com/MGKPSnK.png",
                    installedApps: []
                });
            }

            return JSON.stringify({
                success: true,
                settings: settings.toJSON()
            });
        } catch (e) {
            console.error('[PHONE SETTINGS] Error getting settings:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    },

    // Update phone settings
    update: async (player: PlayerMp, dataJson: string) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            const data = JSON.parse(dataJson);

            let settings = await PhoneSettings.findOne({
                where: { ownerId: playerData.id }
            });

            if (!settings) {
                // Create if doesn't exist
                const phoneNumber = await generatePhoneNumber();
                settings = await PhoneSettings.create({
                    ownerId: playerData.id,
                    phoneNumber,
                    installedApps: [],
                    ...data
                });
            } else {
                // Update existing
                await settings.update(data);
            }

            return JSON.stringify({
                success: true,
                settings: settings.toJSON()
            });
        } catch (e) {
            console.error('[PHONE SETTINGS] Error updating settings:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    }
};

// Register procedures
mp.events.addProc('phone:settings:get', PhoneSettingsServer.get);
mp.events.addProc('phone:settings:update', PhoneSettingsServer.update);

// Check if player has phone in inventory (used by L keybind)
