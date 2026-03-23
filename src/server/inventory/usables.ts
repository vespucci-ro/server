import { InventoryManager } from "./manager";
import { Chat } from "@/chat";
import { Core } from "@/core";
import { Config } from "@shared/config";
import { usePlantSeedItem, usePlantTreatmentItem } from "@/farming/plants";
import { PlantDefinitions } from "@shared/plants/definitions";

// --- Medical Items ---
InventoryManager.registerUsableItem('bandage', async (player: PlayerMp, _item) => {
    player.call('medical:use', ['bandage']);
})

InventoryManager.registerUsableItem('medkit', async (player: PlayerMp, _item) => {
    player.call('medical:use', ['medkit']);
})

import { ClearPlayerDamageState } from "../weapons/damage";

// Remote handler: called by client after animation + progress bar completes
mp.events.add('medical:use', async (healer: PlayerMp, item: string, targetRemoteId: number) => {
    const target = mp.players.at(targetRemoteId);
    if (!target || !mp.players.exists(target)) {
        Chat.SendMessageToPlayer(healer, 'Tinta nu mai este disponibila.', 'error');
        return;
    }

    if (healer.dist(target.position) > 8) {
        Chat.SendMessageToPlayer(healer, 'Esti prea departe de tinta.', 'error');
        return;
    }

    const itemLabel = item === 'medkit' ? 'trusa medicala' : 'bandajul';
    const targetData = await Core.GetPlayerData(target);

    if (!targetData) {
        Chat.SendMessageToPlayer(healer, 'Eroare la citirea datelor jucatorului.', 'error');
        return;
    }

    console.log(`[MEDICAL] ${healer.name} uses ${item} on ${target.name} | isDead=${targetData.isDead}`);

    // Medkit can revive dead players
    if (item === 'medkit' && targetData.isDead) {
        const revived = await Core.RevivePlayer(target, 0);
        if (revived) {
            ClearPlayerDamageState(target); // Reset bleed & limping after revive
            await InventoryManager.removeItem(healer, item, 1);
            Chat.SendMessageToPlayer(healer, `Ai reanimat jucatorul cu ${itemLabel}.`, 'success');
            Chat.SendMessageToPlayer(target, `Ai fost reanimat de ${healer.name} cu ${itemLabel}.`, 'success');
        } else {
            Chat.SendMessageToPlayer(healer, 'Reanimarea a esuat.', 'error');
        }
        return;
    }

    // Standard heal for alive players
    const healAmount = item === 'medkit' ? Config.Medical.MedkitHealAmount : Config.Medical.BandageHealAmount;
    target.health = Math.min(target.health + healAmount, 100);

    // Stop bleeding & limping when treated
    ClearPlayerDamageState(target);
    target.call('Client:StopBleeding'); // ensure bleeding particles are fully stopped

    await InventoryManager.removeItem(healer, item, 1);

    Chat.SendMessageToPlayer(healer, `Ai aplicat ${itemLabel} cu succes (+${healAmount} HP).`, 'success');
    if (target !== healer) {
        Chat.SendMessageToPlayer(target, `Cineva ti-a aplicat ${itemLabel} (+${healAmount} HP). Rănile au fost tratate.`, 'success');
    }
})

// --- Armor ---
InventoryManager.registerUsableItem('armor', async (player: PlayerMp, item) => {
    await InventoryManager.removeItem(player, item.id, 1);
    player.armour = 100;
    player.setClothes(9, 6, 0, 0);

    const playerData = await Core.GetPlayerData(player);
    if (playerData) {
        playerData.armor = 100;
        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);
    }

    player.call('armor:use', [item.id]);
    Chat.SendMessageToPlayer(player, `Ai folosit vesta antiglonț.`, 'success');
})

// --- Handcuffs & Keys ---
InventoryManager.registerUsableItem('handcuffs', async (player: PlayerMp, item) => {
    player.call('handcuffs:use', [item.name]);
})

InventoryManager.registerUsableItem('key1', async (player: PlayerMp, item) => {
    player.call('handcuffs:useKey', [item.name]);
})

// --- Radio ---
InventoryManager.registerUsableItem('radio2', async (player: PlayerMp, item) => {
    player.call('radio:open');
})

