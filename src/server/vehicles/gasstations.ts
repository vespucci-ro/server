import { Chat } from '@/chat';
import { Core } from '@/core';
import { Account } from '@/database/models/Accounts';
import { GasStation } from '@/database/models/GasStations';
import { GasStationPump } from '@/database/models/GasStationPumps';
import { GasStationTransaction } from '@/database/models/GasStationTransactions';
import { Op } from 'sequelize';

type GasStationRow = {
	id: number;
	name: string;
	position: { x: number; y: number; z: number };
	ownerRgscId: number | null;
	ownerName: string | null;
	salePrice: number;
	pricePerLiter: number;
	storageLiters: number;
	storageCapacityLiters: number;
	treasuryBalance: number;
	isActive: boolean;
};

type GasStationPumpRow = {
	id: number;
	gasStationId: number;
	pumpModel: string;
	position: { x: number; y: number; z: number };
	dimension: number;
};

export type PumpContext = {
	x: number;
	y: number;
	z: number;
	model?: string;
	dimension?: number;
};

export const GAS_STATION_PRICE_MIN = 20.0;
export const GAS_STATION_PRICE_MAX = 32.0;
export const GAS_STATION_STORAGE_CAPACITY = 10000;
export const GAS_STATION_WHOLESALE_PRICE = 18.0;
export const GAS_STATION_DEFAULT_PRICE = 25.0;
export const GAS_STATION_DEFAULT_SALE_PRICE = 1000000;
export const GAS_STATION_SALE_PRICE_MIN = 100000;
export const GAS_STATION_SALE_PRICE_MAX = 50000000;
export const GAS_STATION_SALES_TAX_RATE = 0.1;

const PUMP_MATCH_DISTANCE = 3.0;
const LINK_DISTANCE_TO_PLAYER = 6.0;

let cachedStations: GasStationRow[] = [];
let cachedPumps: GasStationPumpRow[] = [];

function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value));
}

function distance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function round3(value: number) {
	return Number(value.toFixed(3));
}

function roundMoney(value: number) {
	return Number(value.toFixed(2));
}

function normalizePos(pos: { x: number; y: number; z: number }) {
	return {
		x: round3(pos.x),
		y: round3(pos.y),
		z: round3(pos.z)
	};
}

async function refreshCache() {
	const [stations, pumps] = await Promise.all([
		GasStation.findAll({ raw: true }),
		GasStationPump.findAll({ raw: true })
	]);

	const ownerRgscIds = Array.from(
		new Set(
			(stations as any[])
				.map((station) => Number(station.ownerRgscId))
				.filter((id) => Number.isFinite(id) && id > 0)
		)
	);

	const ownerNameMap = new Map<number, string>();
	if (ownerRgscIds.length > 0) {
		const accounts = (await Account.findAll({
			where: {
				rgscid: {
					[Op.in]: ownerRgscIds
				}
			},
			attributes: ['rgscid', 'character'],
			raw: true
		})) as any[];

		for (const account of accounts) {
			const character = account.character || {};
			const fullName = `${character.name || ''} ${character.surname || ''}`.trim();
			if (fullName.length > 0) {
				ownerNameMap.set(Number(account.rgscid), fullName);
			}
		}
	}

	cachedStations = (stations as any[]).map((station) => ({
		...station,
		ownerName: station.ownerRgscId ? ownerNameMap.get(Number(station.ownerRgscId)) || null : null
	})) as GasStationRow[];
	cachedPumps = pumps as unknown as GasStationPumpRow[];
}

