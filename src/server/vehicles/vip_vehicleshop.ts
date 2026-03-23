import { Core } from "@/core";
import { VipVehicleShop } from "../database/models/VipVehicleShops";
import { OwnedVehicle } from "@/database/models/OwnedVehicles";
import { DiscordLogger } from "../utils/discord-logger";
import { getMaxGarageSlots, getActiveVipType } from "../utils/vip-utils";

// Assuming these types are available globally or from a framework like RAGE:MP
declare const mp: any; // Or more specific types if available
type PlayerMp = any;
type VehicleMp = any;
type Vector3Mp = any;

const normalizeVehicleType = (value: any) => {
    const normalized = String(value || 'car').trim().toLowerCase();
    if (normalized === 'trailer') return 'trailers';
    return normalized;
};

// Define the structure for a vehicle shop, extending the database model if needed
interface VipVehicleShopMp {
    id: number;
    name: string;
    position: { x: number, y: number, z: number };
    heading: number;
    blipSprite: number;
    blipScale: number;
    blipColor: number;
    vehicles: { model: string, price: number }[]; // Assuming vehicles are part of the shop data
    vehicle_position: { x: number, y: number, z: number, heading: number };
    vehicle_testdrive_position: { x: number, y: number, z: number, heading: number };
}

export class VipVehicleShopManager {
    private shops: VipVehicleShopMp[] = [];
    // Map of Player ID -> Test Vehicle
    private testDriveVehicles: Map<number, VehicleMp> = new Map();
    // Map to store previous dimension and position to restore
    private testDriveRestore: Map<number, { dim: number, pos: Vector3Mp }> = new Map();

    // A simple counter for unique dimensions for test drives
    private static nextTestDriveDimension: number = 1000;

    constructor() {
        mp.events.addProc('VipVehicleShop:GetShops', () => this.getShops());
        mp.events.addProc('VipVehicleShop:GetPlayerMoney', (player: PlayerMp) => this.getPlayerMoney(player));
        mp.events.addProc('VipVehicleShop:GetPlayerAdminLevel', (player: PlayerMp) => this.getPlayerAdminLevel(player));
        mp.events.addProc('VipVehicleShop:CheckVip', (player: PlayerMp) => this.checkVip(player));
        mp.events.addProc('VipVehicleShop:ValidateShopOpen', (_player: PlayerMp, shopId: number) => this.validateShopOpen(shopId));
        mp.events.add('VipVehicleShop:StartTestDrive', (player: PlayerMp, shopId: number, model: string) => this.startTestDrive(player, shopId, model));
        mp.events.add('VipVehicleShop:EndTestDrive', (player: PlayerMp) => this.endTestDrive(player));
        mp.events.add('playerQuit', (player: PlayerMp) => this.cleanupTestDrive(player));
        mp.events.add('serverShuttingDown', () => this.cleanupAllTestDrives());
        mp.events.add('VipVehicleShop:ServerRefresh', () => this.loadShops());

        this.loadShops();
    }

    private async loadShops() {
        try {
            const shops = await VipVehicleShop.findAll({ raw: true });
            this.shops = shops as unknown as VipVehicleShopMp[]; // Cast to our extended interface
            console.log('Loaded ' + this.shops.length + ' VIP vehicle shops.');
        } catch (error) {
            console.error('Failed to load vehicle shops during initialization', error);
        }
    }

    private async getShops() {
        try {
            // Ensure shops are loaded before returning
            if (this.shops.length === 0) {
                await this.loadShops();
            }
            return JSON.stringify(this.shops);
        } catch (error) {
            console.error('Failed to load vehicle shops', error);
            return "[]";
        }
    }

