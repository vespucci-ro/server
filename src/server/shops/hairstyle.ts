import { Core } from "@/core";
import { getPlayerClothes, getPlayerAppearance } from "@/players/creation";

mp.events.addProc('hairstyle:requestSnapshot', async (player: PlayerMp) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return "{}";

        // Generate current true layout using the server function
        const appearance = getPlayerAppearance(player);

        const beardOverlay = appearance.headOverlays[1]; // [val, opacity, color, secColor]
        const eyebrowsOverlay = appearance.headOverlays[2];

        // Format for UI
        const snapshot = {
            hair: {
                drawable: player.getClothes(2).drawable || 0,
                texture: player.getClothes(2).texture || 0
            },
            hairColor: {
                primary: appearance.hairColor || 0,
                highlight: appearance.hairHighlightColor || 0
            },
            beard: {
                style: beardOverlay ? beardOverlay[0] : 255,
                opacity: beardOverlay && !isNaN(beardOverlay[1]) ? beardOverlay[1] : 1.0,
                color: beardOverlay ? beardOverlay[2] : 0
            },
            eyebrows: {
                style: eyebrowsOverlay ? eyebrowsOverlay[0] : 0,
                opacity: eyebrowsOverlay && !isNaN(eyebrowsOverlay[1]) ? eyebrowsOverlay[1] : 1.0,
                color: eyebrowsOverlay ? eyebrowsOverlay[2] : 0
            }
        };

        return JSON.stringify(snapshot);
    } catch (e) {
        console.error("Hairstyle Shop Snapshot Error", e);
        return "{}";
    }
});

mp.events.addProc('hairstyle:purchase', async (player: PlayerMp, cost: number) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return false;

        if (cost > 0) {
            // Check if player has enough cash
            if ((playerData.money.cash || 0) < cost) return false;

            playerData.money.cash -= cost;
        }

        // Save current hairstyle state (Clothes AND Appearance)
        playerData.character.clothes = getPlayerClothes(player);

        // Also save appearance (HeadOverlays, Hair Color, Eyebrows etc.)
        // This is critical because getPlayerClothes only saves components/props!
        const appearance = (await import("@/players/creation")).getPlayerAppearance(player);
        playerData.character.appearance = appearance;

        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);

        return true;
    } catch (e) {
        console.error("Hairstyle Shop Purchase Error:", e);
        return false;
    }
});
