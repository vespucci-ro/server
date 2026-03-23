import { NUI } from "@/nui/browser";
import { Chat } from "@/nui/chat";
import { attachementsData } from "./attachmentsData";

const Natives = {
    GIVE: "0xD966D51AA5B28BB9",
    REMOVE: "0x1E8BE90C74FB4C09",
    SET_WEAPON: "0xADF692B254977C0C"
};

const AmmoTypes: Record<string, number> = {
    AMMO_PISTOL: 0x743D4F54,
    AMMO_SMG: 0x6C7D23B8,
    AMMO_RIFLE: 0xD05319F,
    AMMO_MG: 0x6AA1343F,
    AMMO_SHOTGUN: 0x90083D3B,
    AMMO_SNIPER: 0x4C98087B,
    AMMO_RIFLE_ARMORPIERCING: 0x1941D244,
    AMMO_RIFLE_FMJ: 0x5E962DDC,
    AMMO_RIFLE_INCENDIARY: 0x92F129CD,
    AMMO_RIFLE_TRACER: 0xB0198D5F,
    AMMO_SNIPER_ARMORPIERCING: 0xA6BCBDA9,
    AMMO_SNIPER_FMJ: 0xF5F1C616,
    AMMO_SNIPER_INCENDIARY: 0x2F7CA4A6,
    AMMO_SNIPER_TRACER: 0x469293CD,
    AMMO_SHOTGUN_ARMORPIERCING: 0x72A3A760,
    AMMO_SHOTGUN_EXPLOSIVE: 0xED906955,
    AMMO_SHOTGUN_HOLLOWPOINT: 0x7C867272,
    AMMO_SHOTGUN_INCENDIARY: 0xDBACD794,
    AMMO_PISTOL_FMJ: 0xBC7AF403,
    AMMO_PISTOL_HOLLOWPOINT: 0xCE23B916,
    AMMO_PISTOL_INCENDIARY: 0xAB8EA0F9,
    AMMO_PISTOL_TRACER: 0xB8DCEE2B,
    AMMO_MG_ARMORPIERCING: 0x2EC80A10,
    AMMO_MG_FMJ: 0xDFD80B5,
    AMMO_MG_INCENDIARY: 0x57237470,
    AMMO_MG_TRACER: 0x4919B4EB,
    AMMO_SNIPER_EXPLOSIVE: 0xADD16CB9,
    AMMO_SMG_FMJ: 0x2D31ADD9,
    AMMO_SMG_HOLLOWPOINT: 0x27F43E92,
    AMMO_SMG_INCENDIARY: 0xEC2875E7,
    AMMO_SMG_TRACER: 0x5D9106D1
};

