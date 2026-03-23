import { Chat } from "../chat";
import { Account } from "../database/models/Accounts";
import { OwnedVehicle } from "../database/models/OwnedVehicles";
import { Core } from "../core";

Chat.RegisterCommand('stats', async (player: PlayerMp, args: string[]) => {
    try {
        let targetId: number;

        if (args.length > 0) {
            targetId = parseInt(args[0]);
            if (isNaN(targetId)) {

                player.outputChatBox("!{FF0000}Usage: /stats [db_id]");
                return;
            }
        } else {
            const data = await Core.GetPlayerData(player);
            if (!data) {
                player.outputChatBox("!{FF0000}Could not retrieve your data.");
                return;
            }
            targetId = data.id;
        }

        const account = await Account.findByPk(targetId);

        if (!account) {
            player.outputChatBox(`!{FF0000}Account with ID ${targetId} not found.`);
            return;
        }

        const vehicles = await OwnedVehicle.findAll({
            where: {
                ownerRgscId: (account as any).rgscid
            }
        });

        const accountData = account.toJSON();

        // Ensure character is parsed if it's a string (though Sequelize usually handles this)
        if (typeof accountData.character === 'string') {
            try { accountData.character = JSON.parse(accountData.character); } catch (e) { }
        }

        const payload = {
            account: accountData,
            vehicles: vehicles.map(v => v.toJSON())
        };

        player.call('client:showStats', [JSON.stringify(payload)]);

    } catch (error) {
        console.error('[STATS] Error fetching stats:', error);
        player.outputChatBox("!{FF0000}An error occurred while fetching stats.");
    }
}, 0);
