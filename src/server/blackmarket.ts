import { Core } from './core';
import { Faction } from './database/models/Factions';
import { InventoryManager } from './inventory/manager';
import {
    BLACKMARKET_INTERACT_RANGE,
    getBlackMarketItemsForShop,
    getBlackMarketShopById
} from '../shared/blackmarket_config';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

function parseBuyPayload(raw: string): { itemName: string; quantity: number; shopId: string } | null {
    try {
        const parsed = JSON.parse(raw);
        const itemName = String(parsed?.itemName || parsed?.name || '').toLowerCase();
        const quantity = Math.max(1, Math.min(100, Number(parsed?.quantity || 1)));
        const shopId = String(parsed?.shopId || '').trim();
        if (!itemName) return null;
        return { itemName, quantity, shopId };
    } catch {
        return null;
    }
}

function isPlayerNearShop(player: PlayerMp, shopId: string): boolean {
    const shop = getBlackMarketShopById(shopId);
    const pos = player.position;
    const dx = Number(pos.x) - Number(shop.position.x);
    const dy = Number(pos.y) - Number(shop.position.y);
    const dz = Number(pos.z) - Number(shop.position.z);
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    return distance <= BLACKMARKET_INTERACT_RANGE + 0.75;
}

async function getPlayerFactionName(player: PlayerMp): Promise<string> {
    const pData = await Core.GetPlayerData(player);
    if (!pData) return '';

    const isNumericId = (value: unknown) => {
        if (typeof value === 'number') return Number.isFinite(value);
        if (typeof value !== 'string') return false;
        return /^\d+$/.test(value.trim());
    };

    let factionName = '';

    // Direct name field fallback if player state already contains it.
    if (typeof pData.factionName === 'string' && pData.factionName.trim().length > 0) {
        factionName = pData.factionName;
    }

    if (!factionName && pData.faction) {
        if (isNumericId(pData.faction)) {
            const faction = await Faction.findByPk(Number(pData.faction));
            if (faction) {
                factionName = String((faction as any).name || '');
            }
        } else if (typeof pData.faction === 'string') {
            factionName = pData.faction;
        }
    }

    // Last resort: derive faction by membership list.
    if (!factionName && pData.id) {
        const factions = await Faction.findAll();
        for (const faction of factions) {
            const members = (faction as any).members || [];
            const isMember = members.some((member: any) => Number(member?.id) === Number(pData.id));
            if (isMember) {
                factionName = String((faction as any).name || '');
                break;
            }
        }
    }

    return factionName;
}

async function hasShopAccess(player: PlayerMp, shopId: string): Promise<boolean> {
    const shop = getBlackMarketShopById(shopId);
    const playerFaction = await getPlayerFactionName(player);
    const normalizedFaction = normalize(playerFaction);

    if (shop.allowedFactionName) {
        return normalizedFaction === normalize(shop.allowedFactionName);
    }

    return normalizedFaction.startsWith('mafia');
}

mp.events.add('blackmarket:open', async (player: PlayerMp, shopIdRaw?: string) => {
    const shop = getBlackMarketShopById(shopIdRaw);
    const isAllowed = await hasShopAccess(player, shop.id);
    if (!isAllowed) {
        const deniedMessage = shop.allowedFactionName
            ? `Acces permis doar factiunii ${shop.allowedFactionName}.`
            : 'Acces permis doar membrilor Mafia.';
        player.call('Notifications:Show', ['error', 'Black Market', deniedMessage]);
        return;
    }

    if (!isPlayerNearShop(player, shop.id)) {
        player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Nu esti langa acest dealer.' })]);
        return;
    }

    player.call('blackmarket:open', [JSON.stringify({
        shopId: shop.id,
        shopLabel: shop.label,
        items: shop.items,
        currency: 'cash'
    })]);
});

mp.events.add('blackmarket:buy', async (player: PlayerMp, payloadRaw: string) => {
    try {
        const payload = parseBuyPayload(payloadRaw);
        if (!payload) {
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Date de cumparare invalide.' })]);
            return;
        }

        const shop = getBlackMarketShopById(payload.shopId);

        const isAllowed = await hasShopAccess(player, payload.shopId);
        if (!isAllowed) {
            const deniedMessage = shop.allowedFactionName
                ? `Acces permis doar factiunii ${shop.allowedFactionName}.`
                : 'Acces permis doar membrilor Mafia.';
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: deniedMessage })]);
            return;
        }

        if (!isPlayerNearShop(player, shop.id)) {
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Nu esti langa acest dealer.' })]);
            return;
        }

        const marketItems = getBlackMarketItemsForShop(shop.id);
        const marketItem = marketItems.find((item) => item.name === payload.itemName);
        if (!marketItem) {
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Item indisponibil.' })]);
            return;
        }

        const pData = await Core.GetPlayerData(player);
        if (!pData) {
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Datele jucatorului nu sunt disponibile.' })]);
            return;
        }

        const totalPrice = Number(marketItem.price || 0) * payload.quantity;
        if (Number(pData.money?.cash || 0) < totalPrice) {
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Nu ai suficienti bani cash.' })]);
            return;
        }

        pData.money.cash -= totalPrice;
        await Core.SavePlayer(player, pData);

        const added = await InventoryManager.addItem(player, marketItem.name, payload.quantity, {});
        if (!added) {
            pData.money.cash += totalPrice;
            await Core.SavePlayer(player, pData);
            player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'Inventar plin. Tranzactia a fost anulata.' })]);
            return;
        }

        player.call('blackmarket:result', [JSON.stringify({
            ok: true,
            message: `Ai cumparat ${payload.quantity}x ${marketItem.label} pentru $${totalPrice}.`
        })]);
    } catch (error) {
        console.error('[blackmarket] buy error:', error);
        player.call('blackmarket:result', [JSON.stringify({ ok: false, message: 'A aparut o eroare la cumparare.' })]);
    }
});
