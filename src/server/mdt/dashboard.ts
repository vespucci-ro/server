import { PoliceRecord } from '../database/models/PoliceRecords';
import { PoliceIncident } from '../database/models/PoliceIncidents';
import { PoliceFine } from '../database/models/PoliceFines';
import { PoliceVehicle } from '../database/models/PoliceVehicles';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Players, dbIdToPlayer } from '../players/livecache';
import { isMemberOfFaction, getMembers } from '../factions/index';

const isPolice = async (player: PlayerMp): Promise<boolean> => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) {
        console.log('[DASHBOARD] Player data not found for:', player.rgscId);
        return false;
    }

    const result = await isMemberOfFaction('Politia Romana', playerData.id);
    console.log('[DASHBOARD] isMemberOfFaction result for', playerData.id, ':', result.isMember);
    return result.isMember;
};

// Get dashboard statistics
mp.events.addProc('mdt:dashboard:getStats', async (player: PlayerMp) => {
    if (!await isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    try {
        const { Op } = require('sequelize');

        // Count wanted persons
        const wantedCount = await PoliceRecord.count({
            where: {
                wanted: true
            }
        });

        // Count active fines (pending/overdue)
        const finesCount = await PoliceFine.count({
            where: {
                status: {
                    [Op.in]: ['pending', 'overdue']
                }
            }
        });

        // Count today's incidents
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const incidentsCount = await PoliceIncident.count({
            where: {
                createdAt: {
                    [Op.gte]: startOfDay
                }
            }
        });

        // Count stolen/wanted vehicles
        const vehiclesCount = await PoliceVehicle.count({
            where: {
                status: {
                    [Op.in]: ['stolen', 'wanted']
                }
            }
        });

        // Get recent activity (last 15 logs)
        const recentLogs = await PoliceLog.findAll({
            order: [['createdAt', 'DESC']],
            limit: 15
        });

        const recentActivity = recentLogs.map(log => ({
            type: log.get('action') as string,
            description: log.get('description') as string,
            officer: log.get('officer') as string,
            time: log.get('createdAt')
        }));

        // Get active online officers
        const allOfficers = await getMembers('Politia Romana');
        const onlineOfficers = allOfficers.filter(officer => {
            // OPTIMIZATION: Use dbIdToPlayer map for O(1) online check
            const onlinePlayer = dbIdToPlayer.get(officer.id);
            return onlinePlayer !== undefined && mp.players.exists(onlinePlayer);
        }).map(officer => ({
            id: officer.id,
            name: officer.name,
            rank: officer.rankName || 'Officer',
            badge: officer.badge || 'N/A'
        }));

        // Get total officer count
        const totalOfficers = allOfficers.length;

        return JSON.stringify({
            success: true,
            stats: {
                wantedCount: wantedCount,
                activeFines: finesCount,
                incidentsToday: incidentsCount,
                seizedVehicles: vehiclesCount,
                onlineOfficers: onlineOfficers.length,
                totalOfficers: totalOfficers
            },
            recentActivity,
            activePersonnel: onlineOfficers
        });
    } catch (e) {
        console.error('[DASHBOARD] Error getting stats:', e);
        return JSON.stringify({
            success: false,
            message: 'Database error',
            stats: {
                wantedCount: 0,
                activeFines: 0,
                incidentsToday: 0,
                seizedVehicles: 0,
                onlineOfficers: 0,
                totalOfficers: 0
            },
            recentActivity: [],
            activePersonnel: []
        });
    }
});

console.log('✅ MDT Dashboard loaded');
