import { NUI } from "@/nui/browser";

class PhoneCallClient {
	constructor() {
		// Listen for UI events
		mp.events.add('phone:call:make', this.makeCall.bind(this));
		mp.events.add('phone:call:accept', this.acceptCall.bind(this));
		mp.events.add('phone:call:decline', this.declineCall.bind(this));
		mp.events.add('phone:call:end', this.endCall.bind(this));
		mp.events.add('phone:call:toggleSpeaker', this.toggleSpeaker.bind(this));

		// Listen for server responses
		mp.events.add('phone:call:incoming', this.onIncomingCall.bind(this));
		mp.events.add('phone:call:outgoing', this.onOutgoingCall.bind(this));
		mp.events.add('phone:call:answered', this.onCallAnswered.bind(this));
		mp.events.add('phone:call:declined', this.onCallDeclined.bind(this));
		mp.events.add('phone:call:ended', this.onCallEnded.bind(this));
		mp.events.add('phone:call:error', this.onCallError.bind(this));
	}

	// UI -> Server
	makeCall(phoneNumber: string) {
		mp.events.callRemote('phone:call:initiate', phoneNumber);
	}

	acceptCall(callKey: string) {
		mp.events.callRemote('phone:call:accept', callKey);
	}

	declineCall(callKey: string) {
		mp.events.callRemote('phone:call:decline', callKey);
	}

	endCall() {
		mp.events.callRemote('phone:call:end');
	}

	toggleSpeaker(enabled: boolean) {
		mp.events.callRemote('phone:call:toggleSpeaker', enabled);
	}

	// Server -> UI
	onIncomingCall(callDataJson: string) {
		NUI.call('phone:call:incoming', callDataJson);
	}

	onOutgoingCall(callDataJson: string) {
		NUI.call('phone:call:outgoing', callDataJson);
	}

	onCallAnswered(callDataJson: string) {
		NUI.call('phone:call:answered', callDataJson);
	}

	onCallDeclined() {
		NUI.call('phone:call:declined');
	}

	onCallEnded(reason: string) {
		NUI.call('phone:call:ended', reason);
	}

	onCallError(error: string) {
		NUI.call('phone:call:error', error);
	}
}

new PhoneCallClient();
