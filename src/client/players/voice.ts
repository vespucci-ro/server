import { playAnim, stopAnim } from "@/miscs/animation";
import { NUI } from "@/nui/browser";
import { getRadioState } from "@/inventory/radio";
import { Keybinds } from "@/keybinds";
import { Key } from "@/miscs/enums";
import { Chat } from "@/nui/chat";

mp.events.add('Core:PlayerReady', () => {
	mp.voiceChat.muted = true;
});

// Voice Ranges (Whisper, Normal, Shout)
const VoiceRanges = [3, 8, 15];
let currentRangeIndex = 1;

const clamp = (value: number, min: number, max: number): number => {
	return Math.max(min, Math.min(max, value));
};

const getMaxVolumeForRange = (range: number): number => {
	// 3m -> 1.0, 8m -> 2.66, 15m -> 5.0
	return clamp(range / VoiceRanges[0], 1.0, 5.0);
};

const getProximityVolume = (distance: number, range: number): number => {
	if (range <= 0 || distance >= range) return 0.0;
	const maxVolume = getMaxVolumeForRange(range);
	return clamp((1 - distance / range) * maxVolume, 0.0, 5.0);
};

let localIsRadioTransmitting = false;
let localIsNormalTransmitting = false;
let lastEnsureStateAt = 0;

const tryEnsureVoiceState = () => {
	const now = Date.now();
	if (now - lastEnsureStateAt < 2000) return;
	lastEnsureStateAt = now;
	mp.events.callRemote('voice.ensureState');
};

const safeReloadVoiceEngine = () => {
	try {
		mp.voiceChat.cleanupAndReload(true, true, true);
	} catch {
		// Ignore - not all clients expose cleanupAndReload reliably.
	}
};

// Keybinds

Keybinds.register('Voice Talk ON', true, () => {
	mp.voiceChat.muted = false;
	localIsNormalTransmitting = true;
	updateVoiceListeners();
	mp.events.callRemote('voice:setRadioTransmission', false);
}, Key.N, true)
Keybinds.register('Voice Talk OFF', false, () => {
	mp.voiceChat.muted = true;
	localIsNormalTransmitting = false;
	updateVoiceListeners();
	mp.events.callRemote('voice:setRadioTransmission', false);
}, Key.N, true)

// CAPSLOCK for Radio

Keybinds.register('Radio Talk On', true, () => {
	if (!getRadioState().isConnected) return;
	const state = mp.players.local.getVariable('voiceState') as VoiceState | undefined;
	if (!state) {
		tryEnsureVoiceState();
	}
	safeReloadVoiceEngine();
	mp.voiceChat.muted = false;
	localIsRadioTransmitting = true;
	updateVoiceListeners();
	let dict = "random@arrests"
	let anim = "generic_radio_chatter"
	playAnim(dict, anim, 8.0, 8.0, -1, 50, 0, false, false, false);
	mp.events.callRemote('voice:setRadioTransmission', true);
}, Key.CAPS_LOCK, true)
Keybinds.register('Radio Talk Off', false, () => {
	if (!localIsRadioTransmitting) return; // Only stop if we were transmitting
	mp.voiceChat.muted = true;
	localIsRadioTransmitting = false;
	updateVoiceListeners();
	let dict = "random@arrests"
	let anim = "generic_radio_chatter"
	stopAnim()
	mp.events.callRemote('voice:setRadioTransmission', false);
}, Key.CAPS_LOCK, true)

// Z Keybind for Voice Range Cycling
Keybinds.register('Raza voce', true, () => {
	if (mp.gui.cursor.visible) return;
	currentRangeIndex = (currentRangeIndex + 1) % VoiceRanges.length;
	const newRange = VoiceRanges[currentRangeIndex];

	// Notify server
	const local = mp.players.local;
	const state = local.getVariable('voiceState') as VoiceState | undefined;
	// Send with current mode (default to proximity if not yet synced)
	const currentState = state || { mode: 'proximity' as const };
	mp.events.callRemote('voice.requestSetState', JSON.stringify({ ...currentState, range: newRange }));

	// Update HUD
	NUI.call('hud:updateVoiceRange', currentRangeIndex);

}, Key.Z, true)

