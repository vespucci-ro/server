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

Chat.RegisterCommand('limit', (player: PlayerMp, args: string[]) => {
    if (!player.vehicle) return player.call('Notifications:Show', ['error', 'Eroare', 'Trebuie să fii într-un vehicul!']);
    if (player.seat !== 0) return player.call('Notifications:Show', ['error', 'Eroare', 'Doar șoferul poate seta limita de viteză!']);
    
    if (args.length === 0) {
        player.vehicle.setVariable('speedLimit', null);
        return player.call('Notifications:Show', ['info', 'Limitator', 'Limitatorul de viteză a fost dezactivat.']);
    }

    const speed = parseInt(args[0]);
    if (isNaN(speed) || speed < 1) {
        return player.call('Notifications:Show', ['error', 'Eroare', 'Viteză invalidă! Utilizare: /limit [viteza kmh]']);
    }

    player.vehicle.setVariable('speedLimit', speed);
    player.call('Notifications:Show', ['success', 'Limitator', `Limitatorul de viteză a fost setat la ${speed} km/h.`]);
}, 0);