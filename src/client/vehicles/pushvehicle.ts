/**
 * Vehicle pushing system - allows players to push vehicles by holding Shift+E
 */

const PUSH_KEY = 0x45; // E key
const PUSH_DISTANCE = 3.0;
const PUSH_SPEED = 1.1;
const ANIM_DICT = 'missfinale_c2ig_11';
const ANIM_NAME = 'pushcar_offcliff_m';
const ANIM_FLAG = 35;
const GHOST_MODEL = mp.game.joaat('a_m_m_bevhills_01');

let isPushing = false;
let pushVehicle: VehicleMp | null = null;
let pushDirection: 'front' | 'back' = 'back';
let ghostPed: number = 0;

/**
 * Create an invisible ped to drive the vehicle while pushing
 */
async function createGhostPed(vehicle: VehicleMp): Promise<number> {
    mp.game.streaming.requestModel(GHOST_MODEL);
    while (!mp.game.streaming.hasModelLoaded(GHOST_MODEL)) {
        await mp.game.waitAsync(10);
    }

    const vPos = vehicle.position;
    const ped = mp.game.ped.create(26, GHOST_MODEL, vPos.x, vPos.y, vPos.z, 0, false, false);

    mp.game.entity.setAlpha(ped, 0, false);
    mp.game.entity.setVisible(ped, false, false);
    mp.game.entity.setCollision(ped, false, false);
    mp.game.entity.setCanBeDamaged(ped, false);
    mp.game.ped.setIntoVehicle(ped, vehicle.handle, 0);
    mp.game.streaming.setModelAsNoLongerNeeded(GHOST_MODEL);

    return ped;
}

/**
 * Delete the ghost ped
 */
function deleteGhostPed(): void {
    if (ghostPed !== 0) {
        mp.game.entity.delete(ghostPed);
        ghostPed = 0;
    }
}

/**
 * Start pushing a vehicle
 */
async function startPush(): Promise<void> {
    if (isPushing) return;
    if (!mp.keys.isDown(0x10)) return; // Shift key check

    const player = mp.players.local;
    if (player.vehicle) return;
    if (player.getVariable('isDowned')) return;

    const playerPos = player.position;
    let closest: VehicleMp | null = null;
    let closestDist = PUSH_DISTANCE;

    mp.vehicles.forEach((v) => {
        if (!mp.vehicles.exists(v)) return;
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, v.position.x, v.position.y, v.position.z);
        if (dist < closestDist) {
            closestDist = dist;
            closest = v;
        }
    });

    if (!closest) return;
    const vehicle = closest as VehicleMp;

    if (vehicle.getPedInSeat(0) !== 0) return;

    const model = vehicle.getModel();
    const dims = mp.game.gameplay.getModelDimensions(model);
    const { minimum: min, maximum: max } = dims;

    const frontPos = vehicle.getOffsetFromInWorldCoords(0, (max.y - min.y) / 2, 0);
    const backPos = vehicle.getOffsetFromInWorldCoords(0, -(max.y - min.y) / 2, 0);

    const distFront = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, frontPos.x, frontPos.y, frontPos.z);
    const distBack = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, backPos.x, backPos.y, backPos.z);

    if (distFront > 2.5 && distBack > 2.5) return;

    pushDirection = distBack < distFront ? 'back' : 'front';
    pushVehicle = vehicle;
    isPushing = true;

    ghostPed = await createGhostPed(vehicle);

    const offsetY = pushDirection === 'back' ? min.y - 0.6 : -min.y + 0.4;
    const offsetZ = pushDirection === 'back' ? min.z + 1.1 : max.z / 2;
    const rotZ = pushDirection === 'back' ? 0.0 : 180.0;

    mp.game.entity.attachToEntity(
        player.handle, vehicle.handle, 0,
        0.0, offsetY, offsetZ,
        0.0, 0.0, rotZ,
        false, false, true, true, 0, true
    );

    mp.events.callRemote('pushvehicle:start', vehicle.remoteId, offsetY, offsetZ, rotZ);
    mp.events.callRemote('pushvehicle:playAnim', ANIM_DICT, ANIM_NAME, ANIM_FLAG);
}

/**
 * Stop pushing a vehicle
 */
function stopPush(): void {
    if (!isPushing) return;
    isPushing = false;

    const player = mp.players.local;

    mp.game.entity.detach(player.handle, true, false);
    mp.events.callRemote('pushvehicle:stop');
    mp.events.callRemote('pushvehicle:stopAnim', ANIM_DICT, ANIM_NAME);

    deleteGhostPed();
    pushVehicle = null;
}

/**
 * Handle E key press
 */
function onPushKey(): void {
    startPush();
}

/**
 * Handle E key release
 */
function onPushRelease(): void {
    if (!isPushing) return;
    stopPush();
}

/**
 * Render handler - moves vehicle and handles controls
 */
