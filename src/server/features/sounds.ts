type Vec3 = { x: number; y: number; z: number };

type SoundAttachment = {
    entityType: 'player' | 'vehicle' | 'ped';
    remoteId: number;
};

type NetworkedSound = {
    id: string;
    name: string;
    position: Vec3;
    volume: number;
    radius: number;
    duration: number;
    loop: boolean;
    startTime: number;
    ownerRemoteId?: number;
    attachment?: SoundAttachment;
};

type PlayNetworkedSoundInput = {
    id?: string;
    name: string;
    position: Vec3;
    volume?: number;
    radius?: number;
    duration?: number;
    loop?: boolean;
    startOffsetMs?: number;
    ownerRemoteId?: number;
    attachment?: SoundAttachment;
};

const activeNetworkedSounds = new Map<string, NetworkedSound>();

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const parseNumber = (value: any, fallback: number) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
};

const generateSoundId = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

const sanitizeName = (name: any) => {
    const normalized = String(name || '').trim();
    if (!normalized) return '';
    return normalized;
};

const sanitizeSoundId = (id: any) => {
    const normalized = String(id || '').trim();
    if (!normalized.length) return '';
    return normalized.slice(0, 96);
};

const sanitizeAttachment = (entityType: any, remoteId: any): SoundAttachment | null => {
    const normalizedType = String(entityType || '').toLowerCase();
    const id = Math.floor(parseNumber(remoteId, -1));
    if (id < 0) return null;

    if (normalizedType !== 'player' && normalizedType !== 'vehicle' && normalizedType !== 'ped') {
        return null;
    }

    return {
        entityType: normalizedType as SoundAttachment['entityType'],
        remoteId: id
    };
};

const sanitizeSoundInput = (
    name: any,
    x: any,
    y: any,
    z: any,
    volume: any,
    radius: any,
    duration: any,
    loop: any
) => {
    const normalizedName = sanitizeName(name);
    if (!normalizedName) return null;

    const safeVolume = clamp(parseNumber(volume, 1), 0, 1);
    const safeRadius = clamp(parseNumber(radius, 25), 1, 2000);
    const safeDuration = Math.max(0, Math.floor(parseNumber(duration, 0)));

    return {
        name: normalizedName,
        position: {
            x: parseNumber(x, 0),
            y: parseNumber(y, 0),
            z: parseNumber(z, 0)
        },
        volume: safeVolume,
        radius: safeRadius,
        duration: safeDuration,
        loop: Boolean(loop)
    };
};

const sanitizeOwnerRemoteId = (raw: any) => {
    const parsed = Math.floor(parseNumber(raw, -1));
    if (parsed < 0) return undefined;
    return parsed;
};

const broadcastStart = (sound: NetworkedSound) => {
    mp.players.call('Sounds:NetworkedStart', [JSON.stringify(sound)]);
};

const broadcastStop = (soundId: string) => {
    mp.players.call('Sounds:NetworkedStop', [soundId]);
};

const broadcastPatch = (soundId: string, patch: { volume?: number; radius?: number }) => {
    mp.players.call('Sounds:NetworkedPatch', [JSON.stringify({ id: soundId, ...patch })]);
};

const removeSound = (soundId: string) => {
    if (!activeNetworkedSounds.has(soundId)) return;
    activeNetworkedSounds.delete(soundId);
    broadcastStop(soundId);
};

const playerExistsById = (playerId: number) => {
    const player = mp.players.at(playerId);
    if (!player) return false;
    try {
        return mp.players.exists(player);
    } catch {
        return false;
    }
};

const attachmentExists = (attachment?: SoundAttachment) => {
    if (!attachment) return true;

    if (attachment.entityType === 'player') {
        return playerExistsById(attachment.remoteId);
    }

    if (attachment.entityType === 'vehicle') {
        const vehicle = mp.vehicles.at(attachment.remoteId);
        if (!vehicle) return false;
        try {
            return mp.vehicles.exists(vehicle);
        } catch {
            return false;
        }
    }

    if (attachment.entityType === 'ped') {
        const ped = mp.peds.at(attachment.remoteId);
        if (!ped) return false;
        try {
            return mp.peds.exists(ped);
        } catch {
            return false;
        }
    }

    return false;
};

const ownerExists = (ownerRemoteId?: number) => {
    const parsedOwner = Math.floor(parseNumber(ownerRemoteId, -1));
    if (parsedOwner < 0) return true;
    return playerExistsById(parsedOwner);
};

const findVehicleAttachedSound = (vehicleRemoteId: number, excludedSoundId?: string) => {
    for (const sound of activeNetworkedSounds.values()) {
        if (excludedSoundId && sound.id === excludedSoundId) continue;
        if (sound.attachment?.entityType !== 'vehicle') continue;
        if (Number(sound.attachment.remoteId) !== Number(vehicleRemoteId)) continue;
        return sound;
    }

    return null;
};

