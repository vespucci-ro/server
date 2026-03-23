// packages/server/index.ts
import { Chat } from '@/chat';

// Map your weapon hashes to base damage values
const WeaponDamageBase: Record<number, number> = {
    // --- MELEE ---
    [mp.joaat('weapon_unarmed')]: 1,
    [mp.joaat('weapon_knife')]: 25,
    [mp.joaat('weapon_nightstick')]: 15,
    [mp.joaat('weapon_hammer')]: 20,
    [mp.joaat('weapon_bat')]: 25,
    [mp.joaat('weapon_golfclub')]: 25,
    [mp.joaat('weapon_crowbar')]: 20,
    [mp.joaat('weapon_bottle')]: 15,
    [mp.joaat('weapon_dagger')]: 30,
    [mp.joaat('weapon_hatchet')]: 35,
    [mp.joaat('weapon_knuckle')]: 15,
    [mp.joaat('weapon_machete')]: 35,
    [mp.joaat('weapon_flashlight')]: 10,
    [mp.joaat('weapon_switchblade')]: 25,
    [mp.joaat('weapon_poolcue')]: 20,
    [mp.joaat('weapon_pipewrench')]: 25,
    [mp.joaat('weapon_stone_hatchet')]: 40,

    // --- HANDGUNS ---
    [mp.joaat('weapon_pistol')]: 25,
    [mp.joaat('weapon_pistol_mk2')]: 28,
    [mp.joaat('weapon_combatpistol')]: 27,
    [mp.joaat('weapon_appistol')]: 22,
    [mp.joaat('weapon_stungun')]: 1,     // Usually handled specially for tasing
    [mp.joaat('weapon_pistol50')]: 1,
    [mp.joaat('weapon_snspistol')]: 20,
    [mp.joaat('weapon_snspistol_mk2')]: 23,
    [mp.joaat('weapon_heavypistol')]: 35,
    [mp.joaat('weapon_vintagepistol')]: 30,
    [mp.joaat('weapon_flaregun')]: 5,      // Applies fire dot usually
    [mp.joaat('weapon_marksmanpistol')]: 60,
    [mp.joaat('weapon_revolver')]: 55,
    [mp.joaat('weapon_revolver_mk2')]: 65,
    [mp.joaat('weapon_doubleaction')]: 40,
    [mp.joaat('weapon_raypistol')]: 10,    // Up-n-Atomizer
    [mp.joaat('weapon_ceramicpistol')]: 25,
    [mp.joaat('weapon_navyrevolver')]: 60,
    [mp.joaat('weapon_gadgetpistol')]: 500, // Perico Pistol

    // --- SUBMACHINE GUNS (SMGs) ---
    [mp.joaat('weapon_microsmg')]: 20,
    [mp.joaat('weapon_smg')]: 24,
    [mp.joaat('weapon_smg_mk2')]: 27,
    [mp.joaat('weapon_assaultsmg')]: 25,
    [mp.joaat('weapon_combatpdw')]: 23,
    [mp.joaat('weapon_machinepistol')]: 22,
    [mp.joaat('weapon_minismg')]: 21,
    [mp.joaat('weapon_raycarbine')]: 30,   // Unholy Hellbringer

    // --- SHOTGUNS ---
    // Note: outgoingDamage triggers per PELLET, not per shot. 
    // Keep these base damages low (e.g., 8-15) because a full blast hits 6-8 times.
    [mp.joaat('weapon_pumpshotgun')]: 12,
    [mp.joaat('weapon_pumpshotgun_mk2')]: 15,
    [mp.joaat('weapon_sawnoffshotgun')]: 18,
    [mp.joaat('weapon_assaultshotgun')]: 10,
    [mp.joaat('weapon_bullpupshotgun')]: 11,
    [mp.joaat('weapon_musket')]: 85,       // Single projectile
    [mp.joaat('weapon_heavyshotgun')]: 14, // Slugs (fewer projectiles)
    [mp.joaat('weapon_dbshotgun')]: 20,
    [mp.joaat('weapon_autoshotgun')]: 9,   // Sweeper Shotgun
    [mp.joaat('weapon_combatshotgun')]: 13,

    // --- ASSAULT RIFLES ---
    [mp.joaat('weapon_assaultrifle')]: 30,
    [mp.joaat('weapon_assaultrifle_mk2')]: 33,
    [mp.joaat('weapon_carbinerifle')]: 32,
    [mp.joaat('weapon_carbinerifle_mk2')]: 35,
    [mp.joaat('weapon_advancedrifle')]: 34,
    [mp.joaat('weapon_specialcarbine')]: 33,
    [mp.joaat('weapon_specialcarbine_mk2')]: 36,
    [mp.joaat('weapon_bullpuprifle')]: 31,
    [mp.joaat('weapon_bullpuprifle_mk2')]: 34,
    [mp.joaat('weapon_compactrifle')]: 28,
    [mp.joaat('weapon_militaryrifle')]: 35,
    [mp.joaat('weapon_heavyrifle')]: 36,
    [mp.joaat('weapon_tacticalrifle')]: 32,

    // --- LIGHT MACHINE GUNS (LMGs) ---
    [mp.joaat('weapon_mg')]: 35,
    [mp.joaat('weapon_combatmg')]: 38,
    [mp.joaat('weapon_combatmg_mk2')]: 42,
    [mp.joaat('weapon_gusenberg')]: 32,

    // --- SNIPER RIFLES ---
    [mp.joaat('weapon_sniperrifle')]: 80,
    [mp.joaat('weapon_heavysniper')]: 120, // Often a 1-hit kill
    [mp.joaat('weapon_heavysniper_mk2')]: 150,
    [mp.joaat('weapon_marksmanrifle')]: 50,
    [mp.joaat('weapon_marksmanrifle_mk2')]: 55,
    [mp.joaat('weapon_precisionrifle')]: 70,

    // --- HEAVY WEAPONS ---
    // Note: Explosive damage usually requires handling the 'explosion' event natively,
    // but direct body impacts from these can trigger outgoingDamage.
    [mp.joaat('weapon_rpg')]: 200,
    [mp.joaat('weapon_grenadelauncher')]: 150,
    [mp.joaat('weapon_minigun')]: 28,
    [mp.joaat('weapon_firework')]: 50,
    [mp.joaat('weapon_railgun')]: 200,
    [mp.joaat('weapon_hominglauncher')]: 200,
    [mp.joaat('weapon_compactlauncher')]: 150,
    [mp.joaat('weapon_rayminigun')]: 25,   // Widowmaker
    [mp.joaat('weapon_emplauncher')]: 5
};
// packages/server/index.ts



