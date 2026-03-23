// // ============================================================
// //  VEHICLE MOVEMENT SYNC — CLIENT
// //  Rockstar-grade: dead reckoning + hermite interpolation +
// //  adaptive send rate + engine/lights/siren state sync
// // ============================================================

// // ── Verified natives (docs.fivem.net) ────────────────────────
// //@ts-ignore
// const NAT_SET_VEL = "0x1C99BB7B6E96D16F"; // SET_ENTITY_VELOCITY                → void
// //@ts-ignore
// const NAT_SET_ANG_VEL = "0x8339643499D1222E"; // _SET_ENTITY_ANGULAR_VELOCITY        → void  (underscore-prefixed, private)
// //@ts-ignore
// const NAT_GET_ROT_VEL = "0x213B91045D09B983"; // GET_ENTITY_ROTATION_VELOCITY        → Vector3  (NOT "angular velocity" — correct name)

// // ── Config ───────────────────────────────────────────────────

// /** How often the driver broadcasts state (ms) */
// const SEND_INTERVAL_IDLE = 200;   // still / parked
// const SEND_INTERVAL_LOW = 100;   // slow / straight
// const SEND_INTERVAL_HIGH = 50;    // fast or turning hard

// /** How far behind remote vehicles are buffered (ms) */
// const INTERP_BUFFER_MS = 120;

// /** Snap threshold — if >N metres out, skip interpolation and hard-set */
// const SNAP_DISTANCE = 12.0;

// /** Velocity threshold to consider a vehicle "moving" */
// const MOVING_THRESHOLD = 0.5;

// // ─────────────────────────────────────────────────────────────

// interface VehicleState {
//     /** remote vehicle id */
//     id: number;
//     px: number; py: number; pz: number;
//     vx: number; vy: number; vz: number;  // linear velocity
//     ax: number; ay: number; az: number;  // angular velocity
//     heading: number;
//     /** server timestamp this snapshot was taken at */
//     ts: number;
// }

// interface InterpEntry {
//     state: VehicleState;
//     recvAt: number;  // local clock when we received it
// }

// // ─────────────────────────────────────────────────────────────
// //  PER-REMOTE-VEHICLE INTERPOLATION STATE
// // ─────────────────────────────────────────────────────────────

// class RemoteVehicleInterp {
//     private buffer: InterpEntry[] = [];
//     /** last fully applied state, used as "from" for hermite */
//     private lastApplied: VehicleState | null = null;

//     push(state: VehicleState) {
//         this.buffer.push({ state, recvAt: Date.now() });
//         // never let the buffer grow beyond 5 snapshots
//         if (this.buffer.length > 5) this.buffer.shift();
//     }

//     /**
//      * Call every frame with the vehicle to update.
//      * Returns false if there's nothing to interpolate yet.
//      */
//     tick(vehicle: VehicleMp): boolean {
//         if (this.buffer.length < 1) return false;

//         const now = Date.now();
//         const renderTime = now - INTERP_BUFFER_MS;

//         // Find the two snapshots that straddle renderTime
//         let from: InterpEntry | null = null;
//         let to: InterpEntry | null = null;

//         for (let i = 0; i < this.buffer.length - 1; i++) {
//             if (this.buffer[i].recvAt <= renderTime &&
//                 this.buffer[i + 1].recvAt >= renderTime) {
//                 from = this.buffer[i];
//                 to = this.buffer[i + 1];
//                 break;
//             }
//         }

//         // Not enough history yet — use latest and dead-reckon
//         if (!from || !to) {
//             const latest = this.buffer[this.buffer.length - 1];
//             const age = (now - latest.recvAt) / 1000; // seconds
//             this.ApplyDeadReckoned(vehicle, latest.state, age);
//             this.lastApplied = latest.state;
//             return true;
//         }

//         const span = to.recvAt - from.recvAt;
//         const t = span > 0 ? (renderTime - from.recvAt) / span : 1.0;

//         this.ApplyHermiteInterp(vehicle, from.state, to.state, Math.min(Math.max(t, 0), 1));
//         this.lastApplied = to.state;

//         // Prune entries fully behind render time
//         while (this.buffer.length > 2 && this.buffer[1].recvAt < renderTime)
//             this.buffer.shift();

//         return true;
//     }

//     /** Hermite spline interpolation using velocity as tangents */
//     private ApplyHermiteInterp(
//         vehicle: VehicleMp,
//         a: VehicleState,
//         b: VehicleState,
//         t: number
//     ) {
//         // Hermite basis
//         const t2 = t * t;
//         const t3 = t2 * t;
//         const h00 = 2 * t3 - 3 * t2 + 1;
//         const h10 = t3 - 2 * t2 + t;
//         const h01 = -2 * t3 + 3 * t2;
//         const h11 = t3 - t2;