// --- Car Keys (carkeys2) ---
InventoryManager.registerUsableItem('carkeys2', async (player: PlayerMp, item: any) => {
    if (!item?.metadata?.plate) {
        Chat.SendMessageToPlayer(player, "Aceasta cheie este stricata.", 'error');
        return;
    }

    const keyPlate = item.metadata.plate.trim();

    // If player is inside a vehicle, only allow matching plate
    if (player.vehicle) {
        const vehicle = player.vehicle;
        const vehiclePlate = vehicle.numberPlate?.trim();

        if (vehiclePlate !== keyPlate) {
            Chat.SendMessageToPlayer(player, "Aceasta cheie nu se potriveste cu vehiculul.", 'error');
            return;
        }

        const currentState = vehicle.getVariable('engine') || false;
        const newState = !currentState;

        if (newState) {
            const fuelLevel = Number(vehicle.getVariable('fuelLevel'));
            if (Number.isFinite(fuelLevel) && fuelLevel <= 0) {
                vehicle.setVariable('engine', false);
                vehicle.setVariable('engineState', false);
                mp.players.call('client:vehicle:setEngine', [vehicle.id, false]);
                Chat.SendMessageToPlayer(player, "Nu poti porni motorul: rezervorul este gol.", 'error');
                return;
            }
        }

        vehicle.setVariable('engine', newState);
        vehicle.setVariable('engineState', newState);
        mp.players.call('client:vehicle:setEngine', [vehicle.id, newState]);

        Chat.SendMessageToPlayer(player, newState ? "Engine Started" : "Engine Stopped", newState ? 'success' : 'error');
        return;
    }

    // Outside vehicle: find closest and match plate
    let closestVeh: VehicleMp | null = null;
    let minDist = 5.0;

    mp.vehicles.forEachInRange(player.position, 5, (veh: VehicleMp) => {
        const dist = veh.dist(player.position);
        if (dist < minDist) {
            minDist = dist;
            closestVeh = veh;
        }
    });

    if (!closestVeh) {
        Chat.SendMessageToPlayer(player, "Nu este niciun vehicul in apropiere.", 'error');
        return;
    }

    const vehicle = closestVeh as VehicleMp;
    const vehiclePlate = vehicle.numberPlate?.trim();
    if (vehiclePlate !== keyPlate) {
        Chat.SendMessageToPlayer(player, "Aceasta cheie nu se potriveste cu vehiculul.", 'error');
        return;
    }

    // Toggle Lock State (Instead of Engine)
    const isLocked = !!vehicle.getVariable('locked');
    const newState = !isLocked;

    vehicle.setVariable('locked', newState);
    vehicle.locked = newState;

    mp.players.callInRange(vehicle.position, 50, 'client:vehicleLockEffect', [vehicle.id, newState]);

    Chat.SendMessageToPlayer(player, newState ? "Vehicle Locked" : "Vehicle Unlocked", newState ? 'error' : 'success');
});

// --- Proc: Get Cuffed Targets ---
mp.events.addProc('handcuffs:getCuffedTargets', async (player: PlayerMp) => {
    const result: number[] = [];
    const selfData = await Core.GetPlayerData(player);
    if (selfData?.cuffed) result.push(player.id); // Send RemoteID not local ID

    const nearby: PlayerMp[] = [];
    mp.players.forEachInRange(player.position, 5, (target: PlayerMp) => {
        if (target !== player) nearby.push(target);
    });

    for (const target of nearby) {
        const targetData = await Core.GetPlayerData(target);
        if (targetData?.cuffed || target.getVariable('cuffed')) {
            result.push(target.id);
        }
    }
    return result;
});

// --- Logic: Apply Handcuffs ---
mp.events.add('handcuffs:apply', async (officer: PlayerMp, targetRemoteId: number) => {
    const target = mp.players.at(targetRemoteId);
    if (!target) return Chat.SendMessageToPlayer(officer, "Jucatorul nu a fost gasit.", 'error');
    if (officer.dist(target.position) > 3) return Chat.SendMessageToPlayer(officer, "Esti prea departe.", 'error');

    const targetData = await Core.GetPlayerData(target);
    if (!targetData) return;

    if (targetData.cuffed || target.getVariable('cuffed')) {
        return Chat.SendMessageToPlayer(officer, "Acest jucator este deja incatusat.", 'error');
    }

    // Position Officer
    const targetHeading = target.heading;
    const rad = (targetHeading * Math.PI) / 180;
    officer.position = new mp.Vector3(target.position.x - Math.sin(rad), target.position.y - Math.cos(rad), target.position.z);
    officer.heading = targetHeading;

    setTimeout(() => {
        if (!mp.players.exists(target) || !mp.players.exists(officer)) return;

        targetData.cuffed = true;
        target.setVariable('cuffed', true);
        Core.SavePlayer(target, targetData);
        Core.SavePlayerToDatabase(target);

        mp.players.call('client:handcuffs:playAnimation', [target.id, officer.id]);

        setTimeout(() => {
            if (mp.players.exists(target)) {
                mp.players.call('client:handcuffs:startLoop', [target.id]);
            }
        }, 3000);

        Chat.SendMessageToPlayer(officer, `Ai incatusat pe ${target.name}`, 'success');
        Chat.SendMessageToPlayer(target, `${officer.name} te-a incatusat!`, 'error');
    }, 100);
});

