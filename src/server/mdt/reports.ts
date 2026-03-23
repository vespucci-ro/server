import { PoliceReport } from '../database/models/PoliceReports';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

export const ReportsManager = {
    getAllReports: async () => {
        try {
            const reports = await PoliceReport.findAll({
                order: [['createdAt', 'DESC']]
            });
            return reports;
        } catch (e) {
            console.error('[REPORTS] Error getting reports:', e);
            return [];
        }
    },

    getReportById: async (id: number) => {
        try {
            const report = await PoliceReport.findByPk(id);
            return report;
        } catch (e) {
            console.error('[REPORTS] Error getting report:', e);
            return null;
        }
    },

    searchReports: async (query: string) => {
        try {
            const { Op } = require('sequelize');
            const reports = await PoliceReport.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.iLike]: `%${query}%` } },
                        { content: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                order: [['createdAt', 'DESC']]
            });
            return reports;
        } catch (e) {
            console.error('[REPORTS] Error searching reports:', e);
            return [];
        }
    },

    createReport: async (player: PlayerMp, data: any) => {
        try {
            console.log('[REPORTS MANAGER] createReport called for player:', player.rgscId);
            console.log('[REPORTS MANAGER] Data:', JSON.stringify(data));

            const playerData = Players.get(parseInt(player.rgscId));
            console.log('[REPORTS MANAGER] Player data:', playerData ? 'found' : 'NOT FOUND');

            if (!playerData) {
                console.log('[REPORTS MANAGER] Player data not found for rgscId:', player.rgscId);
                return { success: false, message: 'Player data not found' };
            }

            const authorName = playerData.character.name + ' ' + playerData.character.surname;
            console.log('[REPORTS MANAGER] Author:', authorName);

            console.log('[REPORTS MANAGER] Creating report in database...');
            const report = await PoliceReport.create({
                ...data,
                author: authorName
            });
            console.log('[REPORTS MANAGER] Report created with ID:', report.get('id'));

            console.log('[REPORTS MANAGER] Creating log entry...');
            await PoliceLog.create({
                action: 'CREATE_REPORT',
                description: `Raport creat: ${data.title}`,
                officer: authorName,
                category: 'report',
                severity: 'info',
                relatedId: report.get('id') as number,
                relatedType: 'report'
            });
            console.log('[REPORTS MANAGER] Log entry created');

            console.log('[REPORTS MANAGER] Report created successfully');
            return { success: true, report };
        } catch (e) {
            console.error('[REPORTS MANAGER] Error creating report:', e);
            return { success: false, message: 'Database error' };
        }
    },

    updateReport: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const report = await PoliceReport.findByPk(id);
            if (!report) return { success: false, message: 'Report not found' };

            await report.update(data);

            await PoliceLog.create({
                action: 'UPDATE_REPORT',
                description: `Raport modificat: ${report.get('title')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'report',
                severity: 'info',
                relatedId: id,
                relatedType: 'report'
            });

            return { success: true, report };
        } catch (e) {
            console.error('[REPORTS] Error updating report:', e);
            return { success: false, message: 'Database error' };
        }
    },

    deleteReport: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const report = await PoliceReport.findByPk(id);
            if (!report) return { success: false, message: 'Report not found' };

            const reportTitle = report.get('title') as string;
            await report.destroy();

            await PoliceLog.create({
                action: 'DELETE_REPORT',
                description: `Raport sters: ${reportTitle}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'report',
                severity: 'warning',
                relatedId: id,
                relatedType: 'report'
            });

            return { success: true };
        } catch (e) {
            console.error('[REPORTS] Error deleting report:', e);
            return { success: false, message: 'Database error' };
        }
    },

    submitReport: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const report = await PoliceReport.findByPk(id);
            if (!report) return { success: false, message: 'Report not found' };

            await report.update({ submitted: true });

            await PoliceLog.create({
                action: 'SUBMIT_REPORT',
                description: `Raport trimis: ${report.get('title')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'report',
                severity: 'info',
                relatedId: id,
                relatedType: 'report'
            });

            return { success: true, report };
        } catch (e) {
            console.error('[REPORTS] Error submitting report:', e);
            return { success: false, message: 'Database error' };
        }
    },

    approveReport: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const report = await PoliceReport.findByPk(id);
            if (!report) return { success: false, message: 'Report not found' };

            await report.update({
                approvedBy: playerData.character.name + ' ' + playerData.character.surname
            });

            await PoliceLog.create({
                action: 'APPROVE_REPORT',
                description: `Raport aprobat: ${report.get('title')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'report',
                severity: 'info',
                relatedId: id,
                relatedType: 'report'
            });

            return { success: true, report };
        } catch (e) {
            console.error('[REPORTS] Error approving report:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:reports:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const reports = await ReportsManager.getAllReports();
    return JSON.stringify({ success: true, reports });
});

mp.events.addProc('mdt:reports:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const report = await ReportsManager.getReportById(id);
    return JSON.stringify({ success: true, report });
});

mp.events.addProc('mdt:reports:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const reports = await ReportsManager.searchReports(query);
    return JSON.stringify({ success: true, reports });
});

mp.events.addProc('mdt:reports:create', async (player: PlayerMp, dataJson: string) => {
    console.log('[REPORTS] Create called, player:', player.name, 'rgscId:', player.rgscId);
    console.log('[REPORTS] Data received:', dataJson);

    if (!await RecordsManager.isPolice(player)) {
        console.log('[REPORTS] Not authorized - not police');
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    console.log('[REPORTS] Authorization passed, parsing data');
    const data = JSON.parse(dataJson);
    console.log('[REPORTS] Parsed data:', JSON.stringify(data));

    console.log('[REPORTS] Calling createReport...');
    const result = await ReportsManager.createReport(player, data);
    console.log('[REPORTS] Create result:', JSON.stringify(result));

    return JSON.stringify(result);
});

mp.events.addProc('mdt:reports:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await ReportsManager.updateReport(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:reports:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await ReportsManager.deleteReport(player, id);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:reports:submit', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const result = await ReportsManager.submitReport(player, id);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:reports:approve', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await ReportsManager.approveReport(player, id);
    return JSON.stringify(result);
});