Chat.RegisterCommand('reloadvoice', () => {
	try {
		mp.voiceChat.cleanupAndReload(true, true, true);
		Chat.AddMessage('Voice chat reloaded.', 'success');
	} catch (e) {
		Chat.AddMessage('Failed to reload voice chat.', 'error');
	}
}, 0);

const talkingPlayers = new Set<PlayerMp>();

mp.events.add('playerStartTalking', (player: PlayerMp) => {
	if (player !== mp.players.local) talkingPlayers.add(player);
});
mp.events.add('playerStopTalking', (player: PlayerMp) => talkingPlayers.delete(player));

interface VoiceState {
	mode: 'proximity' | 'private' | 'group';
	range?: number;
	partner?: number;
	groupName?: string;
	phoneCall?: boolean;
}

// Radio volume control
let radioVolumeMultiplier = 1.0;

/**
 * Set radio volume multiplier (0.0 - 2.0)
 */
export function setRadioVolume(volumePercent: number) {
	// Convert 0-100 to 0.0-2.0
	radioVolumeMultiplier = (volumePercent / 100) * 2.0;
}

const g_voiceMgr = {
	listeners: [] as PlayerMp[],
	add(player: PlayerMp) {
		// @ts-ignore
		this.listeners.push(player);
		(player as any).isListening = true;
		mp.events.callRemote('add_voice_listener', player.remoteId);
	},
	remove(player: PlayerMp, notify = true) {
		// @ts-ignore
		const idx = this.listeners.indexOf(player);
		if (idx !== -1) this.listeners.splice(idx, 1);
		(player as any).isListening = false;
		if (notify) mp.events.callRemote('remove_voice_listener', player.remoteId);
	}
};

let activeCallPartner: PlayerMp | null = null;
let isSpeakerOn = false;
const speakerSources = new Map<number, number>(); // remoteId -> posRemoteId

mp.events.add('voice:startCall', (partnerRemoteId: number) => {
	const partner = mp.players.atRemoteId(partnerRemoteId);
	if (!partner || partner === mp.players.local) return;
	safeReloadVoiceEngine();
	activeCallPartner = partner;
	isSpeakerOn = false;
	partner.voiceAutoVolume = false;
	partner.voice3d = false;
	partner.voiceVolume = 4;
	updateVoiceListeners();
});

mp.events.add('voice:toggleSpeaker', (_partnerRemoteId: number, state: boolean) => {
	isSpeakerOn = state;
	// keep call partner non-3D for personal hearing
	if (activeCallPartner) {
		activeCallPartner.voiceAutoVolume = false;
		activeCallPartner.voice3d = false;
		activeCallPartner.voiceVolume = 4;
	}
	// use isSpeakerOn to suppress lint temporarily, if not needed remove it entirely later
	if (isSpeakerOn) { }
});

mp.events.add('voice:endCall', () => {
	if (activeCallPartner) {
		activeCallPartner.voiceVolume = 0.0;
		activeCallPartner = null;
	}
	isSpeakerOn = false;
	updateVoiceListeners();
});

mp.events.add('client.phone.addSpeakerVoice', (remoteId: number, posRemoteId: number) => {
	// remoteId = player whose voice should be heard (call partner), posRemoteId = speaker person's location
	speakerSources.set(remoteId, posRemoteId);
	const p = mp.players.atRemoteId(remoteId);
	// Only add as listener if player exists in our stream
	// @ts-ignore
	if (p && !g_voiceMgr.listeners.includes(p)) {
		g_voiceMgr.add(p);
	}
});

