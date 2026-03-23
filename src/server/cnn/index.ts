import { Core } from '../core';
import { PhoneSettings } from '../database/models/PhoneSettings';

// CNN Ad Configuration
const CNN_AD_PRICE_PER_WORD = 75; // $75 per word
const CNN_AD_MIN_WORDS = 3;
const CNN_AD_MAX_WORDS = 50; // 200 chars / ~4 chars per word
const CNN_AD_COOLDOWN = 60000; // 60 seconds cooldown

// Track last ad publish time per player
const playerAdCooldowns = new Map<number, number>();

// Handle CNN Ad Publishing
mp.events.add('server:cnn:publishAd', async (player: PlayerMp, type: string, content: string, wordCount: number) => {
	try {
		// Validate player
		if (!player || !mp.players.exists(player)) {
			return;
		}

		// Check cooldown
		const now = Date.now();
		const lastAdTime = playerAdCooldowns.get(player.id);
		if (lastAdTime) {
			const timePassed = now - lastAdTime;
			if (timePassed < CNN_AD_COOLDOWN) {
				const remainingSeconds = Math.ceil((CNN_AD_COOLDOWN - timePassed) / 1000);
				player.call('Client:Notification:Add', [
					'error',
					'Cooldown activ',
					`Trebuie sa astepti ${remainingSeconds} secunde inainte de a publica un alt anunt.`
				]);
				return;
			}
		}

		const playerData = await Core.GetPlayerData(player);
		if (!playerData) {
			player.call('Client:Notification:Add', ['error', 'Eroare', 'Nu s-au putut incarca datele tale.']);
			return;
		}

		// Validate word count
		if (wordCount < CNN_AD_MIN_WORDS) {
			player.call('Client:Notification:Add', ['error', 'Eroare', `Anuntul trebuie sa contina minim ${CNN_AD_MIN_WORDS} cuvinte.`]);
			return;
		}

		if (wordCount > CNN_AD_MAX_WORDS) {
			player.call('Client:Notification:Add', ['error', 'Eroare', `Anuntul trebuie sa contina maxim ${CNN_AD_MAX_WORDS} cuvinte.`]);
			return;
		}

		// Calculate price
		const totalPrice = wordCount * CNN_AD_PRICE_PER_WORD;

		// Ensure money object exists
		if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

		// Check if player has enough money
		if (playerData.money.cash < totalPrice) {
			player.call('Client:Notification:Add', [
				'error',
				'Fonduri insuficiente',
				`Ai nevoie de $${totalPrice.toLocaleString()} pentru a publica acest anunt (${wordCount} cuvinte x $${CNN_AD_PRICE_PER_WORD}).`
			]);
			return;
		}

		// Get player's phone number
		let phoneNumber = '000-000';
		const phoneSettings = await PhoneSettings.findOne({ where: { ownerId: playerData.id } });
		if (phoneSettings) {
			phoneNumber = (phoneSettings as any).phoneNumber;
		}

		// Get player name parts
		const playerName = playerData.character.name || 'Unknown';
		const playerSurname = playerData.character.surname || 'Player';

		// Deduct money
		playerData.money.cash -= totalPrice;
		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		// Set cooldown
		playerAdCooldowns.set(player.id, now);

		// Broadcast ad to all players
		mp.players.call('client:cnn:addAd', [type, content, phoneNumber, playerName, playerSurname]);

		// Send success notification to publisher
		player.call('Client:Notification:Add', [
			'success',
			'Anunt publicat',
			`Anuntul tau a fost publicat! Cost: $${totalPrice.toLocaleString()}`
		]);

		// Log the ad publication
		console.log(`[CNN AD] ${playerData.character.name} ${playerData.character.surname} (${player.id}) published ad: "${content}" for $${totalPrice}`);
	} catch (error) {
		console.error('[CNN AD] Error publishing ad:', error);
		player.call('Client:Notification:Add', ['error', 'Eroare', 'A aparut o eroare la publicarea anuntului.']);
	}
});



// Admin command to check ad pricing
mp.events.addCommand('adprice', (player: PlayerMp, words: string) => {
	try {
		if (!player || !mp.players.exists(player)) {
			return;
		}

		const wordCount = parseInt(words) || 10;
		const price = wordCount * CNN_AD_PRICE_PER_WORD;

		player.outputChatBox(`CNN Ad Pricing: ${wordCount} words = $${price.toLocaleString()} ($${CNN_AD_PRICE_PER_WORD}/word)`);
	} catch (error) {
		console.error('[CNN AD] Error calculating ad price:', error);
	}
});

console.log('[CNN AD] System initialized - Price per word: $' + CNN_AD_PRICE_PER_WORD);
