import { BlipManager } from '../miscs/blipmanager';
import { NUI } from '../nui/browser';
import { NPC, Vector4 } from '../miscs/talktonpc';

interface VipVehicleShopMp {
	id: number;
	name: string;
	position: { x: number; y: number; z: number; heading?: number };
	vehicle_position: { x: number; y: number; z: number; heading: number };
	categories: string[];
	vehicles: any[];
	blipSprite: number;
	blipScale: number;
	blipColor: number;
}

export class VehicleShop {
	private blipManager: BlipManager;
	private currentShop: VipVehicleShopMp | null = null;
	private previewVehicle: VehicleMp | null = null;
	private previewCamera: any | null = null;
	private previewHeading = 0;
	private previewPosition: { x: number; y: number; z: number; heading: number } | null = null;
	private handlingStatsCache = new Map<string, { maxSpeed: number; acceleration: number; handling: number }>();
	public getCurrentShopId(): number | null {
		return this.currentShop ? this.currentShop.id : null;
	}

	public getCurrentShopName(): string | null {
		return this.currentShop ? this.currentShop.name : null;
	}

	// Test Drive
	private isTestDriving: boolean = false;

	constructor() {
		this.blipManager = new BlipManager();

		mp.events.add('Core:PlayerReady', () => {
			this.requestShops();
		});

		// VipVehicleShop:Close event from NUI
		mp.events.add('VipVehicleShop:Close', () => {
			this.closeMenu();
		});

		mp.events.add('VipVehicleShop:Refresh', () => {
			this.requestShops();
		});

		mp.events.add('VipVehicleShop:TestDriveStarted', (duration: number) => this.startTestDrive(duration));
		mp.events.add('VipVehicleShop:TestDriveEnded', () => this.endTestDrive());
	}

	private async requestShops() {
		try {
			const shopsJson = (await mp.events.callRemoteProc('VipVehicleShop:GetShops')) as string;
			const shops = JSON.parse(shopsJson);
			this.loadShops(shops);
		} catch (error) {
			mp.console.logError('Failed to fetch vehicle shops: ' + error);
		}
	}

	private loadShops(shops: VipVehicleShopMp[]) {
		this.blipManager.clearBlips();
		this.clearShopNpcs();

		mp.console.logInfo(`Loaded ${shops.length} vehicle shops`);
		shops.forEach((shop) => {
			mp.console.logInfo(`Shop: ${shop.name} at (${shop.position.x}, ${shop.position.y}, ${shop.position.z})`);

			// Create blip for shop
			this.blipManager.createBlip(
				shop.name,
				new mp.Vector3(shop.position.x, shop.position.y, shop.position.z),
				shop.blipSprite,
				shop.blipColor,
				shop.blipScale,
				true
			);

			// Create NPC at shop position
			NPC.create(
				'Vanzator Auto',
				'cs_bankman',
				new Vector4(shop.position.x, shop.position.y, shop.position.z, shop.position.heading || 0),
				`Bine ai venit la ${shop.name}! Vrei sa vezi ce vehicule avem?`,
				'VIP_VEHICLESHOP',
				[
					{
						id: 1,
						text: 'Arata-mi vehiculele',
						callback: () => {
							this.openMenu(shop);
						}
					},
					{
						id: 2,
						text: 'Nu, multumesc',
						callback: () => {
							// Do nothing, just close the NPC dialog
						}
					}
				],
				'WORLD_HUMAN_CLIPBOARD'
			);
		});
	}

	private clearShopNpcs() {
		const remaining = [] as typeof NPC.list;
		for (const npc of NPC.list) {
			if (npc.tag === 'VIP_VEHICLESHOP') {
				if (npc.entity && mp.peds.exists(npc.entity)) {
					npc.entity.destroy();
				}
				continue;
			}
			remaining.push(npc);
		}
		NPC.list.length = 0;
		NPC.list.push(...remaining);
	}

