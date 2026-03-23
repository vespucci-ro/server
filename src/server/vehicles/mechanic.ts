import { OwnedVehicle } from '../database/models/OwnedVehicles';

export interface Mod {
	id: string;
	name: string;
	price: number;
	img?: string;
	bg?: string;
	color?: string;
	level?: number;
	maxLevel?: number;
}

export const ERROR_CODES: Record<string, { name: string; price: number; desc: string }> = {
	P0300: { name: 'Rateu Motor Aleatoriu', price: 1200, desc: 'Bujii uzate sau bobine de inducție defecte detectate.' },
	P0101: { name: 'Eroare Senzor Debitmetru (MAF)', price: 850, desc: 'Senzorul de debit de aer raportează date nevalide.' },
	P0171: { name: 'Senzor Oxigen (Amestec Sărac)', price: 900, desc: 'Sistemul de alimentare raportează amestec sărac (Banc 1).' },
	P0113: { name: 'Senzor Temp. Aer Admisie (IAT)', price: 450, desc: 'Tensiune ridicată circuit senzor IAT.' },
	P0420: { name: 'Eficiență Scăzută Catalizator', price: 3500, desc: 'Eficiența sistemului catalitic este sub pragul minim.' },
	P0507: { name: 'Defecțiune Supapă IAC', price: 600, desc: 'RPM mai mare decât cel așteptat (Idle Air Control).' },
	P0121: { name: 'Senzor Poziție Clapetă (TPS)', price: 750, desc: 'Problemă de performanță a senzorului TPS.' },
	P0340: { name: 'Senzor Poziție Ax cu Came (CMP)', price: 1100, desc: 'Defecțiune circuit senzor CMP.' },
	P2101: { name: 'Motor Actuator Clapetă', price: 1800, desc: 'Eroare performanță control electronic clapetă.' },
	P0117: { name: 'Senzor Temp. Lichid Răcire (ECT)', price: 400, desc: 'Tensiune scăzută circuit senzor ECT.' }
};

export const MAINTENANCE_ITEMS = [
	{ id: 'oil_change', name: 'Ulei Sintetic Premium', price: 500, type: 'oil' },
	{ id: 'brake_pads', name: 'Plăcuțe Frână Ceramice', price: 1200, type: 'brakes' },
	{ id: 'engine_rebuild', name: 'Revizie Motor (Premium)', price: 8500, type: 'engine' },
	{ id: 'trans_service', name: 'Revizie Transmisie', price: 4500, type: 'trans' }
];

export class MechanicSystem {
	constructor() {
		this.initEvents();
	}

	private initEvents() {
		mp.events.add('mechanic:openTablet', this.handleOpenTablet.bind(this));
		mp.events.add('mechanic:saveStockHandling', this.handleSaveStockHandling.bind(this));
		mp.events.add('mechanic:applyTuning', this.handleApplyTuning.bind(this));
		mp.events.add('mechanic:purchaseModule', this.handlePurchaseModule.bind(this));
		mp.events.add('mechanic:recordCrash', this.handleRecordCrash.bind(this));
		mp.events.add('mechanic:saveDynoResult', this.handleSaveDynoResult.bind(this));
		mp.events.add('mechanic:installMod', this.handleInstallMod.bind(this));
		mp.events.add('mechanic:updateWear', this.handleUpdateWear.bind(this));
		mp.events.add('mechanic:fixError', this.handleFixError.bind(this));
		mp.events.add('mechanic:maintain', this.handleMaintain.bind(this));
		mp.events.add('mechanic:triggerError', this.handleTriggerError.bind(this));
	}

	private async handleUpdateWear(player: PlayerMp, wearJson: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		try {
			const updates = JSON.parse(wearJson); // { engine?: -1, trans?: -1, brakes?: 5 } (brakes added to mileage)
			let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));

			if (updates.engine) {
				engineData.engineHealth = (engineData.engineHealth || 1000) + updates.engine;
				if (engineData.engineHealth <= 0) engineData.engineHealth = 1000;
			}
			if (updates.trans) {
				engineData.transmissionHealth = (engineData.transmissionHealth || 1000) + updates.trans;
				if (engineData.transmissionHealth <= 0) engineData.transmissionHealth = 1000;
			}
			if (updates.brakes) {
				engineData.mileageSinceLastBrakingPadsChange = (engineData.mileageSinceLastBrakingPadsChange || 0) + updates.brakes;
			}

