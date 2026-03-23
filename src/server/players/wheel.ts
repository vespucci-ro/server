import { Core } from '@/core';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { Config } from '../../shared/config';
import { InventoryManager } from '../inventory/manager';

// Helper to determine the random prize based on weighted probabilities
function getRolledPrize() {
    const prizes = Config.WheelOfFortune.Prizes;
    const totalWeight = prizes.reduce((acc, p) => acc + p.probability, 0);

    let randomNum = Math.random() * totalWeight;

    for (const prize of prizes) {
        if (randomNum < prize.probability) {
            return prize;
        }
        randomNum -= prize.probability;
    }
    return prizes[0]; // fallback
}

mp.events.addProc('Wheel:GetInfo', async (player: PlayerMp) => {
    try {
        const data = await Core.GetPlayerData(player);
        if (!data) return { success: false };

        let wheelData = data.wheelData;
        if (typeof wheelData === 'string') {
            try { wheelData = JSON.parse(wheelData); } catch (e) { wheelData = { spins: 0, playedToday: 0, lastResetDate: '', claimedToday: false }; }
        }
        if (!wheelData) wheelData = { spins: 0, playedToday: 0, lastResetDate: '', claimedToday: false };

        return {
            success: true,
            wheelData,
            config: Config.WheelOfFortune
        };
    } catch (e) {
        return { success: false };
    }
});

mp.events.addProc('Wheel:SpinFree', async (player: PlayerMp) => {
    try {
        const data = await Core.GetPlayerData(player);
        if (!data) return { success: false, message: 'Data error.' };

        let wheelData = data.wheelData;
        if (typeof wheelData === 'string') {
            try { wheelData = JSON.parse(wheelData); } catch (e) { wheelData = { spins: 0 }; }
        }
        if (!wheelData) wheelData = { spins: 0 };

        if ((wheelData.spins || 0) <= 0) {
            return { success: false, message: 'Nu ai invartiri gratuite!' };
        }

        // Deduct free spin
        wheelData.spins -= 1;
        data.wheelData = wheelData;

        // Roll prize
        const prize = getRolledPrize();
        const applyResult = await applyPrize(player, data, prize);

        if (!applyResult.success) {
            // Refund spin
            wheelData.spins += 1;
            data.wheelData = wheelData;
            return { success: false, message: applyResult.message };
        }

        await Core.SavePlayer(player, data);
        await Core.SavePlayerToDatabase(player);

        return { success: true, prizeId: prize.id, message: applyResult.message };
    } catch (e) {
        console.error('[WHEEL] Free spin error:', e);
        return { success: false, message: 'Eroare la invartire.' };
    }
});

mp.events.addProc('Wheel:SpinPaid', async (player: PlayerMp, paymentType: string) => {
    try {
        const data = await Core.GetPlayerData(player);
        if (!data) return { success: false, message: 'Data error.' };
        if (!data.money) data.money = { cash: 0, bank: 0 };

        const costCash = Config.WheelOfFortune.SpinCostCash;
        const costVC = Config.WheelOfFortune.SpinCostVC;

        if (paymentType === 'cash') {
            if (data.money.cash < costCash) return { success: false, message: 'Nu ai destui bani Cash.' };
            data.money.cash -= costCash;
        } else if (paymentType === 'bank') {
            if (data.money.bank < costCash) return { success: false, message: 'Nu ai destui bani in Banca.' };
            data.money.bank -= costCash;
        } else if (paymentType === 'vc') {
            if ((data.vc || 0) < costVC) return { success: false, message: 'Nu ai suficient VC.' };
            data.vc -= costVC;
        } else {
            return { success: false, message: 'Metoda de plata invalida.' };
        }

        // Roll prize
        const prize = getRolledPrize();
        const applyResult = await applyPrize(player, data, prize);

        // If apply failed, could refund. Simplified here.
        if (!applyResult.success) {
            if (paymentType === 'cash') data.money.cash += costCash;
            if (paymentType === 'bank') data.money.bank += costCash;
            if (paymentType === 'vc') data.vc += costVC;
            return { success: false, message: applyResult.message };
        }

        await Core.SavePlayer(player, data);
        await Core.SavePlayerToDatabase(player);

        return { success: true, prizeId: prize.id, message: applyResult.message };
    } catch (e) {
        console.error('[WHEEL] Paid spin error:', e);
        return { success: false, message: 'Eroare la invartire.' };
    }
});

async function applyPrize(player: PlayerMp, data: any, prize: any) {
    if (prize.type === 'cash') {
        data.money.cash += prize.amount;
        return { success: true, message: `Ai castigat $${prize.amount.toLocaleString()} Cash!` };
    } else if (prize.type === 'vc') {
        data.vc = (data.vc || 0) + prize.amount;
        return { success: true, message: `Ai castigat ${prize.amount} VC!` };
    } else if (prize.type === 'vehicle') {
        let plate = `WHL${Math.floor(1000 + Math.random() * 9000)}`;
        while (await OwnedVehicle.findOne({ where: { plate } })) {
            plate = `WHL${Math.floor(1000 + Math.random() * 9000)}`;
            // minor delay safely not needed here if random space is big, but good practice
        }

        await OwnedVehicle.create({
            model: prize.model,
            name: prize.name,
            ownerRgscId: Number(player.rgscId),
            seats: 4,
            trunk: 50,
            type: 'car',
            plate,
            owner: 0,
            parked: true,
            vehPrice: 0,
            canSell: false,
            expireTimestamp: null, // Keep forever
            vehicleTag: 'WHEEL'
        });

        // Let UI know to refresh garages if needed
        if (player.call) {
            player.call('Garage:RefreshAfterPurchase');
        }

        return { success: true, message: `Ai castigat un ${prize.name}!` };
    } else if (prize.type === 'item') {
        const success = await InventoryManager.addItem(player, prize.itemName, 1);
        if (!success) return { success: false, message: 'Nu ai loc in inventar!' };
        return { success: true, message: `Ai castigat ${prize.label}!` };
    } else if (prize.type === 'vip') {
        const vipHierarchy: Record<string, number> = { bronze: 1, silver: 2, gold: 3, diamond: 4 };
        const durationMs = prize.days * 24 * 60 * 60 * 1000;
        const currentVip = data.vip || { vipType: null, vipDuration: 0 };
        
        let newExpiration: number;
        if (currentVip.vipType && currentVip.vipDuration > Date.now()) {
            const currentWeight = vipHierarchy[currentVip.vipType] || 0;
            const newWeight = vipHierarchy[prize.vipType] || 0;
            
            if (newWeight < currentWeight) {
                return { success: true, message: `Ai castigat VIP ${prize.vipType.toUpperCase()} dar ai deja un grad superior activ.` };
            }
            if (currentVip.vipType === prize.vipType) {
                newExpiration = currentVip.vipDuration + durationMs;
            } else {
                // Changing to a higher or same-weighted tier, reset duration from now
                newExpiration = Date.now() + durationMs;
            }
        } else {
            newExpiration = Date.now() + durationMs;
        }

        data.vip = {
            vipType: prize.vipType,
            vipDuration: newExpiration
        };

        const expiresDate = new Date(newExpiration).toLocaleDateString('ro-RO');
        if (player.call) {
            player.call('Notifications:Show', ['success', 'VIP', `Ai activat VIP ${prize.vipType.toUpperCase()} pana la ${expiresDate}!`]);
        }

        return { success: true, message: `Ai castigat VIP ${prize.vipType.toUpperCase()} pentru ${prize.days} zile!` };
    }

    return { success: false, message: 'Premiu necunoscut.' };
}
