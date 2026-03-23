import { NUI } from "@/nui/browser";
import { Keybinds } from "@/keybinds/index";
import { TextUI } from "@/nui/textui";
import { BankingConfig, BankingLocation } from "@shared/banking_config";
import { blipManager } from "..";

let isNearBanking = false;
let currentBank: BankingLocation | null = null;
let bankingOpen = false;

// Create Blips on playerReady
mp.events.add('playerReady', () => {
    for (const loc of BankingConfig) {
        blipManager.createBlip(
            loc.name,
            new mp.Vector3(loc.position.x, loc.position.y, loc.position.z),
            loc.blipSprite,
            loc.blipColor,
            loc.blipScale,
            true
        );
    }
});

// Interaction Keybind
Keybinds.register('banking_interact', true, () => {
    if (isNearBanking && !bankingOpen && currentBank) {
        OpenBanking();
    }
}, 69); // E key

// Proximity Check
mp.events.add('render', () => {
	mp.game.ui.setRadarBigmapEnabled(false, false)
    if (bankingOpen) return;

    const playerPos = mp.players.local.position;
    let found = false;

    for (const loc of BankingConfig) {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, loc.position.x, loc.position.y, loc.position.z);
        if (dist < 2.0) {
            found = true;
            currentBank = loc;

            // Show TextUI
            const key = Keybinds.get('banking_interact') || 69;
            const keyName = String.fromCharCode(key); // Simple char conversion for now
            TextUI.Show(keyName, `Deschide ${loc.name}`);
            break;
        }
    }

    if (!found) {
        if (isNearBanking) {
            TextUI.Hide();
            currentBank = null;
        }
        isNearBanking = false;
    } else {
        isNearBanking = true;
    }
});

function OpenBanking() {
    if (bankingOpen) return;
    bankingOpen = true;

    // Request Data
    mp.events.callRemote('server:banking:requestData');

    // Show UI
    NUI.call('banking:toggle', true);
    NUI.SetFocus(true, true);
    TextUI.Hide();
}

function CloseBanking() {
    if (!bankingOpen) return;

    bankingOpen = false;
    NUI.call('banking:toggle', false);
    NUI.SetFocus(false, false);
}

// Events from Server
mp.events.add('client:banking:update', (bank: number, cash: number, name?: string) => {
    NUI.call('banking:update', { bank, cash, name });
});

mp.events.add('client:banking:history', (history: string) => {
    NUI.call('banking:history', history);
});

// Events from NUI (via mp.trigger in Vue which calls client event in RAGE CEF)
mp.events.add('banking:close', () => {
    CloseBanking();
});

mp.events.add('banking:withdraw', (amount: number) => {
    mp.events.callRemote('server:banking:withdraw', amount);
});

mp.events.add('banking:deposit', (amount: number) => {
    mp.events.callRemote('server:banking:deposit', amount);
});

mp.events.add('banking:transfer', (amount: number, targetId: string) => {
    mp.events.callRemote('server:banking:transfer', amount, targetId);
});
