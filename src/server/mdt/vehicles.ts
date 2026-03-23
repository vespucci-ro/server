import { PoliceVehicle } from '../database/models/PoliceVehicles';
import { PoliceLog } from '../database/models/PoliceLogs';
import { OwnedVehicle } from '../database/models/OwnedVehicles';
import { Account } from '../database/models/Accounts';
import { sequelize } from '../database';
import { Players } from '../players/livecache';
import { RecordsManager } from './records';

// Helper: enrich an OwnedVehicle row with owner character data from Account
async function enrichOwnedVehicle(ov: any): Promise<any> {
    const raw = ov.get ? ov.get({ plain: true }) : ov;
    let ownerName = 'Necunoscut';
    try {
        const account = await Account.findOne({ where: { rgscid: raw.ownerRgscId } });
        if (account) {
            const char = (account as any).character || {};
            ownerName = ((char.name || '') + ' ' + (char.surname || '')).trim() || 'Necunoscut';
        }
    } catch (_) { /* ignore */ }

    return {
        id: raw.id,
        plate: raw.plate,
        make: raw.name || '',
        model: raw.model,
        color: '-',
        owner: ownerName,
        ownerRgscId: raw.ownerRgscId,
        status: raw.suspended ? 'SUSPENDAT' : 'LEGAL',
        type: raw.type,
        fuel: raw.fuel,
        date: '',
        notes: '',
        fines: [],
        source: 'owned'
    };
}

