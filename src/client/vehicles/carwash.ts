import { Chat } from '@/nui/chat';
import { Keybinds } from '@/keybinds';
import { BlipManager } from '@/miscs/blipmanager';
import { NUI } from '@/nui/browser';

// ═══════════════════════════════════════════════════
//  Car Wash System — Client Side
//  Ported from legacy JS to TypeScript
// ═══════════════════════════════════════════════════

interface WashStation {
    id: number;
    pump: any; // mp.Vector3
    marker: any; // mp.Vector3
}

interface StreamedNozzle {
    PlayerID: number;
    rope: any;
    invisiblePropAttachement: ObjectMp;
    prop: ObjectMp;
    pumpPos: any;
    pumpID: number;
}

// ─── Wash Stations ───
const WASH_STATIONS: WashStation[] = [
    { id: 0, pump: new mp.Vector3(966.87, -105.98, 74.36), marker: new mp.Vector3(966.65, -106.3, 73.37) },
    { id: 1, pump: new mp.Vector3(733.53, -1094.39, 21.95), marker: new mp.Vector3(733.53, -1093.94, 21.18) },
    { id: 2, pump: new mp.Vector3(-216.80, -1320.80, 30.89), marker: new mp.Vector3(-216.39, -1320.81, 29.9) },
    { id: 3, pump: new mp.Vector3(174.84, -1732.96, 29.44), marker: new mp.Vector3(174.99, -1733.68, 28.3) },
    { id: 4, pump: new mp.Vector3(851.11, -2112.31, 30.58), marker: new mp.Vector3(851.11, -2112.31, 29.59) },
    { id: 5, pump: new mp.Vector3(-1609.05, -827.37, 10.07), marker: new mp.Vector3(-1608.96, -827.34, 9.08) },
    { id: 6, pump: new mp.Vector3(-353.39, -107.35, 38.99), marker: new mp.Vector3(-353.39, -107.35, 38.0) },
    { id: 7, pump: new mp.Vector3(130.70, -3050.25, 7.04), marker: new mp.Vector3(130.7, -3050.25, 6.05) },
    { id: 8, pump: new mp.Vector3(-238.23, 6224.93, 31.50), marker: new mp.Vector3(-238.23, 6224.93, 30.51) },
    { id: 9, pump: new mp.Vector3(551.04, -199.37, 54.49), marker: new mp.Vector3(551.04, -199.37, 53.5) },
];

// ─── State ───
let washInfo = { pumpId: -1, canToggle: false, toggled: false };
const streamedNozzles: StreamedNozzle[] = [];
const blipManager = new BlipManager();
let clickInterval: ReturnType<typeof setInterval> | null = null;
let toggleInterval: ReturnType<typeof setInterval> | null = null;

// ─── Create colshapes and markers for each station ───
// Map colshape IDs to station IDs
const colshapeStationMap = new Map<number, number>();

for (let i = 0; i < WASH_STATIONS.length; i++) {
    const station = WASH_STATIONS[i];

    mp.markers.new(2, new mp.Vector3(station.marker.x, station.marker.y, station.marker.z + 1), 0.7, {
        direction: new mp.Vector3(0, 0, 0),
        rotation: new mp.Vector3(0, 0, 0),
        color: [255, 50, 81,255],
        visible: true,
        dimension: 0
    });

    const colshape = mp.colshapes.newTube(station.pump.x, station.pump.y, station.pump.z, 1.2, 1.2);
    colshapeStationMap.set(colshape.id, station.id);

    // Blip for this station
    blipManager.createBlip('Spalatorie Auto', station.pump, 100, 38, 0.7, true);
}

// ─── Colshape events ───
mp.events.add('playerEnterColshape', (colshape: ColshapeMp) => {
    const stationId = colshapeStationMap.get(colshape.id);
    if (stationId === undefined) return;
    if (mp.players.local.vehicle) return;

    washInfo.pumpId = stationId;
    washInfo.canToggle = true;
});

mp.events.add('playerLeaveColshape', (colshape: ColshapeMp) => {
    const stationId = colshapeStationMap.get(colshape.id);
    if (stationId === undefined) return;

    washInfo.pumpId = -1;
    washInfo.canToggle = false;
    NUI.call('carwash:show', false); // Ensure UI closes on leave
});

