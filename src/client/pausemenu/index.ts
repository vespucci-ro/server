import { Key } from '@/miscs/enums';
import { NUI } from '@/nui/browser';
import { PlayerData } from '@/players/data';

let isPauseMenuOpen = false;

function setPauseMenuVisible(visible: boolean) {
	isPauseMenuOpen = visible;
	NUI.call('PauseMenu:SetVisible', visible);
	NUI.call('PauseMenu:SetTab', visible ? 'none' : 'none');
	if (visible) {
		NUI.call('PauseMenu:SetProfile', {
			name: String(mp.players.local?.name || 'Unknown'),
			dbid: Number(PlayerData?.id || 0)
		});
	}
	NUI.SetFocus(visible, visible);
}

function openNativePauseMenu(tab: 'map' | 'settings') {
	mp.events.call('browser:allowNativePauseMenu', 5000);

	const menuHash = mp.game.joaat('FE_MENU_VERSION_MP_PAUSE');
	const componentIndex = tab === 'map' ? 0 : 3;

	try {
		const uiAny = mp.game.ui as any;
		if (typeof uiAny.activateFrontendMenu === 'function') {
			uiAny.activateFrontendMenu(menuHash, true, componentIndex);
		} else {
			mp.game.invoke('0xEF01D36B9C9D0C7B', menuHash, true, componentIndex);
		}
	} catch (error) {
		console.error('[PAUSEMENU] Failed opening native pause menu:', error);
	}
}

mp.events.add('pausemenu:open', () => {
	setPauseMenuVisible(true);
});

mp.events.add('pausemenu:close', () => {
	setPauseMenuVisible(false);
});

mp.keys.bind(Key.ESCAPE, true, () => {
	if (NUI.Focus) return;
	setPauseMenuVisible(!isPauseMenuOpen);
});

mp.events.add('PauseMenu:Close', () => {
	setPauseMenuVisible(false);
});

mp.events.add('PauseMenu:OpenMap', () => {
	setPauseMenuVisible(false);
	openNativePauseMenu('map');
});

mp.events.add('PauseMenu:OpenSettings', () => {
	setPauseMenuVisible(false);
	openNativePauseMenu('settings');
});

mp.events.add('PauseMenu:OpenInventory', () => {
	setPauseMenuVisible(false);
	mp.events.call('Inventory:Toggle');
});

mp.events.add('PauseMenu:OpenStats', () => {
	setPauseMenuVisible(false);
	mp.events.callRemote('Server:Chat:SendMessage', '/stats');
});

mp.events.add('PauseMenu:OpenEmotes', () => {
	NUI.call('PauseMenu:SetTab', 'emotes');
});

mp.events.add('pausemenu:emotes:requestData', async () => {
	try {
		const parseMaybeJson = (value: any) => {
			if (typeof value !== 'string') return value;
			try {
				return JSON.parse(value);
			} catch {
				return value;
			}
		};

		const metaRaw = await mp.events.callRemoteProc('Emotes:GetCatalog');
		mp.console.logInfo(`[PAUSEMENU] Emotes catalog meta: ${metaRaw}`);
		const meta = parseMaybeJson(metaRaw) || {};
		if (!meta.success) {
			NUI.call('PauseMenu:EmotesData', JSON.stringify({ success: false, message: meta.message || 'Failed to load emotes meta' }));
			return;
		}

		const categoryOrder = Array.isArray(meta.categoryOrder) ? meta.categoryOrder : ['emotes', 'dances', 'props', 'shared', 'expressions', 'walks'];
		const categories: Record<string, any[]> = {};

		for (const category of categoryOrder) {
			try {
				const chunkRaw = await mp.events.callRemoteProc('Emotes:GetCatalogCategory', String(category));
				const chunk = parseMaybeJson(chunkRaw) || {};
				categories[String(category)] = chunk.success && Array.isArray(chunk.items) ? chunk.items : [];
			} catch {
				categories[String(category)] = [];
			}
		}

		NUI.call('PauseMenu:EmotesData', JSON.stringify({
			success: true,
			stats: meta.stats || {},
			categories
		}));
	} catch (error) {
		console.error('[PAUSEMENU] Failed loading emotes catalog:', error);
		NUI.call('PauseMenu:EmotesData', JSON.stringify({ success: false, message: 'Failed to load emotes catalog' }));
	}
});

mp.events.add('pausemenu:emotes:play', async (name: string) => {
	try {
		const result = await mp.events.callRemoteProc('Emotes:Play', String(name || ''));
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed playing emote:', error);
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify({ success: false, message: 'Failed playing emote' }));
	}
});

