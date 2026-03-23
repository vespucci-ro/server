import { Chat } from '@/chat';
import { Core } from '@/core';
import { InventoryManager } from '../inventory/manager';
import './debug';
import '../features/noclip';
import './jail';
import './moderation';
import './advanced-moderation';
import './spectate';
import './account-management';

Chat.RegisterCommand(
	'v',
	async (player: PlayerMp, args: string[]) => {
		let [model] = args;

		if (!model) return;


		let vehicle = mp.vehicles.new(model, player.position, {
			color: [
				[0, 0],
				[0, 0]
			],
			numberPlate: 'ADMIN',
			engine: true,
			dimension: player.dimension
		}) as VehicleMp;
		vehicle.controller = player;
		await new Promise((resolve) => setTimeout(resolve, 200));

		player.putIntoVehicle(vehicle, 0);
	},
	3
);

Chat.RegisterCommand('livery', (player: PlayerMp, args: string[]) => {
	let [livery] = args;
	if (!livery) return;
	let vehicle = player.vehicle;
	if (!vehicle) return;
	vehicle.livery = parseInt(livery);
}, 3);

//dv command
Chat.RegisterCommand(
	'dv',
	async (player: PlayerMp) => {
		let vehicle = player.vehicle;
		if (!vehicle) return Chat.SendMessageToPlayer(player, 'Nu esti intr-un vehicul', 'system');

		// Safely handle trailers to avoid crashes
		if (vehicle.trailer) {
			try {
				const trailer = vehicle.trailer;
				// Detach first just in case
				// vehicle.setVariable('trailer', null); // Optional custom sync if needed, but RageMP handles it
				trailer.destroy();
			} catch (e) {
				console.log(`[DV] Error destroying trailer: ${e}`);
			}
		}

		vehicle.destroy();
	},
	1
);

Chat.RegisterCommand(
	'setadmin',
	async (player: PlayerMp, args: string[]) => {
		let [playerId, level] = args;
		let myData = await Core.GetPlayerData(player);
		if (!playerId || !level) return;

		let targetPlayer = Core.GetPlayerById(parseInt(playerId));
		if (!targetPlayer) return;

		let playerData = await Core.GetPlayerData(targetPlayer);
		if (!playerData) return;

		playerData.admin = parseInt(level);

		Core.SavePlayer(targetPlayer, playerData);

		Chat.SendMessageToAll(
			`Administrator ${myData.name} (${myData.id}) a setat lui ${playerData.name} (${playerData.id}) admin level ${level}`,
			'system'
		);
	},
	6
);

Chat.RegisterCommand(
	'scuter',
	(player: PlayerMp) => {
		let vehicle = mp.vehicles.new('faggio2', player.position, {
			color: [
				[255, 255],
				[255, 255]
			],
			numberPlate: 'ADMIN',
			engine: true,
			dimension: player.dimension
		});
		vehicle.controller = player;

		player.putIntoVehicle(vehicle, 0);
	},
	1
);

Chat.RegisterCommand(
	'testchest',
	(player: PlayerMp, args: string[]) => {
		let [id, type, allowPut, allowTake] = args;
		if (!id || !type) {
			Chat.SendMessageToPlayer(player, 'Usage: /testchest [id] [permanent/temporary] [allowPut:0/1] [allowTake:0/1]', 'system');
			return;
		}

		const isPerm = type === 'permanent';
		const canPut = allowPut !== '0'; // Default true if not 0
		const canTake = allowTake !== '0'; // Default true if not 0

		mp.events.call('Inventory:OpenChest', player, id, isPerm ? 'permanent' : 'temporary', canPut, canTake);
	},
	0
);

Chat.RegisterCommand(
	'createchest',
	async (player: PlayerMp, args: string[]) => {
		let [id, type, ...itemsParts] = args;
		let itemsString = itemsParts.join(' '); // Reconstruct itemsString from remaining arguments

		if (!id || !type || !itemsString) {
			Chat.SendMessageToPlayer(player, 'Usage: /createchest [id] [permanent/temporary] [item1:qty,item2:qty...]', 'system');
			return;
		}

		const itemsData = [];
		const itemPairs = itemsString.split(',');

		for (const pair of itemPairs) {
			const [name, qtyStr] = pair.split(':');
			const quantity = parseInt(qtyStr) || 1;
			itemsData.push({ name, quantity });
		}

		const chestType = type === 'permanent' ? 'permanent' : 'temporary';
		await InventoryManager.createChestWithItems(id, chestType, itemsData);

		Chat.SendMessageToPlayer(player, `Chest ${id} created/updated with ${itemsData.length} items.`, 'system');
	},
	5
);

