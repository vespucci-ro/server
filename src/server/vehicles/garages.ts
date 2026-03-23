import { Garage } from '../database/models/Garages';
import { InventoryManager } from '../inventory';
import { OwnedVehicle } from '../database/models/OwnedVehicles';
import { ModifiedVehicle } from '../database/models/ModifiedVehicle';
import { Core } from '../core';
import { Config } from '../../shared/config';
import { getMaxGarageSlots, getActiveVipType } from '../utils/vip-utils';
import { Op } from 'sequelize';

import { Faction } from '../database/models/Factions';
import { hasCarKey } from './security';

const normalizeVehicleType = (value: any) => {
	const normalized = String(value || 'car').trim().toLowerCase();
	if (normalized === 'trailer') return 'trailers';
	return normalized;
};

const REMOTE_PARK_PRICE_PER_KM = 35;
const REMOTE_PARK_MIN_PRICE = 150;

const calculateRemoteParkCost = (distanceMeters: number): number => {
	const distanceKm = distanceMeters / 1000;
	const rawCost = Math.ceil(distanceKm * REMOTE_PARK_PRICE_PER_KM);
	return Math.max(REMOTE_PARK_MIN_PRICE, rawCost);
};

declare interface Vector3Mp {
	x: number;
	y: number;
	z: number;
}
interface GarageMp {
	id: number;
	name: string;
	type: string;
	position: { x: number; y: number; z: number };
	blipSprite: number;
	blipColor: number;
	blipScale: number;
}

export function isVehicleSpawned(plate: string, spawnedByRgscId?: string): boolean {
	const sanitizedPlate = plate.replace(/\s/g, '');
	const vehicles = mp.vehicles.toArray();
	return vehicles.some((v) => {
		const plateMatch = v.numberPlate.replace(/\s/g, '') === sanitizedPlate;
		if (!plateMatch) return false;
		if (spawnedByRgscId) return v.getVariable('spawnedByRgscId') === spawnedByRgscId;
		return true;
	});
}

export class GarageManager {
	private garages: GarageMp[] = [];

	constructor() {
		mp.events.addProc('Garage:GetGarages', () => this.getGarages());

		// Admin Events
		mp.events.add('GarageAdmin:OpenMenu', (player: PlayerMp) => {
			player.call('GarageAdmin:Open', [JSON.stringify(this.garages)]);
		});
		mp.events.add('GarageAdmin:SaveGarage', (player: PlayerMp, garageJson: string) => this.saveGarage(player, garageJson));
		mp.events.add('GarageAdmin:DeleteGarage', (player: PlayerMp, id: number) => this.deleteGarage(player, id));
		mp.events.add('GarageAdmin:RequestPos', (player: PlayerMp, field: string) => this.sendPlayerPos(player, field));

		// Garage Interaction Events
		mp.events.add('Garage:SpawnVehicle', (player: PlayerMp, vehicleId: any) => this.spawnVehicle(player, vehicleId));
		mp.events.add('Garage:StoreVehicle', (player: PlayerMp, vehicleId: any) => this.storeVehicle(player, vehicleId));
		mp.events.add('Garage:RequestStoreVehicle', (player: PlayerMp, vehicleId: any) => this.requestStoreVehicle(player, vehicleId));
		mp.events.add('Garage:ConfirmRemotePark', (player: PlayerMp, vehicleId: any) => this.confirmRemotePark(player, vehicleId));
		mp.events.add('Garage:ConfirmEmergencyRefuel', (player: PlayerMp, vehicleId: any, action: string) => this.confirmEmergencyRefuel(player, vehicleId, action));
		mp.events.add('Garage:ToggleFavorite', (player: PlayerMp, vehicleId: number) => this.toggleFavorite(player, vehicleId));
		mp.events.add('Garage:Enter', (player: PlayerMp, garageId: number) => this.enterGarage(player, garageId));
		mp.events.add('Garage:Refresh', (player: PlayerMp, garageId: number) => this.refreshGarage(player, garageId));
		mp.events.add('Garage:QuickSell', (player: PlayerMp, vehicleId: number) => this.quickSellVehicle(player, vehicleId));

		this.loadGarages();
	}