// Array of all leg and foot bone indices
const LegBones = [1, 2, 3, 6, 5, 4];
// Array of torso/core bones (for bleeding checks)
const TorsoBones = [7, 8, 9, 10, 19];
// Array of arm bones (for aim swaying)
const ArmBones = [11, 12, 13, 14, 15, 16, 17, 18];

// State tracking for players
const PlayerDamageStates = new Map<number, {
    legShots: number;
    bleeding: boolean;
    bleedInterval?: NodeJS.Timeout;
}>();

export function GetPlayerDamageState(player: PlayerMp) {
    if (!PlayerDamageStates.has(player.id)) {
        PlayerDamageStates.set(player.id, { legShots: 0, bleeding: false });
    }
    return PlayerDamageStates.get(player.id)!;
}

export function ClearPlayerDamageState(player: PlayerMp) {
    const state = PlayerDamageStates.get(player.id);
    if (state) {
        if (state.bleedInterval) clearInterval(state.bleedInterval);
        PlayerDamageStates.delete(player.id);
    }
    player.setVariable('isLimping', false);
    player.setVariable('hasArmInjury', false);
    player.call('Client:ClearInjuryEffects');
}

// Cleanup on disconnect
mp.events.add('playerQuit', (player: PlayerMp) => {
    ClearPlayerDamageState(player);
});
mp.events.add('playerDeath', (player: PlayerMp) => {
    ClearPlayerDamageState(player);
});

