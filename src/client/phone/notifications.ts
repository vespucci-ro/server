import { NUI } from '@/nui/browser';

mp.events.add('phone:spawnNotification', (app: string, title: string, description: string) => {
	NUI.call('phone:spawnNotification', app, title, description);
});
