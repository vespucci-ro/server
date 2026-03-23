import { Chat } from '@/chat';
import { Core } from '@/core';
import { Account } from '../database/models/Accounts';
import { sequelize } from '../database';
import { Transaction } from 'sequelize';

// Helper to update foreign keys
const rgscTables = [
	{ table: 'inventories', column: 'rgscid' },
	{ table: 'keybinds', column: 'rgscid' },
	{ table: 'owned_vehicles', column: 'ownerRgscId' },
	{ table: 'shop_purchases', column: 'buyerRgscId' },
	{ table: 'banking_transactions', column: 'sender_rgscId' },
	{ table: 'bans', column: 'rgscId', isString: true },
	{ table: 'gas_stations', column: 'ownerRgscId' },
	{ table: 'gas_station_transactions', column: 'actorRgscId' },
	{ table: 'vehicle_auctions', column: 'highestBidderRgscId' },
	{ table: 'vehicle_auction_bids', column: 'bidderRgscId' },
	{ table: 'shop_redeem_codes', column: 'createdByRgscId' },
	{ table: 'shop_redeem_codes', column: 'usedByRgscId' }
];

const moveRgscReferences = async (oldRgscId: number, newRgscId: number, t: Transaction) => {
	for (const { table, column, isString } of rgscTables) {
		const valOld = isString ? String(oldRgscId) : oldRgscId;
		const valNew = isString ? String(newRgscId) : newRgscId;
		const query = `UPDATE "${table}" SET "${column}" = :valNew WHERE "${column}" = :valOld`;

		try {
			await sequelize.query('SAVEPOINT sp_rgsc_update', { transaction: t });
			await sequelize.query(query, {
				transaction: t,
				replacements: { valOld, valNew }
			});
			await sequelize.query('RELEASE SAVEPOINT sp_rgsc_update', { transaction: t });
		} catch (err: any) {
			await sequelize.query('ROLLBACK TO SAVEPOINT sp_rgsc_update', { transaction: t });
			if (!err.message.includes('does not exist')) {
				console.log(`[ChangeID] Warning on query "${query}": ${err.message}`);
			}
		}
	}
};

const moveReferences = async (oldId: number, newId: number, t: Transaction) => {
	const replacements = { oldId, newId };

	// List of queries to update references
	// Note: We use double quotes for table/column names to handle mixed case if necessary
	const queries = [
		`UPDATE "bans" SET "playerDbId" = :newId WHERE "playerDbId" = :oldId`,
		`UPDATE "camera_photos" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "camera_videos" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_comments" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_dm_messages" SET "sender_id" = :newId WHERE "sender_id" = :oldId`,
		`UPDATE "fotogram_dm_threads" SET "participant_a" = :newId WHERE "participant_a" = :oldId`,
		`UPDATE "fotogram_dm_threads" SET "participant_b" = :newId WHERE "participant_b" = :oldId`,
		`UPDATE "fotogram_follows" SET "follower_id" = :newId WHERE "follower_id" = :oldId`,
		`UPDATE "fotogram_follows" SET "followee_id" = :newId WHERE "followee_id" = :oldId`,
		`UPDATE "fotogram_likes" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_posts" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_profiles" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_stories" SET "owner_id" = :newId WHERE "owner_id" = :oldId`,
		`UPDATE "fotogram_story_views" SET "viewer_id" = :newId WHERE "viewer_id" = :oldId`,
		`UPDATE "outfits" SET "accountId" = :newId WHERE "accountId" = :oldId`,
		`UPDATE "phone_calls" SET "ownerId" = :newId WHERE "ownerId" = :oldId`,
		`UPDATE "phone_contacts" SET "ownerId" = :newId WHERE "ownerId" = :oldId`,
		`UPDATE "phone_messages" SET "senderId" = :newId WHERE "senderId" = :oldId`,
		`UPDATE "phone_messages" SET "receiverId" = :newId WHERE "receiverId" = :oldId`,
		`UPDATE "phone_settings" SET "ownerId" = :newId WHERE "ownerId" = :oldId`,
		`UPDATE "radio_presets" SET "player_id" = :newId WHERE "player_id" = :oldId`,
		`UPDATE "shop_purchases" SET "buyerAccountId" = :newId WHERE "buyerAccountId" = :oldId`
	];

	for (const query of queries) {
		try {
			await sequelize.query('SAVEPOINT sp_ref_update', { transaction: t });
			await sequelize.query(query, {
				transaction: t,
				replacements
			});
			await sequelize.query('RELEASE SAVEPOINT sp_ref_update', { transaction: t });
		} catch (err: any) {
			await sequelize.query('ROLLBACK TO SAVEPOINT sp_ref_update', { transaction: t });
			if (!err.message.includes('does not exist')) {
				console.log(`[ChangeID] Warning on query "${query}": ${err.message}`);
			}
		}
	}
};