mp.events.add('client.phone.removeSpeakerVoice', (remoteId: number) => {
	speakerSources.delete(remoteId);
	const p = mp.players.atRemoteId(remoteId);
	if (p) g_voiceMgr.remove(p, true);
});

mp.events.add('client.phone.addCallListener', (remoteId: number) => {
	const p = mp.players.atRemoteId(remoteId);
	// @ts-ignore
	if (p && !g_voiceMgr.listeners.includes(p)) g_voiceMgr.add(p);
});

mp.events.add('client.phone.removeCallListener', (remoteId: number) => {
	const p = mp.players.atRemoteId(remoteId);
	if (p) g_voiceMgr.remove(p, true);
});

// Who can hear me (proximity/private/group)
function updateVoiceListeners() {
	const local = mp.players.local;
	const state = local.getVariable('voiceState') as VoiceState | undefined;
	if (!state) {
		tryEnsureVoiceState();
		return;
	}
	const desired: PlayerMp[] = [];

	if (state.mode === 'proximity') {
		const r = state.range || VoiceRanges[currentRangeIndex]; // Use local range setting if not synced yet
		if (localIsNormalTransmitting) {
			mp.players.forEachInStreamRange((remote: PlayerMp) => {
				if (remote !== local && remote.handle) {
					const dist = mp.game.system.vdist(
						local.position.x,
						local.position.y,
						local.position.z,
						remote.position.x,
						remote.position.y,
						remote.position.z
					);
					if (dist <= r) {
						const rs = remote.getVariable('voiceState') as VoiceState | undefined;
						if (rs) desired.push(remote);
					}
				}
			});
		}
	} else if (state.mode === 'private') {
		if (localIsNormalTransmitting && state.phoneCall) {
			const r = VoiceRanges[currentRangeIndex];
			mp.players.forEachInStreamRange((remote: PlayerMp) => {
				if (remote !== local && remote.handle && remote !== activeCallPartner) {
					const dist = mp.game.system.vdist(
						local.position.x,
						local.position.y,
						local.position.z,
						remote.position.x,
						remote.position.y,
						remote.position.z
					);
					if (dist <= r) {
						desired.push(remote);
					}
				}
			});
		}

		const pId = state.partner;
		if (pId !== undefined && (localIsNormalTransmitting || localIsRadioTransmitting)) {
			const partner = mp.players.atRemoteId(pId);
			if (partner) {
				const ps = partner.getVariable('voiceState') as VoiceState | undefined;
				if (ps && ps.mode === 'private' && ps.partner === local.remoteId) desired.push(partner);
			}
		}
	} else if (state.mode === 'group') {
		const groupName = state.groupName;
		if (groupName) {
			if (localIsNormalTransmitting) {
				const r = VoiceRanges[currentRangeIndex];
				mp.players.forEachInStreamRange((remote: PlayerMp) => {
					if (remote !== local && remote.handle) {
						const dist = mp.game.system.vdist(
							local.position.x,
							local.position.y,
							local.position.z,
							remote.position.x,
							remote.position.y,
							remote.position.z
						);
						if (dist <= r) {
							desired.push(remote);
						}
					}
				});
			}

			if (localIsRadioTransmitting === true) {
				mp.players.forEach((remote: PlayerMp) => {
					if (remote !== local) {
						const rs = remote.getVariable('voiceState') as VoiceState | undefined;
						if (rs && rs.mode === 'group' && rs.groupName === groupName) {
							if (!desired.includes(remote)) desired.push(remote);
						}
					}
				});
			}
		}
	}

	if (activeCallPartner && !desired.includes(activeCallPartner) && (localIsNormalTransmitting || localIsRadioTransmitting)) {
		desired.push(activeCallPartner);
	}

	speakerSources.forEach((_posRemoteId, remoteId) => {
		const speakerPlayer = mp.players.atRemoteId(remoteId);
		if (speakerPlayer && !desired.includes(speakerPlayer) && (localIsNormalTransmitting || localIsRadioTransmitting)) {
			desired.push(speakerPlayer);
		}
	});

	desired.forEach((p) => {
		if (!g_voiceMgr.listeners.includes(p)) g_voiceMgr.add(p);
	});
	g_voiceMgr.listeners.slice().forEach((p) => {
		if (!desired.includes(p)) g_voiceMgr.remove(p, true);
	});
}