function getPublicSyncPayload() {
	return JSON.stringify({
		constants: {
			minPrice: GAS_STATION_PRICE_MIN,
			maxPrice: GAS_STATION_PRICE_MAX,
			storageCapacity: GAS_STATION_STORAGE_CAPACITY,
			wholesalePrice: GAS_STATION_WHOLESALE_PRICE,
			defaultPrice: GAS_STATION_DEFAULT_PRICE,
			stationBuyPrice: GAS_STATION_DEFAULT_SALE_PRICE,
			salePriceMin: GAS_STATION_SALE_PRICE_MIN,
			salePriceMax: GAS_STATION_SALE_PRICE_MAX,
			salesTaxRate: GAS_STATION_SALES_TAX_RATE
		},
		stations: cachedStations.map((station) => ({
			id: station.id,
			name: station.name,
			position: station.position,
			ownerRgscId: station.ownerRgscId,
			ownerName: station.ownerName,
			salePrice: round3(Number(station.salePrice || GAS_STATION_DEFAULT_SALE_PRICE)),
			pricePerLiter: round3(station.pricePerLiter),
			storageLiters: round3(station.storageLiters),
			storageCapacityLiters: round3(station.storageCapacityLiters),
			treasuryBalance: round3(station.treasuryBalance),
			isActive: station.isActive
		})),
		pumps: cachedPumps.map((pump) => ({
			id: pump.id,
			gasStationId: pump.gasStationId,
			pumpModel: pump.pumpModel,
			position: pump.position,
			dimension: pump.dimension
		}))
	});
}

async function syncPublicDataToPlayer(player: PlayerMp) {
	try {
		await refreshCache();
	} catch (error) {
		console.error('[GasStations] Failed to refresh cache for player sync:', error);
	}
	player.call('gasstation:syncPublicData', [getPublicSyncPayload()]);
}

async function broadcastPublicData() {
	await refreshCache();
	const payload = getPublicSyncPayload();
	mp.players.call('gasstation:syncPublicData', [payload]);
}

function resolveLinkedStationForPump(context: PumpContext): GasStationRow | null {
	let matchedPumpSameDimension: GasStationPumpRow | null = null;
	let bestSameDimensionDistance = Number.MAX_SAFE_INTEGER;
	let matchedPump: GasStationPumpRow | null = null;
	let bestDistance = Number.MAX_SAFE_INTEGER;

	for (const pump of cachedPumps) {
		const dist = distance(context, pump.position);

		if (typeof context.dimension === 'number' && pump.dimension === context.dimension && dist <= PUMP_MATCH_DISTANCE && dist < bestSameDimensionDistance) {
			bestSameDimensionDistance = dist;
			matchedPumpSameDimension = pump;
		}

		if (dist <= PUMP_MATCH_DISTANCE && dist < bestDistance) {
			bestDistance = dist;
			matchedPump = pump;
		}
	}

	if (matchedPumpSameDimension) {
		matchedPump = matchedPumpSameDimension;
	}

	if (!matchedPump) return null;
	return cachedStations.find((station) => station.id === matchedPump!.gasStationId) || null;
}

export function getActiveGasStationsForJobs() {
	return cachedStations
		.filter((station) => station.isActive)
		.map((station) => ({
			id: Number(station.id),
			name: String(station.name || `Gas Station #${station.id}`),
			position: {
				x: Number(station.position?.x || 0),
				y: Number(station.position?.y || 0),
				z: Number(station.position?.z || 0)
			}
		}));
}

export function getFuelPriceForPumpContext(context?: PumpContext): number {
	if (!context) return GAS_STATION_DEFAULT_PRICE;
	const station = resolveLinkedStationForPump(context);
	if (!station || !station.isActive) return GAS_STATION_DEFAULT_PRICE;
	return clamp(station.pricePerLiter, GAS_STATION_PRICE_MIN, GAS_STATION_PRICE_MAX);
}

export function getFuelAvailabilityForPumpContext(context?: PumpContext) {
	if (!context) {
		return {
			stationId: null as number | null,
			maxLiters: Number.MAX_SAFE_INTEGER,
			pricePerLiter: GAS_STATION_DEFAULT_PRICE,
			isLinked: false
		};
	}

	const station = resolveLinkedStationForPump(context);
	if (!station || !station.isActive) {
		return {
			stationId: null as number | null,
			maxLiters: Number.MAX_SAFE_INTEGER,
			pricePerLiter: GAS_STATION_DEFAULT_PRICE,
			isLinked: false
		};
	}

	return {
		stationId: station.id,
		maxLiters: Math.max(0, station.storageLiters),
		pricePerLiter: clamp(station.pricePerLiter, GAS_STATION_PRICE_MIN, GAS_STATION_PRICE_MAX),
		isLinked: true
	};
}