// ─── E Key Handler (Open UI / Exit Wash) ───
Keybinds.register('carwash_interact', true, () => {
    if (!washInfo.canToggle) return;

    if (!washInfo.toggled) {
        // Open UI
        const station = WASH_STATIONS.find(s => s.id === washInfo.pumpId);
        if (!station) return;

        // Extra distance check
        const dist = mp.game.system.vdist(station.pump.x, station.pump.y, station.pump.z, mp.players.local.position.x, mp.players.local.position.y, mp.players.local.position.z);
        if (dist > 5.0) return;

        // Check if already in use locally
        const alreadyInUse = streamedNozzles.find(n => n.pumpID === station.id);
        if (alreadyInUse) {
            Chat.AddMessage('Aceasta pompa este deja folosita!', 'error');
            return;
        }

        NUI.SetFocus(true, true);
        NUI.call('carwash:show', true);
    } else {
        // Put down nozzle
        exitWash();
    }
}, 0x45, false); // E key = 0x45


// ─── NUI Events ───
mp.events.add('carwash:close', () => {
    NUI.SetFocus(false, false);
});

mp.events.add('carwash:start', (jsonData: string) => {
    NUI.SetFocus(false, false);
    // Parse preset
    let preset: any = {};
    try {
        preset = JSON.parse(jsonData);
    } catch { return; }

    const station = WASH_STATIONS.find(s => s.id === washInfo.pumpId);
    if (!station) return;

    mp.events.callRemoteProc('washInit', station.id, preset.id).then((response: any) => {
        if (response?.type === 'error') {
            Chat.AddMessage(response.message, 'error');
            return;
        }

        washInfo.toggled = true;

        // Distance check interval
        if (toggleInterval) clearInterval(toggleInterval);
        toggleInterval = setInterval(() => {
            const pumpData = mp.players.local.getVariable('_havePumpEquiped');
            if (!pumpData) return;

            const nozzle = streamedNozzles.find(n => n.PlayerID === mp.players.local.remoteId);
            if (nozzle) {
                const dist = mp.game.system.vdist2(
                    mp.players.local.position.x, mp.players.local.position.y, mp.players.local.position.z,
                    nozzle.pumpPos.x, nozzle.pumpPos.y, nozzle.pumpPos.z
                );
                if (dist > 80) {
                    exitWash();
                }
            }

            // Raycast washing logic
            if (pumpData.leftButton === 'down' && pumpData.rightButton === 'down') {
                const weaponHash = mp.players.local.weapon;
                if (weaponHash === mp.game.joaat('weapon_MINISHOTGUN')) {
                    const ray = pointingAt(10);
                    if (ray && ray.entity) {
                        try {
                            if (mp.vehicles.exists(ray.entity as VehicleMp)) {
                                const veh = ray.entity as VehicleMp;
                                mp.events.callRemote('updateVehicleDirtLevel', veh.remoteId, veh.getDirtLevel());
                            }
                        } catch (e) {
                            // ignore
                        }
                    }
                }
            }
        }, 2000);
    });
});

// ─── Exit Wash ───
function exitWash() {
    mp.events.callRemote('wash:exit');

    if (clickInterval) {
        clearInterval(clickInterval);
        clickInterval = null;
    }
    if (toggleInterval) {
        clearInterval(toggleInterval);
        toggleInterval = null;
    }

    washInfo.toggled = false;
}

// Server-triggered time expired
mp.events.add('washTimeExpired', () => {
    exitWash();
    Chat.AddMessage('Timpul de spalare a expirat!', 'error');
});

// ─── Click Handler (mouse buttons for nozzle) ───
mp.events.add('click', (
    _x: number, _y: number,
    upOrDown: string, leftOrRight: string,
    _relX: number, _relY: number,
    _worldPos: any, _hitEntity: any
) => {
    if (!washInfo.toggled) return;

    const pumpData = mp.players.local.getVariable('_havePumpEquiped');
    if (!pumpData) return;

    // Right button released — stop
    if (pumpData.rightButton === 'up') {
        if (clickInterval) { clearInterval(clickInterval); clickInterval = null; }
        mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: false, state: false }));
        return;
    }

    // Left click while right is released — stop
    if (leftOrRight === 'left' && upOrDown === 'down' && (!pumpData.rightButton || pumpData.rightButton === 'up')) {
        if (clickInterval) { clearInterval(clickInterval); clickInterval = null; }
        mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: false, state: false }));
        return;
    }

    mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: leftOrRight, state: upOrDown }));

    if (!clickInterval) {
        clickInterval = setInterval(() => {
            const data = mp.players.local.getVariable('_havePumpEquiped');
            if (!data) return;

            if (data.rightButton === 'up' || data.rightButton === false) {
                if (clickInterval) { clearInterval(clickInterval); clickInterval = null; }
                mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: false, state: false }));
                return;
            }
            if (leftOrRight === 'left' && upOrDown === 'down' && (!data.rightButton || data.rightButton === 'up')) {
                if (clickInterval) { clearInterval(clickInterval); clickInterval = null; }
                mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: false, state: false }));
                return;
            }

            mp.events.callRemote('updateNozzleStatus', JSON.stringify({ button: leftOrRight, state: upOrDown }));
        }, 100);
    }
});

