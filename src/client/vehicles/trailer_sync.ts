export interface TrailerData {
    uid: string;
    vehicleId: number;
    vehicle: VehicleMp | null;
    trailer: VehicleMp | null;
    ownerId: number;
    trailerModel: string;
    isSpawned: boolean;
    lastPos?: Vector3;
    lastHeading?: number;
    hasSpawnedOnce?: boolean; // <-- Added to track first-time creation
}

type TrailerEvent = 'attach' | 'detach';

function makeTrailerInvincible(trailer: VehicleMp) {
    if (!trailer || trailer.handle === 0) return;
    trailer.setCanBeVisiblyDamaged(false);
    trailer.setCanBreak(false);
    trailer.setDeformationFixed();
    trailer.setDirtLevel(0);
    trailer.setDisablePetrolTankDamage(true);
    trailer.setDisablePetrolTankFires(true);
    trailer.setInvincible(true);
}

class TrailerManager {
    private attachedTrailers: TrailerData[] = [];
    private detachedTrailers: TrailerData[] = [];
    private listeners: Map<TrailerEvent, Function[]> = new Map();

    private mainLoopId?: number;
    private syncLoopId?: number;

    public start(): void {
        this.registerEvents();
        this.startLoops();
        mp.console.logInfo("[Trailer API]: Manager started.");
    }

    public stop(): void {
        if (this.mainLoopId) clearInterval(this.mainLoopId);
        if (this.syncLoopId) clearInterval(this.syncLoopId);
    }

    public on(event: TrailerEvent, callback: Function): void {
        if (!this.listeners.has(event)) this.listeners.set(event, []);
        this.listeners.get(event)?.push(callback);
    }

    private emit(event: TrailerEvent, ...args: any[]): void {
        const eventListeners = this.listeners.get(event);
        if (eventListeners) eventListeners.forEach(cb => cb(...args));
    }

    public spawnTrailer(trailerModel: string, truck: VehicleMp): void {
        if (!truck || truck.remoteId === undefined) return;
        mp.events.callRemote('server:requestSpawnTrailer', trailerModel, truck.remoteId);
    }

    public spawnTrailerAtCoords(trailerModel: string, x: number, y: number, z: number, heading: number): void {
        mp.events.callRemote('server:requestSpawnTrailerAtCoords', trailerModel, x, y, z, heading);
    }

    public getAttachedTrailers(): TrailerData[] { return this.attachedTrailers; }
    public getDetachedTrailers(): TrailerData[] { return this.detachedTrailers; }

    private cleanupOldTrailersForTruck(truckId: number): void {
        for (let i = this.attachedTrailers.length - 1; i >= 0; i--) {
            if (this.attachedTrailers[i].vehicleId === truckId) {
                let t = this.attachedTrailers[i];
                if (t.trailer && mp.vehicles.exists(t.trailer)) t.trailer.destroy();
                this.attachedTrailers.splice(i, 1);
            }
        }
    }

    private registerEvents(): void {
        mp.events.add('attachTrailerForcefully', this.onAttachTrailerForcefully.bind(this));
        mp.events.add('createUnattachedTrailer', this.onCreateUnattachedTrailer.bind(this));
        mp.events.add('receiveClaimTrailer', this.onReceiveClaimTrailer.bind(this));
        mp.events.add('receiveUnattachTrailer', this.onReceiveUnattachTrailer.bind(this));
        mp.events.add('receiveSyncUnattachedTrailer', this.onReceiveSyncUnattachedTrailer.bind(this));
        mp.events.add('removeTrailerByUID', this.onRemoveTrailerByUID.bind(this));
    }

    private startLoops(): void {
        this.mainLoopId = setInterval(() => this.processMainLoop(), 1000);
        this.syncLoopId = setInterval(() => this.processSyncLoop(), 500);
    }

