import { TextUI } from '@/nui/textui';
import { NUI } from '../nui/browser';
import { blipManager } from '../index';
import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';


declare interface Vector3Mp {
	x: number;
	y: number;
	z: number;
}
declare interface BlipMp {
	destroy(): void;
}

export class GarageManagerClient {
	private garages: Map<number, any> = new Map();
	private blips: Map<number, BlipMp> = new Map();
	private currentGarageId: number | null = null; // Track current garage

	constructor() {
		mp.events.add('Garage:UpdateGarages', (json: string) => this.updateGarages(json));

		// Admin
		mp.events.add('GarageAdmin:Open', (json: string) => {
			NUI.SetFocus(true, true);
			NUI.call('GarageAdmin:Open', json);
		});
		mp.events.add('GarageAdmin:Close', () => {
			NUI.SetFocus(false, false);
		});
		mp.events.add('GarageAdmin:RequestPos', (field: string) => {
			mp.console.logInfo(`Client: GarageAdmin:RequestPos called for ${field}`);
			mp.events.callRemote('GarageAdmin:RequestPos', field);
		});
		mp.events.add('GarageAdmin:ReceivePos', (field: string, x: number, y: number, z: number, h: number) => {
			mp.gui.chat.push(`Client: GarageAdmin:ReceivePos: ${field}, ${x}, ${y}, ${z}`);
			NUI.call('setGarageEditingPos', field, x, y, z, h);
		});
		mp.events.add('GarageAdmin:SaveGarage', (json: string) => {
			mp.events.callRemote('GarageAdmin:SaveGarage', json);
		});
		mp.events.add('GarageAdmin:DeleteGarage', (id: number) => {
			mp.events.callRemote('GarageAdmin:DeleteGarage', id);
		});

		// Garage Interaction
		mp.events.add('Garage:Open', (data: string, maxSlots: number) => {
			NUI.SetFocus(true, true);
			NUI.call('Garage:Open', data, maxSlots || 5);
		});
		mp.events.add('Garage:Close', () => {
			NUI.SetFocus(false, false);
			this.currentGarageId = null; // Clear on close
		});
		mp.events.add('Garage:SpawnVehicle', (vehicleId: any) => {
			mp.events.callRemote('Garage:SpawnVehicle', vehicleId);
		});
		mp.events.add('Garage:StoreVehicle', (vehicleId: any) => {
			mp.events.callRemote('Garage:StoreVehicle', vehicleId);
		});
		mp.events.add('Garage:RequestStoreVehicle', (vehicleId: any) => {
			mp.events.callRemote('Garage:RequestStoreVehicle', vehicleId);
		});
		mp.events.add('Garage:ConfirmRemotePark', (vehicleId: any) => {
			mp.events.callRemote('Garage:ConfirmRemotePark', vehicleId);
		});
		mp.events.add('Garage:ShowRemoteParkModal', (vehicleId: number, cost: number) => {
			NUI.call('Garage:ShowRemoteParkModal', vehicleId, cost);
		});
		mp.events.add('Garage:ConfirmEmergencyRefuel', (vehicleId: any, action: string) => {
			mp.events.callRemote('Garage:ConfirmEmergencyRefuel', vehicleId, action);
		});
		mp.events.add('Garage:ShowEmergencyRefuelModal', (vehicleId: number, cost: number, action: string) => {
			NUI.call('Garage:ShowEmergencyRefuelModal', vehicleId, cost, action);
		});
		mp.events.add('Garage:QuickSell', (vehicleId: number) => {
			mp.events.callRemote('Garage:QuickSell', vehicleId);
		});
		mp.events.add('Garage:ToggleFavorite', (vehicleId: number) => {
			mp.events.callRemote('Garage:ToggleFavorite', vehicleId);
		});
		mp.events.add('Garage:UpdateVehicleState', (vehicleId: any, spawned: boolean) => {
			NUI.call('updateVehicleState', vehicleId, spawned);
		});
		mp.events.add('Garage:FavoriteToggled', (vehicleId: number, isFavorite: boolean) => {
			NUI.call('Garage:FavoriteToggled', vehicleId, isFavorite);
		});

		// Refresh garage after vehicle purchase
		mp.events.add('Garage:RefreshAfterPurchase', () => {
			// If garage is currently open and we know which one, refresh it
			if (this.currentGarageId !== null) {
				mp.events.callRemote('Garage:Refresh', this.currentGarageId);
			}
		});

		// Keybind
		Keybinds.register('Deschide Garaj', true, () => this.onInteract(), Key.E, true)

		// TextUI
		setInterval(() => this.checkProximity(), 1);

		// Render markers
		mp.events.add('render', () => this.renderMarkers());

		// Initial fetch
		mp.events.callRemoteProc('Garage:GetGarages').then((data: string) => {
			this.updateGarages(data);
		});
	}

	private renderMarkers() {
		for (const garage of this.garages.values()) {
			mp.game.graphics.drawMarker(
				2,
				garage.position.x,
				garage.position.y,
				garage.position.z,
				0, 0, 0, 180, 0, 0, 0.3, 0.3, 0.3,
				255, 50, 81, 200,
				true, false, 2, false, null, null, false
			);
		}
	}

	private updateGarages(json: string) {
		const list = JSON.parse(json);
		// Clear existing
		this.blips.forEach((b: any) => blipManager.removeBlip(b));
		this.blips.clear();
		this.garages.clear();

		list.forEach((g: any) => {
			this.garages.set(g.id, g);

			// Create Blip using BlipManager
			blipManager.createBlip(
				g.name,
				new mp.Vector3(g.position.x, g.position.y, g.position.z),
				g.blipSprite || 357,
				g.blipColor || 0,
				g.blipScale || 1.0,
				true
			);
			// Note: Not tracking individual blips anymore since BlipManager handles them
		});
	}

	private checkProximity() {
		const playerPos = mp.players.local.position;
		let nearGarage = false as any;

		for (const garage of this.garages.values()) {
			const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, garage.position.x, garage.position.y, garage.position.z);
			if (dist < 3.0) {
				nearGarage = garage;
				break;
			}
		}

		if (nearGarage) {
			TextUI.Show('E', 'Open Garage');
			let dist = mp.game.system.vdist(
				playerPos.x,
				playerPos.y,
				playerPos.z,
				nearGarage.position.x,
				nearGarage.position.y,
				nearGarage.position.z
			);

			if (dist > 3.0) {
				nearGarage = false;
			}
		}
	}

	private onInteract() {
		if (mp.gui.cursor.visible) return;

		const playerPos = mp.players.local.position;
		for (const garage of this.garages.values()) {
			const dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, garage.position.x, garage.position.y, garage.position.z);
			if (dist < 3.0) {
				NUI.SetFocus(true, true);
				this.currentGarageId = garage.id; // Store current garage
				mp.events.callRemote('Garage:Enter', garage.id);
				NUI.call('textui:hide');
				break;
			}
		}
	}
}

new GarageManagerClient();
