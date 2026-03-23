type VoiceState = {
	mode: 'proximity' | 'private' | 'group';
	range?: number;
	partner?: number; // id
	groupName?: string;
	phoneCall?: boolean; // true if in phone call (isolates from proximity)
};

const DEFAULT_VOICE_STATE: VoiceState = { mode: 'proximity', range: 8 };

const ensureVoiceState = (player: PlayerMp): VoiceState => {
	const current = player.getVariable('voiceState') as VoiceState | undefined;
	if (!current || !current.mode) {
		player.setVariable('voiceState', DEFAULT_VOICE_STATE);
		return DEFAULT_VOICE_STATE;
	}
	return current;
};

mp.events.add('playerJoin', (player: PlayerMp) => {
	ensureVoiceState(player);
});

mp.events.add('Core:PlayerReady', (player: PlayerMp) => {
	ensureVoiceState(player);
});

mp.events.add('playerSpawn', (player: PlayerMp) => {
	ensureVoiceState(player);
});

mp.events.add('voice.ensureState', (player: PlayerMp) => {
	ensureVoiceState(player);
});

mp.events.addProc('voice.getState', (player: PlayerMp) => {
	return JSON.stringify(ensureVoiceState(player));
});

mp.events.add('voice.requestSetState', (player: PlayerMp, stateRaw: any) => {
	if (!player || !stateRaw) return;
	let state: VoiceState;
	try {
		state = typeof stateRaw === 'string' ? JSON.parse(stateRaw) : stateRaw;
	} catch {
		return;
	}
	// Basic validation
	if (!state.mode) return;
	if (state.mode === 'private' && typeof state.partner !== 'number') return;
	player.setVariable('voiceState', state);
	player.call('voice.serverUpdatedState', [state]);
});

export function playerToPlayer(player1: PlayerMp, player2: PlayerMp, isPhoneCall = false): void {
	if (!player1 || !player2 || player1 === player2) return;
	const state1: VoiceState = { mode: 'private', partner: player2.id, phoneCall: isPhoneCall };
	const state2: VoiceState = { mode: 'private', partner: player1.id, phoneCall: isPhoneCall };
	player1.setVariable('voiceState', state1);
	player2.setVariable('voiceState', state2);
	if (!isPhoneCall) {
		player1.outputChatBox(`Entered private voice chat with ${player2.name}.`);
		player2.outputChatBox(`Entered private voice chat with ${player1.name}.`);
	}
}

export function playerToGlobal(player: PlayerMp, range = 8): void {
	if (!player) return;
	const state: VoiceState = { mode: 'proximity', range };
	player.setVariable('voiceState', state);
	player.outputChatBox(`Switched to global/proximity voice with range ${range} units.`);
}

export function playerToGroup(player: PlayerMp, group: string | number): void {
	if (!player || (group !== 0 && !group)) return;
	const groupName = typeof group === 'number' ? group.toString() : group;
	const state: VoiceState = { mode: 'group', groupName };
	player.setVariable('voiceState', state);
	player.outputChatBox(`Joined voice group "${groupName}".`);
}

export function joinGroup(player: PlayerMp, groupName: string): void {
	playerToGroup(player, groupName);
}

export function leaveGroup(player: PlayerMp): void {
	if (!player) return;
	playerToGlobal(player, 8);
}

// // commands and listener RPCs - EXAMPLES, DO NOT TOUCH, JUST FOR CONTEXT / REFERENCE
// commands.register('private', 'Private voice', (player: PlayerMp, args: any) => {
//     const targetId = args[0];
//     const target = mp.players.at(parseInt(targetId));
//     if (!target) return player.outputChatBox('Invalid player ID.');
//     playerToPlayer(player, target);
// }, 4);

// commands.register('global', 'Global voice', (player: PlayerMp, args: any) => {
//     const rangeStr = args[0];
//     const range = rangeStr ? parseInt(rangeStr) : 20;
//     if (isNaN(range) || range < 1) return player.outputChatBox('Invalid range.');
//     playerToGlobal(player, range);
// }, 4);

// commands.register('join_group', 'Join a voice group', (player: PlayerMp, args: any) => {
//     const groupName = args.join(' ');
//     if (!groupName) return player.outputChatBox('Usage: /join_group <group_name>');
//     joinGroup(player, groupName);
// }, 4);

// commands.register('leave_group', 'Leave voice group', (player: PlayerMp) => {
//     leaveGroup(player);
// }, 4);

mp.events.add('add_voice_listener', (player: PlayerMp, id: number) => {
	const target = mp.players.at(id);
	if (target) player.enableVoiceTo(target);
});

mp.events.add('remove_voice_listener', (player: PlayerMp, id: number) => {
	const target = mp.players.at(id);
	if (target) player.disableVoiceTo(target);
});

// Sync facial animations for talking
mp.events.add('voice.syncStartTalking', (player: PlayerMp) => {
	// OPTIMIZATION: Only sync to players in range
	mp.players.callInRange(player.position, 150, 'voice.playStartTalkingAnim', [player.id]);
});

mp.events.add('voice.syncStopTalking', (player: PlayerMp) => {
	// OPTIMIZATION: Only sync to players in range
	mp.players.callInRange(player.position, 150, 'voice.playStopTalkingAnim', [player.id]);
});
