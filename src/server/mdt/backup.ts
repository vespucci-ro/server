import { Players } from '../players/livecache';
import { isMemberOfFaction, getMembers } from '../factions/index';

const isPolice = async (player: PlayerMp): Promise<boolean> => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) {
        console.log('[BACKUP] Player data not found for:', player.rgscId);
        return false;
    }

    const result = await isMemberOfFaction('Politia Romana', playerData.id);
    return result.isMember;
};

// Handle backup code request (comes from CEF through client)
mp.events.add('mdt:backup:request', async (player: PlayerMp, dataJson: string) => {
    console.log('[BACKUP] Backup request from:', player.name, dataJson);

    if (!await isPolice(player)) {
        return;
    }

    try {
        const data = JSON.parse(dataJson);
        const { code, description, priority, x, y, z } = data;

        const playerData = Players.get(parseInt(player.rgscId));
        if (!playerData) return;

        // Get all online police officers
        const allOfficers = await getMembers('Politia Romana');
        const onlineOfficers = mp.players.toArray().filter(p => {
            const pData = Players.get(parseInt(p.rgscId));
            if (!pData) return false;
            return allOfficers.some(officer => officer.id === pData.id);
        });

        console.log(`[BACKUP] Broadcasting to ${onlineOfficers.length} officers`);

        // Broadcast to all online officers
        const broadcastData = {
            title: code,
            message: description,
            officer: playerData.name,
            priority: priority,
            hasLocation: true,
            location: { x, y, z },
            time: Date.now()
        };

        onlineOfficers.forEach(officer => {
			officer.call('mdt:backup:receive', [JSON.stringify(broadcastData)]);
        });

        // Send confirmation to caller
        player.call('client:notification', ['Backup trimis', `Cod ${code} trimis către ${onlineOfficers.length - 1} ofițeri.`, 'success']);

    } catch (e) {
        console.error('[BACKUP] Error processing backup request:', e);
    }
});

console.log('✅ MDT Backup system loaded');
