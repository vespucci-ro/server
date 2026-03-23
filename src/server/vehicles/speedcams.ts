import { Core } from "@/core";
import { isMemberOfFaction } from "@/factions";

mp.events.add('SpeedCam:Fine', async (player: PlayerMp, fineAmount: number) => {
    let pData = await Core.GetPlayerData(player)
    if (!pData) return

    let politia = await isMemberOfFaction('Politia Romana', pData.id);
    let spital = await isMemberOfFaction('Spital', pData.id);
    if (politia.isMember || spital.isMember) return;

    // Add implementation for handling speed camera fines here
    console.log(`[SPEEDCAM] Player ${player.name} fined ${fineAmount}`);
    let hasCash = pData.money.cash >= fineAmount
    let hasBank = pData.money.bank >= fineAmount
    if (hasCash) {
        pData.money.cash -= fineAmount
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(fineAmount)}.`, 5000]);
    } else if (hasBank) {
        pData.money.bank -= fineAmount
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(fineAmount)}.`, 5000]);
    } else {
        //remove from bank, even leave him on negative
        pData.money.bank -= fineAmount
        await Core.SavePlayerToDatabase(player, pData)
        player.call('Notifications:Show', ['error', 'Amenda', `Ai primit o amenda de $${Core.FormatMoney(fineAmount)}.`, 5000]);
    }
});
