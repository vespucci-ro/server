import { Core } from "@/core";
import { isMemberOfFaction } from "@/factions";

const MAX_SPEEDCAM_FINE = 2000;

mp.events.add('SpeedCam:Fine', async (player: PlayerMp, fineAmount: number) => {
    let pData = await Core.GetPlayerData(player)
    if (!pData) return

    let politia = await isMemberOfFaction('Politia Romana', pData.id);
    let spital = await isMemberOfFaction('Spital', pData.id);
    if (politia.isMember || spital.isMember) return;

    const normalizedFine = Number.isFinite(fineAmount) ? Math.floor(fineAmount) : 0;
    const finalFine = Math.max(0, Math.min(normalizedFine, MAX_SPEEDCAM_FINE));
    if (finalFine <= 0) return;

    // Add implementation for handling speed camera fines here
    console.log(`[SPEEDCAM] Player ${player.name} fined ${finalFine}`);
    let hasCash = pData.money.cash >= finalFine
    let hasBank = pData.money.bank >= finalFine
    if (hasCash) {
        pData.money.cash -= finalFine
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(finalFine)}.`, 5000]);
    } else if (hasBank) {
        pData.money.bank -= finalFine
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(finalFine)}.`, 5000]);
    } else {
        //remove from bank, even leave him on negative
        pData.money.bank -= finalFine
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(finalFine)}.`, 5000]);
    }
});
