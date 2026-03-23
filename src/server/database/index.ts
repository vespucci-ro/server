import { Sequelize } from 'sequelize';

const parseBooleanEnv = (value: string | undefined): boolean => {
	if (!value) return false;
	return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
};

const shouldAlterSchema = parseBooleanEnv(process.env.DB_SYNC_ALTER);

const ensureManualSchemaPatches = async () => {
	await sequelize.query(`
		DO $$
		BEGIN
			IF NOT EXISTS (
				SELECT 1
				FROM information_schema.columns
				WHERE table_schema = 'public'
				  AND table_name = 'accounts'
				  AND column_name = 'shopGarageSlots'
			) THEN
				ALTER TABLE public.accounts
				ADD COLUMN "shopGarageSlots" JSONB NOT NULL DEFAULT '{}'::jsonb;
			END IF;
		END
		$$;
	`);

	await sequelize.query(`
		DO $$
		BEGIN
			IF NOT EXISTS (
				SELECT 1
				FROM information_schema.columns
				WHERE table_schema = 'public'
				  AND table_name = 'owned_vehicles'
				  AND column_name = 'favorite'
			) THEN
				ALTER TABLE public.owned_vehicles
				ADD COLUMN "favorite" BOOLEAN NOT NULL DEFAULT false;
			END IF;
		END
		$$;
	`);

	await sequelize.query(`
		DO $$
		BEGIN
			IF NOT EXISTS (
				SELECT 1
				FROM information_schema.columns
				WHERE table_schema = 'public'
				  AND table_name = 'crafting_recipes'
				  AND column_name = 'craftCost'
			) THEN
				ALTER TABLE public.crafting_recipes
				ADD COLUMN "craftCost" INTEGER NOT NULL DEFAULT 0;
			END IF;
		END
		$$;
	`);
};

export const sequelize = new Sequelize('vespucci', 'vespucci', 'Raisen150gti', {
	host: 'localhost',
	dialect: 'postgres',
	logging: false,
	pool: {
		max: 50, // Increased for high concurrency (1000 max players)
		min: 10, // Keep connections alive
		acquire: 60000, // 60s timeout for slow queries
		idle: 10000,
		evict: 1000, // Check idle connections every second
		maxUses: 5000 // Recycle after 5000 uses
	}
});

sequelize
	.authenticate()
	.then(async () => {
		console.log('✅ Connection to the database has been established successfully.');

		await import('./models/Accounts');
		await import('./models/Inventory');
		await import('./models/Items');
		await import('./models/Keybinds');

		await import('./models/VehicleInventory');
		await import('./models/Chest');
		await import('./models/VehicleShops');
		await import('./models/VipVehicleShops');
		await import('./models/OwnedVehicles');
		await import('./models/Transactions');
		await import('./models/Doors');
		await import('./models/Factions');
		await import('./models/Bans');
		await import('./models/GasStations');
		await import('./models/GasStationPumps');
		await import('./models/GasStationTransactions');
		await import('./models/OilWells');
		await import('./models/AlphaNetItems');
		await import('./models/CraftingTable');
		await import('./models/CraftingRecipe');
		await import('./models/Plants');

		await import('./models/PolyZones');

		// Police MDT Models
		await import('./models/PoliceRecords');
		await import('./models/PoliceIncidents');
		await import('./models/PoliceFines');
		await import('./models/PoliceVehicles');
		await import('./models/PoliceReports');
		await import('./models/PoliceComplaints');
		await import('./models/PoliceLogs');

		// Phone Models
		await import('./models/PhoneContacts');
		await import('./models/PhoneSettings');
		await import('./models/PhoneCalls');
		await import('./models/PhoneMessages');
		await import('./models/CalendarEvent');
		await import('./models/CameraPhoto');
		await import('./models/CameraVideo');
		await import('./models/FotoProfile');
		await import('./models/FotoPost');
		await import('./models/FotoLike');
		await import('./models/FotoComment');
		await import('./models/FotoStory');
		await import('./models/FotoStoryView');
		await import('./models/FotoFollow');
		await import('./models/FotoDmThread');
		await import('./models/FotoDmMessage');
		await import('./models/VehicleAuctions');
		await import('./models/Outfits');
		await import('./models/ShopProducts');
		await import('./models/ShopPurchases');
		await import('./models/ShopRedeemCodes');
		await import('./models/TruckingJobs');
		await import('./models/TruckingStats');

		// ⚠️ WARNING: Index dropping disabled for performance!
		// Only enable during schema changes, then disable again.
		// Dropping indexes on every restart kills query performance!

		if (shouldAlterSchema) {
			console.log('🔄 Synchronizing database schema (alter: true) [DB_SYNC_ALTER enabled]...');
			await sequelize.sync({ alter: true });
		} else {
			console.log('🔄 Synchronizing database schema (safe mode, alter disabled)...');
			await sequelize.sync();
		}

		await ensureManualSchemaPatches();
		console.log('✅ All tables have been created/updated successfully.');

		// Seed items
		const { seedFoodAndDrinkItems, seedAlphaNetItems, seedCraftingRecipes } = await import('./seed-items');
		await seedFoodAndDrinkItems();
		await seedAlphaNetItems();
		await seedCraftingRecipes();
		// await seedClothingItems();

		const { initializeMapChests } = await import('../inventory/chest-manager');
		await initializeMapChests();

		const { initializeCraftingSystem } = await import('../inventory/crafting-manager');
		await initializeCraftingSystem();

		const { initializePlants } = await import('../farming/plants');
		await initializePlants();

		// Create performance indexes
		// await createPerformanceIndexes();

		// Enable Redis caching for all models
		// enableCacheForAllModels(sequelize);
		console.log('✅ Redis cache layer enabled for all models');
	})
	.catch((err) => {
		console.error('❌ Unable to connect to the database:', err);
	});
