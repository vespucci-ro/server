import { BlipManager } from '@/miscs/blipmanager';
import { NUI } from '@/nui/browser';

type StationData = {
	id: number;
	name: string;
	position: { x: number; y: number; z: number };
	ownerRgscId: number | null;
	ownerName?: string | null;
	salePrice?: number;
	pricePerLiter: number;
	storageLiters: number;
	storageCapacityLiters: number;
	treasuryBalance: number;
	isActive: boolean;
};

type PumpData = {
	id: number;
	gasStationId: number;
	pumpModel: string;
	position: { x: number; y: number; z: number };
	dimension: number;
};

type SyncData = {
	constants: {
		minPrice: number;
		maxPrice: number;
		storageCapacity: number;
		wholesalePrice: number;
		defaultPrice: number;
		stationBuyPrice?: number;
	};
	stations: StationData[];
	pumps: PumpData[];
};

type NearbyPumpContext = {
	x: number;
	y: number;
	z: number;
	model: string;
	dimension: number;
	stationId: number | null;
	pricePerLiter: number;
};

const blipManager = new BlipManager();

let syncData: SyncData = {
	constants: {
		minPrice: 20,
		maxPrice: 32,
		storageCapacity: 10000,
		wholesalePrice: 18,
		defaultPrice: 25,
		stationBuyPrice: 1000000
	},
	stations: [],
	pumps: []
};

/*
|--------------------------------------------------------------------------
| FAST LOOKUP MAPS
|--------------------------------------------------------------------------
*/

const stationMap = new Map<number, StationData>();
const pumpMap = new Map<number, PumpData>();

/*
|--------------------------------------------------------------------------
| CONSTANTS
|--------------------------------------------------------------------------
*/

const gasPumpModels = [
	'prop_gas_pump_1d',
	'prop_gas_pump_old2',
	'prop_gas_pump_1c',
	'prop_gas_pump_old3',
	'prop_gas_pump_1a',
	'prop_gas_pump_1b'
];

const PUMP_INTERACT_DISTANCE = 1.6;
const PUMP_RENDER_DISTANCE = 10.0;
const STATION_RENDER_DISTANCE = 4.0;

/*
|--------------------------------------------------------------------------
| CACHED SPATIAL STATE
|--------------------------------------------------------------------------
*/

let cachedClosestPump: ReturnType<typeof getClosestPump> = null;
let cachedNearestStation: StationData | null = null;
let cachedNearestStationDistance = 999999;

let nearestPumpContext: NearbyPumpContext | null = null;
let nearestUnownedStationId: number | null = null;

/*
|--------------------------------------------------------------------------
| UTILS
|--------------------------------------------------------------------------
*/

function distSq(a: Vector3, b: Vector3) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return dx * dx + dy * dy + dz * dz;
}

function formatMoney(v: number) {
	return new Intl.NumberFormat('ro-RO').format(v);
}

function drawWorldText(text: string, x: number, y: number, z: number) {
	mp.game.graphics.drawText(text, [x, y, z], {
		scale: [0.3, 0.3],
		outline: true,
		centre: true,
		color: [255, 255, 255, 255]
	});
}

/*
|--------------------------------------------------------------------------
| BLIPS
|--------------------------------------------------------------------------
*/

function rebuildBlips() {
	blipManager.clearBlips();

	for (const s of syncData.stations) {
		blipManager.createBlip(
			s.name,
			new mp.Vector3(s.position.x, s.position.y, s.position.z),
			361,
			1,
			0.7,
			true
		);
	}
}

/*
|--------------------------------------------------------------------------
| LOOKUPS
|--------------------------------------------------------------------------
*/

function rebuildMaps() {
	stationMap.clear();
	pumpMap.clear();

	for (const s of syncData.stations)
		stationMap.set(s.id, s);

	for (const p of syncData.pumps)
		pumpMap.set(p.id, p);
}

/*
|--------------------------------------------------------------------------
| CLOSEST PUMP (FAST)
|--------------------------------------------------------------------------
*/

