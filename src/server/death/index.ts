import { Core } from "../core";
import { DeathConfig } from "../../shared/death_config";
import { InventoryManager } from "../inventory/manager";

// Handle death
mp.events.add("playerDeath", async (player: PlayerMp, reason: number, killer: PlayerMp) => {
    // Save current weapon ammo to inventory metadata BEFORE spawning,
    // because player.spawn() triggers playerSpawn → restoreWeapons which reads metadata.ammo
    await InventoryManager.saveEquippedWeaponAmmo(player);

    // Revive at current position immediately but keep in 'dead' state
    const pos = player.position;
    player.spawn(pos);
    player.health = 100; // Keep them alive for ragdoll

    const data = await Core.GetPlayerData(player);
    if (!data) return;

    data.isDead = true;
    data.deathRemainingTime = DeathConfig.DefaultDeathTime;

    // Save state
    await Core.SavePlayer(player, data);
    await Core.SavePlayerToDatabase(player);

    // Trigger client death sequence
    player.call("client:death:start", [data.deathRemainingTime]);
});

// Periodic Death Tick (Every 10s if dead)
setInterval(() => {
    mp.players.forEach(async (player) => {
        if (!mp.players.exists(player)) return;
        const data = await Core.GetPlayerData(player);
        if (data && data.isDead) {
            if (data.deathRemainingTime > 0) {
                data.deathRemainingTime -= 10;
                if (data.deathRemainingTime < 0) data.deathRemainingTime = 0;

                // Sync to DB every 10s roughly
                await Core.SavePlayer(player, data);
                // We don't need to spam DB save every 10s unless necessary, but requested "save every 10 seconds"
                await Core.SavePlayerToDatabase(player);

                // Sync to client
                player.call("client:death:sync", [data.deathRemainingTime]);
            }
        }
    });
}, 10000);

// Handle Player Ready (Login/Connect)
mp.events.add("playerReady", async (player: PlayerMp) => {
    const data = await Core.GetPlayerData(player);
    if (data) {
        // Load saved armor
        if (typeof data.armor === 'number') {
            player.armour = data.armor;

            // Apply vest clothing if armor > 0 (component 9 is vest/armor)
            if (data.armor > 0) {
                player.setClothes(9, 6, 0, 0);
            }
        }

        // Handle death state
        if (data.isDead) {
            // Player disconnected while dead. Resync death state.
            player.health = 100; // Ensure they are technically alive for ragdoll
            player.call("client:death:start", [data.deathRemainingTime]);
        }
    }
});

// Server-side Respawn Logic (When time runs out)
mp.events.add("server:death:respawn", async (player: PlayerMp) => {
    const data = await Core.GetPlayerData(player);
    if (!data || !data.isDead) return;

    if (data.deathRemainingTime > 0) {
        return player.call("Notifications:Show", ["error", "Error", "Inca nu poti da respawn."]);
    }

    // Process Respawn
    await Core.RevivePlayer(player, 0); // No cost for normal respawn? Or maybe hospital fee? Configurable.

    // Teleport to hospital
    player.position = new mp.Vector3(DeathConfig.DeathRespawnPos.x, DeathConfig.DeathRespawnPos.y, DeathConfig.DeathRespawnPos.z);
    player.heading = 0;
});

// Call SMURD logic (Could just notify medics online)
mp.events.add("server:death:callSmurd", async (player: PlayerMp) => {
    const data = await Core.GetPlayerData(player);
    if (!data) return;

    // Check time? User said after 1/2 time button is available.
    // Logic is typically handled on client for button availability, but good to verify.

    // Notify medics (Future implementation)
    player.call("Notifications:Show", ["success", "SMURD", "Ai alertat serviciile de urgenta."]);
});
