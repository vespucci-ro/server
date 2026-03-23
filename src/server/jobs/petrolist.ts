
// ==========================================
// SERVER-SIDE
// ==========================================
import { Job } from '.';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { getWorkingOilWellCount } from '../vehicles/petrolist';

const PETROLIST_JOB_NAME = 'Petrolist';
const PETROLIST_JOB_POS = new mp.Vector3(-59.99184036254883, -2518.119384765625, 7.401167869567871);

function isTankerModelName(model: unknown) {
	const normalized = String(model || '')
		.toLowerCase()
		.trim()
		.replace(/\s+/g, '');
	return normalized === 'mtanker2';
}

async function findOwnedTanker(player: PlayerMp) {
	const vehicles = (await OwnedVehicle.findAll({
		where: { ownerRgscId: Number(player.rgscId) },
		raw: true
	})) as any[];

	return vehicles.find((vehicle) => isTankerModelName(vehicle?.model)) || null;
}

Job.Register({
	name: PETROLIST_JOB_NAME,
	description: 'Transporti petrol de la Oil Well, procesezi la rafinarie si livrezi combustibil la benzinarii.',
	color: 'text-amber-400',
	requiredHours: 250,
	features: [
		{ name: 'Vehicul', icon: 'fa-solid fa-truck', color: 'amber-400', value: 'Necesita mtanker2 personal' },
		{ name: 'Task', icon: 'fa-solid fa-oil-can', color: 'orange-500', value: 'Incarcare, rafinare, livrare' },
		{ name: 'Plata', icon: 'fa-solid fa-sack-dollar', color: 'green-400', value: 'Dinamic dupa litri livrati' }
	],
	blip: {
		sprite: 477,
		color: 46,
		scale: 0.9,
		shortRange: true,
		name: 'Petrolist'
	},
	position: PETROLIST_JOB_POS,
	async onStart(player: PlayerMp) {
		const workingWells = await getWorkingOilWellCount();
		if (workingWells === 0) {
			player.call('Notifications:Show', ['error', 'Petrolist', 'Nu exista puturi de petrol functionale in acest moment. Incearca mai tarziu.']);
			setTimeout(() => {
				if (mp.players.exists(player)) {
					Job.Stop(player);
				}
			}, 50);
			return;
		}

		const ownedTanker = await findOwnedTanker(player);
		if (!ownedTanker) {
			player.call('Notifications:Show', ['error', 'Petrolist', 'Nu poti porni jobul pentru ca nu ai un mtanker2 personal. Cumpara unul mai intai.']);
			setTimeout(() => {
				if (mp.players.exists(player)) {
					Job.Stop(player);
				}
			}, 50);
			return;
		}

		player.setVariable('petrolist:jobActive', true);
		player.call('job:petrolist:start');
		player.call('petrolist:sync', [JSON.stringify({ ok: true, reset: true })]);
		player.call('Notifications:Show', ['success', 'Petrolist', 'Job pornit. Scoate cisterna din garaj si mergi la Oil Well.']);
	},
	onStop(player: PlayerMp) {
		player.setVariable('petrolist:jobActive', false);
		player.call('job:petrolist:stop');
		mp.events.call('petrolist:sessionReset', player);
	}
});