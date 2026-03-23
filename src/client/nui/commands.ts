import { Chat } from "./chat";

Chat.RegisterCommand('tptow', () => {
    const player = mp.players.local;

    // 1. Get the Waypoint Blip (ID 8)
    // We get the iterator for the blip
    const blipHandle = mp.game.ui.getFirstBlipInfoId(8);

    // 2. Check if the waypoint exists
    if (!mp.game.ui.doesBlipExist(blipHandle)) {
        return mp.gui.chat.push("❌ No waypoint set!");
    }

    // 3. Get the coordinates of the waypoint
    const blipPos = mp.game.ui.getBlipInfoIdCoord(blipHandle);

    // We start searching at Z = 0 (or slightly below to catch low ground)
    let currentZ = -1000.0;

    // Freeze the player so they don't fall through the world while we search
    player.freezePosition(true);

    // 4. Start the loop to find the Z coordinate
    // We use an interval because collision loading takes time
    const searchInterval = setInterval(() => {
        // Increment Z by 10 as requested
        currentZ += 10.0;

        // Teleport player to the current search height so the game loads collision there
        player.setCoordsNoOffset(blipPos.x, blipPos.y, currentZ, false, false, false);

        // Request the game to load collision at this point
        mp.game.streaming.requestCollisionAtCoord(blipPos.x, blipPos.y, currentZ);

        // Try to get the Ground Z at this location
        // The last argument is for "ignore water" (false = detect water as ground)
        const groundZ = mp.game.gameplay.getGroundZFor3dCoord(blipPos.x, blipPos.y, currentZ, false, false);

        // CHECK: If groundZ is found (usually returns a non-zero value close to currentZ)
        // We allow a small margin of error. If groundZ is significantly different from 0, we found it.
        // Note: We check if groundZ is > -200 to ensure it's not a default "underworld" value.
        if (groundZ !== 0 && Math.abs(currentZ - groundZ) < 20) {

            // 5. Ground Found! Final Teleport
            clearInterval(searchInterval);

            // Set position to the found ground Z + 1.0 (to stand on top)
            player.setCoordsNoOffset(blipPos.x, blipPos.y, groundZ + 1.0, false, false, false);
            player.freezePosition(false);

        }

        // FAIL-SAFE: If we go too high (e.g., Z > 2000), stop to prevent infinite loop
        if (currentZ > 2000) {
            clearInterval(searchInterval);
            player.freezePosition(false);
        }

    }, 1); // Run this check every 50ms
}, 2)