    private onRemoveTrailerByUID(uid: string): void {
        const attachedIndex = this.attachedTrailers.findIndex(t => t.uid === uid);
        if (attachedIndex !== -1) {
            const t = this.attachedTrailers[attachedIndex];
            if (t.trailer && mp.vehicles.exists(t.trailer)) t.trailer.destroy();
            this.attachedTrailers.splice(attachedIndex, 1);
            return;
        }

        const detachedIndex = this.detachedTrailers.findIndex(t => t.uid === uid);
        if (detachedIndex !== -1) {
            const t = this.detachedTrailers[detachedIndex];
            if (t.trailer && mp.vehicles.exists(t.trailer)) t.trailer.destroy();
            this.detachedTrailers.splice(detachedIndex, 1);
        }
    }

    private async onAttachTrailerForcefully(uid: string, vehicleId: number, ownerId: number, trailerModel: string): Promise<void> {
        this.cleanupOldTrailersForTruck(vehicleId);
        let local_v = mp.vehicles.atRemoteId(vehicleId);

        let data: TrailerData = {
            uid: uid, vehicleId: vehicleId, vehicle: local_v || null,
            trailer: null, ownerId: ownerId, trailerModel: trailerModel, isSpawned: false,
            hasSpawnedOnce: true // Attached trailers shouldn't use setOnGround properly, so we bypass it
        };

        if (local_v && local_v.handle !== 0) {
            // First creation point (Attached via server)
            let trailer = mp.vehicles.new(mp.game.joaat(trailerModel), new mp.Vector3(local_v.position.x, local_v.position.y, local_v.position.z + 100), {
                heading: local_v.getHeading(), numberPlate: "TRAILER"
            });
            while (trailer.handle === 0) await new Promise(r => setTimeout(r, 10));
            makeTrailerInvincible(trailer);
            await new Promise(r => setTimeout(r, 500));
            if (local_v.handle !== 0) {
                mp.game.vehicle.attachToTrailer(local_v.handle, trailer.handle, 99999999);
                this.emit('attach', uid, vehicleId);
            }
            data.trailer = trailer;
            data.isSpawned = true;
        }
        this.attachedTrailers.push(data);
    }

    private onCreateUnattachedTrailer(uid: string, trailerModel: string, x: number, y: number, z: number, heading: number): void {
        if (this.detachedTrailers.some(t => t.uid === uid) || this.attachedTrailers.some(t => t.uid === uid)) return;
        let data: TrailerData = {
            uid: uid, vehicleId: -1, vehicle: null, trailer: null, ownerId: -1,
            trailerModel: trailerModel, isSpawned: false,
            lastPos: new mp.Vector3(x, y, z), lastHeading: heading,
            hasSpawnedOnce: false // Has never been physically spawned yet
        };
        this.detachedTrailers.push(data);
    }

    private onReceiveClaimTrailer(uid: string, truckId: number, newOwnerId: number): void {
        let index = this.detachedTrailers.findIndex(tr => tr.uid === uid);
        if (index !== -1) {
            let t = this.detachedTrailers[index];
            let truck = mp.vehicles.atRemoteId(truckId);

            t.vehicleId = truckId;
            t.ownerId = newOwnerId;
            t.vehicle = truck || null;
            t.lastPos = undefined;
            t.lastHeading = undefined;

            if (t.ownerId !== mp.players.local.remoteId && t.trailer && mp.vehicles.exists(t.trailer)) {
                if (t.vehicle && t.vehicle.handle !== 0) {
                    mp.game.vehicle.attachToTrailer(t.vehicle.handle, t.trailer.handle, 99999999);
                }
            }
            if (newOwnerId === mp.players.local.remoteId) this.emit('attach', uid, truckId);
            this.attachedTrailers.push(t);
            this.detachedTrailers.splice(index, 1);
        }
    }