export const playNetworkedSound = (input: PlayNetworkedSoundInput): string | null => {
    const safe = sanitizeSoundInput(
        input?.name,
        input?.position?.x,
        input?.position?.y,
        input?.position?.z,
        input?.volume,
        input?.radius,
        input?.duration,
        input?.loop
    );

    if (!safe) return null;

    const providedId = sanitizeSoundId(input?.id);
    const soundId = providedId || generateSoundId();
    const startOffsetMs = Math.max(0, Math.floor(parseNumber(input?.startOffsetMs, 0)));

    if (input?.attachment?.entityType === 'vehicle') {
        const existingVehicleSound = findVehicleAttachedSound(input.attachment.remoteId, soundId);
        if (existingVehicleSound) {
            return null;
        }
    }

    if (activeNetworkedSounds.has(soundId)) {
        removeSound(soundId);
    }

    const sound: NetworkedSound = {
        id: soundId,
        name: safe.name,
        position: safe.position,
        volume: safe.volume,
        radius: safe.radius,
        duration: safe.duration,
        loop: safe.loop,
        startTime: Date.now() - startOffsetMs,
        ownerRemoteId: sanitizeOwnerRemoteId(input?.ownerRemoteId),
        attachment: input?.attachment
    };

    activeNetworkedSounds.set(sound.id, sound);
    broadcastStart(sound);

    return sound.id;
};

export const stopNetworkedSound = (soundId: string) => {
    if (typeof soundId !== 'string' || !soundId.length) return;
    removeSound(soundId);
};

export const patchNetworkedSound = (soundId: string, input: { volume?: number; radius?: number }) => {
    if (typeof soundId !== 'string' || !soundId.length) return;

    const existing = activeNetworkedSounds.get(soundId);
    if (!existing) return;

    const patch: { volume?: number; radius?: number } = {};

    if (typeof input?.volume !== 'undefined') {
        const normalizedVolume = clamp(parseNumber(input.volume, existing.volume), 0, 1);
        if (Math.abs(normalizedVolume - existing.volume) >= 0.0001) {
            existing.volume = normalizedVolume;
            patch.volume = normalizedVolume;
        }
    }

    if (typeof input?.radius !== 'undefined') {
        const normalizedRadius = clamp(parseNumber(input.radius, existing.radius), 1, 2000);
        if (Math.abs(normalizedRadius - existing.radius) >= 0.0001) {
            existing.radius = normalizedRadius;
            patch.radius = normalizedRadius;
        }
    }

    if (!Object.keys(patch).length) return;

    activeNetworkedSounds.set(soundId, existing);
    broadcastPatch(soundId, patch);
};

mp.events.add('Sounds:PlayNetworked', (
    player: PlayerMp,
    name: string,
    x: number,
    y: number,
    z: number,
    volume: number,
    radius: number,
    duration: number,
    loop: boolean
) => {
    playNetworkedSound({
        name,
        position: { x, y, z },
        volume,
        radius,
        duration,
        loop,
        ownerRemoteId: Number(player.id)
    });
});

mp.events.add('Sounds:PlayNetworkedAttached', (
    player: PlayerMp,
    name: string,
    entityType: string,
    remoteId: number,
    x: number,
    y: number,
    z: number,
    volume: number,
    radius: number,
    duration: number,
    loop: boolean
) => {
    const attachment = sanitizeAttachment(entityType, remoteId);
    if (!attachment) return;

    playNetworkedSound({
        name,
        position: { x, y, z },
        volume,
        radius,
        duration,
        loop,
        ownerRemoteId: Number(player.id),
        attachment
    });
});

mp.events.add('Sounds:PlayNetworkedAttachedById', (
    player: PlayerMp,
    soundId: string,
    name: string,
    entityType: string,
    remoteId: number,
    x: number,
    y: number,
    z: number,
    volume: number,
    radius: number,
    duration: number,
    loop: boolean,
    startOffsetMs: number
) => {
    const attachment = sanitizeAttachment(entityType, remoteId);
    if (!attachment) return;

    playNetworkedSound({
        id: soundId,
        name,
        position: { x, y, z },
        volume,
        radius,
        duration,
        loop,
        startOffsetMs,
        ownerRemoteId: Number(player.id),
        attachment
    });
});

mp.events.add('Sounds:StopNetworked', (_player: PlayerMp, soundId: string) => {
    stopNetworkedSound(soundId);
});

mp.events.add('Sounds:SetNetworkedVolume', (
    _player: PlayerMp,
    soundId: string,
    volume: number,
    radius?: number
) => {
    patchNetworkedSound(soundId, {
        volume,
        radius
    });
});

mp.events.add('Sounds:ResolveDuration', (_player: PlayerMp, soundId: string, durationMs: number) => {
    if (typeof soundId !== 'string' || !soundId.length) return;
    const existing = activeNetworkedSounds.get(soundId);
    if (!existing) return;
    if (existing.loop || existing.duration > 0) return;

    const parsedDuration = Math.max(0, Math.floor(parseNumber(durationMs, 0)));
    if (parsedDuration <= 0) return;

    existing.duration = parsedDuration;
    activeNetworkedSounds.set(soundId, existing);
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    const playerId = Number(player.id);
    for (const [soundId, sound] of activeNetworkedSounds.entries()) {
        const ownedByPlayer = Number(sound.ownerRemoteId) === playerId;
        const attachedToPlayer = sound.attachment?.entityType === 'player' && Number(sound.attachment.remoteId) === playerId;

        if (ownedByPlayer || attachedToPlayer) {
            removeSound(soundId);
        }
    }
});

mp.events.addProc('Sounds:GetActive', async () => {
    return JSON.stringify(Array.from(activeNetworkedSounds.values()));
});

setInterval(() => {
    const now = Date.now();
    for (const [soundId, sound] of activeNetworkedSounds.entries()) {
        if (!ownerExists(sound.ownerRemoteId) || !attachmentExists(sound.attachment)) {
            removeSound(soundId);
            continue;
        }

        if (sound.duration > 0 && now >= sound.startTime + sound.duration) {
            removeSound(soundId);
        }
    }
}, 1000);
