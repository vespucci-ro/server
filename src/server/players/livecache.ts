import { Core } from '@/core';

// Store account data indexed by rgscId
export const Players = new Map<number, any>();
// Real-time last known positions indexed by rgscId
export const LivePositions = new Map<
	number,
	{
		x: number;
		y: number;
		z: number;
		heading: number;
		updatedAt: number;
	}
>();
// OPTIMIZATION: Track which players need to be saved to the database
export const dirtyPlayers = new Set<number>();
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
	// DISABLED for scalability. Essential data (name, dbid, admin) is now
	// synchronized via entity variables set on playerJoin.
	return JSON.stringify([]);
});
mp.events.addProc('Core:UpdateData', async (player: PlayerMp, data: any) => {
	data = JSON.parse(data);
	await Core.SavePlayer(player, data);
	let newData = await Core.GetPlayerData(player);
	return JSON.stringify(newData);
});

mp.events.addProc('Core:GetData', async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return null;
	return JSON.stringify(data);
});