Chat.RegisterCommand(
	'vehicleshop',
	(player: PlayerMp) => {
		mp.events.call('VehicleShopAdmin:Open', player);
	},
	5
);

Chat.RegisterCommand(
	'garagemanager',
	(player: PlayerMp) => {
		mp.events.call('GarageAdmin:OpenMenu', player);
	},
	5
);

// Weather and Time Commands
import { setTime, setWeather, getWorldState, WEATHER_TYPES } from '../world/weather';

Chat.RegisterCommand(
	'sett',
	(player: PlayerMp, args: string[]) => {
		const [hourStr, minuteStr, freezeStr] = args;

		if (!hourStr) {
			const state = getWorldState();
			Chat.SendMessageToPlayer(
				player,
				`Current time: ${state.hour}:${state.minute.toString().padStart(2, '0')} (Frozen: ${state.frozen})`,
				'system'
			);
			Chat.SendMessageToPlayer(player, 'Usage: /sett [hour] [minute (optional)] [freeze (optional: true/false)]', 'system');
			return;
		}

		const hour = parseInt(hourStr);
		const minute = minuteStr ? parseInt(minuteStr) : 0;

		// Default to true (frozen) if not specified, to match previous behavior
		let freeze = true;
		if (freezeStr) {
			freeze = freezeStr.toLowerCase() === 'true' || freezeStr === '1';
		}

		if (isNaN(hour) || hour < 0 || hour > 23) {
			Chat.SendMessageToPlayer(player, 'Invalid hour! Must be 0-23', 'error');
			return;
		}

		if (isNaN(minute) || minute < 0 || minute > 59) {
			Chat.SendMessageToPlayer(player, 'Invalid minute! Must be 0-59', 'error');
			return;
		}

		if (setTime(hour, minute, freeze)) {
			Chat.SendMessageToAll(`Administrator set time to ${hour}:${minute.toString().padStart(2, '0')} (Frozen: ${freeze})`, 'system');
		} else {
			Chat.SendMessageToPlayer(player, 'Failed to set time', 'error');
		}
	},
	1
);

Chat.RegisterCommand(
	'setw',
	(player: PlayerMp, args: string[]) => {
		const [weather, freezeStr] = args;

		if (!weather) {
			const state = getWorldState();
			Chat.SendMessageToPlayer(player, `Current weather: ${state.weather} (Frozen: ${state.frozen})`, 'system');
			Chat.SendMessageToPlayer(player, `Available: ${WEATHER_TYPES.join(', ')}`, 'system');
			Chat.SendMessageToPlayer(player, 'Usage: /setw [weather] [freeze (optional: true/false)]', 'system');
			return;
		}

		let freeze = true;
		if (freezeStr) {
			freeze = freezeStr.toLowerCase() === 'true' || freezeStr === '1';
		}

		if (setWeather(weather, freeze)) {
			Chat.SendMessageToAll(`Administrator set weather to ${weather.toUpperCase()} (Frozen: ${freeze})`, 'system');
		} else {
			Chat.SendMessageToPlayer(player, `Invalid weather! Available: ${WEATHER_TYPES.join(', ')}`, 'error');
		}
	},
	1
);

// Money Management Commands
Chat.RegisterCommand(
	'givemoney',
	async (player: PlayerMp, args: string[]) => {
		const [idStr, type, amountStr] = args;

		if (!idStr || !type || !amountStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /givemoney [id] [cash/bank] [amount]', 'system');
			return;
		}

		const targetId = parseInt(idStr);
		const amount = parseInt(amountStr);

		if (isNaN(targetId) || isNaN(amount)) {
			Chat.SendMessageToPlayer(player, 'Invalid ID or amount!', 'error');
			return;
		}

		if (type !== 'cash' && type !== 'bank') {
			Chat.SendMessageToPlayer(player, 'Type must be "cash" or "bank"!', 'error');
			return;
		}

		const targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}

		const playerData = await Core.GetPlayerData(targetPlayer);
		if (!playerData) {
			Chat.SendMessageToPlayer(player, 'Failed to load player data!', 'error');
			return;
		}

		if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

		playerData.money[type] += amount;
		await Core.SavePlayer(targetPlayer, playerData);

		Chat.SendMessageToPlayer(player, `Gave $${amount} ${type} to ${playerData.name} (ID: ${targetId})`, 'success');
		Chat.SendMessageToPlayer(targetPlayer, `You received $${amount} ${type} from an administrator`, 'success');
	},
	5
);

