import { Keybinds } from '@/database/models/Keybinds';

// Default keybinds
export const DEFAULT_KEYBINDS = {

};

mp.events.add('Keybinds:Load', async (player: PlayerMp) => {
    try {
        const rgscid = parseInt(player.rgscId);

        let keybindsData = await Keybinds.findOne({
            where: { rgscid }
        });

        if (!keybindsData) {
            // Create default keybinds
            try {
                keybindsData = await Keybinds.create({
                    rgscid,
                    keybinds: DEFAULT_KEYBINDS,
                    importantActions: []
                });
            } catch (e) {
                // If creation fails (race condition), try finding again
                keybindsData = await Keybinds.findOne({ where: { rgscid } });
            }
        }

        if (keybindsData) {
            const data = keybindsData.get({ plain: true });
            player.call('Keybinds:Set', [JSON.stringify(data.keybinds), JSON.stringify(data.importantActions || [])]);
        }
    } catch (error) {
        console.error('[Keybinds] Load Error:', error);
    }
});

mp.events.add('Keybinds:SaveImportant', async (player: PlayerMp, importantActionsJson: string) => {
    try {
        const rgscid = parseInt(player.rgscId);
        const importantActions = JSON.parse(importantActionsJson);

        const record = await Keybinds.findOne({ where: { rgscid } });
        if (record) {
            await record.update({ importantActions });
        }
    } catch (error) {
        console.error('[Keybinds] SaveImportant Error:', error);
    }
});

mp.events.add('Keybinds:Save', async (player: PlayerMp, keybindsJson: string) => {
    try {
        const rgscid = parseInt(player.rgscId);
        const keybinds = JSON.parse(keybindsJson);

        const record = await Keybinds.findOne({ where: { rgscid } });
        if (record) {
            await record.update({ keybinds });
        } else {
            await Keybinds.create({ rgscid, keybinds, importantActions: [] });
        }
    } catch (error) {
        console.error('[Keybinds] Save Error:', error);
    }
});

mp.events.add('Keybinds:Reset', async (player: PlayerMp, action?: string) => {
    try {
        const rgscid = parseInt(player.rgscId);

        if (action) {
            // Reset specific keybind
            const keybindsData = await Keybinds.findOne({ where: { rgscid } });
            if (keybindsData) {
                const keybinds = keybindsData.get('keybinds') as any;
                keybinds[action] = DEFAULT_KEYBINDS[action as keyof typeof DEFAULT_KEYBINDS];
                await keybindsData.update({ keybinds });
                player.call('Keybinds:Set', [JSON.stringify(keybinds), JSON.stringify(keybindsData.get('importantActions'))]);
            }
        } else {
            // Reset all keybinds
            const keybindsData = await Keybinds.findOne({ where: { rgscid } });
            if (keybindsData) {
                await keybindsData.update({ keybinds: DEFAULT_KEYBINDS });
            } else {
                await Keybinds.create({ rgscid, keybinds: DEFAULT_KEYBINDS, importantActions: [] });
            }
            player.call('Keybinds:Set', [JSON.stringify(DEFAULT_KEYBINDS), JSON.stringify([])]);
        }
    } catch (error) {
        console.error('[Keybinds] Reset Error:', error);
    }
});
