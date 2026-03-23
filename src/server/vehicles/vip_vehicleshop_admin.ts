import { Chat } from "@/chat";
import { VipVehicleShop } from "../database/models/VipVehicleShops";

const normalizeVehicleType = (value: any) => {
    const normalized = String(value || 'car').trim().toLowerCase();
    if (normalized === 'trailer') return 'trailers';
    return normalized;
};

Chat.RegisterCommand('vipvehicleshopadmin', async (player: PlayerMp) => {
    // Check admin level if needed, for delta user seemed to ignore strict checks or used level 1, assuming 1 is admin.
    // Based on commands.ts 'v' command is level 1.
    // We assume default level check logic is handled by Chat.RegisterCommand's last arg.

    // Trigger client to open UI
    player.call('VipVehicleShopAdmin:Show');
}, 5);

mp.events.addProc('VipVehicleShopAdmin:GetShops', async () => {
    try {
        const shops = await VipVehicleShop.findAll({ raw: true });
        return JSON.stringify(shops);
    } catch (e) {
        console.error(e);
        return "[]";
    }
});

mp.events.add('VipVehicleShopAdmin:SaveShop', async (player: PlayerMp, shopJson: string) => {
    try {
        const shop = JSON.parse(shopJson);
        const { id, ...data } = shop;

        data.type = normalizeVehicleType(data.type);

        if (Array.isArray(data.vehicles)) {
            const invalidVehicle = data.vehicles.find((v: any) =>
                !v ||
                !v.model || !String(v.model).trim() ||
                !v.name || !String(v.name).trim() ||
                !v.category || !String(v.category).trim() ||
                !v.type || !String(v.type).trim()
            );

            if (invalidVehicle) {
                Chat.SendMessageToPlayer(player, 'Each vehicle must have Model, Name, Category and Type.', 'error');
                return;
            }

            data.vehicles = data.vehicles.map((v: any) => ({
                ...v,
                model: String(v.model).trim(),
                name: String(v.name).trim(),
                category: String(v.category).trim(),
                type: normalizeVehicleType(v.type),
                image: v.image ? String(v.image).trim() : ''
            }));

            // Deep clone to ensure JSONB persistence
            data.vehicles = JSON.parse(JSON.stringify(data.vehicles));
        }

        if (id === -1) {
            // Create
            delete data.id; // ensure no ID on create
            const created = await VipVehicleShop.create(data);
            Chat.SendMessageToPlayer(player, 'Shop created successfully', 'success');
            player.call('VipVehicleShopAdmin:ShopCreated', [JSON.stringify(created.toJSON())]);
        } else {
            // Update
            await VipVehicleShop.update(data, { where: { id } });
            const updated = await VipVehicleShop.findByPk(id, { raw: true });
            Chat.SendMessageToPlayer(player, 'Shop updated successfully', 'success');
            if (updated) {
                player.call('VipVehicleShopAdmin:ShopUpdated', [JSON.stringify(updated)]);
            }
        }

        // Broadcast refresh
        mp.events.call('VipVehicleShop:ServerRefresh');
        mp.players.call('VipVehicleShop:Refresh');
        // Refresh admin UI for the player who edited
        player.call('VipVehicleShopAdmin:Refresh'); // We need to handle this on client to reload list
    } catch (e) {
        console.error(e);
        Chat.SendMessageToPlayer(player, 'Error saving shop', 'error');
    }
});

mp.events.add('VipVehicleShopAdmin:DeleteShop', async (player: PlayerMp, id: number) => {
    try {
        await VipVehicleShop.destroy({ where: { id } });
        Chat.SendMessageToPlayer(player, 'Shop deleted successfully', 'success');
        mp.events.call('VipVehicleShop:ServerRefresh');
        mp.players.call('VipVehicleShop:Refresh');
    } catch (e) {
        console.error(e);
        Chat.SendMessageToPlayer(player, 'Error deleting shop', 'error');
    }
});
