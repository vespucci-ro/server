import { Chat } from "@/nui/chat";
import { NUI } from "@/nui/browser";

mp.events.add('ClothingItemsShop:Buy', async (cost: number, purchaseDataString: string) => {
    if (cost > 0) {
        try {
            const success = await mp.events.callRemoteProc('shop:buyClothingItems', cost, purchaseDataString);
            if (success) {
                Chat.AddMessage(`Ai platit $${cost} pentru articolele din cos.`, 'success');
            } else {
                Chat.AddMessage(`Fonduri insuficiente! ($${cost})`, 'error');
            }
        } catch (e) {
            Chat.AddMessage('Eroare la procesarea tranzactiei.', 'error');
        }
    } else {
        Chat.AddMessage('Nu ai selectat niciun articol.', 'error');
    }
});

Chat.RegisterCommand('clothingshop', async (_args: string[]) => {
    try {
        const itemsJson = await mp.events.callRemoteProc('shop:getClothingItems');
        if (itemsJson && itemsJson !== "[]") {
            NUI.call('ClothingItemsShop:Show', itemsJson);
            NUI.SetFocus(true, true);
        } else {
            Chat.AddMessage('Nu s-au putut incarca articolele vestimentare.', 'error');
        }
    } catch (e) {
        console.error("[ClothingItemsShop] Eroare:", e);
        Chat.AddMessage('A aparut o eroare la deschiderea magazinului.', 'error');
    }
}, 0);

mp.events.add('ClothingItemsShop:Close', () => {
    NUI.call('ClothingItemsShop:Hide');
    NUI.SetFocus(false, false);
});

mp.events.add('Clothing:EquipItem', (componentId: number, drawable: number, textureId: number, propOrComponent: string) => {
    if (propOrComponent === 'prop') {
        mp.players.local.setPropIndex(componentId, drawable, textureId, true);
    } else {
        mp.players.local.setComponentVariation(componentId, drawable, textureId, 2);
    }
});

mp.events.add('Clothing:UnequipItem', (componentId: number, propOrComponent: string) => {
    if (propOrComponent === 'prop') {
        mp.players.local.clearProp(componentId);
    } else {
        // Defaults: 
        // 1(Mask)=0, 3(Torso)=15, 4(Legs)=14, 5(Bags)=0, 6(Shoes)=34, 7(Accessories)=0, 8(Undershirt)=15, 11(Tops)=15
        const defaultComponents: { [key: number]: number } = {
            1: 0,
            3: 15,
            4: 14,
            5: 0,
            6: 34,
            7: 0,
            8: 15,
            11: 15
        };
        const defaultDrawable = defaultComponents[componentId] ?? 0;
        mp.players.local.setComponentVariation(componentId, defaultDrawable, 0, 2);
    }
});
