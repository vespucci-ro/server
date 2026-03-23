import { Core } from '@/core';
import { Account } from '@/database/models/Accounts';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { Op } from 'sequelize';

const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;
const REFERRAL_VEHICLE_MODEL = 'xm';
const REFERRAL_VEHICLE_NAME = 'Ubermacht XM';
const REFERRAL_JOB_BOOST = 0.20; // 20%

// ============================
// Redeem a referral code (DB ID)
// ============================
mp.events.addProc('Referral:Redeem', async (player: PlayerMp, referralIdRaw: string) => {
    try {
        const referralId = parseInt(String(referralIdRaw || '').trim());
        if (isNaN(referralId) || referralId <= 0) {
            return { success: false, message: 'Introdu un ID valid.' };
        }

        const playerData = await Core.GetPlayerData(player);
        if (!playerData) {
            return { success: false, message: 'Eroare la incarcarea datelor.' };
        }

        // Can't refer yourself
        if (Number(playerData.id) === referralId || Number(playerData.rgscid) === referralId) {
            return { success: false, message: 'Nu te poti referi pe tine insuti.' };
        }

        // Already redeemed a referral
        if (playerData.referredBy) {
            return { success: false, message: 'Ai folosit deja un cod de referral.', alreadyRedeemed: true };
        }

        // Check target exists
        const targetAccount = await Account.findOne({ where: { id: referralId } }) as any;
        if (!targetAccount) {
            return { success: false, message: 'Jucatorul cu acest ID nu exista.' };
        }

        // Set referredBy
        playerData.referredBy = referralId;

        // First-time rewards
        const expireTimestamp = Date.now() + FIFTEEN_DAYS_MS;

        // 1. Give Ubermacht XM for 15 days
        let plate = `REF${Math.floor(1000 + Math.random() * 9000)}`;
        while (await OwnedVehicle.findOne({ where: { plate } })) {
            plate = `REF${Math.floor(1000 + Math.random() * 9000)}`;
            await new Promise(resolve => setTimeout(resolve, 100));

        }

        await OwnedVehicle.create({
            model: REFERRAL_VEHICLE_MODEL,
            name: REFERRAL_VEHICLE_NAME,
            ownerRgscId: Number(player.rgscId),
            seats: 4,
            trunk: 50,
            type: 'car',
            plate,
            owner: 0,
            parked: true,
            vehPrice: 0,
            canSell: false,
            expireTimestamp: expireTimestamp,
            vehicleTag: 'REFFERAL'
        });

        // 2. Give 20% temp job boost for 15 days
        playerData.tempJobBoostPercentage = REFERRAL_JOB_BOOST;
        playerData.tempJobBoostExpire = expireTimestamp;

        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);

        // Update the DB account record directly too as a fallback, but memory is king
        await Account.update(
            {
                referredBy: referralId,
                tempJobBoostPercentage: REFERRAL_JOB_BOOST,
                tempJobBoostExpire: expireTimestamp
            },
            { where: { id: playerData.id } }
        );

        console.log('[REFERRAL] Player ' + player.name + ' (ID ' + playerData.id + ') redeemed referral from ID ' + referralId + '. Vehicle: ' + plate + ', Boost expires: ' + new Date(expireTimestamp).toISOString());

        // Notify player about garage refresh
        if (player.call) {
            player.call('Garage:RefreshAfterPurchase');
        }

        return {
            success: true,
            firstTime: true,
            rewards: {
                vehicle: REFERRAL_VEHICLE_NAME,
                vehicleDays: 15,
                jobBoost: Math.round(REFERRAL_JOB_BOOST * 100),
                jobBoostDays: 15
            },
            message: 'Referral activat cu succes!'
        };
    } catch (error) {
        console.error('[REFERRAL] Error:', error);
        return { success: false, message: 'Eroare la activarea referralului.' };
    }
});

// ============================
// Check referral status
// ============================
mp.events.addProc('Referral:GetStatus', async (player: PlayerMp) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return { referredBy: null };
        return {
            referredBy: playerData.referredBy || null,
            hasRedeemed: !!playerData.referredBy
        };
    } catch (e) {
        return { referredBy: null };
    }
});

// ============================
// Get players that used my referral code
// ============================
mp.events.addProc('Referral:GetMyUsers', async (player: PlayerMp) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        const myAccountId = Number(playerData?.id || 0);
        if (!myAccountId) {
            return { success: false, users: [], total: 0, message: 'Date jucator indisponibile.' };
        }

        const rows: any[] = await Account.findAll({
            where: { referredBy: myAccountId },
            attributes: ['id', 'name', 'created_at', 'updated_at', 'tempJobBoostExpire'],
            order: [['updated_at', 'DESC']],
            limit: 200
        }) as any[];

        const now = Date.now();
        const users = rows.map((row: any) => {
            const data = row.get({ plain: true });
            const boostExpire = Number(data.tempJobBoostExpire || 0);
            return {
                id: Number(data.id || 0),
                name: String(data.name || 'Unknown'),
                usedAt: data.updated_at || data.updatedAt || null,
                createdAt: data.created_at || data.createdAt || null,
                boostActive: boostExpire > now
            };
        });

        return {
            success: true,
            users,
            total: users.length,
            myCode: myAccountId
        };
    } catch (e) {
        console.error('[REFERRAL] Referral:GetMyUsers error:', e);
        return { success: false, users: [], total: 0, message: 'Eroare la incarcarea referral users.' };
    }
});

// ============================
// Periodic: delete expired vehicles
// ============================
setInterval(async () => {
    try {
        const now = Date.now();
        const expired = await OwnedVehicle.findAll({
            where: {
                expireTimestamp: {
                    [Op.ne]: null,
                    [Op.lt]: now
                }
            }
        }) as any[];

        for (const vehicle of expired) {
            const data = vehicle.get({ plain: true });
            console.log('[REFERRAL] Deleting expired vehicle: ' + data.name + ' (plate: ' + data.plate + ', owner rgscId: ' + data.ownerRgscId + ')');
            await vehicle.destroy();
        }

        if (expired.length > 0) {
            console.log('[REFERRAL] Deleted ' + expired.length + ' expired vehicle(s)');
        }
    } catch (e) {
        console.error('[REFERRAL] Error cleaning expired vehicles:', e);
    }
}, 60 * 1000); // Check every minute

console.log('[REFERRAL] Referral system loaded');
