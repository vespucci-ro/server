// MDT Backup System - Client Side

import { NUI } from "@/nui/browser";

// Handle backup code send from CEF
mp.events.add('mdt:backup:send', (dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);

        // Get player coordinates
        const player = mp.players.local;
        const position = player.position;

        // Add coordinates to data
        const backupData = {
            ...data,
            x: position.x,
            y: position.y,
            z: position.z
        };

        // Send to server
        mp.events.callRemote('mdt:backup:request', JSON.stringify(backupData));

        mp.console.logInfo(`[BACKUP] Sent backup request: ${data.code}`);
    } catch (e) {
        mp.console.logInfo(`[BACKUP] Error sending backup: ${e}`);
    }
});

// Receive backup notification from server
mp.events.add('mdt:backup:receive', (dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);

        mp.console.logInfo('[BACKUP CLIENT] ===== RECEIVED BACKUP =====');
        mp.console.logInfo(`[BACKUP CLIENT] Data: ${JSON.stringify(data)}`);

        // Show notification in CEF (always visible)
        mp.console.logInfo('[BACKUP CLIENT] Sending notification to CEF...');
        NUI.call('mdt:notification:add', dataJson);

        // Add marker to map if MDT is open
        const mapData = {
            x: data.location.x,
            y: data.location.y,
            z: data.location.z,
            code: data.title,
            description: data.message,
            officer: data.officer,
            priority: data.priority,
            time: data.time
        };

        mp.console.logInfo(`[BACKUP CLIENT] Sending map marker to CEF: ${JSON.stringify(mapData)}`);
        NUI.call('mdt:map:addBackup', JSON.stringify(mapData));
        mp.console.logInfo('[BACKUP CLIENT] Map marker sent!');

        // Auto-set waypoint for any received backup code (no manual click required).
        if (data?.location && typeof data.location.x === 'number' && typeof data.location.y === 'number') {
            mp.game.ui.setNewWaypoint(data.location.x, data.location.y);
            mp.console.logInfo(`[BACKUP CLIENT] Auto-waypoint set for ${data.title}`);
        }

        // Play sound
        mp.game.audio.playSoundFrontend(-1, 'CONFIRM_BEEP', 'HUD_MINI_GAME_SOUNDSET', true);

    } catch (e) {
        mp.console.logInfo(`[BACKUP CLIENT] Error receiving backup: ${e}`);
    }
});

// Handle opening location from notification
mp.events.add('mdt:backup:openLocation', (dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);

        // Set GPS waypoint
        mp.game.ui.setNewWaypoint(data.x, data.y);

        mp.console.logInfo('[BACKUP] GPS set to backup location');

        // Show notification
        mp.events.call('Notifications:Show', 'info', 'GPS Setat', `Waypoint setat către locația lui ${data.officer}`);

    } catch (e) {
        mp.console.logInfo(`[BACKUP] Error opening location: ${e}`);
    }
});

mp.console.logInfo('✅ MDT Backup client loaded');
