import { PoliceFine } from '../database/models/PoliceFines';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

export const FinesManager = {
    getAllFines: async () => {
        try {
            const fines = await PoliceFine.findAll({
                order: [['createdAt', 'DESC']]
            });
            return fines;
        } catch (e) {
            console.error('[FINES] Error getting fines:', e);
            return [];
        }
    },

    getFineById: async (id: number) => {
        try {
            const fine = await PoliceFine.findByPk(id);
            return fine;
        } catch (e) {
            console.error('[FINES] Error getting fine:', e);
            return null;
        }
    },

    searchFines: async (query: string) => {
        try {
            const { Op } = require('sequelize');
            const fines = await PoliceFine.findAll({
                where: {
                    [Op.or]: [
                        { person: { [Op.iLike]: `%${query}%` } },
                        { offense: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                order: [['createdAt', 'DESC']]
            });
            return fines;
        } catch (e) {
            console.error('[FINES] Error searching fines:', e);
            return [];
        }
    },

    createFine: async (player: PlayerMp, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const fine = await PoliceFine.create({
                ...data,
                issuedBy: playerData.character.name + ' ' + playerData.character.surname,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
            });

            await PoliceLog.create({
                action: 'CREATE_FINE',
                description: `Amenda creata pentru ${data.person}: ${data.offense}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'fine',
                severity: 'info',
                relatedId: fine.get('id') as number,
                relatedType: 'fine'
            });

            return { success: true, fine };
        } catch (e) {
            console.error('[FINES] Error creating fine:', e);
            return { success: false, message: 'Database error' };
        }
    },

    updateFine: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const fine = await PoliceFine.findByPk(id);
            if (!fine) return { success: false, message: 'Fine not found' };

            await fine.update(data);

            await PoliceLog.create({
                action: 'UPDATE_FINE',
                description: `Amenda modificata: ${fine.get('person')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'fine',
                severity: 'info',
                relatedId: id,
                relatedType: 'fine'
            });

            return { success: true, fine };
        } catch (e) {
            console.error('[FINES] Error updating fine:', e);
            return { success: false, message: 'Database error' };
        }
    },

    deleteFine: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const fine = await PoliceFine.findByPk(id);
            if (!fine) return { success: false, message: 'Fine not found' };

            const finePerson = fine.get('person') as string;
            await fine.destroy();

            await PoliceLog.create({
                action: 'DELETE_FINE',
                description: `Amenda stearsa: ${finePerson}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'fine',
                severity: 'warning',
                relatedId: id,
                relatedType: 'fine'
            });

            return { success: true };
        } catch (e) {
            console.error('[FINES] Error deleting fine:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:fines:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const fines = await FinesManager.getAllFines();
    return JSON.stringify({ success: true, fines });
});

mp.events.addProc('mdt:fines:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const fine = await FinesManager.getFineById(id);
    return JSON.stringify({ success: true, fine });
});

mp.events.addProc('mdt:fines:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const fines = await FinesManager.searchFines(query);
    return JSON.stringify({ success: true, fines });
});

mp.events.addProc('mdt:fines:create', async (player: PlayerMp, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await FinesManager.createFine(player, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:fines:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await FinesManager.updateFine(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:fines:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await FinesManager.deleteFine(player, id);
    return JSON.stringify(result);
});
