import { ClearPlayerDamageState } from "@/weapons/damage";
import { Chat } from ".";

Chat.RegisterCommand('clear', async (player: PlayerMp) => {
    Chat.Clear()
    await new Promise(resolve => setTimeout(resolve, 100))
    Chat.SendMessageToAll(`Chatul a fost sters de catre administratorul: ${player.name}!`, 'system')
}, 1)

Chat.RegisterCommand('coords', async (player: PlayerMp) => {
    Chat.SendMessageToPlayer(player, `Verifica consola.`, 'system')
    console.log(`[COORDS] {x: ${player.position.x}, y: ${player.position.y}, z: ${player.position.z}, h: ${player.heading}}`)
}, 0)

import { Core } from "../core";

Chat.RegisterCommand('ar', async (player: PlayerMp, args: string[]) => {
    let target: PlayerMp | undefined = player;

    // Check if ID is provided
    if (args.length > 0) {
        const id = parseInt(args[0]);
        if (!isNaN(id)) {
            const found = Core.GetPlayerById(id);
            if (found) {
                target = found;
            } else {
                return player.call("Notifications:Show", ["error", "Error", "Jucatorul nu a fost gasit."]);
            }
        }
    }

    if (!target) return;

    await Core.RevivePlayer(target, 0); // Free revive

    if (target !== player) {
        player.call("Notifications:Show", ["success", "Admin", `L-ai inviat pe ${target.name}.`]);
        ClearPlayerDamageState(target);
        target.call('Client:StopBleeding');

        // Also explicitly restore health to 100 for AR (Admin Repair/Medical) since it's a command
        target.health = 100;

        target.call('Notifications:Show', ['success', 'Tratament', 'Rănile tale au fost tratate cu succes.']);
        target.call("Notifications:Show", ["success", "Admin", `Ai fost inviat de ${player.name}.`]);
    } else {
        player.call("Notifications:Show", ["success", "Admin", "Te-ai inviat."]);
    }

}, 1);

Chat.RegisterCommand('blackjack', async (player: PlayerMp) => {
    player.call('blackjack:requestOpen');
}, 0);

Chat.RegisterCommand('slots', async (player: PlayerMp) => {
    player.call('slots:requestOpen');
}, 0);