import { NUI } from "@/nui/browser";



class PhoneCallsClient {
	constructor() {
		// Listen for UI requests
		mp.events.add('phone:calls:load', this.loadCalls.bind(this));
		mp.events.add('phone:calls:add', this.addCall.bind(this));
		mp.events.add('phone:calls:clearAll', this.clearAllCalls.bind(this));
		mp.events.add('phone:calls:remove', this.removeCall.bind(this));
	}

	// Load all recent calls
	async loadCalls() {
		try {
			const result = await mp.events.callRemoteProc('phone:calls:getAll');
			NUI.call('phone:calls:receiveAll', result);
		} catch (error) {
			console.error('[PhoneCalls Client] Error loading calls:', error);
			NUI.call('phone:calls:error', 'Failed to load calls');
		}
	}

	// Add a new call to history
	async addCall(phoneNumber: string, type: 'incoming' | 'outgoing' | 'missed') {
		try {
			const result = await mp.events.callRemoteProc('phone:calls:add', phoneNumber, type);
			NUI.call('phone:calls:receiveNew', result);
		} catch (error) {
			console.error('[PhoneCalls Client] Error adding call:', error);
			NUI.call('phone:calls:error', 'Failed to add call');
		}
	}

	// Clear all call history
	async clearAllCalls() {
		try {
			const result = await mp.events.callRemoteProc('phone:calls:clearAll');
			const parsed = JSON.parse(result);
			if (parsed.success) {
				NUI.call('phone:calls:receiveAll', '[]');
			} else {
				NUI.call('phone:calls:error', parsed.error || 'Failed to clear calls');
			}
		} catch (error) {
			console.error('[PhoneCalls Client] Error clearing calls:', error);
			NUI.call('phone:calls:error', 'Failed to clear calls');
		}
	}

	// Remove a specific call
	async removeCall(callId: number) {
		try {
			const result = await mp.events.callRemoteProc('phone:calls:remove', callId);
			const parsed = JSON.parse(result);
			if (parsed.success) {
				NUI.call('phone:calls:receiveRemove', parsed.id);
			} else {
				NUI.call('phone:calls:error', parsed.error || 'Failed to remove call');
			}
		} catch (error) {
			console.error('[PhoneCalls Client] Error removing call:', error);
			NUI.call('phone:calls:error', 'Failed to remove call');
		}
	}
}

new PhoneCallsClient();
