import { NUI } from '@/nui/browser';

type Vec3Like = { x: number; y: number; z: number } | Vector3;
type AttachmentType = 'player' | 'vehicle' | 'ped';

type SoundAttachment = {
    entityType: AttachmentType;
    remoteId: number;
};

type NetworkedSound = {
    id: string;
    name: string;
    position: { x: number; y: number; z: number };
    volume: number;
    radius: number;
    duration: number;
    loop: boolean;
    startTime: number;
    ownerRemoteId?: number;
    attachment?: SoundAttachment;
};

const activeNetworkedSounds = new Map<string, NetworkedSound>();
const currentlyPlayingNetworked = new Set<string>();
const attachedLocalSounds = new Map<string, SoundAttachment>();
const localSoundState = new Map<string, { position: { x: number; y: number; z: number }; radius: number }>();
const lastEnvironmentSyncAtBySound = new Map<string, number>();
const attachmentMissingSinceBySound = new Map<string, number>();
const outOfRangeSinceBySound = new Map<string, number>();
const lastPositionSyncBySound = new Map<string, { x: number; y: number; z: number; at: number }>();
const mutedByDistanceBySound = new Set<string>();
const smoothedDistanceRatioBySound = new Map<string, number>();
const iTubeSourceStateBySound = new Map<string, { sameSource: boolean; candidateSameSource: boolean; candidateSince: number }>();

let localCounter = 0;
let pendingSyncRequest = false;
let lastListenerSyncAt = 0;
let isCefAudioReady = false;

const ITUBE_SOUND_ID_PREFIX = 'itube:phone';
let iTubeTrackUrl = '';
let iTubeVolume = 0.3;
let iTubeStartedAt = 0;
let iTubeElapsedMs = 0;
let iTubeIsPlaying = false;
let iTubeWantsPlayback = false;
let iTubeSoundId = `${ITUBE_SOUND_ID_PREFIX}:local`;
let iTubeAttachmentKey = '';
let lastITubeAttachmentSyncAt = 0;
let iTubeAttachToCarPlay = false;
let iTubePinnedVehicleRemoteId: number | null = null;

type ITubeDebugState = {
    visible: boolean;
    localSoundId: string;
    trackedSoundId: string;
    isOwner: boolean;
    ownerRemoteId: number;
    myRemoteId: number;
    attachmentType: string;
    attachmentRemoteId: number;
    myVehicleRemoteId: number;
    inSameVehicle: boolean;
    windowsOpenOrBroken: boolean;
    anyWindowVarDown: boolean;
    anyWindowBroken: boolean;
    anyDoorOpen: boolean;
    sameSourceCandidate: boolean;
    stableSameSource: boolean;
    forceMuffled: boolean;
    bypassEffects: boolean;
    iTubeIsPlaying: boolean;
    iTubeAttachToCarPlay: boolean;
    iTubePinnedVehicleRemoteId: number;
    iTubeVolume: number;
};

const iTubeDebugState: ITubeDebugState = {
    visible: false,
    localSoundId: '',
    trackedSoundId: '',
    isOwner: false,
    ownerRemoteId: -1,
    myRemoteId: -1,
    attachmentType: '-',
    attachmentRemoteId: -1,
    myVehicleRemoteId: -1,
    inSameVehicle: false,
    windowsOpenOrBroken: false,
    anyWindowVarDown: false,
    anyWindowBroken: false,
    anyDoorOpen: false,
    sameSourceCandidate: false,
    stableSameSource: false,
    forceMuffled: false,
    bypassEffects: false,
    iTubeIsPlaying: false,
    iTubeAttachToCarPlay: false,
    iTubePinnedVehicleRemoteId: -1,
    iTubeVolume: 0
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const normalizeName = (name: string) => String(name || '').trim();

const AUDIO_CONFIG = {
    debugOverlayEnabled: false,
    sync: {
        listenerIntervalMs: 33,
        environmentIntervalMs: 75,
        networkSnapshotIntervalMs: 750
    },
    range: {
        outOfRadiusStopGraceMs: 1400,
        radiusExitHysteresis: 1.2,
        sameVehicleToleranceMeters: 2.25,
        nearOpenVehicleUnmuffleMeters: 4.0,
        attachmentMissingGraceMs: 1500,
        attachmentMissingHardClearMs: 3000,
        itubeAttachmentStreamGraceMs: 12000
    },
    itubeRadius: {
        vehicle: {
            min: 1.5,
            max: 60,
            exponent: 1.5,
            lowVolumeFloor: 6.5
        },
        foot: {
            min: 1.5,
            max: 7,
            exponent: 2.2
        }
    },
    effects: {
        itubeConcertHallStartMeters: 55
    },
    attenuation: {
        itubeMinVolumeAtMaxDistance: 0.006
    }
} as const;


const normalizePosition = (position: Vec3Like) => ({
    x: Number(position?.x || 0),
    y: Number(position?.y || 0),
    z: Number(position?.z || 0)
});

const normalizeAttachment = (raw: any): SoundAttachment | undefined => {
    const entityType = String(raw?.entityType || '').toLowerCase();
    const remoteId = Number(raw?.remoteId);
    if (!Number.isFinite(remoteId)) return undefined;
    if (entityType !== 'player' && entityType !== 'vehicle' && entityType !== 'ped') return undefined;

    return {
        entityType: entityType as AttachmentType,
        remoteId: Math.floor(remoteId)
    };
};

const isITubeSoundId = (soundId: string) => {
    const id = String(soundId || '').trim();
    return id === ITUBE_SOUND_ID_PREFIX || id.startsWith(`${ITUBE_SOUND_ID_PREFIX}:`);
};

const getLocalITubeSoundId = () => {
    const localPlayer = mp.players.local;
    if (!localPlayer) return iTubeSoundId;

    const candidates = [Number((localPlayer as any).remoteId), Number((localPlayer as any).id)];
    for (const candidate of candidates) {
        if (Number.isFinite(candidate) && candidate >= 0) {
            iTubeSoundId = `${ITUBE_SOUND_ID_PREFIX}:${Math.floor(candidate)}`;
            return iTubeSoundId;
        }
    }

    return iTubeSoundId;
};

const distanceBetween = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

const toForwardVector = (rot: Vector3) => {
    const radX = (rot.x * Math.PI) / 180;
    const radZ = (rot.z * Math.PI) / 180;
    const cosX = Math.abs(Math.cos(radX));

    return {
        x: -Math.sin(radZ) * cosX,
        y: Math.cos(radZ) * cosX,
        z: Math.sin(radX)
    };
};

const resolveAttachmentFromEntity = (entity: any): SoundAttachment | null => {
    if (!entity) return null;

    try {
        if (mp.players.exists(entity)) {
            return {
                entityType: 'player',
                remoteId: Number(entity.remoteId)
            };
        }
    } catch { }

    try {
        if (mp.vehicles.exists(entity)) {
            return {
                entityType: 'vehicle',
                remoteId: Number(entity.remoteId)
            };
        }
    } catch { }

    try {
        if (mp.peds.exists(entity)) {
            return {
                entityType: 'ped',
                remoteId: Number(entity.remoteId)
            };
        }
    } catch { }

    return null;
};

const getAttachmentPosition = (attachment: SoundAttachment): { x: number; y: number; z: number } | null => {
    let entity: any = null;

    if (attachment.entityType === 'player') {
        entity = mp.players.atRemoteId(attachment.remoteId);
    } else if (attachment.entityType === 'vehicle') {
        entity = mp.vehicles.atRemoteId(attachment.remoteId);
    } else if (attachment.entityType === 'ped') {
        entity = mp.peds.atRemoteId(attachment.remoteId);
    }

    if (!entity) return null;

    try {
        if (attachment.entityType === 'player' && !mp.players.exists(entity)) return null;
        if (attachment.entityType === 'vehicle' && !mp.vehicles.exists(entity)) return null;
        if (attachment.entityType === 'ped' && !mp.peds.exists(entity)) return null;
    } catch {
        return null;
    }

    return normalizePosition(entity.position);
};

const getITubePlaybackEntity = (): any | null => {
    const localPlayer = mp.players.local;
    if (!localPlayer) return null;

    if (iTubeAttachToCarPlay) {
        if (Number.isFinite(Number(iTubePinnedVehicleRemoteId)) && iTubePinnedVehicleRemoteId !== null) {
            const pinnedVehicle = mp.vehicles.atRemoteId(iTubePinnedVehicleRemoteId);
            if (pinnedVehicle) {
                try {
                    if (mp.vehicles.exists(pinnedVehicle)) {
                        return pinnedVehicle;
                    }
                } catch {
                    // fallback below
                }
            }
        }

        // Pin once from current vehicle if not pinned yet.
        const currentVehicle = (localPlayer as any).vehicle;
        if (currentVehicle) {
            try {
                if (mp.vehicles.exists(currentVehicle)) {
                    iTubePinnedVehicleRemoteId = Number((currentVehicle as any).remoteId);
                    return currentVehicle;
                }
            } catch {
                // fallback below
            }
        }

        return null;
    }

    const vehicle = (localPlayer as any).vehicle;
    if (vehicle) {
        try {
            if (mp.vehicles.exists(vehicle)) {
                return vehicle;
            }
        } catch {
            // fallback to local player
        }
    }

    return localPlayer;
};

const getVehicleOpenState = (vehicle: VehicleMp) => {
    const toBool = (value: any) => {
        if (typeof value === 'boolean') return value;
        if (typeof value === 'number') return value !== 0;
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (!normalized.length) return false;
            if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
            if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
        }
        return Boolean(value);
    };

    let anyWindowVarDown = false;
    let anyWindowBroken = false;
    let anyDoorOpen = false;

    try {
        for (let i = 0; i < 4; i++) {
            if (toBool(vehicle.getVariable(`window_${i}_down`))) {
                anyWindowVarDown = true;
                break;
            }
        }
    } catch {
        // continue with door checks
    }

    try {
        for (let i = 0; i < 6; i++) {
            const angle = Number(mp.game.vehicle.getDoorAngleRatio(vehicle.handle, i) || 0);
            if (angle > 0.08) {
                anyDoorOpen = true;
                break;
            }
        }
    } catch {
        // ignore door native failures
    }

    try {
        for (let i = 0; i < 4; i++) {
            const hardFlag = toBool(vehicle.getVariable(`window_${i}_broken`));
            const softFlag = toBool(vehicle.getVariable(`window_${i}_smashed`));
            if (hardFlag || softFlag) {
                anyWindowBroken = true;
                break;
            }
        }
    } catch {
        // ignore missing window metadata
    }

    return {
        anyWindowVarDown,
        anyWindowBroken,
        anyDoorOpen,
        anyOpen: anyWindowVarDown || anyWindowBroken || anyDoorOpen
    };
};