function getClosestPump(radius: number) {
	const player = mp.players.local;
	const pos = player.position;

	let best = null;
	let bestDist = radius * radius;

	for (const model of gasPumpModels) {

		const handle =
			mp.game.object.getClosestObjectOfType(
				pos.x,
				pos.y,
				pos.z,
				radius,
				mp.game.joaat(model),
				false,
				false,
				false
			);

		if (!handle) continue;

		const coords = mp.game.entity.getCoords(handle, true);

		const d =
			distSq(pos, coords);

		if (d < bestDist) {

			bestDist = d;

			best = {
				model,
				handle,
				position: coords,
				distance: Math.sqrt(d)
			};

		}
	}

	return best;
}

/*
|--------------------------------------------------------------------------
| SPATIAL UPDATE LOOP (200ms)
|--------------------------------------------------------------------------
*/

function spatialUpdate() {

	const player = mp.players.local;
	const pos = player.position;

	/*
	| Closest pump
	*/

	cachedClosestPump =
		getClosestPump(PUMP_RENDER_DISTANCE);

	/*
	| Closest station
	*/

	let bestStation = null;
	let bestDist = 999999;

	for (const s of syncData.stations) {

		const d =
			//@ts-ignore
			distSq(pos, s.position);

		if (d < bestDist) {

			bestDist = d;
			bestStation = s;

		}

	}

	cachedNearestStation =
		bestStation;

	cachedNearestStationDistance =
		Math.sqrt(bestDist);

}

/*
|--------------------------------------------------------------------------
| INTERVALS
|--------------------------------------------------------------------------
*/

setInterval(spatialUpdate, 200);
export function getNearbyPumpConstraintsForFuel(): {
	stationId: number | null;
	pricePerLiter: number;
	availableLiters: number;
	isLinked: boolean;
} {

	const defaultPrice =
		Number(syncData.constants.defaultPrice || 25);

	/*
	|--------------------------------------------------------------------------
	| NO PUMP NEARBY
	|--------------------------------------------------------------------------
	*/

	if (!nearestPumpContext) {

		return {

			stationId: null,
			pricePerLiter: defaultPrice,
			availableLiters: Number.MAX_SAFE_INTEGER,
			isLinked: false

		};

	}

	const stationId =
		nearestPumpContext.stationId;

	/*
	|--------------------------------------------------------------------------
	| PUMP NOT LINKED TO STATION
	|--------------------------------------------------------------------------
	*/

	if (!stationId) {

		return {

			stationId: null,
			pricePerLiter:
				Number(nearestPumpContext.pricePerLiter || defaultPrice),

			availableLiters: Number.MAX_SAFE_INTEGER,

			isLinked: false

		};

	}

	/*
	|--------------------------------------------------------------------------
	| FAST MAP LOOKUP (O(1))
	|--------------------------------------------------------------------------
	*/

	const station =
		stationMap.get(stationId);

	if (!station) {

		return {

			stationId,
			pricePerLiter:
				Number(nearestPumpContext.pricePerLiter || defaultPrice),

			availableLiters: 0,
			isLinked: true

		};

	}

	/*
	|--------------------------------------------------------------------------
	| VALID STATION
	|--------------------------------------------------------------------------
	*/

	return {

		stationId,

		pricePerLiter:
			Number(station.pricePerLiter || defaultPrice),

		availableLiters:
			Math.max(0, Number(station.storageLiters || 0)),

		isLinked: true

	};

}

/*
|--------------------------------------------------------------------------
| RENDER LOOP (FRAME ONLY)
|--------------------------------------------------------------------------
*/

