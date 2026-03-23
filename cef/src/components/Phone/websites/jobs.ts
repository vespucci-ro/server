export interface JobConfig {
	id: string;
	name: string;
	description: string;
	images: string[];
	tags: string[];
	payment: string;
	details: string[];
}

export const jobs: JobConfig[] = [
	{
		id: 'taxi',
		name: 'Taxi Driver',
		description: 'Pick up passengers and earn per trip with bonus tips.',
		images: ['/assets/phone/jobs/taxi.webp'],
		tags: ['Driving', 'Flexible', 'City'],
		payment: '$1200 / week + tips',
		details: [
			'Weekly salary paid every Monday.',
			'Bonus $50 for every 10 completed trips.',
			'Company vehicle provided (fuel included).'
		]
	},
	{
		id: 'delivery',
		name: 'Courier',
		description: 'Deliver parcels quickly across the city.',
		images: ['/assets/phone/jobs/courier.webp'],
		tags: ['Fast-paced', 'Route-based', 'Urban'],
		payment: '$900 / week + per delivery',
		details: [
			'Per delivery bonus starts after 15 deliveries/day.',
			'Priority routes unlock after 3 days of service.',
			'Lightweight cargo only.'
		]
	},
	{
		id: 'mechanic',
		name: 'Mechanic',
		description: 'Repair vehicles and earn with every completed service.',
		images: ['/assets/phone/jobs/mechanic.webp'],
		tags: ['Workshop', 'Skilled', 'Hands-on'],
		payment: '$1400 / week',
		details: [
			'Access to premium tools and lift bays.',
			'Overtime pay on weekends.',
			'Certification bonus after 5 repairs.'
		]
	},
	{
		id: 'security',
		name: 'Security Guard',
		description: 'Patrol and protect high-value locations.',
		images: ['/assets/phone/jobs/security.webp'],
		tags: ['Night shift', 'Patrol', 'Team'],
		payment: '$1100 / week',
		details: [
			'Night shift differential +$150/week.',
			'Equipment provided.',
			'Training session required on day one.'
		]
	}
];