const drawITubeDebugOverlay = () => {
    if (!iTubeDebugState.visible) return;

    const lines = [
        '~y~[iTube Debug Overlay]',
        `localId=${iTubeDebugState.localSoundId} tracked=${iTubeDebugState.trackedSoundId}`,
        `owner=${iTubeDebugState.isOwner} ownerRid=${iTubeDebugState.ownerRemoteId} myRid=${iTubeDebugState.myRemoteId}`,
        `attach=${iTubeDebugState.attachmentType}:${iTubeDebugState.attachmentRemoteId} myVehRid=${iTubeDebugState.myVehicleRemoteId}`,
        `sameVeh=${iTubeDebugState.inSameVehicle} windowsOpen=${iTubeDebugState.windowsOpenOrBroken}`,
        `windowVarDown=${iTubeDebugState.anyWindowVarDown} broken=${iTubeDebugState.anyWindowBroken} doorOpen=${iTubeDebugState.anyDoorOpen}`,
        `candidateSame=${iTubeDebugState.sameSourceCandidate} stableSame=${iTubeDebugState.stableSameSource}`,
        `forceMuffled=${iTubeDebugState.forceMuffled} bypass=${iTubeDebugState.bypassEffects}`,
        `playing=${iTubeDebugState.iTubeIsPlaying} carPlay=${iTubeDebugState.iTubeAttachToCarPlay} pinnedVeh=${iTubeDebugState.iTubePinnedVehicleRemoteId}`,
        `volume=${Math.round(iTubeDebugState.iTubeVolume * 100)}%`
    ];

    const baseX = 0.015;
    const baseY = 0.22;
    const stepY = 0.022;
    for (let i = 0; i < lines.length; i++) {
        mp.game.graphics.drawText(lines[i], [baseX, baseY + i * stepY], {
            font: 4,
            color: [255, 255, 255, 215],
            scale: [0.3, 0.3],
            outline: true
        });
    }
};

const isLocalPlayerSongOwner = (sound: NetworkedSound, localPlayer: PlayerMp) => {
    const ownerRemoteId = Number(sound.ownerRemoteId);
    if (!Number.isFinite(ownerRemoteId) || ownerRemoteId < 0) return false;

    const localRemoteId = Number((localPlayer as any).remoteId);
    if (Number.isFinite(localRemoteId) && localRemoteId === ownerRemoteId) {
        return true;
    }

    return false;
};

const getITubeAttachmentKey = (entity: any) => {
    const attachment = resolveAttachmentFromEntity(entity);
    if (!attachment) return '';
    return `${attachment.entityType}:${attachment.remoteId}`;
};

const getITubeRadiusFromVolume = (volume: number, attachmentType: AttachmentType) => {
    const v = clamp(Number(volume || 0), 0, 1);

    // Vehicle speakers still project at low volume, but should not broadcast unrealistically far.
    if (attachmentType === 'vehicle') {
        const minRadius = AUDIO_CONFIG.itubeRadius.vehicle.min;
        const maxRadius = AUDIO_CONFIG.itubeRadius.vehicle.max;
        const lowVolumeFloor = clamp(AUDIO_CONFIG.itubeRadius.vehicle.lowVolumeFloor, minRadius, maxRadius);
        const normalized = Math.pow(v, AUDIO_CONFIG.itubeRadius.vehicle.exponent);
        return clamp(
            lowVolumeFloor + normalized * (maxRadius - lowVolumeFloor),
            minRadius,
            maxRadius
        );
    }

    // On-foot source remains local and intimate.
    const minRadius = AUDIO_CONFIG.itubeRadius.foot.min;
    const maxRadius = AUDIO_CONFIG.itubeRadius.foot.max;
    return clamp(
        minRadius + Math.pow(v, AUDIO_CONFIG.itubeRadius.foot.exponent) * (maxRadius - minRadius),
        minRadius,
        maxRadius
    );
};