mp.events.add('render', () => {

	const player = mp.players.local;

	const closestPump =
		cachedClosestPump;

	const nearestStation =
		cachedNearestStation;

	nearestPumpContext = null;
	nearestUnownedStationId = null;

	/*
	|--------------------------------------------------------------------------
	| DRAW STATION
	|--------------------------------------------------------------------------
	*/

	if (nearestStation &&
		cachedNearestStationDistance <= STATION_RENDER_DISTANCE) {

		const pos = nearestStation.position;

		drawWorldText(
			`~p~${nearestStation.name}`,
			pos.x,
			pos.y,
			pos.z + 0.3
		);

		if (!nearestStation.ownerRgscId) {

			drawWorldText(
				`~w~Apasa ~p~E ~w~pentru cumparare`,
				pos.x,
				pos.y,
				pos.z
			);

			nearestUnownedStationId =
				nearestStation.id;

		}
	}

	/*
	|--------------------------------------------------------------------------
	| DRAW PUMP
	|--------------------------------------------------------------------------
	*/

	if (!closestPump) return;

	const pumpPos =
		closestPump.position;

	mp.game.graphics.drawMarker(
		2,
		pumpPos.x,
		pumpPos.y,
		pumpPos.z,
		0, 0, 0,
		0, 0, 0,
		0.3, 0.3, 0.3,
		255, 50, 81, 200,
		false, true, 0, true, null, null, false
	);

	/*
	|--------------------------------------------------------------------------
	| RESOLVE STATION
	|--------------------------------------------------------------------------
	*/

	let stationId: number | null = null;
	let price =
		syncData.constants.defaultPrice;

	for (const pump of syncData.pumps) {

		if (
			//@ts-ignore
			distSq(pump.position, pumpPos)
			< 3 * 3
			&& pump.dimension === player.dimension
		) {

			stationId =
				pump.gasStationId;

			const st =
				stationMap.get(stationId);

			if (st)
				price = st.pricePerLiter;

			break;
		}

	}

	drawWorldText(
		`~p~Pret: $${formatMoney(price)}`,
		pumpPos.x,
		pumpPos.y,
		pumpPos.z + 0.8
	);

	nearestPumpContext = {

		x: pumpPos.x,
		y: pumpPos.y,
		z: pumpPos.z,
		model: closestPump.model,
		dimension: player.dimension,
		stationId,
		pricePerLiter: price

	};

});

/*
|--------------------------------------------------------------------------
| KEY HANDLER
|--------------------------------------------------------------------------
*/

mp.keys.bind(0x45, true, async () => {

	if (!nearestUnownedStationId)
		return;

	const res =
		await mp.events.callRemoteProc(
			'gasstation:buyStation',
			nearestUnownedStationId
		);

	if (!res)
		return;

	mp.events.call(
		'Notifications:Show',
		'success',
		'Gas Station',
		'Cumparata'
	);

});

/*
|--------------------------------------------------------------------------
| SYNC EVENTS
|--------------------------------------------------------------------------
*/

mp.events.add(
	'gasstation:syncPublicData',
	(payload: string) => {
		syncData =
			JSON.parse(payload);

		rebuildMaps();

		rebuildBlips();
	}
);

mp.events.add(
	'Core:PlayerReady',
	async () => {
		const data =
			await mp.events.callRemoteProc(
				'gasstation:getPublicData'
			);

		if (!data) return;

		syncData =
			JSON.parse(data);

		rebuildMaps();

		rebuildBlips();
	}
);

/*
|--------------------------------------------------------------------------
| TABLET OPEN/CLOSE BRIDGE
|--------------------------------------------------------------------------
*/

mp.events.add('gasstation:openAdminTablet', async () => {
	const payload = await mp.events.callRemoteProc('gasstation:adminGetData');

	if (!payload) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', 'Nu ai acces la tablet admin.');
		return;
	}

	NUI.call('gasstation:adminOpen', payload);
	NUI.SetFocus(true, true);
});

mp.events.add('gasstation:openOwnerTablet', async () => {
	const payload = await mp.events.callRemoteProc('gasstation:ownerGetData');

	if (!payload) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', 'Nu detii nicio benzinarie.');
		return;
	}

	NUI.call('gasstation:ownerOpen', payload);
	NUI.SetFocus(true, true);
});

mp.events.add('gasstation:ui_adminClose', () => {
	NUI.SetFocus(false, false);
});

mp.events.add('gasstation:ui_ownerClose', () => {
	NUI.SetFocus(false, false);
});

async function callGasStationProc(procName: string, ...args: any[]) {
	const response = await mp.events.callRemoteProc(procName, ...args);
	if (!response) {
		return { ok: false, error: 'Fara raspuns de la server.' };
	}

	try {
		return typeof response === 'string' ? JSON.parse(response) : response;
	} catch {
		return { ok: false, error: 'Raspuns invalid de la server.' };
	}
}

async function refreshOwnerTablet() {
	const payload = await mp.events.callRemoteProc('gasstation:ownerGetData');
	if (!payload) return;
	NUI.call('gasstation:ownerSync', payload);
}

