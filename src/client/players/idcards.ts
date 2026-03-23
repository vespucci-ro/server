import { NUI } from "@/nui/browser";
import { playSyncedAnimation, stopAnim } from "@/miscs/animation";
import { Chat } from "@/nui/chat";

let takingScreenshotForCard: any = null;
let takingScreenshot = false;
let headshotTexture: string | null = null;
let frameCount = 0;
let screenResolution: any = null;
let pedHeadShot: number | null = null;

// Client receives display data from server
mp.events.add('idcard:display', (cardDataJson: string) => {
    const cardData = JSON.parse(cardDataJson);
    const targetPlayer = mp.players.atRemoteId(cardData.targetId);
    
    if (targetPlayer && mp.players.exists(targetPlayer)) {
        if (targetPlayer === mp.players.local) {
            playSyncedAnimation(mp.players.local, 'random@atm_robbery@return_wallet_male', 'return_wallet_positive_a_player', 8.0, 8.0, -1, 50, 0.0, false, false, false);
            setTimeout(() => {
                stopAnim();
            }, 3000);
            mp.events.callRemote('Server:CreateAndAttach', 'prop_fib_badge', 28422, 0.0, 0.0, 0.0, 0, 0, 0, 3000);
        }
        
        // Correct native for getting a transparent ped headshot
        pedHeadShot = mp.game.ped.registerHeadshot(targetPlayer.handle);
        // Correct usage to get standard {x, y} resolution
        screenResolution = mp.game.graphics.getScreenActiveResolution(0, 0); 
        
        // Dynamically wait for headshot instead of fixed timeout
        let attempts = 0;
        const checkInterval = setInterval(() => {
            attempts++;
            if (pedHeadShot !== null && mp.game.ped.isPedheadshotValid(pedHeadShot) && mp.game.ped.isPedheadshotReady(pedHeadShot)) {
                clearInterval(checkInterval);
                headshotTexture = mp.game.ped.getPedheadshotTxdString(pedHeadShot);
                frameCount = 0;
                takingScreenshotForCard = cardData;
                takingScreenshot = true;
            } else if (attempts >= 15) { // Stop trying after 1.5 seconds
                clearInterval(checkInterval);
                NUI.call('idcard:show', JSON.stringify(cardData));
            }
        }, 100);
    } else {
        NUI.call('idcard:show', JSON.stringify(cardData));
    }
});

mp.events.add('render', () => {
    if (!takingScreenshot || !headshotTexture || !takingScreenshotForCard) return;

    // Center coordinates calculated so top-left is EXACTLY at 0.0, 0.0
    // Width: 0.10, Height: 0.18 -> Center X: 0.05, Center Y: 0.09
    // Alpha fixed to 255 (max)
    //@ts-ignore
    mp.game.graphics.drawSprite(headshotTexture, headshotTexture, 0.05, 0.09, 0.10, 0.18, 0.0, 255, 255, 255, 255);

    // Wait 2 frames to ensure the sprite is fully rendered on screen
    if (frameCount === 2) { 
        const screenshotName = `idcard_${Date.now()}`;
        // Type 0 is JPG, followed by quality and compression limits
        mp.gui.takeScreenshot(`${screenshotName}.jpg`, 0, 100, 100);
        takingScreenshot = false;

        if (pedHeadShot !== null) {
            mp.game.ped.unregisterHeadshot(pedHeadShot);
            pedHeadShot = null;
        }

        const cardData = takingScreenshotForCard;
        // MUST use http:// prefix for CEF to resolve it locally
        cardData.photo = `http://screenshots/${screenshotName}.jpg`;
        cardData.screenResolution = JSON.stringify(screenResolution);
        
        setTimeout(() => {
            mp.console.logInfo(`[IDCard] Sending card to NUI: ${cardData.photo}`);
            NUI.call('idcard:show', JSON.stringify(cardData));
            takingScreenshotForCard = null;
        }, 800); // Wait 800ms for RAGE to flush the image to the disk before CEF asks for it
    }
    frameCount++;
});

let isDebugMode = false;


// Starting default values based on your previous code
let spriteX = 0.0500;
let spriteY = 0.0900;
let spriteW = 0.1000;
let spriteH = 0.1800;

// Chat.RegisterCommand('idcarddebug', () => {
//     isDebugMode = !isDebugMode;
//     if (isDebugMode) {
//         // Register your own ped's headshot for testing
//         pedHeadShot = mp.game.ped.registerHeadshotTransparent(mp.players.local.handle);
//         mp.gui.chat.push('!{#00ff00}[DEBUG] !{#ffffff}Sprite Debugger: ON.');
//         mp.gui.chat.push('Use ARROW KEYS to move. Hold SHIFT to move faster.');
//         mp.gui.chat.push('Use NUMPAD + / NUMPAD - to change size.');
//     } else {
//         // Clean up memory when turning it off
//         if (pedHeadShot !== null) {
//             mp.game.ped.unregisterHeadshot(pedHeadShot);
//             pedHeadShot = null;
//             headshotTexture = null;
//         }
//         mp.gui.chat.push('!{#ff0000}[DEBUG] !{#ffffff}Sprite Debugger: OFF.');
//     }
// }, 5)


mp.events.add('render', () => {
    if (!isDebugMode) return;

    // 1. Wait for texture to load
    if (pedHeadShot !== null && headshotTexture === null) {
        if (mp.game.ped.isPedheadshotValid(pedHeadShot) && mp.game.ped.isPedheadshotReady(pedHeadShot)) {
            headshotTexture = mp.game.ped.getPedheadshotTxdString(pedHeadShot);
        }
    }

    // 2. Real-time Movement Logic
    // mp.keys.isDown provides smooth, continuous movement while the key is held
    const speed = mp.keys.isDown(16) ? 0.005 : 0.0005; // 16 is SHIFT key

    if (mp.keys.isDown(38)) spriteY -= speed; // UP Arrow
    if (mp.keys.isDown(40)) spriteY += speed; // DOWN Arrow
    if (mp.keys.isDown(37)) spriteX -= speed; // LEFT Arrow
    if (mp.keys.isDown(39)) spriteX += speed; // RIGHT Arrow
    
    // Size Logic
    if (mp.keys.isDown(107)) { spriteW += speed; spriteH += speed; } // NUMPAD PLUS
    if (mp.keys.isDown(109)) { spriteW -= speed; spriteH -= speed; } // NUMPAD MINUS

    // 3. Draw the Sprite
    if (headshotTexture) {
        //@ts-ignore
        mp.game.graphics.drawSprite(headshotTexture, headshotTexture, spriteX, spriteY, spriteW, spriteH, 0.0, 255, 255, 255, 255);
    }

    // 4. Draw the HUD Text
    const debugText = `~y~Sprite Debugger~n~~w~X: ~g~${spriteX.toFixed(4)}~w~ | Y: ~g~${spriteY.toFixed(4)}~n~~w~W: ~g~${spriteW.toFixed(4)}~w~ | H: ~g~${spriteH.toFixed(4)}`;
    
    mp.game.graphics.drawText(debugText, [0.5, 0.8], {
        font: 4,
        color: [255, 255, 255, 255],
        scale: [0.5, 0.5],
        outline: true,
        centre: true
    });
});