const playITubeFromOffset = (offsetMs: number) => {
    if (!iTubeTrackUrl.length) return;

    const entity = getITubePlaybackEntity();
    if (!entity) {
        iTubeElapsedMs = Math.max(0, Math.floor(offsetMs));
        iTubeIsPlaying = false;
        return;
    }

    const attachment = resolveAttachmentFromEntity(entity);
    if (!attachment) return;

    if (attachment.entityType === 'vehicle') {
        iTubePinnedVehicleRemoteId = attachment.remoteId;
    } else if (!iTubeAttachToCarPlay) {
        iTubePinnedVehicleRemoteId = null;
    }

    const attachmentKey = getITubeAttachmentKey(entity);
    if (!attachmentKey.length) return;

    const radius = getITubeRadiusFromVolume(iTubeVolume, attachment.entityType);
    const soundId = getLocalITubeSoundId();

    Sounds.playAttachedToEntityNetworkedById(
        soundId,
        iTubeTrackUrl,
        entity,
        iTubeVolume,
        radius,
        0,
        true,
        Math.max(0, Math.floor(offsetMs))
    );

    iTubeAttachmentKey = attachmentKey;
    iTubeElapsedMs = Math.max(0, Math.floor(offsetMs));
    iTubeStartedAt = Date.now() - iTubeElapsedMs;
    iTubeIsPlaying = true;
};

const pauseITube = () => {
    if (!iTubeIsPlaying) return;

    iTubeWantsPlayback = false;
    iTubeElapsedMs = Math.max(0, Date.now() - iTubeStartedAt);
    iTubeIsPlaying = false;
    Sounds.stopNetworked(getLocalITubeSoundId());
};

const stopITube = () => {
    iTubeWantsPlayback = false;
    iTubeIsPlaying = false;
    iTubeElapsedMs = 0;
    iTubeStartedAt = 0;
    iTubeTrackUrl = '';
    iTubeAttachmentKey = '';
    iTubePinnedVehicleRemoteId = null;
    Sounds.stopNetworked(getLocalITubeSoundId());
};

const updateITubeVolumeWithoutRestart = () => {
    const soundId = getLocalITubeSoundId();
    const entity = getITubePlaybackEntity();
    const attachment = resolveAttachmentFromEntity(entity);
    const radius = getITubeRadiusFromVolume(iTubeVolume, attachment?.entityType || 'player');

    mp.events.callRemote(
        'Sounds:SetNetworkedVolume',
        soundId,
        clamp(iTubeVolume, 0, 1),
        radius
    );
};

const shouldSyncPosition = (soundId: string, position: { x: number; y: number; z: number }) => {
    const now = Date.now();
    const previous = lastPositionSyncBySound.get(soundId);
    if (!previous) {
        lastPositionSyncBySound.set(soundId, { ...position, at: now });
        return true;
    }

    const elapsed = now - previous.at;
    const dx = position.x - previous.x;
    const dy = position.y - previous.y;
    const dz = position.z - previous.z;
    const moved = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (elapsed < 16 && moved < 0.04) {
        return false;
    }

    lastPositionSyncBySound.set(soundId, { ...position, at: now });
    return true;
};

let batchedPositions: Record<string, any> = {};
let batchedEnvironments: Record<string, any> = {};
let hasBatchedUpdates = false;

const updateCefSoundPosition = (soundId: string, position: { x: number; y: number; z: number }) => {
    if (!shouldSyncPosition(soundId, position)) return;
    batchedPositions[soundId] = position;
    hasBatchedUpdates = true;
};

const getInteriorAt = (position: { x: number; y: number; z: number }) => {
    try {
        return Math.floor(Number(mp.game.interior.getInteriorAtCoords(position.x, position.y, position.z)) || 0);
    } catch {
        return 0;
    }
};

const updateCefSoundEnvironment = (
    soundId: string,
    sourcePosition: { x: number; y: number; z: number },
    radius: number,
    listenerPosition: { x: number; y: number; z: number },
    listenerInterior: number,
    overrides?: {
        forceMuffled?: boolean;
        bypassEffects?: boolean;
        disableReverb?: boolean;
        distanceFadeEnabled?: boolean;
        farEffectIntensity?: number;
        concertHallAfterMeters?: number;
        distanceMinVolume?: number;
        muffleAmount?: number;
        muffleVolumeFactor?: number;
    }
) => {
    const now = Date.now();
    const lastSyncAt = lastEnvironmentSyncAtBySound.get(soundId) || 0;
    if (now - lastSyncAt < AUDIO_CONFIG.sync.environmentIntervalMs) return;

    const sourceInterior = getInteriorAt(sourcePosition);
    const isInteriorSource = sourceInterior !== 0;
    const isInteriorListener = listenerInterior !== 0;
    const interiorMismatch = sourceInterior !== listenerInterior;
    const baseMuffled = interiorMismatch && (isInteriorSource || isInteriorListener);
    const muffled = overrides?.forceMuffled === true ? true : baseMuffled;

    const distance = distanceBetween(sourcePosition, listenerPosition);
    const hallStartMeters = Number(overrides?.concertHallAfterMeters ?? -1);
    const hallActive = hallStartMeters > 0 && distance >= hallStartMeters;
    const hallDistanceBlend = hallActive
        ? clamp((distance - hallStartMeters) / Math.max(1, Math.max(1, Number(radius || 1)) - hallStartMeters), 0, 1)
        : 0;
    const hallOnRamp = hallActive
        ? clamp((distance - hallStartMeters) / 35, 0, 1)
        : 0;
    const concertHallBoost = hallActive
        ? clamp(hallDistanceBlend * hallOnRamp, 0, 1)
        : 0;
    const disableReverb = hallActive ? false : Boolean(overrides?.disableReverb);
    const rawDistanceRatio = clamp(distance / Math.max(1, Number(radius || 1)), 0, 1);
    const previousRatio = smoothedDistanceRatioBySound.get(soundId);
    const distanceRatio = typeof previousRatio === 'number'
        ? clamp(previousRatio + (rawDistanceRatio - previousRatio) * 0.18, 0, 1)
        : rawDistanceRatio;

    const farEffectIntensity = clamp(
        Number(overrides?.farEffectIntensity ?? Math.max(0, Math.pow((distanceRatio - 0.5) / 0.5, 1.6))),
        0,
        1
    );

    smoothedDistanceRatioBySound.set(soundId, distanceRatio);

    batchedEnvironments[soundId] = {
        distanceRatio,
        muffled,
        isInteriorSource,
        isInteriorListener,
        interiorMismatch,
        bypassEffects: Boolean(overrides?.bypassEffects),
        disableReverb,
        distanceFadeEnabled: overrides?.distanceFadeEnabled !== false,
        farEffectIntensity,
        concertHallBoost,
        distanceMinVolume: clamp(Number(overrides?.distanceMinVolume ?? 0), 0, 1),
        muffleAmount: clamp(Number(overrides?.muffleAmount ?? 0), 0, 1),
        muffleVolumeFactor: clamp(Number(overrides?.muffleVolumeFactor ?? 1), 0, 1)
    };
    hasBatchedUpdates = true;

    lastEnvironmentSyncAtBySound.set(soundId, now);
};

