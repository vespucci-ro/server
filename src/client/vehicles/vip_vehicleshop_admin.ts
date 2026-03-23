import { NUI, browser } from "../nui/browser";

let isAdminMenuOpen = false;

mp.events.add('VipVehicleShopAdmin:Show', async () => {
    openAdminMenu();
});

mp.events.add('VipVehicleShopAdmin:Refresh', async () => {
    // Update shop list data without resetting the view (preserves edit state)
    if (isAdminMenuOpen) {
        try {
            const shopsJson = await mp.events.callRemoteProc('VipVehicleShopAdmin:GetShops');
            NUI.call('VipVehicleShopAdmin:DataUpdate', shopsJson);
        } catch (e) {
            // fallback: full re-open
            openAdminMenu();
        }
    }
});

mp.events.add('VipVehicleShopAdmin:Close', () => {
    NUI.ToggleHud(true);
    NUI.SetFocus(false, false);
    isAdminMenuOpen = false;
});

mp.events.add('VipVehicleShopAdmin:ShopCreated', (shopJson: string) => {
    NUI.call('VipVehicleShopAdmin:ShopCreated', shopJson);
});

mp.events.add('VipVehicleShopAdmin:ShopUpdated', (shopJson: string) => {
    NUI.call('VipVehicleShopAdmin:ShopUpdated', shopJson);
});

// Relay events from UI to Server
mp.events.add('VipVehicleShopAdmin:SaveShop', (shopJson: string) => {
    mp.events.callRemote('VipVehicleShopAdmin:SaveShop', shopJson);
});

mp.events.add('VipVehicleShopAdmin:DeleteShop', (id: number) => {
    mp.events.callRemote('VipVehicleShopAdmin:DeleteShop', id);
});

// Helper for UI asking for player pos
mp.events.add('VipVehicleShopAdmin:RequestPos', (field: string) => {
    const pos = mp.players.local.position;
    const heading = mp.players.local.getHeading();
    // Executing JS on browser to fill inputs
    browser.execute(`if(window.setEditingPos) window.setEditingPos('${field}', ${pos.x}, ${pos.y}, ${pos.z}, ${heading});`);
});

async function openAdminMenu() {
    try {
        const shopsJson = await mp.events.callRemoteProc('VipVehicleShopAdmin:GetShops');
        NUI.ToggleHud(false);
        NUI.SetFocus(true, true);
        NUI.call('VipVehicleShopAdmin:Open', shopsJson);
        isAdminMenuOpen = true;
    } catch (e) {
        mp.gui.chat.push('Error opening vehicle shop admin');
    }
}
