import { RecordsManager } from './records';

const UPDATE_INTERVAL_MS = 300; // 5 seconds
const DISTANCE_THRESHOLD = 30; // meters

interface TrackedVehiclePosition {
  plate: string;
  x: number;
  y: number;
}

const trackedPlates = new Set<string>();
const lastPositions = new Map<string, { x: number; y: number }>();

function normalizePlate(plate: string): string {
  return (plate || '').replace(/\s/g, '').toUpperCase();
}

function distance2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

mp.events.addProc('mdt:map:startTrackVehicle', async (player: PlayerMp, rawPlate: string) => {
  try {
    if (!await RecordsManager.isPolice(player)) {
      return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    const plate = normalizePlate(rawPlate);
    if (!plate) {
      return JSON.stringify({ success: false, message: 'Placă invalidă' });
    }

    trackedPlates.add(plate);
    return JSON.stringify({ success: true, plate });
  } catch (e) {
    console.error('[MDT] Error starting vehicle tracking:', e);
    return JSON.stringify({ success: false, message: 'Server error' });
  }
});

mp.events.addProc('mdt:map:stopTrackVehicle', async (player: PlayerMp, rawPlate?: string) => {
  try {
    if (!await RecordsManager.isPolice(player)) {
      return JSON.stringify({ success: false, message: 'Not authorized' });
    }

    if (rawPlate) {
      const plate = normalizePlate(rawPlate);
      trackedPlates.delete(plate);
      lastPositions.delete(plate);
    } else {
      trackedPlates.clear();
      lastPositions.clear();
    }

    return JSON.stringify({ success: true });
  } catch (e) {
    console.error('[MDT] Error stopping vehicle tracking:', e);
    return JSON.stringify({ success: false, message: 'Server error' });
  }
});

setInterval(() => {
  try {
    const snapshot: TrackedVehiclePosition[] = [];
    const currentPlates = new Set<string>();
    const hadLastPositions = lastPositions.size > 0;

    if (trackedPlates.size === 0) {
      // No tracked plates; clear any existing markers on clients
      if (hadLastPositions) {
        lastPositions.clear();
        const emptyPayload = JSON.stringify([]);
        mp.players.forEach((p: PlayerMp) => {
          p.call('mdt:map:updateTrackedVehicles', [emptyPayload]);
        });
      }
      return;
    }

    const vehicles = mp.vehicles.toArray();

    for (const rawPlate of trackedPlates) {
      const plate = normalizePlate(rawPlate);
      const veh = vehicles.find(v => normalizePlate(v.numberPlate || '') === plate);
      if (!veh) {
        continue;
      }

      const pos = veh.position;
      const current = { x: pos.x, y: pos.y };
      const last = lastPositions.get(plate);

      if (!last || distance2D(current, last) >= DISTANCE_THRESHOLD) {
        lastPositions.set(plate, current);
      }

      snapshot.push({ plate, x: current.x, y: current.y });
      currentPlates.add(plate);
    }

    // Cleanup plates that no longer have a visible vehicle
    for (const plate of lastPositions.keys()) {
      if (!currentPlates.has(plate)) {
        lastPositions.delete(plate);
      }
    }

    if (snapshot.length > 0 || (hadLastPositions && snapshot.length === 0)) {
      const payload = JSON.stringify(snapshot);
      mp.players.forEach((p: PlayerMp) => {
        p.call('mdt:map:updateTrackedVehicles', [payload]);
      });
    }
  } catch (e) {
    console.error('[MDT] Error updating tracked vehicle positions:', e);
  }
}, UPDATE_INTERVAL_MS);

console.log('✅ MDT Vehicle tracking loaded');
