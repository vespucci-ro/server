
import { Players } from '../players/livecache';
import { PhoneSettings } from '../database/models/PhoneSettings';

// Normalize phone number (handle with/without dashes)
function normalizePhone(phone: string): string {
	if (!phone) return '';
	const trimmed = phone.trim();
	if (trimmed.length === 6 && !trimmed.includes('-')) {
		return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
	}
	return trimmed;
}

interface SharedLocation {
	id: string;
	fromPlayerId: number;
	toPhone: string;
	position: { x: number; y: number };
	duration: number; // in minutes, -1 for unlimited
	startTime: number;
	expiresAt: number; // timestamp
}

const sharedLocations = new Map<string, SharedLocation>();

// Helper to find player by phone number
async function findPlayerByPhone(phone: string): Promise<PlayerMp | null> {
	console.log(`[MAPS] Finding player by phone: "${phone}"`);
	const formatted = normalizePhone(phone);
	console.log(`[MAPS] Normalized phone: "${formatted}"`);

	let settings = await PhoneSettings.findOne({ where: { phoneNumber: formatted } });
	console.log(`[MAPS] Query 1 (formatted "${formatted}"): ${settings ? 'FOUND' : 'NOT FOUND'}`);

	// Try without dash if not found
	if (!settings && formatted.includes('-')) {
		const withoutDash = formatted.replace('-', '');
		console.log(`[MAPS] Trying without dash: "${withoutDash}"`);
		settings = await PhoneSettings.findOne({ where: { phoneNumber: withoutDash } });
		console.log(`[MAPS] Query 2 (without dash "${withoutDash}"): ${settings ? 'FOUND' : 'NOT FOUND'}`);
	}

	// Try with dash if not found
	if (!settings && !formatted.includes('-') && formatted.length === 6) {
		const withDash = `${formatted.slice(0, 3)}-${formatted.slice(3)}`;
		console.log(`[MAPS] Trying with dash: "${withDash}"`);
		settings = await PhoneSettings.findOne({ where: { phoneNumber: withDash } });
		console.log(`[MAPS] Query 3 (with dash "${withDash}"): ${settings ? 'FOUND' : 'NOT FOUND'}`);
	}

	if (!settings) {
		console.log(`[MAPS] Phone number "${phone}" not found in database after trying all formats`);
		return null;
	}

	const ownerId = (settings as any).ownerId;
	console.log(`[MAPS] Found ownerId: ${ownerId}`);

	// Find the actual player object using the same pattern as phone-calls.ts
	const targetPlayer = mp.players.toArray().find(p => {
		const pd = Players.get(parseInt(p.rgscId));
		if (pd) {
			console.log(`[MAPS] Checking player ${p.name} - pd.id: ${pd.id} vs ownerId: ${ownerId}`);
			return pd.id === ownerId;
		}
		return false;
	});

	if (!targetPlayer) {
		console.log(`[MAPS] Player object not found in mp.players for ownerId ${ownerId}`);
	} else {
		console.log(`[MAPS] Found player: ${targetPlayer.name}`);
	}
	//@ts-ignore
	return targetPlayer;
}

export function shareLocation(player: PlayerMp, targetPhone: string, duration: number, x: number, y: number) {
	const playerId = player.id;
	const shareId = `share_${playerId}_${targetPhone}_${Date.now()}`;

	const locationShare: SharedLocation = {
		id: shareId,
		fromPlayerId: playerId,
		toPhone: targetPhone,
		position: { x, y },
		duration,
		startTime: Date.now(),
		expiresAt: duration === -1 ? -1 : Date.now() + duration * 60 * 1000
	};

	sharedLocations.set(shareId, locationShare);

	console.log(`[MAPS SERVER] Sharing location from ${player.name} to ${targetPhone}`);

	// Find player with this phone number and notify them
	findPlayerByPhone(targetPhone).then(targetPlayer => {
		if (targetPlayer) {
			// Get sender's character name from livecache
			const senderData = Players.get(parseInt(player.rgscId));
			const senderName = senderData?.character?.name || player.name;

			console.log(`[MAPS SERVER] Found target player: ${targetPlayer.name}, sending location from ${senderName}`);
			targetPlayer.call('phone:maps:receiveLocation', [
				shareId,
				senderName,
				x,
				y,
				duration,
				Date.now()
			]);
		} else {
			console.log(`[MAPS SERVER] Target player not found for phone: ${targetPhone}`);
		}
	});

	// Log
	console.log(`[MAPS] ${player.name} is sharing location with ${targetPhone} for ${duration === -1 ? 'unlimited' : duration + ' minutes'}`);

	// Setup expiration timer if not unlimited
	if (duration !== -1) {
		setTimeout(() => {
			stopSharing(shareId);
		}, duration * 60 * 1000);
	}

	// Return shareId to client so it can track it
	console.log(`[MAPS] Returning shareId: ${shareId}`);
	return shareId;
}

