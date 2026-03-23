import { Chat } from "@/chat";
import { Core } from "@/core";
import { InventoryManager } from "@/inventory";

// mp.events.addCommand('giveitem', (player: PlayerMp, fullText: string, itemName: string, quantity: string = '1') => {
//     const amount = parseInt(quantity) || 1;

//     if (InventoryManager.addItem(player, itemName, amount)) {
//         player.outputChatBox(`Added ${amount}x ${itemName} to your inventory`);
//     } else {
//         player.outputChatBox('Failed to add item (inventory full or invalid item)');
//     }
// });

// mp.events.addCommand('clearinv', (player: PlayerMp) => {
//     InventoryManager.clearInventory(player);
//     player.outputChatBox('Inventory cleared');
// });

// mp.events.addCommand('inv', (player: PlayerMp) => {
//     player.call('Inventory:Toggle');
// });

Chat.RegisterCommand('inv', (player: PlayerMp) => {
    player.call('Inventory:Toggle');
}, 0)

Chat.RegisterCommand('giveitem', async (player: PlayerMp, args: string[]) => {
    Core.ConsoleLog('[GIVEITEM] Command called by: ' + player.name);
    Core.ConsoleLog('[GIVEITEM] Args: ' + JSON.stringify(args));

    if (args.length < 3) {
        Core.ConsoleLog('[GIVEITEM] Not enough arguments');
        Chat.SendMessageToPlayer(player, 'Usage: /giveitem <playerID> <itemName> <quantity>', 'error');
        return;
    }

    const [playerId, itemName, quantity] = args;
    Core.ConsoleLog(`[GIVEITEM] Parsed - PlayerID: ${playerId}, Item: ${itemName}, Quantity: ${quantity}`);

    const targetPlayer = Core.GetPlayerById(parseInt(playerId));
    Core.ConsoleLog('[GIVEITEM] Target player: ' + (targetPlayer ? targetPlayer.name : 'NOT FOUND'));

    if (!targetPlayer) {
        Chat.SendMessageToPlayer(player, `Player with ID ${playerId} not found online`, 'error');
        return;
    }

    const amount = parseInt(quantity) || 1;
    Core.ConsoleLog('[GIVEITEM] Adding item...');
    const success = await InventoryManager.addItem(targetPlayer, itemName, amount);
    Core.ConsoleLog('[GIVEITEM] Success: ' + success);

    if (success) {
        Chat.SendMessageToPlayer(player, `Gave ${amount}x ${itemName} to player ID ${playerId}`, 'system');
        Chat.SendMessageToPlayer(targetPlayer, `You received ${amount}x ${itemName} from admin`, 'system');
    } else {
        Chat.SendMessageToPlayer(player, `Failed to give item (invalid item or inventory full)`, 'error');
    }
}, 5)