
import { NUI } from '@/nui/browser';
import { allPlayersData, setAlwaysShowTags } from '../players/data';
import './debug';

let blipsActive = false;
let playerBlips: Map<number, BlipMp> = new Map(); // remoteId -> BlipMp (coordinate blips)
let playersData: Map<number, { id: number, name: string }> = new Map();

mp.events.add('Admin:ToggleBlips', (data: { [key: number]: { id: number, name: string } }) => {
    blipsActive = !blipsActive;
    setAlwaysShowTags(blipsActive);

    if (blipsActive) {
        // Store data and populate allPlayersData for tags
        for (const remoteIdStr in data) {
            const remoteId = parseInt(remoteIdStr);
            const pData = data[remoteId];
            playersData.set(remoteId, pData);

            // Populate allPlayersData so names show up even if not previously cached
            if (!allPlayersData.has(remoteId) && pData) {
                allPlayersData.set(remoteId, {
                    id: remoteId,
                    dbid: pData.id,
                    name: pData.name,
                    admin: 0
                });
            }
        }

        mp.gui.chat.push('!{00FF00}Blips activated.');

        // Initialize blips for everyone using coordinate blips (no entity attachment)
        playersData.forEach((pData, remoteId) => {
            if (remoteId === mp.players.local.remoteId) return;

            // Create coordinate blip at 0,0,0 - will be updated by server
            createOrUpdateBlip(remoteId, new mp.Vector3(0, 0, 0), pData.name, pData.id);
        });

    } else {
        mp.gui.chat.push('!{FF0000}Blips deactivated.');
        // Remove all blips
        cleanupBlips();
        playersData.clear();
    }
});

mp.events.add('roalert:show', (message: string, duration: number) => {
    NUI.call('roalert:show', message, duration);
});

mp.events.add('anno:show', (message: string, duration: number) => {
    NUI.call('anno:show', message, duration);
});

mp.events.add('police:giveFine', (targetRemoteId: number, amount: number, reason: string) => {
    mp.events.callRemote('police:giveFine', targetRemoteId, amount, reason);
    NUI.SetFocus(false, false)
});

mp.events.add('fine:showReceipt', (dataJson: string) => {
    NUI.call('fine:showReceipt', dataJson);
    NUI.SetFocus(false, false)

});

// Update blip positions from server
mp.events.add('Admin:UpdateBlipPositions', (positions: { [key: number]: Vector3 }) => {
    if (!blipsActive) return;

    for (const remoteIdStr in positions) {
        const remoteId = parseInt(remoteIdStr);
        if (remoteId === mp.players.local.remoteId) continue; // Skip self

        const pos = positions[remoteId];
        const pData = playersData.get(remoteId);

        if (pData && pos) {
            createOrUpdateBlip(remoteId, new mp.Vector3(pos.x, pos.y, pos.z), pData.name, pData.id);
        }
    }
});

function cleanupBlips() {
    // Remove all blips
    playerBlips.forEach((blip) => {
        if (mp.blips.exists(blip)) {
            blip.destroy();
        }
    });
    playerBlips.clear();
}

function createOrUpdateBlip(remoteId: number, pos: Vector3, name: string, dbId: number) {
    // Check if blip already exists
    if (playerBlips.has(remoteId)) {
        const blip = playerBlips.get(remoteId);
        if (blip && mp.blips.exists(blip)) {
            // Update position
            blip.position = pos;
            return;
        } else {
            // Blip was destroyed, remove from map
            playerBlips.delete(remoteId);
        }
    }

    // Create new coordinate blip (always visible on map, no streaming issues)
    const blip = mp.blips.new(1, pos, {
        name: `${name} (${dbId})`,
        scale: 0.85,
        color: 0,
        shortRange: false, // Always visible on map
        dimension: 0 // Visible in all dimensions
    });

    playerBlips.set(remoteId, blip);
}

mp.events.add('Admin:CleanupVehicles', (radius: number, px: number, py: number, pz: number) => {
    const isGlobal = radius === 0;
    const pos = new mp.Vector3(px, py, pz);

    mp.vehicles.forEach((veh) => {
        if (veh && veh.handle !== 0) {
            let isOccupied = false;
            for (let i = -1; i < 8; i++) {
                if (veh.getPedInSeat(i) !== 0) {
                    isOccupied = true;
                    break;
                }
            }

            if (!isOccupied) {
                if (isGlobal) {
                    veh.destroy();
                } else {
                    const dist = Math.sqrt(
                        Math.pow(veh.position.x - pos.x, 2) +
                        Math.pow(veh.position.y - pos.y, 2) +
                        Math.pow(veh.position.z - pos.z, 2)
                    );
                    if (dist <= radius) {
                        veh.destroy();
                    }
                }
            }
        }
    });
});

console.log('[ADMIN] Admin blips system loaded');
