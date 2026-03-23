import Doors from '@/database/models/Doors';
import { Players } from '@/players/livecache';
import { Faction } from '@/database/models/Factions';

async function broadcastUpdate() {
	try {
		const doors = await Doors.findAll();
		const mappedDoors = doors.map((d: any) => ({
			...d.get({ plain: true }),
			state: d.get('lock') // Map 'lock' to 'state'
		}));
		mp.players.forEach((p) => {
			if (p.rgscId && Players.has(parseInt(p.rgscId))) {
				p.call('doors:update', [mappedDoors]);
			}
		});
		console.log(`[DOORS] Broadcasted ${mappedDoors.length} doors to all players.`);
	} catch (error) {
		console.error('[DOORS] Error in broadcastUpdate:', error);
	}
}

mp.events.addProc('doors:get', async (_player: PlayerMp, doorPos: string) => {
	try {
		const pos = JSON.parse(doorPos);
		const door = await Doors.findOne({
			where: {
				position: pos
			}
		});
		if (!door) return null;
		const doorData: any = door.get({ plain: true });
		return { ...doorData, state: doorData.lock };
	} catch (error) {
		console.error('[DOORS] Error in doors:get:', error);
		return null;
	}
});

mp.events.addProc('getAllDoors', async () => {
	try {
		const doors = await Doors.findAll();
		return doors.map((d: any) => {
			const doorData: any = d.get({ plain: true });
			return { ...doorData, state: doorData.lock };
		});
	} catch (error) {
		console.error('[DOORS] Error in getAllDoors:', error);
		return [];
	}
});

mp.events.addProc('door:create', async (player: PlayerMp, data: any) => {
	data = JSON.parse(data);
	try {
		console.log(`[DOORS] Player ${player.name} attempting to create door:`, data);

		if (!data.name || !data.position || !data.model) {
			console.error('[DOORS] Missing required data for door creation');
			return false;
		}

		const newDoor = await Doors.create({
			name: data.name,
			position: data.position,
			model: data.model,
			factionOrJob: data.factionOrJob || null,
			lock: 0 // Default to locked
		});

		if (newDoor) {
			console.log(`[DOORS] Door "${data.name}" created successfully by ${player.name}`);
			await broadcastUpdate();
			return true;
		}
		return false;
	} catch (error) {
		console.error('[DOORS] Error creating door:', error);
		return false;
	}
});

mp.events.addProc('door:toggle', async (player: PlayerMp, doorId: number) => {
	try {
		const door = await Doors.findByPk(doorId);
		if (!door) {
			console.error(`[DOORS] Door with ID ${doorId} not found for toggle by ${player.name}`);
			return false;
		}

		const playerData = Players.get(parseInt(player.rgscId));
		if (!playerData) {
			console.error(`[DOORS] Player data not found for ${player.name}`);
			return false;
		}

		// Admin bypass
		// if (playerData.admin >= 4) {
		// 	const currentState = door.get('lock') as number;
		// 	const newState = currentState === 0 ? 1 : 0;

		// 	await door.update({
		// 		lock: newState
		// 	});

		// 	console.log(`[DOORS] Admin ${player.name} (Lvl ${playerData.admin}) toggled door "${door.get('name')}" (Bypass). ID: ${doorId}, DoorFaction: ${door.get('factionOrJob')}`);
		// 	await broadcastUpdate();
		// 	return true;
		// }

		// Check if player's faction has access to this door
		let hasAccess = false;

		const doorFactionOrJob = door.get('factionOrJob') as string;
		console.log(`[DOORS] Check Access: Player=${player.name}, Faction=${playerData.faction}, DoorFaction=${doorFactionOrJob}`);

		// Public Door Check
		if (!doorFactionOrJob) {
			hasAccess = true;
			console.log(`[DOORS] Access Granted (Public Door).`);
		}

		// Get player's faction
		if (playerData.faction) {
			const faction = await Faction.findByPk(playerData.faction);
			if (faction) {
				const doorAccess = (faction as any).doorAccess || [];
				if (doorAccess.includes(doorId)) {
					hasAccess = true;
					console.log(`[DOORS] Access Granted via doorAccess array.`);
				}

				// Name match check
				if (doorFactionOrJob && faction.get('name') === doorFactionOrJob) {
					hasAccess = true;
					console.log(`[DOORS] Access Granted via Faction Name match.`);
				}
			}
		}

		// Job Check (Placeholder)
		// if (playerData.job === doorFactionOrJob) hasAccess = true;

		if (!hasAccess) {
			console.log(`[DOORS] Player ${player.name} denied access to door "${door.get('name')}" (no permission). DoorFaction: ${doorFactionOrJob}, PlayerFaction: ${playerData.faction}`);
			return false;
		}

		const currentState = door.get('lock') as number;
		const newState = currentState === 0 ? 1 : 0;

		await door.update({
			lock: newState
		});

		console.log(`[DOORS] Player ${player.name} toggled door "${door.get('name')}" to ${newState === 0 ? 'LOCKED' : 'UNLOCKED'}`);
		await broadcastUpdate();
		return true;
	} catch (error) {
		console.error('[DOORS] Error toggling door:', error);
		return false;
	}
});

// Door Admin Procedures
mp.events.addProc('doorAdmin:getAll', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData || playerData.admin < 4) return JSON.stringify([]);

	try {
		const doors = await Doors.findAll();
		const mappedDoors = doors.map((d: any) => {
			const doorData = d.get({ plain: true });
			return { ...doorData, state: doorData.lock };
		});
		return JSON.stringify(mappedDoors);
	} catch (error) {
		console.error('[DOORS] Error in doorAdmin:getAll:', error);
		return JSON.stringify([]);
	}
});

mp.events.addProc('doorAdmin:update', async (player: PlayerMp, doorId: number, name: string, factionOrJob: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData || playerData.admin < 4) return false;

	try {
		const door = await Doors.findByPk(doorId);
		if (!door) return false;

		await door.update({
			name,
			factionOrJob: factionOrJob || null
		});

		console.log(`[DOORS] Admin ${player.name} updated door #${doorId}`);
		await broadcastUpdate();
		return true;
	} catch (error) {
		console.error('[DOORS] Error in doorAdmin:update:', error);
		return false;
	}
});

mp.events.addProc('doorAdmin:delete', async (player: PlayerMp, doorId: number) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData || playerData.admin < 4) return false;

	try {
		const door = await Doors.findByPk(doorId);
		if (!door) return false;

		const doorName = door.get('name');
		await door.destroy();

		console.log(`[DOORS] Admin ${player.name} deleted door "${doorName}" (#${doorId})`);
		await broadcastUpdate();
		return true;
	} catch (error) {
		console.error('[DOORS] Error in doorAdmin:delete:', error);
		return false;
	}
});