export const VehiclesManager = {
    getAllVehicles: async () => {
        try {
            const vehicles = await PoliceVehicle.findAll({
                order: [['createdAt', 'DESC']]
            });
            return vehicles.map((v: any) => {
                const raw = v.get ? v.get({ plain: true }) : v;
                return { ...raw, source: 'police' };
            });
        } catch (e) {
            console.error('[VEHICLES] Error getting vehicles:', e);
            return [];
        }
    },

    getVehicleById: async (id: number) => {
        try {
            const vehicle = await PoliceVehicle.findByPk(id);
            return vehicle;
        } catch (e) {
            console.error('[VEHICLES] Error getting vehicle:', e);
            return null;
        }
    },

    getOwnedVehicleById: async (id: number) => {
        try {
            const vehicle = await OwnedVehicle.findByPk(id);
            if (!vehicle) return null;
            return await enrichOwnedVehicle(vehicle);
        } catch (e) {
            console.error('[VEHICLES] Error getting owned vehicle:', e);
            return null;
        }
    },

    searchVehicles: async (query: string) => {
        const { Op } = require('sequelize');
        const { literal } = require('sequelize');
        let policeResults: any[] = [];
        let ownedResults: any[] = [];

        // 1. Search PoliceVehicle
        try {
            const policeVehicles = await PoliceVehicle.findAll({
                where: {
                    [Op.or]: [
                        { plate: { [Op.iLike]: `%${query}%` } },
                        { owner: { [Op.iLike]: `%${query}%` } },
                        { make: { [Op.iLike]: `%${query}%` } },
                        { model: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                order: [['createdAt', 'DESC']]
            });
            policeResults = policeVehicles.map((v: any) => {
                const raw = v.get ? v.get({ plain: true }) : v;
                return { ...raw, source: 'police' };
            });
        } catch (e) {
            console.error('[VEHICLES] Error searching police vehicles:', e);
        }

        // 2. Search OwnedVehicle by plate/model/name
        try {
            const ownedVehicles = await OwnedVehicle.findAll({
                where: {
                    [Op.or]: [
                        { plate: { [Op.iLike]: `%${query}%` } },
                        { model: { [Op.iLike]: `%${query}%` } },
                        { name: { [Op.iLike]: `%${query}%` } }
                    ]
                },
                limit: 50
            });

            // 3. Also search OwnedVehicle by owner character name
            let ownerVehicles: any[] = [];
            try {
                const escapedQuery = query.replace(/'/g, "''");
                const { QueryTypes } = require('sequelize');
                const matchingAccounts: any[] = await sequelize.query(
                    `SELECT "rgscid" FROM "accounts" WHERE json_extract_path_text("character"::json, 'name') ILIKE :search OR json_extract_path_text("character"::json, 'surname') ILIKE :search OR (json_extract_path_text("character"::json, 'name') || ' ' || json_extract_path_text("character"::json, 'surname')) ILIKE :search LIMIT 30`,
                    {
                        replacements: { search: `%${query}%` },
                        type: QueryTypes.SELECT
                    }
                );
                console.log('[VEHICLES] Found', matchingAccounts.length, 'accounts matching owner name:', query);
                if (matchingAccounts.length > 0) {
                    const rgscIds = matchingAccounts.map((a: any) => a.rgscid);
                    ownerVehicles = await OwnedVehicle.findAll({
                        where: { ownerRgscId: { [Op.in]: rgscIds } },
                        limit: 50
                    });
                    console.log('[VEHICLES] Found', ownerVehicles.length, 'vehicles by owner name');
                }
            } catch (e) {
                console.error('[VEHICLES] Error searching by owner name:', e);
            }

            // Merge and deduplicate owned results
            const allOwned = [...ownedVehicles, ...ownerVehicles];
            const seenIds = new Set<number>();
            const uniqueOwned = allOwned.filter((v: any) => {
                const id = v.get ? v.get('id') : v.id;
                if (seenIds.has(id)) return false;
                seenIds.add(id);
                return true;
            });

            ownedResults = await Promise.all(
                uniqueOwned.map((ov: any) => enrichOwnedVehicle(ov))
            );
        } catch (e) {
            console.error('[VEHICLES] Error searching owned vehicles:', e);
        }

        return [...policeResults, ...ownedResults];
    },

    createVehicle: async (player: PlayerMp, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const vehicle = await PoliceVehicle.create(data);

            await PoliceLog.create({
                action: 'CREATE_VEHICLE',
                description: `Vehicul adaugat: ${data.plate} - ${data.make} ${data.model}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'vehicle',
                severity: 'info',
                relatedId: vehicle.get('id') as number,
                relatedType: 'vehicle'
            });

            return { success: true, vehicle };
        } catch (e) {
            console.error('[VEHICLES] Error creating vehicle:', e);
            return { success: false, message: 'Database error' };
        }
    },

    updateVehicle: async (player: PlayerMp, id: number, data: any) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const vehicle = await PoliceVehicle.findByPk(id);
            if (!vehicle) return { success: false, message: 'Vehicle not found' };

            await vehicle.update(data);

            await PoliceLog.create({
                action: 'UPDATE_VEHICLE',
                description: `Vehicul modificat: ${vehicle.get('plate')}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'vehicle',
                severity: 'info',
                relatedId: id,
                relatedType: 'vehicle'
            });

            return { success: true, vehicle };
        } catch (e) {
            console.error('[VEHICLES] Error updating vehicle:', e);
            return { success: false, message: 'Database error' };
        }
    },

    deleteVehicle: async (player: PlayerMp, id: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) return { success: false, message: 'Player data not found' };

            const vehicle = await PoliceVehicle.findByPk(id);
            if (!vehicle) return { success: false, message: 'Vehicle not found' };

            const vehiclePlate = vehicle.get('plate') as string;
            await vehicle.destroy();

            await PoliceLog.create({
                action: 'DELETE_VEHICLE',
                description: `Vehicul sters: ${vehiclePlate}`,
                officer: playerData.character.name + ' ' + playerData.character.surname,
                category: 'vehicle',
                severity: 'warning',
                relatedId: id,
                relatedType: 'vehicle'
            });

            return { success: true };
        } catch (e) {
            console.error('[VEHICLES] Error deleting vehicle:', e);
            return { success: false, message: 'Database error' };
        }
    }
};

mp.events.addProc('mdt:vehicles:getAll', async (player: PlayerMp) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const vehicles = await VehiclesManager.getAllVehicles();
    return JSON.stringify({ success: true, vehicles });
});

mp.events.addProc('mdt:vehicles:getById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const vehicle = await VehiclesManager.getVehicleById(id);
    return JSON.stringify({ success: true, vehicle });
});

mp.events.addProc('mdt:vehicles:getOwnedById', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const vehicle = await VehiclesManager.getOwnedVehicleById(id);
    return JSON.stringify({ success: true, vehicle });
});

mp.events.addProc('mdt:vehicles:search', async (player: PlayerMp, query: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const vehicles = await VehiclesManager.searchVehicles(query);
    return JSON.stringify({ success: true, vehicles });
});

mp.events.addProc('mdt:vehicles:create', async (player: PlayerMp, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await VehiclesManager.createVehicle(player, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:vehicles:update', async (player: PlayerMp, id: number, dataJson: string) => {
    if (!await RecordsManager.isPolice(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized' });
    }
    const data = JSON.parse(dataJson);
    const result = await VehiclesManager.updateVehicle(player, id, data);
    return JSON.stringify(result);
});

mp.events.addProc('mdt:vehicles:delete', async (player: PlayerMp, id: number) => {
    if (!await RecordsManager.isPoliceBoss(player)) {
        return JSON.stringify({ success: false, message: 'Not authorized - Boss only' });
    }
    const result = await VehiclesManager.deleteVehicle(player, id);
    return JSON.stringify(result);
});
