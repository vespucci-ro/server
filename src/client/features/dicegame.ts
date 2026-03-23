import { NUI } from "@/nui/browser";

// From Radial Menu "Invită la Barbut" (Client -> CEF)
mp.events.add('diceGame:showInviteCreator', (data: string) => {
    NUI.call('diceGame:showInviteCreator', JSON.parse(data));
});

// From CEF (CEF -> Client -> Server)
mp.events.add('diceGame:sendInvite', (targetId: number, betAmount: number) => {
    mp.events.callRemote('diceGame:sendInvite', targetId, betAmount);
});

mp.events.add('diceGame:respondToInvite', (requesterId: number, betAmount: number, accepted: boolean) => {
    mp.events.callRemote('diceGame:respondToInvite', requesterId, betAmount, accepted);
});

mp.events.add('diceGame:roll', () => {
    mp.events.callRemote('diceGame:roll');
});

mp.events.add('diceGame:playAgain', () => {
    mp.events.callRemote('diceGame:playAgain');
});

mp.events.add('diceGame:leaveGame', () => {
    mp.events.callRemote('diceGame:leaveGame');
});

mp.events.add('diceGame:closeCreator', () => {
    mp.events.callRemote('diceGame:closeCreator');
});

// From Server (Server -> Client -> CEF)
mp.events.add('diceGame:showInvite', (data: string) => {
    NUI.call('diceGame:showInvite', data);
});

mp.events.add('diceGame:hideInvite', () => {
    NUI.call('diceGame:hideInvite');
});

mp.events.add('diceGame:showGame', (data: string) => {
    NUI.call('diceGame:showGame', data);
});

mp.events.add('diceGame:showResults', (data: string) => {
    NUI.call('diceGame:showResults', data);
});

mp.events.add('diceGame:forceClose', () => {
    NUI.call('diceGame:forceClose');
});
