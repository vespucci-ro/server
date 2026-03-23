// Client-side handler for keyring menu
import { NUI } from '@/nui/browser';

mp.events.add('client:showKeyringMenu', (itemId: string, keysJson: string) => {
    NUI.call('keyring:open', itemId, keysJson);
    NUI.SetFocus(true, true);
});

mp.events.add('keyring:shareKey', (itemId: string, keyIndex: number) => {
    mp.events.callRemote('Inventory:ShareKey', itemId, keyIndex);
});

mp.events.add('keyring:close', () => {
    NUI.SetFocus(false, false);
});
