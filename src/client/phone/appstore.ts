import { NUI } from '@/nui/browser';

mp.events.add('phone:appstore:get', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:appstore:get');
		NUI.call('phone:appstore:data', result);
	} catch (e) {
		console.error('[PHONE APPSTORE CLIENT] Failed to fetch app store data:', e);
		NUI.call('phone:appstore:data', JSON.stringify({
			success: true,
			message: 'Client fallback',
			apps: [
				{ id: 'vaymo', name: 'Vaymo', description: 'Transport rides and taxi workflows.', sizeMb: 145, icon: 'fa-solid fa-taxi', color: '#0ea5e9' },
				{ id: 'auctions', name: 'Auctions', description: 'Bid and list vehicles in live auctions.', sizeMb: 92, icon: 'fa-solid fa-gavel', color: '#8b5cf6' },
				{ id: 'fotogram', name: 'FotoGram', description: 'Social feed, stories and media sharing.', sizeMb: 210, icon: 'fa-brands fa-instagram', color: '#E1306C' },
				{ id: 'gasstation', name: 'Gas Station', description: 'Manage your gas station business.', sizeMb: 128, icon: 'fa-solid fa-gas-pump', color: '#ff3251' }
			],
			installedApps: []
		}));
	}
});

mp.events.add('phone:appstore:install', async (appId: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:appstore:install', String(appId || ''));
		NUI.call('phone:appstore:installResult', result);

		const refreshStore = await mp.events.callRemoteProc('phone:appstore:get');
		NUI.call('phone:appstore:data', refreshStore);

		const settingsResultJson = await mp.events.callRemoteProc('phone:settings:get');
		const settingsResult = JSON.parse(settingsResultJson || '{}');
		if (settingsResult?.success && settingsResult?.settings) {
			NUI.call('phone:settings:receive', JSON.stringify(settingsResult.settings));
		}
	} catch (e) {
		console.error('[PHONE APPSTORE CLIENT] Failed to install app:', e);
		NUI.call('phone:appstore:installResult', JSON.stringify({ success: false, message: 'Client error' }));
	}
});

mp.events.add('phone:appstore:uninstall', async (appId: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:appstore:uninstall', String(appId || ''));
		NUI.call('phone:appstore:installResult', result);

		const refreshStore = await mp.events.callRemoteProc('phone:appstore:get');
		NUI.call('phone:appstore:data', refreshStore);

		const settingsResultJson = await mp.events.callRemoteProc('phone:settings:get');
		const settingsResult = JSON.parse(settingsResultJson || '{}');
		if (settingsResult?.success && settingsResult?.settings) {
			NUI.call('phone:settings:receive', JSON.stringify(settingsResult.settings));
		}
	} catch (e) {
		console.error('[PHONE APPSTORE CLIENT] Failed to uninstall app:', e);
		NUI.call('phone:appstore:installResult', JSON.stringify({ success: false, message: 'Client error' }));
	}
});
