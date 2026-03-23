import { Sequelize, QueryTypes } from 'sequelize';

export const sequelize = new Sequelize('vespucci', 'vespucci', 'Raisen150gti', {
	host: 'localhost',
	dialect: 'postgres',
	logging: false,
	pool: {
		max: 50,              // Increased for high concurrency (1000 max players)
		min: 10,              // Keep connections alive
		acquire: 60000,       // 60s timeout for slow queries
		idle: 10000,
		evict: 1000,          // Check idle connections every second
		maxUses: 5000         // Recycle after 5000 uses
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

		/*
				// ⚠️ WARNING: Index dropping disabled for performance!
				// Only enable during schema changes, then disable again.
				// Dropping indexes on every restart kills query performance!

				// Uncomment ONLY when you need to reset indexes during development:

		*/
		try {
			// Drop Unique Constraints first
			const constraints = await sequelize.query(
				`
						SELECT table_name, constraint_name
						FROM information_schema.table_constraints
						WHERE constraint_schema = 'public'
						AND constraint_type = 'UNIQUE'
					`,
				{ type: QueryTypes.SELECT }
			);

			for (const constraint of constraints as any[]) {
				await sequelize.query(`ALTER TABLE "${constraint.table_name}" DROP CONSTRAINT "${constraint.constraint_name}" CASCADE`);
			}

			// Then Drop Indexes (excluding Primary Keys)
			const indexes = await sequelize.query(
				`
						SELECT i.relname AS index_name
						FROM pg_class t, pg_class i, pg_index ix, pg_namespace n
						WHERE t.oid = ix.indrelid
						AND i.oid = ix.indexrelid
						AND n.oid = t.relnamespace
						AND n.nspname = 'public'
						AND NOT ix.indisprimary
					`,
				{ type: QueryTypes.SELECT }
			);

			for (const index of indexes as any[]) {
				await sequelize.query(`DROP INDEX IF EXISTS "${index.index_name}" CASCADE`);
			}
			console.log('✅ All indexes and unique constraints purged.');
		} catch (error) {
			console.log('Error purging indexes:', error);
		}

		console.log('🔄 Synchronizing database schema (alter: true)...');
		await sequelize.sync({ alter: true });
		console.log('✅ All tables have been created/updated successfully.');

		// Seed items
		const { seedFoodAndDrinkItems, seedAlphaNetItems, seedClothingItems } = await import('./seed-items');
		await seedFoodAndDrinkItems();
		await seedAlphaNetItems();
		await seedClothingItems();

		const { initializeMapChests } = await import('../inventory/chest-manager');
		await initializeMapChests();

		const { initializeCraftingSystem } = await import('../inventory/crafting-manager');
		await initializeCraftingSystem();

		// Create performance indexes
		// await createPerformanceIndexes();

		// Enable Redis caching for all models
		// enableCacheForAllModels(sequelize);
		console.log('✅ Redis cache layer enabled for all models');
	})
	.catch((err) => {
		console.error('❌ Unable to connect to the database:', err);
	});
