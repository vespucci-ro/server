import { requestPlayerData } from '@/players/data';
import { NUI } from '../nui/browser';
import { Notifications } from '@/nui/notifications';

const DISCORD_CLIENT_ID = '1408902610034888744';

let isUiReady = false;
let pendingAuthData: { username: string; isLogin: boolean; isDiscordLinked: boolean } | null = null;

const escapeForJsSingleQuote = (value: string): string => {
	return String(value || '')
		.replace(/\\/g, '\\\\')
		.replace(/'/g, "\\'");
};

const getRememberStore = (): Record<string, string> => {
	try {
		const storage = (mp as any)?.storage;
		if (!storage || !storage.data) return {};

		const current = storage.data.authRemember;
		if (!current || typeof current !== 'object') {
			storage.data.authRemember = {};
			return storage.data.authRemember;
		}

		return current as Record<string, string>;
	} catch {
		return {};
	}
};

const loadRememberedPassword = (username: string): string => {
	try {
		if (!username) return '';
		const store = getRememberStore();
		return typeof store[username] === 'string' ? store[username] : '';
	} catch {
		return '';
	}
};

const persistRememberedPassword = (username: string, password: string, remember: boolean) => {
	try {
		if (!username) return;
		const storage = (mp as any)?.storage;
		if (!storage || !storage.data) return;

		const store = getRememberStore();
		if (remember && password) {
			store[username] = password;
		} else {
			delete store[username];
		}

		storage.data.authRemember = store;
		if (typeof storage.flush === 'function') {
			storage.flush();
		}
	} catch {
		// Keep auth flow working even if storage is unavailable.
	}
};

function showAuthUi(username: string, isLogin: boolean, isDiscordLinked: boolean) {
	mp.gui.chat.show(false);
	mp.game.ui.displayRadar(false);
	NUI.SetFocus(true, true);

	const safeUsername = escapeForJsSingleQuote(username || '');
	const rememberedPassword = loadRememberedPassword(username || '');
	const safeRememberedPassword = escapeForJsSingleQuote(rememberedPassword);

	mp.players.local.freezePosition(true);

	NUI.execute(`
        if (window.authApp) {
            window.authApp.setVisible(true);
            if (window.authApp.setUsername) window.authApp.setUsername('${safeUsername}');
            if (window.authApp.setMode) window.authApp.setMode(${isLogin});
            if (window.authApp.setDiscordLinked) window.authApp.setDiscordLinked(${isDiscordLinked});
			if (window.authApp.setRememberedPassword) window.authApp.setRememberedPassword('${safeRememberedPassword}');
        }
        // Auto-fill username fallback
        setTimeout(() => {
            const input = document.querySelector('input[name="username"]');
            if (input) {
                input.value = '${safeUsername}';
                input.dispatchEvent(new Event('input'));
            }
        }, 50);
    `);
}


mp.events.add('Client:Auth:Ready', () => {
	isUiReady = true;
	if (pendingAuthData !== null) {
		showAuthUi(pendingAuthData.username, pendingAuthData.isLogin, pendingAuthData.isDiscordLinked);
		pendingAuthData = null;
	}
});

mp.events.add('Auth:Show', (username: string, isLogin: boolean, isDiscordLinked: boolean = false) => {
	if (isUiReady) {
		showAuthUi(username, isLogin, isDiscordLinked);
	} else {
		pendingAuthData = { username, isLogin, isDiscordLinked };
	}
});

mp.events.add('Auth:StartDiscordAuth', () => {
	mp.discord
		.requestOAuth2(DISCORD_CLIENT_ID)
		.then((authCode: string) => {
			mp.events.callRemote('server:verifyDiscord', authCode);
		})
		.catch((error: any) => { });
});

mp.events.add('Auth:SetDiscordLinked', (state: boolean) => {
	NUI.execute(`if (window.authApp && window.authApp.setDiscordLinked) window.authApp.setDiscordLinked(${state});`);
});

mp.events.add('Auth:Login', (data: string) => {
	mp.events.callRemote('Auth:Login', data);
});

mp.events.add('Auth:Register', (data: string) => {
	mp.events.callRemote('Auth:Register', data);
});

mp.events.add('Auth:RememberState', (username: string, password: string, remember: boolean) => {
	persistRememberedPassword(String(username || ''), String(password || ''), Boolean(remember));
});

mp.events.add('Auth:Success', () => {
	// Close UI
	NUI.execute(`if (window.authApp) window.authApp.setVisible(false);`);
	NUI.SetFocus(false, false);

	// Visual effects
	mp.game.cam.doScreenFadeOut(1000);

	// Sync initial player data
	requestPlayerData();

	setTimeout(() => {
		mp.events.callRemote('Core:PlayerReady');
		mp.game.cam.doScreenFadeIn(1000);

		mp.game.ui.displayRadar(true);
		mp.players.local.freezePosition(false);
	}, 5000);
});

// Basic notification handler
mp.events.add('Client:Notify', (text: string, type: string) => {
	Notifications.show(type, 'Notificare', text, 5000);
});

mp.events.add('playerReady', () => {
	let toggle = true;
	mp.players.local.freezePosition(toggle);
});
