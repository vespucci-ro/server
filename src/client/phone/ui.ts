import { NUI } from '@/nui/browser';
import { Keybinds } from '@/keybinds';
import { Notifications } from '@/nui/notifications';
import { hasItemLocally } from '../inventory';
import { playAnim, stopAnim } from '@/miscs/animation';

let phoneOpen = false;

function setPhoneState(visible: boolean) {
	if (phoneOpen === visible) return;
	phoneOpen = visible;

	if (visible) {
		NUI.call('phone:ui:open');
		playAnim('cellphone@', 'cellphone_text_read_base', 8.0, 8.0, -1, 49);
	} else {
		NUI.call('phone:ui:close');
		playAnim('cellphone@', 'cellphone_text_out', 8.0, 8.0, -1, 49);
		setTimeout(() => {
			if (!phoneOpen) stopAnim();
		}, 600);
	}
}

mp.events.add('phone:ui:open', () => {
	setPhoneState(true);
});

mp.events.add('phone:ui:close', () => {
	setPhoneState(false);
});

mp.events.add('phone:ui:toggle', (visible: boolean) => {
	setPhoneState(visible);
});

// L keybind to open/close phone (requires phone in inventory)
Keybinds.register('Toggle Phone', true, async () => {
	// Don't allow if cuffed
	if (mp.players.local.getVariable('cuffed') || mp.players.local.getVariable('handcuffed')) {
		return Notifications.show('error', 'Telefon', 'Nu poți folosi telefonul cât ești încătușat.');
	}

	// If phone is already open, close it
	if (phoneOpen) {
		setPhoneState(false);
		return;
	}

	// Check if player has phone in inventory locally
	const hasPhone = hasItemLocally('phone');
	if (!hasPhone) {
		return Notifications.show('error', 'Telefon', 'Nu ai un telefon în inventar.');
	}

	setPhoneState(true);
}, 0x4C, true); // L key
