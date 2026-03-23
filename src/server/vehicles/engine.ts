import { InventoryManager } from "@/inventory/manager";
import { Chat } from "@/chat";

// Check if player has keys for a vehicle
function playerHasKeys(player: PlayerMp, vehiclePlate: string): boolean {
    const inventory = InventoryManager.getPlayerInventory(player);
    if (!inventory || !inventory.items) return false;

    const trimmedPlate = vehiclePlate.trim();
    
    // Check for individual car key
    let hasKey = inventory.items.some((item: any) =>
        item && item.name === 'carkeys2' && item.metadata && item.metadata.plate && item.metadata.plate.trim() === trimmedPlate
    );

    // Check for keyring
    if (!hasKey) {
        const keyringItem = inventory.items.find((item: any) => item && item.name === 'keyring');
        if (keyringItem && keyringItem.metadata && keyringItem.metadata.keys) {
            hasKey = keyringItem.metadata.keys.some((k: any) => k.plate && k.plate.trim() === trimmedPlate);
        }
    }

    return hasKey;
}

// Auto-enable engine state when player enters if they have keys
mp.events.add('playerEnterVehicle', (player: PlayerMp, vehicle: VehicleMp, seat: number) => {
    if (seat !== 0) return; // Only driver seat

    const plate = vehicle.numberPlate.trim();

    // Admin plates always get engine access
    if (plate === 'ADMIN') {
        vehicle.setVariable('engineState', true);
        return;
    }

    // Check if player has keys
    if (playerHasKeys(player, vehicle.numberPlate)) {
        vehicle.setVariable('engineState', true);
    } else {
        vehicle.setVariable('engineState', false);
    }
});

mp.events.add('Vehicle:ToggleEngine', (player: PlayerMp) => {
    const vehicle = player.vehicle;
    if (!vehicle) return;

    // Optional: Check if driver
    if ((vehicle as any).driver !== player) {
        return;
    }

    const plate = vehicle.numberPlate.trim();

    // 1. Admin Plate Bypass
    if (plate === 'ADMIN') {
        const newState = !vehicle.engine;
        vehicle.engine = newState;
        vehicle.setVariable('engineState', newState);
        Chat.SendMessageToPlayer(player, newState ? "Engine ON (Admin)" : "Engine OFF (Admin)", newState ? 'success' : 'error');
        return;
    }

    // 2. Key Check
    const hasKey = playerHasKeys(player, vehicle.numberPlate);

    if (hasKey) {
        const newState = !vehicle.engine;
        vehicle.engine = newState;
        vehicle.setVariable('engineState', newState);
        Chat.SendMessageToPlayer(player, newState ? "Engine ON" : "Engine OFF", newState ? 'success' : 'error');
    } else {
        Chat.SendMessageToPlayer(player, "You don't have the keys for this vehicle.", 'error');
    }
});
