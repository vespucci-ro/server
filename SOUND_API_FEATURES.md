# Sound API Features

## Scope
This document describes the implemented Sound API in this project (server, client, and CEF audio engine), based on:
- src/server/features/sounds.ts
- src/client/miscs/sounds.ts
- cef/src/components/Layout.vue
- cef/src/composables/spatialAudio.ts

## 1) Public Client API (global Sounds object)
Implemented in src/client/miscs/sounds.ts and exposed via globalThis.Sounds.

### Local playback
- playLocal(name, position, volume = 1, radius = 25, duration = 0, loop = false)
  - Plays a local 3D sound in CEF.
  - Returns a generated local sound id (local:N) or null.
- playAttachedToEntity(name, entity, volume = 1, radius = 25, duration = 0, loop = false)
  - Plays a local sound attached to a streamed entity (player/vehicle/ped).
  - Keeps updating position while entity moves.

### Networked playback
- playNetworked(name, position, volume = 1, radius = 25, duration = 0, loop = false)
  - Requests server to create a replicated networked sound.
- playAttachedToEntityNetworked(name, entity, volume = 1, radius = 25, duration = 0, loop = false)
  - Requests server to create a replicated sound attached to entity.
- playAttachedToEntityNetworkedById(soundId, name, entity, volume = 1, radius = 25, duration = 0, loop = false, startOffsetMs = 0)
  - Same as above but with explicit sound id and start offset for sync/resume use cases.

### Playback control
- stopLocal(id)
  - Stops one local CEF sound and clears local tracking state.
- stopNetworked(networkedId)
  - Requests server to stop one networked sound by id.
- setNetworkedPlayback(networkedId, volume, radius)
  - Requests server to patch networked sound volume/radius.
- stopAll()
  - Stops all CEF sounds and clears local/networked tracking caches.

## 2) Server Sound API (remote event surface)
Implemented in src/server/features/sounds.ts.

### Incoming remote events (client -> server)
- Sounds:PlayNetworked
  - Create networked sound at world position.
- Sounds:PlayNetworkedAttached
  - Create networked sound attached to player/vehicle/ped.
- Sounds:PlayNetworkedAttachedById
  - Create attached networked sound with explicit id and start offset.
- Sounds:StopNetworked
  - Stop one networked sound.
- Sounds:SetNetworkedVolume
  - Patch one networked sound volume and optional radius.
- Sounds:ResolveDuration
  - Save resolved media duration for sounds that started with unknown duration.

### Server proc
- Sounds:GetActive
  - Returns JSON snapshot of active networked sounds for client resync.

### Outgoing events (server -> all clients)
- Sounds:NetworkedStart
  - Broadcast start payload with id/name/position/volume/radius/duration/loop/startTime/owner/attachment.
- Sounds:NetworkedStop
  - Broadcast stop by id.
- Sounds:NetworkedPatch
  - Broadcast live patch (volume/radius).

## 3) Core Networked Sound Features

### Input validation and sanitization
- Sound name normalization and non-empty checks.
- Sound id sanitization and max-length trimming.
- Numeric clamping:
  - volume: 0..1
  - radius: 1..2000
  - duration: >= 0
- Attachment validation:
  - entityType must be player, vehicle, or ped
  - remoteId must be finite and non-negative

### Lifecycle management
- Unique id generation for server-created sounds.
- Replace-on-conflict behavior if same id exists.
- Auto-removal when:
  - duration elapsed
  - owner disconnects
  - attached entity no longer exists
- Vehicle attachment guard:
  - rejects duplicate attached sound on same vehicle in server map.

## 4) Client Replication and Recovery Features

### Replication handlers
- Sounds:NetworkedStart
  - Adds/updates local copy and reconciles playback.
- Sounds:NetworkedStop
  - Removes local copy and stops CEF sound.
- Sounds:NetworkedPatch
  - Applies volume/radius changes live to active CEF sound.

### Snapshot recovery
- Periodic remote proc sync via Sounds:GetActive.
- Initial fetch at load + periodic polling.
- Extra fetch on entityStreamIn and when CEF HUD reports ready.
- Applies full snapshot, removes stale local sounds, reconciles playback.

### Range and hysteresis behavior
- Start/continue/stop decisions based on listener distance to sound radius.
- Radius hysteresis to avoid rapid on/off near edge.
- Out-of-range grace window before muting/stopping.
- Attachment missing grace and hard-clear timeout for stream gaps.

## 5) CEF Spatial Audio Engine Features
Implemented by cef/src/composables/spatialAudio.ts and controlled from Layout event bridge.

### Playback engine
- Uses WebAudio AudioContext.
- Per-sound graph with:
  - MediaElement source
  - PannerNode (HRTF, inverse distance model)
  - Lowpass filter
  - Highpass far filter
  - Low-shelf bass filter
  - Convolver reverb path (impulse response)
  - Dry/wet gain routing
- Master gain output bus.

### Sound control features
- Play with:
  - id, name, 3D position, volume, radius, duration, loop
  - offsetMs support for synchronized late join playback
  - fadeInMs and fadeOutMs
- Smooth stop with optional fade out.
- stopAll support.
- Metadata duration reporting back to client script via Sounds:DurationResolved.

### 3D and listener control
- setPosition(soundId, vec3)
  - Smoothed positional updates with throttling/snap guard.
- setListener(position, forward, up)
  - Updates 3D listener transform from gameplay camera.

### Environment simulation
- setEnvironment(soundId, payload) supports:
  - distanceRatio and distance-based attenuation
  - interior mismatch and muffling
  - muffleAmount + muffleVolumeFactor
  - bypassEffects mode
  - disableReverb toggle
  - farEffectIntensity
  - concertHallBoost
  - distanceMinVolume floor
- Dynamic wet/dry/reverb/filter adaptation with ramping.

### Live playback patching
- setPlayback(soundId, { volume, radius })
  - Updates target volume and panner maxDistance live.

## 6) CEF Event Bridge (Layout)
Layout registers these CEF-facing events and routes into spatialAudio:
- Sounds:Play
- Sounds:Stop
- Sounds:StopAll
- Sounds:SetListener
- Sounds:SetPosition
- Sounds:SetEnvironment
- Sounds:SetPlayback

## 7) iTube Audio Features (built on Sound API)
Implemented in src/client/miscs/sounds.ts.

### iTube event surface
- iTube:Play
- iTube:Pause
- iTube:Resume
- iTube:Stop
- iTube:SetAttachToCarPlay
- iTube:SetVolume

### Behavior features
- Stable per-owner sound id pattern for resumable networked playback.
- Supports start offsets and resume after pause.
- Supports attach-to-player or attach-to-vehicle (car play mode).
- Radius scaling by volume with separate vehicle/foot profiles.
- Vehicle-based muffling logic (windows/doors/open state) and same-source bypass.
- Optional debug overlay for diagnostics.

## 8) Operational Notes
- Sound names are normalized to path-like format if needed.
- Networked playback starts only when CEF HUD audio side is ready.
- Client continuously syncs listener transform and reconciles local/networked playback on render.
- API is resilient to malformed payloads and transient stream/proc failures.