			// Persistence
			await ownedVehicle.update({ engine_data: engineData });
			// Sync to all clients in streaming range
			player.vehicle.setVariable('engine_data', engineData);
		} catch (e) {
			console.error('[Mechanic] Error updating wear:', e);
		}
	}

	/**
	 * 1. Check if we have stock handling.
	 * If not, ask client to send it via `getHandling`.
	 */
	private async handleOpenTablet(player: PlayerMp, item: any) {
		if (!player.vehicle) return;

		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return player.call('Notifications:Show', ['error', 'Eroare', 'Acesta nu este un vehicul personal.']);

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));

		// Check if we need to capture stock handling first
		if (!engineData.stockHandling) {
			console.log(`[Mechanic] Vehicle ${dbId} has no stock handling. Requesting from client...`);
			player.call('mechanic:client:fetchStockHandling');
			return; // Stop here, wait for client to respond with data, then reopen UI
		}

		// Get unlocked modules from item metadata
		const unlockedModules = item.metadata && item.metadata.modules ? item.metadata.modules : [];

		// Prepare UI Data
		const vehicleInfo = {
			name: `${ownedVehicle.getDataValue('model')} (${ownedVehicle.getDataValue('plate')})`,
			vin: engineData.vin || 'N/A',
			engine: engineData,
			activeErrors: engineData.errors || [], // Example: ['P0300', 'P0101']
			errorLibrary: ERROR_CODES,
			maintenanceLibrary: MAINTENANCE_ITEMS,
			currentTuning: engineData.tuningState || { preset: 'stock', modifiers: {} },
			unlockedModules: unlockedModules,
			itemId: item.id,
			crashHistory: engineData.crashHistory || [],
			dynoResults: engineData.dynoResults || [],
			serviceHistory: engineData.serviceHistory || [],
			mods: [
				{
					id: 'airride',
					name: 'Air Ride Suspension Kit',
					price: 25000,
					alreadyInstalled: !!engineData.hasAirRide,
					image: 'https://cdn.discordapp.com/attachments/1113038318854471690/1149405671141154846/airride.png'
				}
			]
		};

		player.call('mechanic:showUI', [JSON.stringify(vehicleInfo)]);
	}

	private async handleInstallMod(player: PlayerMp, modId: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));

		if (modId === 'airride') {
			// Check funds (assuming price is static for now or passed)
			// For simplicity, we'll just install it if called.
			// In a real scenario, you'd check CORE money.

			engineData.hasAirRide = true;

			if (!engineData.serviceHistory) {
				engineData.serviceHistory = [];
			}
			engineData.serviceHistory.unshift({
				type: 'Codare',
				name: 'Kit suspensie Air Ride',
				date: Date.now(),
				cost: 25000
			});

			await ownedVehicle.update({ engine_data: engineData });
			player.vehicle.setVariable('engine_data', engineData);

			player.call('Notifications:Show', [
				'success',
				'Instalare Completă',
				'Kit suspensie Air Ride instalat. Folosește /airride pentru control.'
			]);
		}
	}

	private async handlePurchaseModule(player: PlayerMp, moduleId: string, price: number, itemId: string) {
		const { Core } = await import('@/core');
		const { InventoryManager } = await import('@/inventory/manager');

		const playerData = await Core.GetPlayerData(player);
		if (!playerData) return;

		// Check funds (Bank Only as requested)
		if (playerData.money.bank < price) {
			player.call('Notifications:Show', ['error', 'Achiziție Eșuată', `Ai nevoie de $${price.toLocaleString()} în contul tău bancar.`]);
			return;
		}

		// Deduct Funds
		playerData.money.bank -= price;
		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		// Update Item Metadata
		const inventory = InventoryManager.getPlayerInventory(player);
		const itemIndex = inventory.items.findIndex((i: any) => i && i.id === itemId);

		if (itemIndex === -1) {
			player.call('Notifications:Show', ['error', 'Eroare', 'Tableta nu a fost găsită.']);
			return;
		}

		const item = inventory.items[itemIndex];
		if (!item.metadata) item.metadata = {};
		if (!item.metadata.modules) item.metadata.modules = [];

		if (!item.metadata.modules.includes(moduleId)) {
			item.metadata.modules.push(moduleId);
		}

		// Save Inventory
		await InventoryManager.updatePlayerInventory(player, inventory);

		// Notify and Refresh
		player.call('Notifications:Show', ['success', 'Modul Achiziționat', `Modulul ${moduleId} a fost instalat cu succes.`]);
		player.call('mechanic:modulePurchased', [moduleId]); // Tell UI to unlock immediately
	}

	/**
	 * 2. Save the Stock Handling sent by Client (Run once per vehicle lifetime)
	 */
	private async handleSaveStockHandling(player: PlayerMp, stockJson: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));

		// Double check to ensure we don't overwrite if it exists
		if (!engineData.stockHandling) {
			const stockValues = JSON.parse(stockJson);
			engineData.stockHandling = stockValues;

			await ownedVehicle.update({ engine_data: engineData });
			player.vehicle.setVariable('engine_data', engineData);

			console.log(`[Mechanic] Saved STOCK handling for Vehicle ${dbId}`);

			// Re-trigger open tablet now that we have data
			// We need to find the tablet item to pass it back
			const { InventoryManager } = await import('@/inventory/manager');
			const inventory = InventoryManager.getPlayerInventory(player);
			// Assumes user has the item they just used. If they have multiple, valid assumption is any of them or the first one.
			const tabletItem = inventory.items.find((i: any) => i && i.name === 'tabletamecanici');

			if (tabletItem) {
				this.handleOpenTablet(player, tabletItem);
			} else {
				player.call('Notifications:Show', ['error', 'Eroare', 'Tableta nu a fost găsită pentru redeschidere.']);
			}
		}
	}

	/**
	 * 3. Apply the Tuning (Modifiers)
	 * We save the modifiers (e.g., { power: 1.2 }) to DB.
	 * We let the Client handle the math of (Stock * Modifier).
	 */
	private async handleApplyTuning(player: PlayerMp, tuningDataJson: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));
		const tuningData = JSON.parse(tuningDataJson); // Contains { preset: 'sport', modifiers: { ... } }

		// Update the state
		engineData.tuningState = tuningData;

		if (!engineData.serviceHistory) {
			engineData.serviceHistory = [];
		}
		engineData.serviceHistory.unshift({
			type: 'Codare',
			name: `Mapare ECU: ${tuningData.preset}`,
			date: Date.now(),
			cost: 250
		});

		await ownedVehicle.update({ engine_data: engineData });

		// Update variable so all clients (streamed in) get the new tuning
		player.vehicle.setVariable('engine_data', engineData);

		player.call('Notifications:Show', ['success', 'Mapare ECU Finalizată', `Profilul ${tuningData.preset} a fost aplicat.`]);
	}

	/**
	 * 4. Record Crash Event
	 */
	private async handleRecordCrash(player: PlayerMp, crashDataJson: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));
		const crashData = JSON.parse(crashDataJson);

		// Initialize crash history if it doesn't exist
		if (!engineData.crashHistory) {
			engineData.crashHistory = [];
		}

		// Add crash to history (keep last 20)
		engineData.crashHistory.unshift({
			timestamp: crashData.timestamp,
			speed: crashData.speed,
			severity: crashData.severity,
			location: crashData.location
		});

		if (engineData.crashHistory.length > 20) {
			engineData.crashHistory = engineData.crashHistory.slice(0, 20);
		}

		await ownedVehicle.update({ engine_data: engineData });
		player.vehicle.setVariable('engine_data', engineData);

		console.log(`[Mechanic] Crash recorded for vehicle ${dbId}: ${crashData.severity} at ${crashData.speed} km/h`);
	}

	/**
	 * 5. Save Dyno Result
	 */
	private async handleSaveDynoResult(player: PlayerMp, dynoDataJson: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		if (!dbId) return;

		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));
		const dynoData = JSON.parse(dynoDataJson);

		// Initialize dyno results if it doesn't exist
		if (!engineData.dynoResults) {
			engineData.dynoResults = [];
		}

		// Add dyno result to history (keep last 10)
		engineData.dynoResults.unshift({
			timestamp: dynoData.timestamp,
			peakHP: Math.round(dynoData.peakHP),
			peakTorque: Math.round(dynoData.peakTorque),
			preset: engineData.tuningState?.preset || 'stock'
		});

		if (engineData.dynoResults.length > 10) {
			engineData.dynoResults = engineData.dynoResults.slice(0, 10);
		}

		await ownedVehicle.update({ engine_data: engineData });
		player.vehicle.setVariable('engine_data', engineData);

		player.call('Notifications:Show', [
			'success',
			'Test Dyno Finalizat',
			`Vârf: ${Math.round(dynoData.peakHP)} CP / ${Math.round(dynoData.peakTorque)} Nm`
		]);
		console.log(`[Mechanic] Dyno result saved for vehicle ${dbId}: ${Math.round(dynoData.peakHP)} HP`);
	}
	private async handleFixError(player: PlayerMp, errorCode: string) {
		const error = ERROR_CODES[errorCode];
		if (!error || !player.vehicle) return;

		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		const { Core } = await import('@/core');
		const playerData = await Core.GetPlayerData(player);
		if (playerData.money.bank < error.price) {
			return player.call('Notifications:Show', [
				'error',
				'Fonduri Insuficiente',
				`Ai nevoie de $${error.price} în contul tău bancar pentru această reparație.`
			]);
		}

		playerData.money.bank -= error.price;
		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));
		if (engineData.errors) {
			engineData.errors = engineData.errors.filter((e: string) => e !== errorCode);
		}

		if (!engineData.serviceHistory) {
			engineData.serviceHistory = [];
		}
		engineData.serviceHistory.unshift({
			type: 'Eroare Rezolvata',
			name: error.name,
			date: Date.now(),
			cost: error.price
		});

		await ownedVehicle.update({ engine_data: engineData });
		player.vehicle.setVariable('engine_data', engineData);

		player.call('Notifications:Show', ['success', 'Reparație Reușită', `${error.name} a fost șters din EEPROM.`]);
		player.call('mechanic:actionSuccess', engineData);
	}

	private async handleMaintain(player: PlayerMp, itemId: string) {
		const item = MAINTENANCE_ITEMS.find((i) => i.id === itemId);
		if (!item || !player.vehicle) return;

		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		const { Core } = await import('@/core');
		const playerData = await Core.GetPlayerData(player);
		if (playerData.money.bank < item.price) {
			return player.call('Notifications:Show', ['error', 'Fonduri Insuficiente', `Ai nevoie de $${item.price} în contul tău bancar.`]);
		}

		playerData.money.bank -= item.price;
		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));

		if (item.type === 'oil') engineData.mileageSinceLastOilChange = 0;
		if (item.type === 'brakes') engineData.mileageSinceLastBrakingPadsChange = 0;
		if (item.type === 'engine') engineData.engineHealth = 1000;
		if (item.type === 'trans') engineData.transmissionHealth = 1000;

		if (!engineData.serviceHistory) {
			engineData.serviceHistory = [];
		}
		engineData.serviceHistory.unshift({
			type: 'Mentenanta',
			name: item.name,
			date: Date.now(),
			cost: item.price
		});

		await ownedVehicle.update({ engine_data: engineData });
		player.vehicle.setVariable('engine_data', engineData);

		player.call('Notifications:Show', ['success', 'Revizie Completă', `${item.name} a fost instalat/aplicat.`]);
		player.call('mechanic:actionSuccess', engineData);
	}

	private async handleTriggerError(player: PlayerMp, errorCode: string) {
		if (!player.vehicle) return;
		const dbId = player.vehicle.getVariable('ownedVehicleId') as number;
		const ownedVehicle = await OwnedVehicle.findByPk(dbId);
		if (!ownedVehicle) return;

		let engineData = JSON.parse(JSON.stringify(ownedVehicle.getDataValue('engine_data') || {}));
		if (!engineData.errors) engineData.errors = [];
		if (!engineData.errors.includes(errorCode)) {
			engineData.errors.push(errorCode);

			if (!engineData.serviceHistory) {
				engineData.serviceHistory = [];
			}
			const error = ERROR_CODES[errorCode];
			if (error) {
				engineData.serviceHistory.unshift({
					type: 'Eroare Aparuta',
					name: error.name,
					date: Date.now(),
					cost: 0
				});
			}

			await ownedVehicle.update({ engine_data: engineData });
			player.vehicle.setVariable('engine_data', engineData);

			player.call('Notifications:Show', ['warning', 'Defecțiune Detectată', `Un nou cod de diagnostic a fost stocat: ${errorCode}`]);
		}
	}
}

new MechanicSystem();
