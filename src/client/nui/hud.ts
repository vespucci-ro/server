import { PlayerData } from '@/players/data';
import { NUI } from './browser';
import { Keybinds } from '@/keybinds';
import { Chat } from './chat';

let lastHudPayloadJson: string | null = null;
let isTintaCommandRegistered = false;
let lastWaypointPayloadJson: string | null = null;
let lastCompassPayloadJson: string | null = null;
let lastWaypointSyncAt = 0;
const WAYPOINT_SYNC_INTERVAL_MS = 250;


function normalizeHudPayload(rawData: any) {
  let parsed: any = {};

  try {
    parsed = typeof rawData === 'string' ? JSON.parse(rawData) : rawData || {};
  } catch {
    parsed = {};
  }

  const pos = mp.players.local.position;
  const street = mp.game.pathfind.getStreetNameAtCoord(pos.x, pos.y, pos.z);
  const streetName = mp.game.ui.getStreetNameFromHashKey(street.streetName) || 'Necunoscut';
  const intersectionName = mp.game.ui.getStreetNameFromHashKey(street.crossingRoad) || 'Necunoscut';

  return {
    health: Number(parsed.health || 0),
    armor: Number(parsed.armor || 0),
    hunger: Number(parsed.hunger ?? 100),
    thirst: Number(parsed.thirst ?? 100),
    id: Number(parsed.id ?? parsed.playerId ?? PlayerData.id ?? 0),
    onlinePlayers: Number(parsed.onlinePlayers ?? mp.players.length),
    bank: Number(parsed.bank ?? parsed.bankMoney ?? PlayerData.money?.bank ?? 0),
    cashMoney: Number(parsed.cashMoney ?? parsed.cash ?? PlayerData.money?.cash ?? 0),
    streetName,
    intersectionName
  };
}

function sendHudPayloadToNui(rawData?: any) {
  const payload = normalizeHudPayload(rawData);
  lastHudPayloadJson = JSON.stringify(payload);
  NUI.call('Hud:Update', lastHudPayloadJson);
}

function sendWaypointPayloadToNui(payload: { visible: boolean; screenX?: number; screenY?: number; distance?: number }) {
  const payloadJson = JSON.stringify(payload);
  if (payloadJson === lastWaypointPayloadJson) return;

  lastWaypointPayloadJson = payloadJson;
  NUI.call('Hud:WaypointUpdate', payloadJson);
}

function sendCompassPayloadToNui(payload: { heading: number }) {
  const payloadJson = JSON.stringify(payload);
  if (payloadJson === lastCompassPayloadJson) return;

  lastCompassPayloadJson = payloadJson;
  NUI.call('Hud:CompassUpdate', payloadJson);
}

function updateCompassHeading() {
  const player = mp.players.local;
  if (!player) return;

  const playerHeading = Number(player.getHeading ? player.getHeading() : player.heading) || 0;
  const cameraRelativeHeading = Number(mp.game.cam.getGameplayCamRelativeHeading()) || 0;
  const worldCameraHeading = playerHeading + cameraRelativeHeading;
  const normalizedHeading = ((worldCameraHeading % 360) + 360) % 360;

  sendCompassPayloadToNui({ heading: normalizedHeading });
}