    private onReceiveUnattachTrailer(uid: string, x: number, y: number, z: number, heading: number): void {
        let index = this.attachedTrailers.findIndex(tr => tr.uid === uid);
        if (index !== -1) {
            let t = this.attachedTrailers[index];

            mp.console.logInfo(`[Trailer API]: Detach ${uid}. Cleared Owner/Truck info.`, true);

            // 1. Resetam referintele fizice inainte de mutare
            if (t.vehicle && t.vehicle.handle !== 0) {
                mp.game.invoke('0x90532EDF0D2BDD86', t.vehicle.handle);
            }

            // 2. Curatam obiectul complet de orice legatura cu un proprietar
            t.vehicleId = -1;
            t.ownerId = -1;
            t.vehicle = null;
            t.lastPos = new mp.Vector3(x || 0, y || 0, z || 0);
            t.lastHeading = typeof heading === 'number' ? heading : 0;
            t.hasSpawnedOnce = false; // Reset so it can snap to ground properly next time it streams

            if (t.trailer && mp.vehicles.exists(t.trailer) && t.trailer.handle !== 0) {
                t.trailer.position = t.lastPos;
                t.trailer.setHeading(t.lastHeading);
            }

            this.emit('detach', uid);
            this.detachedTrailers.push(t);
            this.attachedTrailers.splice(index, 1);
        }
    }

    private onReceiveSyncUnattachedTrailer(uid: string, x: number, y: number, z: number, rx: number, ry: number, rz: number): void {
        let t = this.detachedTrailers.find(tr => tr.uid === uid);
        if (t) {
            t.lastPos = new mp.Vector3(x || 0, y || 0, z || 0);
            t.lastHeading = typeof rz === 'number' ? rz : 0;

            // Bystander-ul aplica pozitia DOAR daca el nu este cel care a cauzat mutarea (ownerId -1 asigura asta)
            if (t.isSpawned && t.trailer && mp.vehicles.exists(t.trailer)) {
                t.trailer.position = t.lastPos;
                t.trailer.setRotation(rx || 0, ry || 0, rz || 0, 2, true);
            }
        }
    }

