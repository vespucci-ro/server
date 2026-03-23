import { Core } from "@/core";
import { Chat } from "@/chat";
import { InventoryManager } from "@/inventory/manager";

import { AlphaNetItem } from "../database/models/AlphaNetItems";
import { PhoneMessages } from '@/database/models/PhoneMessages';
import { PhoneSettings } from '@/database/models/PhoneSettings';
import * as fs from 'fs';
import * as path from 'path';

let deliverySpots: any[] = [];
try {
    const rawData = fs.readFileSync(path.resolve(process.cwd(), 'saved_positions', 'blackmarket_pc_delivery.json'), 'utf8');
    deliverySpots = JSON.parse(rawData);
} catch (e) { console.error('[Laptop] Could not load delivery positions', e); }

mp.events.add('Server:Laptop:SendDeliveryMessage', async (player: PlayerMp, streetName: string, locationData: string) => {
    let pData = await Core.GetPlayerData(player);
    if (!pData) return;

    let settings = await PhoneSettings.findOne({ where: { ownerId: pData.id } });
    // Normalize receiver phone
    let receiverPhone = settings ? (settings.toJSON() as any).phoneNumber : 'Me';
    if (receiverPhone !== 'Me' && receiverPhone.length === 6 && !receiverPhone.includes('-')) {
        receiverPhone = `${receiverPhone.slice(0, 3)}-${receiverPhone.slice(3)}`;
    }

    const text = `Psst, sunt pe strada ${streetName}, vino sa iti iei comanda. Ai 10 minute sau plec.`;

    const message = await PhoneMessages.create({
        senderId: 9999, // use a high ID for system
        receiverId: pData.id,
        senderPhone: 'AlphaNet',
        receiverPhone: receiverPhone,
        message: text,
        locationData: locationData,
        timestamp: new Date(),
        read: false,
    });

    const payload = {
        id: (message.toJSON() as any).id,
        senderPhone: 'AlphaNet',
        receiverPhone: receiverPhone,
        message: text,
        locationData: locationData,
        timestamp: (message.toJSON() as any).timestamp,
        read: false,
    };

    player.call('phone:messages:new', [JSON.stringify(payload)]);
    Chat.SendMessageToPlayer(player, "[AlphaNet] Ai primit un mesaj cu detaliile livrarii pe aplicatia Messages.", 'success');
});

mp.events.add('Server:Laptop:BuyBlackmarketItem', async (player: PlayerMp, itemId: string, laptopId?: number) => {
    let pData = await Core.GetPlayerData(player);
    if (!pData || !pData.money) return;

    const itemConf: any = await AlphaNetItem.findOne({ where: { item_id: itemId } });
    if (!itemConf) {
        Chat.SendMessageToPlayer(player, "!{red}Acest item nu mai este disponibil pe DarkWeb.", 'error');
        return;
    }

    if (itemConf.category === 'pc_pieces') {
        if (pData.money.cash < itemConf.price) {
            Chat.SendMessageToPlayer(player, "!{red}Tranzactie respinsa: Fonduri insuficiente cash ($" + itemConf.price + ").", 'error');
            return;
        }

        const spot = deliverySpots[Math.floor(Math.random() * deliverySpots.length)];
        if (!spot) {
            return Chat.SendMessageToPlayer(player, "!{red}Livrarile sunt momentan indisponibile.", 'error');
        }

        pData.money.cash -= itemConf.price;
        await Core.SavePlayer(player, pData);
        player.call('laptop:startDelivery', [itemConf.item_id, spot.x, spot.y, spot.z, spot.heading]);
        Chat.SendMessageToPlayer(player, `[AlphaNet] Livrarea piesei ${itemConf.label} a fost initiata. Verifica-ti telefonul.`, 'success');
        return;
    }

    // Purchase with AlphaCoins for other items
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !inventory.items) return;

    let laptopItem = null;
    if (laptopId !== undefined) {
        laptopItem = inventory.items.find((i: any) => i && i.id === laptopId);
    } else {
        laptopItem = inventory.items.find((i: any) => i && i.name === 'laptop');
    }

    if (!laptopItem) {
        Chat.SendMessageToPlayer(player, "!{red}Tranzactie respinsa: Nu folosesti un laptop valid.", 'error');
        return;
    }

    if (!laptopItem.metadata) laptopItem.metadata = {};
    const currentCoins = laptopItem.metadata.coins || 0;

    if (currentCoins < itemConf.price) {
        Chat.SendMessageToPlayer(player, `!{red}Tranzactie respinsa: Fonduri insuficiente AC (${currentCoins.toFixed(2)} / ${itemConf.price} AC).`, 'error');
        return;
    }

    // Attempt to add item to inventory FIRST
    const added = await InventoryManager.addItem(player, itemConf.item_id, 1, {});

    if (added) {
        // Take AC (coins)
        laptopItem.metadata.coins = currentCoins - itemConf.price;
        await InventoryManager.updateItemMetadata(player, laptopItem.id, laptopItem.metadata);

        Chat.SendMessageToPlayer(player, `[AlphaNet] Pachetul tau sigur va ajunge. Ai cumparat x1 ${itemConf.label}.`, 'success');
    } else {
        Chat.SendMessageToPlayer(player, "[AlphaNet] Nu ai spatiu suficient in rucsac/inventar.", 'error');
    }
});

mp.events.add('Server:Laptop:FinishDelivery', async (player: PlayerMp, itemId: string) => {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !inventory.items) return;

    let laptopFound = false;
    for (const item of inventory.items) {
        if (item && item.name === 'laptop') {
            if (!item.metadata) item.metadata = {};

            if (itemId.startsWith('cpu_')) item.metadata.cpu = itemId;
            else if (itemId.startsWith('gpu_')) item.metadata.gpu = itemId;
            else if (itemId.startsWith('ram_')) item.metadata.ram = itemId;

            laptopFound = true;
            await InventoryManager.updateItemMetadata(player, item.id, item.metadata);
            Chat.SendMessageToPlayer(player, "[AlphaNet] Laptopul a fost upgradat cu succes!", 'success');
            break;
        }
    }

    if (!laptopFound) {
        await InventoryManager.addItem(player, itemId, 1, {});
        Chat.SendMessageToPlayer(player, "[AlphaNet] Nu ai un laptop la tine. Piesa a fost adaugata in inventar direct.", 'warning');
    }
});

mp.events.add('Server:Laptop:SyncCoins', async (player: PlayerMp, laptopId: string | number, coins: number) => {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !inventory.items) return;

    for (const item of inventory.items) {
        if (item && item.id === laptopId) {
            if (!item.metadata) item.metadata = {};
            item.metadata.coins = coins;

            await InventoryManager.updateItemMetadata(player, item.id, item.metadata);
            break;
        }
    }
});

mp.events.add('Server:Laptop:DeliveryExpired', async (player: PlayerMp) => {
    Chat.SendMessageToPlayer(player, "[AlphaNet] Curierul cu comanda a plecat!", 'error');
});
