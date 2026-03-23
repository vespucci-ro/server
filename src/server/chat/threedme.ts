import { Chat } from "@/chat";
import { Config } from "@shared/config";

Chat.RegisterCommand('me', (player: PlayerMp, args: string[]) => {
    if (!args || args.length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /me [action]', 'error');
        return;
    }

    const text = args.join(' ');
    if (!text || text.trim().length === 0) {
        Chat.SendMessageToPlayer(player, 'Usage: /me [action]', 'error');
        return;
    }

    const maxDistance = Config.ThreeDMe.Distance;

    // Send to all players within range
    mp.players.forEachInRange(player.position, maxDistance, (nearbyPlayer: PlayerMp) => {
        if (mp.players.exists(nearbyPlayer)) {
            nearbyPlayer.call('client:threedme:add', [player.id, text]);
        }
    });
}, 0);

mp.events.add('3dme:send', (player: PlayerMp, text: string) => {
	if (!text || text.trim().length === 0) {
		Chat.SendMessageToPlayer(player, 'Message cannot be empty', 'error');
		return;
	}

	const maxDistance = Config.ThreeDMe.Distance;
	// Send to all players within range
	mp.players.forEachInRange(player.position, maxDistance, (nearbyPlayer: PlayerMp) => {
		if (mp.players.exists(nearbyPlayer)) {
			nearbyPlayer.call('client:threedme:add', [player.id, text]);
		}
	});
});
