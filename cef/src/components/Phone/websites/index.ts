import { ref } from 'vue';
import JobsSite from './JobsSite.vue';

export interface WebsiteConfig {
	id: string;
	name: string;
	description: string;
	url: string;
	component: any;
}

const initialWebsites: WebsiteConfig[] = [
	{
		id: 'jobs',
		name: 'City Jobs',
		description: 'Browse open roles and view payroll details.',
		url: 'jobs://board',
		component: JobsSite,
	},
];

export const websites = ref<WebsiteConfig[]>([...initialWebsites]);

export const registerWebsite = (site: WebsiteConfig) => {
	const exists = websites.value.find((entry) => entry.id === site.id);
	if (exists) return;
	websites.value.push(site);
};

export const removeWebsite = (siteId: string) => {
	websites.value = websites.value.filter((entry) => entry.id !== siteId);
};

export const setWebsites = (sites: WebsiteConfig[]) => {
	websites.value = [...sites];
};
