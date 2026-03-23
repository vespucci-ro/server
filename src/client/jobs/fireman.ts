import { NUI } from "@/nui/browser";

interface ActiveFire {
    handle: number;
    pos: Vector3;
    hp: number;
    maxHp: number;
}
let activeFires: ActiveFire[] = [];

mp.events.add('fireman:requestFire', (fire: string) => {
    let fireData = JSON.parse(fire)
    // Create fire and store handle
    const handle = mp.game.fire.startScriptFire(fireData.x, fireData.y, fireData.z - 1, 24, false);

    activeFires.push({
        handle: handle,
        pos: new mp.Vector3(fireData.x, fireData.y, fireData.z),
        hp: 1000,
        maxHp: 1000
    });

    //set waypoint
    mp.game.ui.setNewWaypoint(fireData.x, fireData.y);

    // Get Street Name & Notify
    const street = mp.game.pathfind.getStreetNameAtCoord(fireData.x, fireData.y, fireData.z);
    const streetName = mp.game.ui.getStreetNameFromHashKey(street.streetName);

    // Use NUI to trigger notification
    NUI.call('fireman:notification', JSON.stringify({ street: streetName }));
})

const FIRE_EXTINGUISHER_HASH = mp.game.joaat("WEAPON_FIREEXTINGUISHER");

function getGameplayCamDir(): Vector3 {
    const rot = mp.game.cam.getGameplayCamRot(2);
    const radZ = rot.z * (Math.PI / 180.0);
    const radX = rot.x * (Math.PI / 180.0);
    const num = Math.abs(Math.cos(radX));
    return new mp.Vector3(-Math.sin(radZ) * num, Math.cos(radZ) * num, Math.sin(radX));
}



mp.events.add('render', () => {
    const player = mp.players.local;
    if (!player) return;

    const playerPos = player.position;
    const now = Date.now();



    // Iterate backwards to allow removal
    for (let i = activeFires.length - 1; i >= 0; i--) {
        const fire = activeFires[i];
        if (!fire) continue;

        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, fire.pos.x, fire.pos.y, fire.pos.z);

        // Draw HP text only at close range
        if (dist < 20.0) {
            mp.game.graphics.drawText(`~w~${Math.floor(fire.hp)}/~p~${Math.floor(fire.maxHp)}`,
                [fire.pos.x, fire.pos.y, fire.pos.z + 1.2],
                { font: 0, color: [255, 255, 255, 255], scale: [0.4, 0.4], outline: true, centre: true }
            );
        }

        if (dist < 15.0) {
            const vehicle = player.vehicle;
            const isInFiretruck = vehicle && mp.game.joaat('firetruk') === vehicle.model && vehicle.getPedInSeat(-1) === player.handle;

            // Firetruck driver can extinguish fires
            if (isInFiretruck) {
                const isLeftClickHeld = mp.game.controls.isControlPressed(0, 24); // Left click

                if (isLeftClickHeld && dist < 20.0) {
                    const camDir = getGameplayCamDir();
                    const toFire = new mp.Vector3(fire.pos.x - playerPos.x, fire.pos.y - playerPos.y, fire.pos.z - playerPos.z);
                    const distToFire = Math.sqrt(toFire.x * toFire.x + toFire.y * toFire.y + toFire.z * toFire.z);

                    if (distToFire > 0.1) {
                        const toFireNorm = new mp.Vector3(toFire.x / distToFire, toFire.y / distToFire, toFire.z / distToFire);
                        const dot = camDir.x * toFireNorm.x + camDir.y * toFireNorm.y + camDir.z * toFireNorm.z;

                        if (dot > 0.85) {
                            fire.hp -= 5; // Faster from firetruck

                            if (fire.hp <= 0) {
                                mp.game.fire.removeScriptFire(fire.handle);
                                activeFires.splice(i, 1);

                                const reward = Math.floor(300 + Math.random() * 700);
                                mp.events.callRemote('fireman:fireExtinguished', reward);

                                NUI.call('fireman:notification', JSON.stringify({
                                    street: "Incendiu Stins!",
                                    reward: reward
                                }));

                                if (activeFires.length === 0) {
                                    // Server will spawn next fire automatically via fireman:fireExtinguished handler
                                }
                            }
                        }
                    }
                }
                continue; // Skip on-foot logic for firetruck drivers
            }

            // Prevent auto-equip if in other vehicles
            if (player.vehicle) continue;

            // Weapon & Infinite Ammo
            if (player.weapon !== FIRE_EXTINGUISHER_HASH) {
                mp.game.invoke('0xBF0FD6E56C964FCB', player.handle, FIRE_EXTINGUISHER_HASH, 9999, false, true);
                player.taskSwapWeapon(false);
            }

            // Force Infinite Ammo Clip
            player.setAmmoInClip(FIRE_EXTINGUISHER_HASH, 9999);
            mp.game.weapon.setPedInfiniteAmmo(player.handle, true, FIRE_EXTINGUISHER_HASH)
            // Extinguish Logic
            if (player.isShooting() && dist < 8.0) {
                // Facing Check
                const camDir = getGameplayCamDir();
                const toFire = new mp.Vector3(fire.pos.x - playerPos.x, fire.pos.y - playerPos.y, fire.pos.z - playerPos.z);
                const distToFire = Math.sqrt(toFire.x * toFire.x + toFire.y * toFire.y + toFire.z * toFire.z);

                if (distToFire > 0.1) {
                    const toFireNorm = new mp.Vector3(toFire.x / distToFire, toFire.y / distToFire, toFire.z / distToFire);
                    const dot = camDir.x * toFireNorm.x + camDir.y * toFireNorm.y + camDir.z * toFireNorm.z;

                    if (dot > 0.9) { // 0.9 is strict facing (approx 25 deg cone)
                        fire.hp -= 3; // faster decay for focused fire

                        if (fire.hp <= 0) {
                            mp.game.fire.removeScriptFire(fire.handle);
                            activeFires.splice(i, 1);

                            // Calculate random reward between 50-450
                            const reward = Math.floor(300 + Math.random() * 700);

                            // Trigger server reward
                            mp.events.callRemote('fireman:fireExtinguished', reward);

                            // Show notification
                            NUI.call('fireman:notification', JSON.stringify({
                                street: "Incendiu Stins!",
                                reward: reward
                            }));

                            // Server will spawn next fire automatically
                        }
                    }

                }
            }
        }
    }
});

// Handle job stopped - remove fire extinguisher and cleanup
mp.events.add('job:stopped', () => {
    const player = mp.players.local;
    if (!player) return;

    // Remove fire extinguisher
    mp.game.weapon.removeFromPed(player.handle, FIRE_EXTINGUISHER_HASH);

    // Clear all active fires
    activeFires.forEach(fire => {
        if (fire.handle) {
            mp.game.fire.removeScriptFire(fire.handle);
        }
    });
    activeFires = [];

    console.log('[Fireman] Job stopped, cleaned up fires and removed extinguisher');
});