    private async getPlayerMoney(player: PlayerMp): Promise<string> {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) {
            return JSON.stringify({ cash: 0, bank: 0 });
        }
        return JSON.stringify({
            cash: playerData.money?.cash || 0,
            bank: playerData.money?.bank || 0
        });
    }

    private async getPlayerAdminLevel(player: PlayerMp): Promise<number> {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData) {
            return 0;
        }
        return playerData.admin || 0;
    }

    private async checkVip(player: PlayerMp): Promise<boolean> {
        const pData = await Core.GetPlayerData(player);
        if (!pData) return false;
        return !!getActiveVipType(pData);
    }

    private validateShopOpen(shopId: number): string {
        const shop = this.shops.find((entry) => entry.id === Number(shopId));
        if (!shop) {
            return JSON.stringify({ valid: false, message: 'Showroom VIP invalid: shop not found.' });
        }

        const preview = shop.vehicle_position as any;
        const hasValidPreview = preview
            && Number.isFinite(Number(preview.x))
            && Number.isFinite(Number(preview.y))
            && Number.isFinite(Number(preview.z));

        if (!hasValidPreview) {
            return JSON.stringify({ valid: false, message: 'Acest showroom VIP nu are pozitia de preview setata.' });
        }

        return JSON.stringify({ valid: true });
    }


    private async startTestDrive(player: PlayerMp, shopId: number, model: string) {
        const shop = this.shops.find(s => s.id === shopId);
        if (!shop) return;

        // Save state
        this.testDriveRestore.set(player.id, {
            dim: player.dimension,
            pos: player.position
        });

        const testDim = VipVehicleShopManager.nextTestDriveDimension++;
        const pos = shop.vehicle_testdrive_position || { x: -1031.129150390625, y: -1423.1676025390625, z: 5.092550277709961, heading: 73.94634246826172 };

        // Spawn Vehicle
        const veh = mp.vehicles.new(mp.joaat(model), new mp.Vector3(pos.x, pos.y, pos.z), {
            heading: pos.heading,
            dimension: testDim,
            numberPlate: "TESTDRVE",
            engine: true
        });
        veh.controller = player;

        if (veh && mp.vehicles.exists(veh)) {
            console.log(`[TESTDRIVE] Spawned vehicle ${model}, plate: ${veh.numberPlate}`);
            veh.engine = true; // Ensure engine is on
            veh.setVariable('fuelLevel', 100); // Full tank for test drive
            veh.setVariable('engine', false); // Start with engine off so player can use key
            console.log(`[TESTDRIVE] Vehicle engine state: ${veh.engine}, fuel: 100`);
        }

        this.testDriveVehicles.set(player.id, veh);
        player.dimension = testDim;
        player.position = new mp.Vector3(pos.x, pos.y, pos.z);

        // Give test drive key to player
        const { InventoryManager } = await import('../inventory');
        await InventoryManager.addItem(player, 'carkeys2', 1, {
            plate: 'TESTDRVE',
            description: `Test Drive Key`
        });
        console.log(`[TESTDRIVE] Gave test drive key to ${player.name}`);

        // Wait 300ms then put in vehicle
        setTimeout(() => {
            if (mp.players.exists(player) && mp.vehicles.exists(veh)) {
                player.putIntoVehicle(veh, 0);
                player.call('VipVehicleShop:TestDriveStarted', [300]); // 5 minutes max
            }
        }, 300);
    }

    private async endTestDrive(player: PlayerMp) {
        if (!this.testDriveVehicles.has(player.id)) return;

        this.cleanupTestDrive(player);

        // Remove test drive key from player
        const { InventoryManager } = await import('../inventory');
        const inventory = InventoryManager.getPlayerInventory(player);
        if (inventory && inventory.items) {
            const keyItem = inventory.items.find((item: any) =>
                item && item.name === 'carkeys2' && item.metadata && item.metadata.plate === 'TESTDRVE'
            );
            if (keyItem) {
                await InventoryManager.removeItem(player, keyItem.id, 1);
                console.log(`[TESTDRIVE] Removed test drive key from ${player.name}`);
            }
        }

        const restore = this.testDriveRestore.get(player.id);
        if (restore) {
            player.dimension = 0;
            player.position = restore.pos;
            this.testDriveRestore.delete(player.id);
        } else {
            player.dimension = 0;
        }
        player.call('VipVehicleShop:TestDriveEnded');
    }

    private cleanupTestDrive(player: PlayerMp) {
        const veh = this.testDriveVehicles.get(player.id);
        if (veh && mp.vehicles.exists(veh)) {
            veh.destroy();
        }
        this.testDriveVehicles.delete(player.id);
    }

    private cleanupAllTestDrives() {
        this.testDriveVehicles.forEach((veh) => {
            if (mp.vehicles.exists(veh)) {
                veh.destroy();
            }
        });
        this.testDriveVehicles.clear();
    }
}

new VipVehicleShopManager();

// Helper to generate sequential unique plate (VSP1, VSP2, VSP3, ...)
async function generatePlate(): Promise<string> {
    const maxResult = await OwnedVehicle.max('id') as number | null;
    const nextNum = (maxResult || 0) + 1;
    return `VSP${nextNum}`;
}

