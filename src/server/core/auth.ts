import * as bcrypt from 'bcryptjs';
import axios from 'axios';
import { Account } from '../database/models/Accounts';
import { Config } from '../../shared/config';
import { Players } from '../players/livecache';

const DISCORD_CLIENT_ID = '1408902610034888744';
const DISCORD_CLIENT_SECRET = 'qEZZwBm3e1YM7gQbrE4EkUyQZvmVhX9z';

mp.events.add('playerReady', async (player: PlayerMp) => {
	// Put player in random dimension, frozen in air, invisible
	player.dimension = Math.floor(Math.random() * 50000) + 1000;
	player.position = new mp.Vector3(0, 0, 200); // High up in the air
	player.alpha = 0;

	try {
		// Find existing account created in playerJoin
		// Since playerJoin creates the account if it doesn't exist, it should be here.
		const account = await Account.findOne({ where: { rgscid: player.rgscId } });

		if (!account) {
			console.error(`[Auth] No account found for player ${player.name} (RGSC: ${player.rgscId})`);
			return player.kick('Account error. Please reconnect.');
		}

		const storedPassword = account.getDataValue('password');
		const hasPassword = storedPassword && storedPassword.length > 0;
		const discordLinked = !!account.getDataValue('discord_id');

		// If password exists, it's Login mode. If not, it's Register mode.
		const isLogin = hasPassword;

		// Trigger Client-Side Auth UI
		// Pass username for auto-fill and isLogin mode
		player.call('Auth:Show', [account.getDataValue('name') || player.name, isLogin, discordLinked]);
	} catch (err) {
		console.error('[Auth] Error in playerReady:', err);
	}
});

mp.events.add('server:verifyDiscord', async (player: PlayerMp, authCode: string) => {
	try {
		const params = new URLSearchParams();
		params.append('client_id', DISCORD_CLIENT_ID);
		params.append('client_secret', DISCORD_CLIENT_SECRET);
		params.append('grant_type', 'authorization_code');
		params.append('code', authCode);

		const tokenResponse = await axios.post('https://discord.com/api/oauth2/token', params, {
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
		});

		const accessToken = tokenResponse.data.access_token;

		const userResponse = await axios.get('https://discord.com/api/users/@me', {
			headers: { Authorization: `Bearer ${accessToken}` }
		});

		const discordId = userResponse.data.id;
		const discordUsername = userResponse.data.username;

		player.data.pendingDiscordId = discordId;

		const account = await Account.findOne({ where: { rgscid: player.rgscId } });
		if (account) {
			await account.update({ discord_id: discordId });
			// Keep the live cache in sync so SavePlayerToDatabase doesn't overwrite this
			const cached = Players.get(parseInt(player.rgscId));
			if (cached) {
				cached.discord_id = discordId;
				Players.set(parseInt(player.rgscId), cached);
			}
		}

		player.call('Auth:SetDiscordLinked', [true]);
		player.call('Client:Notify', [`Discord conectat: ${discordUsername}`, 'success']);
	} catch (error: any) {
		console.error('Discord API Error:', error.response ? error.response.data : error.message);
		player.call('Client:Notify', ['Eroare la verificarea Discord.', 'error']);
	}
});

mp.events.add('Auth:Login', async (player: PlayerMp, data: string) => {
	try {
		const { username, password } = JSON.parse(data);

		// Find account by RGSC ID (secure binding)
		const account = await Account.findOne({ where: { rgscid: player.rgscId } });

		if (!account) {
			return player.call('Client:Notify', ['Acest cont nu exista.', 'error']);
		}

		const storedPassword = account.getDataValue('password');

		// Verify password
		if (!storedPassword || !bcrypt.compareSync(password, storedPassword)) {
			return player.call('Client:Notify', ['Parola este incorecta.', 'error']);
		}

		if (!account.getDataValue('discord_id')) {
			return player.call('Client:Notify', ['Trebuie sa conectezi contul de Discord.', 'error']);
		}

		startSession(player, account);
	} catch (err) {
		console.error('[Auth] Login Error:', err);
		player.call('Client:Notify', ['Eroare interna server la autentificare.', 'error']);
	}
});

mp.events.add('Auth:Register', async (player: PlayerMp, data: string) => {
	try {
		const { username, password } = JSON.parse(data);

		// Basic validations
		if (!username || username.length < 3) {
			return player.call('Client:Notify', ['Numele de utilizator este prea scurt.', 'error']);
		}

		if (!password || password.length < 6) {
			return player.call('Client:Notify', ['Parola trebuie sa aiba minim 6 caractere.', 'error']);
		}

		// Find the account created on join
		const account = await Account.findOne({ where: { rgscid: player.rgscId } });

		if (!account) {
			return player.call('Client:Notify', ['Eroare cont. Reconecteaza-te.', 'error']);
		}

		if (!account.getDataValue('discord_id') && !player.data.pendingDiscordId) {
			return player.call('Client:Notify', ['Trebuie sa conectezi contul de Discord.', 'error']);
		}

		// Check if username is taken by ANOTHER account (excluding this one)
		// If the player wants to change the name assigned on join (which is player.name) to something else.
		if (username !== account.getDataValue('name')) {
			const existingName = await Account.findOne({ where: { name: username } });
			if (existingName) {
				return player.call('Client:Notify', ['Acest nume este deja utilizat.', 'error']);
			}
		}

		// Hash password
		const hashedPassword = bcrypt.hashSync(password, 10);

		// Update Account
		const newDiscordId = player.data.pendingDiscordId || account.getDataValue('discord_id');
		await account.update({
			name: username,
			password: hashedPassword,
			discord_id: newDiscordId
		});

		// Keep the live cache in sync so SavePlayerToDatabase doesn't overwrite these
		const cached = Players.get(parseInt(player.rgscId));
		if (cached) {
			cached.name = username;
			cached.password = hashedPassword;
			cached.discord_id = newDiscordId;
			Players.set(parseInt(player.rgscId), cached);
		}

		startSession(player, account);
	} catch (err) {
		console.error('[Auth] Register Error:', err);
		player.call('Client:Notify', ['Eroare la inregistrare.', 'error']);
	}
});

function startSession(player: PlayerMp, account: any) {
	player.setVariable('loggedIn', true);
	player.data.account = account;

	// Trigger client success flow
	// Client should: FadeOut -> Wait 5s -> Core:PlayerReady -> FadeIn
	player.call('Auth:Success');
}

mp.events.add('Core:PlayerReady', async (player: PlayerMp) => {
	const account = await Account.findOne({ where: { rgscid: player.rgscId } });
	if (!account) return;

	player.data.account = account;

	const data = account.get({ plain: true });
	const hasCompleteCharacter = !!(data.character && data.character.name && data.character.clothes);

	if (!hasCompleteCharacter) {
		player.dimension = player.id + 1000;
	} else {
		if (data.position) {
			player.position = new mp.Vector3(data.position.x, data.position.y, data.position.z + 0.2);
			player.heading = data.position.heading || 0;
		} else {
			player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
			player.heading = Config.InitialSpawn.heading;
		}

		player.dimension = 0;
	}

	player.alpha = 255;
});
