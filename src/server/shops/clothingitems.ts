import { InventoryManager } from "@/inventory/manager";
import { Core } from "@/core";
import { Item } from "@/database/models/Items";

mp.events.addProc('shop:buyClothingItems', async (player: PlayerMp, costStr: string | number, purchaseDataString: string) => {
    try {
        const cost = typeof costStr === 'string' ? parseInt(costStr) : costStr;
        if (isNaN(cost) || cost < 0) return false;

        let purchaseData: { category: string, drawable: number, texture: number, image: string }[] = [];
        try {
            purchaseData = JSON.parse(purchaseDataString);
        } catch (e) {
            console.error(`[ClothingItemsShop] Failed to parse purchase data for player ${player.name}:`, e);
            return false;
        }

        if (purchaseData.length === 0) return false;

        // Take money
        const playerData = await Core.GetPlayerData(player);
        if (!playerData || !playerData.money) return false;

        if (playerData.money.cash >= cost) {
            playerData.money.cash -= cost;
        } else if (playerData.money.bank >= cost) {
            playerData.money.bank -= cost;
        } else {
            return false; // Insufficient funds handled by UI notification
        }

        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);

        // Add items to inventory
        for (const item of purchaseData) {
            const match = item.image.match(/\/([^\/]+)\.png$/);
            const itemName = match ? match[1] : `cloth_${item.category.toLowerCase()}_${item.drawable}_${item.texture}`;
            await InventoryManager.addItem(player, itemName, 1);
        }

        console.log(`[ClothingItemsShop] Player ${player.name} bought ${purchaseData.length} items for $${cost}.`);
        return true;

    } catch (err) {
        console.error(`[ClothingItemsShop] Error processing purchase for ${player ? player.name : 'Unknown'}:`, err);
        return false;
    }
});

mp.events.addProc('shop:getClothingItems', async (_player: PlayerMp) => {
    try {
        const items = await Item.findAll({ where: { type: 'clothing' } });

        // Map to the format expected by the frontend
        const mappedItems = items.map((item: any) => ({
            Name: item.label,
            Image: `/assets/clothitems/${item.name}.png`,
            Price: item.price || 100,
            Drawableid: item.drawable,
            Textureid: item.textureid,
            Category: item.description ? item.description.replace('Articol vestimentar: ', '') : 'Unknown'
        }));

        return JSON.stringify(mappedItems);
    } catch (err) {
        console.error(`[ClothingItemsShop] Error fetching items:`, err);
        return "[]";
    }
});
