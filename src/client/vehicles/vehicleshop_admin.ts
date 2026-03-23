import { NUI, browser } from "../nui/browser";

let isAdminMenuOpen = false;

mp.events.add('VehicleShopAdmin:Show', async () => {
    openAdminMenu();
});

mp.events.add('VehicleShopAdmin:Refresh', async () => {
    // Update shop list data without resetting the view (preserves edit state)
    if (isAdminMenuOpen) {
        try {
            const shopsJson = await mp.events.callRemoteProc('VehicleShopAdmin:GetShops');
            NUI.call('VehicleShopAdmin:DataUpdate', shopsJson);
        } catch (e) {
            // fallback: full re-open
            openAdminMenu();
        }
    }
});

mp.events.add('VehicleShopAdmin:Close', () => {
    NUI.ToggleHud(true);
    NUI.SetFocus(false, false);
    isAdminMenuOpen = false;
});

mp.events.add('VehicleShopAdmin:ShopCreated', (shopJson: string) => {
    NUI.call('VehicleShopAdmin:ShopCreated', shopJson);
});

mp.events.add('VehicleShopAdmin:ShopUpdated', (shopJson: string) => {
    NUI.call('VehicleShopAdmin:ShopUpdated', shopJson);
});

// Relay events from UI to Server
mp.events.add('VehicleShopAdmin:SaveShop', (shopJson: string) => {
    mp.events.callRemote('VehicleShopAdmin:SaveShop', shopJson);
});

mp.events.add('VehicleShopAdmin:DeleteShop', (id: number) => {
    mp.events.callRemote('VehicleShopAdmin:DeleteShop', id);
});

// Helper for UI asking for player pos
mp.events.add('VehicleShopAdmin:RequestPos', (field: string) => {
    const pos = mp.players.local.position;
    const heading = mp.players.local.getHeading();
    // Executing JS on browser to fill inputs
    browser.execute(`if(window.setEditingPos) window.setEditingPos('${field}', ${pos.x}, ${pos.y}, ${pos.z}, ${heading});`);
});

async function openAdminMenu() {
    try {
        const shopsJson = await mp.events.callRemoteProc('VehicleShopAdmin:GetShops');
        NUI.ToggleHud(false);
        NUI.SetFocus(true, true);
        NUI.call('VehicleShopAdmin:Open', shopsJson);
        isAdminMenuOpen = true;
    } catch (e) {
        mp.gui.chat.push('Error opening vehicle shop admin');
    }
}