Chat.RegisterCommand(
	'setmoney',
	async (player: PlayerMp, args: string[]) => {
		const [idStr, type, amountStr] = args;

		if (!idStr || !type || !amountStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /setmoney [id] [cash/bank] [amount]', 'system');
			return;
		}

		const targetId = parseInt(idStr);
		const amount = parseInt(amountStr);

		if (isNaN(targetId) || isNaN(amount)) {
			Chat.SendMessageToPlayer(player, 'Invalid ID or amount!', 'error');
			return;
		}

		if (type !== 'cash' && type !== 'bank') {
			Chat.SendMessageToPlayer(player, 'Type must be "cash" or "bank"!', 'error');
			return;
		}

		const targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}

		const playerData = await Core.GetPlayerData(targetPlayer);
		if (!playerData) {
			Chat.SendMessageToPlayer(player, 'Failed to load player data!', 'error');
			return;
		}

		if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

		playerData.money[type] = amount;
		await Core.SavePlayer(targetPlayer, playerData);

		Chat.SendMessageToPlayer(player, `Set ${playerData.name}'s (ID: ${targetId}) ${type} to $${amount}`, 'success');
		Chat.SendMessageToPlayer(targetPlayer, `Your ${type} has been set to $${amount} by an administrator`, 'success');
	},
	5
);

Chat.RegisterCommand(
	'removemoney',
	async (player: PlayerMp, args: string[]) => {
		const [idStr, type, amountStr] = args;

		if (!idStr || !type || !amountStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /removemoney [id] [cash/bank] [amount]', 'system');
			return;
		}

		const targetId = parseInt(idStr);
		const amount = parseInt(amountStr);

		if (isNaN(targetId) || isNaN(amount)) {
			Chat.SendMessageToPlayer(player, 'Invalid ID or amount!', 'error');
			return;
		}

		if (type !== 'cash' && type !== 'bank') {
			Chat.SendMessageToPlayer(player, 'Type must be "cash" or "bank"!', 'error');
			return;
		}

		const targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}

		const playerData = await Core.GetPlayerData(targetPlayer);
		if (!playerData) {
			Chat.SendMessageToPlayer(player, 'Failed to load player data!', 'error');
			return;
		}

		if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

		playerData.money[type] -= amount;
		if (playerData.money[type] < 0) playerData.money[type] = 0;
		await Core.SavePlayer(targetPlayer, playerData);

		Chat.SendMessageToPlayer(player, `Removed $${amount} ${type} from ${playerData.name} (ID: ${targetId})`, 'success');
		Chat.SendMessageToPlayer(targetPlayer, `$${amount} ${type} was removed by an administrator`, 'error');
	},
	5
);

Chat.RegisterCommand(
	'resetcharacter',
	async (player: PlayerMp, args: string[]) => {
		let [idStr] = args;
		if (!idStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /resetcharacter [id]', 'system');
			return;
		}

		let targetId = parseInt(idStr);
		if (isNaN(targetId)) {
			Chat.SendMessageToPlayer(player, 'Invalid player ID!', 'error');
			return;
		}

		let targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}

		let playerData = await Core.GetPlayerData(targetPlayer);
		if (!playerData) {
			Chat.SendMessageToPlayer(player, 'Failed to load player data!', 'error');
			return;
		}

		playerData.character = {
			name: '',
			surname: '',
			age: 0,
			gender: '',
			height: 0,
			weight: 0,
			appearance: {}
		};

		await Core.SavePlayer(targetPlayer, playerData);
		await Core.SavePlayerToDatabase(targetPlayer);

		Chat.SendMessageToPlayer(player, `Reset character for player ${playerData.name} (ID: ${targetId})`, 'success');
		Chat.SendMessageToPlayer(targetPlayer, `Your character has been reset by an administrator.`, 'system');
		targetPlayer.kick('Character reset');
	},
	5
);

