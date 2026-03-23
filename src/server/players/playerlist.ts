// Server-side Player List handler
import { Players } from '../players/livecache';
import { Faction } from '../database/models/Factions';

// Handle player list request
mp.events.add('playerlist:request', async (player: PlayerMp) => {
    try {
        // Get requesting player's data for admin level
        const requestingPlayerData = Players.get(parseInt(player.rgscId));
        const adminLevel = requestingPlayerData?.admin || 0;

        // OPTIMIZATION: Get all factions and map them for O(1) member lookup
        const factions = await Faction.findAll();
        const memberToFaction = new Map<number, string>();
        factions.forEach((f: any) => {
            const members = f.members || [];
            members.forEach((m: any) => {
                memberToFaction.set(m.id, f.name);
            });
        });

        // OPTIMIZATION: Map remote players by RGSC ID for O(1) lookup
        const onlinePlayersMap = new Map<string, PlayerMp>();
        mp.players.forEach(p => onlinePlayersMap.set(p.rgscId, p));

        // Build player list
        const playersList = [];

        for (const [rgscIdStr, playerData] of Players.entries()) {
            // Find online player using map
            const onlinePlayer = onlinePlayersMap.get(rgscIdStr.toString());
            if (!onlinePlayer) continue;

            playersList.push({
                id: playerData.id,
                name: playerData.name || 'Unknown',
                faction: memberToFaction.get(playerData.id) || null,
                isAdmin: (playerData.admin || 0) > 0
            });
        }

        // Sort by ID
        playersList.sort((a, b) => a.id - b.id);

        // Send to client with admin level
        player.call('playerlist:open', [JSON.stringify({ players: playersList, adminLevel })]);
    } catch (e) {
        console.error('[PlayerList] Error:', e);
    }
});

// Handle player details request (admin level 5+)
mp.events.add('playerlist:requestDetails', async (player: PlayerMp, playerId: number) => {
    try {
        const requestingPlayerData = Players.get(parseInt(player.rgscId));
        const adminLevel = requestingPlayerData?.admin || 0;

        if (adminLevel < 5) return;

        // OPTIMIZATION: Use a direct lookup if possible, or at least optimized loop
        let targetData = null;
        for (const data of Players.values()) {
            if (data.id === playerId) {
                targetData = data;
                break;
            }
        }

        if (!targetData) return;

        player.call('playerlist:showDetails', [JSON.stringify(targetData)]);
    } catch (e) {
        console.error('[PlayerList] Error:', e);
    }
});
