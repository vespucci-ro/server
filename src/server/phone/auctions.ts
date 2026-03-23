import { Op } from 'sequelize';
import { Core } from '../core';
import { Account } from '../database/models/Accounts';
import { OwnedVehicle } from '../database/models/OwnedVehicles';
import { sequelize } from '../database';
import { VehicleAuction, VehicleAuctionBid } from '../database/models/VehicleAuctions';

const ADMIN_LEVEL = 5;

const getAdminLevel = async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	return data?.admin || 0;
};

const mapAuctions = async () => {
	const auctions = await VehicleAuction.findAll({ order: [['startAt', 'ASC']] });
	const auctionIds = auctions.map((a: any) => a.id);
	const bidCounts = await VehicleAuctionBid.findAll({
		attributes: ['auctionId', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
		where: { auctionId: { [Op.in]: auctionIds } },
		group: ['auctionId'],
		raw: true
	});
	const bidCountMap = new Map<number, number>();
	bidCounts.forEach((row: any) => bidCountMap.set(parseInt(row.auctionId), parseInt(row.count)));

	return auctions.map((a: any) => ({
		id: a.id,
		vehicleId: a.vehicleId,
		name: a.name,
		description: a.description,
		images: a.images || [],
		previousOwnerName: a.previousOwnerName || 'Unknown',
		status: a.status,
		startAt: a.startAt,
		endAt: a.endAt,
		minBid: a.minBid,
		reservePrice: a.reservePrice || 0,
		bidIncrement: a.bidIncrement || 1,
		buyoutPrice: a.buyoutPrice || 0,
		reserveMet: !!a.reserveMet,
		highestBid: a.highestBid,
		highestBidderName: a.highestBidderName || null,
		bidCount: bidCountMap.get(a.id) || 0
	}));
};

const broadcastAuctions = async () => {
	const list = await mapAuctions();
	mp.players.forEach((player) => {
		player.call('phone:auctions:update', [JSON.stringify({ auctions: list })]);
	});
};

const getOnlinePlayerByRgscId = (rgscId: number) => {
	let found: PlayerMp | null = null;
	mp.players.forEach((player) => {
		if (parseInt(player.rgscId) === Number(rgscId)) {
			found = player;
		}
	});
	return found;
};

const updateBankBalance = async (rgscId: number | string, delta: number) => {
	const numericRgscId = Number(rgscId);
	const onlinePlayer = getOnlinePlayerByRgscId(numericRgscId);
	if (onlinePlayer) {
		const data = await Core.GetPlayerData(onlinePlayer);
		if (!data) return false;
		if (!data.money) data.money = { cash: 0, bank: 0 };
		if (delta < 0 && data.money.bank < Math.abs(delta)) return false;
		data.money.bank += delta;
		await Core.SavePlayer(onlinePlayer, data);
		await Core.SavePlayerToDatabase(onlinePlayer);
		return true;
	}

	const account = await Account.findOne({ where: { rgscid: numericRgscId } });
	if (!account) return false;
	const money = (account.get('money') as any) || { cash: 0, bank: 0 };
	if (delta < 0 && (money.bank || 0) < Math.abs(delta)) return false;
	money.bank = (money.bank || 0) + delta;
	await account.update({ money });
	return true;
};

const finalizeAuction = async (auction: any) => {
	auction.status = 'ended';
	await auction.save();
	if (!auction.highestBidderRgscId || auction.highestBid <= 0) {
		return;
	}
	if (auction.reservePrice && !auction.reserveMet) {
		await updateBankBalance(auction.highestBidderRgscId, auction.highestBid);
		return;
	}

	const winnerAccount = await Account.findOne({ where: { rgscid: auction.highestBidderRgscId } });
	if (!winnerAccount) return;

	const ownerId = winnerAccount.get('id') as number;
	await OwnedVehicle.update({ ownerRgscId: auction.highestBidderRgscId, owner: ownerId }, { where: { id: auction.vehicleId } });
};

setInterval(async () => {
	const now = new Date();
	const toStart = await VehicleAuction.findAll({ where: { status: 'upcoming', startAt: { [Op.lte]: now } } });
	for (const auction of toStart as any[]) {
		auction.status = 'live';
		await auction.save();
	}

	const toEnd = await VehicleAuction.findAll({ where: { status: 'live', endAt: { [Op.lte]: now } } });
	for (const auction of toEnd as any[]) {
		await finalizeAuction(auction);
	}

	if (toStart.length || toEnd.length) {
		await broadcastAuctions();
	}
}, 5000);

mp.events.addProc('phone:auctions:get', async (player: PlayerMp) => {
	try {
		const adminLevel = await getAdminLevel(player);
		const auctions = await mapAuctions();
		return JSON.stringify({ success: true, adminLevel, auctions });
	} catch (e) {
		console.error('[AUCTIONS] get error', e);
		return JSON.stringify({ success: false, adminLevel: 0, auctions: [] });
	}
});

mp.events.addProc('phone:auctions:getVehicles', async (player: PlayerMp) => {
	try {
		const adminLevel = await getAdminLevel(player);
		if (adminLevel < ADMIN_LEVEL) return JSON.stringify({ success: false, vehicles: [] });

		const vehicles = await OwnedVehicle.findAll({ raw: true });
		const ownerRgscIds = Array.from(new Set(vehicles.map((v: any) => v.ownerRgscId)));
		const owners = await Account.findAll({ where: { rgscid: { [Op.in]: ownerRgscIds } }, raw: true });
		const ownerMap = new Map<number, string>();
		owners.forEach((o: any) => ownerMap.set(o.rgscid, o.name));

		const uiVehicles = vehicles.map((v: any) => ({
			id: v.id,
			name: v.name,
			plate: v.plate,
			ownerRgscId: v.ownerRgscId,
			ownerName: ownerMap.get(v.ownerRgscId) || 'Unknown'
		}));

		return JSON.stringify({ success: true, vehicles: uiVehicles });
	} catch (e) {
		console.error('[AUCTIONS] getVehicles error', e);
		return JSON.stringify({ success: false, vehicles: [] });
	}
});

mp.events.addProc('phone:auctions:create', async (player: PlayerMp, payloadJson: string) => {
	try {
		const adminLevel = await getAdminLevel(player);
		if (adminLevel < ADMIN_LEVEL) return JSON.stringify({ success: false, message: 'Nu ai acces' });
		const payload = JSON.parse(payloadJson || '{}');
		const vehicle = await OwnedVehicle.findByPk(payload.vehicleId);
		if (!vehicle) return JSON.stringify({ success: false, message: 'Vehiculul nu a fost găsit' });

		const ownerAccount = await Account.findOne({ where: { rgscid: (vehicle as any).ownerRgscId } });
		const now = new Date();
		const startAt = payload.startAt ? new Date(payload.startAt) : now;
		const endAt = payload.endAt ? new Date(payload.endAt) : new Date(now.getTime() + 1000 * 60 * 10);
		const status = startAt > now ? 'upcoming' : 'live';

		const name = payload.name || (vehicle as any).name || `Vehicul #${payload.vehicleId}`;
		const description = payload.description || '';
		const images = Array.isArray(payload.images) ? payload.images : [];
		const minBid = Number(payload.minBid || 0);
		const reservePrice = Number(payload.reservePrice || 0);
		const bidIncrement = Math.max(1, Number(payload.bidIncrement || 1));
		const buyoutPrice = Number(payload.buyoutPrice || 0);

		const auction = await VehicleAuction.create({
			vehicleId: payload.vehicleId,
			name,
			description,
			images,
			previousOwnerId: ownerAccount ? (ownerAccount.get('id') as number) : null,
			previousOwnerName: ownerAccount ? (ownerAccount.get('name') as string) : 'Unknown',
			createdById: (await Core.GetPlayerData(player))?.id || null,
			status,
			startAt,
			endAt,
			minBid,
			reservePrice,
			bidIncrement,
			buyoutPrice,
			reserveMet: false,
			highestBid: 0,
			highestBidderRgscId: null,
			highestBidderName: null
		});

		await broadcastAuctions();
		return JSON.stringify({ success: true, auctionId: auction.get('id') });
	} catch (e) {
		console.error('[AUCTIONS] create error', e);
		return JSON.stringify({ success: false, message: 'Nu s-a putut crea licitația' });
	}
});

mp.events.addProc('phone:auctions:bid', async (player: PlayerMp, payloadJson: string) => {
	try {
		const payload = JSON.parse(payloadJson || '{}');
		const amount = Number(payload.amount || 0);
		const auction = await VehicleAuction.findByPk(payload.auctionId);
		if (!auction) return JSON.stringify({ success: false, message: 'Licitația nu a fost găsită' });
		if (auction.get('status') !== 'live') return JSON.stringify({ success: false, message: 'Licitația nu este live' });

		const minBid = auction.get('minBid') as number;
		const highestBid = auction.get('highestBid') as number;
		const previousHighestBidderRgscId = auction.get('highestBidderRgscId') as number | string | null;
		const bidIncrement = Math.max(1, (auction.get('bidIncrement') as number) || 1);
		const minRequired = highestBid > 0 ? highestBid + bidIncrement : minBid;
		if (amount < minRequired) return JSON.stringify({ success: false, message: `Oferta minimă este $${minRequired}` });

		const data = await Core.GetPlayerData(player);
		if (!data) return JSON.stringify({ success: false, message: 'Jucătorul nu a fost găsit' });
		if (!data.money) data.money = { cash: 0, bank: 0 };

		const reservePrice = (auction.get('reservePrice') as number) || 0;
		const buyoutPrice = (auction.get('buyoutPrice') as number) || 0;
		const finalAmount = buyoutPrice > 0 && amount >= buyoutPrice ? buyoutPrice : amount;

		if (data.money.bank < finalAmount) return JSON.stringify({ success: false, message: 'Sold bancar insuficient' });
		const deducted = await updateBankBalance(player.rgscId, -finalAmount);
		if (!deducted) return JSON.stringify({ success: false, message: 'Sold bancar insuficient' });

		if (previousHighestBidderRgscId && highestBid > 0) {
			await updateBankBalance(previousHighestBidderRgscId, highestBid);
		}

		await VehicleAuctionBid.create({
			auctionId: auction.get('id'),
			bidderRgscId: player.rgscId,
			bidderName: data.name || 'Unknown',
			amount: finalAmount
		});
		await auction.update({
			highestBid: finalAmount,
			highestBidderRgscId: Number(player.rgscId),
			highestBidderName: data.name || 'Unknown',
			reserveMet: reservePrice > 0 ? finalAmount >= reservePrice : true
		});

		if (buyoutPrice > 0 && amount >= buyoutPrice) {
			await finalizeAuction(auction);
		}

		await broadcastAuctions();
		return JSON.stringify({ success: true });
	} catch (e) {
		console.error('[AUCTIONS] bid error', e);
		return JSON.stringify({ success: false, message: 'Nu s-a putut plasa oferta' });
	}
});

mp.events.addProc('phone:auctions:cancel', async (player: PlayerMp, auctionId: number) => {
	try {
		const adminLevel = await getAdminLevel(player);
		if (adminLevel < ADMIN_LEVEL) return JSON.stringify({ success: false, message: 'Nu ai acces' });
		const auction = await VehicleAuction.findByPk(auctionId);
		if (!auction) return JSON.stringify({ success: false, message: 'Licitația nu a fost găsită' });
		const highestBid = (auction.get('highestBid') as number) || 0;
		const highestBidderRgscId = auction.get('highestBidderRgscId') as number | string | null;
		if (highestBidderRgscId && highestBid > 0) {
			await updateBankBalance(highestBidderRgscId, highestBid);
		}
		await auction.update({ status: 'cancelled' });
		await broadcastAuctions();
		return JSON.stringify({ success: true });
	} catch (e) {
		console.error('[AUCTIONS] cancel error', e);
		return JSON.stringify({ success: false, message: 'Nu s-a putut anula' });
	}
});
