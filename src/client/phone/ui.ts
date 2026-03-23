import { NUI } from '@/nui/browser';
import { Keybinds } from '@/keybinds';
import { Notifications } from '@/nui/notifications';
import { hasItemLocally } from '../inventory';

let phoneOpen = false;

mp.events.add('phone:ui:open', () => {
	phoneOpen = true;
	NUI.call('phone:ui:open');
});

mp.events.add('phone:ui:close', () => {
	phoneOpen = false;
	NUI.call('phone:ui:close');
});

mp.events.add('phone:ui:toggle', (visible: boolean) => {
	phoneOpen = visible;
	NUI.call('phone:ui:toggle', visible);
});

// L keybind to open/close phone (requires phone in inventory)
Keybinds.register('Toggle Phone', true, async () => {
	// Don't allow if cuffed
	if (mp.players.local.getVariable('cuffed') || mp.players.local.getVariable('handcuffed')) {
		return Notifications.show('error', 'Telefon', 'Nu poți folosi telefonul cât ești încătușat.');
	}

	// If phone is already open, close it
	if (phoneOpen) {
		phoneOpen = false;
		NUI.call('phone:ui:close');
		return;
	}

	// Check if player has phone in inventory locally
	const hasPhone = hasItemLocally('phone');
	if (!hasPhone) {
		return Notifications.show('error', 'Telefon', 'Nu ai un telefon în inventar.');
	}

	phoneOpen = true;
	NUI.call('phone:ui:open');
}, 0x4C, true); // L key