	private async openMenu(shop: VipVehicleShopMp) {
		// Verify VIP status before opening
		try {
			const isVip = await mp.events.callRemoteProc('VipVehicleShop:CheckVip');
			if (!isVip) {
				mp.events.call('Notifications:Show', 'error', 'Eroare', 'Acest magazin este exclusiv pentru membrii VIP!');
				return;
			}
		} catch (e) {
			return;
		}

		try {
			const validationJson = await mp.events.callRemoteProc('VipVehicleShop:ValidateShopOpen', shop.id);
			const validation = JSON.parse(String(validationJson || '{}'));
			if (!validation.valid) {
				mp.events.call('Notifications:Show', 'error', 'Showroom VIP', validation.message || 'Showroom-ul VIP nu este configurat corect.');
				return;
			}
		} catch (error) {
			mp.console.logError('VipVehicleShop validation failed: ' + error);
			mp.events.call('Notifications:Show', 'error', 'Showroom VIP', 'Nu s-a putut valida showroom-ul VIP.');
			return;
		}

		const enrichedShop = this.enrichShopWithNativeStats(shop);
		this.currentShop = enrichedShop;

		// Get player money from server
		try {
			const moneyJson = await mp.events.callRemoteProc('VipVehicleShop:GetPlayerMoney');
			const money = JSON.parse(moneyJson);

			// Get player admin level
			const adminLevel = await mp.events.callRemoteProc('VipVehicleShop:GetPlayerAdminLevel');

			// Send shop data and money to Vue component
			NUI.call('VipVehicleCatalog:SetData', JSON.stringify(enrichedShop));
			NUI.call('VipVehicleCatalog:SetMoney', money.cash, money.bank);
			NUI.call('VipVehicleCatalog:SetAdminLevel', adminLevel);
			NUI.call('VipVehicleCatalog:Show');

			// Re-dispatch payload after show so the mounted CEF component always receives fresh data.
			setTimeout(() => {
				NUI.call('VipVehicleCatalog:SetData', JSON.stringify(enrichedShop));
				NUI.call('VipVehicleCatalog:SetMoney', money.cash, money.bank);
				NUI.call('VipVehicleCatalog:SetAdminLevel', adminLevel);
			}, 30);

			NUI.SetFocus(true, true);

			try {
				this.startPreviewSession(enrichedShop, enrichedShop.vehicles?.[0]?.model || '');
			} catch (previewError) {
				mp.console.logError('VipVehicleShop preview setup failed: ' + previewError);
			}
		} catch (error) {
			mp.console.logError('Failed to get player money: ' + error);
			this.stopPreviewSession();
		}
	}

	private closeMenu() {
		this.stopPreviewSession();
		NUI.SetFocus(false, false);
		NUI.call('VipVehicleCatalog:Hide');
	}

	private startPreviewSession(shop: VipVehicleShopMp, initialModel: string) {
		this.stopPreviewSession();

		if (!shop?.vehicle_position) {
			return;
		}

		const pos = shop.vehicle_position;
		const rawHeading = Number(pos.heading);
		const safeHeading = Number.isFinite(rawHeading) ? rawHeading : 0;

		this.previewPosition = {
			x: Number(pos.x),
			y: Number(pos.y),
			z: Number(pos.z),
			heading: safeHeading,
		};
		this.previewHeading = this.previewPosition.heading;

		const cameraAngle = this.previewHeading + 110;
		const radians = cameraAngle * Math.PI / 180;
		const camDistance = 7.5;
		const camHeight = 1.45;

		const camPos = new mp.Vector3(
			this.previewPosition.x + Math.cos(radians) * camDistance,
			this.previewPosition.y + Math.sin(radians) * camDistance,
			this.previewPosition.z + camHeight
		);

		this.previewCamera = mp.cameras.new('default', camPos, new mp.Vector3(0, 0, 0), 45);
		this.previewCamera.pointAtCoord(this.previewPosition.x, this.previewPosition.y, this.previewPosition.z + 0.45);
		this.previewCamera.setActive(true);
		mp.game.cam.renderScriptCams(true, true, 500, true, false);

		if (initialModel) {
			this.selectPreviewVehicle(initialModel);
		}
	}