function updateWaypointScreenProjection() {
  const player = mp.players.local;
  if (!player) {
    sendWaypointPayloadToNui({ visible: false });
    return;
  }

  const waypointBlip = mp.game.ui.getFirstBlipInfoId(8);
  if (!waypointBlip || !mp.game.ui.doesBlipExist(waypointBlip)) {
    sendWaypointPayloadToNui({ visible: false });
    return;
  }

  const waypointPos = mp.game.ui.getBlipInfoIdCoord(waypointBlip);
  let waypointZ = Number(waypointPos.z) || 0;

  const distance = Math.round(
    Math.hypot(
      player.position.x - waypointPos.x,
      player.position.y - waypointPos.y,
      player.position.z - waypointZ
    )
  );

  if (waypointZ <= 0) {
    const groundZ = Number(mp.game.gameplay.getGroundZFor3dCoord(waypointPos.x, waypointPos.y, 1000.0, false, false)) || 0;
    if (groundZ > 0) {
      waypointZ = groundZ;
    } else {
      waypointZ = player.position.z;
    }
  }

  const verticalOffset = distance <= 25 ? 4.0 : distance <= 80 ? 2.5 : 1.2;
  const worldPos = new mp.Vector3(waypointPos.x, waypointPos.y, waypointZ + verticalOffset);

  const camRot = mp.game.cam.getGameplayCamRot(2);
  const pitchRad = (Number(camRot.x) || 0) * (Math.PI / 180);
  const yawRad = (Number(camRot.z) || 0) * (Math.PI / 180);
  const camForward = {
    x: -Math.sin(yawRad) * Math.cos(pitchRad),
    y: Math.cos(yawRad) * Math.cos(pitchRad),
    z: Math.sin(pitchRad)
  };

  const dirToWaypoint = {
    x: worldPos.x - player.position.x,
    y: worldPos.y - player.position.y,
    z: worldPos.z - player.position.z
  };

  const forwardDot =
    dirToWaypoint.x * camForward.x +
    dirToWaypoint.y * camForward.y +
    dirToWaypoint.z * camForward.z;

  if (forwardDot <= 0) {
    sendWaypointPayloadToNui({ visible: false });
    return;
  }

  const screenPos = mp.game.graphics.world3dToScreen2d(worldPos) as { x: number; y: number } | undefined;

  if (!screenPos || typeof screenPos.x !== 'number' || typeof screenPos.y !== 'number') {
    sendWaypointPayloadToNui({ visible: false });
    return;
  }

  const screenMargin = 0.01;
  const isOnScreen =
    Number.isFinite(screenPos.x) &&
    Number.isFinite(screenPos.y) &&
    screenPos.x > screenMargin &&
    screenPos.x < 1 - screenMargin &&
    screenPos.y > screenMargin &&
    screenPos.y < 1 - screenMargin;

  if (!isOnScreen) {
    sendWaypointPayloadToNui({ visible: false });
    return;
  }

  sendWaypointPayloadToNui({
    visible: true,
    screenX: screenPos.x,
    screenY: screenPos.y,
    distance
  });
}

function syncNavigationToHud() {
  const p = mp.players.local;
  if (!p) return;

  const pos = p.position;
  const streetHash = mp.game.pathfind.getStreetNameAtCoord(pos.x, pos.y, pos.z);
  const streetName = mp.game.ui.getStreetNameFromHashKey(streetHash.streetName) || 'Necunoscut';
  const intersectionName = mp.game.ui.getStreetNameFromHashKey(streetHash.crossingRoad) || '';

  const waypointBlip = mp.game.ui.getFirstBlipInfoId(8);
  let distanceStr = intersectionName;
  let progress = 0;

  if (waypointBlip && mp.game.ui.doesBlipExist(waypointBlip)) {
    const waypointPos = mp.game.ui.getBlipInfoIdCoord(waypointBlip);
    const distance = Math.round(Math.hypot(p.position.x - waypointPos.x, p.position.y - waypointPos.y, p.position.z - waypointPos.z));
    distanceStr = distance > 1000 ? `${(distance / 1000).toFixed(1)}KM` : `${distance}M`;
    progress = Math.max(0, Math.min(100, (1 - (distance / 5000)) * 100));
  }

  NUI.call('Hud:NavigationUpdate', {
    street: streetName,
    distance: distanceStr,
    progress: progress
  });
}