	private async enterGarage(player: PlayerMp, garageId: number) {
		// Find garage to ensure it exists and maybe filter by type
		const garage = this.garages.find((g) => g.id === garageId);
		if (!garage) return;

		try {
			const playerData = await Core.GetPlayerData(player);
			const maxSlots = playerData ? getMaxGarageSlots(playerData, garage.type) : Config.Tax.defaultGarageSlots.car;

			const targetTypes = garage.type === 'car' ? ['car', 'motorcycle'] : [garage.type];
			console.log(`[GARAGE] Player ${player.name} (RGSC: ${player.rgscId}) entering garage ${garage.id} (Type: ${garage.type}). Fetching vehicles of types: ${targetTypes}`);

			// Fetch owned vehicles for this player using rgscId
			const vehicles = await OwnedVehicle.findAll({
				where: {
					ownerRgscId: player.rgscId,
					type: { [Op.in]: targetTypes }
				},
				raw: true
			});

			console.log(`[GARAGE] Found ${vehicles.length} vehicles for player ${player.name}`);
			if (vehicles.length > 0) {
				console.log(`[GARAGE] Vehicle types found: ${Array.from(new Set(vehicles.map(v => (v as any).type))).join(', ')}`);
			}

			// Sort: non-suspended first, then suspended
			const sorted = (vehicles as any[]).sort((a: any, b: any) => {
				if (a.suspended && !b.suspended) return 1;
				if (!a.suspended && b.suspended) return -1;
				if (a.favorite && !b.favorite) return -1;
				if (!a.favorite && b.favorite) return 1;
				return 0;
			});

			// Limit to maxSlots
			const limited = sorted.slice(0, maxSlots);

			// OPTIMIZATION: Create a map of spawned vehicles by plate for O(1) lookup
			const spawnedVehiclesByPlate = new Map<string, VehicleMp>();
			mp.vehicles.forEach((worldVeh) => {
				spawnedVehiclesByPlate.set(worldVeh.numberPlate.replace(/\s/g, ''), worldVeh);
			});

			// Map to UI format — use live fuelLevel for spawned vehicles
			const uiVehicles = limited.map((v: any) => {
				const sanitizedPlate = v.plate.replace(/\s/g, '');
				const worldVeh = spawnedVehiclesByPlate.get(sanitizedPlate);
				const spawned = worldVeh !== undefined && worldVeh.getVariable('spawnedByRgscId') === player.rgscId;

				// If vehicle is spawned, read the live fuel variable instead of stale DB value
				let fuel = v.fuel ?? 100;
				if (worldVeh) {
					const liveFuel = worldVeh.getVariable('fuelLevel');
					if (typeof liveFuel === 'number') {
						fuel = liveFuel;
					}
				}

				return {
					id: v.id,
					model: v.model,
					name: v.name,
					type: v.type,
					plate: v.plate,
					parked: v.parked,
					spawned,
					fuel,
					vehPrice: v.vehPrice || 0,
					suspended: v.suspended || false,
					isFavorite: Boolean(v.favorite),
					canSell: v.canSell !== false,
					vehicleTag: v.vehicleTag || null,
					expireTimestamp: v.expireTimestamp || null,
					engineData: v.engine_data || {},
					taxAmount: Math.floor((v.vehPrice || 0) * Config.Tax.vehicleTaxRate)
				};
			});

			player.call('Garage:Open', [JSON.stringify(uiVehicles), maxSlots]);
		} catch (e) {
			console.error('Error fetching owned vehicles', e);
			player.call('Garage:Open', [JSON.stringify([]), Config.Tax.defaultGarageSlots.car]);
		}
	}

