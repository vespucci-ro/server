
// Client-side Contract System

import { NUI } from '@/nui/browser';

class ContractSystem {
    private static instance: ContractSystem;
    private isVisible: boolean = false;

    private constructor() {
        // Register events called by server
        mp.events.add('Contract:Show', this.showContract.bind(this));
        mp.events.add('Contract:Close', this.closeContract.bind(this));

        // Register keys or other checks if needed
    }

    public static getInstance(): ContractSystem {
        if (!ContractSystem.instance) {
            ContractSystem.instance = new ContractSystem();
        }
        return ContractSystem.instance;
    }

    private showContract(data: string) {
        // data: { type: 'create' | 'sign', title?, sellerName?, body?, contractId? }
        this.isVisible = true;
        NUI.SetFocus(true, true);
        NUI.call('Contract:Show', data);
    }

    private closeContract() {
        this.isVisible = false;
        NUI.SetFocus(false, false);
        NUI.call('Contract:Hide');
    }
}

// Initialize
ContractSystem.getInstance();

// NUI Callback Event Handlers (Events triggered by UI)
mp.events.add('Contract:Submit', (dataJson: string) => {
    // UI sends back the filled contract data
    mp.events.callRemote('Contract:Submit', dataJson);
});

mp.events.add('Contract:Sign', (dataJson: string) => {
    // UI sends back signed confirmation
    mp.events.callRemote('Contract:Sign', dataJson);
});

mp.events.add('Contract:Cancel', (reason: string) => {
    NUI.SetFocus(false, false);
    mp.events.callRemote('Contract:Cancel', reason);
});
mp.events.add('Contract:OpenVehicleSale', (vehicleRemoteId: number) => {
    // This is called from the Radial Menu
    mp.events.callRemote('Contract:RequestVehicleSale', vehicleRemoteId);
});
