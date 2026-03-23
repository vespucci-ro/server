import { Core } from '../core';
import { OwnedVehicle } from '../database/models/OwnedVehicles';
import { ModifiedVehicle } from '../database/models/ModifiedVehicle';
import { InventoryManager } from '../inventory/manager';

const VALET_FEE = 500;
const valetPedBySocialClub = new Map<string, number>();

const cleanupValetPed = (socialClub: string) => {
	const pedId = valetPedBySocialClub.get(socialClub);
	if (!pedId) return;

	let ped: PedMp | null = null;
	try {
		ped = (mp.peds as any).atRemoteId ? (mp.peds as any).atRemoteId(pedId) : null;
	} catch (e) {
		// ignore
	}
	if (!ped) {
		try {
			ped = mp.peds.at(pedId);
		} catch (e) {
			// ignore
		}
	}

	try {
		if (ped && mp.peds.exists(ped)) ped.destroy();
	} catch (e) {
		// ignore
	}

	valetPedBySocialClub.delete(socialClub);
};

const isVehicleSpawned = (plate: string): boolean => {
	const sanitizedPlate = plate.replace(/\s/g, '');
	const vehicles = mp.vehicles.toArray();
	return vehicles.some((v) => v.numberPlate.replace(/\s/g, '') === sanitizedPlate);
};

const spawnOwnedVehicle = async (
	player: PlayerMp,
	vehicleId: number,
	offset = { x: 4, y: 2, z: 0 },
	spawnPos?: { x: number; y: number; z: number }
) => {
	const vehData = (await OwnedVehicle.findOne({ where: { id: vehicleId } })) as any;
	if (!vehData) return { success: false, message: 'Vehicle not found' };

	if (isVehicleSpawned(vehData.plate)) {
		return { success: false, message: 'Vehicle already spawned' };
	}

	const basePos = spawnPos || player.position;
	const vehicle = mp.vehicles.new(mp.joaat(vehData.model), new mp.Vector3(basePos.x + offset.x, basePos.y + offset.y, basePos.z + offset.z), {
		numberPlate: vehData.plate,
		color: [[255, 255], [255, 255]],
		heading: player.heading,
		dimension: player.dimension,
	});
	vehicle.controller = player;

	vehicle.setVariable('ownedVehicleId', vehData.id);
	vehicle.setVariable('fuelLevel', vehData.fuel !== undefined ? Math.round(vehData.fuel) : 100);

	const sanitizedPlate = vehData.plate.replace(/\s/g, '');
	const modVeh = await ModifiedVehicle.findOne({ where: { plate: sanitizedPlate } });
	if (modVeh && modVeh.tuning) {
		vehicle.setVariable('tuning', modVeh.tuning);
	}

	vehicle.setVariable('extra_mods', vehData.extra_mods || []);
	vehicle.setVariable('engine_data', vehData.engine_data || {});

	vehicle.setVariable('engine', false);
	vehicle.setVariable('engineState', false);

	const inv = InventoryManager.getPlayerInventory(player);
	let hasKey = false;
	if (inv && inv.items) {
		hasKey = inv.items.some((i: any) => i && i.name === 'carkeys2' && i.metadata && i.metadata.plate === vehData.plate);
	}

	if (!hasKey) {
		await InventoryManager.addItem(player, 'carkeys2', 1, {
			plate: vehData.plate,
			description: `Cheie pentru ${vehData.plate}`,
		});
	}

	return { success: true, vehicle };
};

mp.events.addProc('phone:garage:getVehicles', async (player: PlayerMp) => {
	try {
		const vehicles = await OwnedVehicle.findAll({
			where: {
				ownerRgscId: player.rgscId,
				type: 'car',
			},
			raw: true,
		});

		const uiVehicles = vehicles.map((v: any) => ({
			id: v.id,
			name: v.name,
			model: v.model,
			plate: v.plate,
			parked: v.parked,
			spawned: isVehicleSpawned(v.plate),
		}));

		return JSON.stringify({ success: true, vehicles: uiVehicles, valetFee: VALET_FEE });
	} catch (e) {
		console.error('[PHONE GARAGE] getVehicles error', e);
		return JSON.stringify({ success: false, vehicles: [], valetFee: VALET_FEE });
	}
});

mp.events.addProc('phone:garage:spawnVehicle', async (player: PlayerMp, vehicleId: number, spawnPosJson?: string) => {
	try {
		const spawnPos = spawnPosJson ? JSON.parse(spawnPosJson) : null;
		const result = await spawnOwnedVehicle(player, vehicleId, { x: 0, y: 0, z: 0 }, spawnPos || undefined);
		if (!result.success) return JSON.stringify(result);
		return JSON.stringify({ success: true });
	} catch (e) {
		console.error('[PHONE GARAGE] spawnVehicle error', e);
		return JSON.stringify({ success: false, message: 'Failed to spawn vehicle' });
	}
});

mp.events.addProc('phone:garage:valet', async (player: PlayerMp, vehicleId: number, spawnPosJson?: string) => {
	try {
		cleanupValetPed(player.socialClub);

		const data = await Core.GetPlayerData(player);
		if (!data) return JSON.stringify({ success: false, message: 'Player not found' });
		if (!data.money) data.money = { cash: 0, bank: 0 };
		if (data.money.bank < VALET_FEE) {
			return JSON.stringify({ success: false, message: 'Insufficient bank balance' });
		}

		data.money.bank -= VALET_FEE;
		await Core.SavePlayer(player, data);
		await Core.SavePlayerToDatabase(player);

		const spawnPos = spawnPosJson ? JSON.parse(spawnPosJson) : null;
		const result = await spawnOwnedVehicle(player, vehicleId, { x: 0, y: 0, z: 0 }, spawnPos || undefined);
		if (!result.success || !result.vehicle) return JSON.stringify(result);

		const target = player.position;
		const driverModel = mp.joaat('s_m_y_devinsec_01');
		const ped = mp.peds.new(driverModel, result.vehicle.position, {
			heading: player.heading,
			dimension: player.dimension,
			dynamic: true,
			invincible: true,
		});
		valetPedBySocialClub.set(player.socialClub, ped.id);
		setTimeout(() => {
			if (valetPedBySocialClub.get(player.socialClub) === ped.id) {
				cleanupValetPed(player.socialClub);
			}
		}, 180000);
		player.call('phone:valet:drive', [result.vehicle.id, ped.id, JSON.stringify({ x: target.x, y: target.y, z: target.z })]);

		return JSON.stringify({ success: true, bank: data.money.bank });
	} catch (e) {
		console.error('[PHONE GARAGE] valet error', e);
		return JSON.stringify({ success: false, message: 'Valet failed' });
	}
});

mp.events.add('phone:valet:cleanup', (_player: PlayerMp, pedId: number) => {
	try {
		const player = _player;
		if (player && player.socialClub) {
			const trackedId = valetPedBySocialClub.get(player.socialClub);
			if (trackedId && Number(trackedId) === Number(pedId)) {
				cleanupValetPed(player.socialClub);
				return;
			}
		}

		let ped: PedMp | null = null;
		try {
			ped = (mp.peds as any).atRemoteId ? (mp.peds as any).atRemoteId(pedId) : null;
		} catch (e) {
			// ignore
		}
		if (!ped) {
			try {
				ped = mp.peds.at(pedId);
			} catch (e) {
				// ignore
			}
		}
		if (ped && mp.peds.exists(ped)) ped.destroy();
	} catch (e) {
		// ignore
	}
});

mp.events.add('playerQuit', (player: PlayerMp) => {
	cleanupValetPed(player.socialClub);
});