const getStableITubeSameSourceState = (soundId: string, candidateSameSource: boolean) => {
    const now = Date.now();
    const state = iTubeSourceStateBySound.get(soundId);
    if (!state) {
        iTubeSourceStateBySound.set(soundId, {
            sameSource: candidateSameSource,
            candidateSameSource,
            candidateSince: now
        });
        return candidateSameSource;
    }

    if (state.sameSource === candidateSameSource) {
        state.candidateSameSource = candidateSameSource;
        state.candidateSince = now;
        iTubeSourceStateBySound.set(soundId, state);
        return state.sameSource;
    }

    // Promote to same-source immediately to avoid hearing muffled audio in the source car.
    if (candidateSameSource) {
        state.sameSource = true;
        state.candidateSameSource = true;
        state.candidateSince = now;
        iTubeSourceStateBySound.set(soundId, state);
        return true;
    }

    if (state.candidateSameSource !== candidateSameSource) {
        state.candidateSameSource = candidateSameSource;
        state.candidateSince = now;
        iTubeSourceStateBySound.set(soundId, state);
        return state.sameSource;
    }

    if (now - state.candidateSince >= 650) {
        state.sameSource = candidateSameSource;
        state.candidateSince = now;
        iTubeSourceStateBySound.set(soundId, state);
        return state.sameSource;
    }

    iTubeSourceStateBySound.set(soundId, state);
    return state.sameSource;
};

const isListenerInSameVehicleAsSound = (sound: NetworkedSound, localPlayer: PlayerMp) => {
    if (sound.attachment?.entityType !== 'vehicle') return false;

    const myVehicle = (localPlayer as any).vehicle;
    if (!myVehicle) return false;

    try {
        if (mp.vehicles.exists(myVehicle) && Number((myVehicle as any).remoteId) === sound.attachment.remoteId) {
            return true;
        }
    } catch {
        // fallback checks below
    }

    const attachedVehicle = mp.vehicles.atRemoteId(sound.attachment.remoteId);
    if (!attachedVehicle) return false;

    try {
        if (mp.vehicles.exists(myVehicle) && mp.vehicles.exists(attachedVehicle) && myVehicle.handle === attachedVehicle.handle) {
            return true;
        }
    } catch {
        // fallback checks below
    }

    try {
        if (mp.vehicles.exists(myVehicle) && mp.vehicles.exists(attachedVehicle)) {
            const myVehiclePos = normalizePosition((myVehicle as any).position);
            const attachedPos = normalizePosition((attachedVehicle as any).position);
            return distanceBetween(myVehiclePos, attachedPos) <= AUDIO_CONFIG.range.sameVehicleToleranceMeters;
        }
    } catch {
        return false;
    }

    return false;
};