mp.events.add('render', () => {
  const now = Date.now();
  if (now - lastWaypointSyncAt < WAYPOINT_SYNC_INTERVAL_MS) return;

  lastWaypointSyncAt = now;
  updateWaypointScreenProjection();
  updateCompassHeading();
  syncNavigationToHud();
});
let weapons = {
  "Melee": [
    { "id": "weapon_dagger", "name": "Antique Cavalry Dagger" },
    { "id": "weapon_bat", "name": "Baseball Bat" },
    { "id": "weapon_bottle", "name": "Broken Bottle" },
    { "id": "weapon_crowbar", "name": "Crowbar" },
    { "id": "weapon_unarmed", "name": "Fist" },
    { "id": "weapon_flashlight", "name": "Flashlight" },
    { "id": "weapon_golfclub", "name": "Golf Club" },
    { "id": "weapon_hammer", "name": "Hammer" },
    { "id": "weapon_hatchet", "name": "Hatchet" },
    { "id": "weapon_knuckle", "name": "Brass Knuckles" },
    { "id": "weapon_knife", "name": "Knife" },
    { "id": "weapon_machete", "name": "Machete" },
    { "id": "weapon_switchblade", "name": "Switchblade" },
    { "id": "weapon_nightstick", "name": "Nightstick" },
    { "id": "weapon_wrench", "name": "Pipe Wrench" },
    { "id": "weapon_battleaxe", "name": "Battle Axe" },
    { "id": "weapon_poolcue", "name": "Pool Cue" },
    { "id": "weapon_stone_hatchet", "name": "Stone Hatchet" },
    { "id": "weapon_candycane", "name": "Candy Cane" },
    { "id": "weapon_stunrod", "name": "The shocker" }
  ],
  "Handguns": [
    { "id": "weapon_pistol", "name": "Pistol" },
    { "id": "weapon_pistol_mk2", "name": "Pistol Mk II" },
    { "id": "weapon_combatpistol", "name": "Combat Pistol" },
    { "id": "weapon_appistol", "name": "AP Pistol" },
    { "id": "weapon_stungun", "name": "Stun Gun" },
    { "id": "weapon_pistol50", "name": "Pistol .50" },
    { "id": "weapon_snspistol", "name": "SNS Pistol" },
    { "id": "weapon_snspistol_mk2", "name": "SNS Pistol Mk II" },
    { "id": "weapon_heavypistol", "name": "Heavy Pistol" },
    { "id": "weapon_vintagepistol", "name": "Vintage Pistol" },
    { "id": "weapon_flaregun", "name": "Flare Gun" },
    { "id": "weapon_marksmanpistol", "name": "Marksman Pistol" },
    { "id": "weapon_revolver", "name": "Heavy Revolver" },
    { "id": "weapon_revolver_mk2", "name": "Heavy Revolver Mk II" },
    { "id": "weapon_doubleaction", "name": "Double Action Revolver" },
    { "id": "weapon_raypistol", "name": "Up-n-Atomizer" },
    { "id": "weapon_ceramicpistol", "name": "Ceramic Pistol" },
    { "id": "weapon_navyrevolver", "name": "Navy Revolver" },
    { "id": "weapon_gadgetpistol", "name": "Perico Pistol" },
    { "id": "weapon_stungun_mp", "name": "Stun Gun" },
    { "id": "weapon_pistolxm3", "name": "WM 29 Pistol" }
  ],
  "Submachine Guns": [
    { "id": "weapon_microsmg", "name": "Micro SMG" },
    { "id": "weapon_smg", "name": "SMG" },
    { "id": "weapon_smg_mk2", "name": "SMG Mk II" },
    { "id": "weapon_assaultsmg", "name": "Assault SMG" },
    { "id": "weapon_combatpdw", "name": "Combat PDW" },
    { "id": "weapon_machinepistol", "name": "Machine Pistol" },
    { "id": "weapon_minismg", "name": "Mini SMG" },
    { "id": "weapon_raycarbine", "name": "Unholy Hellbringer" },
    { "id": "weapon_tecpistol", "name": "Tactical SMG" }
  ],
  "Shotguns": [
    { "id": "weapon_pumpshotgun", "name": "Pump Shotgun" },
    { "id": "weapon_pumpshotgun_mk2", "name": "Pump Shotgun Mk II" },
    { "id": "weapon_sawnoffshotgun", "name": "Sawed-Off Shotgun" },
    { "id": "weapon_assaultshotgun", "name": "Assault Shotgun" },
    { "id": "weapon_bullpupshotgun", "name": "Bullpup Shotgun" },
    { "id": "weapon_heavyshotgun", "name": "Heavy Shotgun" },
    { "id": "weapon_dbshotgun", "name": "Double Barrel Shotgun" },
    { "id": "weapon_autoshotgun", "name": "Sweeper Shotgun" },
    { "id": "weapon_combatshotgun", "name": "Combat Shotgun" }
  ],
  "Assault Rifles": [
    { "id": "weapon_assaultrifle", "name": "Assault Rifle" },
    { "id": "weapon_assaultrifle_mk2", "name": "Assault Rifle Mk II" },
    { "id": "weapon_carbinerifle", "name": "Carbine Rifle" },
    { "id": "weapon_carbinerifle_mk2", "name": "Carbine Rifle Mk II" },
    { "id": "weapon_advancedrifle", "name": "Advanced Rifle" },
    { "id": "weapon_specialcarbine", "name": "Special Carbine" },
    { "id": "weapon_specialcarbine_mk2", "name": "Special Carbine Mk II" },
    { "id": "weapon_bullpuprifle", "name": "Bullpup Rifle" },
    { "id": "weapon_bullpuprifle_mk2", "name": "Bullpup Rifle Mk II" },
    { "id": "weapon_compactrifle", "name": "Compact Rifle" },
    { "id": "weapon_militaryrifle", "name": "Military Rifle" },
    { "id": "weapon_heavyrifle", "name": "Heavy Rifle" },
    { "id": "weapon_tacticalrifle", "name": "Tactical Rifle" }
  ],
  "Light Machine Guns": [
    { "id": "weapon_mg", "name": "MG" },
    { "id": "weapon_combatmg", "name": "Combat MG" },
    { "id": "weapon_combatmg_mk2", "name": "Combat MG Mk II" },
    { "id": "weapon_gusenberg", "name": "Gusenberg Sweeper" }
  ],
  "Sniper Rifles": [
    { "id": "weapon_sniperrifle", "name": "Sniper Rifle" },
    { "id": "weapon_heavysniper", "name": "Heavy Sniper" },
    { "id": "weapon_heavysniper_mk2", "name": "Heavy Sniper Mk II" },
    { "id": "weapon_marksmanrifle", "name": "Marksman Rifle" },
    { "id": "weapon_marksmanrifle_mk2", "name": "Marksman Rifle Mk II" },
    { "id": "weapon_precisionrifle", "name": "Precision Rifle" },
    { "id": "weapon_musket", "name": "Musket" }
  ],
  "Heavy Weapons": [
    { "id": "weapon_rpg", "name": "RPG" },
    { "id": "weapon_grenadelauncher", "name": "Grenade Launcher" },
    { "id": "weapon_grenadelauncher_smoke", "name": "Grenade Launcher Smoke" },
    { "id": "weapon_minigun", "name": "Minigun" },
    { "id": "weapon_firework", "name": "Firework Launcher" },
    { "id": "weapon_railgun", "name": "Railgun" },
    { "id": "weapon_hominglauncher", "name": "Homing Launcher" },
    { "id": "weapon_compactlauncher", "name": "Compact Grenade Launcher" },
    { "id": "weapon_rayminigun", "name": "Widowmaker" },
    { "id": "weapon_emplauncher", "name": "Compact EMP Launcher" },
    { "id": "weapon_railgunxm3", "name": "Railgun" }
  ],
  "Throwables": [
    { "id": "weapon_grenade", "name": "Grenade" },
    { "id": "weapon_bzgas", "name": "BZ Gas" },
    { "id": "weapon_molotov", "name": "Molotov Cocktail" },
    { "id": "weapon_stickybomb", "name": "Sticky Bomb" },
    { "id": "weapon_proxmine", "name": "Proximity Mines" },
    { "id": "weapon_snowball", "name": "Snowballs" },
    { "id": "weapon_pipebomb", "name": "Pipe Bombs" },
    { "id": "weapon_ball", "name": "Baseball" },
    { "id": "weapon_smokegrenade", "name": "Tear Gas" },
    { "id": "weapon_flare", "name": "Flare" },
    { "id": "weapon_acidpackage", "name": "Acid Package" }
  ],
  "Miscellaneous": [
    { "id": "weapon_petrolcan", "name": "Jerry Can" },
    { "id": "gadget_parachute", "name": "Parachute" },
    { "id": "weapon_fireextinguisher", "name": "Fire Extinguisher" },
    { "id": "weapon_hazardcan", "name": "Hazardous Jerry Can" },
    { "id": "weapon_fertilizercan", "name": "Fertilizer Can" }
  ]
}

