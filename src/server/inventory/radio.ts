import { playerToGroup, playerToGlobal } from '../players/voice';
import { RadioPresets } from '../database/models/RadioPresets';

const DEFAULT_PRESETS = ['32.00', '50.00', '75.00', '100.00', '150.00'];

const activeRadios = new Map<number, string>();

/**
 * Broadcast player list to everyone on a frequency
 */
function broadcastPlayerListToFrequency(frequency: string) {
    const playersOnFreq: { id: number, name: string }[] = [];

    mp.players.forEach((p) => {
        if (activeRadios.get(p.id) === frequency) {
            playersOnFreq.push({ id: p.id, name: p.name });
        }
    });

    const jsonList = JSON.stringify(playersOnFreq);

    mp.players.forEach((p) => {
        if (activeRadios.get(p.id) === frequency) {
            p.call('radio:syncPlayers', [jsonList]);
        }
    });
}

/**
 * Load player's saved presets from database
 */
async function loadPlayerPresets(player: PlayerMp): Promise<string[]> {
    try {
        const result = await RadioPresets.findOne({
            where: { player_id: player.id }
        });

        if (result) {
            return JSON.parse(result.presets);
        }
    } catch (e) {
        console.error('[Radio] Failed to load presets:', e);
    }

    return [...DEFAULT_PRESETS];
}

/**
 * Save player's presets to database
 */
async function savePlayerPresets(player: PlayerMp, presets: string[]): Promise<void> {
    try {
        const presetsJson = JSON.stringify(presets);

        await RadioPresets.upsert({
            player_id: player.id,
            presets: presetsJson
        });
    } catch (e) {
        console.error('[Radio] Failed to save presets:', e);
    }
}

/**
 * Client requests to load saved presets
 */
mp.events.add('radio:loadPresets', async (player: PlayerMp) => {
    const presets = await loadPlayerPresets(player);
    player.call('client:radio:setPresets', [JSON.stringify(presets)]);
});

/**
 * Client changed frequency
 */
mp.events.add('radio:setFrequency', (player: PlayerMp, frequency: string) => {
    if (!player || !frequency) return;

    // Validate frequency format (XXX.XX)
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(frequency)) {
        player.outputChatBox('~r~Invalid radio frequency format.');
        return;
    }

    const oldFrequency = activeRadios.get(player.id);
    if (oldFrequency && oldFrequency !== frequency) {
        // Notify players on the old frequency that someone left
        mp.players.forEach((otherPlayer) => {
            if (otherPlayer !== player && activeRadios.get(otherPlayer.id) === oldFrequency) {
                otherPlayer.call('radio:playerDisconnected');
            }
        });
        // We temporarily remove the player to broadcast the correct list to the old group
        activeRadios.delete(player.id);
        broadcastPlayerListToFrequency(oldFrequency);
    }

    // Store active radio frequency
    activeRadios.set(player.id, frequency);

    // Join voice group with frequency as group name
    playerToGroup(player, `radio_${frequency}`);

    // Notify other players on the same frequency that someone connected
    mp.players.forEach((otherPlayer) => {
        if (otherPlayer !== player && activeRadios.get(otherPlayer.id) === frequency) {
            otherPlayer.call('radio:playerConnected');
        }
    });

    broadcastPlayerListToFrequency(frequency);

    player.outputChatBox(`~g~Radio frequency set to ${frequency} MHz`);
});

/**
 * Client changed volume
 */
mp.events.add('radio:setVolume', (player: PlayerMp, volume: number) => {
    if (!player || typeof volume !== 'number') return;

    // Volume is handled client-side, but we can store it if needed
    // For now, just acknowledge
    console.log(`[Radio] Player ${player.name} set volume to ${volume}%`);
});

/**
 * Client requests to save presets
 */
mp.events.add('radio:savePresets', async (player: PlayerMp, presetsJson: string) => {
    try {
        const presets = JSON.parse(presetsJson);

        // Validate presets array
        if (!Array.isArray(presets) || presets.length === 0) {
            return;
        }

        await savePlayerPresets(player, presets);
    } catch (e) {
        console.error('[Radio] Failed to save presets:', e);
    }
});

/**
 * Client leaves radio frequency
 */
mp.events.add('radio:leave', (player: PlayerMp) => {
    if (!player) return;

    const frequency = activeRadios.get(player.id);
    if (frequency) {
        mp.players.forEach((otherPlayer) => {
            if (otherPlayer !== player && activeRadios.get(otherPlayer.id) === frequency) {
                otherPlayer.call('radio:playerDisconnected');
            }
        });
    }

    activeRadios.delete(player.id);

    // Return to proximity voice
    playerToGlobal(player, 20);

    if (frequency) {
        broadcastPlayerListToFrequency(frequency);
    }

    player.outputChatBox('~y~Radio disconnected');
});

/**
 * Cleanup on player quit
 */
mp.events.add('playerQuit', (player: PlayerMp) => {
    const frequency = activeRadios.get(player.id);
    if (frequency) {
        mp.players.forEach((otherPlayer) => {
            if (otherPlayer !== player && activeRadios.get(otherPlayer.id) === frequency) {
                otherPlayer.call('radio:playerDisconnected');
            }
        });
    }
    activeRadios.delete(player.id);
    if (frequency) {
        broadcastPlayerListToFrequency(frequency);
    }
});

/**
 * Get active radio users count for a frequency
 */
export function getFrequencyUsersCount(frequency: string): number {
    let count = 0;
    activeRadios.forEach((freq) => {
        if (freq === frequency) count++;
    });
    return count;
}

/**
 * Get player's current radio frequency
 */
export function getPlayerFrequency(player: PlayerMp): string | null {
    return activeRadios.get(player.id) || null;
}

/**
 * Handle radio transmission state (Talk PTT)
 */
mp.events.add('voice:setRadioTransmission', (player: PlayerMp, isTransmitting: boolean) => {
    player.setVariable('isRadioTransmitting', isTransmitting);
});