// Vehicle Fix Command
Chat.RegisterCommand(
	'fix',
	(player: PlayerMp) => {
		if (!player.vehicle) {
			Chat.SendMessageToPlayer(player, 'You must be in a vehicle to use this command!', 'error');
			return;
		}

		const vehicle = player.vehicle;

		// Repair vehicle
		vehicle.repair();

		// Set dirt level to 0 (client-side)
		player.call('client:setVehicleDirtLevel', [vehicle.id, 0]);

		Chat.SendMessageToPlayer(player, 'Vehicle repaired and cleaned!', 'success');
	},
	1
);

Chat.RegisterCommand(
	'tptoc',
	(player: PlayerMp, args: string[]) => {
		let [xStr, yStr, zStr] = args;
		if (!xStr || !yStr || !zStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /tptoc [x] [y] [z]', 'system');
			return;
		}

		let x = parseFloat(xStr);
		let y = parseFloat(yStr);
		let z = parseFloat(zStr);

		if (isNaN(x) || isNaN(y) || isNaN(z)) {
			Chat.SendMessageToPlayer(player, 'Invalid coordinates!', 'error');
			return;
		}

		player.position = new mp.Vector3(x, y, z);
	},
	1
);

//tptome
Chat.RegisterCommand(
	'tptome',
	(player: PlayerMp, args: string[]) => {
		let [targetIdStr] = args;
		if (!targetIdStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /tptome [playerId]', 'system');
			return;
		}

		let targetId = parseInt(targetIdStr);
		if (isNaN(targetId)) {
			Chat.SendMessageToPlayer(player, 'Invalid player ID!', 'error');
			return;
		}

		let targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}

		targetPlayer.position = player.position;

		//send message to both players in romanian
		Chat.SendMessageToPlayer(player, `Te-ai teleportat la jucatorul ${targetPlayer.name} (ID: ${targetId})`, 'admin');
		Chat.SendMessageToPlayer(targetPlayer, `Un administrator te-a teleportat la el.`, 'admin');
	},
	1
);

//respawn command
Chat.RegisterCommand(
	'respawn',
	(player: PlayerMp, args: string[]) => {
		let id = args[0];
		if (!id) return Chat.SendMessageToPlayer(player, 'Usage: /respawn [playerId]', 'system');

		let targetPlayer = Core.GetPlayerById(parseInt(id));
		if (!targetPlayer) return Chat.SendMessageToPlayer(player, `Player with ID ${id} not found!`, 'error');

		targetPlayer.spawn(new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z));
		targetPlayer.dimension = 0;
		Chat.SendMessageToPlayer(player, `Respawned player ${targetPlayer.name} (ID: ${id})`, 'admin');
		Chat.SendMessageToPlayer(targetPlayer, `You have been respawned by an administrator.`, 'admin');
	},
	1
);

//this but for sv side:
// Chat.RegisterCommand('aa2', () => {
//     //{x: 962.5969848632812, y: 46.04182052612305, z: 116.17607879638672, h: 0.48742958903312683}
//     mp.players.local.position = new mp.Vector3(962.5969848632812, 46.04182052612305, 116.17607879638672);
//     mp.players.local.heading = 0.48742958903312683;

//     mp.players.local.dimension
// }, 2)

Chat.RegisterCommand(
	'aa2',
	(player: PlayerMp) => {
		player.position = new mp.Vector3(962.5969848632812, 46.04182052612305, 116.17607879638672);
		player.heading = 0.48742958903312683;
		player.dimension = 1337;
	},
	1
);

