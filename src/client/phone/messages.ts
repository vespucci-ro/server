import { NUI } from '@/nui/browser';

export const PhoneMessagesClient = {
	loadThreads: async () => {
		try {
			const resultJson = await mp.events.callRemoteProc('phone:messages:getThreads');
			const result = JSON.parse(resultJson);
			if (result.success) {
				NUI.call('phone:messages:receiveThreads', JSON.stringify(result.threads));
			} else {
				console.error('[PHONE] Failed to load threads:', result.message);
				NUI.call('phone:messages:error', result.message);
			}
		} catch (e) {
			console.error('[PHONE] Error loading threads:', e);
			NUI.call('phone:messages:error', 'Failed to load messages');
		}
	},
	loadConversation: async (phoneNumber: string) => {
		try {
			const resultJson = await mp.events.callRemoteProc('phone:messages:getConversation', phoneNumber);
			const result = JSON.parse(resultJson);
			if (result.success) {
				NUI.call('phone:messages:receiveConversation', JSON.stringify(result));
			} else {
				console.error('[PHONE] Failed to load conversation:', result.message);
				NUI.call('phone:messages:error', result.message);
			}
		} catch (e) {
			console.error('[PHONE] Error loading conversation:', e);
			NUI.call('phone:messages:error', 'Failed to load conversation');
		}
	},
	sendMessage: async (phoneNumber: string, text: string) => {
		try {
			const resultJson = await mp.events.callRemoteProc('phone:messages:send', phoneNumber, text);
			const result = JSON.parse(resultJson);
			if (result.success) {
				NUI.call('phone:messages:sendSuccess', JSON.stringify(result.message));
			} else {
				console.error('[PHONE] Failed to send message:', result.message);
				NUI.call('phone:messages:error', result.message);
			}
		} catch (e) {
			console.error('[PHONE] Error sending message:', e);
			NUI.call('phone:messages:error', 'Failed to send message');
		}
	},
	sendLocation: async (phoneNumber: string) => {
		try {
			const pos = mp.players.local.position;
			const locationData = JSON.stringify({
				x: pos.x,
				y: pos.y,
				z: pos.z
			});

			const resultJson = await mp.events.callRemoteProc('phone:messages:sendLocation', phoneNumber, locationData);
			const result = JSON.parse(resultJson);
			if (result.success) {
				NUI.call('phone:messages:sendSuccess', JSON.stringify(result.message));
			} else {
				console.error('[PHONE] Failed to send location:', result.message);
				NUI.call('phone:messages:error', result.message);
			}
		} catch (e) {
			console.error('[PHONE] Error sending location:', e);
			NUI.call('phone:messages:error', 'Failed to send location');
		}
	},
	openLocation: (locationData: string) => {
		try {
			const coords = JSON.parse(locationData);
			mp.game.ui.setNewWaypoint(coords.x, coords.y);
			mp.game.audio.playSoundFrontend(-1, 'WAYPOINT_SET', 'HUD_FRONTEND_DEFAULT_SOUNDSET', true);
			console.log('[PHONE] Waypoint set to location:', coords);
		} catch (e) {
			console.error('[PHONE] Error setting waypoint:', e);
		}
	}
};

mp.events.add('phone:messages:loadThreads', () => {
	PhoneMessagesClient.loadThreads();
});

mp.events.add('phone:messages:loadConversation', (phoneNumber: string) => {
	PhoneMessagesClient.loadConversation(phoneNumber);
});

mp.events.add('phone:messages:send', (phoneNumber: string, text: string) => {
	PhoneMessagesClient.sendMessage(phoneNumber, text);
});

mp.events.add('phone:messages:sendLocation', (phoneNumber: string) => {
	PhoneMessagesClient.sendLocation(phoneNumber);
});

mp.events.add('phone:messages:openLocation', (locationData: string) => {
	PhoneMessagesClient.openLocation(locationData);
});

mp.events.add('phone:messages:new', (messageJson: string) => {
	console.log('[PHONE CLIENT] Received new message:', messageJson);
	NUI.call('phone:messages:receive', messageJson);
});
