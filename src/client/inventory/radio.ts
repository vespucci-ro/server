import { NUI } from "@/nui/browser";
import { setRadioVolume } from "@/players/voice";

let isRadioOpen = false;
let isRadioConnected = false;
let currentFrequency: string | null = null;
let currentVolume = 50;
let radioPlayers: { id: number, name: string }[] = [];



/**
 * Event triggered when someone else connects to the same frequency
 */
mp.events.add('radio:playerConnected', () => {
    if (isRadioConnected && currentFrequency) {
        // Notify UI to play connect sound
        NUI.call('radio:playConnectSound');
    }
});

/**
 * Event triggered when someone else disconnects from the same frequency
 */
mp.events.add('radio:playerDisconnected', () => {
    if (isRadioConnected && currentFrequency) {
        // Notify UI to play connect sound reversed
        NUI.call('radio:playConnectSoundReversed');
    }
});

/**
 * Sync player list from server
 */
mp.events.add('radio:syncPlayers', (jsonList: string) => {
    if (isRadioConnected && currentFrequency) {
        try {
            radioPlayers = JSON.parse(jsonList);
            NUI.call('radio:updateList', radioPlayers);
        } catch (e) {
            console.error('[Radio] Error syncing players:', e);
        }
    }
});

// Periodic speaking state sync
setInterval(() => {
    if (!isRadioConnected || !currentFrequency || radioPlayers.length === 0) return;

    const speakingData = radioPlayers.map(p => {
        const remote = mp.players.atRemoteId(p.id);
        const speaking = remote && mp.players.exists(remote)
            ? !!remote.getVariable('isRadioTransmitting')
            : false;

        // Also check local player
        if (p.id === mp.players.local.remoteId) {
            return { id: p.id, speaking: !!mp.players.local.getVariable('isRadioTransmitting') };
        }

        return { id: p.id, speaking };
    });

    NUI.call('radio:syncSpeaking', speakingData);
}, 200);

// ========================================
// Radio UI Management
// ========================================

/**
 * Open the walkie-talkie UI
 */
function openRadioUI() {
    if (isRadioOpen) return;

    isRadioOpen = true;

    // Load saved presets from server
    mp.events.callRemote('radio:loadPresets');

    NUI.call('radio:open', {
        frequency: currentFrequency || '32.00',
        volume: currentVolume,
        connected: isRadioConnected
    });
}

/**
 * Close the walkie-talkie UI (hide only, keep connected)
 */
function closeRadioUI() {
    if (!isRadioOpen) return;

    isRadioOpen = false;
    NUI.call('radio:close');
}

/**
 * Connect to radio frequency
 */
function connectRadio() {
    if (!isRadioOpen) return;

    // Get current frequency from UI and connect
    const frequencyToConnect = currentFrequency || '32.00';
    currentFrequency = frequencyToConnect;
    isRadioConnected = true;

    mp.events.callRemote('radio:setFrequency', frequencyToConnect);

    // Notify UI to play connect sound
    NUI.call('radio:playConnectSound');

    NUI.call('radio:connected', true);
}

/**
 * Disconnect from radio (keep UI open)
 */
function disconnectRadio() {
    if (!isRadioOpen) return;

    // Leave radio frequency
    if (isRadioConnected) {
        NUI.call('radio:playConnectSoundReversed');
        mp.events.callRemote('radio:leave');
        isRadioConnected = false;
        radioPlayers = [];
        NUI.call('radio:updateList', []);
    }

    // Restore original voice volume
    restoreVoiceVolume();

    NUI.call('radio:connected', false);
}

/**
 * Apply radio volume to voice system
 */
function applyRadioVolume(volume: number) {
    currentVolume = volume;

    // Apply to voice system
    setRadioVolume(volume);
}

/**
 * Restore original voice volume
 */
function restoreVoiceVolume() {
    // Reset to default volume
    currentVolume = 50;
    setRadioVolume(50);
}

/**
 * Server calls this to open radio
 */
mp.events.add('radio:open', () => {
    openRadioUI();
});

/**
 * Server sends saved presets
 */
mp.events.add('client:radio:setPresets', (presetsJson: string) => {
    try {
        const presets = JSON.parse(presetsJson);
        NUI.call('radio:setPresets', { presets });
    } catch (e) {
        console.error('[Radio] Failed to parse presets:', e);
    }
});

/**
 * UI sends frequency change
 */
mp.events.add('radio:frequencyChanged', (frequency: string) => {
    if (!frequency || frequency === currentFrequency) return;

    currentFrequency = frequency;

    // Join radio frequency (using group voice system) ONLY if already connected
    if (isRadioConnected) {
        mp.events.callRemote('radio:setFrequency', frequency);
    }
});

/**
 * UI sends volume change
 */
mp.events.add('radio:volumeChanged', (volume: number) => {
    applyRadioVolume(volume);
    mp.events.callRemote('radio:setVolume', volume);
});

/**
 * UI requests to save presets
 */
mp.events.add('radio:savePresets', (presetsJson: string) => {
    mp.events.callRemote('radio:savePresets', presetsJson);
});

/**
 * UI closed the radio (hide only)
 */
mp.events.add('radio:uiClosed', () => {
    closeRadioUI();
});

/**
 * UI requests disconnect
 */
mp.events.add('radio:disconnect', () => {
    disconnectRadio();
});

/**
 * UI requests connect
 */
mp.events.add('radio:connect', () => {
    connectRadio();
});

/**
 * Get current radio state
 */
export function getRadioState() {
    return {
        isOpen: isRadioOpen,
        isConnected: isRadioConnected,
        frequency: currentFrequency,
        volume: currentVolume
    };
}

/**
 * Export current radio volume for voice system
 */
export function getRadioVolume(): number {
    return currentVolume;
}