mp.events.add('gasstation:ui_ownerRequestData', async () => {
	await refreshOwnerTablet();
});

mp.events.add('gasstation:ui_ownerRequestSaleHistory', async (stationId: number) => {
	const stationIdNum = Number(stationId);
	if (!Number.isFinite(stationIdNum) || stationIdNum <= 0) {
		NUI.call('gasstation:ownerHistory', JSON.stringify({ stationId: null, history: [] }));
		return;
	}

	const result = await callGasStationProc('gasstation:ownerGetSaleHistory', stationIdNum);

	if (!result?.ok) {
		NUI.call('gasstation:ownerHistory', JSON.stringify({ stationId: stationIdNum, history: [] }));
		return;
	}

	NUI.call('gasstation:ownerHistory', JSON.stringify({
		stationId: stationIdNum,
		history: Array.isArray(result.history) ? result.history : []
	}));
});

async function refreshAdminTablet() {
	const payload = await mp.events.callRemoteProc('gasstation:adminGetData');
	if (!payload) return;
	NUI.call('gasstation:adminSync', payload);
}

mp.events.add('gasstation:ui_ownerSetPrice', async (stationId: number, pricePerLiter: number) => {
	const result = await callGasStationProc('gasstation:ownerSetPrice', Number(stationId), Number(pricePerLiter));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Pretul a fost actualizat.');
	await refreshOwnerTablet();
});

mp.events.add('gasstation:ui_ownerBuyStorage', async (stationId: number, litersRequested: number) => {
	const result = await callGasStationProc('gasstation:ownerBuyStorage', Number(stationId), Number(litersRequested));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Stocul a fost reaprovizionat.');
	await refreshOwnerTablet();
});

mp.events.add('gasstation:ui_ownerWithdrawTreasury', async (stationId: number, amount: number) => {
	const result = await callGasStationProc('gasstation:ownerWithdrawTreasury', Number(stationId), Number(amount));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', `Ai retras $${Number(result?.amount || amount).toFixed(2)} in banca.`);
	await refreshOwnerTablet();
});

mp.events.add('gasstation:ui_adminCreateStation', async (name: string, salePriceInput: number) => {
	const result = await callGasStationProc('gasstation:adminCreateStation', String(name || ''), Number(salePriceInput));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Benzinaria a fost creata.');
	await refreshAdminTablet();
});

mp.events.add('gasstation:ui_adminAssignOwner', async (stationId: number, ownerPlayerDbId: number) => {
	const result = await callGasStationProc('gasstation:adminAssignOwner', Number(stationId), Number(ownerPlayerDbId));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Proprietarul a fost setat.');
	await refreshAdminTablet();
});

mp.events.add('gasstation:ui_adminRemoveOwner', async (stationId: number) => {
	const result = await callGasStationProc('gasstation:adminRemoveOwner', Number(stationId));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Proprietarul a fost eliminat.');
	await refreshAdminTablet();
});

mp.events.add('gasstation:ui_adminSetTreasury', async (stationId: number, amount: number) => {
	const result = await callGasStationProc('gasstation:adminSetTreasury', Number(stationId), Number(amount));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Treasury actualizat.');
	await refreshAdminTablet();
});

mp.events.add('gasstation:ui_adminDeleteStation', async (stationId: number) => {
	const result = await callGasStationProc('gasstation:adminDeleteStation', Number(stationId));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Benzinaria a fost stearsa.');
	await refreshAdminTablet();
});

mp.events.add('gasstation:ui_adminTeleportToStation', async (stationId: number) => {
	const result = await callGasStationProc('gasstation:adminTeleportToStation', Number(stationId));

	if (!result?.ok) {
		mp.events.call('Notifications:Show', 'error', 'Gas Station', String(result?.error || 'Operatie esuata.'));
		return;
	}

	mp.events.call('Notifications:Show', 'success', 'Gas Station', 'Te-ai teleportat la benzinarie.');
});

/*
|--------------------------------------------------------------------------
| EXPORT
|--------------------------------------------------------------------------
*/

export function getNearbyPumpContextForFuel() {
	return nearestPumpContext;
}