	private async refreshGarage(player: PlayerMp, garageId: number) {
		// Same logic as enterGarage but for refresh
		await this.enterGarage(player, garageId);
	}

	private async toggleFavorite(player: PlayerMp, vehicleId: number) {
		try {
			const numericVehicleId = Number(vehicleId);
			if (!Number.isFinite(numericVehicleId) || numericVehicleId <= 0) return;

			const vehicle = (await OwnedVehicle.findOne({
				where: {
					id: numericVehicleId,
					ownerRgscId: player.rgscId
				},
				raw: true
			})) as any;

			if (!vehicle) return;

			const newFavoriteState = !Boolean(vehicle.favorite);
			await OwnedVehicle.update({ favorite: newFavoriteState }, { where: { id: numericVehicleId, ownerRgscId: player.rgscId } });

			player.call('Garage:FavoriteToggled', [numericVehicleId, newFavoriteState]);
		} catch (e) {
			console.error('Toggle Favorite Error', e);
		}
	}

	private async loadGarages() {
		try {
			const data = await Garage.findAll({ raw: true });
			this.garages = data as unknown as GarageMp[];
			console.log(`Loaded ${this.garages.length} garages.`);
			this.updateClientGarages();
		} catch (error) {
			console.error('Failed to load garages', error);
		}
	}

	private updateClientGarages() {
		mp.players.call('Garage:UpdateGarages', [JSON.stringify(this.garages)]);
	}

	private async getGarages() {
		if (this.garages.length === 0) {
			await this.loadGarages();
		}
		return JSON.stringify(this.garages);
	}

	// Admin Methods
	private async saveGarage(player: PlayerMp, garageJson: string) {
		try {
			const data = JSON.parse(garageJson);
			data.type = normalizeVehicleType(data.type);

			// Validate data
			if (!data.name || !data.position) return;

			if (data.id === -1) {
				// Create
				await Garage.create({
					name: data.name,
					type: data.type || 'car',
					position: data.position,
					blipSprite: data.blipSprite,
					blipColor: data.blipColor,
					blipScale: data.blipScale
				});

				// Refresh list from DB to get ID and clean data
				await this.loadGarages();

				// Notify admin with updated list (or just refresh everyone)
				player.call('GarageAdmin:Open', [JSON.stringify(this.garages)]);
			} else {
				// Update
				await Garage.update(
					{
						name: data.name,
						type: data.type,
						position: data.position,
						blipSprite: data.blipSprite,
						blipColor: data.blipColor,
						blipScale: data.blipScale
					},
					{ where: { id: data.id } }
				);

				await this.loadGarages(); // Reload all to keep sync
				player.call('GarageAdmin:Open', [JSON.stringify(this.garages)]);
			}
		} catch (e) {
			console.error('Error saving garage', e);
		}
	}

	private async deleteGarage(player: PlayerMp, id: number) {
		try {
			await Garage.destroy({ where: { id } });
			await this.loadGarages();
			player.call('GarageAdmin:Open', [JSON.stringify(this.garages)]);
		} catch (e) {
			console.error('Error deleting garage', e);
		}
	}

	private sendPlayerPos(player: PlayerMp, field: string) {
		const pos = player.position;
		const heading = player.heading || 0;
		console.log(`Server: Sending pos to ${player.name} for ${field}: ${pos.x}, ${pos.y}, ${pos.z}`);
		player.call('GarageAdmin:ReceivePos', [field, pos.x, pos.y, pos.z, heading]);
	}

