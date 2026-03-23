import { NUI } from "@/nui/browser";

const cameraData = {
	selfiemode: false,
	active: false,
}

const callRemoteProcWithTimeout = (name: string, args: any[], timeoutMs: number) => {
	return Promise.race([
		mp.events.callRemoteProc(name, ...args),
		new Promise((_, reject) => setTimeout(() => reject(new Error('Remote proc timeout')), timeoutMs)),
	]);
};

function openCamera(){
	if(!cameraData.active){
		cameraData.active = true;
		mp.game.mobile.createMobilePhone(0);
		mp.game.mobile.setMobilePhoneScale(0);
		mp.game.mobile.cellCamActivate(true, true);
		mp.game.invoke('0x015C49A93E3E086E', false);
	}
}

function closeCamera(){
	if(cameraData.active){
		cameraData.active = false;
		mp.game.mobile.cellCamActivate(false, false);
		mp.game.mobile.destroyPhone();
	}
}

function switchCameraMode(){
	cameraData.selfiemode = !cameraData.selfiemode;
	mp.game.invoke('0x015C49A93E3E086E', cameraData.selfiemode);
}

// Event handlers from VUE
mp.events.add('phone:camera:open', () => {
	console.log('[CAMERA CLIENT] Opening camera');
	openCamera();
});

mp.events.add('phone:camera:close', () => {
	console.log('[CAMERA CLIENT] Closing camera');
	closeCamera();
});

mp.events.add('phone:camera:switch', () => {
	console.log('[CAMERA CLIENT] Switching camera mode');
	switchCameraMode();
	NUI.call('phone:camera:modeSwitched', cameraData.selfiemode);
});

mp.events.add('phone:camera:takePhoto', async () => {
	console.log('[CAMERA CLIENT] Taking photo');
	if(cameraData.active){
		// Generate unique photo ID
		const photoId = `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

		// Get player identifier for folder organization
		const playerData = mp.players.local.getVariable('characterData');
		const playerIdentifier = playerData ? playerData.id : 'unknown';

		const fileName = `${photoId}.jpg`;
		console.log('[CAMERA CLIENT] Taking screenshot:', fileName);

		// Take screenshot (type 0 = JPG)
		mp.gui.takeScreenshot(fileName, 0, 100, 0);

		// Wait briefly for screenshot to be available via screenshots://
		setTimeout(() => {
			NUI.call('phone:camera:screenshotReady', JSON.stringify({
				photoId: photoId,
				fileName: fileName,
				playerIdentifier,
				isSelfie: cameraData.selfiemode,
			}));
		}, 300);
	}
});

// Save photo metadata to DB after CEF saves the file
mp.events.add('phone:camera:savePhotoMeta', async (photoId: string) => {
	try {
		const resultJson = await callRemoteProcWithTimeout(
			'phone:camera:savePhotoMeta',
			[photoId],
			5000
		);
		console.log('[CAMERA CLIENT] Photo meta saved response:', resultJson);
	} catch (e) {
		console.error('[CAMERA CLIENT] Error saving photo meta:', e);
	}
});

mp.events.add('phone:camera:saveVideoMeta', async (videoId: string) => {
	try {
		const resultJson = await callRemoteProcWithTimeout(
			'phone:camera:saveVideoMeta',
			[videoId],
			5000
		);
		console.log('[CAMERA CLIENT] Video meta saved response:', resultJson);
	} catch (e) {
		console.error('[CAMERA CLIENT] Error saving video meta:', e);
	}
});
