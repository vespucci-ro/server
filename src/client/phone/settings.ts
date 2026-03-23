import { NUI } from '@/nui/browser';

export const PhoneSettingsClient = {
    // Load settings from server and send to UI
    loadSettings: async () => {
        try {
            const resultJson = await mp.events.callRemoteProc('phone:settings:get');
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Send settings to UI as JSON string
                NUI.call('phone:settings:receive', JSON.stringify(result.settings));
            } else {
                console.error('[PHONE] Failed to load settings:', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error loading settings:', e);
        }
    },

    // Update settings on server
    updateSettings: async (brightness: number, volume: number, isSilent: boolean, background: string, scale: number) => {
        try {
            const dataJson = JSON.stringify({ brightness, volume, isSilent, background, scale });
            const resultJson = await mp.events.callRemoteProc('phone:settings:update', dataJson);
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Settings updated successfully
                console.log('[PHONE] Settings updated');
            } else {
                console.error('[PHONE] Failed to update settings:', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error updating settings:', e);
        }
    }
};

// Register UI event listeners
mp.events.add('phone:settings:load', () => {
    PhoneSettingsClient.loadSettings();
});

mp.events.add('phone:settings:update', (brightness: number, volume: number, isSilent: boolean, background: string, scale: number) => {
    PhoneSettingsClient.updateSettings(brightness, volume, isSilent, background, scale);
});
