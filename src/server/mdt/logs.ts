import { PoliceLog } from '../database/models/PoliceLogs';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

export const LogsManager = {
    getAllLogs: async (filters?: any) => {
        try {
            const { Op } = require('sequelize');
            const where: any = {};

            if (filters?.category && filters.category !== 'all') {
                where.category = filters.category;
            }

            if (filters?.officer && filters.officer !== 'all') {
                where.officer = { [Op.iLike]: `%${filters.officer}%` };
            }

            if (filters?.severity && filters.severity !== 'all') {
                where.severity = filters.severity;
            }

            if (filters?.search) {
                where[Op.or] = [
                    { action: { [Op.iLike]: `%${filters.search}%` } },
                    { description: { [Op.iLike]: `%${filters.search}%` } }
                ];
            }

            const logs = await PoliceLog.findAll({
                where,
                order: [['createdAt', 'DESC']],
                limit: 100
            });

            return logs;
        } catch (e) {
            console.error('[LOGS] Error getting logs:', e);
            return [];
        }
    },

    getLogById: async (id: number) => {
        try {
            const log = await PoliceLog.findByPk(id);
            return log;
        } catch (e) {
            console.error('[LOGS] Error getting log:', e);
            return null;
        }
    }
};

mp.events.addProc('mdt:logs:getAll', async (player: PlayerMp, filtersJson?: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const filters = filtersJson ? JSON.parse(filtersJson) : undefined;
    const logs = await LogsManager.getAllLogs(filters);
    return JSON.stringify({ success: true, logs });
});

mp.events.addProc('mdt:logs:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const log = await LogsManager.getLogById(id);
    return JSON.stringify({ success: true, log });
});
