
import { TextUI } from './nui/textui';
import { Keybinds } from './keybinds';
import { MarketsConfig, MarketConfig } from '../shared/markets_config';

const EXCLUDED_MARKET_IDS = new Set([28]);
const ACTIVE_MARKETS = MarketsConfig.filter((market) => !EXCLUDED_MARKET_IDS.has(market.id));

let currentMarket: MarketConfig | null = null;
let isMenuOpen = false;

// Initialize Blips
import { blipManager } from './index';

mp.events.add('playerReady', () => {
    ACTIVE_MARKETS.forEach(m => {
        blipManager.createBlip(
            m.name,
            new mp.Vector3(m.position.x, m.position.y, m.position.z),
            m.blipSprite,
            m.blipColor,
            m.blipScale,
            true
        );
    });
});

// Render Loop for TextUI
mp.events.add('render', () => {
    // Self-heal: if UI focus/cursor is gone, the market should not remain flagged as open.
    if (isMenuOpen && !mp.gui.cursor.visible) {
        isMenuOpen = false;
    }

    // If menu is open, ensure TextUI is hidden and assume interaction is handled by UI
    if (isMenuOpen) {
        TextUI.Hide();
        return;
    }

    if (mp.gui.cursor.visible) return;

    const playerPos = mp.players.local.position;
    let nearMarket = null;

    // Draw markers at all markets
    for (const m of ACTIVE_MARKETS) {
        mp.game.graphics.drawMarker(
            2,
            m.position.x,
            m.position.y,
            m.position.z,
            0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
            255, 50, 81, 200,
            true, false, 2, false, null, null, false
        );
    }

    // Check proximity for TextUI
    for (const m of ACTIVE_MARKETS) {
        const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, m.position.x, m.position.y, m.position.z);
        if (dist < 2.0) {
            nearMarket = m;
            break;
        }
    }

    if (nearMarket) {
        currentMarket = nearMarket;
        TextUI.Show('E', 'Open Market');
    } else {
        currentMarket = null;
        TextUI.Hide();
    }
});

// Register Keybind
Keybinds.register('INTERACT_MARKET', true, () => {
    if (mp.gui.cursor.visible) return;
    if (currentMarket) {
        OpenMarket(currentMarket);
    }
}, 0x45); // E key

// Helper to Open Market
function OpenMarket(market: MarketConfig) {
    isMenuOpen = true;

    // Send only THIS market as an array, because Vue component expects array (markets.value = data)
    // and automatically selects the first one.
    NUI.call('market:config', JSON.stringify([market]));

    // Toggle Visible
    NUI.call('market:toggle', JSON.stringify({ visible: true }));

    NUI.SetFocus(true, true);
}

// Handle Close Event from UI
mp.events.add('market:close', () => {
    isMenuOpen = false;
    NUI.call('market:toggle', JSON.stringify({ visible: false }));
    NUI.SetFocus(false, false);
});

// Forward local checkout to server
mp.events.add('market:checkout', (data: string) => {
    // Fail-safe: guarantee local market UI state is reset on checkout.
    isMenuOpen = false;
    TextUI.Hide();
    NUI.call('market:toggle', JSON.stringify({ visible: false }));
    NUI.SetFocus(false, false);
    mp.events.callRemote('market:checkout', data);
});

// Receive result from server to notify UI ??
// Vue: mp.events.add('market:checkoutResult', handleCheckoutResult);
// Server: player.call('market:checkoutResult', ...)
// This bypasses client script and goes straight to NUI if NUI listens to it (since RageMP sends 'call' to Browser as well? No, usually 'call' goes to client)
// Wait. Server `player.call` goes to Client.
// Client needs to forward to NUI.
import { NUI } from './nui/browser';

mp.events.add('market:checkoutResult', (data: string) => {
    NUI.call('market:checkoutResult', data);
});
