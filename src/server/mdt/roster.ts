import { Faction } from '../database/models/Factions';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';
import { PoliceLog } from '../database/models/PoliceLogs';
import { getMembers, getRanks } from '../factions/index';

export const RosterManager = {
    getAllOfficers: async () => {
        try {
            console.log('[ROSTER] Getting all officers for Politia Romana');
            const officers = await getMembers('Politia Romana');
            console.log('[ROSTER] Found', officers.length, 'officers');
            return officers;
        } catch (e) {
            console.error('[ROSTER] Error getting officers:', e);
            return [];
        }
    },

    getRanks: async () => {
        try {
            console.log('[ROSTER] Getting ranks for Politia Romana');
            const ranks = await getRanks('Politia Romana');
            console.log('[ROSTER] Found', ranks.length, 'ranks');
            return ranks;
        } catch (e) {
            console.error('[ROSTER] Error getting ranks:', e);
            return [];
        }
    },

    getOfficerById: async (playerId: number) => {
        try {
            console.log('[ROSTER] Getting officer by ID:', playerId);
            const officers = await getMembers('Politia Romana');
            const officer = officers.find(o => o.id === playerId);

            if (!officer) {
                console.log('[ROSTER] Officer not found');
                return null;
            }

            console.log('[ROSTER] Found officer:', officer.name);
            return officer;
        } catch (e) {
            console.error('[ROSTER] Error getting officer:', e);
            return null;
        }
    },

    updateOfficer: async (player: PlayerMp, playerId: number, data: any) => {
        try {
            console.log('[ROSTER] Updating officer:', playerId, 'data:', JSON.stringify(data));

            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const faction = await Faction.findOne({ where: { name: 'Politia Romana' } });
            if (!faction) return { success: false, message: 'Faction not found' };

            const members = (faction.get('members') as any[]) || [];
            const memberIndex = members.findIndex(m => m.id === playerId);

            if (memberIndex === -1) return { success: false, message: 'Officer not found' };

            console.log('[ROSTER] Found officer at index:', memberIndex);

            // Update member data
            if (data.rank !== undefined) {
                members[memberIndex].rank = parseInt(data.rank); // Ensure it's a number
                console.log('[ROSTER] Updated rank to:', members[memberIndex].rank);
            }
            if (data.callSign !== undefined) members[memberIndex].callSign = data.callSign;
            if (data.badge !== undefined) members[memberIndex].badge = data.badge;
            if (data.certifications !== undefined) members[memberIndex].certifications = data.certifications;
            if (data.bossNotes !== undefined) members[memberIndex].bossNotes = data.bossNotes;
            if (data.status !== undefined) {
                members[memberIndex].status = data.status;
                // Update player data cache if online
                const onlinePlayer = Array.from(Players.values()).find((p: any) => p.id === playerId);
                if (onlinePlayer && onlinePlayer.factionStatus !== undefined) {
                    onlinePlayer.factionStatus = data.status;
                }
            }

            (faction as any).changed('members', true);
            await faction.update({ members });

            console.log('[ROSTER] Officer updated successfully');

            await PoliceLog.create({
                action: 'UPDATE_OFFICER',
                description: `Ofiter modificat: ${members[memberIndex].name}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'system',
                severity: 'info',
                metadata: { playerId, changes: data }
            });

            return { success: true, officer: members[memberIndex] };
        } catch (e) {
            console.error('[ROSTER] Error updating officer:', e);
            return { success: false, message: 'Database error' };
        }
    },

    toggleDuty: async (player: PlayerMp) => {
        try {
            console.log('[ROSTER] Toggling duty for player:', player.rgscId);

            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const faction = await Faction.findOne({ where: { name: 'Politia Romana' } });
            if (!faction) return { success: false, message: 'Faction not found' };

            const members = (faction.get('members') as any[]) || [];
            const memberIndex = members.findIndex(m => m.id === playerData.id);

            if (memberIndex === -1) return { success: false, message: 'Not a police officer' };

            // Toggle status
            const currentStatus = members[memberIndex].status || 'OFF_DUTY';
            const newStatus = currentStatus === 'ON_DUTY' ? 'OFF_DUTY' : 'ON_DUTY';

            members[memberIndex].status = newStatus;

            (faction as any).changed('members', true);
            await faction.update({ members });

            // Update player data cache
            if (playerData.factionStatus !== undefined) {
                playerData.factionStatus = newStatus;
            }

            console.log('[ROSTER] Duty toggled to:', newStatus);

            await PoliceLog.create({
                action: newStatus === 'ON_DUTY' ? 'DUTY_ON' : 'DUTY_OFF',
                description: `Ofiter ${newStatus === 'ON_DUTY' ? 'intrat in' : 'iesit din'} serviciu`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'system',
                severity: 'info'
            });

            return { success: true, status: newStatus };
        } catch (e) {
            console.error('[ROSTER] Error toggling duty:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:roster:getAll', async (player: PlayerMp) => {
    console.log('[ROSTER] getAll called by:', player.name);

    if (!await RecordsManager.isPolice(player)) {
        console.log('[ROSTER] Not authorized - not police');
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const officers = await RosterManager.getAllOfficers();
    const ranks = await RosterManager.getRanks();

    console.log('[ROSTER] Returning', officers.length, 'officers and', ranks.length, 'ranks');

    return JSON.stringify({
        success: true,
        officers,
        ranks
    });
});

mp.events.addProc('mdt:roster:getById', async (player: PlayerMp, playerId: number) => {
    console.log('[ROSTER] getById called for:', playerId);

    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const officer = await RosterManager.getOfficerById(playerId);

    if (!officer) {
        return JSON.stringify({ success: false, message: 'Officer not found' });
    }

    return JSON.stringify({ success: true, officer });
});

mp.events.addProc('mdt:roster:update', async (player: PlayerMp, playerId: number, dataJson: string) => {
    console.log('[ROSTER] update called for:', playerId);

    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }

    const data = JSON.parse(dataJson);
    const result = await RosterManager.updateOfficer(player, playerId, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:roster:toggleDuty', async (player: PlayerMp) => {
    console.log('[ROSTER] toggleDuty called by:', player.name);

    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const result = await RosterManager.toggleDuty(player);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:roster:getRanks', async (player: PlayerMp) => {
    console.log('[ROSTER] getRanks called by:', player.name);

    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const ranks = await RosterManager.getRanks();

    return JSON.stringify({
        success: true,
        ranks
    });
});
