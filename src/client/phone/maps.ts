import { NUI } from "@/nui/browser";

interface ReceivedLocation {
	id: string;
	senderName: string;
	position: { x: number; y: number };
	duration: number;
	receivedAt: number;
}

const receivedLocations: Map<string, ReceivedLocation> = new Map();

// Track shares we're sending
interface ActiveShare {
	shareId: string;
	targetPhone: string;
	interval: number;
}
const activeShares: Map<string, ActiveShare> = new Map();

// Send player position to CEF when requested
mp.events.add('phone:maps:requestPosition', () => {
	const player = mp.players.local;
	if (player && player.position) {
		NUI.call('phone:maps:receivePosition', player.position.x, player.position.y);
	}
});

// Event from server: sharing started successfully
mp.events.add('phone:maps:shareStarted', (shareId: string, targetPhone: string) => {
	console.log(`[CLIENT MAPS] !!! Share started event received: shareId=${shareId}, targetPhone=${targetPhone}`);

	// Create interval to send position updates every 500ms
	const interval = setInterval(() => {
		const player = mp.players.local;
		if (player && player.position) {
			console.log(`[CLIENT MAPS] Sending position update for share ${shareId}: x=${player.position.x}, y=${player.position.y}`);
			mp.events.callRemote('phone:maps:updatePosition', shareId, player.position.x, player.position.y);
		}
	}, 500);

	activeShares.set(shareId, { shareId, targetPhone, interval });
});

// Event from server: location shared with us
mp.events.add('phone:maps:receiveLocation', (shareId: string, senderName: string, x: number, y: number, duration: number, timestamp: number) => {
	const location: ReceivedLocation = {
		id: shareId,
		senderName,
		position: { x, y },
		duration,
		receivedAt: timestamp
	};

	receivedLocations.set(shareId, location);

	// Trigger UI update
	NUI.call('phone:maps:updateReceived', JSON.stringify(Array.from(receivedLocations.values())));

	// Show notification
	NUI.call('phone:spawnNotification', 'maps', 'Location Shared', `${senderName} shared their location with you`);

	console.log(`[CLIENT MAPS] Received location from ${senderName}`);

	// Auto-remove if duration expires
	if (duration !== -1) {
		setTimeout(() => {
			receivedLocations.delete(shareId);
			NUI.call('phone:maps:updateReceived', JSON.stringify(Array.from(receivedLocations.values())));
		}, duration * 60 * 1000);
	}
});

// Event from server: location sharing stopped
mp.events.add('phone:maps:stopLocation', (shareId: string) => {
	receivedLocations.delete(shareId);
	NUI.call('phone:maps:updateReceived', JSON.stringify(Array.from(receivedLocations.values())));
	console.log(`[CLIENT MAPS] Location sharing stopped: ${shareId}`);
});

// Event from server: update position of shared location
mp.events.add('phone:maps:updateLocation', (shareId: string, x: number, y: number) => {
	console.log(`[CLIENT MAPS] Received position update for share ${shareId}: x=${x}, y=${y}`);
	const location = receivedLocations.get(shareId);
	if (location) {
		console.log(`[CLIENT MAPS] Updating location from (${location.position.x}, ${location.position.y}) to (${x}, ${y})`);
		location.position.x = x;
		location.position.y = y;
		NUI.call('phone:maps:updateReceived', JSON.stringify(Array.from(receivedLocations.values())));
	} else {
		console.log(`[CLIENT MAPS] Location ${shareId} not found in receivedLocations`);
	}
});

// Event from server: show marker on map for other player in call
mp.events.add('phone:maps:addMarker', (label: string, x: number, y: number, color: string) => {
	NUI.call('phone:maps:marker', label, x, y, color);
});

// Event from CEF: share location with someone (forward to server)
mp.events.add('phone:maps:shareLocation', (targetPhone: string, duration: number, x: number, y: number) => {
	console.log(`[CLIENT MAPS] Forwarding shareLocation to server: targetPhone=${targetPhone}, duration=${duration}, x=${x}, y=${y}`);
	mp.events.callRemote('phone:maps:shareLocation', targetPhone, duration, x, y);
});

// Event from CEF: stop sharing location (forward to server)
mp.events.add('phone:maps:stopSharing', (shareId: string) => {
	console.log(`[CLIENT MAPS] !!! stopSharing received from UI: shareId=${shareId}`);
	console.log(`[CLIENT MAPS] Active shares:`, Array.from(activeShares.keys()));

	// Clear interval if exists
	const share = activeShares.get(shareId);
	if (share) {
		console.log(`[CLIENT MAPS] Found active share, clearing interval`);
		clearInterval(share.interval);
		activeShares.delete(shareId);
		console.log(`[CLIENT MAPS] Interval cleared and share removed from activeShares`);
	} else {
		console.log(`[CLIENT MAPS] WARNING: Share ${shareId} not found in activeShares`);
	}

	console.log(`[CLIENT MAPS] Calling server to stop share: ${shareId}`);
	mp.events.callRemote('phone:maps:stopSharing', shareId);
});

// Event from CEF: get existing received locations
mp.events.add('phone:maps:getReceived', () => {
	console.log(`[CLIENT MAPS] Sending ${receivedLocations.size} received locations to UI`);
	NUI.call('phone:maps:updateReceived', JSON.stringify(Array.from(receivedLocations.values())));
});
