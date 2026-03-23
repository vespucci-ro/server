import { Core } from '../core';
import { Faction } from '../database/models/Factions';

const UPDATE_INTERVAL_MS = 2000; // 2 seconds
const DISTANCE_THRESHOLD = 20; // meters

interface OfficerPosition {
  id: number;
  name: string;
  x: number;
  y: number;
  sprite: number;
}

const lastPositions = new Map<number, { x: number; y: number }>();

function distance2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getOfficerSprite(player: PlayerMp): number {
  const vehicle = player.vehicle;

  // On foot
  if (!vehicle) {
    return 1;
  }

  let vehClass = -1;

  try {
    // RAGE MP Vehicle.getClass() returns the GTA vehicle class id
    vehClass = typeof (vehicle as any).getClass === 'function' ? (vehicle as any).getClass() : -1;
  } catch {
    vehClass = -1;
  }

  // Map vehicle class to requested blip sprites
  switch (vehClass) {
    // Motorcycles
    case 8:
      return 661;
    // Boats
    case 14:
      return 755;
    // Helicopters
    case 15:
      return 43;
    // Planes
    case 16:
      return 584;
    default:
      // Any other vehicle (cars, SUVs, etc.)
      return 225;
  }
}

setInterval(async () => {
  try {
    const snapshot: OfficerPosition[] = [];
    const currentIds = new Set<number>();
    const hadLastPositions = lastPositions.size > 0;

    // Fetch just the Police faction's members directly to avoid heavy getMembers() overhead
    const faction = await Faction.findOne({ where: { name: 'Politia Romana' } });
    if (!faction) return;

    const members = (faction as any).members || [];

    for (const member of members) {
      if (member.status !== 'ON_DUTY') continue;

      const player = Core.GetPlayerById(member.id as number);
      if (!player) continue;

      const pos = player.position;
      const id: number = member.id as number;
      const name: string = member.name || player.name;

      currentIds.add(id);

      const current = { x: pos.x, y: pos.y };
      const last = lastPositions.get(id);

      if (!last || distance2D(current, last) >= DISTANCE_THRESHOLD) {
        lastPositions.set(id, current);
      }

      const sprite = getOfficerSprite(player);

      snapshot.push({ id, name, x: current.x, y: current.y, sprite });
    }

    // Detect officers that went off duty or disconnected
    for (const [id] of lastPositions) {
      if (!currentIds.has(id)) {
        lastPositions.delete(id);
      }
    }

    // Broadcast when there is at least one ON_DUTY officer,
    // or when we previously had officers and now snapshot is empty (to clear markers)
    if (snapshot.length > 0 || (hadLastPositions && snapshot.length === 0)) {
      const payload = JSON.stringify(snapshot);
      mp.players.forEach((p: PlayerMp) => {
        p.call('mdt:map:updateOfficers', [payload]);
      });
    }
  } catch (e) {
    console.error('[MDT] Error updating officer positions:', e);
  }
}, UPDATE_INTERVAL_MS);

console.log('✅ MDT Officer position tracker loaded');
