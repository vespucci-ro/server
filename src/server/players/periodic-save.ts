import { Core } from '@/core';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { Account } from '@/database/models/Accounts';
import { Config } from '../../shared/config';
import { getActiveVip } from '@/utils/vip-utils';
import { isMemberOfFaction } from '@/factions';
import { Chat } from '@/chat';
import { LivePositions, Players } from './livecache';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// Capture online player positions in real time (100ms) into an in-memory table.
setInterval(() => {
	mp.players.forEach((player) => {
		if (!mp.players.exists(player)) return;
		if (!player.getVariable('loggedIn')) return;

		const rgscId = Number(player.rgscId);
		if (!Number.isFinite(rgscId)) return;

		LivePositions.set(rgscId, {
			x: player.position.x,
			y: player.position.y,
			z: player.position.z,
			heading: player.heading,
			updatedAt: Date.now()
		});
	});
}, 100);

// Flush position to DB after player is no longer in Players map.
setInterval(async () => {
	if (LivePositions.size === 0) return;

	for (const [rgscId, position] of LivePositions.entries()) {
		if (Players.has(rgscId)) continue;

		try {
			await Account.update(
				{ position: { x: position.x, y: position.y, z: position.z, heading: position.heading } },
				{ where: { rgscid: rgscId } }
			);
		} catch (err) {
			console.error(`[SERVER] Failed to flush live position for rgscId ${rgscId}:`, err);
		} finally {
			LivePositions.delete(rgscId);
		}
	}
}, 1000);

// Periodic save - save all online players to database every 1 minute
let periodicSaveRunning = false;
setInterval(async () => {
	if (periodicSaveRunning) return;
	periodicSaveRunning = true;

	try {
	const players = mp.players.toArray();
	if (players.length === 0) return;

	const m = await import('./livecache');
		const dirtyCount = m.dirtyPlayers.size;
		if (dirtyCount === 0) return;

		console.log(`[SERVER] Initiating staggered save for ${dirtyCount} dirty players...`);
		const delayInterval = 60000 / players.length;

		for (const player of players) {
			let playerName = 'Unknown';
			try {
				if (!mp.players.exists(player)) {
					await sleep(delayInterval);
					continue;
				}
				if (!player.getVariable('loggedIn')) {
					await sleep(delayInterval);
					continue;
				}

				const rgscId = player.rgscId;
				const numId = parseInt(rgscId);

				if (!m.dirtyPlayers.has(numId)) {
					await sleep(delayInterval);
					continue;
				}

				playerName = player.name;
				const playerData = await Core.GetPlayerData(player);

				if (playerData && mp.players.exists(player)) {
					playerData.position = {
						x: player.position.x,
						y: player.position.y,
						z: player.position.z,
						heading: player.heading
					};
					playerData.armor = player.armour;
					await Core.SavePlayer(player, playerData);
				}

				await Core.SavePlayerToDatabase(player, rgscId);
			} catch (err) {
				console.error(`[SERVER] Error saving player ${playerName}:`, err);
			}

			await sleep(delayInterval);
		}
	} finally {
		periodicSaveRunning = false;
	}
}, 1 * 60 * 1000); // 1 minute

// Monitor armor and remove vest when it reaches 0 (Staggered over 5 seconds)
setInterval(() => {
	const players = mp.players.toArray();
	if (players.length === 0) return;

	for (const player of players) {
		if (!mp.players.exists(player) || !player.getVariable('loggedIn')) continue;

		try {
			if (player.armour === 0) {
				player.setClothes(9, 0, 0, 0);
			}
		} catch (err) {
			// Silent fail
		}
	}
}, 5000);