const getITubeEnvironmentOverrides = (sound: NetworkedSound, localPlayer: PlayerMp) => {
    if (!isITubeSoundId(sound.id)) return undefined;

    iTubeDebugState.visible = AUDIO_CONFIG.debugOverlayEnabled;
    iTubeDebugState.localSoundId = getLocalITubeSoundId();
    iTubeDebugState.trackedSoundId = sound.id;
    iTubeDebugState.ownerRemoteId = Number(sound.ownerRemoteId ?? -1);
    iTubeDebugState.myRemoteId = Number((localPlayer as any).remoteId ?? -1);
    iTubeDebugState.attachmentType = String(sound.attachment?.entityType || '-');
    iTubeDebugState.attachmentRemoteId = Number(sound.attachment?.remoteId ?? -1);
    iTubeDebugState.iTubeIsPlaying = iTubeIsPlaying;
    iTubeDebugState.iTubeAttachToCarPlay = iTubeAttachToCarPlay;
    iTubeDebugState.iTubePinnedVehicleRemoteId = Number(iTubePinnedVehicleRemoteId ?? -1);
    iTubeDebugState.iTubeVolume = iTubeVolume;

    if (!sound.attachment) {
        const isOwner = isLocalPlayerSongOwner(sound, localPlayer);
        iTubeDebugState.isOwner = isOwner;
        iTubeDebugState.inSameVehicle = false;
        iTubeDebugState.windowsOpenOrBroken = false;
        iTubeDebugState.anyWindowVarDown = false;
        iTubeDebugState.anyWindowBroken = false;
        iTubeDebugState.anyDoorOpen = false;
        iTubeDebugState.sameSourceCandidate = false;
        iTubeDebugState.stableSameSource = isOwner;
        iTubeDebugState.forceMuffled = !isOwner;
        iTubeDebugState.bypassEffects = isOwner;
        return {
            forceMuffled: !isOwner,
            bypassEffects: isOwner,
            disableReverb: true,
            distanceFadeEnabled: !isOwner,
            farEffectIntensity: 0,
            concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
            distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
            muffleAmount: isOwner ? 0 : 0.35,
            muffleVolumeFactor: isOwner ? 1 : 0.82
        };
    }

    let sameSourceCandidate = false;

    if (sound.attachment.entityType === 'vehicle') {
        const attachedVehicle = mp.vehicles.atRemoteId(sound.attachment.remoteId);
        const myVehicle = (localPlayer as any).vehicle;
        const isOwner = isLocalPlayerSongOwner(sound, localPlayer);
        iTubeDebugState.isOwner = isOwner;

        let windowState = {
            anyWindowVarDown: false,
            anyWindowBroken: false,
            anyDoorOpen: false,
            anyOpen: false
        };

        if (isListenerInSameVehicleAsSound(sound, localPlayer)) {
            sameSourceCandidate = true;
        }
        iTubeDebugState.inSameVehicle = sameSourceCandidate;

        if (attachedVehicle) {
            try {
                if (mp.vehicles.exists(attachedVehicle)) {
                    windowState = getVehicleOpenState(attachedVehicle);
                }
            } catch {
                // keep standard checks
            }
        }

        iTubeDebugState.windowsOpenOrBroken = windowState.anyOpen;
        iTubeDebugState.anyWindowVarDown = windowState.anyWindowVarDown;
        iTubeDebugState.anyWindowBroken = windowState.anyWindowBroken;
        iTubeDebugState.anyDoorOpen = windowState.anyDoorOpen;

        try {
            iTubeDebugState.myVehicleRemoteId = myVehicle && mp.vehicles.exists(myVehicle)
                ? Number((myVehicle as any).remoteId ?? -1)
                : -1;
        } catch {
            iTubeDebugState.myVehicleRemoteId = -1;
        }

        if (myVehicle && attachedVehicle && !sameSourceCandidate) {
            try {
                if (mp.vehicles.exists(myVehicle) && mp.vehicles.exists(attachedVehicle) && myVehicle.handle === attachedVehicle.handle) {
                    sameSourceCandidate = true;
                }
            } catch {
                // fallthrough to muffled behavior
            }
        }

        // Fallback for stream timing edge-cases where one entity handle is temporarily unavailable.
        if (myVehicle && !sameSourceCandidate) {
            try {
                if (mp.vehicles.exists(myVehicle) && Number((myVehicle as any).remoteId) === sound.attachment.remoteId) {
                    sameSourceCandidate = true;
                }
            } catch {
                // keep muffled fallback
            }

            try {
                if (mp.vehicles.exists(myVehicle)) {
                    const myVehiclePos = normalizePosition((myVehicle as any).position);
                    if (distanceBetween(myVehiclePos, sound.position) <= AUDIO_CONFIG.range.sameVehicleToleranceMeters) {
                        sameSourceCandidate = true;
                    }
                }
            } catch {
                // keep muffled fallback
            }
        }

        const stableSameSource = getStableITubeSameSourceState(sound.id, sameSourceCandidate);
        const distanceFadeEnabled = !stableSameSource;
        let cabinTransmission = 0;

        if (!stableSameSource && attachedVehicle) {
            try {
                if (mp.vehicles.exists(attachedVehicle)) {
                    const listenerPos = normalizePosition((localPlayer as any).position);
                    const vehiclePos = normalizePosition((attachedVehicle as any).position);
                    const exteriorDistance = distanceBetween(listenerPos, vehiclePos);
                    const nearLeak = clamp(1 - exteriorDistance / 12, 0, 1);

                    const openness = clamp(
                        (windowState.anyWindowVarDown ? 0.45 : 0)
                        + (windowState.anyDoorOpen ? 0.7 : 0)
                        + (windowState.anyWindowBroken ? 0.85 : 0),
                        0,
                        1
                    );

                    cabinTransmission = clamp(openness * nearLeak, 0, 1);
                }
            } catch {
                cabinTransmission = 0;
            }
        }

        const exteriorMuffleAmount = clamp(0.96 - cabinTransmission * 0.9, 0.2, 0.98);
        const muffleAmount = stableSameSource ? 0 : exteriorMuffleAmount;
        const muffleVolumeFactor = stableSameSource
            ? 1
            : clamp(1 - Math.pow(muffleAmount, 0.9) * 0.62, 0.32, 0.95);

        iTubeDebugState.sameSourceCandidate = sameSourceCandidate;
        iTubeDebugState.stableSameSource = stableSameSource;
        iTubeDebugState.forceMuffled = muffleAmount >= 0.2;
        iTubeDebugState.bypassEffects = stableSameSource;
        return stableSameSource
            ? {
                forceMuffled: false,
                bypassEffects: true,
                disableReverb: true,
                distanceFadeEnabled,
                farEffectIntensity: 0,
                concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
                distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
                muffleAmount,
                muffleVolumeFactor
            }
            : {
                forceMuffled: muffleAmount >= 0.2,
                bypassEffects: false,
                disableReverb: true,
                distanceFadeEnabled,
                farEffectIntensity: 0,
                concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
                distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
                muffleAmount,
                muffleVolumeFactor
            };
    }

    if (sound.attachment.entityType === 'player') {
        const attachedPlayer = mp.players.atRemoteId(sound.attachment.remoteId);
        const isOwner = isLocalPlayerSongOwner(sound, localPlayer);

        // Player-attached music should only bypass when this listener is the source owner/player.
        sameSourceCandidate = isOwner;

        try {
            if (attachedPlayer && mp.players.exists(attachedPlayer) && attachedPlayer.handle === (localPlayer as any).handle) {
                sameSourceCandidate = true;
            }
        } catch {
            // fallthrough to muffled behavior
        }

        const stableSameSource = getStableITubeSameSourceState(sound.id, sameSourceCandidate);
        const distanceFadeEnabled = !stableSameSource;
        iTubeDebugState.isOwner = isOwner;
        iTubeDebugState.myVehicleRemoteId = -1;
        iTubeDebugState.inSameVehicle = false;
        iTubeDebugState.windowsOpenOrBroken = false;
        iTubeDebugState.anyWindowVarDown = false;
        iTubeDebugState.anyWindowBroken = false;
        iTubeDebugState.anyDoorOpen = false;
        iTubeDebugState.sameSourceCandidate = sameSourceCandidate;
        iTubeDebugState.stableSameSource = stableSameSource;
        iTubeDebugState.forceMuffled = false;
        iTubeDebugState.bypassEffects = false;

        return {
            forceMuffled: false,
            bypassEffects: false,
            disableReverb: true,
            distanceFadeEnabled,
            farEffectIntensity: 0,
            concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
            distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
            muffleAmount: 0,
            muffleVolumeFactor: 1
        };
    }

    const stableSameSource = getStableITubeSameSourceState(sound.id, sameSourceCandidate);
    const isOwner = isLocalPlayerSongOwner(sound, localPlayer);
    const distanceFadeEnabled = !(stableSameSource || isOwner);
    iTubeDebugState.isOwner = isLocalPlayerSongOwner(sound, localPlayer);
    iTubeDebugState.myVehicleRemoteId = -1;
    iTubeDebugState.inSameVehicle = false;
    iTubeDebugState.windowsOpenOrBroken = false;
    iTubeDebugState.anyWindowVarDown = false;
    iTubeDebugState.anyWindowBroken = false;
    iTubeDebugState.anyDoorOpen = false;
    iTubeDebugState.sameSourceCandidate = sameSourceCandidate;
    iTubeDebugState.stableSameSource = stableSameSource;
    iTubeDebugState.forceMuffled = !stableSameSource;
    iTubeDebugState.bypassEffects = stableSameSource;
    return stableSameSource
        ? {
            forceMuffled: false,
            bypassEffects: true,
            disableReverb: true,
            distanceFadeEnabled,
            farEffectIntensity: 0,
            concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
            distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
            muffleAmount: 0,
            muffleVolumeFactor: 1
        }
        : {
            forceMuffled: true,
            bypassEffects: false,
            disableReverb: true,
            distanceFadeEnabled,
            farEffectIntensity: 0,
            concertHallAfterMeters: AUDIO_CONFIG.effects.itubeConcertHallStartMeters,
            distanceMinVolume: AUDIO_CONFIG.attenuation.itubeMinVolumeAtMaxDistance,
            muffleAmount: 0.35,
            muffleVolumeFactor: 0.82
        };
};

const stopNetworkedCefSound = (networkedId: string) => {
    const fadeOutMs = undefined;
    NUI.call('Sounds:Stop', `net:${networkedId}`, fadeOutMs);
    currentlyPlayingNetworked.delete(networkedId);
    lastEnvironmentSyncAtBySound.delete(`net:${networkedId}`);
    smoothedDistanceRatioBySound.delete(`net:${networkedId}`);
    iTubeSourceStateBySound.delete(networkedId);
    outOfRangeSinceBySound.delete(networkedId);
    lastPositionSyncBySound.delete(`net:${networkedId}`);
    mutedByDistanceBySound.delete(networkedId);
};

const getEffectiveNetworkedRadius = (sound: NetworkedSound) => {
    if (isITubeSoundId(sound.id) && sound.attachment?.entityType === 'player') {
        return Math.min(AUDIO_CONFIG.itubeRadius.foot.max, Math.max(1, Number(sound.radius || 1)));
    }

    return Math.max(1, Number(sound.radius || 1));
};

