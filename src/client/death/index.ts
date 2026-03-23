import { NUI } from "../nui/browser";
import { DeathConfig } from "../../shared/death_config";
import { Config } from "../../shared/config";

let isDead = false;
let deathTimeRemaining = 0;

// Screen Effect
const DEATH_SCREEN_EFFECT = "DeathFailOut";

mp.events.add("client:death:start", (time: number) => {
    isDead = true;
    deathTimeRemaining = time;

    // Start Screen Effect
    mp.game.graphics.startScreenEffect(DEATH_SCREEN_EFFECT, 0, true);

    // Show UI
    NUI.call("death:show", {
        duration: DeathConfig.DefaultDeathTime,
        remaining: deathTimeRemaining,
        smurdTime: DeathConfig.SmurdAvailableTime
    });
    NUI.SetFocus(true, true);
});

mp.events.add("client:death:sync", (time: number) => {
    if (!isDead) return;
    deathTimeRemaining = time;
    NUI.call("death:update", time);
});

mp.events.add("client:death:revive", () => {
    isDead = false;
    deathTimeRemaining = 0;

    // Stop Screen Effect
    mp.game.graphics.stopScreenEffect(DEATH_SCREEN_EFFECT);

    // Stop Ragdoll & Animation
    const player = mp.players.local;
    player.clearTasksImmediately();

    // Hide UI
    NUI.call("death:hide");
    NUI.SetFocus(false, false);
});

// NUI Events
mp.events.add("death:respawn", () => {
    if (!isDead || deathTimeRemaining > 0) return;

    // Fade out
    mp.game.cam.doScreenFadeOut(500);

    setTimeout(() => {
        // Teleport to default spawn

        //{x: 307.31982421875, y: -587.9569091796875, z: 43.2840461730957, h: 49.01122283935547}
        const spawn = { x: 307.31982421875, y: -587.9569091796875, z: 43.2840461730957, h: 49.01122283935547 };
        mp.players.local.position = new mp.Vector3(spawn.x, spawn.y, spawn.z);
        mp.players.local.setHeading(spawn.h);

        // Tell server to revive
        mp.events.callRemote("server:death:respawn");

        // Wait 1000ms then fade in
        setTimeout(() => {
            mp.game.cam.doScreenFadeIn(500);
        }, 1000);
    }, 500);
});

mp.events.add("death:callSmurd", () => {
    // Basic debounce or check could go here
    mp.events.callRemote("server:death:callSmurd");
});

// Set waypoint when server notifies Smurd members
mp.events.add("death:smurd:setWaypoint", (x: number, y: number) => {
    mp.game.ui.setNewWaypoint(x, y);
});


mp.events.add("render", () => {
    if (isDead) {
        // Disable controls
        mp.game.controls.disableAllControlActions(0);

        // Keep Ragdoll
        const player = mp.players.local;
        if (!player.isRagdoll()) {
            player.setToRagdoll(1000, 1000, 0, false, false, false);
        }
    }
});
