import { Chat } from "@/chat";

// Tracks the last activity timestamp for each unattached trailer UID
const trailerActivity = new Map<string, number>();
// Tracks which unattached trailer UIDs are currently owned/attached to a truck
const trailerOwned = new Set<string>();

// Every 60s, delete unattached trailers that have been idle for more than 5 minutes
setInterval(() => {
	const now = Date.now();
	const FIVE_MINUTES = 5 * 60 * 1000;
	for (const [uid, lastActive] of trailerActivity) {
		if (!trailerOwned.has(uid) && now - lastActive > FIVE_MINUTES) {
			mp.players.call('removeTrailerByUID', [uid]);
			trailerActivity.delete(uid);
		}
	}
}, 60_000);

export class TrailerServer {
	public static init(): void {
		this.registerEvents();
		this.registerCommands();
	}

	/**
	 * Atașează o remorcă direct de un tir existent. Returnează UID-ul.
	 */
	public static spawnTrailer(trailerModel: string, truck: VehicleMp, owner?: PlayerMp): string {
		if (!truck || typeof truck.id !== 'number') return "";
		const ownerId = owner ? owner.id : -1;
		const uid = `tr_attached_${Date.now()}_${truck.id}`;

		mp.players.call('attachTrailerForcefully', [uid, truck.id, ownerId, trailerModel]);
		return uid;
	}

	/**
	 * Spawnează o remorcă liberă la coordonate. Returnează UID-ul.
	 */
	public static spawnTrailerAtCoords(trailerModel: string, x: number, y: number, z: number, heading: number): string {
		const uid = `tr_free_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
		mp.players.call('createUnattachedTrailer', [uid, trailerModel, x, y, z, heading]);
		trailerActivity.set(uid, Date.now());
		return uid;
	}

	/**
	 * Șterge o remorcă global de pe toți clienții
	 */
	public static deleteTrailer(uid: string): void {
		mp.players.call('removeTrailerByUID', [uid]);
		trailerActivity.delete(uid);
		trailerOwned.delete(uid);
	}

	private static registerCommands(): void {
		Chat.RegisterCommand('trailer', (player: PlayerMp, args: string[]) => {
			const trailerModel = args[0];
			if (!trailerModel || !player.vehicle) return;
			this.spawnTrailer(trailerModel, player.vehicle, player);
		}, 6);
	}

	private static registerEvents(): void {
		mp.events.add('server:requestSpawnTrailer', (player: PlayerMp, trailerModel: string, truckId: number) => {
			const uid = `tr_attached_${Date.now()}_${truckId}`;
			mp.players.call('attachTrailerForcefully', [uid, truckId, player.id, trailerModel]);
		});

		mp.events.add('server:requestSpawnTrailerAtCoords', (player: PlayerMp, model: string, x: number, y: number, z: number, heading: number) => {
			const uid = `tr_free_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
			mp.players.call('createUnattachedTrailer', [uid, model, x, y, z, heading]);
			trailerActivity.set(uid, Date.now());
		});

		mp.events.add('server:unattachTrailer', (player: PlayerMp, uid: string, x: number, y: number, z: number, heading: number) => {
			mp.players.call('receiveUnattachTrailer', [uid, x, y, z, heading]);
			trailerOwned.delete(uid);
			trailerActivity.set(uid, Date.now());
		});

		mp.events.add('server:claimTrailer', (player: PlayerMp, uid: string, truckId: number) => {
			mp.players.call('receiveClaimTrailer', [uid, truckId, player.id]);
			trailerOwned.add(uid);
			trailerActivity.set(uid, Date.now());
		});

		mp.events.add('server:syncUnattachedTrailer', (player: PlayerMp, uid: string, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
			mp.players.call('receiveSyncUnattachedTrailer', [uid, x, y, z, rx, ry, rz]);
			trailerActivity.set(uid, Date.now());
		});

		// Event pentru ștergere cerută de pe server/alt sistem
		mp.events.add('server:deleteTrailer', (player: PlayerMp, uid: string) => {
			this.deleteTrailer(uid);
		});
	}
}

TrailerServer.init();