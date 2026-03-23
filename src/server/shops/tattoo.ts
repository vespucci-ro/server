import { Core } from "@/core";

export async function setPlayerTattoos(player: PlayerMp, tattoos?: any[]) {
    if (!mp.players.exists(player)) return;

    // Clear existing decorations first
    player.clearDecorations();

    if (!tattoos) {
        let playerData = await Core.GetPlayerData(player);
        if (playerData && playerData.character && playerData.character.tattoos) {
            tattoos = playerData.character.tattoos;
            if (!tattoos) return;
        } else {
            return;
        }
    }

    tattoos.forEach(tattoo => {
        const collection = mp.joaat(tattoo.collection);
        const overlay = mp.joaat(tattoo.hash);
        player.setDecoration(collection, overlay);
    });
}

// Purchase tattoo
mp.events.addProc('tattoo:purchase', async (player: PlayerMp, tattoosJson: string, cost: number) => {
    let playerData = await Core.GetPlayerData(player);
    if (!playerData) return false;

    if (playerData.money.cash >= cost) {
        // Take money
        playerData.money.cash -= cost;

        let newTattoos = JSON.parse(tattoosJson);

        let existingTattoos = playerData.character.tattoos || [];

        // Replace existing tattoos in the same zone AND slot if a new one is selected
        newTattoos.forEach((nt: any) => {
            let index = existingTattoos.findIndex((et: any) => et.zone === nt.zone && et.slot === nt.slot);
            if (index !== -1) {
                existingTattoos[index] = nt; // replace
            } else {
                existingTattoos.push(nt); // add new
            }
        });

        playerData.character.tattoos = existingTattoos;

        await Core.SavePlayer(player, playerData);
        await Core.SavePlayerToDatabase(player);

        setPlayerTattoos(player);

        return true;
    }

    return false;
});

// Reload old ones on cancel/fail
mp.events.add('tattoo:reload', async (player: PlayerMp) => {
    setPlayerTattoos(player);
});

// Preview specific tattoo combinations
mp.events.add('tattoo:previewApply', async (player: PlayerMp, payloadStr: string) => {
    let payload = JSON.parse(payloadStr);

    let playerData = await Core.GetPlayerData(player);
    let existingTattoos = playerData?.character?.tattoos || [];

    // Clear all
    player.clearDecorations();

    // Reapply existing ones, except if the zone and slot are currently being previewed
    existingTattoos.forEach((et: any) => {
        let isPreviewingSameSlot = payload.find((p: any) => p.zone === et.zone && p.slot === et.slot);
        if (!isPreviewingSameSlot) {
            player.setDecoration(mp.joaat(et.collection), mp.joaat(et.hash));
        }
    });

    // Apply previews
    payload.forEach((pt: any) => {
        player.setDecoration(mp.joaat(pt.collection), mp.joaat(pt.hash));
    });
});