	private stopPreviewSession() {
		this.destroyPreviewVehicle();

		if (this.previewCamera) {
			this.previewCamera.setActive(false);
			this.previewCamera.destroy();
			this.previewCamera = null;
			mp.game.cam.renderScriptCams(false, true, 350, true, false);
		}

		this.previewPosition = null;
	}

	private destroyPreviewVehicle() {
		if (this.previewVehicle && mp.vehicles.exists(this.previewVehicle)) {
			this.previewVehicle.destroy();
		}
		this.previewVehicle = null;
	}

	private hexToRgb(hex: string): [number, number, number] | null {
		if (!hex) return null;
		const normalized = hex.replace('#', '').trim();
		if (normalized.length !== 6) return null;
		const value = Number.parseInt(normalized, 16);
		if (Number.isNaN(value)) return null;
		return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
	}

	private getModelNativeStats(modelHash: number): { maxSpeed: number; acceleration: number; handling: number } {
		const vehicleGameAny = mp.game.vehicle as any;
		const estMaxSpeed = Number(vehicleGameAny.getVehicleModelEstimatedMaxSpeed?.(modelHash));
		const maxSpeedAlt = Number(vehicleGameAny.getVehicleModelMaxSpeed?.(modelHash));
		const acceleration = Number(vehicleGameAny.getVehicleModelAcceleration?.(modelHash));
		const maxTraction = Number(vehicleGameAny.getVehicleModelMaxTraction?.(modelHash));

		const speedMs = Number.isFinite(estMaxSpeed) && estMaxSpeed > 0
			? estMaxSpeed
			: (Number.isFinite(maxSpeedAlt) && maxSpeedAlt > 0 ? maxSpeedAlt : 50);

		return {
			maxSpeed: Math.max(80, Math.round(speedMs * 3.6)),
			acceleration: Number.isFinite(acceleration) && acceleration > 0 ? Number(acceleration.toFixed(3)) : 0.2,
			handling: Number.isFinite(maxTraction) && maxTraction > 0 ? Number(maxTraction.toFixed(3)) : 2.0,
		};
	}

	private getNativeStatsForModel(model: string): { maxSpeed: number; acceleration: number; handling: number } {
		const cacheKey = String(model || '').toLowerCase();
		if (this.handlingStatsCache.has(cacheKey)) {
			return this.handlingStatsCache.get(cacheKey)!;
		}

		const defaultStats = { maxSpeed: 180, acceleration: 0.2, handling: 2.0 };
		if (!model) return defaultStats;

		try {
			const hash = mp.game.joaat(model);
			const modelStats = this.getModelNativeStats(hash);
			this.handlingStatsCache.set(cacheKey, modelStats);
			return modelStats;
		} catch {
			return defaultStats;
		}
	}

	private enrichShopWithNativeStats(shop: VipVehicleShopMp): VipVehicleShopMp {
		const vehicles = Array.isArray(shop?.vehicles) ? shop.vehicles : [];
		const enrichedVehicles = [] as any[];

		for (const vehicle of vehicles) {
			const model = String(vehicle?.model || vehicle?.name || '');
			if (!model) {
				enrichedVehicles.push(vehicle);
				continue;
			}

			const stats = this.getNativeStatsForModel(model);
			enrichedVehicles.push({
				...vehicle,
				speed: stats.maxSpeed,
				maxSpeed: stats.maxSpeed,
				acc: stats.acceleration,
				acceleration: stats.acceleration,
				handling: stats.handling,
				roadGrip: stats.handling,
			});
		}

		return {
			...shop,
			vehicles: enrichedVehicles,
		};
	}

