import { BlipManager } from '../miscs/blipmanager';
import { NUI } from '../nui/browser';
import { NPC, Vector4 } from '../miscs/talktonpc';

interface VehicleShopMp {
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
	private currentShop: VehicleShopMp | null = null;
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

		// VehicleShop:Close event from NUI
		mp.events.add('VehicleShop:Close', () => {
			this.closeMenu();
		});

		mp.events.add('VehicleShop:Refresh', () => {
			this.requestShops();
		});

		mp.events.add('VehicleShop:TestDriveStarted', (duration: number) => this.startTestDrive(duration));
		mp.events.add('VehicleShop:TestDriveEnded', () => this.endTestDrive());
	}

	private async requestShops() {
		try {
			const shopsJson = (await mp.events.callRemoteProc('VehicleShop:GetShops')) as string;
			const shops = JSON.parse(shopsJson);
			this.loadShops(shops);
		} catch (error) {
			mp.console.logError('Failed to fetch vehicle shops: ' + error);
		}
	}

	private loadShops(shops: VehicleShopMp[]) {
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
				'VEHICLESHOP',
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
			if (npc.tag === 'VEHICLESHOP') {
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

	private async openMenu(shop: VehicleShopMp) {
		this.currentShop = shop;

		// Get player money from server
		try {
			const moneyJson = await mp.events.callRemoteProc('VehicleShop:GetPlayerMoney');
			const money = JSON.parse(moneyJson);

			// Get player admin level
			const adminLevel = await mp.events.callRemoteProc('VehicleShop:GetPlayerAdminLevel');

			// Send shop data and money to Vue component
			NUI.call('VehicleCatalog:SetData', JSON.stringify(shop));
			NUI.call('VehicleCatalog:SetMoney', money.cash, money.bank);
			NUI.call('VehicleCatalog:SetAdminLevel', adminLevel);
			NUI.call('VehicleCatalog:Show');
			NUI.SetFocus(true, true);
		} catch (error) {
			mp.console.logError('Failed to get player money: ' + error);
		}
	}

	private closeMenu() {
		NUI.SetFocus(false, false);
		NUI.call('VehicleCatalog:Hide');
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
		mp.events.callRemote('VehicleShop:EndTestDrive');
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
const vehicleShop = new VehicleShop();

// Event handler for vehicle purchase from NUI
mp.events.add('VehicleShop:BuyVehicle', (vehicleJson: string, paymentMethod: string) => {
	const vehData = JSON.parse(vehicleJson);
	const shopName = vehicleShop.getCurrentShopName();
	mp.events.callRemote('VehicleShop:BuyVehicle', JSON.stringify(vehData), paymentMethod, shopName || "Unknown Shop");
});

// Event handler for test drive request from NUI
mp.events.add('VehicleShop:TestDriveRequest', (model: string) => {
	const shopId = vehicleShop.getCurrentShopId();
	if (!shopId) {
		mp.console.logError('TestDriveRequest missing shop id');
		return;
	}
	mp.events.callRemote('VehicleShop:StartTestDrive', shopId, model);
});

// Event handler for admin save/delete from NUI
mp.events.add('VehicleShop:AdminSaveVehicle', (dataJson: string) => {
	mp.events.callRemote('VehicleShop:AdminSaveVehicle', dataJson);
});

mp.events.add('VehicleShop:AdminDeleteVehicle', (dataJson: string) => {
	mp.events.callRemote('VehicleShop:AdminDeleteVehicle', dataJson);
});
