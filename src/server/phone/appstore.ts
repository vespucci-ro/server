import { PhoneSettings } from '../database/models/PhoneSettings';
import { Players } from '../players/livecache';
import { Core } from '../core';

const INSTALLABLE_APPS = [
	{
		id: 'vaymo',
		name: 'Vaymo',
		description: 'Transport rides and taxi workflows.',
		sizeMb: 145,
		icon: 'fa-solid fa-taxi',
		color: '#0ea5e9'
	},
	{
		id: 'auctions',
		name: 'Auctions',
		description: 'Bid and list vehicles in live auctions.',
		sizeMb: 92,
		icon: 'fa-solid fa-gavel',
		color: '#8b5cf6'
	},
	{
		id: 'fotogram',
		name: 'FotoGram',
		description: 'Social feed, stories and media sharing.',
		sizeMb: 210,
		icon: 'fa-brands fa-instagram',
		color: '#E1306C'
	},
	{
		id: 'gasstation',
		name: 'Gas Station',
		description: 'Manage your gas station business.',
		sizeMb: 128,
		icon: 'fa-solid fa-gas-pump',
		color: '#ff3251'
	}
];

function sanitizeInstalledApps(value: any): string[] {
	if (!Array.isArray(value)) return [];
	const valid = new Set(INSTALLABLE_APPS.map((app) => app.id));
	return value.map((item) => String(item || '').trim()).filter((appId) => valid.has(appId));
}

async function generatePhoneNumber(): Promise<string> {
	let attempts = 0;
	const maxAttempts = 100;

	while (attempts < maxAttempts) {
		const firstPart = Math.floor(100 + Math.random() * 900);
		const secondPart = Math.floor(100 + Math.random() * 900);
		const phoneNumber = `${firstPart}-${secondPart}`;

		const existing = await PhoneSettings.findOne({ where: { phoneNumber } });
		if (!existing) {
			return phoneNumber;
		}

		attempts++;
	}

	const timestamp = Date.now().toString().slice(-6);
	return `${timestamp.slice(0, 3)}-${timestamp.slice(3)}`;
}

async function getOrCreatePhoneSettingsForPlayer(player: PlayerMp) {
	let playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		playerData = await Core.GetPlayerData(player);
	}
	if (!playerData || !playerData.id) return null;

	let settings = (await PhoneSettings.findOne({ where: { ownerId: playerData.id } })) as any;
	if (!settings) {
		const phoneNumber = await generatePhoneNumber();
		settings = (await PhoneSettings.create({
			ownerId: playerData.id,
			phoneNumber,
			brightness: 80,
			volume: 50,
			isSilent: false,
			background: 'https://i.imgur.com/MGKPSnK.png',
			installedApps: []
		})) as any;
	}

	const installedApps = sanitizeInstalledApps(settings.installedApps);
	if (JSON.stringify(installedApps) !== JSON.stringify(settings.installedApps || [])) {
		settings.installedApps = installedApps;
		await settings.save();
	}

	return settings;
}

mp.events.addProc('phone:appstore:get', async (player: PlayerMp) => {
	try {
		const settings = await getOrCreatePhoneSettingsForPlayer(player);
		if (!settings) {
			return JSON.stringify({ success: false, message: 'Player data not found', apps: [], installedApps: [] });
		}

		return JSON.stringify({
			success: true,
			apps: INSTALLABLE_APPS,
			installedApps: sanitizeInstalledApps(settings.installedApps)
		});
	} catch (e) {
		console.error('[PHONE APPSTORE] Failed to fetch app store data:', e);
		return JSON.stringify({ success: false, message: 'Database error', apps: [], installedApps: [] });
	}
});

mp.events.addProc('phone:appstore:install', async (player: PlayerMp, appIdInput: string) => {
	try {
		const appId = String(appIdInput || '').trim();
		const targetApp = INSTALLABLE_APPS.find((app) => app.id === appId);
		if (!targetApp) {
			return JSON.stringify({ success: false, message: 'Invalid app.' });
		}

		const settings = await getOrCreatePhoneSettingsForPlayer(player);
		if (!settings) {
			return JSON.stringify({ success: false, message: 'Player data not found' });
		}

		const installedApps = sanitizeInstalledApps(settings.installedApps);
		if (!installedApps.includes(appId)) {
			installedApps.push(appId);
			settings.installedApps = installedApps;
			await settings.save();
		}

		return JSON.stringify({
			success: true,
			appId,
			installedApps
		});
	} catch (e) {
		console.error('[PHONE APPSTORE] Failed to install app:', e);
		return JSON.stringify({ success: false, message: 'Database error' });
	}
});

mp.events.addProc('phone:appstore:uninstall', async (player: PlayerMp, appIdInput: string) => {
	try {
		const appId = String(appIdInput || '').trim();
		const targetApp = INSTALLABLE_APPS.find((app) => app.id === appId);
		if (!targetApp) {
			return JSON.stringify({ success: false, message: 'Invalid app.' });
		}

		const settings = await getOrCreatePhoneSettingsForPlayer(player);
		if (!settings) {
			return JSON.stringify({ success: false, message: 'Player data not found' });
		}

		const installedApps = sanitizeInstalledApps(settings.installedApps).filter((installedAppId) => installedAppId !== appId);
		settings.installedApps = installedApps;
		await settings.save();

		return JSON.stringify({
			success: true,
			appId,
			installedApps
		});
	} catch (e) {
		console.error('[PHONE APPSTORE] Failed to uninstall app:', e);
		return JSON.stringify({ success: false, message: 'Database error' });
	}
});