export function stopSharing(shareId: string) {
	console.log(`[MAPS] stopSharing called for shareId: ${shareId}`);
	const share = sharedLocations.get(shareId);
	if (!share) {
		console.log(`[MAPS] WARNING: Share ${shareId} not found`);
		return;
	}

	console.log(`[MAPS] Notifying receiver at phone: ${share.toPhone}`);
	// Notify receiver that sharing stopped
	findPlayerByPhone(share.toPhone).then(targetPlayer => {
		if (targetPlayer) {
			console.log(`[MAPS] Sending stopLocation to ${targetPlayer.name}`);
			targetPlayer.call('phone:maps:stopLocation', [shareId]);
		} else {
			console.log(`[MAPS] WARNING: Target player not found for phone ${share.toPhone}`);
		}
	});

	sharedLocations.delete(shareId);
	console.log(`[MAPS] Location sharing stopped and removed from map: ${shareId}`);
}

export function getSharedLocations(phone: string): SharedLocation[] {
	const locations: SharedLocation[] = [];

	sharedLocations.forEach(share => {
		// Check if share is expired
		if (share.expiresAt !== -1 && share.expiresAt < Date.now()) {
			sharedLocations.delete(share.id);
			return;
		}

		// Only include shares sent to this phone
		if (share.toPhone === phone) {
			locations.push(share);
		}
	});

	return locations;
}

// Event handlers
mp.events.add('phone:maps:shareLocation', async (player: PlayerMp, targetPhone: string, duration: number, x: number, y: number) => {
	console.log(`[MAPS EVENT] Received shareLocation event from ${player.name}: targetPhone=${targetPhone}, duration=${duration}, x=${x}, y=${y}`);
	try {
		const shareId = shareLocation(player, targetPhone, duration, x, y);
		console.log(`[MAPS EVENT] shareLocation returned: ${shareId}`);
		// Send shareId back to client so it can track this share
		console.log(`[MAPS EVENT] Sending shareStarted to ${player.name} with shareId: ${shareId}`);
		player.call('phone:maps:shareStarted', [shareId, targetPhone]);
		console.log(`[MAPS EVENT] shareStarted sent successfully`);
	} catch (e) {
		console.error(`[MAPS EVENT] Error in shareLocation:`, e);
	}
});

mp.events.add('phone:maps:stopSharing', async (player: PlayerMp, shareId: string) => {
	console.log(`[MAPS SERVER] Received stopSharing from ${player.name}: shareId=${shareId}`);
	const share = sharedLocations.get(shareId);
	if (share && share.fromPlayerId === player.id) {
		console.log(`[MAPS SERVER] Share found and player matches, stopping...`);
		stopSharing(shareId);
	} else {
		if (!share) {
			console.log(`[MAPS SERVER] WARNING: Share ${shareId} not found in sharedLocations`);
			console.log(`[MAPS SERVER] Available shares:`, Array.from(sharedLocations.keys()));
		} else {
			console.log(`[MAPS SERVER] WARNING: Player ID mismatch. Share.fromPlayerId=${share.fromPlayerId}, player.id=${player.id}`);
		}
	}
});

// Event handler for position updates from client
mp.events.add('phone:maps:updatePosition', async (player: PlayerMp, shareId: string, x: number, y: number) => {
	console.log(`[MAPS SERVER] Received position update from ${player.name} for share ${shareId}: x=${x}, y=${y}`);
	const share = sharedLocations.get(shareId);
	if (!share || share.fromPlayerId !== player.id) {
		console.log(`[MAPS SERVER] Share not found or player mismatch`);
		return;
	}

	// Update position in share data
	share.position.x = x;
	share.position.y = y;

	// Forward to receiver
	findPlayerByPhone(share.toPhone).then(targetPlayer => {
		if (targetPlayer) {
			console.log(`[MAPS SERVER] Forwarding position to ${targetPlayer.name}`);
			targetPlayer.call('phone:maps:updateLocation', [shareId, x, y]);
		} else {
			console.log(`[MAPS SERVER] Target player not found`);
		}
	});
});
