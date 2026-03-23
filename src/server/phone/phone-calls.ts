import { Players } from '@/players/livecache';
import { playerToPlayer, playerToGlobal } from '../players/voice';
import { PhoneContact } from '../database/models/PhoneContacts';
import { PhoneCalls } from '../database/models/PhoneCalls';
import { PhoneSettings } from '../database/models/PhoneSettings';

type CallState = {
	callerId: number;
	callerName: string;
	callerPhoneNumber: string;
	receiverId: number;
	receiverName: string;
	receiverPhoneNumber: string;
	status: 'ringing' | 'active' | 'ended';
	startTime?: number;
};

class PhoneCallSystem {
	private activeCalls: Map<string, CallState> = new Map(); // key: "callerId-receiverId"

	private getCallKey(callerId: number, receiverId: number): string {
		return `${Math.min(callerId, receiverId)}-${Math.max(callerId, receiverId)}`;
	}

	private async getPlayerPhoneNumber(playerId: number): Promise<string> {
		const settings = await PhoneSettings.findOne({ where: { ownerId: playerId } });
		return settings ? (settings.toJSON() as any).phoneNumber : 'Unknown';
	}

	private async getContactName(ownerId: number, phoneNumber: string): Promise<string | null> {
		// Try exact match first
		let contact = await PhoneContact.findOne({
			where: { ownerId, phone: phoneNumber },
		});

		// If no match, try without dashes (in case contact was saved without dash)
		if (!contact && phoneNumber.includes('-')) {
			const phoneWithoutDash = phoneNumber.replace('-', '');
			contact = await PhoneContact.findOne({
				where: { ownerId, phone: phoneWithoutDash },
			});
		}

		// If no match, try with dash (in case contact was saved with dash)
		if (!contact && !phoneNumber.includes('-') && phoneNumber.length === 6) {
			const phoneWithDash = `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
			contact = await PhoneContact.findOne({
				where: { ownerId, phone: phoneWithDash },
			});
		}

		return contact ? (contact.toJSON() as any).name : null;
	}

	async initiateCall(callerPlayer: PlayerMp, targetPhoneNumber: string): Promise<void> {
		const callerData = Players.get(parseInt(callerPlayer.rgscId));
		if (!callerData) return;

		// Format phone number to XXX-XXX format if it's not already formatted
		let formattedNumber = targetPhoneNumber;
		if (targetPhoneNumber.length === 6 && !targetPhoneNumber.includes('-')) {
			formattedNumber = `${targetPhoneNumber.slice(0, 3)}-${targetPhoneNumber.slice(3)}`;
		}

		console.log(`[PHONE CALL] Initiating call from player ${callerData.id} to number: ${formattedNumber}`);

		// Find receiver by phone number
		const receiverSettings = await PhoneSettings.findOne({
			where: { phoneNumber: formattedNumber },
		});

		if (!receiverSettings) {
			console.log(`[PHONE CALL] Phone number not found in database: ${formattedNumber}`);
			callerPlayer.call('phone:call:error', ['Number not found']);
			return;
		}

		const receiverData = (receiverSettings.toJSON() as any);
		console.log(`[PHONE CALL] Found receiver with ownerId: ${receiverData.ownerId}`);
		const receiverPlayer = mp.players.toArray().find(p => {
			const pd = Players.get(parseInt(p.rgscId));
			return pd && pd.id === receiverData.ownerId;
		});

		if (!receiverPlayer) {
			callerPlayer.call('phone:call:error', ['Player offline']);
			return;
		}

		const receiverPlayerData = Players.get(parseInt(receiverPlayer.rgscId));
		if (!receiverPlayerData) return;

		const callKey = this.getCallKey(callerData.id, receiverPlayerData.id);

		// Check if already in call
		if (this.activeCalls.has(callKey)) {
			callerPlayer.call('phone:call:error', ['Already in call']);
			return;
		}

		// Get phone numbers and contact names
		const callerPhoneNumber = await this.getPlayerPhoneNumber(callerData.id);
		const receiverPhoneNumber = formattedNumber;
		const callerContactName = await this.getContactName(receiverPlayerData.id, callerPhoneNumber);
		const receiverContactName = await this.getContactName(callerData.id, receiverPhoneNumber);

		// Create call state
		const callState: CallState = {
			callerId: callerData.id,
			callerName: callerContactName || '',
			callerPhoneNumber,
			receiverId: receiverPlayerData.id,
			receiverName: receiverContactName || '',
			receiverPhoneNumber,
			status: 'ringing',
		};

		this.activeCalls.set(callKey, callState);

		// Notify both players
		callerPlayer.call('phone:call:outgoing', [
			JSON.stringify({
				phoneNumber: receiverPhoneNumber,
				name: receiverContactName,
				status: 'ringing',
			}),
		]);

		receiverPlayer.call('phone:call:incoming', [
			JSON.stringify({
				phoneNumber: callerPhoneNumber,
				name: callerContactName,
				callKey,
			}),
		]);

		// Auto-cancel after 30 seconds if not answered
		setTimeout(() => {
			const call = this.activeCalls.get(callKey);
			if (call && call.status === 'ringing') {
				this.endCall(callerPlayer, 'No answer');
			}
		}, 30000);
	}

	async acceptCall(receiverPlayer: PlayerMp, callKey: string): Promise<void> {
		const call = this.activeCalls.get(callKey);
		if (!call || call.status !== 'ringing') return;

		const receiverData = Players.get(parseInt(receiverPlayer.rgscId));
		if (!receiverData || receiverData.id !== call.receiverId) return;

		// Find caller player
		const callerPlayer = mp.players.toArray().find(p => {
			const pd = Players.get(parseInt(p.rgscId));
			return pd && pd.id === call.callerId;
		});

		if (!callerPlayer) {
			this.activeCalls.delete(callKey);
			receiverPlayer.call('phone:call:error', ['Caller disconnected']);
			return;
		}

		// Update call state
		call.status = 'active';
		call.startTime = Date.now();

		// Enable voice chat between players (with phoneCall flag)
		playerToPlayer(callerPlayer, receiverPlayer, true);

		// Setup voice for call (server id == client remoteId)
		callerPlayer.call('voice:startCall', [receiverPlayer.id]);
		receiverPlayer.call('voice:startCall', [callerPlayer.id]);

		// Notify both players call is active
		callerPlayer.call('phone:call:answered', [
			JSON.stringify({
				phoneNumber: call.receiverPhoneNumber,
				name: call.receiverName,
			}),
		]);

		receiverPlayer.call('phone:call:answered', [
			JSON.stringify({
				phoneNumber: call.callerPhoneNumber,
				name: call.callerName,
			}),
		]);

		// Add to call history (outgoing for caller, incoming for receiver)
		await PhoneCalls.create({
			ownerId: call.callerId,
			phoneNumber: call.receiverPhoneNumber,
			name: call.receiverName || call.receiverPhoneNumber,
			type: 'outgoing',
			timestamp: new Date(),
		});

		await PhoneCalls.create({
			ownerId: call.receiverId,
			phoneNumber: call.callerPhoneNumber,
			name: call.callerName || call.callerPhoneNumber,
			type: 'incoming',
			timestamp: new Date(),
		});
	}

	async declineCall(receiverPlayer: PlayerMp, callKey: string): Promise<void> {
		const call = this.activeCalls.get(callKey);
		if (!call || call.status !== 'ringing') return;

		const declineReceiverData = Players.get(parseInt(receiverPlayer.rgscId));
		if (!declineReceiverData || declineReceiverData.id !== call.receiverId) return;

		// Find caller player
		const declineCallerPlayer = mp.players.toArray().find(p => {
			const pd = Players.get(parseInt(p.rgscId));
			return pd && pd.id === call.callerId;
		});

		// Remove call
		this.activeCalls.delete(callKey);

		// Notify caller
		if (declineCallerPlayer) {
			declineCallerPlayer.call('phone:call:declined', []);
		}

		// Notify receiver
		receiverPlayer.call('phone:call:ended', []);

		// Add missed call to caller's history
		await PhoneCalls.create({
			ownerId: call.callerId,
			phoneNumber: call.receiverPhoneNumber,
			name: call.receiverName || call.receiverPhoneNumber,
			type: 'missed',
			timestamp: new Date(),
		});
	}

	async endCall(player: PlayerMp, reason?: string): Promise<void> {
		const playerData = Players.get(parseInt(player.rgscId));
		if (!playerData) return;

		// Find call involving this player
		let callKey: string | null = null;
		let call: CallState | null = null;

		for (const [key, c] of this.activeCalls.entries()) {
			if (c.callerId === playerData.id || c.receiverId === playerData.id) {
				callKey = key;
				call = c;
				break;
			}
		}

		if (!callKey || !call) return;

		// Find other player
		const otherPlayerId = call.callerId === playerData.id ? call.receiverId : call.callerId;
		const otherPlayer = mp.players.toArray().find(p => {
			const pd = Players.get(parseInt(p.rgscId));
			return pd && pd.id === otherPlayerId;
		});

		// Remove call
		this.activeCalls.delete(callKey);

		// Restore proximity voice
		playerToGlobal(player);
		if (otherPlayer) {
			playerToGlobal(otherPlayer);
		}

		// End voice call
		player.call('voice:endCall', []);
		if (otherPlayer) {
			otherPlayer.call('voice:endCall', []);
		}

		// Notify UI
		player.call('phone:call:ended', [reason || '']);
		if (otherPlayer) {
			otherPlayer.call('phone:call:ended', [reason || '']);
		}
	}

	async toggleSpeaker(player: PlayerMp, enabled: boolean): Promise<void> {
		const playerData = Players.get(parseInt(player.rgscId));
		if (!playerData) return;

		// Find call
		let call: CallState | null = null;
		let otherPlayer: PlayerMp | null = null;

		for (const [, c] of this.activeCalls.entries()) {
			if (c.status !== 'active') continue;
			if (c.callerId === playerData.id || c.receiverId === playerData.id) {
				call = c;
				const otherPlayerId = c.callerId === playerData.id ? c.receiverId : c.callerId;
				const foundPlayer = mp.players.toArray().find(p => {
					const pd = Players.get(parseInt(p.rgscId));
					return pd && pd.id === otherPlayerId;
				});
				otherPlayer = foundPlayer || null;
				break;
			}
		}

		if (!call || !otherPlayer) return;

		if (enabled) {
			// Speaker ON: Others around me can hear the other person
			player.call('voice:toggleSpeaker', [otherPlayer.id, true]);

			// Add call partner as voice listener for all nearby players so they can hear them
			const localPos = player.position;
			mp.players.toArray().forEach(nearbyPlayer => {
				if (nearbyPlayer === player || nearbyPlayer === otherPlayer) return;
				const dist = Math.sqrt(
					Math.pow(nearbyPlayer.position.x - localPos.x, 2) +
						Math.pow(nearbyPlayer.position.y - localPos.y, 2) +
						Math.pow(nearbyPlayer.position.z - localPos.z, 2)
				);
				if (dist <= 20) {
					// Make nearby player add the call partner as a speaker source
					// Parameters: otherPlayer.id (call partner remoteId), player.id (speaker person position remoteId)
					nearbyPlayer.call('client.phone.addSpeakerVoice', [otherPlayer.id, player.id]);
					// Also explicitly add the call partner as a voice listener
					nearbyPlayer.call('client.phone.addCallListener', [otherPlayer.id]);
				}
			});
		} else {
			// Speaker OFF: Remove speaker audio for nearby players
			player.call('voice:toggleSpeaker', [otherPlayer.id, false]);

			mp.players.toArray().forEach(nearbyPlayer => {
				if (nearbyPlayer === player || nearbyPlayer === otherPlayer) return;
				nearbyPlayer.call('client.phone.removeSpeakerVoice', [otherPlayer.id]);
				nearbyPlayer.call('client.phone.removeCallListener', [otherPlayer.id]);
			});
		}
	}
}

const phoneCallSystem = new PhoneCallSystem();

// Register events
mp.events.add('phone:call:initiate', async (player: PlayerMp, phoneNumber: string) => {
	await phoneCallSystem.initiateCall(player, phoneNumber);
});

mp.events.add('phone:call:accept', async (player: PlayerMp, callKey: string) => {
	await phoneCallSystem.acceptCall(player, callKey);
});

mp.events.add('phone:call:decline', async (player: PlayerMp, callKey: string) => {
	await phoneCallSystem.declineCall(player, callKey);
});

mp.events.add('phone:call:end', async (player: PlayerMp) => {
	await phoneCallSystem.endCall(player);
});

mp.events.add('phone:call:toggleSpeaker', async (player: PlayerMp, enabled: boolean) => {
	await phoneCallSystem.toggleSpeaker(player, enabled);
});

// Handle player quit - end their calls
mp.events.add('playerQuit', async (player: PlayerMp) => {
	await phoneCallSystem.endCall(player, 'Disconnected');
});

export { phoneCallSystem };