    private async processMainLoop(): Promise<void> {
        const localPos = mp.players.local.position;
        const localVeh = mp.players.local.vehicle;

        // --- ATTACHED TRAILERS ---
        for (let i = this.attachedTrailers.length - 1; i >= 0; i--) {
            let t = this.attachedTrailers[i];

            if (t.vehicleId !== -1) {
                let v = mp.vehicles.atRemoteId(t.vehicleId);
                t.vehicle = (v && mp.vehicles.exists(v) && v.handle !== 0) ? v : null;
            }

            if (!t.vehicle) {
                if (t.trailer && mp.vehicles.exists(t.trailer)) {
                    t.trailer.destroy();
                    t.trailer = null;
                }
                t.isSpawned = false;
                continue;
            }

            let dist = mp.game.system.vdist(localPos.x, localPos.y, localPos.z, t.vehicle.position.x, t.vehicle.position.y, t.vehicle.position.z);

            if (t.isSpawned && t.trailer && mp.vehicles.exists(t.trailer)) {
                if (dist > 200) {
                    if (t.vehicle.handle !== 0) mp.game.invoke('0x90532EDF0D2BDD86', t.vehicle.handle);
                    t.trailer.destroy();
                    t.trailer = null;
                    t.isSpawned = false;
                } else if (t.vehicle.handle !== 0 && t.ownerId === mp.players.local.remoteId) {
                    let physicallyAttached = !!mp.game.invoke('0xE7CF3C4F9F489F0C', t.vehicle.handle);
                    if (!physicallyAttached) {
                        let pos = t.trailer.position;
                        let heading = t.trailer.getHeading();
                        mp.events.callRemote('server:unattachTrailer', t.uid, pos.x, pos.y, pos.z, heading);
                    }
                }
            } else if (!t.isSpawned && dist < 100) {
                t.isSpawned = true;
                // Second creation point (Streaming in Attached Trailer)
                let trailer = mp.vehicles.new(mp.game.joaat(t.trailerModel), new mp.Vector3(t.vehicle.position.x, t.vehicle.position.y, t.vehicle.position.z + 100), {
                    heading: t.vehicle.getHeading(), numberPlate: "TRAILER"
                });
                while (trailer.handle === 0) await new Promise(r => setTimeout(r, 10));
                makeTrailerInvincible(trailer);

                if (t.vehicle && t.vehicle.handle !== 0) {
                    mp.game.vehicle.attachToTrailer(t.vehicle.handle, trailer.handle, 99999999);
                    t.trailer = trailer;
                } else {
                    trailer.destroy();
                    t.isSpawned = false;
                }
            }
        }

        // --- DETACHED TRAILERS ---
        for (let i = this.detachedTrailers.length - 1; i >= 0; i--) {
            let t = this.detachedTrailers[i];
            let targetX = t.lastPos ? t.lastPos.x : 0;
            let targetY = t.lastPos ? t.lastPos.y : 0;
            let targetZ = t.lastPos ? t.lastPos.z : 0;
            let dist = mp.game.system.vdist(localPos.x, localPos.y, localPos.z, targetX, targetY, targetZ);

            if (t.isSpawned && t.trailer && mp.vehicles.exists(t.trailer)) {
                if (dist > 200) {
                    t.trailer.destroy();
                    t.trailer = null;
                    t.isSpawned = false;
                } else if (localVeh && localVeh.handle !== 0 && localVeh.remoteId !== undefined) {
                    // CLAIM LOGIC
                    let physicallyAttached = !!mp.game.invoke('0xE7CF3C4F9F489F0C', localVeh.handle);
                    let distToTrailer = mp.game.system.vdist(localVeh.position.x, localVeh.position.y, localVeh.position.z, t.trailer.position.x, t.trailer.position.y, t.trailer.position.z);

                    if (physicallyAttached && distToTrailer < 10) {
                        // Inainte de claim, ne asiguram ca nu mai suntem owneri pe nicio alta remorca
                        mp.events.callRemote('server:claimTrailer', t.uid, localVeh.remoteId);
                    }
                }
            } else if (!t.isSpawned && dist < 100 && targetX !== 0) {
                t.isSpawned = true;
                let spawnPos = new mp.Vector3(targetX, targetY, targetZ);
                let spawnHeading = typeof t.lastHeading === 'number' ? t.lastHeading : 0;

                // Third creation point (Streaming in Detached Trailer)
                let trailer = mp.vehicles.new(mp.game.joaat(t.trailerModel), spawnPos, {
                    heading: spawnHeading, numberPlate: "TRAILER"
                });
                while (trailer.handle === 0) await new Promise(r => setTimeout(r, 10));
                makeTrailerInvincible(trailer);
                t.trailer = trailer;

                // Make sure to apply the position and heading FIRST
                t.trailer.position = spawnPos;
                t.trailer.setHeading(spawnHeading);

                // --- FIRST TIME ONLY: Set on ground properly ---
                if (!t.hasSpawnedOnce) {
                    trailer.setOnGroundProperly();
                    t.hasSpawnedOnce = true;

                    // We update lastPos to the new ground-adjusted Z-coord so future streams are perfectly accurate
                    let newPos = trailer.position;
                    t.lastPos = new mp.Vector3(newPos.x, newPos.y, newPos.z);
                }
            }
        }
    }

    private processSyncLoop(): void {
        // Sincronizam DOAR remorcile detasate pe care le avem in posesie (ownerId setat prin claim)
        // Daca ownerId este -1, nicio remorca detasata nu va trimite date la server, deci nicio teleportare
        for (let t of this.detachedTrailers) {
            if (t.ownerId !== -1 && t.ownerId === mp.players.local.remoteId && t.trailer && mp.vehicles.exists(t.trailer) && t.isSpawned) {
                let pos = t.trailer.position;
                let rot = t.trailer.getRotation(2);
                let distMoved = t.lastPos ? mp.game.system.vdist(pos.x, pos.y, pos.z, t.lastPos.x, t.lastPos.y, t.lastPos.z) : 999;

                if (distMoved > 0.05) {
                    t.lastPos = new mp.Vector3(pos.x, pos.y, pos.z);
                    t.lastHeading = rot.z;
                    mp.events.callRemote('server:syncUnattachedTrailer', t.uid, pos.x, pos.y, pos.z, rot.x, rot.y, rot.z);
                }
            }
        }
    }
}

const trailerManager = new TrailerManager();
trailerManager.start();
export default trailerManager;