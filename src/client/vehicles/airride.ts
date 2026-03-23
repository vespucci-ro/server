import { Key } from '@/miscs/enums';
import { NUI } from '../nui/browser';
import { Chat } from '../nui/chat';

export class AirRide {
	/**
	 * Client-Side: Applies the visual suspension height to a specific vehicle.
	 */
	public static SetHeight(vehicle: VehicleMp, height: number): void {
		// 1. Validation to prevent visual glitches
		const safeHeight = Math.max(-0.5, Math.min(height, 0.5));

		// 2. Native Logic - Apply visuals
		if (vehicle && vehicle.handle) {
			// SET_VEHICLE_SUSPENSION_HEIGHT
			vehicle.setSuspensionHeight(safeHeight);
		}
	}

	public static ToggleRemote(state: boolean): void {
		NUI.call('airride:toggle', state);
		NUI.SetFocus(state, state);
	}
}

// Event listener: Triggers when the server updates the variable
mp.events.addDataHandler('AIR_RIDE_HEIGHT', (entity, value) => {
	if (entity.type === 'vehicle') {
		const height = (typeof value === 'number') ? value : parseFloat(value);
		AirRide.SetHeight(entity as VehicleMp, height);
	}
});

// Sync when entering stream (so new cars appearing are lowered immediately)
mp.events.add('entityStreamIn', (entity) => {
	if (entity.type === 'vehicle' && entity.hasVariable('AIR_RIDE_HEIGHT')) {
		const val = entity.getVariable('AIR_RIDE_HEIGHT');
		const height = (typeof val === 'number') ? val : parseFloat(val);
		AirRide.SetHeight(entity as VehicleMp, height);
	}
});

// NUI Event: Player adjusting height via UI
mp.events.add('airride:adjust', (delta) => {
	const vehicle = mp.players.local.vehicle;
	if (!vehicle) return;

	const engineData = vehicle.getVariable('engine_data');
	if (!engineData || !engineData.hasAirRide) return;

	let current = vehicle.getVariable('AIR_RIDE_HEIGHT');
	let currentHeight = (current !== undefined && current !== null) ? parseFloat(current) : 0.0;

	// Calculate and Clamp
	let newHeight = Math.max(-0.13, Math.min(currentHeight + delta, 0.13));

	// Send to server to sync with everyone else
	mp.events.callRemote('airRide:setHeight', vehicle.remoteId, newHeight);
});

mp.events.add('airride:close', () => {
	AirRide.ToggleRemote(false);
});

// Command to open UI
Chat.RegisterCommand('airride', () => {
	const vehicle = mp.players.local.vehicle;
	if (vehicle) {
		const engineData = vehicle.getVariable('engine_data');
		if (!engineData || !engineData.hasAirRide) {
			return Chat.AddMessage("Acest vehicul nu are instalat un kit Air Ride!", "error");
		}
		AirRide.ToggleRemote(true);
	} else {
		Chat.AddMessage("Trebuie sa fii intr-un vehicul!", "error");
	}
}, 0);

// --- Throttling for held keys ---
let lastAdjustTime = 0;
const ADJUST_COOLDOWN = 50; // ms

mp.events.add('render', () => {
	// 1. Existing logic: Enforce visual height for all streamed vehicles
	mp.vehicles.streamed.forEach((vehicle) => {
		if (vehicle.handle && vehicle.hasVariable('AIR_RIDE_HEIGHT')) {
			const val = vehicle.getVariable('AIR_RIDE_HEIGHT');
			const height = (typeof val === 'number') ? val : parseFloat(val);
			vehicle.setSuspensionHeight(height);
		}
	});

	// 2. New logic: Continuous adjustment when holding arrow keys
	const now = Date.now();
	if (now - lastAdjustTime < ADJUST_COOLDOWN) return;

	const player = mp.players.local;
	const vehicle = player.vehicle;
	if (!vehicle) return;

	const engineData = vehicle.getVariable('engine_data');
	if (!engineData || !engineData.hasAirRide) return;

	// Check for Arrow Up (0x26) or Arrow Down (0x28)
	const upPressed = mp.game.controls.isControlPressed(0, 172); // INPUT_CELLPHONE_UP / Arrow Up
	const downPressed = mp.game.controls.isControlPressed(0, 173); // INPUT_CELLPHONE_DOWN / Arrow Down

	if (upPressed || downPressed) {
		let current = vehicle.getVariable('AIR_RIDE_HEIGHT');
		let currentHeight = (current !== undefined && current !== null) ? parseFloat(current) : 0.0;

		// UP decreases value (lower suspension visually), DOWN increases value
		const delta = upPressed ? -0.005 : 0.005;
		let newHeight = Math.max(-0.13, Math.min(currentHeight + delta, 0.13));

		if (newHeight !== currentHeight) {
			mp.events.callRemote('airRide:setHeight', vehicle.remoteId, newHeight);
			lastAdjustTime = now;
		}
	}
});