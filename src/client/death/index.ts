import { NUI } from "../nui/browser";
import { DeathConfig } from "../../shared/death_config";

let isDead = false;
let deathTimeRemaining = 0;

// Screen Effect
const DEATH_SCREEN_EFFECT = "DeathFailOut";

mp.events.add("client:death:start", (time: number) => {
    isDead = true;
    deathTimeRemaining = time;

    // Start Screen Effect
    mp.game.graphics.startScreenEffect(DEATH_SCREEN_EFFECT, 0, true);

    // Hide Game & Custom HUD
    mp.game.ui.displayHud(false);
    mp.game.ui.displayRadar(false);
    NUI.call("ToggleHud", false);
    NUI.call("Chat:Toggle", false);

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

    // Restore HUD
    mp.game.ui.displayHud(true);
    mp.game.ui.displayRadar(true);
    NUI.call("ToggleHud", true);
    NUI.call("Chat:Toggle", true);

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
    mp.events.callRemote("server:death:respawn");
});

mp.events.add("death:callSmurd", () => {
    // Basic debounce or check could go here
    mp.events.callRemote("server:death:callSmurd");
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
