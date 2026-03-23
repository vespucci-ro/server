import { NUI } from "@/nui/browser";

let isBlackjackOpen = false;

mp.events.add('blackjack:open', (balance: number) => {
    isBlackjackOpen = true;
    NUI.SetFocus(true, true);
    NUI.call('blackjack:open', balance);
});

mp.events.add('blackjack:update', (dataStr: string) => {
    if (!isBlackjackOpen) return;
    NUI.call('blackjack:update', dataStr);
});

// NUI -> Client -> Server
mp.events.add('blackjack:bet', (amount: number) => {
    mp.events.callRemote('blackjack:start', amount);
});

mp.events.add('blackjack:hit', () => {
    mp.events.callRemote('blackjack:hit');
});

mp.events.add('blackjack:stand', () => {
    mp.events.callRemote('blackjack:stand');
});

mp.events.add('blackjack:double', () => {
    mp.events.callRemote('blackjack:double');
});

mp.events.add('blackjack:close', () => {
    isBlackjackOpen = false;
    NUI.SetFocus(false, false);
    mp.events.callRemote('blackjack:reset');
});

// Command to open (can also be called from server command)
mp.events.add('blackjack:requestOpen', () => {
    mp.events.callRemote('blackjack:requestOpen');
});