//tpto
Chat.RegisterCommand(
	'tpto',
	(player: PlayerMp, args: string[]) => {
		let [targetIdStr] = args;
		if (!targetIdStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /tpto [playerId]', 'system');
			return;
		}

		let targetId = parseInt(targetIdStr);
		if (isNaN(targetId)) {
			Chat.SendMessageToPlayer(player, 'Invalid player ID!', 'error');
			return;
		}

		let targetPlayer = Core.GetPlayerById(targetId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Player with ID ${targetId} not found!`, 'error');
			return;
		}
		player.position = targetPlayer.position;

		//send message to both players in romanian
		Chat.SendMessageToPlayer(player, `Te-ai teleportat la jucatorul ${targetPlayer.name} (ID: ${targetId})`, 'admin');
	},
	1
);

//respawn

Chat.RegisterCommand(
	'blips',
	async (player: PlayerMp) => {
		try {
			const playersData: { [key: number]: any } = {};
			const promises: Promise<void>[] = [];

			mp.players.forEach((p) => {
				if (!mp.players.exists(p)) return;
				const promise = (async () => {
					try {
						const data = await Core.GetPlayerData(p);
						if (data) {
							let name = p.name;
							if (data.character && data.character.name) {
								name = `${data.character.name} ${data.character.surname}`;
							}
							playersData[p.id] = {
								id: data.id,
								name: name,
								pos: p.position
							};
						}
					} catch (err) {
						// ignore
					}
				})();
				promises.push(promise);
			});

			await Promise.all(promises);

			player.call('Admin:ToggleBlips', [playersData]);

			// Toggle blip updates for this admin
			toggleBlipUpdates(player);

			Chat.SendMessageToPlayer(player, 'Toggled blips.', 'system');
		} catch (error) {
			console.log(error);
			Chat.SendMessageToPlayer(player, 'An error occurred while toggling blips.', 'error');
		}
	},
	3
);

// Track which admins have blips active
const activeBlipAdmins = new Set<PlayerMp>();
let blipUpdateInterval: NodeJS.Timeout | null = null;

function toggleBlipUpdates(admin: PlayerMp) {
	if (activeBlipAdmins.has(admin)) {
		// Deactivate
		activeBlipAdmins.delete(admin);

		// If no more admins have blips active, stop the interval
		if (activeBlipAdmins.size === 0 && blipUpdateInterval) {
			clearInterval(blipUpdateInterval);
			blipUpdateInterval = null;
			console.log('[ADMIN] Stopped blip position updates');
		}
	} else {
		// Activate
		activeBlipAdmins.add(admin);

		// Start interval if not already running
		if (!blipUpdateInterval) {
			blipUpdateInterval = setInterval(updateBlipPositions, 500); // Update every 500ms
			console.log('[ADMIN] Started blip position updates');
		}
	}
}

function updateBlipPositions() {
	if (activeBlipAdmins.size === 0) return;

	// Collect all player positions
	const positions: { [key: number]: Vector3 } = {};

	mp.players.forEach((p) => {
		if (mp.players.exists(p)) {
			positions[p.id] = p.position;
		}
	});

	// Send to all admins with blips active
	activeBlipAdmins.forEach((admin) => {
		if (mp.players.exists(admin)) {
			admin.call('Admin:UpdateBlipPositions', [positions]);
		} else {
			// Admin disconnected, remove from set
			activeBlipAdmins.delete(admin);
		}
	});
}

// Clean up on player quit
mp.events.add('playerQuit', (player: PlayerMp) => {
	if (activeBlipAdmins.has(player)) {
		toggleBlipUpdates(player);
	}
});

// Godmode Command
Chat.RegisterCommand(
	'godmode',
	(player: PlayerMp) => {
		const currentGodmode = (player.getVariable('godmode') as boolean) || false;
		const newGodmode = !currentGodmode;

		player.setVariable('godmode', newGodmode);

		if (newGodmode) {
			player.health = 100;
			player.armour = 100;
		}

		player.call('client:setGodmode', [newGodmode]);

		Chat.SendMessageToPlayer(player, `Godmode ${newGodmode ? 'ENABLED' : 'DISABLED'}`, 'system');
	},
	3
);

// Save Position Command
import * as fs from 'fs';
import * as path from 'path';
import { Config } from '@shared/config';

mp.events.add('savePolyzone', (player: PlayerMp, polyzoneString: string, zoneName: string) => {
	try {
		const dir = path.join(__dirname, '../../saved_polyzones');
		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true });
		}
		const filePath = path.join(dir, `${zoneName}.ts`);
		fs.writeFileSync(filePath, polyzoneString, 'utf-8');
		Chat.SendMessageToPlayer(player, `Saved polyzone to ${zoneName}.ts`, 'success');
	} catch (e) {
		console.error(e);
		Chat.SendMessageToPlayer(player, `Failed to save polyzone: ${e}`, 'error');
	}
});

// --- Chest Admin ---

Chat.RegisterCommand(
	'chestadmin',
	async (player: PlayerMp) => {
		const data = await Core.GetPlayerData(player);
		if (!data || data.admin < 5) {
			return player.call('Notifications:Show', ['error', 'Acces Interzis', 'Nu ai acces la aceasta comanda.', 5000]);
		}

		// Fetch faction list to pass to the UI
		const Faction = (await import('@/database/models/Factions')).Faction;
		const factions = await Faction.findAll({ attributes: ['id', 'name'] });
		const facMap = factions.map((f: any) => ({ id: f.id, name: f.name }));

		player.call('client:chestadmin:openUI', [JSON.stringify(facMap)]);
	},
	5
);

Chat.RegisterCommand(
	'craftingadmin',
	async (player: PlayerMp) => {
		const data = await Core.GetPlayerData(player);
		if (!data || data.admin < 5) {
			return player.call('Notifications:Show', ['error', 'Acces Interzis', 'Nu ai acces la aceasta comanda.', 5000]);
		}

		mp.events.call('server:crafting:requestAdminData', player);
	},
	5
);

Chat.RegisterCommand(
	'savepos',
	async (player: PlayerMp, args: string[]) => {
		const [name] = args;

		if (!name) {
			Chat.SendMessageToPlayer(player, 'Usage: /savepos [name]', 'system');
			return;
		}

		// Get player position and heading
		const pos = player.position;
		const heading = player.heading;

		// Create position object
		const positionData = {
			name: name,
			x: pos.x,
			y: pos.y,
			z: pos.z,
			heading: heading,
			timestamp: new Date().toISOString()
		};

		// Define file path
		const fileName = `${name}.json`;
		const filePath = path.join(__dirname, '../../saved_positions', fileName);

		try {
			// Ensure directory exists
			const dir = path.dirname(filePath);
			if (!fs.existsSync(dir)) {
				fs.mkdirSync(dir, { recursive: true });
			}

			let positions: any[] = [];

			// Read existing file if it exists
			if (fs.existsSync(filePath)) {
				const fileContent = fs.readFileSync(filePath, 'utf-8');
				try {
					positions = JSON.parse(fileContent);
					if (!Array.isArray(positions)) {
						positions = [positions]; // Convert single object to array
					}
				} catch (parseError) {
					console.error(`Error parsing ${fileName}:`, parseError);
					positions = [];
				}
			}

			// Add new position
			positions.push(positionData);

			// Write back to file
			fs.writeFileSync(filePath, JSON.stringify(positions, null, 2), 'utf-8');

			Chat.SendMessageToPlayer(player, `Position saved to ${fileName} (Total: ${positions.length})`, 'success');
			console.log(
				`[SAVEPOS] ${player.name} saved position to ${fileName}: x=${pos.x.toFixed(2)}, y=${pos.y.toFixed(2)}, z=${pos.z.toFixed(
					2
				)}, heading=${heading.toFixed(2)}`
			);
		} catch (error) {
			console.error('[SAVEPOS] Error saving position:', error);
			Chat.SendMessageToPlayer(player, 'Error saving position!', 'error');
		}
	},
	5
);

// Outfit Management Commands
import { Outfits } from '../players/outfits';

Chat.RegisterCommand(
	'saveoutfit',
	async (player: PlayerMp, args: string[]) => {
		const [name] = args;

		if (!name) {
			Chat.SendMessageToPlayer(player, 'Usage: /saveoutfit [name]', 'system');
			return;
		}

		await Outfits.save(player, name);
	},
	5
);

Chat.RegisterCommand(
	'loadoutfit',
	async (player: PlayerMp, args: string[]) => {
		const [name] = args;

		if (!name) {
			Chat.SendMessageToPlayer(player, 'Usage: /loadoutfit [name]', 'system');
			return;
		}

		await Outfits.load(player, name);
	},
	5
);

Chat.RegisterCommand(
	'deleteoutfit',
	async (player: PlayerMp, args: string[]) => {
		const [name] = args;

		if (!name) {
			Chat.SendMessageToPlayer(player, 'Usage: /deleteoutfit [name]', 'system');
			return;
		}

		await Outfits.delete(player, name);
	},
	5
);

Chat.RegisterCommand(
	'unloadoutfit',
	async (player: PlayerMp) => {
		await Outfits.unload(player);
	},
	5
);