mp.events.add('pausemenu:emotes:requestShared', async (name: string) => {
	try {
		const result = await mp.events.callRemoteProc('Emotes:RequestShared', String(name || ''));
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed requesting shared emote:', error);
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify({ success: false, message: 'Failed shared request' }));
	}
});

mp.events.add('pausemenu:emotes:respondShared', async (accepted: boolean) => {
	try {
		const result = await mp.events.callRemoteProc('Emotes:RespondShared', Boolean(accepted));
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify(result));
		NUI.call('PauseMenu:SharedRequestClear');
	} catch (error) {
		console.error('[PAUSEMENU] Failed responding to shared emote:', error);
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify({ success: false, message: 'Failed shared response' }));
	}
});

mp.events.add('pausemenu:emotes:stop', async () => {
	try {
		const result = await mp.events.callRemoteProc('Emotes:Stop');
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed stopping emote:', error);
		NUI.call('PauseMenu:EmotePlayResult', JSON.stringify({ success: false, message: 'Failed stopping emote' }));
	}
});

mp.events.add('pausemenu:shop:requestData', async () => {
	try {
		const result = await mp.events.callRemoteProc('Shop:GetData');
		NUI.call('PauseMenu:ShopData', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed loading shop data:', error);
		NUI.call('PauseMenu:ShopData', JSON.stringify({ success: false, message: 'Failed to load shop data', vc: 0, classes: [], products: [] }));
	}
});

mp.events.add('pausemenu:shop:buy', async (productId: number, quantity: number) => {
	try {
		const result = await mp.events.callRemoteProc('Shop:BuyProduct', Number(productId || 0), Number(quantity || 1));
		NUI.call('PauseMenu:ShopBuyResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed buying product:', error);
		NUI.call('PauseMenu:ShopBuyResult', JSON.stringify({ success: false, message: 'Purchase failed' }));
	}
});

mp.events.add('pausemenu:shop:redeem', async (code: string) => {
	try {
		const result = await mp.events.callRemoteProc('Shop:RedeemCode', String(code || ''));
		NUI.call('PauseMenu:ShopRedeemResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed redeeming code:', error);
		NUI.call('PauseMenu:ShopRedeemResult', JSON.stringify({ success: false, message: 'Redeem failed' }));
	}
});

mp.events.add('pausemenu:referral:redeem', async (code: string) => {
	try {
		const result = await mp.events.callRemoteProc('Referral:Redeem', String(code));
		NUI.call('PauseMenu:ReferralResult', JSON.stringify(result));
	} catch (error) {
		console.error('[PAUSEMENU] Failed redeeming referral:', error);
		NUI.call('PauseMenu:ReferralResult', JSON.stringify({ success: false, message: 'Failed redeeming referral' }));
	}
});

mp.events.add('pausemenu:referral:getStatus', async () => {
	try {
		const result = await mp.events.callRemoteProc('Referral:GetStatus');
		NUI.call('PauseMenu:ReferralStatus', JSON.stringify(result));
	} catch (e) {
		NUI.call('PauseMenu:ReferralStatus', JSON.stringify({ referredBy: null, hasRedeemed: false }));
	}
});

mp.events.add('pausemenu:referral:getMyUsers', async () => {
	try {
		const result = await mp.events.callRemoteProc('Referral:GetMyUsers');
		NUI.call('PauseMenu:ReferralUsers', JSON.stringify(result));
	} catch (e) {
		NUI.call('PauseMenu:ReferralUsers', JSON.stringify({ success: false, users: [], total: 0 }));
	}
});

// ------------- WHEEL OF FORTUNE -------------
mp.events.add('pausemenu:wheel:getInfo', async () => {
	try {
		const result = await mp.events.callRemoteProc('Wheel:GetInfo');
		NUI.call('PauseMenu:WheelInfo', JSON.stringify(result));
	} catch (e) {
		NUI.call('PauseMenu:WheelInfo', JSON.stringify({ success: false }));
	}
});

mp.events.add('pausemenu:wheel:spinFree', async () => {
	try {
		const result = await mp.events.callRemoteProc('Wheel:SpinFree');
		NUI.call('PauseMenu:WheelSpinResult', JSON.stringify(result));
	} catch (e) {
		NUI.call('PauseMenu:WheelSpinResult', JSON.stringify({ success: false, message: 'Eroare la invartire.' }));
	}
});

mp.events.add('pausemenu:wheel:spinPaid', async (type: string) => {
	try {
		const result = await mp.events.callRemoteProc('Wheel:SpinPaid', type);
		NUI.call('PauseMenu:WheelSpinResult', JSON.stringify(result));
	} catch (e) {
		NUI.call('PauseMenu:WheelSpinResult', JSON.stringify({ success: false, message: 'Eroare la invartire.' }));
	}
});
