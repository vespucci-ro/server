import { Core } from '@/core';
import { Chat } from '@/chat';
import { ShopProduct } from '@/database/models/ShopProducts';
import { ShopPurchase } from '@/database/models/ShopPurchases';
import { ShopRedeemCode } from '@/database/models/ShopRedeemCodes';
import { OwnedVehicle } from '@/database/models/OwnedVehicles';
import { Account } from '@/database/models/Accounts';
import { Config } from '../../shared/config';
import { randomBytes } from 'crypto';

const CLASS_LABELS: Record<string, string> = {
	vc_pack: 'Pachete VC',
	custom_vehicle: 'Masini Custom',
	vip_grade: 'Grade VIP',
	custom_house: 'Case Custom'
};

const DEFAULT_PRODUCTS = [

] as any[];

function normalizeProduct(product: any) {
	return {
		id: Number(product.id),
		externalId: String(product.externalId || ''),
		title: String(product.title || ''),
		description: String(product.description || ''),
		details: product.details != null ? String(product.details) : '',
		class: String(product.class || ''),
		vcPrice: Number(product.vcPrice || 0),
		image: String(product.image || ''),
		colors: product.colors || { primary: '#ff3251', secondary: '#11131a', accent: '#ffffff' },
		payload: product.payload || {},
		sortOrder: Number(product.sortOrder || 0)
	};
}

function maskRedeemCode(code: string) {
	const normalized = String(code || '').trim().toUpperCase();
	if (normalized.length <= 4) return normalized;
	return `${normalized.slice(0, 3)}****${normalized.slice(-3)}`;
}

async function getPlayerTransactions(player: PlayerMp) {
	const rgscId = Number(player.rgscId || 0);
	if (!rgscId) return [];

	const [purchaseRows, redeemRows] = await Promise.all([
		ShopPurchase.findAll({
			where: { buyerRgscId: rgscId },
			order: [['created_at', 'DESC']],
			limit: 100
		}),
		ShopRedeemCode.findAll({
			where: { usedByRgscId: rgscId },
			order: [['usedAt', 'DESC'], ['updated_at', 'DESC']],
			limit: 100
		})
	]);

	const purchaseTransactions = purchaseRows.map((row: any) => {
		const data = row.toJSON();
		const meta = data.meta || {};
		const isKickback = data.productClass === 'referral_kickback';
		return {
			id: `buy-${data.id}`,
			type: isKickback ? 'kickback' : 'purchase',
			title: isKickback ? 'Bonus Referral' : String(meta.title || 'Shop purchase'),
			description: isKickback ? 'Bonus 10% din achizitie' : String(meta.externalId || data.productClass || ''),
			vcChange: isKickback ? Math.abs(Number(data.vcPrice || 0)) : -Math.abs(Number(data.vcPrice || 0)),
			status: String(data.status || 'completed'),
			createdAt: data.created_at || data.createdAt || null
		};
	});

	const redeemTransactions = redeemRows.map((row: any) => {
		const data = row.toJSON();
		return {
			id: `redeem-${data.id}`,
			type: 'redeem',
			title: 'VC Redeem',
			description: `Cod ${maskRedeemCode(String(data.code || ''))}`,
			vcChange: Math.abs(Number(data.vcValue || 0)),
			status: 'completed',
			createdAt: data.usedAt || data.updated_at || data.updatedAt || data.created_at || data.createdAt || null
		};
	});

	return [...purchaseTransactions, ...redeemTransactions]
		.sort((a, b) => new Date(String(b.createdAt || 0)).getTime() - new Date(String(a.createdAt || 0)).getTime())
		.slice(0, 120);
}

async function ensureDefaultProducts() {
	for (const product of DEFAULT_PRODUCTS) {
		await ShopProduct.findOrCreate({
			where: { externalId: product.externalId },
			defaults: {
				...product,
				isActive: true
			}
		});
	}
}

function buildClassList(products: any[]) {
	const classes = new Map<string, number>();

	for (const product of products) {
		const classId = String(product.class || '').trim();
		if (!classId) continue;
		classes.set(classId, (classes.get(classId) || 0) + 1);
	}

	return Array.from(classes.entries()).map(([id, count]) => ({
		id,
		label: CLASS_LABELS[id] || id,
		count
	}));
}