const deleteAccountReferences = async (dbId: number, rgscId: number, t?: Transaction) => {
	// Delete by Account ID
	const idQueries = [
		`DELETE FROM "bans" WHERE "playerDbId" = ${dbId}`,
		`DELETE FROM "camera_photos" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "camera_videos" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_comments" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_dm_messages" WHERE "sender_id" = ${dbId}`,
		`DELETE FROM "fotogram_dm_threads" WHERE "participant_a" = ${dbId} OR "participant_b" = ${dbId}`,
		`DELETE FROM "fotogram_follows" WHERE "follower_id" = ${dbId} OR "followee_id" = ${dbId}`,
		`DELETE FROM "fotogram_likes" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_posts" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_profiles" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_stories" WHERE "owner_id" = ${dbId}`,
		`DELETE FROM "fotogram_story_views" WHERE "viewer_id" = ${dbId}`,
		`DELETE FROM "outfits" WHERE "accountId" = ${dbId}`,
		`DELETE FROM "phone_calls" WHERE "ownerId" = ${dbId}`,
		`DELETE FROM "phone_contacts" WHERE "ownerId" = ${dbId}`,
		`DELETE FROM "phone_messages" WHERE "senderId" = ${dbId} OR "receiverId" = ${dbId}`,
		`DELETE FROM "phone_settings" WHERE "ownerId" = ${dbId}`,
		`DELETE FROM "radio_presets" WHERE "player_id" = ${dbId}`,
		`DELETE FROM "shop_purchases" WHERE "buyerAccountId" = ${dbId}`
	];

	// Delete by RGSC ID
	const rgscQueries = [
		`DELETE FROM "inventories" WHERE "rgscid" = ${rgscId}`,
		`DELETE FROM "keybinds" WHERE "rgscid" = ${rgscId}`,
		// Delete modified_vehicles (tuning) for all owned vehicle plates BEFORE deleting owned_vehicles
		`DELETE FROM "modified_vehicles" WHERE "plate" IN (SELECT REPLACE("plate", ' ', '') FROM "owned_vehicles" WHERE "ownerRgscId" = ${rgscId})`,
		`DELETE FROM "owned_vehicles" WHERE "ownerRgscId" = ${rgscId}`,
		`DELETE FROM "shop_purchases" WHERE "buyerRgscId" = ${rgscId}`,
		`DELETE FROM "banking_transactions" WHERE "sender_rgscId" = ${rgscId}`,
		`DELETE FROM "bans" WHERE "rgscId" = '${rgscId}'`, // Note: Bans.rgscId is string
		`DELETE FROM "gas_stations" WHERE "ownerRgscId" = ${rgscId}`,
		`DELETE FROM "gas_station_transactions" WHERE "actorRgscId" = ${rgscId}`,
		`DELETE FROM "vehicle_auctions" WHERE "highestBidderRgscId" = ${rgscId}`,
		`DELETE FROM "vehicle_auction_bids" WHERE "bidderRgscId" = ${rgscId}`,
		`DELETE FROM "shop_redeem_codes" WHERE "createdByRgscId" = ${rgscId} OR "usedByRgscId" = ${rgscId}`
	];

	for (const query of [...idQueries, ...rgscQueries]) {
		try {
			if (t) await sequelize.query('SAVEPOINT sp_del_ref', { transaction: t });
			await sequelize.query(query, { transaction: t });
			if (t) await sequelize.query('RELEASE SAVEPOINT sp_del_ref', { transaction: t });
		} catch (e: any) {
			if (t) await sequelize.query('ROLLBACK TO SAVEPOINT sp_del_ref', { transaction: t });
			if (!e.message.includes('does not exist')) {
				console.log(`[DeleteAccount] Query failed: ${query} - ${e.message}`);
			}
		}
	}
};