	public selectPreviewVehicle(model: string) {
		if (!this.previewPosition || !model) return;

		this.destroyPreviewVehicle();

		const hash = mp.game.joaat(model);
		const pos = this.previewPosition;
		const spawned = mp.vehicles.new(hash, new mp.Vector3(pos.x, pos.y, pos.z), {
			heading: this.previewHeading,
			dimension: mp.players.local.dimension,
			engine: false,
			locked: true,
		});

		if (!spawned || !mp.vehicles.exists(spawned)) {
			return;
		}

		spawned.freezePosition(true);
		spawned.setInvincible(true);
		spawned.setDirtLevel(0);
		this.previewVehicle = spawned;
	}

	public rotatePreview(delta: number) {
		if (!this.previewVehicle || !mp.vehicles.exists(this.previewVehicle)) return;
		const deltaHeading = Number(delta || 0);
		if (!Number.isFinite(deltaHeading)) return;
		this.previewHeading = (this.previewHeading + deltaHeading + 360) % 360;
		this.previewVehicle.setHeading(this.previewHeading);
	}

	public setPreviewColor(hex: string) {
		if (!this.previewVehicle || !mp.vehicles.exists(this.previewVehicle)) return;
		const rgb = this.hexToRgb(String(hex || ''));
		if (!rgb) return;
		this.previewVehicle.setCustomPrimaryColour(rgb[0], rgb[1], rgb[2]);
		this.previewVehicle.setCustomSecondaryColour(rgb[0], rgb[1], rgb[2]);
	}

	private startTestDrive(duration: number) {
		this.isTestDriving = true;
		this.closeMenu();

		// Show Timer
		NUI.call('TestDrive:Start', duration);

		// Listen for exit
		mp.events.add('playerLeaveVehicle', this.onTestDriveExit);
	}

	private onTestDriveExit = () => {
		if (!this.isTestDriving) return;
		mp.events.callRemote('VipVehicleShop:EndTestDrive');
	};

	private endTestDrive() {
		this.isTestDriving = false;
		NUI.call('TestDrive:Stop');
		mp.events.remove('playerLeaveVehicle', this.onTestDriveExit);

		// Re-open menu after test drive if we have a current shop
		if (this.currentShop) {
			setTimeout(() => {
				if (this.currentShop) {
					this.openMenu(this.currentShop);
				}
			}, 500);
		}
	}
}

// Initialize the VehicleShop system
const vipVehicleShop = new VehicleShop();

// Event handler for vehicle purchase from NUI
mp.events.add('VipVehicleShop:BuyVehicle', (vehicleJson: string, paymentMethod: string) => {
	const vehData = JSON.parse(vehicleJson);
	const shopName = vipVehicleShop.getCurrentShopName();
	mp.events.callRemote('VipVehicleShop:BuyVehicle', JSON.stringify(vehData), paymentMethod, shopName || "Unknown Shop");
});

// Event handler for test drive request from NUI
mp.events.add('VipVehicleShop:TestDriveRequest', (model: string) => {
	const shopId = vipVehicleShop.getCurrentShopId();
	if (!shopId) {
		mp.console.logError('TestDriveRequest missing shop id');
		return;
	}
	mp.events.callRemote('VipVehicleShop:StartTestDrive', shopId, model);
});

// Event handler for admin save/delete from NUI
mp.events.add('VipVehicleShop:AdminSaveVehicle', (dataJson: string) => {
	mp.events.callRemote('VipVehicleShop:AdminSaveVehicle', dataJson);
});

mp.events.add('VipVehicleShop:AdminDeleteVehicle', (dataJson: string) => {
	mp.events.callRemote('VipVehicleShop:AdminDeleteVehicle', dataJson);
});

mp.events.add('VipVehicleShop:SelectVehicle', (model: string) => {
	vipVehicleShop.selectPreviewVehicle(String(model || ''));
});

mp.events.add('VipVehicleShop:SelectColor', (hex: string) => {
	vipVehicleShop.setPreviewColor(String(hex || ''));
});

mp.events.add('VipVehicleShop:RotatePreview', (delta: number) => {
	vipVehicleShop.rotatePreview(Number(delta || 0));
});
