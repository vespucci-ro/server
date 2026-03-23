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

		this.currentShop = shop;

		// Get player money from server
		try {
			const moneyJson = await mp.events.callRemoteProc('VipVehicleShop:GetPlayerMoney');
			const money = JSON.parse(moneyJson);

			// Get player admin level
			const adminLevel = await mp.events.callRemoteProc('VipVehicleShop:GetPlayerAdminLevel');

			// Send shop data and money to Vue component
			NUI.call('VipVehicleCatalog:SetData', JSON.stringify(shop));
			NUI.call('VipVehicleCatalog:SetMoney', money.cash, money.bank);
			NUI.call('VipVehicleCatalog:SetAdminLevel', adminLevel);
			NUI.call('VipVehicleCatalog:Show');
			NUI.SetFocus(true, true);
		} catch (error) {
			mp.console.logError('Failed to get player money: ' + error);
		}
	}

	private closeMenu() {
		NUI.SetFocus(false, false);
		NUI.call('VipVehicleCatalog:Hide');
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