const startNetworkedCefSound = (sound: NetworkedSound) => {
    if (!isCefAudioReady) return false;

    const elapsedMs = Math.max(0, Date.now() - Number(sound.startTime || 0));
    if (sound.duration > 0 && elapsedMs >= sound.duration) {
        activeNetworkedSounds.delete(sound.id);
        stopNetworkedCefSound(sound.id);
        return false;
    }

    const effectiveRadius = getEffectiveNetworkedRadius(sound);

    NUI.call('Sounds:Play', JSON.stringify({
        id: `net:${sound.id}`,
        name: sound.name,
        position: sound.position,
        volume: clamp(Number(sound.volume || 0), 0, 1),
        radius: effectiveRadius,
        duration: Math.max(0, Math.floor(Number(sound.duration || 0))),
        loop: Boolean(sound.loop),
        offsetMs: elapsedMs,
        fadeInMs: undefined,
        fadeOutMs: undefined
    }));

    currentlyPlayingNetworked.add(sound.id);
    return true;
};

const reconcileAttachedLocalPlayback = () => {
    const localPlayer = mp.players.local;
    if (!localPlayer) return;

    const listenerPosition = normalizePosition(localPlayer.position);
    const listenerInterior = getInteriorAt(listenerPosition);

    for (const [soundId, attachment] of attachedLocalSounds.entries()) {
        const attachedPos = getAttachmentPosition(attachment);
        if (!attachedPos) continue;

        const state = localSoundState.get(soundId);
        if (state) {
            state.position = attachedPos;
            localSoundState.set(soundId, state);
        }

        updateCefSoundPosition(soundId, attachedPos);
        updateCefSoundEnvironment(
            soundId,
            attachedPos,
            state?.radius || 25,
            listenerPosition,
            listenerInterior
        );
    }

    for (const [soundId, state] of localSoundState.entries()) {
        if (attachedLocalSounds.has(soundId)) continue;
        updateCefSoundEnvironment(soundId, state.position, state.radius, listenerPosition, listenerInterior);
    }
};

const reconcileNetworkedPlayback = () => {
    const localPlayer = mp.players.local;
    if (!localPlayer) return;

    const myPos = normalizePosition(localPlayer.position);
    const listenerInterior = getInteriorAt(myPos);
    const now = Date.now();

    for (const [soundId, sound] of activeNetworkedSounds.entries()) {
        const sameVehicleForITube = isITubeSoundId(sound.id) && isListenerInSameVehicleAsSound(sound, localPlayer);

        if (sound.attachment) {
            const attachedPos = getAttachmentPosition(sound.attachment);
            if (attachedPos) {
                attachmentMissingSinceBySound.delete(soundId);
                sound.position = attachedPos;
                if (currentlyPlayingNetworked.has(soundId)) {
                    updateCefSoundPosition(`net:${soundId}`, attachedPos);
                }
            } else {
                const missingSince = attachmentMissingSinceBySound.get(soundId) || Date.now();
                attachmentMissingSinceBySound.set(soundId, missingSince);

                if (sameVehicleForITube) {
                    const myVehicle = (localPlayer as any).vehicle;
                    if (myVehicle) {
                        try {
                            if (mp.vehicles.exists(myVehicle)) {
                                const myVehiclePos = normalizePosition((myVehicle as any).position);
                                sound.position = myVehiclePos;
                                if (currentlyPlayingNetworked.has(soundId)) {
                                    updateCefSoundPosition(`net:${soundId}`, myVehiclePos);
                                }
                            }
                        } catch {
                            // keep fallback behavior
                        }
                    }

                    continue;
                }

                if (isITubeSoundId(soundId) && currentlyPlayingNetworked.has(soundId) && Date.now() - missingSince < AUDIO_CONFIG.range.itubeAttachmentStreamGraceMs) {
                    // Keep playing briefly while attached entity streams for this listener.
                    continue;
                }

                if (currentlyPlayingNetworked.has(soundId) && Date.now() - missingSince < AUDIO_CONFIG.range.attachmentMissingGraceMs) {
                    // Small grace to avoid crackle when entity briefly streams out.
                    continue;
                }

                if (Date.now() - missingSince >= AUDIO_CONFIG.range.attachmentMissingHardClearMs) {
                    // Hard-clear local playback if attachment appears gone for too long.
                    activeNetworkedSounds.delete(soundId);
                    stopNetworkedCefSound(soundId);
                    attachmentMissingSinceBySound.delete(soundId);
                    continue;
                }
            }
        }

        if (sound.duration > 0 && now >= sound.startTime + sound.duration) {
            activeNetworkedSounds.delete(soundId);
            stopNetworkedCefSound(soundId);
            attachmentMissingSinceBySound.delete(soundId);
            continue;
        }

        const effectiveRadius = getEffectiveNetworkedRadius(sound);
        const dist = distanceBetween(sound.position, myPos);
        const isPlayingNow = currentlyPlayingNetworked.has(soundId);
        const enterRadius = dist <= effectiveRadius;
        const keepPlayingRadius = dist <= effectiveRadius * AUDIO_CONFIG.range.radiusExitHysteresis;
        const inRadius = sameVehicleForITube ? true : (isPlayingNow ? keepPlayingRadius : enterRadius);
        const environmentOverrides = getITubeEnvironmentOverrides(sound, localPlayer);

        if (inRadius && !isPlayingNow) {
            outOfRangeSinceBySound.delete(soundId);
            const started = startNetworkedCefSound(sound);
            if (!started) {
                continue;
            }

            updateCefSoundEnvironment(
                `net:${soundId}`,
                sound.position,
                effectiveRadius,
                myPos,
                listenerInterior,
                environmentOverrides
            );

            mutedByDistanceBySound.delete(soundId);
            NUI.call('Sounds:SetPlayback', `net:${soundId}`, JSON.stringify({
                volume: sound.volume,
                radius: effectiveRadius
            }));
            continue;
        }

        if (inRadius && isPlayingNow) {
            outOfRangeSinceBySound.delete(soundId);
            updateCefSoundEnvironment(
                `net:${soundId}`,
                sound.position,
                effectiveRadius,
                myPos,
                listenerInterior,
                environmentOverrides
            );

            if (mutedByDistanceBySound.has(soundId)) {
                mutedByDistanceBySound.delete(soundId);
                NUI.call('Sounds:SetPlayback', `net:${soundId}`, JSON.stringify({
                    volume: sound.volume,
                    radius: effectiveRadius
                }));
            }
        }

        if (!inRadius && isPlayingNow) {
            const outSince = outOfRangeSinceBySound.get(soundId) || now;
            outOfRangeSinceBySound.set(soundId, outSince);
            if (now - outSince < AUDIO_CONFIG.range.outOfRadiusStopGraceMs) {
                continue;
            }

            if (!mutedByDistanceBySound.has(soundId)) {
                mutedByDistanceBySound.add(soundId);
                NUI.call('Sounds:SetPlayback', `net:${soundId}`, JSON.stringify({
                    volume: 0,
                    radius: effectiveRadius
                }));
            }

            continue;
        }
    }
};

