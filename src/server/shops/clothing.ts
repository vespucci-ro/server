import { Core } from "@/core";
import { Account } from "@/database/models/Accounts";
import { getPlayerClothes } from "@/players/creation";

mp.events.addProc('shop:purchaseClothing', async (player: PlayerMp, cost: number, purchaseDataString: string) => {
    try {
        const rgscId = Number(player.rgscId);
        const account = await Account.findOne({ where: { rgscid: rgscId } });
        if (!account) return false;

        const playerData = await Core.GetPlayerData(player);
        const money = (account.get('money') as any) || { cash: 0, bank: 0 };
        if (cost > 0) {
            if ((money.cash || 0) < cost) return false;
            money.cash -= cost;
        }

        // Parse new clothes data from client
        if (purchaseDataString) {
            const purchaseData = JSON.parse(purchaseDataString);

            // Get current clothes to start with
            const baseClothes = playerData?.character?.clothes;
            const currentClothes = getPlayerClothes(player);

            // Update only the distinct components/props

		    playerData.character.clothes = currentClothes;
			await Core.SavePlayer(player, playerData);
            await Core.SavePlayerToDatabase(player);
        } else {
            // Fallback (old way)
            const purchaseData = JSON.parse(purchaseDataString);

            // Get current clothes to start with
            const baseClothes = playerData?.character?.clothes;
            const currentClothes = getPlayerClothes(player);

            // Update only the distinct components/props

		    playerData.character.clothes = currentClothes;
			await Core.SavePlayer(player, playerData);
            await Core.SavePlayerToDatabase(player);
        }

        if (playerData) {
            playerData.money = money;
            await Core.SavePlayer(player, playerData);
            await Core.SavePlayerToDatabase(player);
        }

        return true;
    } catch (e) {
        console.error("Shop Purchase Error:", e);
        return false;
    }
});
