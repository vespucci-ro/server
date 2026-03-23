import { Chat } from '@/chat';
import { Core } from '@/core';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { Account } from '@/database/models/Accounts';

Chat.RegisterCommand('givecar', async (player: PlayerMp, args: string[]) => {
    const dbId = parseInt(args[0]);
    let modelName = args[1];
    if (isNaN(dbId)) {
        Chat.SendMessageToPlayer(player, 'Folosire: /givecar [db_id]', 'error');
        return;
    }

    // Check if player is in a vehicle
    const vehicle = player.vehicle;
    if (!vehicle) {
        Chat.SendMessageToPlayer(player, 'Trebuie sa fii intr-un vehicul!', 'error');
        return;
    }

    const modelHash = vehicle.model || 0;

    // Try to get vehicle display name from the model hash or use a generic name
    let vehicleName = modelName || 'Unknown Vehicle';
    let vehicleSeats = 4;
    let vehicleTrunk = 50;
    let vehicleType = 'car';

    // Try to get info from existing DB record if this is a spawned owned vehicle
    const existingDbId = vehicle.getVariable ? vehicle.getVariable('ownedVehicleId') : null;
    if (existingDbId) {
        const existing = await OwnedVehicle.findByPk(existingDbId) as any;
        if (existing) {
            vehicleName = existing.name || vehicleName;
            vehicleSeats = existing.seats || vehicleSeats;
            vehicleTrunk = existing.trunk || vehicleTrunk;
            vehicleType = existing.type || vehicleType;
        }
    }

    // Get model name string from vehicle variable
    const modelStr = vehicle.getVariable ? (vehicle.getVariable('modelName') || '') : '';
    if (modelStr) vehicleName = modelStr;

    // Generate plate
    const totalVehicles = await OwnedVehicle.count();
    let plate = 'VP' + (totalVehicles + 1);
    const existingPlate = await OwnedVehicle.findOne({ where: { plate } });
    if (existingPlate) {
        plate = 'VP' + (Date.now() % 100000);
    }

    // Find target player's rgscId
    let targetRgscId: number | null = null;
    let targetName = 'DB#' + dbId;

    // First try: online player
    const onlineTarget = Core.GetPlayerById(dbId);
    if (onlineTarget && mp.players.exists(onlineTarget)) {
        const targetData = await Core.GetPlayerData(onlineTarget);
        if (targetData) {
            targetRgscId = Number(onlineTarget.rgscId);
            targetName = targetData.name || onlineTarget.name || targetName;
        }
    }

    // Second try: offline player from Account DB
    if (!targetRgscId) {
        const account = await Account.findOne({ where: { id: dbId } }) as any;
        if (account) {
            targetRgscId = Number(account.rgscId || account.rgscid);
            targetName = account.name || targetName;
        }
    }

    if (!targetRgscId) {
        Chat.SendMessageToPlayer(player, 'Nu am gasit jucatorul cu ID-ul ' + dbId + '!', 'error');
        return;
    }

    // Insert vehicle with canSell: false, vehPrice: 0
    try {
        const modelValue = modelStr || ('hash_' + modelHash);

        await OwnedVehicle.create({
            model: modelValue,
            name: vehicleName,
            ownerRgscId: targetRgscId,
            seats: vehicleSeats,
            trunk: vehicleTrunk,
            type: vehicleType,
            plate,
            owner: 0,
            parked: true,
            vehPrice: 0,
            canSell: true
        });

        Chat.SendMessageToPlayer(player, 'Vehiculul ' + vehicleName + ' (' + plate + ') a fost oferit jucatorului ' + targetName + ' (DB#' + dbId + ')!', 'success');

        // Notify online target
        if (onlineTarget && mp.players.exists(onlineTarget)) {
            onlineTarget.call('Notifications:Show', ['success', 'Vehicul Primit', 'Ai primit un ' + vehicleName + '! Verifica garajul.']);
            onlineTarget.call('Garage:RefreshAfterPurchase');
        }

        console.log('[GIVECAR] Admin ' + player.name + ' gave vehicle ' + vehicleName + ' (' + plate + ') to ' + targetName + ' (rgscId: ' + targetRgscId + '), canSell: false');
    } catch (err) {
        console.error('[GIVECAR] Error:', err);
        Chat.SendMessageToPlayer(player, 'Eroare la inserarea vehiculului in baza de date!', 'error');
    }
}, 4); // Admin level 4 required