const syncListenerForCef = () => {
    const now = Date.now();
    if (now - lastListenerSyncAt < AUDIO_CONFIG.sync.listenerIntervalMs) return;

    const camPos = mp.game.cam.getGameplayCoord();
    const camRot = mp.game.cam.getGameplayCamRot(2);
    const forward = toForwardVector(camRot);

    NUI.call('Sounds:SetListener', JSON.stringify({
        position: { x: camPos.x, y: camPos.y, z: camPos.z },
        forward,
        up: { x: 0, y: 0, z: 1 }
    }));

    lastListenerSyncAt = now;
};

const applySnapshot = (snapshotJson: string) => {
    let parsed: NetworkedSound[] = [];
    try {
        const data = JSON.parse(String(snapshotJson || '[]'));
        if (Array.isArray(data)) parsed = data as NetworkedSound[];
    } catch {
        parsed = [];
    }

    const nextIds = new Set<string>();
    for (const raw of parsed) {
        if (!raw || typeof raw.id !== 'string' || !raw.id.length) continue;

        nextIds.add(raw.id);
        activeNetworkedSounds.set(raw.id, {
            id: raw.id,
            name: normalizeName(raw.name),
            position: normalizePosition(raw.position),
            volume: clamp(Number(raw.volume || 0), 0, 1),
            radius: Math.max(1, Number(raw.radius || 1)),
            duration: Math.max(0, Math.floor(Number(raw.duration || 0))),
            loop: Boolean(raw.loop),
            startTime: Number(raw.startTime || Date.now()),
            ownerRemoteId: Number((raw as any).ownerRemoteId ?? -1),
            attachment: normalizeAttachment((raw as any).attachment)
        });
    }

    for (const existingId of Array.from(activeNetworkedSounds.keys())) {
        if (!nextIds.has(existingId)) {
            activeNetworkedSounds.delete(existingId);
            stopNetworkedCefSound(existingId);
            attachmentMissingSinceBySound.delete(existingId);
            outOfRangeSinceBySound.delete(existingId);
            mutedByDistanceBySound.delete(existingId);
        }
    }

    reconcileNetworkedPlayback();
};

const fetchActiveNetworkedSounds = async () => {
    if (pendingSyncRequest) return;
    pendingSyncRequest = true;

    try {
        const snapshot = await mp.events.callRemoteProc('Sounds:GetActive');
        if (typeof snapshot === 'string') {
            applySnapshot(snapshot);
        }
    } catch {
        // Ignore transient RPC failures during loading/reconnect windows.
    } finally {
        pendingSyncRequest = false;
    }
};

export const Sounds = {
    playLocal(name: string, position: Vec3Like, volume = 1, radius = 25, duration = 0, loop = false) {
        const normalizedName = normalizeName(name);
        if (!normalizedName.length) return null;

        const id = `local:${++localCounter}`;
        const normalizedPosition = normalizePosition(position);
        const normalizedRadius = Math.max(1, Number(radius || 1));

        NUI.call('Sounds:Play', JSON.stringify({
            id,
            name: normalizedName,
            position: normalizedPosition,
            volume: clamp(Number(volume || 0), 0, 1),
            radius: normalizedRadius,
            duration: Math.max(0, Math.floor(Number(duration || 0))),
            loop: Boolean(loop),
            offsetMs: 0
        }));

        localSoundState.set(id, { position: normalizedPosition, radius: normalizedRadius });

        return id;
    },

    playAttachedToEntity(name: string, entity: any, volume = 1, radius = 25, duration = 0, loop = false) {
        const attachment = resolveAttachmentFromEntity(entity);
        if (!attachment) return null;

        const attachedPos = getAttachmentPosition(attachment);
        if (!attachedPos) return null;

        const soundId = Sounds.playLocal(name, attachedPos, volume, radius, duration, loop);
        if (!soundId) return null;

        attachedLocalSounds.set(soundId, attachment);
        return soundId;
    },

    playNetworked(name: string, position: Vec3Like, volume = 1, radius = 25, duration = 0, loop = false) {
        const normalizedName = normalizeName(name);
        if (!normalizedName.length) return;

        const p = normalizePosition(position);
        mp.events.callRemote(
            'Sounds:PlayNetworked',
            normalizedName,
            p.x,
            p.y,
            p.z,
            clamp(Number(volume || 0), 0, 1),
            Math.max(1, Number(radius || 1)),
            Math.max(0, Math.floor(Number(duration || 0))),
            Boolean(loop)
        );
    },

    playAttachedToEntityNetworked(name: string, entity: any, volume = 1, radius = 25, duration = 0, loop = false) {
        const normalizedName = normalizeName(name);
        if (!normalizedName.length) return;

        const attachment = resolveAttachmentFromEntity(entity);
        if (!attachment) return;

        const attachedPos = getAttachmentPosition(attachment);
        if (!attachedPos) return;

        mp.events.callRemote(
            'Sounds:PlayNetworkedAttached',
            normalizedName,
            attachment.entityType,
            attachment.remoteId,
            attachedPos.x,
            attachedPos.y,
            attachedPos.z,
            clamp(Number(volume || 0), 0, 1),
            Math.max(1, Number(radius || 1)),
            Math.max(0, Math.floor(Number(duration || 0))),
            Boolean(loop)
        );
    },

    playAttachedToEntityNetworkedById(
        soundId: string,
        name: string,
        entity: any,
        volume = 1,
        radius = 25,
        duration = 0,
        loop = false,
        startOffsetMs = 0
    ) {
        const normalizedSoundId = String(soundId || '').trim();
        const normalizedName = normalizeName(name);
        if (!normalizedSoundId.length || !normalizedName.length) return;

        const attachment = resolveAttachmentFromEntity(entity);
        if (!attachment) return;

        const attachedPos = getAttachmentPosition(attachment);
        if (!attachedPos) return;

        mp.events.callRemote(
            'Sounds:PlayNetworkedAttachedById',
            normalizedSoundId,
            normalizedName,
            attachment.entityType,
            attachment.remoteId,
            attachedPos.x,
            attachedPos.y,
            attachedPos.z,
            clamp(Number(volume || 0), 0, 1),
            Math.max(1, Number(radius || 1)),
            Math.max(0, Math.floor(Number(duration || 0))),
            Boolean(loop),
            Math.max(0, Math.floor(Number(startOffsetMs || 0)))
        );
    },

    stopLocal(id: string) {
        const key = String(id || '');
        attachedLocalSounds.delete(key);
        localSoundState.delete(key);
        lastEnvironmentSyncAtBySound.delete(key);
        lastPositionSyncBySound.delete(key);
        NUI.call('Sounds:Stop', key);
    },

    stopNetworked(networkedId: string) {
        if (!networkedId) return;
        mp.events.callRemote('Sounds:StopNetworked', networkedId);
    },

    setNetworkedPlayback(networkedId: string, volume?: number, radius?: number) {
        if (!networkedId) return;
        mp.events.callRemote('Sounds:SetNetworkedVolume', networkedId, volume, radius);
    },

    stopAll() {
        NUI.call('Sounds:StopAll');
        currentlyPlayingNetworked.clear();
        attachedLocalSounds.clear();
        localSoundState.clear();
        lastEnvironmentSyncAtBySound.clear();
        lastPositionSyncBySound.clear();
        mutedByDistanceBySound.clear();
    }
};