// Every 10 minutes, save player hours + payday on hour boundary
let periodicHoursRunning = false;
setInterval(async () => {
	if (periodicHoursRunning) return;
	periodicHoursRunning = true;

	try {
	const players = mp.players.toArray();
	if (players.length === 0) return;

	console.log(`[SERVER] Staggering played hours updates for ${players.length} players over 10 minutes...`);
	const delayInterval = (10 * 60 * 1000) / players.length;

	for (const player of players) {
			if (!mp.players.exists(player)) {
				await sleep(delayInterval);
				continue;
			}
			if (!player.getVariable('loggedIn')) {
				await sleep(delayInterval);
				continue;
			}

			try {
				const data = await Core.GetPlayerData(player);
				if (data) {
					const currentHours = typeof data.hours === 'number' ? data.hours : parseFloat(data.hours) || 0;
					data.hours = currentHours + 10 / 60;

					// --- Wheel of Fortune check ---
					let wheelData = data.wheelData;
					if (typeof wheelData === 'string') {
						try {
							wheelData = JSON.parse(wheelData);
						} catch (e) {
							wheelData = { spins: 0, playedToday: 0, lastResetDate: '', claimedToday: false };
						}
					}
					if (!wheelData || typeof wheelData !== 'object') {
						wheelData = { spins: 0, playedToday: 0, lastResetDate: '', claimedToday: false };
					}

					const todayStr = new Date().toISOString().split('T')[0];
					if (wheelData.lastResetDate !== todayStr) {
						wheelData.lastResetDate = todayStr;
						wheelData.playedToday = 0;
						wheelData.claimedToday = false;
					}

					wheelData.playedToday += 10;

					if (wheelData.playedToday >= 60 && !wheelData.claimedToday) {
						wheelData.claimedToday = true;
						wheelData.spins = (wheelData.spins || 0) + 1;
						player.outputChatBox('!{00FF00}[Roata Norocului]: Ai jucat 1 ora azi si ai primit o rotire gratuita!');
					}
					data.wheelData = wheelData;

					// --- PAYDAY on hour boundary ---
					const currentFullHour = Math.floor(data.hours);
					const lastTaxHour = typeof data.lastTaxHour === 'number' ? data.lastTaxHour : 0;

					if (currentFullHour > lastTaxHour) {
						await processPayday(player, data);
						data.lastTaxHour = currentFullHour;
					}

					await Core.SavePlayer(player, data);
					await Core.SavePlayerToDatabase(player);
				}
			} catch (err) {
				console.error(`[SERVER] Error updating hours for ${player.name}:`, err);
			}

			await sleep(delayInterval);
	}
	} finally {
		periodicHoursRunning = false;
	}
}, 10 * 60 * 1000); // 10 minutes

/**
 * Full Payday: salary + VIP bonus - vehicle taxes
 * Sends a receipt UI to the client
 */

Chat.RegisterCommand(
	'payday',
	async (player: PlayerMp, args: string[]) => {
		const players = mp.players.toArray();
		if (players.length === 0) return;

		Chat.SendMessageToAll(`Admin ${player.name} a dat payday la toti jucatorii! Staggering...`, 'info');

		// OPTIMIZATION: Stagger admin-invoked payday to prevent DB deadlock/lag
		const totalStaggerMs = 30000; // Spread over 30 seconds
		const delayInterval = totalStaggerMs / players.length;

		players.forEach((p, index) => {
			setTimeout(async () => {
				if (!mp.players.exists(p)) return;
				const data = await Core.GetPlayerData(p);
				if (data) {
					await processPayday(p, data);
					await Core.SavePlayer(p, data);
					await Core.SavePlayerToDatabase(p);
				}
			}, index * delayInterval);
		});
	},
	0
);

