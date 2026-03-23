const recoilData: Record<string, { shake: number, automatic: boolean }> = {
	"WEAPON_PISTOL_MK2": { shake: 0.10, automatic: false },
	"WEAPON_CERAMICPISTOL": { shake: 0.10, automatic: false },
	"WEAPON_COMBATPISTOL": { shake: 0.03, automatic: false },
	"WEAPON_PISTOL50": { shake: 0.10, automatic: false },
	"WEAPON_SNSPISTOL": { shake: 0.10, automatic: false },
	"WEAPON_HEAVYPISTOL": { shake: 0.10, automatic: false },
	"WEAPON_VINTAGEPISTOL": { shake: 0.10, automatic: false },
	"WEAPON_STUNGUN": { shake: 0.01, automatic: false },
	"WEAPON_FLAREGUN": { shake: 0.01, automatic: false },
	"WEAPON_DOUBLEACTION": { shake: 0.25, automatic: false },
	"WEAPON_NAVYREVOLVER": { shake: 0.4, automatic: false },
	"WEAPON_GADGETPISTOL": { shake: 0.4, automatic: false },
	"WEAPON_APPISTOL": { shake: 0.05, automatic: true },
	"WEAPON_MACHINEPISTOL": { shake: 0.050, automatic: true },
	"WEAPON_MICROSMG": { shake: 0.041, automatic: true },
	"WEAPON_SMG": { shake: 0.055, automatic: true },
	"WEAPON_SMG_MK2": { shake: 0.055, automatic: true },
	"WEAPON_ASSAULTSMG": { shake: 0.035, automatic: true },
	"WEAPON_COMBATPDW": { shake: 0.035, automatic: true },
	"WEAPON_GUSENBERG": { shake: 0.085, automatic: true },
	"WEAPON_MG": { shake: 0.09, automatic: true },
	"WEAPON_COMBATMG": { shake: 0.09, automatic: true },
	"WEAPON_ASSAULTRIFLE_MK2": { shake: 0.035, automatic: true },
	"WEAPON_MILITARYRIFLE": { shake: 0.030, automatic: true },
	"WEAPON_TACTICALRIFLE": { shake: 0.035, automatic: true },
	"WEAPON_CARBINERIFLE": { shake: 0.035, automatic: true },
	"WEAPON_COMPACTRIFLE": { shake: 0.035, automatic: true },
	"WEAPON_SPECIALCARBINE_MK2": { shake: 0.035, automatic: true },
	"WEAPON_BULLPUPRIFLE_MK2": { shake: 0.035, automatic: true },
	"WEAPON_HEAVYRIFLE": { shake: 0.035, automatic: true },
	"WEAPON_ADVANCEDRIFLE": { shake: 0.035, automatic: true },
	"WEAPON_DBSHOTGUN": { shake: 0.55, automatic: false },
	"WEAPON_SAWNOFFSHOTGUN": { shake: 0.48, automatic: false },
	"WEAPON_PUMPSHOTGUN": { shake: 0.48, automatic: false }
};

export class RecoilManager {
	private recoilCache: Map<number, { shake: number, automatic: boolean }> = new Map();
	private lastShotTime: number = 0;
	private readonly automaticFireRateCooldown = 120;
	private readonly localPlayer = mp.players.local;

	constructor() {
		for (const [key, value] of Object.entries(recoilData)) {
			this.recoilCache.set(mp.game.joaat(key), value);
		}
	}

	public onPlayerWeaponShot(): void {
		const currentWeapon = this.localPlayer.weapon;
		const recoil = this.recoilCache.get(currentWeapon);

		if (recoil) {
			const now = Date.now();
			const cooldown = recoil.automatic ? this.automaticFireRateCooldown : 300;

			if (now - this.lastShotTime > cooldown) {
				this.lastShotTime = now;
				if (recoil.shake && recoil.shake > 0) {
					mp.game.cam.shakeGameplayCam("SMALL_EXPLOSION_SHAKE", recoil.shake);
				}
			}
		}
	}
}

let rm = new RecoilManager();

mp.events.add('playerWeaponShot', rm.onPlayerWeaponShot.bind(rm));

// client_packages/index.ts

mp.events.add('outgoingDamage', (
    sourceEntity: EntityMp,
    targetEntity: EntityMp,
    sourcePlayer: PlayerMp | null,
    weapon: number,
    boneIndex: number,
    damage: number
) => {
    // We only care about modifying damage against other players
    if (targetEntity.type === 'player') {
        
        // Emit a custom event to the server with the hit data
        mp.events.callRemote('Server:OnPlayerHit', targetEntity, weapon, boneIndex);
        
        // Return true to cancel the default GTA V damage application
        return true; 
    }
    
    // Return false to allow default damage behavior for NPCs or vehicles
    return false;
});
// client_packages/index.ts

mp.events.add('Client:ForceRagdoll', (durationMs: number) => {
	const local = mp.players.local;
	if (!local || !local.handle) return;

	// Use native checks as the authoritative source because `local.vehicle` can be stale for a tick.
	const isInAnyVehicle = Boolean(mp.game.ped.isInAnyVehicle(local.handle, false));
	const isEnteringVehicle = Boolean(mp.game.ped.isGettingIntoAVehicle(local.handle));
	if (isInAnyVehicle || isEnteringVehicle || local.vehicle) return;

	// setToRagdoll(time1, time2, ragdollType, p3, p4, p5)
	// ragdollType 0 is normal, 1 is stiff (like being tased)
	local.setToRagdoll(durationMs, durationMs, 0, false, false, false);
});