type Vec3 = { x: number; y: number; z: number };

type SoundPlayPayload = {
    id: string;
    name: string;
    position: Vec3;
    volume: number;
    radius: number;
    duration: number;
    loop: boolean;
    offsetMs?: number;
    fadeInMs?: number;
    fadeOutMs?: number;
};

type SoundEnvironmentPayload = {
    distanceRatio?: number;
    muffled?: boolean;
    muffleAmount?: number;
    muffleVolumeFactor?: number;
    isInteriorSource?: boolean;
    isInteriorListener?: boolean;
    interiorMismatch?: boolean;
    bypassEffects?: boolean;
    disableReverb?: boolean;
    distanceFadeEnabled?: boolean;
    farEffectIntensity?: number;
    concertHallBoost?: number;
    distanceMinVolume?: number;
};

type ListenerPayload = {
    position: Vec3;
    forward: Vec3;
    up: Vec3;
};

type ActiveSound = {
    audio: HTMLAudioElement;
    source: MediaElementAudioSourceNode;
    panner: PannerNode;
    gain: GainNode;
    filter: BiquadFilterNode;
    farFilter: BiquadFilterNode;
    bassFilter: BiquadFilterNode;
    convolver: ConvolverNode | null;
    dryGain: GainNode;
    wetGain: GainNode;
    stopTimer: number | null;
    teardownTimer: number | null;
    targetVolume: number;
    fadeOutMs: number;
    shouldLoop: boolean;
    environment: Required<SoundEnvironmentPayload>;
    isStopping: boolean;
    onEnded: () => void;
    lastPosition: Vec3;
    lastPositionUpdateAt: number;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const DEFAULT_FADE_IN_MS = 250;
const DEFAULT_FADE_OUT_MS = 450;

class SpatialAudioEngine {
    private context: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private impulseBuffer: AudioBuffer | null = null;
    private active = new Map<string, ActiveSound>();

    private ensureContext() {
        if (this.context && this.masterGain) return;

        const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (!Ctx) return;

        const ctx = new Ctx() as AudioContext;
        this.context = ctx;

        const master = ctx.createGain();
        master.gain.value = 1;
        master.connect(ctx.destination);
        this.masterGain = master;

        this.impulseBuffer = this.createImpulseResponse(1.8, 2.5);
    }

    private createImpulseResponse(durationSec: number, decay: number) {
        if (!this.context) return null;

        const sampleRate = this.context.sampleRate;
        const length = Math.max(1, Math.floor(sampleRate * durationSec));
        const impulse = this.context.createBuffer(2, length, sampleRate);

        for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
            const data = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                const t = i / length;
                const falloff = Math.pow(1 - t, decay);
                data[i] = (Math.random() * 2 - 1) * falloff;
            }
        }

        return impulse;
    }

    private parseVec3(input: any): Vec3 {
        return {
            x: Number(input?.x || 0),
            y: Number(input?.y || 0),
            z: Number(input?.z || 0)
        };
    }

    private normalizeName(name: string) {
        const trimmed = String(name || '').trim();
        if (!trimmed.length) return '';
        if (trimmed.startsWith('/')) return trimmed;
        return `/${trimmed}`;
    }

    private normalizeEnvironment(raw: any): Required<SoundEnvironmentPayload> {
        return {
            distanceRatio: clamp(Number(raw?.distanceRatio || 0), 0, 1),
            muffled: Boolean(raw?.muffled),
            muffleAmount: clamp(Number(raw?.muffleAmount ?? 0), 0, 1),
            muffleVolumeFactor: clamp(Number(raw?.muffleVolumeFactor ?? 1), 0, 1),
            isInteriorSource: Boolean(raw?.isInteriorSource),
            isInteriorListener: Boolean(raw?.isInteriorListener),
            interiorMismatch: Boolean(raw?.interiorMismatch),
            bypassEffects: Boolean(raw?.bypassEffects),
            disableReverb: Boolean(raw?.disableReverb),
            distanceFadeEnabled: raw?.distanceFadeEnabled !== false,
            farEffectIntensity: clamp(Number(raw?.farEffectIntensity ?? 0), 0, 1),
            concertHallBoost: clamp(Number(raw?.concertHallBoost ?? 0), 0, 1),
            distanceMinVolume: clamp(Number(raw?.distanceMinVolume ?? 0), 0, 1)
        };
    }

    private setPannerPosition(panner: PannerNode, position: Vec3) {
        if (panner.positionX) {
            panner.positionX.value = position.x;
            panner.positionY.value = position.y;
            panner.positionZ.value = position.z;
            return;
        }

        if ((panner as any).setPosition) {
            (panner as any).setPosition(position.x, position.y, position.z);
        }
    }

    private clearStopTimer(sound: ActiveSound) {
        if (sound.stopTimer === null) return;
        window.clearTimeout(sound.stopTimer);
        sound.stopTimer = null;
    }

    private clearTeardownTimer(sound: ActiveSound) {
        if (sound.teardownTimer === null) return;
        window.clearTimeout(sound.teardownTimer);
        sound.teardownTimer = null;
    }

    private emitDurationResolved(soundId: string, durationMs: number) {
        if (!window.mp || !window.mp.trigger) return;
        window.mp.trigger('Sounds:DurationResolved', soundId, Math.floor(durationMs));
    }

    private applyEnvironment(activeSound: ActiveSound, rawEnvironment: any, rampMs = 120) {
        if (!this.context) return;

        const env = this.normalizeEnvironment(rawEnvironment);
        activeSound.environment = env;

        const now = this.context.currentTime;
        const at = now + Math.max(0, Number(rampMs || 0)) / 1000;
        const minDistanceVolume = clamp(env.distanceMinVolume ?? 0, 0, 1);
        const distanceAttenuationBase = env.distanceFadeEnabled
            ? clamp(minDistanceVolume + (1 - minDistanceVolume) * Math.pow(1 - env.distanceRatio, 2.8), minDistanceVolume, 1)
            : 1;

        // Force a pronounced drop close to max radius (around the last 15m on a 100m profile).
        const edgeStartRatio = 0.85;
        const edgeRatio = env.distanceRatio > edgeStartRatio
            ? clamp((env.distanceRatio - edgeStartRatio) / (1 - edgeStartRatio), 0, 1)
            : 0;
        const edgeRolloff = env.distanceFadeEnabled
            ? (edgeRatio > 0 ? Math.pow(1 - edgeRatio, 2.6) : 1)
            : 1;
        const distanceAttenuation = clamp(distanceAttenuationBase * edgeRolloff, minDistanceVolume, 1);

        if (env.bypassEffects) {
            const targetDry = clamp(activeSound.targetVolume * distanceAttenuation, 0, 1);
            try {
                activeSound.panner.rolloffFactor = 0;

                activeSound.filter.frequency.cancelScheduledValues(now);
                activeSound.filter.frequency.setValueAtTime(activeSound.filter.frequency.value, now);
                activeSound.filter.frequency.linearRampToValueAtTime(20000, at);

                activeSound.filter.Q.cancelScheduledValues(now);
                activeSound.filter.Q.setValueAtTime(activeSound.filter.Q.value, now);
                activeSound.filter.Q.linearRampToValueAtTime(0.1, at);

                activeSound.farFilter.frequency.cancelScheduledValues(now);
                activeSound.farFilter.frequency.setValueAtTime(activeSound.farFilter.frequency.value, now);
                activeSound.farFilter.frequency.linearRampToValueAtTime(20, at);

                activeSound.farFilter.Q.cancelScheduledValues(now);
                activeSound.farFilter.Q.setValueAtTime(activeSound.farFilter.Q.value, now);
                activeSound.farFilter.Q.linearRampToValueAtTime(0.7, at);

                activeSound.bassFilter.gain.cancelScheduledValues(now);
                activeSound.bassFilter.gain.setValueAtTime(activeSound.bassFilter.gain.value, now);
                activeSound.bassFilter.gain.linearRampToValueAtTime(0, at);

                activeSound.dryGain.gain.cancelScheduledValues(now);
                activeSound.dryGain.gain.setValueAtTime(activeSound.dryGain.gain.value, now);
                activeSound.dryGain.gain.linearRampToValueAtTime(targetDry, at);

                activeSound.wetGain.gain.cancelScheduledValues(now);
                activeSound.wetGain.gain.setValueAtTime(activeSound.wetGain.gain.value, now);
                activeSound.wetGain.gain.linearRampToValueAtTime(0, at);
            } catch {
                activeSound.panner.rolloffFactor = 0;
                activeSound.filter.frequency.value = 20000;
                activeSound.filter.Q.value = 0.1;
                activeSound.farFilter.frequency.value = 20;
                activeSound.farFilter.Q.value = 0.7;
                activeSound.bassFilter.gain.value = 0;
                activeSound.dryGain.gain.value = targetDry;
                activeSound.wetGain.gain.value = 0;
            }

            return;
        }

        const muffleAmount = clamp(Number(env.muffleAmount ?? (env.muffled ? 0.75 : 0)), 0, 1);
        const muffledVolumeFactor = clamp(
            Number(env.muffleVolumeFactor ?? (env.muffled ? 1 - Math.pow(muffleAmount, 0.95) * 0.6 : 1)),
            0.25,
            1
        );

        const distanceCutoff = 20000 - env.distanceRatio * 9000;
        const cabinCutoff = 20000 - Math.pow(muffleAmount, 0.9) * 19200;
        const cutoff = clamp(Math.min(distanceCutoff, cabinCutoff), 320, 20000);
        const q = clamp(0.5 + muffleAmount * 0.55, 0.5, 1.05);

        const farIntensity = env.distanceFadeEnabled
            ? clamp(Number(env.farEffectIntensity ?? Math.max(0, Math.pow((env.distanceRatio - 0.35) / 0.65, 1.25))), 0, 1)
            : 0;
        const farHighPassCutoff = clamp(30 + farIntensity * 1720 + muffleAmount * 160, 30, 1900);

        // Cabin muffling should darken highs without making the source hollow.
        const bassBoostDb = env.muffled
            ? clamp(2.2 + muffleAmount * 4.2 - farIntensity * 1.1, 0, 6)
            : clamp(muffleAmount * 1.5 - farIntensity * 0.8, 0, 2);

        const effectiveAttenuation = clamp(distanceAttenuation * muffledVolumeFactor, 0, 1);
        const dryFactor = clamp(1 - muffleAmount * 0.38, 0.58, 1);
        const targetDry = clamp(activeSound.targetVolume * dryFactor * effectiveAttenuation, 0, 1);

        let wet = env.isInteriorSource ? 0.18 : 0.05;
        wet += env.distanceRatio * 0.08;
        wet += muffleAmount * 0.1;
        if (env.interiorMismatch || env.muffled) {
            wet += 0.1;
        }
        if (env.disableReverb) {
            wet = 0;
        }
        if (!env.muffled) {
            wet += farIntensity * 0.08;
        }

        let targetWet = activeSound.targetVolume * wet * effectiveAttenuation;

        if (env.concertHallBoost > 0) {
            // Concert hall echo shouldn't drop to minDistanceVolume; it remains present to simulate distant outdoor reverb
            const hallWet = activeSound.targetVolume * env.concertHallBoost * 0.5 * Math.max(effectiveAttenuation, 0.16);
            targetWet += hallWet;
        }

        targetWet = clamp(targetWet, 0, activeSound.targetVolume * 0.8);

        try {
            activeSound.panner.rolloffFactor = 0;

            activeSound.filter.frequency.cancelScheduledValues(now);
            activeSound.filter.frequency.setValueAtTime(activeSound.filter.frequency.value, now);
            activeSound.filter.frequency.linearRampToValueAtTime(cutoff, at);

            activeSound.filter.Q.cancelScheduledValues(now);
            activeSound.filter.Q.setValueAtTime(activeSound.filter.Q.value, now);
            activeSound.filter.Q.linearRampToValueAtTime(q, at);

            activeSound.farFilter.frequency.cancelScheduledValues(now);
            activeSound.farFilter.frequency.setValueAtTime(activeSound.farFilter.frequency.value, now);
            activeSound.farFilter.frequency.linearRampToValueAtTime(farHighPassCutoff, at);

            activeSound.farFilter.Q.cancelScheduledValues(now);
            activeSound.farFilter.Q.setValueAtTime(activeSound.farFilter.Q.value, now);
            activeSound.farFilter.Q.linearRampToValueAtTime(0.75, at);

            activeSound.bassFilter.gain.cancelScheduledValues(now);
            activeSound.bassFilter.gain.setValueAtTime(activeSound.bassFilter.gain.value, now);
            activeSound.bassFilter.gain.linearRampToValueAtTime(bassBoostDb, at);

            activeSound.dryGain.gain.cancelScheduledValues(now);
            activeSound.dryGain.gain.setValueAtTime(activeSound.dryGain.gain.value, now);
            activeSound.dryGain.gain.linearRampToValueAtTime(targetDry, at);

            activeSound.wetGain.gain.cancelScheduledValues(now);
            activeSound.wetGain.gain.setValueAtTime(activeSound.wetGain.gain.value, now);
            activeSound.wetGain.gain.linearRampToValueAtTime(targetWet, at);
        } catch {
            activeSound.panner.rolloffFactor = 0;
            activeSound.filter.frequency.value = cutoff;
            activeSound.filter.Q.value = q;
            activeSound.farFilter.frequency.value = farHighPassCutoff;
            activeSound.farFilter.Q.value = 0.75;
            activeSound.bassFilter.gain.value = bassBoostDb;
            activeSound.dryGain.gain.value = targetDry;
            activeSound.wetGain.gain.value = targetWet;
        }
    }

    private teardown(id: string, instanceToTeardown?: ActiveSound) {
        const existing = instanceToTeardown || this.active.get(id);
        if (!existing) return;

        this.clearStopTimer(existing);
        this.clearTeardownTimer(existing);
        existing.audio.removeEventListener('ended', existing.onEnded);
        existing.audio.pause();
        existing.audio.currentTime = 0;
        existing.audio.removeAttribute('src');
        existing.audio.load();

        try {
            existing.source.disconnect();
            existing.panner.disconnect();
            existing.filter.disconnect();
            existing.farFilter.disconnect();
            existing.bassFilter.disconnect();
            if (existing.convolver) {
                existing.convolver.disconnect();
            }
            existing.dryGain.disconnect();
            existing.wetGain.disconnect();
            existing.gain.disconnect();
        } catch {
            // Already disconnected.
        }

        if (this.active.get(id) === existing) {
            this.active.delete(id);
        }
    }

    stop(id: string, fadeOutOverrideMs?: number) {
        const existing = this.active.get(id);
        if (!existing) return;
        if (existing.isStopping) return;

        existing.isStopping = true;
        this.clearStopTimer(existing);
        this.clearTeardownTimer(existing);

        const fadeOutMs = Math.max(0, Math.floor(
            Number.isFinite(Number(fadeOutOverrideMs))
                ? Number(fadeOutOverrideMs)
                : Number(existing.fadeOutMs || DEFAULT_FADE_OUT_MS)
        ));

        if (this.context && fadeOutMs > 0) {
            const now = this.context.currentTime;
            try {
                existing.gain.gain.cancelScheduledValues(now);
                existing.gain.gain.setValueAtTime(existing.gain.gain.value, now);
                existing.gain.gain.linearRampToValueAtTime(0, now + fadeOutMs / 1000);
            } catch {
                // Ignore gain automation issues on older CEF builds.
            }

            existing.teardownTimer = window.setTimeout(() => {
                this.teardown(id, existing);
            }, fadeOutMs);
            return;
        }

        this.teardown(id, existing);
    }

    stopAll() {
        for (const soundId of Array.from(this.active.keys())) {
            this.stop(soundId);
        }
    }

    async play(rawPayload: any) {
        this.ensureContext();
        if (!this.context || !this.masterGain) return;

        const payload = rawPayload as SoundPlayPayload;
        const soundId = String(payload?.id || '').trim();
        const name = this.normalizeName(String(payload?.name || ''));
        if (!soundId.length || !name.length) return;

        this.stop(soundId);

        const audio = new Audio(name);
        audio.preload = 'auto';
        audio.loop = Boolean(payload.loop);

        const source = this.context.createMediaElementSource(audio);
        const panner = this.context.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = 1;
        panner.maxDistance = Math.max(1, Number(payload.radius || 1));
        panner.rolloffFactor = 0;
        panner.coneInnerAngle = 360;
        panner.coneOuterAngle = 360;
        panner.coneOuterGain = 1;

        const filter = this.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 18000;
        filter.Q.value = 0.4;

        const farFilter = this.context.createBiquadFilter();
        farFilter.type = 'highpass';
        farFilter.frequency.value = 20;
        farFilter.Q.value = 0.7;

        const bassFilter = this.context.createBiquadFilter();
        bassFilter.type = 'lowshelf';
        bassFilter.frequency.value = 180;
        bassFilter.gain.value = 0;

        const dryGain = this.context.createGain();
        dryGain.gain.value = 1;

        const wetGain = this.context.createGain();
        wetGain.gain.value = 0;

        const convolver = this.context.createConvolver();
        convolver.buffer = this.impulseBuffer;

        const targetVolume = clamp(Number(payload.volume || 0), 0, 1);
        const gain = this.context.createGain();
        gain.gain.value = 0;

        const position = this.parseVec3(payload.position);
        this.setPannerPosition(panner, position);

        source.connect(dryGain);

        if (convolver.buffer) {
            source.connect(convolver);
            convolver.connect(wetGain);
        }

        dryGain.connect(filter);
        wetGain.connect(filter);

        filter.connect(farFilter);
        farFilter.connect(bassFilter);
        bassFilter.connect(gain);
        gain.connect(panner);
        panner.connect(this.masterGain);

        let activeSound: ActiveSound;

        const onEnded = () => {
            if (activeSound.shouldLoop && !activeSound.isStopping) {
                audio.currentTime = 0;
                audio.play().catch(() => {
                    this.stop(soundId);
                });
                return;
            }

            this.stop(soundId);
        };
        audio.addEventListener('ended', onEnded);

        activeSound = {
            audio,
            source,
            panner,
            gain,
            filter,
            farFilter,
            bassFilter,
            convolver: convolver.buffer ? convolver : null,
            dryGain,
            wetGain,
            stopTimer: null,
            teardownTimer: null,
            targetVolume,
            fadeOutMs: Math.max(0, Math.floor(Number(payload.fadeOutMs ?? DEFAULT_FADE_OUT_MS))),
            shouldLoop: Boolean(payload.loop),
            environment: this.normalizeEnvironment({}),
            isStopping: false,
            onEnded,
            lastPosition: position,
            lastPositionUpdateAt: performance.now()
        };

        this.active.set(soundId, activeSound);

        const offsetMs = Math.max(0, Number(payload.offsetMs || 0));
        let offsetApplied = false;

        const tryApplyInitialOffset = () => {
            if (offsetApplied || offsetMs <= 0) return;

            const offsetSec = offsetMs / 1000;
            if (offsetSec <= 0) {
                offsetApplied = true;
                return;
            }

            try {
                if (Number.isFinite(audio.duration) && audio.duration > 0) {
                    if (Boolean(payload.loop)) {
                        audio.currentTime = offsetSec % audio.duration;
                    } else {
                        audio.currentTime = Math.min(offsetSec, Math.max(0, audio.duration - 0.05));
                    }
                } else {
                    // For streaming sources with unknown duration, attempt direct seek anyway.
                    audio.currentTime = offsetSec;
                }

                // Consider seek successful when we're close to requested time.
                if (audio.currentTime >= Math.max(0, offsetSec - 0.5)) {
                    offsetApplied = true;
                }
            } catch {
                // Keep trying on next ready/playback event.
            }
        };

        const handleLoadedMetadata = () => {
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
                this.emitDurationResolved(soundId, audio.duration * 1000);
            }

            tryApplyInitialOffset();
        };

        const handleCanPlay = () => {
            tryApplyInitialOffset();
        };

        const handleTimeUpdate = () => {
            tryApplyInitialOffset();
            if (offsetApplied) {
                audio.removeEventListener('canplay', handleCanPlay);
                audio.removeEventListener('timeupdate', handleTimeUpdate);
            }
        };

        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('timeupdate', handleTimeUpdate);

        const durationMs = Math.max(0, Math.floor(Number(payload.duration || 0)));
        const remainingMs = durationMs > 0
            ? Math.max(0, durationMs - Math.max(0, Math.floor(Number(payload.offsetMs || 0))))
            : 0;

        if (durationMs > 0) {
            activeSound.stopTimer = window.setTimeout(() => {
                this.stop(soundId);
            }, remainingMs);
        }

        try {
            if (this.context.state !== 'running') {
                await this.context.resume();
            }

            const fadeInMs = Math.max(0, Math.floor(Number(payload.fadeInMs ?? DEFAULT_FADE_IN_MS)));
            const now = this.context.currentTime;
            try {
                gain.gain.cancelScheduledValues(now);
                gain.gain.setValueAtTime(0, now);
                if (fadeInMs > 0) {
                    gain.gain.linearRampToValueAtTime(1, now + fadeInMs / 1000);
                } else {
                    gain.gain.setValueAtTime(1, now);
                }
            } catch {
                gain.gain.value = 1;
            }

            this.applyEnvironment(activeSound, activeSound.environment, 0);

            await audio.play();
        } catch {
            this.stop(soundId);
        }
    }

    setPosition(soundId: string, rawPosition: any) {
        const existing = this.active.get(String(soundId || ''));
        if (!existing) return;
        const position = this.parseVec3(rawPosition);

        if (existing.panner.positionX && this.context) {
            const nowMs = performance.now();
            const elapsedMs = Math.max(0, nowMs - Number(existing.lastPositionUpdateAt || 0));
            const dx = position.x - existing.lastPosition.x;
            const dy = position.y - existing.lastPosition.y;
            const dz = position.z - existing.lastPosition.z;
            const deltaDist = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (deltaDist < 0.015 && elapsedMs < 80) {
                return;
            }

            const audioNow = this.context.currentTime;
            const timeConstant = elapsedMs <= 22 ? 0.012 : 0.02;

            try {
                existing.panner.positionX.setTargetAtTime(position.x, audioNow, timeConstant);
                existing.panner.positionY.setTargetAtTime(position.y, audioNow, timeConstant);
                existing.panner.positionZ.setTargetAtTime(position.z, audioNow, timeConstant);
            } catch {
                this.setPannerPosition(existing.panner, position);
            }

            existing.lastPosition = position;
            existing.lastPositionUpdateAt = nowMs;
            return;
        }

        this.setPannerPosition(existing.panner, position);
        existing.lastPosition = position;
        existing.lastPositionUpdateAt = performance.now();
    }

    setEnvironment(soundId: string, rawPayload: any) {
        const existing = this.active.get(String(soundId || ''));
        if (!existing) return;
        this.applyEnvironment(existing, rawPayload);
    }

    setPlayback(soundId: string, rawPayload: any) {
        const existing = this.active.get(String(soundId || ''));
        if (!existing || !this.context) return;

        const nextVolume = clamp(Number(rawPayload?.volume ?? existing.targetVolume), 0, 1);
        const nextRadius = Math.max(1, Number(rawPayload?.radius ?? existing.panner.maxDistance ?? 1));

        existing.targetVolume = nextVolume;
        existing.panner.maxDistance = nextRadius;

        this.applyEnvironment(existing, existing.environment, 100);
    }

    setListener(rawPayload: any) {
        this.ensureContext();
        if (!this.context) return;

        const payload = rawPayload as ListenerPayload;
        const position = this.parseVec3(payload?.position);
        const forward = this.parseVec3(payload?.forward);
        const up = this.parseVec3(payload?.up);

        const listener: any = this.context.listener;

        if (listener.positionX) {
            listener.positionX.value = position.x;
            listener.positionY.value = position.y;
            listener.positionZ.value = position.z;
        } else if (listener.setPosition) {
            listener.setPosition(position.x, position.y, position.z);
        }

        if (listener.forwardX) {
            listener.forwardX.value = forward.x;
            listener.forwardY.value = forward.y;
            listener.forwardZ.value = forward.z;
            listener.upX.value = up.x;
            listener.upY.value = up.y;
            listener.upZ.value = up.z;
        } else if (listener.setOrientation) {
            listener.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z);
        }
    }
}

export const spatialAudio = new SpatialAudioEngine();