export async function finalizeFuelSaleForStation(
	stationId: number | null,
	litersSold: number,
	totalPrice: number,
	actorRgscId: number,
	meta: Record<string, any>
) {
	if (!stationId || litersSold <= 0 || totalPrice < 0) return { ok: true };

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return { ok: false, error: 'Gas station not found.' };

	const currentStorage = Number(station.storageLiters || 0);
	if (currentStorage < litersSold) {
		return { ok: false, error: 'Gas station does not have enough storage.' };
	}

	const nextStorage = Math.max(0, currentStorage - litersSold);
	const grossRevenue = round3(totalPrice);
	const taxAmount = round3(grossRevenue * GAS_STATION_SALES_TAX_RATE);
	const netRevenue = round3(Math.max(0, grossRevenue - taxAmount));
	const nextTreasury = Number(station.treasuryBalance || 0) + netRevenue;

	station.storageLiters = round3(nextStorage);
	station.treasuryBalance = round3(nextTreasury);
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'REFUEL_SALE',
		actorRgscId,
		liters: round3(litersSold),
		unitPrice: litersSold > 0 ? round3(totalPrice / litersSold) : 0,
		totalPrice: grossRevenue,
		meta: {
			...meta,
			taxRate: GAS_STATION_SALES_TAX_RATE,
			taxAmount,
			netRevenue
		}
	});

	await broadcastPublicData();
	return { ok: true };
}

export async function addPetrolistDeliveryToStation(
	stationId: number | null,
	litersDelivered: number,
	actorRgscId: number,
	meta: Record<string, any> = {}
) {
	if (!stationId || litersDelivered <= 0) return { ok: true };

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return { ok: false, error: 'Gas station not found.' };

	const capacity = Number(station.storageCapacityLiters || GAS_STATION_STORAGE_CAPACITY);
	const currentStorage = Number(station.storageLiters || 0);
	const freeSpace = Math.max(0, capacity - currentStorage);
	const acceptedLiters = round3(Math.max(0, Math.min(litersDelivered, freeSpace)));

	if (acceptedLiters <= 0) {
		return { ok: false, error: 'Gas station storage is full.' };
	}

	station.storageLiters = round3(currentStorage + acceptedLiters);
	await station.save();

	await GasStationTransaction.create({
		gasStationId: Number(stationId),
		type: 'PETROLIST_DELIVERY',
		actorRgscId: Number(actorRgscId),
		liters: acceptedLiters,
		unitPrice: 0,
		totalPrice: 0,
		meta: {
			...meta,
			requestedLiters: round3(Math.max(0, Number(litersDelivered) || 0)),
			acceptedLiters,
			freeSpaceBefore: round3(freeSpace)
		}
	});

	await broadcastPublicData();
	return { ok: true, acceptedLiters };
}

async function isAdmin(player: PlayerMp) {
	const data = await Core.GetPlayerData(player);
	return (data?.admin || 0) >= 5;
}

function getOwnerStationsForPlayer(player: PlayerMp) {
	const rgsc = Number(player.rgscId);
	return cachedStations.filter((station) => station.ownerRgscId === rgsc);
}

Chat.RegisterCommand(
	'gasadmin',
	async (player: PlayerMp) => {
		if (!(await isAdmin(player))) {
			Chat.SendMessageToPlayer(player, 'Nu ai acces la gas station admin.', 'error');
			return;
		}
		player.call('gasstation:openAdminTablet');
	},
	5
);

Chat.RegisterCommand(
	'gasowner',
	async (player: PlayerMp) => {
		const owned = getOwnerStationsForPlayer(player);
		if (owned.length === 0) {
			Chat.SendMessageToPlayer(player, 'Nu detii nici o benzinarie.', 'error');
			return;
		}
		player.call('gasstation:openOwnerTablet');
	},
	0
);

