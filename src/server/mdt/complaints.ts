import { PoliceComplaint } from '../database/models/PoliceComplaints';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

export const ComplaintsManager = {
    getAllComplaints: async () => {
        try {
            const complaints = await PoliceComplaint.findAll({
                order: [['createdAt', 'DESC']]
            });
            return complaints;
        } catch (e) {
            console.error('[COMPLAINTS] Error getting complaints:', e);
            return [];
        }
    },

    getComplaintById: async (id: number) => {
        try {
            const complaint = await PoliceComplaint.findByPk(id);
            return complaint;
        } catch (e) {
            console.error('[COMPLAINTS] Error getting complaint:', e);
            return null;
        }
    },

    searchComplaints: async (query: string) => {
        try {
            const { Op } = require('sequelize');
            const complaints = await PoliceComplaint.findAll({
                where: {
                    [Op.or]: [
                        { complainant: { [Op.iLike]: `%${query}%` } },
                        { againstOfficer: { [Op.iLike]: `%${query}%` } },
                        { description: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                order: [['createdAt', 'DESC']]
            });
            return complaints;
        } catch (e) {
            console.error('[COMPLAINTS] Error searching complaints:', e);
            return [];
        }
    },

    createComplaint: async (player: PlayerMp, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const complaint = await PoliceComplaint.create(data);

            await PoliceLog.create({
                action: 'CREATE_COMPLAINT',
                description: `Reclamatie creata impotriva ${data.againstOfficer}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'complaint',
                severity: 'warning',
                relatedId: complaint.get('id') as number,
                relatedType: 'complaint'
            });

            return { success: true, complaint };
        } catch (e) {
            console.error('[COMPLAINTS] Error creating complaint:', e);
            return { success: false, message: 'Database error' };
        }
    },

    updateComplaint: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const complaint = await PoliceComplaint.findByPk(id);
            if (!complaint) return { success: false, message: 'Complaint not found' };

            await complaint.update(data);

            await PoliceLog.create({
                action: 'UPDATE_COMPLAINT',
                description: `Reclamatie modificata: ${complaint.get('againstOfficer')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'complaint',
                severity: 'info',
                relatedId: id,
                relatedType: 'complaint'
            });

            return { success: true, complaint };
        } catch (e) {
            console.error('[COMPLAINTS] Error updating complaint:', e);
            return { success: false, message: 'Database error' };
        }
    },

    deleteComplaint: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const complaint = await PoliceComplaint.findByPk(id);
            if (!complaint) return { success: false, message: 'Complaint not found' };

            const againstOfficer = complaint.get('againstOfficer') as string;
            await complaint.destroy();

            await PoliceLog.create({
                action: 'DELETE_COMPLAINT',
                description: `Reclamatie stearsa: ${againstOfficer}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'complaint',
                severity: 'critical',
                relatedId: id,
                relatedType: 'complaint'
            });

            return { success: true };
        } catch (e) {
            console.error('[COMPLAINTS] Error deleting complaint:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:complaints:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const complaints = await ComplaintsManager.getAllComplaints();
    return JSON.stringify({ success: true, complaints });
});

mp.events.addProc('mdt:complaints:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const complaint = await ComplaintsManager.getComplaintById(id);
    return JSON.stringify({ success: true, complaint });
});

mp.events.addProc('mdt:complaints:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const complaints = await ComplaintsManager.searchComplaints(query);
    return JSON.stringify({ success: true, complaints });
});

mp.events.addProc('mdt:complaints:create', async (player: PlayerMp, dataJson: string) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const data = JSON.parse(dataJson);
    const result = await ComplaintsManager.createComplaint(player, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:complaints:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const data = JSON.parse(dataJson);
    const result = await ComplaintsManager.updateComplaint(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:complaints:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await ComplaintsManager.deleteComplaint(player, id);
    return JSON.stringify(result);
});