const weaponNameByHash = new Map<number, string>();

for (const category of Object.values(weapons) as Array<Array<{ id: string; name: string }>>) {
  for (const weapon of category) {
    weaponNameByHash.set(Number(mp.game.joaat(weapon.id)) >>> 0, weapon.name);
  }
}

function getWeaponNameFromList(weaponHash: number): string {
  return weaponNameByHash.get((Number(weaponHash) >>> 0)) || 'Weapon';
}

async function WeaponUpdate() {
  let lastWeaponHash = 0;
  let lastAmmoClip = -1;
  let lastTotalAmmo = -1;
  const unarmedHash = 0xA2719263;

  while (true) {
    const weaponHash = (Number(mp.players.local.weapon) || 0) >>> 0;

    if (weaponHash === unarmedHash || weaponHash === 0) {
      if (lastWeaponHash !== 0) {
        NUI.call('Hud:WeaponUpdate', { hasWeapon: false });
        lastWeaponHash = 0;
        lastAmmoClip = -1;
        lastTotalAmmo = -1;
      }
    } else {
      const ammoClip = mp.players.local.getAmmoInClip(weaponHash);
      const ammoTotalInWeapon = Number(mp.game.weapon.getAmmoInPed(mp.players.local.handle, weaponHash)) || 0;
      const ammoReserve = Math.max(0, ammoTotalInWeapon - Math.max(0, ammoClip));

      if (weaponHash !== lastWeaponHash || ammoClip !== lastAmmoClip || ammoReserve !== lastTotalAmmo) {
        const weaponName = getWeaponNameFromList(weaponHash);

        NUI.call('Hud:WeaponUpdate', {
          hasWeapon: true,
          weaponName: weaponName,
          ammoInClip: ammoClip,
          totalAmmo: ammoReserve
        });

        lastWeaponHash = weaponHash;
        lastAmmoClip = ammoClip;
        lastTotalAmmo = ammoReserve;
      }
    }

    await mp.game.waitAsync(200);
  }
}
// Poll shared variables locally every second instead of relying on server JSON payloads
setInterval(() => {
  const p = mp.players.local;
  if (!p) return;

  const hudData = {
    health: p.getHealth() ?? 100,
    armor: p.getArmour() ?? 0,
    hunger: p.getVariable('hunger') ?? PlayerData?.hunger ?? 100,
    thirst: p.getVariable('thirst') ?? PlayerData?.thirst ?? 100,
    id: PlayerData?.id ?? 0,
    onlinePlayers: p.getVariable('onlinePlayers') ?? mp.players.length,
    bank: p.getVariable('bank') ?? PlayerData?.money?.bank ?? 0,
    cashMoney: p.getVariable('cash') ?? PlayerData?.money?.cash ?? 0
  };

  sendHudPayloadToNui(hudData);
}, 1000);


