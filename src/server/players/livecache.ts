import { Core } from "@/core";

// Store account data indexed by rgscId
export const Players = new Map<number, any>();
// OPTIMIZATION: Index players by their database ID for O(1) lookups
export const dbIdToPlayer = new Map<number, PlayerMp>();

mp.events.add('playerJoin', (player) => {
    // Basic init
});

mp.events.add('playerQuit', (player) => {
    const data = Players.get(parseInt(player.rgscId));
    if (data && data.id) {
        dbIdToPlayer.delete(data.id);
    }
});

mp.events.addProc('Core:GetAllPlayersData', async (requester: PlayerMp) => {
    const result: any[] = [];
    
    // OPTIMIZATION: Synchronous Map lookups are faster than Promise.all for thousands of items
    mp.players.forEach((p) => {
        const rgscid = parseInt(p.rgscId);
        const data = Players.get(rgscid);
        if (data) {
            result.push({
                id: p.id,
                dbid: data.id,
                name: p.name,
                admin: data.admin,
            });
        }
    });

    return JSON.stringify(result);
})

mp.events.addProc('Core:UpdateData', async (player: PlayerMp, data: any) => {
    data = JSON.parse(data)
    await Core.SavePlayer(player, data)
    let newData = await Core.GetPlayerData(player)
    return JSON.stringify(newData)
})

mp.events.addProc('Core:GetData', async (player: PlayerMp) => {
    const data = await Core.GetPlayerData(player)
    if (!data) return null;
    return JSON.stringify(data)
})