function getAmmoTypeFromComponent(componentName: string): number | null {
    const upper = componentName.toUpperCase();

    // Map component names to ammo types
    if (upper.includes('INCENDIARY')) {
        if (upper.includes('RIFLE') || upper.includes('ASSAULT')) return AmmoTypes.AMMO_RIFLE_INCENDIARY;
        if (upper.includes('SNIPER')) return AmmoTypes.AMMO_SNIPER_INCENDIARY;
        if (upper.includes('SHOTGUN')) return AmmoTypes.AMMO_SHOTGUN_INCENDIARY;
        if (upper.includes('PISTOL')) return AmmoTypes.AMMO_PISTOL_INCENDIARY;
        if (upper.includes('MG') || upper.includes('COMBAT')) return AmmoTypes.AMMO_MG_INCENDIARY;
        if (upper.includes('SMG')) return AmmoTypes.AMMO_SMG_INCENDIARY;
    } else if (upper.includes('ARMORPIERCING') || upper.includes('ARMOR')) {
        if (upper.includes('RIFLE') || upper.includes('ASSAULT')) return AmmoTypes.AMMO_RIFLE_ARMORPIERCING;
        if (upper.includes('SNIPER')) return AmmoTypes.AMMO_SNIPER_ARMORPIERCING;
        if (upper.includes('SHOTGUN')) return AmmoTypes.AMMO_SHOTGUN_ARMORPIERCING;
        if (upper.includes('MG') || upper.includes('COMBAT')) return AmmoTypes.AMMO_MG_ARMORPIERCING;
    } else if (upper.includes('FMJ')) {
        if (upper.includes('RIFLE') || upper.includes('ASSAULT')) return AmmoTypes.AMMO_RIFLE_FMJ;
        if (upper.includes('SNIPER')) return AmmoTypes.AMMO_SNIPER_FMJ;
        if (upper.includes('PISTOL')) return AmmoTypes.AMMO_PISTOL_FMJ;
        if (upper.includes('MG') || upper.includes('COMBAT')) return AmmoTypes.AMMO_MG_FMJ;
        if (upper.includes('SMG')) return AmmoTypes.AMMO_SMG_FMJ;
    } else if (upper.includes('TRACER')) {
        if (upper.includes('RIFLE') || upper.includes('ASSAULT')) return AmmoTypes.AMMO_RIFLE_TRACER;
        if (upper.includes('SNIPER')) return AmmoTypes.AMMO_SNIPER_TRACER;
        if (upper.includes('PISTOL')) return AmmoTypes.AMMO_PISTOL_TRACER;
        if (upper.includes('MG') || upper.includes('COMBAT')) return AmmoTypes.AMMO_MG_TRACER;
        if (upper.includes('SMG')) return AmmoTypes.AMMO_SMG_TRACER;
    } else if (upper.includes('HOLLOWPOINT') || upper.includes('HOLLOW')) {
        if (upper.includes('SHOTGUN')) return AmmoTypes.AMMO_SHOTGUN_HOLLOWPOINT;
        if (upper.includes('PISTOL')) return AmmoTypes.AMMO_PISTOL_HOLLOWPOINT;
        if (upper.includes('SMG')) return AmmoTypes.AMMO_SMG_HOLLOWPOINT;
    } else if (upper.includes('EXPLOSIVE')) {
        if (upper.includes('SHOTGUN')) return AmmoTypes.AMMO_SHOTGUN_EXPLOSIVE;
        if (upper.includes('SNIPER')) return AmmoTypes.AMMO_SNIPER_EXPLOSIVE;
    }

    return null;
}

interface WeaponState {
    [weaponHash: number]: Set<number>;
}
interface ComponentData {
    name: string;
    hash: number;
    displayName: string;
    type: 'attachment' | 'camo' | 'rounds';
}

interface WeaponData {
    name: string;
    hash: number;
    displayName: string;
    components: ComponentData[];
}

export const weaponRegistry = new Map<number, WeaponData>();

export function initializeWeaponRegistry(attachementsData: any) {
    const weapons = attachementsData.weapons as Record<string, any[]>;

    Object.keys(weapons).forEach((weaponKey) => {
        const weaponHash = mp.game.joaat(weaponKey) >>> 0;
        const components: ComponentData[] = [];

        for (const comp of weapons[weaponKey]) {
            if (!comp.hash_key || !comp.hash) continue;

            const hash = Number(comp.hash) >>> 0;
            const name = comp.hash_key;
            const displayName = comp.component_name || name;

            let type: ComponentData['type'] = 'attachment';
            const l = displayName.toLowerCase();

            if (l.includes('camo') || l.includes('livery')) type = 'camo';
            else if (l.includes('clip') || l.includes('mag')) type = 'rounds';

            components.push({ name, hash, displayName, type });
        }

        if (components.length) {
            weaponRegistry.set(weaponHash, {
                name: weaponKey,
                hash: weaponHash,
                displayName: weaponKey.replace('WEAPON_', '').replace(/_/g, ' '),
                components
            });
        }
    });
}

export function buildMenuData(weaponHash: number) {
    const weapon = weaponRegistry.get(weaponHash);
    if (!weapon) return null;

    // Get currently equipped components from player variable
    const player = mp.players.local;
    const currentComponentsData = player.getVariable("currentWeaponComponents");
    let currentComponentNames: string[] = [];

    if (currentComponentsData && typeof currentComponentsData === 'string' && currentComponentsData.length > 0) {
        currentComponentNames = currentComponentsData.split("|");
    }

    return {
        weaponName: weapon.displayName,
        weaponHash,
        categories: {
            attachments: weapon.components.filter(c => c.type === 'attachment').map(c => ({
                id: c.name,
                component_name: c.displayName,
                hash: c.hash
            })),
            camo: weapon.components.filter(c => c.type === 'camo').map(c => ({
                id: c.name,
                component_name: c.displayName,
                hash: c.hash
            })),
            rounds: weapon.components.filter(c => c.type === 'rounds').map(c => ({
                id: c.name,
                component_name: c.displayName,
                hash: c.hash
            }))
        },
        state: { components: currentComponentNames, tint: 0 }
    };
}