mp.events.add('VipVehicleShop:BuyVehicle', async (player: any, vehicle: string, paymentMethod: string, shopName: string) => {
    try {
        let pData = await Core.GetPlayerData(player);

        if (!pData) {
            return;
        }

        let v = JSON.parse(vehicle) as any;
        v.type = normalizeVehicleType(v.type);

        const safeShopName = String(shopName || '').trim();
        if (!safeShopName.length) {
            player.call('Notifications:Show', ['error', 'Eroare', 'Shop VIP invalid: lipseste identificatorul showroom-ului.']);
            return;
        }

        // Verify VIP status
        if (!getActiveVipType(pData)) {
            player.call('Notifications:Show', ['error', 'Eroare', 'Acest magazin este exclusiv pentru membrii VIP!']);
            return;
        }

        // Check garage slot limit
        const ownedCount = await OwnedVehicle.count({ where: { ownerRgscId: player.rgscId } });
        const maxSlots = getMaxGarageSlots(pData);
        if (ownedCount >= maxSlots) {
            player.call('Notifications:Show', ['error', 'Eroare', `Ai atins limita maxima de ${maxSlots} vehicule! Vinde un vehicul sau cumpara VIP.`]);
            return;
        }

        // Check for duplicate model ownership
        const existingVehicle = await OwnedVehicle.findOne({
            where: {
                ownerRgscId: player.rgscId,
                model: v.model
            }
        });

        if (existingVehicle) {
            player.call('Notifications:Show', ['error', 'Eroare', 'Detii deja acest vehicul!']);
            return;
        }

        // --- MANAGE STOCK ---
        const shop = await VipVehicleShop.findOne({ where: { name: safeShopName } });
        let vehicles: any[] = [];
        let vIndex = -1;
        let currentStock = 20;

        if (shop) {
            vehicles = (shop.get('vehicles') as any[]) || [];
            vIndex = vehicles.findIndex((vec: any) => vec.model === v.model);
            if (vIndex !== -1) {
                currentStock = vehicles[vIndex].stock !== undefined ? parseInt(vehicles[vIndex].stock) : 20;
            } else {
                player.call('Notifications:Show', ['error', 'Eroare', 'Vehiculul nu exista in acest shop VIP!']);
                return;
            }
        } else {
            player.call('Notifications:Show', ['error', 'Eroare', 'Showroom VIP invalid: shop-ul nu a fost gasit.']);
            return;
        }

        if (currentStock <= 0) {
            player.call('Notifications:Show', ['error', 'Stoc Epuizat', 'Acest vehicul nu mai este pe stoc.']);
            return;
        }
        // --------------------

        if (paymentMethod === 'cash' && pData.money.cash < v.price) {
            player.call('Notifications:Show', ['error', 'Error', 'Nu ai destui bani cash!']);
            return;
        }

        if (paymentMethod === 'bank' && pData.money.bank < v.price) {
            player.call('Notifications:Show', ['error', 'Error', 'Nu ai destui bani in banca!']);
            return;
        }

        // Deduct money
        if (paymentMethod === 'cash') {
            pData.money.cash -= v.price;
        } else {
            pData.money.bank -= v.price;
        }

        await Core.SavePlayer(player, pData);

        // Deduct stock
        if (shop && vIndex !== -1) {
            vehicles[vIndex].stock = currentStock - 1;
            (shop as any).set('vehicles', vehicles);
            (shop as any).changed('vehicles', true);
            await shop.save();
            mp.events.call('VipVehicleShop:ServerRefresh');
        }

        // Generate Plate
        const plate = await generatePlate();

        // Insert into DB
        await OwnedVehicle.create({
            model: v.model,
            name: v.name,
            ownerRgscId: player.rgscId,
            seats: v.seats || 4,
            trunk: v.trunk || 50,
            type: v.type || 'car',
            plate: plate,
            owner: 0,
            parked: true,
            vehPrice: v.price || 0,
            vehicleTag: 'VIP'
        });

        player.call('Notifications:Show', ['success', 'Success', `Ai cumparat un ${v.name} pentru $${Core.FormatMoney(v.price)}!`]);

        // Log to Discord
        DiscordLogger.logVehiclePurchase(pData.name, pData.id, v.name || v.model, v.price, safeShopName || "Unknown Shop");

        // Update money display in shop UI
        player.call('VipVehicleCatalog:SetMoney', [pData.money.cash, pData.money.bank]);

        // Notify player to refresh garage if they have it open
        player.call('Garage:RefreshAfterPurchase');

    } catch (error) {
        console.error("Error in VipVehicleShop:BuyVehicle:", error);
    }
});

