import { Account } from "@/database/models/Accounts";
import { Core } from "@/core";
import { Outfits } from "@/players/outfits";

const JAIL_SPAWN = new mp.Vector3(1570.9345703125, 2546.26171875, 45.9881477355957);
const JAIL_RELEASE = new mp.Vector3(1847.4591064453125, 2585.777587890625, 45.672733306884766);
const JAIL_HEADING = -98.07276153564453;
const RELEASE_HEADING = -89.05441284179688;

// Arrest a player
mp.events.add('server:jailPlayer', async (officer: PlayerMp, targetId: number, months: number, reason: string) => {
    if (!officer || !mp.players.exists(officer)) return;

    // Validate Officer is Police
    const officerData = await Core.GetPlayerData(officer);
    if (!officerData) return;

    // Remote ID from client mapped directly to player ID
    const target = mp.players.at(targetId);
    if (!target || !mp.players.exists(target)) {
        return officer.call('Notifications:Show', ['error', 'Eroare', 'Jucătorul nu a fost găsit.', 5000]);
    }

    const targetData = await Core.GetPlayerData(target);
    if (!targetData) return;

    // Remove Handcuffs
    target.setVariable('cuffed', false);
    target.setVariable('handcuffed', false);
    target.call('client:stopAllAnimations'); // Clear animation loop if any
    target.stopAnimation();

    // Spawn & Outfit
    target.position = JAIL_SPAWN;
    target.heading = JAIL_HEADING;
    target.dimension = 0;

    setTimeout(() => {
        Outfits.load(target, 'jail');
    }, 500);

    // Save state
    const jailObj = { time: months, reason: reason };
    targetData.policejail = jailObj;
    await Account.update({ policejail: jailObj }, { where: { id: targetData.id } });

    // Sync to client
    target.call('Core:UpdateData', [JSON.stringify(targetData)]);

    // Notify
    target.call('Notifications:Show', ['error', 'Arestat', `Ai fost arestat pentru ${months} luni. Motiv: ${reason}`, 10000]);
    officer.call('Notifications:Show', ['success', 'Arest', `L-ai arestat pe ${target.name} pentru ${months} luni.`, 5000]);
});

// Jail Reconnect Sync (Exported for join.ts or just handle it here listening to PlayerReady)
mp.events.add('playerJoin', (player: PlayerMp) => {
    // Wait for them to load data
    setTimeout(async () => {
        if (!mp.players.exists(player)) return;
        const data = await Core.GetPlayerData(player);
        if (data && data.policejail && data.policejail.time > 0) {
            player.position = JAIL_SPAWN;
            player.heading = JAIL_HEADING;
            Outfits.load(player, 'jail');
            player.call('Notifications:Show', ['error', 'Puscarie', `Ai fost reîntors in închisoare. Mai ai ${data.policejail.time} luni.`, 8000]);
        }
    }, 5000);
});

// 1 Minute Timer
setInterval(async () => {
    mp.players.forEach(async (player) => {
        if (!mp.players.exists(player)) return;

        const data = await Core.GetPlayerData(player);
        if (data && data.policejail && data.policejail.time > 0) {
            data.policejail.time--;

            if (data.policejail.time <= 0) {
                // Release Player
                data.policejail = { time: 0, reason: '' };
                await Account.update({ policejail: data.policejail }, { where: { id: data.id } });

                player.position = JAIL_RELEASE;
                player.heading = RELEASE_HEADING;
                Outfits.unload(player); // Restore old outfit

                player.call('Core:UpdateData', [JSON.stringify(data)]);
                player.call('Notifications:Show', ['success', 'Eliberat', 'Ți-ai ispășit sentința! Ai fost eliberat.', 10000]);
            } else {
                // Update time and notify
                await Account.update({ policejail: data.policejail }, { where: { id: data.id } });
                player.call('Core:UpdateData', [JSON.stringify(data)]);
                player.call('Notifications:Show', ['info', 'Puscarie', `Mai ai de stat ${data.policejail.time} luni in puscarie, fă task-uri pentru a ieși mai repede.`, 6000]);
            }
        }
    });
}, 60000);

// Task Completion End-point
mp.events.add('server:jailTaskComplete', async (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;
    const data = await Core.GetPlayerData(player);

    if (data && data.policejail && data.policejail.time > 0) {
        // Random reduction 1-3
        const reduction = Math.floor(Math.random() * 3) + 1;
        data.policejail.time -= reduction;

        if (data.policejail.time <= 0) {
            // Release Player instantly if task finishes sentence
            data.policejail = { time: 0, reason: '' };
            await Account.update({ policejail: data.policejail }, { where: { id: data.id } });

            player.position = JAIL_RELEASE;
            player.heading = RELEASE_HEADING;
            Outfits.unload(player);

            player.call('Core:UpdateData', [JSON.stringify(data)]);
            player.call('Notifications:Show', ['success', 'Eliberat', 'Ți-ai ispășit sentința completând task-uri! Ai fost eliberat.', 10000]);
        } else {
            await Account.update({ policejail: data.policejail }, { where: { id: data.id } });
            player.call('Core:UpdateData', [JSON.stringify(data)]);
            player.call('Notifications:Show', ['success', 'Task Complet', `Ai redus sentința cu ${reduction} luni. Mai ai de stat ${data.policejail.time} luni.`, 6000]);
        }
    }
});
