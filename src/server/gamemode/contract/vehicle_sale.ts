
import { Contract } from "./index";
import { Core } from "@/core";
import { OwnedVehicle } from "@/database/models/OwnedVehicles";

mp.events.add('Contract:RequestVehicleSale', async (player: PlayerMp, vehicleRemoteId: number) => {
    try {
        const vehicle = mp.vehicles.at(vehicleRemoteId);
        if (!vehicle) {
            return player.outputChatBox("Vehicle not found.");
        }

        const ownerRgscId = vehicle.getVariable('ownerRgscId');
        const myRgscId = player.getVariable('rgscId');

        if (ownerRgscId !== myRgscId) {
            return player.outputChatBox("You do not own this vehicle.");
        }

        // Find nearest player to sell to
        let target: PlayerMp | null = null;
        let minDist = 3.0;

        mp.players.forEach((p) => {
            if (p === player) return;
            const dist = p.dist(player.position);
            if (dist < minDist) {
                minDist = dist;
                target = p;
            }
        });

        if (!target) {
            return player.outputChatBox("No player nearby to sell to.");
        }

        // Get Vehicle DB Data
        const plate = vehicle.numberPlate.trim().toUpperCase();

        const dbVehicle = await OwnedVehicle.findOne({ where: { plate: plate } });
        if (!dbVehicle) {
            return player.outputChatBox("Vehicle not registered/owned.");
        }

        // Check if vehicle is sellable
        if ((dbVehicle as any).canSell === false) {
            return player.outputChatBox("Acest vehicul nu poate fi vandut.");
        }

        // Get model name from DB
        const modelName = (dbVehicle as any).name || "Unknown Vehicle";

        const vehicleData = {
            name: modelName,
            plate: plate,
            remoteId: vehicle.id,
            dbId: (dbVehicle as any).id
        };

        const buyer = target as PlayerMp;

        const title = "VEHICLE BILL OF SALE";
        const body = `
            <p><strong>Seller:</strong> ${player.name}</p>
            <p><strong>Buyer:</strong> ${buyer.name}</p>
            <p><strong>Vehicle:</strong> ${modelName} (${plate})</p>
            <p>The Seller transfers full ownership of the vehicle described above to the Buyer.</p>
            <p>The Buyer accepts the vehicle "AS IS".</p>
            <p><strong>Payment Method:</strong> CASH</p>
        `;

        // Start Contract Flow
        // Default price 0, seller can edit it in UI
        const result = await Contract.createAndSign(player, buyer, title, body, 0, vehicleData);

        if (result.accepted && result.contractData) {
            const finalPrice = result.contractData.price || 0;
            const buyer = result.contractData.buyer;
            const seller = result.contractData.seller;

            // Check Buyer Funds
            const buyerData = await Core.GetPlayerData(buyer);
            if (!buyerData) return;

            // Check if they have enough cash
            if (buyerData.money.cash < finalPrice) {
                buyer.outputChatBox("You do not have enough cash.");
                seller.outputChatBox("Buyer does not have enough cash.");
                return;
            }

            // Deduct from Buyer (Cash only)
            buyerData.money.cash -= finalPrice;
            await Core.SavePlayer(buyer, buyerData);

            // Add to Seller (Cash)
            const sellerData = await Core.GetPlayerData(seller);
            if (sellerData) {
                sellerData.money.cash += finalPrice;
                await Core.SavePlayer(seller, sellerData);
            }

            // Update Vehicle Ownership
            const dbVehicle = await OwnedVehicle.findOne({ where: { plate: plate } });
            if (dbVehicle) {
                // Get buyer's RGSC ID
                const buyerRgscId = buyer.getVariable('rgscId');
                if (buyerRgscId) {
                    await dbVehicle.update({ ownerRgscId: buyerRgscId });

                    // Update in-game variables
                    vehicle.setVariable('ownerRgscId', buyerRgscId);

                    seller.outputChatBox(`Vehicle sold for $${finalPrice}.`);
                    buyer.outputChatBox(`Vehicle purchased for $${finalPrice}.`);
                }
            } else {
                seller.outputChatBox("Error: Vehicle database record not found.");
            }
        }
    } catch (error) {
        console.error(error);
        player.outputChatBox("An error occurred during transaction.");
    }
});
