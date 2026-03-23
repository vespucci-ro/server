import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';
import { NUI } from '@/nui/browser';
import { blipManager } from '../index';
let CNN_POS = { x: -594.7916259765625, y: -929.8604125976562, z: 23.869617462158203, h: -87.43866729736328 };

// Open CNN Ad Publish Menu
export function openCNNAdMenu() {
	NUI.call('Hud:OpenPublishAdMenu');
}

// Close CNN Ad Publish Menu
export function closeCNNAdMenu() {
	NUI.call('Hud:ClosePublishAdMenu');
	NUI.SetFocus(false, false);
}

mp.events.add('client:nui:toggleFocus', (shouldFocus: boolean) => {
	NUI.SetFocus(shouldFocus, shouldFocus);
});

// Add CNN Ad to display queue (called from server)
mp.events.add('client:cnn:addAd', (type: string, content: string, phoneNumber: string, playerName: string, playerSurname: string) => {
	NUI.call('Hud:AddCNNAd', type, content, phoneNumber, playerName, playerSurname);
});

// Handle publish ad from NUI
mp.events.add('client:cnn:publishAd', (type: string, content: string) => {
	// Calculate word count
	const wordCount = content.trim().split(/\s+/).length;
	NUI.SetFocus(false, false);

	// Send to server for processing
	mp.events.callRemote('server:cnn:publishAd', type, content, wordCount);
});
mp.events.add('Core:PlayerReady', () => {
	// mp.game.cam.doScreenFadeIn(1000);

	blipManager.createBlip('CNN', new mp.Vector3(CNN_POS.x, CNN_POS.y, CNN_POS.z), 459, 1, 0.8, true);
});

// Command to open CNN ad menu

Keybinds.register(
	'Open CNN Ad Menu',
	true,
	() => {
		let distance = Math.sqrt(
			Math.pow(mp.players.local.position.x - CNN_POS.x, 2) +
				Math.pow(mp.players.local.position.y - CNN_POS.y, 2) +
				Math.pow(mp.players.local.position.z - CNN_POS.z, 2)
		);
		if (distance < 3) {
			openCNNAdMenu();
		}
	},
	Key.E
);

mp.events.add('render', () => {
	let distance = Math.sqrt(
		Math.pow(mp.players.local.position.x - CNN_POS.x, 2) +
			Math.pow(mp.players.local.position.y - CNN_POS.y, 2) +
			Math.pow(mp.players.local.position.z - CNN_POS.z, 2)
	);
	if (distance < 3) {
		mp.game.graphics.drawText(
			`~r~Centru publicitar~n~~w~Apasa ~r~E~w~ pentru a pune un anunt!~n~~r~75$/cuvant.`,
			[CNN_POS.x, CNN_POS.y, CNN_POS.z],
			{
				font: 0,
				color: [255, 255, 255, 255],
				scale: [0.3, 0.3],
				outline: true
			}
		);
	}
});