function onRender(): void {
    if (!isPushing || !pushVehicle) return;
    if (!mp.vehicles.exists(pushVehicle) || !mp.keys.isDown(0x10) || !mp.keys.isDown(PUSH_KEY)) {
        stopPush();
        return;
    }

    const vehicle = pushVehicle;

    if (mp.game.entity.isUpsidedown(vehicle.handle)) {
        stopPush();
        return;
    }

    if (mp.game.entity.isInAir(mp.players.local.handle) || mp.players.local.vehicle) {
        stopPush();
        return;
    }

    const driverPed = vehicle.getPedInSeat(0);
    if (driverPed !== 0 && driverPed !== ghostPed) {
        stopPush();
        return;
    }

    if (ghostPed === 0) return;

    vehicle.setForwardSpeed(pushDirection === 'back' ? PUSH_SPEED : -PUSH_SPEED);

    // Disable controls while pushing
    mp.game.controls.disableControlAction(0, 21, true); // Sprint
    mp.game.controls.disableControlAction(0, 24, true); // Attack
    mp.game.controls.disableControlAction(0, 25, true); // Aim
    mp.game.controls.disableControlAction(0, 30, true); // Move LR
    mp.game.controls.disableControlAction(0, 31, true); // Move UD
    mp.game.controls.disableControlAction(0, 34, true); // Move Left
    mp.game.controls.disableControlAction(0, 35, true); // Move Right
    mp.game.controls.disableControlAction(0, 36, true); // Move Up
    mp.game.controls.disableControlAction(0, 44, true); // Cover
    mp.game.controls.disableControlAction(0, 37, true); // Select Weapon

    // Handle steering with A/D
    if (mp.keys.isDown(0x41)) { // A key
        mp.game.task.taskVehicleTempAction(ghostPed, vehicle.handle, 10, 1);
    } else if (mp.keys.isDown(0x44)) { // D key
        mp.game.task.taskVehicleTempAction(ghostPed, vehicle.handle, 11, 1);
    }
}

/**
 * Handle entity streaming in - attach other players pushing vehicles
 */
function onEntityStreamIn(entity: EntityMp): void {
    if (entity.type !== 'player' || entity === mp.players.local) return;
    const player = entity as PlayerMp;
    const pushDataStr = player.getVariable('pushData');
    if (!pushDataStr) return;

    try {
        const data = JSON.parse(pushDataStr);
        const vehicle = mp.vehicles.atRemoteId(data.v);
        if (!vehicle || !mp.vehicles.exists(vehicle)) return;

        mp.game.entity.attachToEntity(
            player.handle, vehicle.handle, 0,
            0.0, data.oy, data.oz,
            0.0, 0.0, data.rz,
            false, false, true, true, 0, true
        );
    } catch { }
}

/**
 * Handle remote player starting to push
 */
function onRemoteAttach(playerId: number, vehicleId: number, offsetY: number, offsetZ: number, rotZ: number): void {
    const player = mp.players.atRemoteId(playerId);
    if (!player || !mp.players.exists(player)) return;
    const vehicle = mp.vehicles.atRemoteId(vehicleId);
    if (!vehicle || !mp.vehicles.exists(vehicle)) return;

    mp.game.entity.attachToEntity(
        player.handle, vehicle.handle, 0,
        0.0, offsetY, offsetZ,
        0.0, 0.0, rotZ,
        false, false, true, true, 0, true
    );
}

/**
 * Handle remote player stopping push
 */
function onRemoteDetach(playerId: number): void {
    const player = mp.players.atRemoteId(playerId);
    if (player && mp.players.exists(player)) {
        mp.game.entity.detach(player.handle, true, false);
    }
}

async function playAnimationOnPlayer(target: PlayerMp, dict: string, name: string, flag: number): Promise<void> {
    mp.game.streaming.requestAnimDict(dict);
    while (!mp.game.streaming.hasAnimDictLoaded(dict)) {
        await mp.game.waitAsync(10);
    }
    target.taskPlayAnim(dict, name, 8.0, -8.0, -1, flag, 0, false, false, false);
}

function stopAnimationOnPlayer(target: PlayerMp, dict: string, name: string): void {
    target.stopAnimTask(dict, name, 1.0);
}

function onPlayAnimSelf(dict: string, name: string, flag: number): void {
    playAnimationOnPlayer(mp.players.local, dict, name, flag);
}

function onStopAnimSelf(dict: string, name: string): void {
    stopAnimationOnPlayer(mp.players.local, dict, name);
}

function onPlayAnimRemote(playerId: number, dict: string, name: string, flag: number): void {
    const target = mp.players.atRemoteId(playerId);
    if (!target || !mp.players.exists(target)) return;
    playAnimationOnPlayer(target, dict, name, flag);
}

function onStopAnimRemote(playerId: number, dict: string, name: string): void {
    const target = mp.players.atRemoteId(playerId);
    if (!target || !mp.players.exists(target)) return;
    stopAnimationOnPlayer(target, dict, name);
}

// Register event handlers
mp.keys.bind(PUSH_KEY, true, onPushKey);
mp.keys.bind(PUSH_KEY, false, onPushRelease);
mp.events.add('render', onRender);
mp.events.add('entityStreamIn', onEntityStreamIn);
mp.events.add('pushvehicle:remoteAttach', onRemoteAttach);
mp.events.add('pushvehicle:remoteDetach', onRemoteDetach);
mp.events.add('pushvehicle:playAnimSelf', onPlayAnimSelf);
mp.events.add('pushvehicle:stopAnimSelf', onStopAnimSelf);
mp.events.add('pushvehicle:playAnimRemote', onPlayAnimRemote);
mp.events.add('pushvehicle:stopAnimRemote', onStopAnimRemote);

console.log('[PUSH VEHICLE] Client system loaded');