mp.events.add('Server:OnPlayerHit', (
    player: PlayerMp,
    target: PlayerMp,
    weaponHash: number,
    boneIndex: number
) => {
    if (!target || !mp.players.exists(target) || target.health <= 0) return;
    if (player === target) return;

    const dist = player.dist(target.position);
    if (dist > 300) return; // Hard cutoff

    // Screen flash for being hit
    target.call('Client:ScreenFlash');

    // --- NORMAL DAMAGE & DISTANCE FALLOFF CALCULATION ---
    // Globally reduce TTK (increase fights duration) by doing 45% of base damage
    let baseDamage = (WeaponDamageBase[weaponHash] || 10) * 0.45;

    // Perico Pistol / Gadget Pistol exception: True 1-shot weapon
    const isOneShotWeapon = weaponHash === mp.joaat('weapon_gadgetpistol');
    if (isOneShotWeapon) {
        target.armour = 0;
        target.health = 0;
        return; // Stop execution here, player is dead
    }

    // Apply damage falloff heavily (skip for one-shot weapons)
    if (dist > 5 && !isOneShotWeapon) {
        if (baseDamage < 15) {
            // Likely SMG / Pistol / Shotgun pellet
            const dropoffPct = Math.min((dist - 5) / 30, 0.85); // Lose up to 85% damage at 35m
            baseDamage -= (baseDamage * dropoffPct);
        } else if (baseDamage < 25) {
            // LMG / Assault Rifle
            if (dist > 15) {
                const dropoffPct = Math.min((dist - 15) / 65, 0.75); // Lose up to 75% damage at 80m
                baseDamage -= (baseDamage * dropoffPct);
            }
        } else {
            // Sniper / Heavy
            if (dist > 50) {
                const dropoffPct = Math.min((dist - 50) / 150, 0.50); // Lose up to 50% damage at 200m
                baseDamage -= (baseDamage * dropoffPct);
            }
        }
    }

    // --- HEADSHOT: CRITICAL HIT INSTEAD OF INSTAKILL ---
    if (boneIndex === 20 || boneIndex === 21) {
        baseDamage *= 2.5; // 2.5x critical damage
        if (Math.random() < 0.5) {
            if (!target.vehicle) {
                target.call('Client:ForceRagdoll', [1500]); // Knockdown on headshot
            }
        }
    }

    // Base damage is now properly distanced
    let remainingDamage = Math.max(1, Math.round(baseDamage));

    // Apply to armor first
    const hadArmorPrior = target.armour > 0;
    if (target.armour > 0) {
        if (target.armour >= remainingDamage) {
            target.armour -= remainingDamage;
            remainingDamage = 0;
        } else {
            remainingDamage -= target.armour;
            target.armour = 0;
        }
    }

    // Apply remaining to health
    if (remainingDamage > 0) {
        target.health -= remainingDamage;
        if (target.health < 0) target.health = 0;
    }

    //console.log(`Hit! Dist: ${dist.toFixed(1)}m | Bone: ${boneIndex} | Base DMG: ${baseDamage.toFixed(1)} | Rem DMG: ${remainingDamage}`);

    if (target.health <= 0) return;

    const state = GetPlayerDamageState(target);

    // --- BLEEDING: NO ARMOR & FLESH HIT ---
    if (!hadArmorPrior && remainingDamage > 0 && !state.bleeding) {
        // High chance of bleeding if hit in Torso or Limbs without armor
        if (TorsoBones.includes(boneIndex) || LegBones.includes(boneIndex)) {
            if (Math.random() < 0.6) { // 60% chance to bleed
                state.bleeding = true;
                target.call('Notifications:Show', ['warning', 'Rănire', 'Ai început să sângerezi! Folosește un bandaj.']);

                state.bleedInterval = setInterval(() => {
                    if (mp.players.exists(target) && target.health > 0 && state.bleeding) {
                        target.health -= 2; // Lose 2 HP per tick
                        if (target.health <= 0) {
                            target.health = 0; // Will trigger death natively
                            ClearPlayerDamageState(target);
                        } else {
                            // Can add visual blood drop particles via client later
                            target.call('Client:ShowBleedEffect');
                        }
                    } else {
                        if (state.bleedInterval) clearInterval(state.bleedInterval);
                    }
                }, 5000); // Bleed every 5 seconds
            }
        }
    }

    // --- LEG SHOTS & PROGRESSIVE LIMPING ---
    if (LegBones.includes(boneIndex) && remainingDamage > 0) { // Must deal flesh damage to count
        state.legShots += 1;
        const isInVehicle = !!target.vehicle;

        if (state.legShots === 1) {
            // First shot: Standard trip/ragdoll
            if (!isInVehicle) {
                target.call('Client:ForceRagdoll', [2000]);
            }
        } else if (state.legShots >= 2 && !target.getVariable('isLimping')) {
            // Second/Multiple shots: Permanent Limp
            target.setVariable('isLimping', true);
            target.call('Client:ApplyLimping');
            target.call('Notifications:Show', ['error', 'Rănire Gravă', 'Te-au împușcat în picior! Abia mai poți merge.']);
        }
    }

    // --- ARM SHOTS & WEAPON SWAY ---
    if (ArmBones.includes(boneIndex) && remainingDamage > 0) {
        if (!target.getVariable('hasArmInjury')) {
            target.setVariable('hasArmInjury', true);
            target.call('Client:ApplyArmInjury');
            target.call('Notifications:Show', ['warning', 'Rănire', 'Ai fost lovit în braț! Ținta va tremura.']);
        }
    }
});

mp.events.add('playerWeaponShot', async (player: PlayerMp) => {
    // Prevent ammo usage/shooting if the right gun is not equipped in the inventory
    if (!player || !mp.players.exists(player)) return;

    try {
        const { InventoryManager } = await import('@/inventory/manager');
        const inventory = InventoryManager.getPlayerInventory(player);
        if (!inventory) return;

        const currentWeaponHash = player.weapon;
        // Ignore unarmed
        if (currentWeaponHash === 2725352035) return; // unarmed hash

        const equippedWeapon = inventory.items.find((i: any) => i && i.name.startsWith('weapon_') && i.metadata && i.metadata.equipped);

        if (!equippedWeapon) {
            // Player shot but has NO weapon equipped in inventory
            player.removeWeapon(currentWeaponHash);
            player.setWeaponAmmo(currentWeaponHash, 0);
            return;
        }

        const equippedHash = mp.joaat(equippedWeapon.name);
        if (currentWeaponHash !== equippedHash) {
            // Player fired a weapon that doesn't match their equipped inventory weapon!
            // Strip the weapon to prevent the exploit
            player.removeWeapon(currentWeaponHash);
            player.setWeaponAmmo(currentWeaponHash, 0);
        }
    } catch (e) {
        console.error('[Weapons] Error validating playerWeaponShot:', e);
    }
});