setInterval(updateVoiceListeners, 500);

// How I hear others (and speaker sources)
setInterval(() => {
	const local = mp.players.local;
	const localState = local.getVariable('voiceState') as VoiceState | undefined;

	// Optimization: Handle proximity first via StreamRange (O(StreamSize))
	// Then only iterate all players if we are in a radio/group/call (O(N))
	const processedPlayers = new Set<number>();

	mp.players.forEachInStreamRange((remote: PlayerMp) => {
		if (remote === local) return;
		processedPlayers.add(remote.remoteId);

		const remoteState = remote.getVariable('voiceState') as VoiceState | undefined;
		if (!localState || !remoteState) {
			remote.voiceVolume = 0.0;
			return;
		}

		let calculatedVolume = 0.0;
		let is3d = true;

		// 1. Check Proximity Hearing
		const dist = mp.game.system.vdist(
			local.position.x,
			local.position.y,
			local.position.z,
			remote.position.x,
			remote.position.y,
			remote.position.z
		);
		const r = remoteState.range || 8;

		if (dist < r) {
			calculatedVolume = getProximityVolume(dist, r);
			is3d = true;
		}

		// 2. Check Group/Radio Hearing (if they are in stream range)
		if (localState.mode === 'group' && remoteState.mode === 'group' && localState.groupName === remoteState.groupName) {
			if (remote.getVariable('isRadioTransmitting')) {
				calculatedVolume = 1.4 * radioVolumeMultiplier;
				is3d = false;
			}
		}

		remote.voiceAutoVolume = false;
		remote.voice3d = is3d;
		remote.voiceVolume = calculatedVolume;
	});

	// Only iterate all players if we might hear someone far away
	if (localState && (localState.mode === 'group' || activeCallPartner || speakerSources.size > 0)) {
		mp.players.forEach((remote: PlayerMp) => {
			if (remote === local || processedPlayers.has(remote.remoteId)) return;

			if (activeCallPartner && remote === activeCallPartner) return; // handled by phone logic
			if (speakerSources.has(remote.remoteId)) return; // handled below

			const remoteState = remote.getVariable('voiceState') as VoiceState | undefined;
			if (!remoteState) {
				remote.voiceVolume = 0.0;
				return;
			}

			let calculatedVolume = 0.0;
			let is3d = false;

			// Check Group/Radio Hearing (Global)
			if (localState.mode === 'group' && remoteState.mode === 'group' && localState.groupName === remoteState.groupName) {
				if (remote.getVariable('isRadioTransmitting')) {
					calculatedVolume = 1.4 * radioVolumeMultiplier;
					is3d = false;
				}
			}

			remote.voiceAutoVolume = false;
			remote.voice3d = is3d;
			remote.voiceVolume = calculatedVolume;
		});
	} else {
		// Reset volume for everyone else if we aren't in a global state
		// (RAGE:MP doesn't reset volume automatically when players leave stream)
	}

	// apply speaker sources...
	speakerSources.forEach((posRemoteId, remoteId) => {
		const remotePlayer = mp.players.atRemoteId(remoteId);
		const posPlayer = mp.players.atRemoteId(posRemoteId);

		if (!remotePlayer) return;
		if (!posPlayer) return;

		const dist = mp.game.system.vdist(
			local.position.x,
			local.position.y,
			local.position.z,
			posPlayer.position.x,
			posPlayer.position.y,
			posPlayer.position.z
		);
		const range = 8; // Use Normal range for speakers
		if (dist <= range) {
			remotePlayer.voiceAutoVolume = false;
			remotePlayer.voice3d = false; // Usually speakerphone is 3D but implemented as non-3D source with manual volume fade? Or true? Usually true for speakers.
			// But implementation uses manual volume fade based on distance, so maybe non-3D to avoid double processing?
			// Existing code used false.
			remotePlayer.voiceVolume = Math.max(0, 1 - dist / range);
		} else {
			remotePlayer.voiceVolume = 0.0;
		}
	});
}, 300);

