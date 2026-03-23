import { Job } from '.';

const OIL_WELL_JOB_NAME = 'Lacatus mecanic';

Job.Register({
	name: OIL_WELL_JOB_NAME,
	description: 'Mentine sondele petroliere functionale. Repara sondele defecte pentru a mentine productia activa.',
	color: 'text-red-400',
	requiredHours: 200,
	features: [
		{ name: 'Plata', icon: 'fa-solid fa-sack-dollar', color: 'green-400', value: '$7,000 / reparatie' },
		{ name: 'Task', icon: 'fa-solid fa-screwdriver-wrench', color: 'red-500', value: 'Repari sondele defecte' },
		{ name: 'Dinamica', icon: 'fa-solid fa-clock-rotate-left', color: 'amber-400', value: 'Defecte random la 30 min' }
	],
	blip: {
		sprite: 652,
		color: 1,
		scale: 0.9,
		shortRange: true,
		name: 'Lacatus mecanic'
	},
	// {x: 285.693115234375, y: -3029.078369140625, z: 6.1423020362854, h: 86.91239166259766}
	position: new mp.Vector3(285.693, -3029.078, 6.142),
	async onStart(player: PlayerMp) {
		player.setVariable('oilwell:jobActive', true);
		player.call('job:oilwell:start');
		//{x: 296.8576354980469, y: -3018.82568359375, z: 5.916991233825684, h: -3.2769060134887695}
		let jobVeh = mp.vehicles.new(mp.joaat('bison2'), new mp.Vector3(296.857, -3018.825, 5.916), {
			heading: -3.276,
			dimension: player.dimension,
			numberPlate: 'OIL',
			color: [[300, 300], [300, 300]]
		})
		jobVeh.controller = player;

		await new Promise((resolve) => setTimeout(resolve, 300)); // Small delay to ensure vehicle is created before setting variables

		jobVeh.setVariable('jobVehicle', true);
		jobVeh.setVariable('oilwell:vehicle', true);
		jobVeh.setVariable('owner', player.rgscId);
		Job.SetJobVehicle(player, jobVeh);

		player.putIntoVehicle(jobVeh, 0);
	},
	onStop(player: PlayerMp) {
		player.setVariable('oilwell:jobActive', false);
		player.call('job:oilwell:stop');
	}
});
