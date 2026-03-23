
// Server-side Contract API

interface ContractOptions {
    title: string;
    body: string; // The content of the contract
    sellerName: string;
    buyer: PlayerMp; // The player who will sign it
    seller: PlayerMp; // The player creating/offering it
    price?: number | null;
    vehicleData?: any;
}

export class Contract {
    private static activeContracts: Map<number, {
        resolve: (value: { accepted: boolean, contractData?: ContractOptions }) => void;
        reject: (reason?: any) => void;
        contractData: ContractOptions;
    }> = new Map();

    private static nextId = 1;

    /**
     * Creates a contract offer.
     */
    public static async createAndSign(seller: PlayerMp, buyer: PlayerMp, title: string = "Contract", initialBody: string = "", price: number | null = null, vehicleData: any | null = null): Promise<{ accepted: boolean, contractData?: ContractOptions }> {
        return new Promise((resolve, reject) => {
            const contractId = this.nextId++;

            this.activeContracts.set(contractId, {
                resolve,
                reject,
                contractData: {
                    title,
                    body: initialBody,
                    sellerName: seller.name,
                    buyer,
                    seller,
                    price,
                    vehicleData
                }
            });

            // Step 1: Show to Seller to Edit/Sign
            seller.call('Contract:Show', [JSON.stringify({
                type: 'create',
                contractId,
                title,
                body: initialBody,
                sellerName: seller.name,
                price: price,
                vehicleName: vehicleData ? vehicleData.name : null,
                vehiclePlate: vehicleData ? vehicleData.plate : null
            })]);
        });
    }

    // Called when Seller submits the contract (Signed by seller)
    public static handleSellerSubmit(seller: PlayerMp, contractId: number, title: string, body: string, sellerSignature: string, price?: number) {
        const contract = this.activeContracts.get(contractId);
        if (!contract || contract.contractData.seller.id !== seller.id) return;

        // Update data
        contract.contractData.title = title;
        contract.contractData.body = body;
        contract.contractData.sellerName = sellerSignature;
        if (price !== undefined) contract.contractData.price = price;

        // Step 2: Show to Buyer to Sign
        const buyer = contract.contractData.buyer;
        if (!mp.players.exists(buyer)) {
            contract.resolve({ accepted: false });
            this.activeContracts.delete(contractId);
            seller.outputChatBox("Buyer is no longer available.");
            return;
        }

        buyer.call('Contract:Show', [JSON.stringify({
            type: 'sign',
            contractId,
            title: contract.contractData.title,
            body: contract.contractData.body,
            sellerName: contract.contractData.sellerName,
            price: contract.contractData.price,
            vehicleName: contract.contractData.vehicleData ? contract.contractData.vehicleData.name : null,
            vehiclePlate: contract.contractData.vehicleData ? contract.contractData.vehicleData.plate : null
        })]);

        seller.outputChatBox("Contract sent to buyer for signature.");
    }

    // Called when Buyer signs (or cancels)
    public static handleBuyerResponse(buyer: PlayerMp, contractId: number, accepted: boolean) {
        const contract = this.activeContracts.get(contractId);
        if (!contract || contract.contractData.buyer.id !== buyer.id) return;

        if (accepted) {
            contract.resolve({ accepted: true, contractData: contract.contractData });
            contract.contractData.seller.outputChatBox("Contract signed/accepted by buyer.");
            buyer.outputChatBox("You signed the contract.");
        } else {
            contract.resolve({ accepted: false });
            contract.contractData.seller.outputChatBox("Buyer refused/cancelled the contract.");
            buyer.outputChatBox("You refused the contract.");
        }

        this.activeContracts.delete(contractId);

        // Close UIs
        buyer.call('Contract:Close');
        contract.contractData.seller.call('Contract:Close');
    }

    // Called if someone cancels mid-process
    public static handleCancel(player: PlayerMp, contractId: number, reason: string) {
        const contract = this.activeContracts.get(contractId);
        if (!contract) return;

        // If seller cancels during creation
        if (contract.contractData.seller.id === player.id) {
            contract.resolve({ accepted: false });
            this.activeContracts.delete(contractId);
            player.outputChatBox("You cancelled the contract creation.");
        }
        // If buyer cancels
        else if (contract.contractData.buyer.id === player.id) {
            this.handleBuyerResponse(player, contractId, false);
        }
    }
}

// Events
mp.events.add('Contract:Submit', (player: PlayerMp, dataJson: string) => {
    // Seller submitting created contract
    const data = JSON.parse(dataJson);
    // data: { contractId, title, body, sellerSignature, price? }
    Contract.handleSellerSubmit(player, data.contractId, data.title, data.body, data.sellerName, data.price);
});

mp.events.add('Contract:Sign', (player: PlayerMp, dataJson: string) => {
    // Buyer signing
    const data = JSON.parse(dataJson);
    // data: { contractId, accepted: true }
    Contract.handleBuyerResponse(player, data.contractId, true);
});

mp.events.add('Contract:Cancel', (player: PlayerMp, dataJson: string) => {
    const data = JSON.parse(dataJson);
    Contract.handleCancel(player, data.contractId, "User cancelled");
});