Chat.RegisterCommand(
	'linkpump',
	async (player: PlayerMp, args: string[]) => {
		if (!(await isAdmin(player))) {
			Chat.SendMessageToPlayer(player, 'Nu ai acces la linkpump.', 'error');
			return;
		}

		const stationId = Number(args[0]);
		if (!Number.isInteger(stationId) || stationId <= 0) {
			Chat.SendMessageToPlayer(player, 'Utilizare: /linkpump [gasstation_id]', 'error');
			return;
		}

		const station = cachedStations.find((item) => item.id === stationId);
		if (!station) {
			Chat.SendMessageToPlayer(player, 'Gas station id invalid.', 'error');
			return;
		}

		player.call('gasstation:requestLinkPump', [stationId]);
	},
	5
);

mp.events.add('Core:PlayerReady', async (player: PlayerMp) => {
	try {
		await syncPublicDataToPlayer(player);
	} catch (error) {
		console.error('[GasStations] Failed to sync public data on player ready:', error);
	}
});

mp.events.add('playerJoin', async (player: PlayerMp) => {
	try {
		await syncPublicDataToPlayer(player);
	} catch (error) {
		console.error('[GasStations] Failed to sync public data on player join:', error);
	}
});

mp.events.addProc('gasstation:getPublicData', async () => {
	await refreshCache();
	return getPublicSyncPayload();
});

mp.events.addProc('gasstation:adminGetData', async (player: PlayerMp) => {
	if (!(await isAdmin(player))) return '';

	const data = {
		constants: {
			minPrice: GAS_STATION_PRICE_MIN,
			maxPrice: GAS_STATION_PRICE_MAX,
			storageCapacity: GAS_STATION_STORAGE_CAPACITY,
			wholesalePrice: GAS_STATION_WHOLESALE_PRICE,
			stationBuyPrice: GAS_STATION_DEFAULT_SALE_PRICE,
			salePriceMin: GAS_STATION_SALE_PRICE_MIN,
			salePriceMax: GAS_STATION_SALE_PRICE_MAX,
			salesTaxRate: GAS_STATION_SALES_TAX_RATE
		},
		stations: cachedStations
	};

	return JSON.stringify(data);
});

mp.events.addProc('gasstation:ownerGetData', async (player: PlayerMp) => {
	const stations = getOwnerStationsForPlayer(player);
	const data = {
		constants: {
			minPrice: GAS_STATION_PRICE_MIN,
			maxPrice: GAS_STATION_PRICE_MAX,
			storageCapacity: GAS_STATION_STORAGE_CAPACITY,
			wholesalePrice: GAS_STATION_WHOLESALE_PRICE,
			stationBuyPrice: GAS_STATION_DEFAULT_SALE_PRICE,
			salePriceMin: GAS_STATION_SALE_PRICE_MIN,
			salePriceMax: GAS_STATION_SALE_PRICE_MAX,
			salesTaxRate: GAS_STATION_SALES_TAX_RATE
		},
		stations
	};

	return JSON.stringify(data);
});

