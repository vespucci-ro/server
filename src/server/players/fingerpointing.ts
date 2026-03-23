// Server-side Finger Pointing System
// Handles synchronization of pointing animations between players

// Track which players are currently pointing
const pointingPlayers = new Set<number>();

// Player starts pointing
mp.events.add("fingerpointing:start", (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;

    pointingPlayers.add(player.id);
});

// Player stops pointing
mp.events.add("fingerpointing:stop", (player: PlayerMp) => {
    if (!player || !mp.players.exists(player)) return;

    pointingPlayers.delete(player.id);
});

// Sync pointing updates to nearby players
mp.events.add("fingerpointing:update", (player: PlayerMp, camPitch: number, camHeading: number) => {
    if (!player || !mp.players.exists(player)) return;

    // Broadcast to players in range
    mp.players.forEachInRange(player.position, 50, (p: PlayerMp) => {
        if (p !== player && p.dimension === player.dimension) {
            p.call("fingerpointing:syncUpdate", [player.id, camPitch, camHeading]);
        }
    });
});

// Cleanup on player quit
mp.events.add("playerQuit", (player: PlayerMp) => {
    pointingPlayers.delete(player.id);
});