async function processPayday(player: PlayerMp, data: any) {
	try {
		if (!data.money) data.money = { cash: 0, bank: 0 };

		const receiptLines: { label: string; amount: number; type: 'income' | 'expense' }[] = [];

		// --- 1. Determine salary ---
		let salary = Config.Payday.defaultSalary;
		let factionName: string | null = null;

		for (const fname of Config.Factions) {
			const result = await isMemberOfFaction(fname, data.id);
			if (result.isMember) {
				factionName = fname;
				const factionSalary = Config.Payday.factionPaychecks[fname];
				if (factionSalary) salary = factionSalary;
				break;
			}
		}

		receiptLines.push({ label: factionName ? `Salariu ${factionName}` : 'Salariu', amount: salary, type: 'income' });

		// --- 2. VIP Bonus ---
		const vipConfig = getActiveVip(data);
		let vipBonus = 0;
		if (vipConfig && vipConfig.paydayBonus > 0) {
			vipBonus = vipConfig.paydayBonus;
			receiptLines.push({ label: `Bonus VIP (${vipConfig.label})`, amount: vipBonus, type: 'income' });
		}

		// --- 3. Vehicle Taxes ---
		let totalTax = 0;
		let suspendedCount = 0;
		const isTaxFree = vipConfig && vipConfig.taxFree;

		if (!isTaxFree) {
			const vehicles = (await OwnedVehicle.findAll({
				where: { ownerRgscId: Number(player.rgscId) },
				raw: true
			})) as any[];

			if (vehicles && vehicles.length > 0) {
				for (const veh of vehicles) {
					const vehPrice = Number(veh.vehPrice || 0);
					if (vehPrice <= 0) continue;
					const tax = Math.floor(vehPrice * Config.Tax.vehicleTaxRate);
					if (tax <= 0) continue;
					totalTax += tax;
				}

				if (totalTax > 0) {
					receiptLines.push({ label: `Taxe vehicule (${vehicles.length})`, amount: totalTax, type: 'expense' });
				}
			}
		} else {
			// unsuspending all vehicles if tax free
			await OwnedVehicle.update({ suspended: false }, { where: { ownerRgscId: Number(player.rgscId), suspended: true } });
		}

		// --- 4. Calculate net & apply ---
		const totalIncome = salary + vipBonus;
		const netAmount = totalIncome - totalTax;
		let taxesFullyPaid = false;

		if (netAmount >= 0) {
			data.money.bank += netAmount;
			taxesFullyPaid = true;
		} else {
			const deficit = Math.abs(netAmount);
			if (data.money.bank >= deficit) {
				data.money.bank -= deficit;
				taxesFullyPaid = true;
			} else {
				const remaining = deficit - data.money.bank;
				data.money.bank = 0;
				if (data.money.cash >= remaining) {
					data.money.cash -= remaining;
					taxesFullyPaid = true;
				} else {
					data.money.cash = 0;
					if (!isTaxFree) {
						// Suspend all active vehicles since taxes couldn't be paid
						const vehiclesToSuspend = (await OwnedVehicle.findAll({
							where: { ownerRgscId: Number(player.rgscId), suspended: false },
							attributes: ['id'],
							raw: true
						})) as any[];

						if (vehiclesToSuspend.length > 0) {
							const idsToSuspend = vehiclesToSuspend.map((v) => v.id);
							await OwnedVehicle.update({ suspended: true }, { where: { id: idsToSuspend } });
							suspendedCount = idsToSuspend.length;
						}
					}
				}
			}
		}

		// Re-instate suspended vehicles if taxes were cleanly collected OR if player is tax free
		if (taxesFullyPaid || isTaxFree) {
			await OwnedVehicle.update({ suspended: false }, { where: { ownerRgscId: Number(player.rgscId), suspended: true } });
		}

		// --- 5. Send receipt to client ---
		if (mp.players.exists(player)) {
			const receiptData = {
				lines: receiptLines,
				totalIncome,
				totalExpense: totalTax,
				net: netAmount,
				suspendedCount,
				hour: Math.floor(data.hours)
			};
			player.call('payday:showReceipt', [JSON.stringify(receiptData)]);
		}

		console.log(`[PAYDAY] Player ${player.name}: salary=$${salary} vip=$${vipBonus} taxes=-$${totalTax} net=$${netAmount}`);
	} catch (err) {
		console.error(`[PAYDAY] Error processing payday for ${player.name}:`, err);
	}
}