mp.events.addProc('gasstation:adminCreateStation', async (player: PlayerMp, name: string, salePriceInput?: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const stationName = String(name || '').trim();
	const salePrice = round3(
		clamp(
			Number(salePriceInput) || GAS_STATION_DEFAULT_SALE_PRICE,
			GAS_STATION_SALE_PRICE_MIN,
			GAS_STATION_SALE_PRICE_MAX
		)
	);
	const pos = normalizePos(player.position);

	const createdStation = (await GasStation.create({
		name: stationName || 'Gas Station',
		position: pos,
		ownerRgscId: null,
		salePrice,
		pricePerLiter: GAS_STATION_DEFAULT_PRICE,
		storageLiters: 0,
		storageCapacityLiters: GAS_STATION_STORAGE_CAPACITY,
		treasuryBalance: 0,
		isActive: true
	})) as any;

	if (!stationName) {
		createdStation.name = `Gas Station #${Number(createdStation.id)}`;
		await createdStation.save();
	}

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:adminAssignOwner', async (player: PlayerMp, stationId: number, ownerPlayerDbId: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });

	const account = (await Account.findByPk(ownerPlayerDbId, { raw: true })) as any;
	if (!account) return JSON.stringify({ ok: false, error: 'Player DB id not found.' });

	const targetOwnerRgscId = Number(account.rgscid);
	const existingOwnedStation = (await GasStation.findOne({
		where: {
			ownerRgscId: targetOwnerRgscId,
			id: {
				[Op.ne]: Number(stationId)
			}
		},
		raw: true
	})) as any;

	if (existingOwnedStation) {
		return JSON.stringify({ ok: false, error: `Acest jucator detine deja benzinaria #${Number(existingOwnedStation.id)}.` });
	}

	station.ownerRgscId = targetOwnerRgscId;
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'OWNER_SET',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: 0,
		meta: { ownerPlayerDbId }
	});

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:adminRemoveOwner', async (player: PlayerMp, stationId: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });

	station.ownerRgscId = null;
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'OWNER_REMOVED',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: 0,
		meta: {}
	});

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:adminSetTreasury', async (player: PlayerMp, stationId: number, amount: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });

	station.treasuryBalance = round3(Math.max(0, Number(amount) || 0));
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'TREASURY_SET',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: 0,
		meta: { amount: station.treasuryBalance }
	});

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:adminDeleteStation', async (player: PlayerMp, stationId: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'STATION_DELETE',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: 0,
		meta: {
			name: String(station.name || ''),
			position: station.position || null
		}
	});

	await GasStationPump.destroy({ where: { gasStationId: stationId } });
	await GasStation.destroy({ where: { id: stationId } });

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:adminTeleportToStation', async (player: PlayerMp, stationId: number) => {
	if (!(await isAdmin(player))) return JSON.stringify({ ok: false, error: 'No permission.' });

	const station = cachedStations.find((item) => item.id === Number(stationId));
	if (!station || !station.position) return JSON.stringify({ ok: false, error: 'Station not found.' });

	player.position = new mp.Vector3(station.position.x, station.position.y, station.position.z);
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:buyStation', async (player: PlayerMp, stationId: number) => {
	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Gas station not found.' });

	if (station.ownerRgscId) {
		return JSON.stringify({ ok: false, error: 'Aceasta benzinarie are deja proprietar.' });
	}

	const buyerRgscId = Number(player.rgscId);
	const existingOwnedStation = (await GasStation.findOne({
		where: {
			ownerRgscId: buyerRgscId,
			id: {
				[Op.ne]: Number(stationId)
			}
		},
		raw: true
	})) as any;

	if (existingOwnedStation) {
		return JSON.stringify({ ok: false, error: `Detii deja benzinaria #${Number(existingOwnedStation.id)}.` });
	}

	const data = await Core.GetPlayerData(player);
	if (!data || !data.money) {
		return JSON.stringify({ ok: false, error: 'Date jucator indisponibile.' });
	}

	const buyPrice = roundMoney(clamp(Number(station.salePrice || GAS_STATION_DEFAULT_SALE_PRICE), GAS_STATION_SALE_PRICE_MIN, GAS_STATION_SALE_PRICE_MAX));
	if ((data.money.bank || 0) >= buyPrice) {
		data.money.bank = roundMoney(Number(data.money.bank || 0) - buyPrice);
	} else if ((data.money.cash || 0) >= buyPrice) {
		data.money.cash = roundMoney(Number(data.money.cash || 0) - buyPrice);
	} else {
		return JSON.stringify({ ok: false, error: `Nu ai suficienti bani pentru achizitie ($${buyPrice.toLocaleString('ro-RO')}).` });
	}

	station.ownerRgscId = buyerRgscId;
	station.storageLiters = 0;
	station.treasuryBalance = 0;
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'STATION_PURCHASE',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: buyPrice,
		meta: {
			storageResetToLiters: 0,
			treasuryResetTo: 0
		}
	});

	await Core.SavePlayer(player, data);
	await Core.SavePlayerToDatabase(player);
	player.call('client:banking:update', [roundMoney(Number(data.money.bank || 0)), roundMoney(Number(data.money.cash || 0))]);

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:ownerSetPrice', async (player: PlayerMp, stationId: number, pricePerLiter: number) => {
	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });
	if (Number(station.ownerRgscId) !== Number(player.rgscId)) {
		return JSON.stringify({ ok: false, error: 'You are not the owner.' });
	}

	const cleanPrice = round3(clamp(Number(pricePerLiter) || GAS_STATION_DEFAULT_PRICE, GAS_STATION_PRICE_MIN, GAS_STATION_PRICE_MAX));
	station.pricePerLiter = cleanPrice;
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'PRICE_CHANGE',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: cleanPrice,
		totalPrice: 0,
		meta: {}
	});

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:ownerBuyStorage', async (player: PlayerMp, stationId: number, litersRequested: number) => {
	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });
	if (Number(station.ownerRgscId) !== Number(player.rgscId)) {
		return JSON.stringify({ ok: false, error: 'You are not the owner.' });
	}

	const currentStorage = Number(station.storageLiters || 0);
	const capacity = Number(station.storageCapacityLiters || GAS_STATION_STORAGE_CAPACITY);
	const freeSpace = Math.max(0, capacity - currentStorage);
	const liters = round3(clamp(Number(litersRequested) || 0, 0, freeSpace));

	if (liters <= 0) {
		return JSON.stringify({ ok: false, error: 'No storage space available.' });
	}

	const totalCost = roundMoney(liters * GAS_STATION_WHOLESALE_PRICE);
	const treasury = Number(station.treasuryBalance || 0);
	const playerData = await Core.GetPlayerData(player);
	if (!playerData || !playerData.money) {
		return JSON.stringify({ ok: false, error: 'Date jucator indisponibile.' });
	}

	let usedFunding: 'TREASURY' | 'BANK' | 'CASH' = 'TREASURY';
	if (treasury >= totalCost) {
		station.treasuryBalance = roundMoney(treasury - totalCost);
	} else if ((playerData.money.bank || 0) >= totalCost) {
		playerData.money.bank = roundMoney(Number(playerData.money.bank || 0) - totalCost);
		usedFunding = 'BANK';
	} else if ((playerData.money.cash || 0) >= totalCost) {
		playerData.money.cash = roundMoney(Number(playerData.money.cash || 0) - totalCost);
		usedFunding = 'CASH';
	} else {
		return JSON.stringify({ ok: false, error: `Fonduri insuficiente. Cost reaprovizionare: $${totalCost.toFixed(2)}.` });
	}

	station.storageLiters = round3(currentStorage + liters);
	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'STORAGE_PURCHASE',
		actorRgscId: Number(player.rgscId),
		liters,
		unitPrice: GAS_STATION_WHOLESALE_PRICE,
		totalPrice: totalCost,
		meta: { funding: usedFunding }
	});

	if (usedFunding !== 'TREASURY') {
		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);
		player.call('client:banking:update', [roundMoney(Number(playerData.money.bank || 0)), roundMoney(Number(playerData.money.cash || 0))]);
	}

	await broadcastPublicData();
	return JSON.stringify({ ok: true });
});