function ensureVc(playerData: any) {
	if (typeof playerData.vc !== 'number' || !Number.isFinite(playerData.vc)) {
		playerData.vc = 0;
	}
}

function normalizeRedeemCode(rawCode: string) {
	return String(rawCode || '')
		.trim()
		.toUpperCase()
		.replace(/\s+/g, '')
		.replace(/[^A-Z0-9-]/g, '');
}

function generateVcCodeToken() {
	return randomBytes(4).toString('hex').toUpperCase();
}

async function onBuyHandler(player: PlayerMp, playerData: any, product: any) {
	const normalizedClass = String(product.class || '').toLowerCase();
	const payload = product.payload || {};

	switch (normalizedClass) {
		case 'vc_pack': {
			const vcAmount = Number(payload.vcAmount || 0);
			if (vcAmount > 0) {
				playerData.vc += vcAmount;
			}
			break;
		}
		case 'custom_vehicle': {
			const vehicleModel = String(payload.vehicleModel || payload.model || '').trim();
			const vehicleName = String(product.title || vehicleModel || 'Unknown Vehicle');
			const vehicleSeats = Number(payload.seats || 4);
			const vehicleTrunk = Number(payload.trunk || 50);
			const rawType = String(payload.type || 'car').trim().toLowerCase();
			const vehicleType = rawType === 'trailer' ? 'trailers' : rawType;

			if (!vehicleModel) {
				console.error('[SHOP] custom_vehicle purchase has no model in payload');
				break;
			}

			// Generate a unique plate (VSP prefix + random 4 digits)
			let plate = `VSP${Math.floor(1000 + Math.random() * 9000)}`;
			while (await OwnedVehicle.findOne({ where: { plate } })) {
				plate = `VSP${Math.floor(1000 + Math.random() * 9000)}`;
				await new Promise(resolve => setTimeout(resolve, 100));
			}

			await OwnedVehicle.create({
				model: vehicleModel,
				name: vehicleName,
				ownerRgscId: Number(player.rgscId),
				seats: vehicleSeats,
				trunk: vehicleTrunk,
				type: vehicleType,
				plate,
				owner: 0,
				parked: true,
				vehPrice: Number(payload.vehPrice || product.vcPrice || 0),
				canSell: Config.Tax.shopVehiclesCanSell,
				vehicleTag: 'SHOP'
			});

			// Notify the player
			if (player.call) {
				player.call('Notifications:Show', ['success', 'Magazin VC', `Ai primit vehiculul ${vehicleName}! Verifica garajul.`]);
				player.call('Garage:RefreshAfterPurchase');
			}

			console.log(`[SHOP] Player ${player.name} (rgscId: ${player.rgscId}) purchased custom_vehicle: ${vehicleName} (${vehicleModel}), plate: ${plate}`);
			break;
		}
		case 'vip_grade': {
			const vipGrade = String(payload.vipGrade || '').toLowerCase().trim();
			const days = Number(payload.days || 30);

			// Validate against known VIP tiers from config
			const validTiers = ['silver', 'gold', 'diamond'];
			if (!validTiers.includes(vipGrade)) {
				console.error(`[SHOP] Invalid VIP grade: ${vipGrade}`);
				if (player.call) {
					player.call('Notifications:Show', ['error', 'Magazin VC', `Grad VIP invalid: ${vipGrade}`]);
				}
				break;
			}

			// Calculate expiration timestamp
			const durationMs = days * 24 * 60 * 60 * 1000;
			const currentVip = playerData.vip || { vipType: null, vipDuration: 0 };

			let newExpiration: number;
			if (currentVip.vipType === vipGrade && currentVip.vipDuration > Date.now()) {
				// Same tier — extend duration
				newExpiration = currentVip.vipDuration + durationMs;
			} else {
				// New tier or expired — set fresh
				newExpiration = Date.now() + durationMs;
			}

			playerData.vip = {
				vipType: vipGrade,
				vipDuration: newExpiration
			};

			await Core.SavePlayer(player, playerData);
			await Core.SavePlayerToDatabase(player);

			const expiresDate = new Date(newExpiration).toLocaleDateString('ro-RO');
			if (player.call) {
				player.call('Notifications:Show', ['success', 'VIP', `Ai activat VIP ${vipGrade.toUpperCase()} pana la ${expiresDate}!`]);
			}

			console.log(`[SHOP] Player ${player.name} (rgscId: ${player.rgscId}) purchased VIP ${vipGrade} for ${days} days, expires: ${expiresDate}`);
			break;
		}
		case 'custom_house': {
			// Place your custom house entitlement logic here.
			break;
		}
		default: {
			// Fallback for any new product.class values.
			break;
		}
	}

	if (mp.events && typeof (mp.events as any).call === 'function') {
		mp.events.call('Shop:OnBuy', player, JSON.stringify(normalizeProduct(product)), JSON.stringify(payload));
	}
}