const weaponState: Record<number, Set<string>> = {};
initializeWeaponRegistry(attachementsData)

function applyWeaponState(player: PlayerMp, componentNames: string[]) {
    const ped = player.handle;
    const weapon = player.weapon;

    // Save current ammo
    const currentAmmoType = mp.game.weapon.getPedAmmoTypeFrom(ped, weapon);
    const currentAmmo = mp.game.weapon.getPedAmmoByType(ped, currentAmmoType);

    // Clear old components
    if (weaponState[weapon]) {
        for (const compName of weaponState[weapon]) {
            const compHash = mp.game.joaat(compName);
            mp.game.weapon.removeComponentFromPed(ped, weapon, compHash);
        }
    }

    weaponState[weapon] = new Set();

    // Check for custom ammo type in new components
    let newAmmoType: number | null = null;
    for (const compName of componentNames) {
        const ammoType = getAmmoTypeFromComponent(compName);
        if (ammoType) {
            newAmmoType = ammoType;
            break;
        }
    }

    // Apply new components
    for (const compName of componentNames) {
        const compHash = mp.game.joaat(compName);
        mp.game.weapon.giveComponentToPed(ped, weapon, compHash);
        weaponState[weapon].add(compName);
    }

    // Restore ammo using the correct method

    if (newAmmoType) {

        mp.game.weapon.addAmmoToPedByType(ped, newAmmoType, currentAmmo);
    } else {
        mp.game.weapon.setPedAmmoByType(ped, currentAmmoType, currentAmmo);
    }

    const finalAmmo = mp.game.weapon.getAmmoInPed(ped, weapon);
}

mp.events.addDataHandler("currentWeaponComponents", (entity, value) => {
    if (entity.type !== "player" || typeof value !== "string") return;

    const componentNames = value && value !== "." ? value.split("|") : [];
    applyWeaponState(entity as PlayerMp, componentNames);
});
// mp.trigger('WeaponAttachments:Apply', JSON.stringify({
// 			weaponHash: weaponHash.value,
// 			components,
// 			tint: selectedTint.value
// 		}));
// mp.events.add("weaponAttachments:applyComponent", (player, weaponHash, componentHash) => {
//     const store = (player as any).__weaponComponents;

//     if (!store[weaponHash]) store[weaponHash] = new Set();
//     store[weaponHash].add(componentHash);

//     player.setVariable(
//         "currentWeaponComponents",
//         weaponHash.toString(36) + "." + serialize(store[weaponHash])
//     );
// });

mp.events.add("WeaponAttachments:Apply", (dataStr: string) => {
    try {
        const data = JSON.parse(dataStr);
        const componentNames = data.components as string[];

        // Send complete set to server (replaces old components)
        mp.events.callRemote('weaponAttachments:setComponents', JSON.stringify(componentNames));
    } catch (e) {
        //@ts-ignore
        mp.console.logError('Failed to apply weapon attachments:', e);
    }
})

mp.events.add("entityStreamOut", (entity) => {
    if (entity.type === "player") {
        for (const k in weaponState) delete weaponState[k];
    }
});
Chat.RegisterCommand('weaponattachments', () => {
    const player = mp.players.local;
    const weaponHash = player.weapon >>> 0;

    // 0xA2719263 = UNARMED
    if (!weaponHash || weaponHash === 0 || weaponHash === 0xA2719263) {
        Chat.AddMessage('Nu ai nicio armă în mână.', 'error');
        return;
    }

    const weaponData = weaponRegistry.get(weaponHash);
    if (!weaponData) {
        Chat.AddMessage('Această armă nu are atașamente configurate.', 'error');
        return;
    }

    const menuData = buildMenuData(weaponHash);
    if (!menuData) {
        Chat.AddMessage('Eroare la deschiderea meniului de atașamente.', 'error');
        return;
    }

    NUI.SetFocus(true, true);
    NUI.call('WeaponAttachments:Open', JSON.stringify(menuData));
}, 0);