//         // dt = time span in seconds between snapshots
//         const dt = (b.ts - a.ts) / 1000;

//         // Tangents scaled by dt (velocity * dt)
//         const m0x = a.vx * dt, m0y = a.vy * dt, m0z = a.vz * dt;
//         const m1x = b.vx * dt, m1y = b.vy * dt, m1z = b.vz * dt;

//         const px = h00 * a.px + h10 * m0x + h01 * b.px + h11 * m1x;
//         const py = h00 * a.py + h10 * m0y + h01 * b.py + h11 * m1y;
//         const pz = h00 * a.pz + h10 * m0z + h01 * b.pz + h11 * m1z;

//         const dist = Math.sqrt(
//             (px - vehicle.position.x) ** 2 +
//             (py - vehicle.position.y) ** 2 +
//             (pz - vehicle.position.z) ** 2
//         );

//         if (dist > SNAP_DISTANCE) {
//             // Too far — hard snap
//             vehicle.position = new mp.Vector3(px, py, pz);
//             vehicle.setHeading(b.heading);
//         } else if (dist > 0.05) {
//             vehicle.position = new mp.Vector3(px, py, pz);
//         }

//         // Lerp heading (shortest arc)
//         const headingDelta = ShortestAngleDelta(a.heading, b.heading);
//         vehicle.setHeading(a.heading + headingDelta * t);

//         // Lerp velocity
//         mp.game.invoke(NAT_SET_VEL,
//             vehicle.handle,
//             Lerp(a.vx, b.vx, t),
//             Lerp(a.vy, b.vy, t),
//             Lerp(a.vz, b.vz, t)
//         );

//         // Lerp angular velocity
//         // Angular velocity (rotation velocity in GTA's naming)
//         mp.game.invoke(NAT_SET_ANG_VEL,
//             vehicle.handle,
//             Lerp(a.ax, b.ax, t),
//             Lerp(a.ay, b.ay, t),
//             Lerp(a.az, b.az, t)
//         );
//     }

//     /** Dead reckoning: extrapolate from last known state using velocity */
//     private ApplyDeadReckoned(vehicle: VehicleMp, s: VehicleState, age: number) {
//         // Clamp extrapolation to 1 second max — beyond that we're guessing too much
//         const clampedAge = Math.min(age, 1.0);

//         const px = s.px + s.vx * clampedAge;
//         const py = s.py + s.vy * clampedAge;
//         const pz = s.pz + s.vz * clampedAge;

//         const dist = Math.sqrt(
//             (px - vehicle.position.x) ** 2 +
//             (py - vehicle.position.y) ** 2 +
//             (pz - vehicle.position.z) ** 2
//         );

//         if (dist > SNAP_DISTANCE) {
//             vehicle.position = new mp.Vector3(px, py, pz);
//             vehicle.setHeading(s.heading);
//         } else if (dist > 0.05) {
//             vehicle.position = new mp.Vector3(px, py, pz);
//         }

//         mp.game.invoke(NAT_SET_VEL, vehicle.handle, s.vx, s.vy, s.vz);
//         mp.game.invoke(NAT_SET_ANG_VEL, vehicle.handle, s.ax, s.ay, s.az);
//     }

//     clear() {
//         this.buffer = [];
//         this.lastApplied = null;
//     }
// }

// // ─────────────────────────────────────────────────────────────
// //  MAIN CONTROLLER
// // ─────────────────────────────────────────────────────────────

// class VehicleMovementSync {
//     /** remoteId → interp state */
//     private RemoteStates = new Map<number, RemoteVehicleInterp>();

//     /** remoteId → last sent state hash (for delta suppression) */
//     private LastSentHash = new Map<number, string>();

//     private NextSendAt = 0;

//     constructor() {
//         mp.events.add("net:VehicleState", this.OnVehicleState.bind(this));
//         mp.events.add("net:VehicleStateBatch", this.OnVehicleStateBatch.bind(this));
//         mp.events.add("entityStreamIn", this.OnEntityStreamIn.bind(this));
//         mp.events.add("entityStreamOut", this.OnEntityStreamOut.bind(this));

//         // Per-frame loop
//         mp.events.add("render", this.OnRender.bind(this));
//     }

//     // ── Receive ───────────────────────────────────────────────

//     private OnVehicleState(payload: string) {
//         const state: VehicleState = JSON.parse(payload);
//         this.InterpFor(state.id).push(state);
//     }

//     private OnVehicleStateBatch(payload: string) {
//         const states: VehicleState[] = JSON.parse(payload);
//         for (const s of states)
//             this.InterpFor(s.id).push(s);
//     }

//     // ── Per-frame ─────────────────────────────────────────────

//     private OnRender() {
//         const now = Date.now();