const cloneAccountToId = async (sourceAccount: any, targetId: number, t: Transaction, overrides: any = {}) => {
	const data = sourceAccount.get({ plain: true });

	// Remove fields we explicitly set or want DB to handle
	delete data.id;
	delete data.created_at;
	delete data.updated_at;

	// Use temporary unique values to avoid conflicts during the move if not overridden
	const tempRgscId = overrides.rgscid ?? -targetId;
	const tempSerial = overrides.serial ?? `TEMP_SWAP_${targetId}_${Date.now()}`;

	return await Account.create(
		{
			...data,
			id: targetId,
			rgscid: tempRgscId,
			serial: tempSerial,
			...overrides
		},
		{ transaction: t }
	);
};

const moveAccount = async (oldId: number, newId: number, t: Transaction) => {
	const oldAccount = await Account.findByPk(oldId, { transaction: t });
	if (!oldAccount) throw new Error(`Account ${oldId} not found during move.`);

	const originalRgscId = oldAccount.getDataValue('rgscid');
	const originalSerial = oldAccount.getDataValue('serial');

	// Strategy: Use a Temporary Account to hold references during the move
	// This avoids FK constraint violations without needing superuser privileges (session_replication_role)

	// Use a safe temporary ID (e.g., 2 billion range)
	const tempId = 2000000000 + Math.floor(Math.random() * 100000);
	const tempRgscId = -tempId; // Negative to avoid conflict
	const tempSerial = `TEMP_HOLDER_${tempId}`;

	// 1. Create Temp Account
	await cloneAccountToId(oldAccount, tempId, t, { rgscid: tempRgscId, serial: tempSerial });

	// 2. Move RGSC references to Temp RGSC
	// Child rows now point to Temp Account
	await moveRgscReferences(originalRgscId, tempRgscId, t);

	// 3. Move ID references to Temp ID
	// Child rows now point to Temp Account
	await moveReferences(oldId, tempId, t);

	// 4. Delete Old Account
	// Safe because no children point to it (RGSC or ID)
	await Account.destroy({ where: { id: oldId }, transaction: t });

	// 5. Create New Account with Original Unique Values
	// Safe because Old Account is gone, so rgscid/serial are free
	const newAccount = await cloneAccountToId(oldAccount, newId, t, { rgscid: originalRgscId, serial: originalSerial });

	// 6. Move RGSC references back to Original RGSC
	// Child rows now point to New Account
	await moveRgscReferences(tempRgscId, originalRgscId, t);

	// 7. Move ID references to New ID
	// Child rows now point to New Account
	await moveReferences(tempId, newId, t);

	// 8. Delete Temp Account
	// Safe because it's empty of references
	await Account.destroy({ where: { id: tempId }, transaction: t });
};