	private async spawnVehicle(player: PlayerMp, vehicleId: any) {
		try {
			let vehData: any = null;

			if (typeof vehicleId === 'string' && vehicleId.startsWith('FAC_')) {
				// FAC_factionId_index
				const parts = vehicleId.split('_');
				const factionId = parseInt(parts[1]);
				const vehicleIdx = parseInt(parts[2]);

				const faction = await Faction.findByPk(factionId);
				if (!faction) return;

				const vehicles = (faction as any).vehicles || [];
				if (vehicleIdx < 0 || vehicleIdx >= vehicles.length) return;

				vehData = vehicles[vehicleIdx];
			} else {
				vehData = (await OwnedVehicle.findOne({ where: { id: vehicleId } })) as any;
			}

			if (!vehData) return;

			// VIP Check
			if (vehData.vehicleTag === 'VIP') {
				const playerData = await Core.GetPlayerData(player);
				if (!playerData || !getActiveVipType(playerData)) {
					player.call('Notifications:Show', ['error', 'Eroare', 'Nu ai un grad de VIP']);
					return;
				}
			}

			if (isVehicleSpawned(vehData.plate, player.rgscId)) {
				player.call('Notifications:Show', ['error', 'Error', 'Vehiculul este deja spawnat!']);
				return;
			}

			// Check for 0 fuel level
			if (vehData.fuel != null && Math.round(vehData.fuel) <= 0) {
				player.call('Garage:ShowEmergencyRefuelModal', [vehicleId, 500, 'spawn']);
				return;
			}

			await this.spawnVehicleDirect(player, vehicleId, vehData);
		} catch (e) {
			console.error('Spawn Vehicle Error', e);
		}
	}

	private async spawnVehicleDirect(player: PlayerMp, vehicleId: any, vehData: any) {
		try {
			// Spawn logic
			const pos = player.position;
			const heading = player.heading || 0;
			const vehicle = mp.vehicles.new(mp.joaat(vehData.model), new mp.Vector3(pos.x + 2, pos.y, pos.z), {
				numberPlate: vehData.plate,
				heading: heading,
				color: [
					[255, 255],
					[255, 255]
				]
			});
			vehicle.controller = player;

			// Set Data
			if (vehData.id) vehicle.setVariable('ownedVehicleId', vehData.id);
			if (vehData.ownerRgscId) vehicle.setVariable('ownerRgscId', vehData.ownerRgscId);
			vehicle.setVariable('spawnedByRgscId', player.rgscId);

			// Set Faction ID if present (parsed from ID string)
			if (typeof vehicleId === 'string' && vehicleId.startsWith('FAC_')) {
				const parts = vehicleId.split('_');
				const fId = parseInt(parts[1]);
				vehicle.setVariable('factionId', fId);
			}

			vehicle.setVariable('fuelLevel', (vehData.fuel != null) ? Math.round(vehData.fuel) : 100);

			// Load Tuning
			const sanitizedPlate = vehData.plate.replace(/\s/g, '');
			const modVeh = await ModifiedVehicle.findOne({ where: { plate: sanitizedPlate } });
			if (modVeh && modVeh.tuning) {
				vehicle.setVariable('tuning', modVeh.tuning);
			}

			vehicle.setVariable('extra_mods', vehData.extra_mods || []);
			vehicle.setVariable('engine_data', vehData.engine_data || {});

			const fuelPercent = (vehData.fuel != null) ? Math.round(vehData.fuel) : 100;
			setTimeout(() => {
				if (mp.players.exists(player)) {
					player.putIntoVehicle(vehicle, 0);
					// Explicitly sync fuel to client — fuel:requestSync can race with playerEnterVehicle
					player.call('fuel:update', [fuelPercent, 60]);
				}
			}, 500);

			vehicle.setVariable('engine', false);
			vehicle.setVariable('engineState', false);

			// Give keys to owner for personal vehicles if they don't have one
			if (typeof vehicleId !== 'string' || !vehicleId.startsWith('FAC_')) {
				if (!hasCarKey(player, vehData.plate)) {
					InventoryManager.addItem(player, 'carkeys2', 1, {
						plate: vehData.plate
					});
				}
			}

			player.call('Garage:UpdateVehicleState', [vehicleId, true]);
			player.call('Notifications:Show', ['success', 'Garaj', 'Vehicul spawnat cu succes!']);
		} catch (e) {
			console.error('Spawn Vehicle Error', e);
		}
	}