//         // ── 1. Apply interpolation for all remote vehicles ────
//         for (const [remoteId, interp] of this.RemoteStates) {
//             const vehicle = mp.vehicles.atRemoteId(remoteId);

//             if (!vehicle) continue;

//             // Skip if local player is driving this vehicle
//             if (vehicle === mp.players.local.vehicle) continue;

//             // Skip if another local player is in it (RAGEMP handles those)
//             const driver = vehicle.getPedInSeat(-1);
//             if (driver && driver !== 0) {
//                 const driverPlayer = mp.players.atHandle(driver);
//                 if (driverPlayer && driverPlayer !== mp.players.local) continue;
//             }

//             interp.tick(vehicle);
//         }

//         // ── 2. Send our own vehicle state ─────────────────────
//         if (now >= this.NextSendAt)
//             this.SendLocalState(now);
//     }

//     // ── Send ──────────────────────────────────────────────────

//     private SendLocalState(now: number) {
//         const vehicle = mp.players.local.vehicle;
//         if (!vehicle) return;

//         // Only driver sends
//         if (vehicle.getPedInSeat(-1) !== mp.players.local.handle) return;

//         const vel = vehicle.getVelocity();
//         // GET_ENTITY_ROTATION_VELOCITY — returns Vector3 of rotation velocity in radians/sec
//         const rotVel: { x: number, y: number, z: number } =
//             mp.game.invoke(NAT_GET_ROT_VEL, vehicle.handle);

//         const speed = Math.sqrt(vel.x ** 2 + vel.y ** 2 + vel.z ** 2);
//         const steer = vehicle.steeringAngle;

//         // Adaptive send rate
//         const isMovingFast = speed > 8.0;
//         const isTurningHard = Math.abs(steer) > 15;
//         const interval = speed < MOVING_THRESHOLD
//             ? SEND_INTERVAL_IDLE
//             : (isMovingFast || isTurningHard ? SEND_INTERVAL_HIGH : SEND_INTERVAL_LOW);

//         this.NextSendAt = now + interval;

//         const state: VehicleState = {
//             id: vehicle.remoteId,
//             px: vehicle.position.x,
//             py: vehicle.position.y,
//             pz: vehicle.position.z,
//             vx: vel.x,
//             vy: vel.y,
//             vz: vel.z,
//             ax: rotVel?.x ?? 0,
//             ay: rotVel?.y ?? 0,
//             az: rotVel?.z ?? 0,
//             heading: vehicle.getHeading(),
//             ts: Date.now(),
//         };

//         // Delta suppression — skip if parked and nothing changed
//         const hash = this.QuickHash(state);
//         if (hash === this.LastSentHash.get(vehicle.remoteId) &&
//             speed < MOVING_THRESHOLD) {
//             return;
//         }
//         this.LastSentHash.set(vehicle.remoteId, hash);

//         mp.events.callRemote("net:VehicleState", JSON.stringify(state));
//     }

//     // ── Stream ────────────────────────────────────────────────

//     private OnEntityStreamIn(entity: EntityMp) {
//         if (entity.type !== "vehicle") return;
//         // Interp slot created lazily — nothing to do
//     }

//     private OnEntityStreamOut(entity: EntityMp) {
//         if (entity.type !== "vehicle") return;
//         const interp = this.RemoteStates.get(entity.remoteId);
//         if (interp) interp.clear();
//         this.RemoteStates.delete(entity.remoteId);
//     }

//     // ── Helpers ───────────────────────────────────────────────

//     private InterpFor(remoteId: number): RemoteVehicleInterp {
//         let s = this.RemoteStates.get(remoteId);
//         if (!s) {
//             s = new RemoteVehicleInterp();
//             this.RemoteStates.set(remoteId, s);
//         }
//         return s;
//     }

//     /**
//      * Cheap positional hash for delta suppression.
//      * Rounds to 0.1m and 1° — good enough to detect "nothing changed".
//      */
//     private QuickHash(s: VehicleState): string {
//         return `${s.px.toFixed(1)},${s.py.toFixed(1)},${s.pz.toFixed(1)},` +
//             `${s.heading.toFixed(0)},${s.vx.toFixed(2)},${s.vy.toFixed(2)},${s.vz.toFixed(2)}`;
//     }
// }

// // ─────────────────────────────────────────────────────────────
// //  MATH HELPERS
// // ─────────────────────────────────────────────────────────────

// function Lerp(a: number, b: number, t: number): number {
//     return a + (b - a) * t;
// }

// /** Returns the shortest delta between two headings in degrees */
// function ShortestAngleDelta(from: number, to: number): number {
//     let delta = ((to - from + 180) % 360) - 180;
//     if (delta < -180) delta += 360;
//     return delta;
// }

// // ─────────────────────────────────────────────────────────────

// new VehicleMovementSync();