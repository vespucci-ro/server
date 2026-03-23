import { PoliceIncident } from '../database/models/PoliceIncidents';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

export const IncidentsManager = {
    getAllIncidents: async () => {
        try {
            const incidents = await PoliceIncident.findAll({
                order: [['createdAt', 'DESC']]
            });
            return incidents;
        } catch (e) {
            console.error('[INCIDENTS] Error getting incidents:', e);
            return [];
        }
    },

    getIncidentById: async (id: number) => {
        try {
            const incident = await PoliceIncident.findByPk(id);
            return incident;
        } catch (e) {
            console.error('[INCIDENTS] Error getting incident:', e);
            return null;
        }
    },

    searchIncidents: async (query: string) => {
        try {
            const { Op } = require('sequelize');
            const incidents = await PoliceIncident.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.iLike]: `%${query}%` } },
                        { description: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                order: [['createdAt', 'DESC']]
            });
            return incidents;
        } catch (e) {
            console.error('[INCIDENTS] Error searching incidents:', e);
            return [];
        }
    },

    createIncident: async (player: PlayerMp, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const incident = await PoliceIncident.create({
                ...data,
                createdBy: playerData.character.name + ' ' + playerData.character.surname
            });

            await PoliceLog.create({
                action: 'CREATE_INCIDENT',
                description: `Incident creat: ${data.title}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'incident',
                severity: 'info',
                relatedId: incident.get('id') as number,
                relatedType: 'incident'
            });

            return { success: true, incident };
        } catch (e) {
            console.error('[INCIDENTS] Error creating incident:', e);
            return { success: false, message: 'Database error' };
        }
    },

    updateIncident: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const incident = await PoliceIncident.findByPk(id);
            if (!incident) return { success: false, message: 'Incident not found' };

            await incident.update(data);

            await PoliceLog.create({
                action: 'UPDATE_INCIDENT',
                description: `Incident modificat: ${incident.get('title')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'incident',
                severity: 'info',
                relatedId: id,
                relatedType: 'incident'
            });

            return { success: true, incident };
        } catch (e) {
            console.error('[INCIDENTS] Error updating incident:', e);
            return { success: false, message: 'Database error' };
        }
    },

    deleteIncident: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const incident = await PoliceIncident.findByPk(id);
            if (!incident) return { success: false, message: 'Incident not found' };

            const incidentTitle = incident.get('title') as string;
            await incident.destroy();

            await PoliceLog.create({
                action: 'DELETE_INCIDENT',
                description: `Incident sters: ${incidentTitle}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'incident',
                severity: 'warning',
                relatedId: id,
                relatedType: 'incident'
            });

            return { success: true };
        } catch (e) {
            console.error('[INCIDENTS] Error deleting incident:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:incidents:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const incidents = await IncidentsManager.getAllIncidents();
    return JSON.stringify({ success: true, incidents });
});

mp.events.addProc('mdt:incidents:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const incident = await IncidentsManager.getIncidentById(id);
    return JSON.stringify({ success: true, incident });
});

mp.events.addProc('mdt:incidents:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const incidents = await IncidentsManager.searchIncidents(query);
    return JSON.stringify({ success: true, incidents });
});

mp.events.addProc('mdt:incidents:create', async (player: PlayerMp, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await IncidentsManager.createIncident(player, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:incidents:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await IncidentsManager.updateIncident(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:incidents:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await IncidentsManager.deleteIncident(player, id);
    return JSON.stringify(result);
});
