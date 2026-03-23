import { NUI } from '@/nui/browser';

interface EdgeJobPayload {
	name: string;
	description: string;
	features: any[];
	position: { x: number; y: number; z: number } | null;
	requiredHours: number;
}

const normalizeJobForPhone = (entry: any): EdgeJobPayload => {
	const position = entry?.position;
	const hasPosition = position && Number.isFinite(Number(position.x)) && Number.isFinite(Number(position.y));

	return {
		name: String(entry?.name || 'Job'),
		description: String(entry?.description || ''),
		features: Array.isArray(entry?.features) ? entry.features : [],
		position: hasPosition
			? {
				x: Number(position.x || 0),
				y: Number(position.y || 0),
				z: Number(position.z || 0)
			}
			: null,
		requiredHours: Math.max(0, Math.floor(Number(entry?.requiredHours || 0)))
	};
};

mp.events.add('phone:edge:jobs:load', async () => {
	try {
		const jobs = await mp.events.callRemoteProc('job:getAllJobs');
		const normalized = Array.isArray(jobs)
			? jobs.map(normalizeJobForPhone).sort((a, b) => a.name.localeCompare(b.name))
			: [];

		NUI.call('phone:edge:jobs:data', JSON.stringify({
			success: true,
			jobs: normalized
		}));
	} catch (error) {
		console.error('[PHONE EDGE JOBS] Failed to load jobs:', error);
		NUI.call('phone:edge:jobs:data', JSON.stringify({
			success: false,
			message: 'Failed to load jobs',
			jobs: []
		}));
	}
});

mp.events.add('phone:edge:jobs:setWaypoint', (jobName: string, x: number, y: number) => {
	const targetX = Number(x || 0);
	const targetY = Number(y || 0);
	if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) {
		return;
	}

	mp.game.ui.setNewWaypoint(targetX, targetY);
	NUI.call('phone:spawnNotification', 'maps', 'GPS setat', `Ruta catre ${String(jobName || 'job')} a fost setata.`);
});
