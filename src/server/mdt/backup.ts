import { Players } from '../players/livecache';
import { isMemberOfFaction, getMembers } from '../factions/index';
import { Chat } from '@/chat';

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

// Help codes mapping
const BK_CODES: { [key: string]: { code: string, description: string, priority: string } } = {
    '0': { code: 'BK-0', description: 'AJUTOR / GRAD ZERO', priority: 'URGENT' },
    '1': { code: 'BK-1', description: 'SOLICIT MEDIC', priority: 'HIGH' },
    '2': { code: 'BK-2', description: 'BACKUP SOLICITAT', priority: 'MEDIUM' },
    '3': { code: 'BK-3', description: 'BACKUP NON-URGENT', priority: 'LOW' }
};

Chat.RegisterCommand('bk', async(player: PlayerMp, args: string[]) => {
    const code = args[0];
     if (!await isPolice(player)) {
        return player.call('client:notification', ['Eroare', 'Nu ai acces la această comandă.', 'error']);
    }

    if (!code || !BK_CODES[code]) {
        return player.call('client:notification', ['Eroare', 'Cod invalid. Folosește /bk [0-3]', 'error']);
    }

    const { code: bkCode, description, priority } = BK_CODES[code];
    const { x, y, z } = player.position;

    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    // Get all online police officers
    const allOfficers = await getMembers('Politia Romana');
    const onlineOfficers = mp.players.toArray().filter(p => {
        const pData = Players.get(parseInt(p.rgscId));
        if (!pData) return false;
        return allOfficers.some(officer => officer.id === pData.id);
    });

    const broadcastData = {
        title: bkCode,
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

    player.call('client:notification', ['Backup trimis', `Cod ${bkCode} trimis către ${onlineOfficers.length - 1} ofițeri.`, 'success']);
}, 0)



console.log('✅ MDT Backup system loaded');