	private async storeVehicle(player: PlayerMp, vehicleId: any) {
		try {
			// Player must be seated in the vehicle they want to park
			const worldVehicle = player.vehicle;
			if (!worldVehicle || !mp.vehicles.exists(worldVehicle)) {
				player.call('Notifications:Show', ['error', 'Error', 'Trebuie sa fii in vehicul pentru a-l parca!']);
				return;
			}

			await this.storeVehicleDirect(player, worldVehicle, vehicleId);
		} catch (e) {
			console.error('Store Vehicle Error', e);
		}
	}

	private async requestStoreVehicle(player: PlayerMp, vehicleId: any) {
		try {
			let vehData: any = null;
			const isFaction = typeof vehicleId === 'string' && vehicleId.startsWith('FAC_');

			if (isFaction) {
				vehData = await this.getFactionVehicleData(vehicleId);
			} else {
				vehData = (await OwnedVehicle.findOne({ where: { id: vehicleId } })) as any;
			}

			if (!vehData) return;

			// OPTIMIZATION: Use direct lookup if possible, or indexed search
			let targetVehicle: any = null;
			const sanitizedPlate = vehData.plate.replace(/\s/g, '');

			mp.vehicles.forEach((v) => {
				if (targetVehicle) return;
				const plateMatch = v.numberPlate && v.numberPlate.replace(/\s/g, '') === sanitizedPlate;
				if (plateMatch) {
					if (isFaction) {
						if (v.getVariable('spawnedByRgscId') === player.rgscId) {
							targetVehicle = v;
						}
					} else {
						targetVehicle = v;
					}
				}
			});

			if (!targetVehicle) {
				player.call('Notifications:Show', ['error', 'Error', 'Vehiculul nu este pe harta.']);
				return;
			}

			// Check for 0 fuel level
			const currentFuel = targetVehicle.getVariable('fuelLevel');
			if (typeof currentFuel === 'number' && Math.round(currentFuel) <= 0) {
				player.call('Garage:ShowEmergencyRefuelModal', [vehicleId, 500, 'park']);
				return;
			}

			// Check if player is inside it
			const worldVehicle = player.vehicle;
			if (
				worldVehicle &&
				mp.vehicles.exists(worldVehicle) &&
				worldVehicle.numberPlate.replace(/\s/g, '') === vehData.plate.replace(/\s/g, '')
			) {
				// Player is inside it, park it normally, no modal
				await this.storeVehicleDirect(player, worldVehicle, vehicleId);
				return;
			}

			// Player is NOT inside it. Calculate distance.
			const dist = player.dist(targetVehicle.position);
			const cost = calculateRemoteParkCost(dist);

			// Prompt client modal
			player.call('Garage:ShowRemoteParkModal', [vehicleId, cost]);
		} catch (e) {
			console.error('Request Store Vehicle Error', e);
		}
	}

	private async getFactionVehicleData(vehicleId: string) {
		const parts = vehicleId.split('_');
		const factionId = parseInt(parts[1]);
		const vehicleIdx = parseInt(parts[2]);

		const faction = await Faction.findByPk(factionId);
		if (!faction) return null;

		const vehicles = (faction as any).vehicles || [];
		if (vehicleIdx < 0 || vehicleIdx >= vehicles.length) return null;

		return vehicles[vehicleIdx];
	}