mp.events.addProc('Shop:GetData', async (player: PlayerMp) => {
	try {
		const playerData = await Core.GetPlayerData(player);
		if (!playerData) {
			return { success: false, message: 'Player data not found' };
		}

		ensureVc(playerData);

		const productsRaw = await ShopProduct.findAll({
			where: { isActive: true },
			order: [['sortOrder', 'ASC'], ['id', 'ASC']]
		});
		const products = productsRaw.map((entry: any) => normalizeProduct(entry.toJSON()));
		const classes = buildClassList(products);
		const transactions = await getPlayerTransactions(player);

		return {
			success: true,
			vc: playerData.vc,
			classes,
			products,
			transactions
		};
	} catch (error) {
		console.error('[SHOP] Shop:GetData failed:', error);
		return { success: false, message: 'Failed to load shop data' };
	}
});

mp.events.addProc('Shop:BuyProduct', async (player: PlayerMp, productId: number) => {
	try {
		const id = Number(productId || 0);
		if (!id) {
			return { success: false, message: 'Invalid product id' };
		}

		const playerData = await Core.GetPlayerData(player);
		if (!playerData) {
			return { success: false, message: 'Player data not found' };
		}

		ensureVc(playerData);

		const productRow: any = await ShopProduct.findOne({ where: { id, isActive: true } });
		if (!productRow) {
			return { success: false, message: 'Product not found' };
		}

		const product = normalizeProduct(productRow.toJSON());
		if (playerData.vc < product.vcPrice) {
			return {
				success: false,
				message: 'Nu ai destul VC pentru aceasta achizitie.',
				vc: playerData.vc
			};
		}

		playerData.vc -= product.vcPrice;
		await onBuyHandler(player, playerData, product);

		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		await ShopPurchase.create({
			buyerRgscId: Number(player.rgscId),
			buyerAccountId: Number(playerData.id || 0) || null,
			productId: product.id,
			productClass: product.class,
			vcPrice: product.vcPrice,
			status: 'completed',
			meta: {
				externalId: product.externalId,
				title: product.title,
				payload: product.payload || {}
			}
		});

		// 10% Referral Kickback
		if (playerData.referredBy) {
			const kickback = Math.floor(product.vcPrice * 0.10);
			if (kickback > 0) {
				try {
					const refAcc: any = await Account.findOne({ where: { id: playerData.referredBy } });
					if (refAcc) {
						// Update DB directly
						refAcc.vc = (refAcc.vc || 0) + kickback;
						await refAcc.save();

						// Also update memory if player is online
						const onlineTarget = mp.players.toArray().find(p => Number(p.rgscId) === Number(refAcc.rgscid));
						if (onlineTarget) {
							const refData = await Core.GetPlayerData(onlineTarget);
							if (refData) {
								refData.vc = (refData.vc || 0) + kickback;
								await Core.SavePlayer(onlineTarget, refData);
							}
						}

						await ShopPurchase.create({
							buyerRgscId: Number(refAcc.rgscid),
							buyerAccountId: Number(refAcc.id),
							productId: 0,
							productClass: 'referral_kickback',
							vcPrice: kickback,
							status: 'completed',
							meta: {
								title: 'Bonus Referral',
								triggerer: playerData.id
							}
						});
					}
				} catch (e) {
					console.error('[SHOP] Referral kickback error:', e);
				}
			}
		}

		return {
			success: true,
			message: `Ai cumparat ${product.title}.`,
			vc: playerData.vc,
			product
		};
	} catch (error) {
		console.error('[SHOP] Shop:BuyProduct failed:', error);
		return { success: false, message: 'Purchase failed' };
	}
});

