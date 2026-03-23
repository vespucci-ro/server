import { NUI } from '@/nui/browser';
import { Chat } from '@/nui/chat';
import { PlayerData } from '@/players/data';
import { doorModels } from './doorTypes';
import { Core } from '@/core';
import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';

let closestDoor: any = null;
let allDbDoors: any[] = [];
let createDoorPromise: ((val: boolean) => void) | null = null;

function getDistance3D(pos1: Vector3, pos2: Vector3) {
	return Math.sqrt((pos1.x - pos2.x) ** 2 + (pos1.y - pos2.y) ** 2 + (pos1.z - pos2.z) ** 2);
}

function isDoorCreated(door: any) {
	return allDbDoors.some(
		(dbDoor) =>
			Math.abs(dbDoor.position.x - door.position.x) < 0.1 &&
			Math.abs(dbDoor.position.y - door.position.y) < 0.1 &&
			Math.abs(dbDoor.position.z - door.position.z) < 0.1
	);
}

function getDoor(door: any) {
	return allDbDoors.find(
		(dbDoor) =>
			Math.abs(dbDoor.position.x - door.position.x) < 0.1 &&
			Math.abs(dbDoor.position.y - door.position.y) < 0.1 &&
			Math.abs(dbDoor.position.z - door.position.z) < 0.1
	);
}

// function getDoorState is removed as it's no longer used
// Create a test function

export function CreateDoor(): Promise<boolean> {
	return new Promise((resolve) => {
		if (!closestDoor) {
			mp.gui.chat.push('!{red}Nu ești lângă nicio ușă!');
			return resolve(false);
		}
		if (isDoorCreated(closestDoor)) {
			mp.gui.chat.push('!{red}Această ușă este deja creată!');
			return resolve(false);
		}

		createDoorPromise = resolve;
		NUI.call('doorCreateShow');
		NUI.SetFocus(true, true);
	});
}

mp.events.add('doorCreateResponse', async (success: boolean, name?: string, factionOrJob?: string) => {
	mp.console.logInfo(`[DOORS] Received doorCreateResponse: success=${success}, name=${name}, factionOrJob=${factionOrJob}`);
	NUI.SetFocus(false, false);
	if (!success || !createDoorPromise) {
		mp.console.logInfo(`[DOORS] Door creation cancelled or promise missing (promise: ${!!createDoorPromise})`);
		if (createDoorPromise) createDoorPromise(false);
		createDoorPromise = null;
		return;
	}

	if (!closestDoor) {
		mp.console.logError('[DOORS] No closest door found when submitting creation!');
		createDoorPromise(false);
		createDoorPromise = null;
		return;
	}

	mp.console.logInfo(
		`[DOORS] Sending door creation request to server for door at ${closestDoor.position.x}, ${closestDoor.position.y}, ${closestDoor.position.z}`
	);

	const result = await mp.events.callRemoteProc(
		'door:create',
		JSON.stringify({
			name,
			factionOrJob,
			position: { x: closestDoor.position.x, y: closestDoor.position.y, z: closestDoor.position.z },
			model: closestDoor.model
		})
	);

	if (result) {
		mp.console.logInfo(`[DOORS] Server confirmed door creation for "${name}"`);
		mp.gui.chat.push('!{green}Ușa a fost creată cu succes!');
		createDoorPromise(true);
	} else {
		mp.console.logError(`[DOORS] Server rejected door creation for "${name}"`);
		mp.gui.chat.push('!{red}Eroare la crearea ușii!');
		createDoorPromise(false);
	}
	createDoorPromise = null;
});

// Run a light check every 500ms
setInterval(() => {
	const playerPos = mp.players.local.position;
	closestDoor = null;

	doorModels.forEach((door: any) => {
		const object = mp.game.object.getClosestObjectOfType(
			playerPos.x,
			playerPos.y,
			playerPos.z,
			0.6, // Increased search radius slightly
			mp.game.joaat(door.model),
			false,
			false,
			false
		);
		if (object) {
			closestDoor = {
				handle: object,
				position: mp.game.entity.getCoords(object, false),
				model: door.model
			};
		}
	});

	// Handle freezing for all doors in range
	allDbDoors.forEach((dbDoor) => {
		const dist = getDistance3D(playerPos, dbDoor.position as Vector3);
		if (dist < 50) {
			const object = mp.game.object.getClosestObjectOfType(
				dbDoor.position.x,
				dbDoor.position.y,
				dbDoor.position.z,
				1.0,
				mp.game.joaat(dbDoor.model),
				false,
				false,
				false
			);
			if (object) {
				// state 0 = locked (frozen), state 1 = unlocked (unfrozen)
				mp.game.entity.freezePosition(object, dbDoor.state === 0);
			}
		}
	});
}, 500);