mp.events.addProc('gasstation:ownerWithdrawTreasury', async (player: PlayerMp, stationId: number, amountRequested: number) => {
	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });
	if (Number(station.ownerRgscId) !== Number(player.rgscId)) {
		return JSON.stringify({ ok: false, error: 'You are not the owner.' });
	}

	const treasury = Number(station.treasuryBalance || 0);
	const amount = roundMoney(Math.max(0, Number(amountRequested) || 0));

	if (amount <= 0) {
		return JSON.stringify({ ok: false, error: 'Suma invalida.' });
	}

	if (treasury < amount) {
		return JSON.stringify({ ok: false, error: `Fonduri insuficiente in treasury. Disponibil: $${treasury.toFixed(2)}.` });
	}

	const playerData = await Core.GetPlayerData(player);
	if (!playerData || !playerData.money) {
		return JSON.stringify({ ok: false, error: 'Date jucator indisponibile.' });
	}

	station.treasuryBalance = roundMoney(treasury - amount);
	playerData.money.bank = roundMoney(Number(playerData.money.bank || 0) + amount);
    playerData.money.cash = roundMoney(Number(playerData.money.cash || 0));

	await station.save();

	await GasStationTransaction.create({
		gasStationId: stationId,
		type: 'TREASURY_WITHDRAW',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: amount,
		meta: {
			destination: 'BANK'
		}
	});

	await Core.SavePlayer(player, playerData);
	await Core.SavePlayerToDatabase(player);
	player.call('client:banking:update', [roundMoney(Number(playerData.money.bank || 0)), roundMoney(Number(playerData.money.cash || 0))]);

	await broadcastPublicData();
	return JSON.stringify({ ok: true, amount });
});