// ─── Render: draw text, disable shooting, scroll toggle, particles ───
mp.events.add('render', () => {
    // Draw "press E" text when near a wash station
    if (washInfo.canToggle && !washInfo.toggled) {
        const station = WASH_STATIONS.find(s => s.id === washInfo.pumpId);
        if (station) {
            const dist = mp.game.system.vdist(station.pump.x, station.pump.y, station.pump.z, mp.players.local.position.x, mp.players.local.position.y, mp.players.local.position.z);
            if (dist < 5.0) {
                mp.game.graphics.drawText('~p~[E]~w~ Spalatorie Auto', [station.pump.x, station.pump.y, station.pump.z + 0.5], {
                    font: 4,
                    color: [255, 255, 255, 220],
                    scale: [0.35, 0.35],
                    outline: true
                });
            }
        }
    }

    // Disable left click (shooting) and force ammo to 0 when holding car wash pump
    if (washInfo.toggled) {
        mp.game.controls.disableControlAction(0, 24, true); // INPUT_ATTACK (left click)
        if (mp.players.local.weapon === mp.game.joaat('weapon_MINISHOTGUN')) {
            mp.game.invoke('0x14E56BC5B5DB6A19', mp.players.local.handle, mp.game.joaat('weapon_MINISHOTGUN'), 0); // SET_PED_AMMO
        }
    }

    if (streamedNozzles.length === 0) return;

    // Scroll wheel mode toggle
    if (washInfo.toggled) {
        if (mp.game.controls.getDisabledControlNormal(0, 241) === 1 || mp.game.controls.getDisabledControlNormal(0, 242) === 1) {
            mp.events.callRemote('updateNozzleMode');
        }
    }

    // Render particle effects for all streamed nozzles
    for (let i = streamedNozzles.length - 1; i >= 0; i--) {
        const nozzle = streamedNozzles[i];
        const dist = mp.game.system.vdist2(
            mp.players.local.position.x, mp.players.local.position.y, mp.players.local.position.z,
            nozzle.pumpPos.x, nozzle.pumpPos.y, nozzle.pumpPos.z
        );

        // Cleanup if too far
        if (dist > 10000) {
            cleanupNozzle(i);
            continue;
        }

        const client = mp.players.atRemoteId(nozzle.PlayerID);
        if (!client || !mp.players.exists(client)) continue;

        const pumpData = client.getVariable('_havePumpEquiped');
        if (!pumpData) continue;

        if (pumpData.leftButton === 'down' && pumpData.rightButton === 'down') {
            if (pumpData.mode === 1) {
                // Water jet particles
                if (mp.game.streaming.hasNamedPtfxAssetLoaded('scr_carwash')) {
                    (mp.game.graphics as any).setPtfxAssetNextCall('scr_carwash');
                    const pfx = mp.game.graphics.startParticleFxLoopedOnEntity(
                        'ent_amb_car_wash_jet', nozzle.invisiblePropAttachement.handle,
                        0.17, 1.275, 0.025, 130, 65, -70, 1.0, true, true, true
                    );
                    setTimeout(() => { mp.game.graphics.stopParticleFxLooped(pfx, false); }, 100);
                } else {
                    mp.game.streaming.requestNamedPtfxAsset('scr_carwash');
                }
            } else {
                // Steam particles
                if (mp.game.streaming.hasNamedPtfxAssetLoaded('core')) {
                    (mp.game.graphics as any).setPtfxAssetNextCall('core');
                    const pfx = mp.game.graphics.startParticleFxLoopedOnEntity(
                        'ent_sht_steam', nozzle.invisiblePropAttachement.handle,
                        0.17, 1.275, 0.025, 130, 65, -70, 1.0, true, true, true
                    );
                    setTimeout(() => { mp.game.graphics.stopParticleFxLooped(pfx, false); }, 100);
                } else {
                    mp.game.streaming.requestNamedPtfxAsset('core');
                }
            }
        }
    }
});

