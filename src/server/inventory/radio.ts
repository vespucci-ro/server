import { playerToGroup, playerToGlobal } from '../players/voice';
import { RadioPresets } from '../database/models/RadioPresets';
import { Core } from '../core';
import { isMemberOfFaction } from '../factions';

const DEFAULT_PRESETS = ['32', '50', '75', '100', '150'];

const activeRadios = new Map<number, string>();

const normalizeFrequency = (raw: string): string => {
    const parsed = Number.parseFloat(String(raw || '').replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 999) return '';

    const rounded = Math.round(parsed * 100) / 100;
    const fixed = rounded.toFixed(2);

    // Strip trailing zeros and trailing decimal point (e.g. 32.00 -> 32)
    return fixed.replace(/\.00$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
};

const canUseFrequency = async (player: PlayerMp, frequency: string): Promise<{ ok: boolean; reason?: string; normalized: string }> => {
    const normalized = normalizeFrequency(frequency);
    if (!normalized) {
        return { ok: false, reason: 'Frecventa invalida.', normalized: '' };
    }

    const channelNumber = Number.parseInt(normalized, 10);
    const officerData = await Core.GetPlayerData(player);
    const playerId = Number(officerData?.id ?? player.getVariable('dbid') ?? 0);

    if (channelNumber === 2) {
        let allowed = false;
        if (playerId > 0) {
            for (const factionName of ['Politia Romana', 'Politia Română']) {
                const result = await isMemberOfFaction(factionName, playerId);
                if (result?.isMember) {
                    allowed = true;
                    break;
                }
            }
        }

        if (!allowed) {
            return { ok: false, reason: 'Frecventa 2 este rezervata pentru Politia Romana.', normalized };
        }
    }

    if (channelNumber === 3) {
        let allowed = false;
        if (playerId > 0) {
            const result = await isMemberOfFaction('Spital', playerId);
            allowed = !!result?.isMember;
        }

        if (!allowed) {
            return { ok: false, reason: 'Frecventa 3 este rezervata pentru Spital.', normalized };
        }
    }

    return { ok: true, normalized };
};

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
    const presets = (await loadPlayerPresets(player)).map((freq) => normalizeFrequency(freq)).filter((freq) => !!freq);
    player.call('client:radio:setPresets', [JSON.stringify(presets.length > 0 ? presets : [...DEFAULT_PRESETS])]);
});

mp.events.addProc('radio:canUseFrequency', async (player: PlayerMp, frequency: string) => {
    const check = await canUseFrequency(player, frequency);
    return JSON.stringify(check);
});

/**
 * Client changed frequency
 */
mp.events.add('radio:setFrequency', async (player: PlayerMp, frequency: string) => {
    if (!player || !frequency) return;

    const permission = await canUseFrequency(player, frequency);
    if (!permission.ok) {
        player.outputChatBox(`~r~${permission.reason || 'Nu ai acces la aceasta frecventa.'}`);
        return;
    }

    const normalizedFrequency = permission.normalized;

    const oldFrequency = activeRadios.get(player.id);
    if (oldFrequency && oldFrequency !== normalizedFrequency) {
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
    activeRadios.set(player.id, normalizedFrequency);

    // Join voice group with frequency as group name
    playerToGroup(player, `radio_${normalizedFrequency}`);

    // Notify other players on the same frequency that someone connected
    mp.players.forEach((otherPlayer) => {
        if (otherPlayer !== player && activeRadios.get(otherPlayer.id) === normalizedFrequency) {
            otherPlayer.call('radio:playerConnected');
        }
    });

    broadcastPlayerListToFrequency(normalizedFrequency);

    player.outputChatBox(`~g~Radio frequency set to ${normalizedFrequency} MHz`);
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

        const normalizedPresets = presets
            .map((freq: string) => normalizeFrequency(freq))
            .filter((freq: string) => !!freq);

        await savePlayerPresets(player, normalizedPresets.length > 0 ? normalizedPresets : [...DEFAULT_PRESETS]);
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
