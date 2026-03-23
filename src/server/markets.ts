
import { Core } from './core';
import { MarketsConfig, MarketItem } from '../shared/markets_config';
import { InventoryManager } from './inventory/manager';

class MarketManager {
    constructor() {
        this.init();
    }

    private init() {
        mp.events.add('market:checkout', (player: PlayerMp, cartData: string) => this.processCheckout(player, cartData));
        mp.events.add('playerReady', (player: PlayerMp) => this.sendConfig(player));

        // Handle explicit config request
        mp.events.add('market:requestConfig', (player: PlayerMp) => this.sendConfig(player));
    }

    private sendConfig(player: PlayerMp) {
        player.call('market:config', [JSON.stringify(MarketsConfig)]);
    }

    private async processCheckout(player: PlayerMp, cartDataStr: string) {
        try {
            const data = JSON.parse(cartDataStr);
            const { method, items } = data; // method: 'Cash' | 'Card'
            const pData = await Core.GetPlayerData(player);

            if (!pData) return;

            // Validate Total
            let calculatedTotal = 0;
            for (const cartItem of items) { // { name, qty }
                const marketItem = this.findItem(cartItem.name);
                if (marketItem) {
                    calculatedTotal += marketItem.price * cartItem.qty;
                }
            }

            if (method === 'Cash') {
                if (pData.money.cash < calculatedTotal) {
                    player.call('Notifications:Show', ['error', 'Market', 'Insufficient cash!']);
                    player.call('market:checkoutResult', [JSON.stringify({ ok: false, message: 'Insufficient cash' })]);
                    return;
                }
                pData.money.cash -= calculatedTotal;
            } else {
                if (pData.money.bank < calculatedTotal) {
                    player.call('Notifications:Show', ['error', 'Market', 'Insufficient bank balance!']);
                    player.call('market:checkoutResult', [JSON.stringify({ ok: false, message: 'Insufficient bank balance' })]);
                    return;
                }
                pData.money.bank -= calculatedTotal;
            }

            // Save money
            await Core.SavePlayer(player, pData);

            // Add Items
            for (const cartItem of items) {
                // Determine item quantity
                await InventoryManager.addItem(player, cartItem.name, cartItem.qty);
            }

            // Construct formatted message
            const formattedTotal = Core.FormatMoney ? Core.FormatMoney(calculatedTotal) : `$${calculatedTotal}`;

            player.call('Notifications:Show', ['success', 'Market', `Purchase successful! Paid ${formattedTotal}`]);
            player.call('market:checkoutResult', [JSON.stringify({ ok: true, message: 'Success' })]);

            // Note: The client closes the UI or clears cart. We don't force close here to allow buying more.
        } catch (e) {
            console.error('Market checkout error:', e);
            player.call('market:checkoutResult', [JSON.stringify({ ok: false, message: 'Server error failed' })]);
        }
    }

    private findItem(name: string): MarketItem | null {
        for (const market of MarketsConfig) {
            if (market.id === 28) continue;
            for (const cat of market.categories) {
                const item = cat.items.find(i => i.name === name);
                if (item) return item;
            }
        }
        return null;
    }
}

new MarketManager();