mp.events.add('render', () => {
	if (!closestDoor) return;
	if (PlayerData.admin > 0) {
		if (isDoorCreated(closestDoor)) {
			const door = getDoor(closestDoor);
			const unlockedIcon = 'https://png.pngtree.com/png-clipart/20221009/ourmid/pngtree-open-lock-3d-icon-render-png-image_6293687.png';
			const lockedIcon = 'https://cdn-icons-png.flaticon.com/512/10473/10473528.png';
			Core.Show3DImage(
				door.state === 1 ? unlockedIcon : lockedIcon,
				door.state === 1 ? 0.2 : 0.1,
				new mp.Vector3(closestDoor.position.x, closestDoor.position.y, closestDoor.position.z)
			);
		} else {
			Core.Show3DImage(
				'https://cdn3d.iconscout.com/3d/premium/thumb/door-3d-icon-png-download-9694141.png',
				0.4,
				new mp.Vector3(closestDoor.position.x, closestDoor.position.y, closestDoor.position.z)
			);
		}
	}
});

mp.events.add('Core:PlayerReady', async () => {
	allDbDoors = await mp.events.callRemoteProc('getAllDoors');
});

mp.events.add('doors:update', (updatedDoors: any[]) => {
	allDbDoors = updatedDoors;
});

Chat.RegisterCommand(
	'door',
	async (args: string[]) => {
		if (args[0] === 'create') {
			if (PlayerData.admin < 4) return mp.gui.chat.push('!{red}Nu ai permisiunea!');
			await CreateDoor();
		} else if (args[0] === 'toggle') {
			if (!closestDoor) return mp.gui.chat.push('!{red}Nu ești lângă nicio ușă!');
			const door = getDoor(closestDoor);
			if (!door) return mp.gui.chat.push('!{red}Această ușă nu este înregistrată!');

			// Placeholder faction/job check
			// if (PlayerData.faction !== door.factionOrJob && PlayerData.job !== door.factionOrJob && PlayerData.admin < 4) {
			//     return mp.gui.chat.push('!{red}Nu ai cheia acestei uși!');
			// }
		} else if (args[0] === 'admin') {
			if (PlayerData.admin < 4) return mp.gui.chat.push('!{red}Nu ai permisiunea!');
			const doorsData = await mp.events.callRemoteProc('doorAdmin:getAll');
			NUI.call('doorAdmin:show', doorsData);
			NUI.SetFocus(true, true);
		}
	},
	0 // Changed to 1 to allow toggle for players, will check permission inside
);

// Door Admin Event Handlers
mp.events.add('doorAdmin:close', () => {
	NUI.SetFocus(false, false);
});

mp.events.add('doorAdmin:update', async (doorId: number, name: string, factionOrJob: string) => {
	const success = await mp.events.callRemoteProc('doorAdmin:update', doorId, name, factionOrJob);
	if (success) {
		const doorsData = await mp.events.callRemoteProc('doorAdmin:getAll');
		NUI.call('doorAdmin:updateData', doorsData);
	}
});

mp.events.add('doorAdmin:toggle', async (doorId: number) => {
	const success = await mp.events.callRemoteProc('door:toggle', doorId);
	if (success) {
		const doorsData = await mp.events.callRemoteProc('doorAdmin:getAll');
		NUI.call('doorAdmin:updateData', doorsData);
	}
});

mp.events.add('doorAdmin:delete', async (doorId: number) => {
	const success = await mp.events.callRemoteProc('doorAdmin:delete', doorId);
	if (success) {
		const doorsData = await mp.events.callRemoteProc('doorAdmin:getAll');
		NUI.call('doorAdmin:updateData', doorsData);
	}
});

mp.events.add('doorAdmin:teleport', (doorId: number) => {
	const door = allDbDoors.find((d) => d.id === doorId);
	if (door) {
		mp.players.local.position = new mp.Vector3(door.position.x, door.position.y, door.position.z);
		mp.gui.chat.push('!{green}Teleportat la ușă!');
	}
});

Keybinds.register(
	'Door Toggle',
	true,
	async () => {
		if (!closestDoor) return;
		const door = getDoor(closestDoor);
		if (!door) return;

		const success = await mp.events.callRemoteProc('door:toggle', door.id);
		if (!success) {
			mp.gui.chat.push('!{red}Nu ai cheia acestei uși!');
		}
	},
	Key.LEFT_ALT
);
