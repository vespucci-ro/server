/**
 * Discord Verification - Client Side
 */

import { NUI } from "./nui/browser";


// Listen for verification start from CEF
mp.events.add('client:discord:startVerification', (code: string) => {
    console.log(`[Discord Verification] Starting verification with code: ${code}`);

    // Forward to server
    mp.events.callRemote('server:discord:startVerification', code);
});

// Listen for verification result from server
mp.events.add('client:discord:verificationResult', (resultJson: string) => {
    try {
        const result = JSON.parse(resultJson);
        console.log(`[Discord Verification] Result received:`, result);

        // Send to CEF
        NUI.call('discord:verificationResult', result);
    } catch (error) {
        console.error('[Discord Verification] Error parsing result:', error);
    }
});

// Show verification screen
mp.events.add('client:discord:showVerification', () => {
    NUI.call('discord:show');
    mp.players.local.freezePosition(true);
});

// Hide verification screen
mp.events.add('client:discord:hideVerification', () => {
    NUI.call('discord:hide');
    mp.players.local.freezePosition(false);

});

mp.events.add('discord:verificationComplete', () => {
    mp.game.cam.doScreenFadeIn(1000);
    mp.players.local.freezePosition(false);
    NUI.call('discord:hide');
})

mp.events.add('Core:PlayerReady', () => {
    // Discord verification disabled
    // if (mp.players.local.getVariable('discordPending') === true) {
    //     mp.events.call('client:discord:showVerification');
    // }
});

console.log('[Discord Verification] Client-side loaded');