// Admin event handlers
mp.events.add('VipVehicleShop:AdminSaveVehicle', async (player: any, dataJson: string) => {
    try {
        const pData = await Core.GetPlayerData(player);
        if (!pData || (pData.admin || 0) < 5) {
            player.call('Notifications:Show', ['error', 'Access Denied', 'You need admin level 5 or higher!']);
            return;
        }

        const data = JSON.parse(dataJson);
        const { action, oldModel, vehicle, shopId } = data;
        vehicle.type = normalizeVehicleType(vehicle.type);

        console.log('[VipVehicleShop Admin] SaveVehicle payload:', JSON.stringify({ action, oldModel, shopId }));
        console.log('[VipVehicleShop Admin] SaveVehicle data:', JSON.stringify(vehicle, null, 2));

        console.log('[VipVehicleShop Admin] Action:', action);
        console.log('[VipVehicleShop Admin] Vehicle data:', JSON.stringify(vehicle, null, 2));

        if (!shopId) {
            player.call('Notifications:Show', ['error', 'Error', 'Missing shop id.']);
            return;
        }

        // Find the shop where this vehicle should be added/updated
        const shop = await VipVehicleShop.findByPk(shopId);
        if (!shop) {
            player.call('Notifications:Show', ['error', 'Error', 'No shop found!']);
            return;
        }

        let vehicles = (shop.get('vehicles') as any[]) || [];

        if (action === 'add') {
            // Add new vehicle
            vehicles.push({
                model: vehicle.model,
                name: vehicle.name,
                price: vehicle.price,
                category: vehicle.category,
                speed: vehicle.speed,
                seats: vehicle.seats,
                trunk: vehicle.trunk,
                type: vehicle.type,
                image: vehicle.image || '',
                stock: vehicle.stock !== undefined ? parseInt(vehicle.stock) : 20
            });
            player.call('Notifications:Show', ['success', 'Success', `Added ${vehicle.name} to shop!`]);
        } else if (action === 'update') {
            // Update existing vehicle
            const index = vehicles.findIndex((v: any) => v.model === oldModel);
            if (index !== -1) {
                vehicles[index] = {
                    model: vehicle.model,
                    name: vehicle.name,
                    price: vehicle.price,
                    category: vehicle.category,
                    speed: vehicle.speed,
                    seats: vehicle.seats,
                    trunk: vehicle.trunk,
                    type: vehicle.type,
                    image: vehicle.image || '',
                    stock: vehicle.stock !== undefined ? parseInt(vehicle.stock) : (vehicles[index].stock !== undefined ? vehicles[index].stock : 20)
                };
                player.call('Notifications:Show', ['success', 'Success', `Updated ${vehicle.name}!`]);
            }
        }

        // Create a completely new array to trigger Sequelize update
        const updatedVehicles = JSON.parse(JSON.stringify(vehicles));
        console.log('[VipVehicleShop Admin] Vehicles after update:', JSON.stringify(updatedVehicles, null, 2));

        // Update using set and save
        (shop as any).set('vehicles', updatedVehicles);
        (shop as any).changed('vehicles', true);
        await shop.save();

        console.log('[VipVehicleShop Admin] Updated vehicles count:', updatedVehicles.length);
        console.log('[VipVehicleShop Admin] Database update successful');

        // Refresh shops for all players
        mp.events.call('VipVehicleShop:ServerRefresh');
        player.call('VipVehicleShop:Refresh');

    } catch (error) {
        console.error("Error in VipVehicleShop:AdminSaveVehicle:", error);
        player.call('Notifications:Show', ['error', 'Error', 'Failed to save vehicle!']);
    }
});

mp.events.add('VipVehicleShop:AdminDeleteVehicle', async (player: any, dataJson: string) => {
    try {
        const pData = await Core.GetPlayerData(player);
        if (!pData || (pData.admin || 0) < 5) {
            player.call('Notifications:Show', ['error', 'Access Denied', 'You need admin level 5 or higher!']);
            return;
        }

        const data = JSON.parse(dataJson);
        const { shopId, model } = data;
        console.log('[VipVehicleShop Admin] DeleteVehicle payload:', JSON.stringify({ shopId, model }));
        if (!shopId || !model) {
            player.call('Notifications:Show', ['error', 'Error', 'Missing shop id or model.']);
            return;
        }

        const shop = await VipVehicleShop.findByPk(shopId);
        if (!shop) {
            player.call('Notifications:Show', ['error', 'Error', 'No shop found!']);
            return;
        }

        let vehicles = (shop.get('vehicles') as any[]) || [];
        const filtered = vehicles.filter((v: any) => v.model !== model);

        if (filtered.length === vehicles.length) {
            player.call('Notifications:Show', ['error', 'Error', 'Vehicle not found!']);
            return;
        }

        await shop.update({ vehicles: filtered });

        player.call('Notifications:Show', ['success', 'Success', 'Vehicle deleted from shop!']);

        // Refresh shops for all players
        mp.events.call('VipVehicleShop:ServerRefresh');
        player.call('VipVehicleShop:Refresh');

    } catch (error) {
        console.error("Error in VipVehicleShop:AdminDeleteVehicle:", error);
        player.call('Notifications:Show', ['error', 'Error', 'Failed to delete vehicle!']);
    }
});
