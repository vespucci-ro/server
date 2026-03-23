import { Core } from "../core";
import { isMemberOfFaction } from "../factions";

// Proc: Check if player is in Politia Romana
mp.events.addProc('police:isPolice', async (player: PlayerMp) => {
    const data = await Core.GetPlayerData(player);
    if (!data) return false;
    const result = await isMemberOfFaction('Politia Romana', data.id);
    return result.isMember;
});

// Handler: Give fine to a player
mp.events.add('police:giveFine', async (officer: PlayerMp, targetRemoteId: number, amount: number, reason: string) => {
    try {
        // Validate officer is police
        const officerData = await Core.GetPlayerData(officer);
        if (!officerData) return;

        const officerId = Number(officerData?.id ?? officer.getVariable('dbid') ?? 0);
        let isPoliceOfficer = false;
        if (officerId > 0) {
            for (const factionName of ['Politia Romana', 'Politia Română']) {
                const policeResult = await isMemberOfFaction(factionName, officerId);
                if (policeResult?.isMember) {
                    isPoliceOfficer = true;
                    break;
                }
            }
        }

        if (!isPoliceOfficer) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Nu ești în Poliția Română.']);
        }

        // Validate target
        const target = mp.players.at(targetRemoteId);
        if (!target || !mp.players.exists(target)) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Jucătorul nu a fost găsit.']);
        }

        if (target === officer) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Nu poți să te amendezi singur.']);
        }

        if (officer.dist(target.position) > 10) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Ești prea departe de jucător.']);
        }

        // Validate amount
        const fineAmount = Math.floor(Math.abs(amount));
        if (fineAmount <= 0 || fineAmount > 1000000) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Sumă invalidă.']);
        }

        const trimmedReason = String(reason || '').trim();
        if (!trimmedReason) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Trebuie să specifici un motiv.']);
        }

        // Check target has enough cash
        const targetData = await Core.GetPlayerData(target);
        if (!targetData) {
            return officer.call('Notifications:Show', ['error', 'Amendă', 'Eroare la citirea datelor jucătorului.']);
        }

        if (!targetData.money) targetData.money = { cash: 0, bank: 0 };

        if (targetData.money.cash < fineAmount) {
            // Not enough cash — notify both
            officer.call('Notifications:Show', ['error', 'Amendă', `Jucătorul nu are suficienți bani cash ($${targetData.money.cash.toLocaleString()}).`]);
            target.call('Notifications:Show', ['error', 'Amendă', `Nu ai suficienți bani cash pentru amenda de $${fineAmount.toLocaleString()}.`]);
            return;
        }

        // Deduct cash
        targetData.money.cash -= fineAmount;
        await Core.SavePlayer(target, targetData);
        await Core.SavePlayerToDatabase(target);

        // Get officer name
        const officerName = officerData.character?.name
            ? `${officerData.character.name} ${officerData.character.surname}`
            : officerData.name;

        // Get target name for officer notification
        const targetName = targetData.character?.name
            ? `${targetData.character.name} ${targetData.character.surname}`
            : targetData.name;

        // Send receipt to target
        const receiptData = {
            amount: fineAmount,
            reason: trimmedReason,
            officerName: officerName
        };
        target.call('fine:showReceipt', [JSON.stringify(receiptData)]);

        // Notify officer of success
        officer.call('Notifications:Show', ['success', 'Amendă', `I-ai dat amendă lui ${targetName} — $${fineAmount.toLocaleString()}.`]);

        // Update HUD money for target
        if (mp.players.exists(target)) {
            target.call('hud:updateMoney', [targetData.money.cash, targetData.money.bank]);
        }

        console.log(`[FINE] ${officerName} fined ${targetName} $${fineAmount} — Reason: ${trimmedReason}`);
    } catch (err) {
        console.error('[FINE] Error:', err);
        officer.call('Notifications:Show', ['error', 'Amendă', 'Eroare la procesarea amenzii.']);
    }
});
