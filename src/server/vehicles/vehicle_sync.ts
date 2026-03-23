// // ============================================================
// //  VEHICLE MOVEMENT SYNC — SERVER
// //  Responsibilities:
// //    - Validate sender is the driver
// //    - Store last known state per vehicle
// //    - Relay to nearby players (AOI — area of interest)
// //    - Batch updates to reduce per-player call overhead
// //    - Provide full state snapshot on playerReady
// // ============================================================

// /** Distance squared — players further than this don't receive updates */
// const AOI_RANGE_SQ = 800 * 800; // 800 metres

// /** How often the server flushes pending batches to each player (ms) */
// const BATCH_FLUSH_MS = 50;

// /** Max states per batch packet */
// const BATCH_MAX_SIZE = 20;

// interface VehicleState {
//     id: number;
//     px: number; py: number; pz: number;
//     vx: number; vy: number; vz: number;
//     ax: number; ay: number; az: number;
//     heading: number;
//     ts: number;
// }

// // ─────────────────────────────────────────────────────────────

// class VehicleMovementSync {
//     /** remoteId → latest known state */
//     private States = new Map<number, VehicleState>();

//     /** playerId → queue of states waiting to be batched */
//     private PendingBatches = new Map<number, VehicleState[]>();

//     private FlushInterval: NodeJS.Timeout;

//     constructor() {
//         mp.events.add("net:VehicleState", this.OnVehicleState.bind(this));
//         mp.events.add("playerReady", this.OnPlayerReady.bind(this));
//         mp.events.add("playerQuit", this.OnPlayerQuit.bind(this));
//         mp.events.add("entityDestroyed", this.OnEntityDestroyed.bind(this));

//         this.FlushInterval = setInterval(
//             this.FlushBatches.bind(this),
//             BATCH_FLUSH_MS
//         );
//     }

//     // ── Receive from driver ───────────────────────────────────

//     private OnVehicleState(player: PlayerMp, payload: string) {
//         let state: VehicleState;

//         try {
//             state = JSON.parse(payload);
//         } catch {
//             return;
//         }

//         // Coerce — RAGEMP can pass stringified numbers
//         state.id = +state.id;

//         // Validate sender is actually driving this vehicle
//         const vehicle = mp.vehicles.at(state.id);
//         if (!vehicle) return;
//         if (vehicle.getOccupant(-1) !== player) return;

//         // Sanity clamp velocity so a hacked client can't desync everyone
//         state.vx = Clamp(state.vx, -150, 150);
//         state.vy = Clamp(state.vy, -150, 150);
//         state.vz = Clamp(state.vz, -150, 150);
//         state.ax = Clamp(state.ax, -20, 20);
//         state.ay = Clamp(state.ay, -20, 20);
//         state.az = Clamp(state.az, -20, 20);

//         // Stamp with server time so clients can detect stale packets
//         state.ts = Date.now();

//         this.States.set(state.id, state);

//         // Queue for AOI broadcast
//         this.QueueForNearbyPlayers(player, state);
//     }

//     // ── AOI distribution ─────────────────────────────────────

//     private QueueForNearbyPlayers(sender: PlayerMp, state: VehicleState) {
//         const sx = state.px;
//         const sy = state.py;

//         mp.players.forEach(p => {
//             if (p === sender) return;

//             // AOI — skip players far away
//             const pp = p.position;
//             const dx = pp.x - sx;
//             const dy = pp.y - sy;
//             if (dx * dx + dy * dy > AOI_RANGE_SQ) return;

//             // Enqueue into batch
//             let queue = this.PendingBatches.get(p.id);
//             if (!queue) {
//                 queue = [];
//                 this.PendingBatches.set(p.id, queue);
//             }

//             // Deduplicate — if same vehicle already queued, replace with newer
//             const existing = queue.findIndex(s => s.id === state.id);
//             if (existing !== -1)
//                 queue[existing] = state;
//             else
//                 queue.push(state);
//         });
//     }

//     // ── Batch flush ───────────────────────────────────────────

//     private FlushBatches() {
//         if (this.PendingBatches.size === 0) return;

//         for (const [playerId, queue] of this.PendingBatches) {
//             if (queue.length === 0) continue;

//             const player = mp.players.at(playerId);
//             if (!player) {
//                 this.PendingBatches.delete(playerId);
//                 continue;
//             }

//             // Chunk into BATCH_MAX_SIZE packets if needed
//             for (let i = 0; i < queue.length; i += BATCH_MAX_SIZE) {
//                 const chunk = queue.slice(i, i + BATCH_MAX_SIZE);
//                 player.call("net:VehicleStateBatch", [JSON.stringify(chunk)]);
//             }
//         }

//         this.PendingBatches.clear();
//     }

//     // ── Full state on join ────────────────────────────────────

//     private OnPlayerReady(player: PlayerMp) {
//         if (this.States.size === 0) return;

//         const all = [...this.States.values()];

//         // Send in chunks — don't blast 200 vehicles in one packet
//         for (let i = 0; i < all.length; i += BATCH_MAX_SIZE) {
//             const chunk = all.slice(i, i + BATCH_MAX_SIZE);
//             player.call("net:VehicleStateBatch", [JSON.stringify(chunk)]);
//         }
//     }

//     // ── Cleanup ───────────────────────────────────────────────

//     private OnPlayerQuit(player: PlayerMp) {
//         this.PendingBatches.delete(player.id);
//     }

//     private OnEntityDestroyed(entity: EntityMp) {
//         if (entity.type !== "vehicle") return;
//         this.States.delete(entity.id);
//     }
// }

// // ─────────────────────────────────────────────────────────────
// //  HELPERS
// // ─────────────────────────────────────────────────────────────

// function Clamp(v: number, min: number, max: number): number {
//     return v < min ? min : v > max ? max : v;
// }

// // ─────────────────────────────────────────────────────────────

// new VehicleMovementSync();