// render markers for talking players
mp.events.add('render', () => {
	const local = mp.players.local;

	// Draw marker around ME if I am talking (Radius visualization)
	if (!mp.voiceChat.muted) {
		// Always use local currentRangeIndex — it's updated immediately on keypress
		const range = VoiceRanges[currentRangeIndex];
		const pos = local.position;

		// Draw red ring on ground representing voice radius
		mp.game.graphics.drawMarker(
			1, // type: Cylinder
			pos.x,
			pos.y,
			pos.z - 1.0,
			0,
			0,
			0,
			0,
			0,
			0,
			range * 2,
			range * 2,
			0.1, // scale X/Y is diameter, Z is height
			255,
			50,
			81,
			50, // Color #ff3251 with alpha 50
			false,
			false,
			2,
			false,
			null,
			null,
			false
		);
	}

	talkingPlayers.forEach((p: PlayerMp) => {
		if (!p.handle || p === local) return;
		const dist = mp.game.system.vdist(local.position.x, local.position.y, local.position.z, p.position.x, p.position.y, p.position.z);
		if (dist > 50) return;

		// Draw small marker above head for others talking
		const headPos = p.getBoneCoords(12844, 0.0, 0.0, 0.0);
		const screen = mp.game.graphics.world3dToScreen2d(new mp.Vector3(headPos.x, headPos.y, headPos.z + 0.5));
		if (!screen) return;
		mp.game.graphics.drawMarker(
			0,
			headPos.x,
			headPos.y,
			headPos.z + 0.5,
			0,
			0,
			0,
			0,
			0,
			0,
			0.2,
			0.2,
			0.2,
			235,
			52,
			235,
			150,
			true,
			false,
			0,
			true,
			null,
			null,
			false
		);
	});
});

// Sync facial animations for talking
mp.events.add('playerStartTalking', (player: PlayerMp) => {
	if (player === mp.players.local) {
		mp.events.callRemote('voice.syncStartTalking');
	}
	if (player !== mp.players.local) {
		// Animation will be triggered by server broadcast
	}
});

mp.events.add('playerStopTalking', (player: PlayerMp) => {
	if (player === mp.players.local) {
		mp.events.callRemote('voice.syncStopTalking');
	}
	if (player !== mp.players.local) {
		// Animation will be triggered by server broadcast
	}
});

function requestAnimDict(dict: string) {
	return new Promise<void>((resolve) => {
		if (mp.game.streaming.hasAnimDictLoaded(dict)) return resolve();
		mp.game.streaming.requestAnimDict(dict);
		const interval = setInterval(() => {
			if (mp.game.streaming.hasAnimDictLoaded(dict)) {
				clearInterval(interval);
				resolve();
			}
		}, 20);
	});
}

mp.events.add('voice.playStartTalkingAnim', async (remoteId: number) => {
	const p = mp.players.atRemoteId(remoteId);
	if (p) {
		await requestAnimDict("mp_facial");
		p.playFacialAnim("mic_chatter", "mp_facial");
	}
});

mp.events.add('voice.playStopTalkingAnim', async (remoteId: number) => {
	const p = mp.players.atRemoteId(remoteId);
	if (p) {
		await requestAnimDict("facials@gen_male@variations@normal");
		p.playFacialAnim("mood_normal_1", "facials@gen_male@variations@normal");
	}
});