mp.events.addProc('gasstation:ownerGetSaleHistory', async (player: PlayerMp, stationId: number, limitInput?: number) => {
	const station = (await GasStation.findByPk(stationId)) as any;
	if (!station) return JSON.stringify({ ok: false, error: 'Station not found.' });
	if (Number(station.ownerRgscId) !== Number(player.rgscId)) {
		return JSON.stringify({ ok: false, error: 'You are not the owner.' });
	}

	const limit = clamp(Math.floor(Number(limitInput) || 40), 10, 120);

	const rows = (await GasStationTransaction.findAll({
		where: {
			gasStationId: Number(stationId),
			type: 'REFUEL_SALE'
		},
		attributes: ['id', 'liters', 'unitPrice', 'totalPrice', 'created_at'],
		order: [['created_at', 'DESC']],
		limit,
		raw: true
	})) as any[];

	const history = rows.map((row) => ({
		id: Number(row.id || 0),
		liters: round3(Number(row.liters || 0)),
		unitPrice: round3(Number(row.unitPrice || 0)),
		totalPrice: round3(Number(row.totalPrice || 0)),
		createdAt: row.created_at ? new Date(row.created_at).toISOString() : null
	}));

	return JSON.stringify({
		ok: true,
		stationId: Number(stationId),
		history
	});
});

mp.events.add('gasstation:linkPumpNearest', async (player: PlayerMp, stationId: number, pumpModel: string, x: number, y: number, z: number) => {
	if (!(await isAdmin(player))) {
		Chat.SendMessageToPlayer(player, 'Nu ai acces la linkpump.', 'error');
		return;
	}

	const station = cachedStations.find((item) => item.id === Number(stationId));
	if (!station) {
		Chat.SendMessageToPlayer(player, 'Gas station id invalid.', 'error');
		return;
	}

	const pumpPos = normalizePos({ x: Number(x), y: Number(y), z: Number(z) });
	if (!Number.isFinite(pumpPos.x) || !Number.isFinite(pumpPos.y) || !Number.isFinite(pumpPos.z)) {
		Chat.SendMessageToPlayer(player, 'Pozitie pompa invalida.', 'error');
		return;
	}

	const distToPlayer = distance(player.position, pumpPos);
	if (distToPlayer > LINK_DISTANCE_TO_PLAYER) {
		Chat.SendMessageToPlayer(player, 'Esti prea departe de pompa pentru link.', 'error');
		return;
	}

	let existing = cachedPumps.find((pump) => {
		if (pump.dimension !== player.dimension) return false;
		return distance(pump.position, pumpPos) <= PUMP_MATCH_DISTANCE;
	});

	if (!existing) {
		existing = cachedPumps.find((pump) => distance(pump.position, pumpPos) <= PUMP_MATCH_DISTANCE);
	}

	if (existing) {
		await GasStationPump.update(
			{
				gasStationId: station.id,
				pumpModel: String(pumpModel || existing.pumpModel || 'unknown'),
				position: pumpPos,
				dimension: player.dimension
			},
			{ where: { id: existing.id } }
		);
	} else {
		await GasStationPump.create({
			gasStationId: station.id,
			pumpModel: String(pumpModel || 'unknown'),
			position: pumpPos,
			dimension: player.dimension
		});
	}

	await GasStationTransaction.create({
		gasStationId: station.id,
		type: 'PUMP_LINK',
		actorRgscId: Number(player.rgscId),
		liters: 0,
		unitPrice: 0,
		totalPrice: 0,
		meta: {
			position: pumpPos,
			pumpModel: String(pumpModel || 'unknown'),
			dimension: player.dimension
		}
	});

	await broadcastPublicData();
	Chat.SendMessageToPlayer(player, `Pompa a fost legata la benzinaria #${station.id}.`, 'success');
});

refreshCache().catch((error) => {
	console.error('[GasStations] Failed to warm cache:', error);
});