	private async confirmRemotePark(player: PlayerMp, vehicleId: any) {
		try {
			let vehData: any = null;
			const isFaction = typeof vehicleId === 'string' && vehicleId.startsWith('FAC_');

			if (isFaction) {
				vehData = await this.getFactionVehicleData(vehicleId);
			} else {
				vehData = (await OwnedVehicle.findOne({ where: { id: vehicleId } })) as any;
			}

			if (!vehData) return;

			let targetVehicle: any = null;
			const sanitizedPlate = vehData.plate.replace(/\s/g, '');
			mp.vehicles.forEach((v) => {
				if (targetVehicle) return;
				const plateMatch = v.numberPlate && v.numberPlate.replace(/\s/g, '') === sanitizedPlate;
				if (plateMatch) {
					if (isFaction) {
						if (v.getVariable('spawnedByRgscId') === player.rgscId) {
							targetVehicle = v;
						}
					} else {
						targetVehicle = v;
					}
				}
			});

			if (!targetVehicle) {
				player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul a fost deja despawnat sau nu este gasit.']);
				return;
			}

			const dist = player.dist(targetVehicle.position);
			const cost = calculateRemoteParkCost(dist);

			// Take money
			const playerData = await Core.GetPlayerData(player);
			if (!playerData || !playerData.money) return;

			if (playerData.money.cash >= cost) {
				playerData.money.cash -= cost;
			} else if (playerData.money.bank >= cost) {
				playerData.money.bank -= cost;
			} else {
				player.call('Notifications:Show', ['error', 'Eroare', `Nu ai suficienti bani (costa $${cost}).`]);
				return;
			}

			await Core.SavePlayer(player, playerData);
			await Core.SavePlayerToDatabase(player);

			// Store it
			await this.storeVehicleDirect(player, targetVehicle, vehicleId);
			player.call('Notifications:Show', ['success', 'Garaj', `Ai platit $${cost} pentru a parca vehiculul de la distanta.`]);
		} catch (e) {
			console.error('Confirm Remote Park Error', e);
		}
	}

	private async confirmEmergencyRefuel(player: PlayerMp, vehicleId: any, action: string) {
		try {
			let vehData: any = null;

			if (typeof vehicleId === 'string' && vehicleId.startsWith('FAC_')) {
				const parts = vehicleId.split('_');
				const factionId = parseInt(parts[1]);
				const vehicleIdx = parseInt(parts[2]);
				const faction = (await Faction.findByPk(factionId)) as any;
				if (!faction) return;
				vehData = faction.vehicles[vehicleIdx];
			} else {
				vehData = (await OwnedVehicle.findOne({ where: { id: vehicleId } })) as any;
			}

			if (!vehData) return;

			const cost = 500;

			// Take money
			const playerData = await Core.GetPlayerData(player);
			if (!playerData || !playerData.money) return;

			if (playerData.money.cash >= cost) {
				playerData.money.cash -= cost;
			} else if (playerData.money.bank >= cost) {
				playerData.money.bank -= cost;
			} else {
				player.call('Notifications:Show', ['error', 'Eroare', `Nu ai suficienti bani (costa $${cost}).`]);
				return;
			}

			await Core.SavePlayer(player, playerData);
			await Core.SavePlayerToDatabase(player);

			// Update fuel in DB
			if (typeof vehicleId !== 'string' || !vehicleId.startsWith('FAC_')) {
				const sanitizedPlate = vehData.plate.replace(/\s/g, '');
				await OwnedVehicle.update({ fuel: 20 }, { where: { plate: sanitizedPlate } });
				vehData.fuel = 20;
			} else {
				// Faction vehicles handle fuel differently usually, but let's update vehData locally for spawning
				vehData.fuel = 20;
			}

			if (action === 'spawn') {
				await this.spawnVehicleDirect(player, vehicleId, vehData);
				player.call('Notifications:Show', ['success', 'Garaj', `Ai platit $${cost} pentru alimentarea de urgenta si spawnarea vehiculului.`]);
			} else {
				// action === 'park'
				let targetVehicle: any = null;
				mp.vehicles.forEach((v) => {
					if (v.numberPlate && v.numberPlate.replace(/\s/g, '') === vehData.plate.replace(/\s/g, '')) {
						targetVehicle = v;
					}
				});

				if (!targetVehicle) {
					player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul a fost deja despawnat sau nu este gasit.']);
					return;
				}

				// Store it
				await this.storeVehicleDirect(player, targetVehicle, vehicleId, true);
				player.call('Notifications:Show', ['success', 'Garaj', `Ai platit $${cost} pentru alimentarea de urgenta.`]);
			}
		} catch (e) {
			console.error('Confirm Emergency Refuel Error', e);
		}
	}