mp.events.addProc('Shop:RedeemCode', async (player: PlayerMp, inputCode: string) => {
	try {
		const code = normalizeRedeemCode(inputCode);
		if (!code || code.length < 6) {
			return { success: false, message: 'Cod invalid.' };
		}

		const playerData = await Core.GetPlayerData(player);
		if (!playerData) {
			return { success: false, message: 'Player data not found' };
		}

		ensureVc(playerData);

		const codeRow: any = await ShopRedeemCode.findOne({ where: { code, isActive: true } });
		if (!codeRow) {
			return { success: false, message: 'Codul nu exista sau este inactiv.' };
		}

		const codeData = codeRow.toJSON();
		if (codeData.usedByRgscId) {
			return { success: false, message: 'Cod deja folosit.' };
		}

		const value = Number(codeData.vcValue || 0);
		if (value <= 0) {
			return { success: false, message: 'Codul nu are o valoare valida.' };
		}

		playerData.vc += value;

		await codeRow.update({
			usedByRgscId: Number(player.rgscId),
			usedAt: new Date(),
			isActive: false
		});

		await Core.SavePlayer(player, playerData);
		await Core.SavePlayerToDatabase(player);

		return {
			success: true,
			message: `Ai redeem-uit ${value} VC.`,
			vc: playerData.vc,
			value
		};
	} catch (error) {
		console.error('[SHOP] Shop:RedeemCode failed:', error);
		return { success: false, message: 'Redeem failed' };
	}
});

mp.events.addProc('Shop:AdminUpsertProduct', async (player: PlayerMp, payloadJson: string) => {
	try {
		const myData = await Core.GetPlayerData(player);
		if (!myData || Number(myData.admin || 0) < 6) {
			return { success: false, message: 'No permission' };
		}

		const payload = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
		const externalId = String(payload.externalId || '').trim();
		if (!externalId) {
			return { success: false, message: 'externalId is required' };
		}

		const upsertData = {
			title: String(payload.title || ''),
			description: String(payload.description || ''),
			class: String(payload.class || ''),
			vcPrice: Number(payload.vcPrice || 0),
			image: String(payload.image || ''),
			colors: payload.colors || { primary: '#ff3251', secondary: '#11131a', accent: '#ffffff' },
			payload: payload.payload || {},
			isActive: payload.isActive !== false,
			sortOrder: Number(payload.sortOrder || 0)
		};

		const [product, created] = await ShopProduct.findOrCreate({
			where: { externalId },
			defaults: { ...upsertData, externalId }
		});

		if (!created) {
			await (product as any).update(upsertData);
		}

		return { success: true, created };
	} catch (error) {
		console.error('[SHOP] Shop:AdminUpsertProduct failed:', error);
		return { success: false, message: 'Upsert failed' };
	}
});

Chat.RegisterCommand('genvc', async (player: PlayerMp, args: string[]) => {
	const playerData = await Core.GetPlayerData(player);
	if (!playerData || Number(playerData.admin || 0) < 6) {
		Chat.SendMessageToPlayer(player, 'Nu ai acces la aceasta comanda.', 'error');
		return;
	}

	const value = Number(args[0] || 0);
	if (!Number.isFinite(value) || value <= 0) {
		Chat.SendMessageToPlayer(player, 'Usage: /genvc [suma]', 'error');
		return;
	}

	let code = '';
	for (let attempts = 0; attempts < 10; attempts++) {
		code = `VC-${generateVcCodeToken()}`;
		const existing = await ShopRedeemCode.findOne({ where: { code } });
		if (!existing) break;
		code = '';
	}

	if (!code) {
		Chat.SendMessageToPlayer(player, 'Nu am putut genera cod unic. Reincearca.', 'error');
		return;
	}

	await ShopRedeemCode.create({
		code,
		vcValue: Math.floor(value),
		createdByRgscId: Number(player.rgscId),
		isActive: true
	});

	Chat.SendMessageToPlayer(player, `Cod generat: ${code} (${Math.floor(value)} VC)`, 'system');
}, 0);

void ensureDefaultProducts();