// Command: /deleteaccount [id]
Chat.RegisterCommand(
	'deleteaccount',
	async (player: PlayerMp, args: string[]) => {
		const [dbIdStr] = args;
		if (!dbIdStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /deleteaccount [db_id]', 'system');
			return;
		}

		const dbId = parseInt(dbIdStr);
		if (isNaN(dbId)) {
			Chat.SendMessageToPlayer(player, 'Invalid database ID!', 'error');
			return;
		}

		const account = await Account.findByPk(dbId);
		if (!account) {
			Chat.SendMessageToPlayer(player, `Account with ID ${dbId} not found!`, 'error');
			return;
		}

		const rgscId = account.getDataValue('rgscid');
		const targetPlayerName = account.getDataValue('name');

		// Kick the player if they are online — wait for disconnect before deleting
		const targetPlayer = Core.GetPlayerById(dbId);
		if (targetPlayer && mp.players.exists(targetPlayer)) {
			targetPlayer.kick('Your account has been deleted by an administrator.');
			Chat.SendMessageToPlayer(player, `Kicking player ${targetPlayerName}... waiting for disconnect.`, 'system');
			await new Promise(resolve => setTimeout(resolve, 2000));
		}

		Chat.SendMessageToPlayer(player, `Starting deletion process for account ${dbId} (RGSC: ${rgscId})...`, 'system');

		try {
			await deleteAccountReferences(dbId, rgscId);
			await account.destroy();

			Chat.SendMessageToPlayer(
				player,
				`Account ${targetPlayerName} (${dbId}) and all associated data have been permanently deleted.`,
				'success'
			);
			Chat.SendMessageToAll(`Administrator ${player.name} deleted account ID ${dbId}`, 'admin');
		} catch (error) {
			console.error('[DeleteAccount]', error);
			Chat.SendMessageToPlayer(player, 'An error occurred while deleting the account. Check server console.', 'error');
		}
	},
	7
);

// Command: /changeid [old_id] [new_id]
Chat.RegisterCommand(
	'changeid',
	async (player: PlayerMp, args: string[]) => {
		const [oldIdStr, newIdStr] = args;

		if (!oldIdStr || !newIdStr) {
			Chat.SendMessageToPlayer(player, 'Usage: /changeid [old_id] [new_id]', 'system');
			return;
		}

		const oldId = parseInt(oldIdStr);
		const newId = parseInt(newIdStr);

		if (isNaN(oldId) || isNaN(newId)) {
			Chat.SendMessageToPlayer(player, 'Invalid IDs provided.', 'error');
			return;
		}

		if (oldId === newId) {
			Chat.SendMessageToPlayer(player, 'Old ID and New ID cannot be the same.', 'error');
			return;
		}

		const oldAccount = await Account.findByPk(oldId);
		if (!oldAccount) {
			Chat.SendMessageToPlayer(player, `Account with ID ${oldId} not found.`, 'error');
			return;
		}

		// Kick involved players
		const playerA = Core.GetPlayerById(oldId);
		if (playerA && mp.players.exists(playerA)) playerA.kick('Admin is changing your Account ID.');

		const playerB = Core.GetPlayerById(newId);
		if (playerB && mp.players.exists(playerB)) playerB.kick('Admin is swapping your Account ID.');

		const newAccount = await Account.findByPk(newId);
		const t = await sequelize.transaction();

		try {
			if (newAccount) {
				// SWAP IDs
				Chat.SendMessageToPlayer(player, `Swapping IDs between ${oldId} and ${newId}...`, 'system');

				// Use a temporary ID for the swap.
				const tempId = 2000000000 + Math.floor(Math.random() * 100000);

				// Step 1: Move B (newId) to Temp
				await moveAccount(newId, tempId, t);

				// Step 2: Move A (oldId) to B (newId)
				await moveAccount(oldId, newId, t);

				// Step 3: Move Temp (was B) to A (oldId)
				await moveAccount(tempId, oldId, t);

				Chat.SendMessageToPlayer(player, `Successfully swapped Account IDs ${oldId} <-> ${newId}.`, 'success');
			} else {
				// MOVE ID (Simple change)
				Chat.SendMessageToPlayer(player, `Changing Account ID ${oldId} to ${newId}...`, 'system');

				await moveAccount(oldId, newId, t);

				Chat.SendMessageToPlayer(player, `Successfully changed Account ID ${oldId} to ${newId}.`, 'success');
			}

			await t.commit();
			Chat.SendMessageToAll(`Administrator ${player.name} changed account ID ${oldId} to ${newId}`, 'admin');
		} catch (error) {
			await t.rollback();
			console.error('[ChangeID] Transaction failed:', error);
			Chat.SendMessageToPlayer(player, 'Failed to change/swap IDs. Check console for details.', 'error');
		}
	},
	7
);