// ─── Create Stream Pump (from server broadcast) ───
mp.events.add('createStreamPump', async (dataJson: string) => {
    const data = JSON.parse(dataJson);
    const station = WASH_STATIONS.find(s => s.id === data.pump);
    if (!station) return;

    const client = mp.players.atRemoteId(data.id);
    if (!client || !mp.players.exists(client)) return;

    // Load rope textures
    mp.game.invoke('0x9B9039DBF2D258C1'); // ROPE_LOAD_TEXTURES
    await mp.game.waitAsync(100);

    const rope = (mp.game.rope as any).addRope(
        station.pump.x, station.pump.y, station.pump.z,
        0, 0, 0, 3.0, 1, 16, 3.0, 1.0, false, true, true, 5.0, false, 0
    );

    const invisibleProp = mp.objects.new(
        mp.game.joaat('prop_cs_fuel_nozle'),
        new mp.Vector3(client.position.x, client.position.y, client.position.z - 5),
        { rotation: new mp.Vector3(0, 0, 0), alpha: 0, dimension: 0 }
    );

    const prop = mp.objects.new(
        mp.game.joaat('prop_fishing_rod_01'),
        new mp.Vector3(station.pump.x, station.pump.y, station.pump.z),
        { rotation: new mp.Vector3(100, 0, 0), alpha: 0, dimension: 0 }
    );

    (mp.game.rope as any).loadRopeData(rope.result, 'ropeFamily3');

    streamedNozzles.push({
        PlayerID: data.id,
        rope,
        invisiblePropAttachement: invisibleProp,
        prop,
        pumpPos: station.pump,
        pumpID: station.id
    });

    await mp.game.waitAsync(400);

    if (!mp.objects.exists(invisibleProp) || !mp.players.exists(client)) return;

    invisibleProp.attachTo(
        client.handle, client.getBoneIndex(28422),
        0.055, 0.05, 0, -50, -90, -50,
        true, true, false, true, 0, true
    );

    mp.game.invoke('0x710311ADF0E20730', rope); // ROPE_FORCE_LENGTH

    await mp.game.waitAsync(400);

    if (!mp.objects.exists(invisibleProp) || !mp.objects.exists(prop)) return;

    const coords = invisibleProp.getOffsetFromInWorldCoords(0.0, 0, 0);
    (mp.game.rope as any).attachEntitiesToRope(
        rope.result,
        invisibleProp.handle, prop.handle,
        coords.x, coords.y, coords.z,
        station.pump.x, station.pump.y, station.pump.z,
        5.0, false, false, '', ''
    );
});

// ─── Delete Stream Pump (from server broadcast) ───
mp.events.add('deleteStreamPump', (dataJson: string) => {
    const data = JSON.parse(dataJson);
    const idx = streamedNozzles.findIndex(n => n.PlayerID === data.id);
    if (idx !== -1) {
        cleanupNozzle(idx);
    }
});

// ─── Cleanup Helper ───
function cleanupNozzle(index: number) {
    const nozzle = streamedNozzles[index];
    if (!nozzle) return;

    try {
        (mp.game.rope as any).detachRopeFromEntity(nozzle.rope.result, nozzle.invisiblePropAttachement.handle);
        (mp.game.rope as any).detachRopeFromEntity(nozzle.rope.result, nozzle.prop.handle);
        nozzle.prop.detach(true, true);
    } catch (e) { /* ignore */ }

    try { if (mp.objects.exists(nozzle.prop)) nozzle.prop.destroy(); } catch (e) { /* ignore */ }
    try { if (mp.objects.exists(nozzle.invisiblePropAttachement)) nozzle.invisiblePropAttachement.destroy(); } catch (e) { /* ignore */ }
    try { (mp.game.rope as any).deleteRope(nozzle.rope); } catch (e) { /* ignore */ }

    streamedNozzles.splice(index, 1);
}

// ─── Raycast Helper ───
function pointingAt(distance: number) {
    const camera = mp.cameras.new('gameplay');
    const position = camera.getCoord();
    const direction = camera.getDirection();
    const farAway = new mp.Vector3(
        direction.x * distance + position.x,
        direction.y * distance + position.y,
        direction.z * distance + position.z
    );
    return mp.raycasting.testPointToPoint(position, farAway, undefined, 2);
}