mp.events.add('Hud:CrosshairMenuClose', () => {
  NUI.SetFocus(false, false);
});

mp.events.add('cef:hud:ready', () => {
  if (lastHudPayloadJson) {
    NUI.call('Hud:Update', lastHudPayloadJson);
    return;
  }

  sendHudPayloadToNui({
    health: mp.players.local?.getHealth?.() ?? 100,
    armor: mp.players.local?.getArmour?.() ?? 0,
    hunger: PlayerData?.hunger ?? 100,
    thirst: PlayerData?.thirst ?? 100,
    id: PlayerData?.id ?? 0,
    onlinePlayers: mp.players.length,
    bank: PlayerData?.money?.bank ?? 0,
    cashMoney: PlayerData?.money?.cash ?? 0
  });
});

mp.events.add('Core:PlayerReady', () => {
  WeaponUpdate();
  sendHudPayloadToNui({
    health: mp.players.local?.getHealth?.() ?? 100,
    armor: mp.players.local?.getArmour?.() ?? 0,
    hunger: PlayerData?.hunger ?? 100,
    thirst: PlayerData?.thirst ?? 100,
    id: PlayerData?.id ?? 0,
    onlinePlayers: mp.players.length,
    bank: PlayerData?.money?.bank ?? 0,
    cashMoney: PlayerData?.money?.cash ?? 0
  });

  // Register F5 keybind for showing cash
  Keybinds.register(
    'Vezi banii',
    true,
    () => {
      NUI.call('Hud:ToggleMoney');
    },
    116,
    true
  ); // F5 key code is 116

  if (!isTintaCommandRegistered) {
    Chat.RegisterCommand('tinta', () => {
      NUI.SetFocus(true, true);
      NUI.call('Hud:OpenCrosshairMenu');
    }, 0);

    isTintaCommandRegistered = true;
  }

});
