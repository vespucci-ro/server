import { PoliceRecord } from '../database/models/PoliceRecords';
import { PoliceLog } from '../database/models/PoliceLogs';
import { Account } from '../database/models/Accounts';
import { sequelize } from '../database';
import { Players } from '../players/livecache';
import { isMemberOfFaction } from '../factions/index';

export const RecordsManager = {
    // Get all records
    getAllRecords: async () => {
        try {
            const records = await PoliceRecord.findAll({
                order: [['createdAt', 'DESC']]
            });
            return records;
        } catch (e) {
            console.error('[RECORDS] Error getting records:', e);
            return [];
        }
    },

    // Get single record by ID
    getRecordById: async (id: number) => {
        try {
            const record = await PoliceRecord.findByPk(id);
            return record;
        } catch (e) {
            console.error('[RECORDS] Error getting record:', e);
            return null;
        }
    },

    // Search records by name + also search Account table for citizens
    searchRecords: async (query: string) => {
        try {
            const { Op } = require('sequelize');

            // 1. Search PoliceRecord
            const records = await PoliceRecord.findAll({
                where: {
                    name: {
                        [Op.iLike]: `%${query}%`
                    }
                },
                order: [['createdAt', 'DESC']]
            });

            const policeResults = records.map((r: any) => {
                const raw = r.get ? r.get({ plain: true }) : r;
                return { ...raw, source: 'record' };
            });

            // 2. Search Account by ID or character name/surname
            const isNumeric = /^\d+$/.test(query.trim());
            let citizenResults: any[] = [];

            if (isNumeric) {
                // Search by Account.id (database ID)
                const account = await Account.findByPk(parseInt(query.trim()));
                if (account) {
                    const raw = (account as any).get({ plain: true });
                    const char = raw.character || {};
                    const fullName = ((char.name || '') + ' ' + (char.surname || '')).trim();
                    // Skip if already in police results
                    const alreadyFound = policeResults.some((pr: any) =>
                        pr.name && pr.name.toLowerCase() === fullName.toLowerCase()
                    );
                    if (!alreadyFound && fullName) {
                        citizenResults.push({
                            id: raw.id,
                            name: fullName,
                            age: char.age || 0,
                            fines: 0,
                            wanted: false,
                            source: 'citizen',
                            licenses: raw.licenses || {}
                        });
                    }
                }
            } else {
                // Search by character name or surname using JSONB casting
                try {
                    const { QueryTypes } = require('sequelize');
                    const accounts: any[] = await sequelize.query(
                        `SELECT * FROM "accounts" WHERE json_extract_path_text("character"::json, 'name') ILIKE :search OR json_extract_path_text("character"::json, 'surname') ILIKE :search OR (json_extract_path_text("character"::json, 'name') || ' ' || json_extract_path_text("character"::json, 'surname')) ILIKE :search LIMIT 30`,
                        {
                            replacements: { search: `%${query}%` },
                            type: QueryTypes.SELECT
                        }
                    );

                    for (const acc of accounts) {
                        const raw = acc;
                        const char = typeof raw.character === 'string' ? JSON.parse(raw.character) : (raw.character || {});
                        const fullName = ((char.name || '') + ' ' + (char.surname || '')).trim();
                        if (!fullName) continue;

                        const alreadyFound = policeResults.some((pr: any) =>
                            pr.name && pr.name.toLowerCase() === fullName.toLowerCase()
                        );
                        if (!alreadyFound) {
                            citizenResults.push({
                                id: raw.id,
                                name: fullName,
                                age: char.age || 0,
                                fines: 0,
                                wanted: false,
                                source: 'citizen',
                                licenses: raw.licenses || {}
                            });
                        }
                    }
                } catch (e) {
                    console.error('[RECORDS] Error searching accounts:', e);
                }
            }

            return [...policeResults, ...citizenResults];
        } catch (e) {
            console.error('[RECORDS] Error searching records:', e);
            return [];
        }
    },

    // Create new record
    createRecord: async (player: PlayerMp, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const record = await PoliceRecord.create({
                ...data,
                createdBy: playerData.character.name + ' ' + playerData.character.surname,
                history: [{
                    date: new Date().toISOString(),
                    description: 'Cazier creat',
                    officer: playerData.character.name + ' ' + playerData.character.surname,
                    type: 'created'
                }]
            });

            // Create log
            await PoliceLog.create({
                action: 'CREATE_RECORD',
                description: `Cazier creat pentru ${data.name}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'record',
                severity: 'info',
                relatedId: record.get('id') as number,
                relatedType: 'record'
            });

            return { success: true, record };
        } catch (e) {
            console.error('[RECORDS] Error creating record:', e);
            return { success: false, message: 'Database error' };
        }
    },

    // Update record
    updateRecord: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const record = await PoliceRecord.findByPk(id);
            if (!record) return { success: false, message: 'Record not found' };

            // Add to history
            const history = (record.get('history') as any[]) || [];
            history.push({
                date: new Date().toISOString(),
                description: 'Cazier modificat',
                officer: playerData.character.name + ' ' + playerData.character.surname,
                type: 'updated'
            });

            await record.update({ ...data, history });

            // Create log
            await PoliceLog.create({
                action: 'UPDATE_RECORD',
                description: `Cazier modificat pentru ${record.get('name')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'record',
                severity: 'info',
                relatedId: id,
                relatedType: 'record'
            });

            return { success: true, record };
        } catch (e) {
            console.error('[RECORDS] Error updating record:', e);
            return { success: false, message: 'Database error' };
        }
    },

    // Delete record
    deleteRecord: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const record = await PoliceRecord.findByPk(id);
            if (!record) return { success: false, message: 'Record not found' };

            const recordName = record.get('name') as string;
            await record.destroy();

            // Create log
            await PoliceLog.create({
                action: 'DELETE_RECORD',
                description: `Cazier sters pentru ${recordName}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'record',
                severity: 'warning',
                relatedId: id,
                relatedType: 'record'
            });

            return { success: true };
        } catch (e) {
            console.error('[RECORDS] Error deleting record:', e);
            return { success: false, message: 'Database error' };
        }
    },

    // Check if player is police
    isPolice: async (player: PlayerMp): Promise<boolean> => {
        try {
            console.log('[MDT SERVER] isPolice - checking player:', player.name, 'ID:', player.id, 'rgscId:', player.rgscId);

            const playerData = Players.get(parseInt(player.rgscId));
            console.log('[MDT SERVER] isPolice - playerData:', playerData ? { id: playerData.id } : 'null');

            if (!playerData) {
                console.log('[MDT SERVER] isPolice - no playerData, returning false');
                return false;
            }

            console.log('[MDT SERVER] isPolice - calling isMemberOfFaction for Politia Romana, playerId:', playerData.id);
            const result = await isMemberOfFaction('Politia Romana', playerData.id);
            console.log('[MDT SERVER] isPolice - isMemberOfFaction result:', JSON.stringify(result));

            return result.isMember;
        } catch (e) {
            console.error('[RECORDS] Error checking police:', e);
            return false;
        }
    },

    // Check if player is police boss
    isPoliceBoss: async (player: PlayerMp): Promise<boolean> => {
        try {
            console.log('[MDT SERVER] isPoliceBoss - checking player:', player.name, 'ID:', player.id, 'rgscId:', player.rgscId);

            const playerData = Players.get(parseInt(player.rgscId));
            console.log('[MDT SERVER] isPoliceBoss - playerData:', playerData ? { id: playerData.id } : 'null');

            if (!playerData) {
                console.log('[MDT SERVER] isPoliceBoss - no playerData, returning false');
                return false;
            }

            console.log('[MDT SERVER] isPoliceBoss - calling isMemberOfFaction for Politia Romana, playerId:', playerData.id);
            const result = await isMemberOfFaction('Politia Romana', playerData.id);
            console.log('[MDT SERVER] isPoliceBoss - isMemberOfFaction result:', JSON.stringify(result));

            const isBoss = result.isMember && result.isBoss;
            console.log('[MDT SERVER] isPoliceBoss - final result:', isBoss);

            return isBoss;
        } catch (e) {
            console.error('[RECORDS] Error checking police boss:', e);
            return false;
        }
    }
};

// Register server events
mp.events.addProc('mdt:records:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const records = await RecordsManager.getAllRecords();
    return JSON.stringify({ success: true, records });
});

mp.events.addProc('mdt:records:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const record = await RecordsManager.getRecordById(id);
    return JSON.stringify({ success: true, record });
});

mp.events.addProc('mdt:records:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const records = await RecordsManager.searchRecords(query);
    return JSON.stringify({ success: true, records });
});

mp.events.addProc('mdt:records:create', async (player: PlayerMp, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await RecordsManager.createRecord(player, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:records:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await RecordsManager.updateRecord(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:records:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await RecordsManager.deleteRecord(player, id);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:checkAccess', async (player: PlayerMp) => {
    console.log('[MDT SERVER] checkAccess called for player:', player.name, 'ID:', player.id, 'rgscId:', player.rgscId);

    const playerData = Players.get(parseInt(player.rgscId));
    console.log('[MDT SERVER] playerData:', playerData ? {
        id: playerData.id,
        name: playerData.character?.name,
        surname: playerData.character?.surname,
        factionRankName: playerData.factionRankName,
        factionStatus: playerData.factionStatus
    } : 'null');

    if (!playerData) {
        return JSON.stringify({ success: false, message: 'Player data not found' });
    }

    // Get full faction info
    const factionResult = await isMemberOfFaction('Politia Romana', playerData.id);
    console.log('[MDT SERVER] isMemberOfFaction full result:', JSON.stringify(factionResult));

    if (!factionResult.isMember) {
        return JSON.stringify({ success: false, isPolice: false, message: 'Not a police officer' });
    }

    // Resolve rank name robustly (rank can be id/object/string depending on source).
    let rankName: string = 'Unknown';
    let status = 'OFF_DUTY';

    if (factionResult.faction && factionResult.memberData) {
        const ranks = (factionResult.faction as any).ranks || [];
        const memberRankRaw = factionResult.memberData.rank;
        const memberRankId = Number(
            typeof memberRankRaw === 'object' && memberRankRaw !== null
                ? memberRankRaw.id
                : memberRankRaw
        );
        const rank = Number.isFinite(memberRankId)
            ? ranks.find((r: any) => Number(r?.id) === memberRankId)
            : null;

        if (rank?.label || rank?.name) {
            rankName = String(rank.label || rank.name);
        } else if (typeof memberRankRaw === 'object' && memberRankRaw !== null) {
            rankName = String(memberRankRaw.label || memberRankRaw.name || rankName);
        } else if (typeof factionResult.memberData.rankName === 'string' && factionResult.memberData.rankName.trim()) {
            rankName = factionResult.memberData.rankName.trim();
        } else if (typeof playerData.factionRankName === 'string' && playerData.factionRankName.trim()) {
            rankName = playerData.factionRankName.trim();
        }

        status = factionResult.memberData.status || 'OFF_DUTY';
        console.log('[MDT SERVER] Found rank from faction:', rankName, 'status:', status);
    }

    const response = {
        success: true,
        isPolice: factionResult.isMember,
        isBoss: factionResult.isBoss,
        officer: {
            name: playerData.character.name + ' ' + playerData.character.surname,
            rank: rankName,
            id: playerData.id,
            status: status
        }
    };

    console.log('[MDT SERVER] Sending response:', JSON.stringify(response));
    return JSON.stringify(response);
});

// Get wanted persons (records with wanted = true)
mp.events.addProc('mdt:records:getWanted', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    try {
        const records = await PoliceRecord.findAll({
            where: {
                wanted: true
            },
            order: [['updatedAt', 'DESC']]
        });

        return JSON.stringify({
            success: true,
            wanted: records,
            records: records  // for compatibility
        });
    } catch (e) {
        console.error('[RECORDS] Error getting wanted persons:', e);
        return JSON.stringify({ success: false, message: 'Database error' });
    }
});