	private async storeVehicleDirect(player: PlayerMp, worldVehicle: VehicleMp, vehicleId: any, skipFuelUpdate: boolean = false) {
		try {
			const plate = worldVehicle.numberPlate;

			if (!skipFuelUpdate) {
				// Save fuel level to DB before destroying
				const currentFuel = worldVehicle.getVariable('fuelLevel');
				if (typeof currentFuel === 'number') {
					const sanitizedPlate = plate.replace(/\s/g, '');
					const isFaction = typeof vehicleId === 'string' && vehicleId.startsWith('FAC_');

					if (!isFaction) {
						await OwnedVehicle.update({ fuel: Math.round(currentFuel) }, { where: { plate: sanitizedPlate } });
					}
				}
			}

			// Remove keys for this plate from player's inventory
			const inventory = InventoryManager.getPlayerInventory(player);
			if (inventory && inventory.items) {
				const keyIndex = inventory.items.findIndex((item: any) =>
					item &&
					item.name === 'carkeys2' &&
					item.metadata &&
					item.metadata.plate === plate
				);

				if (keyIndex !== -1) {
					inventory.items[keyIndex] = null;
					await InventoryManager.updatePlayerInventory(player, inventory);
				}
			}

			worldVehicle.destroy();
			player.call('Garage:UpdateVehicleState', [vehicleId, false]);
			player.call('Notifications:Show', ['success', 'Garaj', 'Vehicul parcat cu succes!']);
		} catch (e) {
			console.error('Store Vehicle Direct Error', e);
		}
	}

	private async quickSellVehicle(player: PlayerMp, vehicleId: number) {
		try {
			const vehicle = await OwnedVehicle.findOne({
				where: { id: Number(vehicleId), ownerRgscId: player.rgscId }
			}) as any;

			if (!vehicle) {
				player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul nu a fost gasit!']);
				return;
			}

			// Check if vehicle can be sold
			if (vehicle.canSell === false) {
				player.call('Notifications:Show', ['error', 'Eroare', 'Acest vehicul nu poate fi vandut!']);
				return;
			}

			// Check if vehicle is currently spawned
			if (isVehicleSpawned(vehicle.plate)) {
				player.call('Notifications:Show', ['error', 'Eroare', 'Nu poti vinde un vehicul care este scos din garaj!']);
				return;
			}

			const vehPrice = Number(vehicle.vehPrice || 0);
			const sellPrice = Math.floor(vehPrice * Config.Tax.quickSellRate);

			// Add money to player
			const playerData = await Core.GetPlayerData(player);
			if (!playerData) {
				player.call('Notifications:Show', ['error', 'Eroare', 'Nu s-au putut incarca datele jucatorului!']);
				return;
			}

			if (!playerData.money) playerData.money = { cash: 0, bank: 0 };
			playerData.money.bank += sellPrice;

			await Core.SavePlayer(player, playerData);
			await Core.SavePlayerToDatabase(player);

			// Delete vehicle
			await vehicle.destroy();
			player.call('Garage:RefreshAfterPurchase');

			player.call('Notifications:Show', ['success', 'Vanzare Rapida', `Ai vandut ${vehicle.name} pentru $${sellPrice.toLocaleString()}!`]);
			console.log(`[GARAGE] Player ${player.name} quick-sold vehicle ${vehicle.name} (${vehicle.plate}) for $${sellPrice}`);
		} catch (e) {
			console.error('Quick Sell Error', e);
			player.call('Notifications:Show', ['error', 'Eroare', 'A aparut o eroare la vanzare!']);
		}
	}
}

new GarageManager();