// --- Logic: Remove Handcuffs ---
mp.events.add('handcuffs:remove', async (officer: PlayerMp, targetRemoteId: number) => {
    const target = mp.players.at(targetRemoteId);
    if (!target) return Chat.SendMessageToPlayer(officer, "Jucatorul nu a fost gasit.", 'error');
    if (officer.dist(target.position) > 3) return Chat.SendMessageToPlayer(officer, "Esti prea departe.", 'error');

    const targetData = await Core.GetPlayerData(target);
    if (!targetData) return;

    if (!targetData.cuffed && !target.getVariable('cuffed')) {
        return Chat.SendMessageToPlayer(officer, "Acest jucator nu este incatusat.", 'error');
    }

    mp.players.call('client:handcuffs:playRemoveAnimation', [target.id, officer.id]);

    // Ensure state is updated BEFORE the animation on client ends so the loop doesn't restart
    targetData.cuffed = false;
    target.setVariable('cuffed', false);

    // Save to DB
    await Core.SavePlayer(target, targetData);
    await Core.SavePlayerToDatabase(target);

    Chat.SendMessageToPlayer(officer, `Ai descatusat pe ${target.name}`, 'success');
    Chat.SendMessageToPlayer(target, `${officer.name} te-a descatusat!`, 'success');
});

InventoryManager.registerUsableItem('tabletamecanici', async (player, item) => {
    // Open the tablet UI, passing the item so we can access/update metadata
    mp.events.call('mechanic:openTablet', player, item);
});

// Keyring - Shows all keys and allows sharing
InventoryManager.registerUsableItem('keyring', async (player, item) => {
    if (!item.metadata || !item.metadata.keys || item.metadata.keys.length === 0) {
        Chat.SendMessageToPlayer(player, "Your keyring is empty.", 'info');
        return;
    }

    const keys = item.metadata.keys;

    // Send to client for selection UI
    player.call('client:showKeyringMenu', [item.id, JSON.stringify(keys)]);
});

// ID Card - Buletin
InventoryManager.registerUsableItem('id_card', async (player, item) => {
    mp.events.call('idcard:getData', player, 'buletin');
});

// ID Card - Police
InventoryManager.registerUsableItem('id_card_police', async (player, item) => {
    mp.events.call('idcard:getData', player, 'politie');
});

// ID Card - Medics
InventoryManager.registerUsableItem('id_card_medics', async (player, item) => {
    mp.events.call('idcard:getData', player, 'medici');
});

InventoryManager.registerUsableItem('mdtpolitie', async (player, item) => {
    player.call('mdtpolitie:open');
});

// ID Card - Driver License
InventoryManager.registerUsableItem('id_card_driver_license', async (player, item) => {
    mp.events.call('idcard:getData', player, 'driver_license');
});

// Phone
InventoryManager.registerUsableItem('phone', async (player, _item) => {
    player.call('phone:ui:open');
});

// --- Planting ---
for (const definition of PlantDefinitions) {
    InventoryManager.registerUsableItem(definition.seedItem, async (player: PlayerMp, item) => {
        await usePlantSeedItem(player, item);
    });
}

InventoryManager.registerUsableItem('watering_can_full', async (player: PlayerMp, _item) => {
    await usePlantTreatmentItem(player, 'water', 'watering_can_full');
});

InventoryManager.registerUsableItem('farm_fertilizer', async (player: PlayerMp, _item) => {
    await usePlantTreatmentItem(player, 'fertilizer', 'farm_fertilizer');
});

import { AlphaNetItem } from "../database/models/AlphaNetItems";

// --- Toolbox ---
InventoryManager.registerUsableItem('toolbox', async (player: PlayerMp, item) => {
    player.call('toolbox:use', [item.id]);
});

mp.events.add('toolbox:repair', async (player: PlayerMp, vehicleRemoteId: number, itemId: number) => {
    const vehicle = mp.vehicles.at(vehicleRemoteId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) {
        Chat.SendMessageToPlayer(player, 'Vehiculul nu mai exista.', 'error');
        return;
    }

    if (player.dist(vehicle.position) > 12) {
        Chat.SendMessageToPlayer(player, 'Esti prea departe de vehicul.', 'error');
        return;
    }

    vehicle.repair();
    await InventoryManager.removeItem(player, 'toolbox', 1);
    Chat.SendMessageToPlayer(player, 'Ai reparat vehiculul cu succes!', 'success');
});

// Laptop
InventoryManager.registerUsableItem('laptop', async (player, item) => {
    // Inject default PC specs if missing
    if (!item.metadata || !item.metadata.cpu) {
        if (!item.metadata) item.metadata = {};
        item.metadata.cpu = 'cpu_intel_i5';
        item.metadata.gpu = 'gpu_gtx_1060';
        item.metadata.ram = 'ram_8gb';
        item.metadata.coins = 0;

        // Save inventory changes (trigger db update)
        await InventoryManager.updateItemMetadata(player, item.id, item.metadata);
    }

    // Send to client
    const items = await AlphaNetItem.findAll({ raw: true });
    player.call('laptop:toggle', [JSON.stringify(items), JSON.stringify(item)]);
});

InventoryManager.registerUsableItem('saccarbuni', async (player, item) => {
    let randomAmount = Math.floor(Math.random() * 5) + 1; // Random between 1-5
    await InventoryManager.removeItem(player, item.id, 1);
    await InventoryManager.addItem(player, 'charcoal', randomAmount, {});
    Chat.SendMessageToPlayer(player, `Ai spart sacul si ai obtinut ${randomAmount}x carbuni!`, 'success');
})