(globalThis as any).Sounds = Sounds;

mp.events.add('render', () => {
    syncListenerForCef();
    reconcileAttachedLocalPlayback();
    reconcileNetworkedPlayback();
    drawITubeDebugOverlay();
    
    if (hasBatchedUpdates) {
        if (Object.keys(batchedPositions).length > 0 || Object.keys(batchedEnvironments).length > 0) {
            NUI.call('Sounds:SyncMultiple', JSON.stringify({
                positions: batchedPositions,
                environments: batchedEnvironments
            }));
            batchedPositions = {};
            batchedEnvironments = {};
        }
        hasBatchedUpdates = false;
    }
});

mp.events.add('Sounds:NetworkedStart', (soundJson: string) => {
    try {
        const parsed = JSON.parse(String(soundJson || '{}')) as NetworkedSound;
        if (!parsed || typeof parsed.id !== 'string' || !parsed.id.length) return;

        activeNetworkedSounds.set(parsed.id, {
            id: parsed.id,
            name: normalizeName(parsed.name),
            position: normalizePosition(parsed.position),
            volume: clamp(Number(parsed.volume || 0), 0, 1),
            radius: Math.max(1, Number(parsed.radius || 1)),
            duration: Math.max(0, Math.floor(Number(parsed.duration || 0))),
            loop: Boolean(parsed.loop),
            startTime: Number(parsed.startTime || Date.now()),
            ownerRemoteId: Number((parsed as any).ownerRemoteId ?? -1),
            attachment: normalizeAttachment((parsed as any).attachment)
        });

        reconcileNetworkedPlayback();
    } catch {
        // Ignore malformed payload.
    }
});

mp.events.add('Sounds:NetworkedStop', (soundId: string) => {
    if (!soundId) return;
    activeNetworkedSounds.delete(soundId);
    stopNetworkedCefSound(soundId);
    attachmentMissingSinceBySound.delete(soundId);
    outOfRangeSinceBySound.delete(soundId);
    mutedByDistanceBySound.delete(soundId);
});

mp.events.add('Sounds:NetworkedPatch', (patchJson: string) => {
    try {
        const patch = JSON.parse(String(patchJson || '{}'));
        const soundId = String(patch?.id || '').trim();
        if (!soundId.length) return;

        const existing = activeNetworkedSounds.get(soundId);
        if (!existing) return;

        if (typeof patch?.volume !== 'undefined') {
            existing.volume = clamp(Number(patch.volume || 0), 0, 1);
        }

        if (typeof patch?.radius !== 'undefined') {
            existing.radius = Math.max(1, Number(patch.radius || 1));
        }

        if (isITubeSoundId(soundId) && existing.attachment?.entityType === 'player') {
            existing.radius = Math.min(AUDIO_CONFIG.itubeRadius.foot.max, existing.radius);
        }

        activeNetworkedSounds.set(soundId, existing);

        if (currentlyPlayingNetworked.has(soundId)) {
            NUI.call('Sounds:SetPlayback', `net:${soundId}`, JSON.stringify({
                volume: existing.volume,
                radius: existing.radius
            }));
        }
    } catch {
        // ignore malformed payload
    }
});

mp.events.add('Sounds:DurationResolved', (cefSoundId: string, durationMs: number) => {
    if (typeof cefSoundId !== 'string' || !cefSoundId.startsWith('net:')) return;
    const networkedId = cefSoundId.slice(4);
    if (!networkedId.length) return;

    mp.events.callRemote('Sounds:ResolveDuration', networkedId, Math.max(0, Math.floor(Number(durationMs || 0))));
});

mp.events.add('iTube:Play', (payloadJson: string) => {
    try {
        const payload = JSON.parse(String(payloadJson || '{}'));
        const streamUrl = normalizeName(String(payload?.streamUrl || ''));
        const volume = clamp(Number(payload?.volume || 0), 0, 1);
        const startOffsetMs = Math.max(0, Math.floor(Number(payload?.startOffsetMs || 0)));
        iTubeAttachToCarPlay = Boolean(payload?.attachToCarPlay);

        if (!streamUrl.length) return;

        iTubeTrackUrl = streamUrl;
        iTubeVolume = volume;
        iTubeElapsedMs = startOffsetMs;
        iTubeWantsPlayback = true;
        playITubeFromOffset(startOffsetMs);
    } catch {
        // ignore malformed payload
    }
});

mp.events.add('iTube:Pause', () => {
    pauseITube();
});

mp.events.add('iTube:Resume', () => {
    if (!iTubeTrackUrl.length) return;
    iTubeWantsPlayback = true;
    playITubeFromOffset(iTubeElapsedMs);
});

mp.events.add('iTube:Stop', () => {
    stopITube();
});

mp.events.add('iTube:SetAttachToCarPlay', (enabledRaw: boolean) => {
    const enabled = Boolean(enabledRaw);
    if (iTubeAttachToCarPlay === enabled) return;

    iTubeAttachToCarPlay = enabled;

    if (!enabled) {
        iTubePinnedVehicleRemoteId = null;
    } else {
        const localPlayer = mp.players.local;
        const vehicle = localPlayer ? (localPlayer as any).vehicle : null;
        if (vehicle) {
            try {
                if (mp.vehicles.exists(vehicle)) {
                    iTubePinnedVehicleRemoteId = Number((vehicle as any).remoteId);
                }
            } catch {
                // no-op
            }
        }
    }

    if (!iTubeTrackUrl.length || !iTubeWantsPlayback) return;

    const elapsed = iTubeIsPlaying
        ? Math.max(0, Date.now() - iTubeStartedAt)
        : Math.max(0, iTubeElapsedMs);

    playITubeFromOffset(elapsed);
});

mp.events.add('iTube:SetVolume', (volumeRaw: number) => {
    iTubeVolume = clamp(Number(volumeRaw || 0), 0, 1);

    iTubeDebugState.iTubeVolume = iTubeVolume;

    if (!iTubeIsPlaying || !iTubeTrackUrl.length) return;

    updateITubeVolumeWithoutRestart();
});

fetchActiveNetworkedSounds();
setInterval(fetchActiveNetworkedSounds, AUDIO_CONFIG.sync.networkSnapshotIntervalMs);

mp.events.add('cef:hud:ready', () => {
    isCefAudioReady = true;
    currentlyPlayingNetworked.clear();
    fetchActiveNetworkedSounds();
    reconcileNetworkedPlayback();
});

mp.events.add('entityStreamIn', () => {
    fetchActiveNetworkedSounds();
});

setInterval(() => {
    if (!iTubeWantsPlayback || !iTubeTrackUrl.length) return;

    const now = Date.now();
    if (now - lastITubeAttachmentSyncAt < 250) return;
    lastITubeAttachmentSyncAt = now;

    const entity = getITubePlaybackEntity();
    if (!entity) return;

    if (!iTubeIsPlaying) {
        playITubeFromOffset(iTubeElapsedMs);
        return;
    }

    const desiredKey = getITubeAttachmentKey(entity);
    if (!desiredKey.length || desiredKey === iTubeAttachmentKey) return;

    const elapsed = Math.max(0, Date.now() - iTubeStartedAt);
    playITubeFromOffset(elapsed);
}, 120);

