export interface JobBoardEntry {
	id: string;
	name: string;
	description: string;
	tags: string[];
	payment: string;
	details: string[];
	position: { x: number; y: number; z: number } | null;
	requiredHours: number;
}

export interface RawServerJob {
	name?: string;
	description?: string;
	features?: Array<{ name?: string; value?: string }>;
	position?: { x?: number; y?: number; z?: number };
	requiredHours?: number;
}

const createJobId = (name: string) =>
	String(name || '')
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '') || 'job';

export const mapServerJobToBoardEntry = (job: RawServerJob): JobBoardEntry => {
	const name = String(job?.name || 'Job');
	const requiredHours = Math.max(0, Math.floor(Number(job?.requiredHours || 0)));
	const features = Array.isArray(job?.features) ? job.features : [];
	const paymentFeature = features.find((feature) => String(feature?.name || '').toLowerCase().includes('salariu') || String(feature?.name || '').toLowerCase().includes('plata'));
	const payment = String(paymentFeature?.value || 'Variabil');

	const details = features
		.filter((feature) => String(feature?.value || '').trim().length > 0)
		.map((feature) => `${String(feature?.name || 'Info')}: ${String(feature?.value || '')}`);

	if (requiredHours > 0) {
		details.unshift(`Necesita minimum ${requiredHours} ore jucate.`);
	}

	const pos = job?.position;
	const hasCoords = pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y));

	return {
		id: createJobId(name),
		name,
		description: String(job?.description || 'Fara descriere.'),
		tags: [requiredHours > 0 ? `Necesita ${requiredHours}h` : 'Fara cerinte ore', 'GPS disponibil'],
		payment,
		details,
		position: hasCoords
			? {
				x: Number(pos?.x || 0),
				y: Number(pos?.y || 0),
				z: Number(pos?.z || 0)
			}
			: null,
		requiredHours
	};
};

export const jobsFallback: JobBoardEntry[] = [];
