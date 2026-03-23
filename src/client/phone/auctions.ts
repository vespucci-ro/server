import { NUI } from '@/nui/browser';

const sendToUI = (eventName: string, payload: any) => {
	NUI.call(eventName, JSON.stringify(payload));
};

mp.events.add('phone:auctions:request', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:auctions:get');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:auctions:data', data);
	} catch (e) {
		sendToUI('phone:auctions:data', { success: false, auctions: [], adminLevel: 0 });
	}
});

mp.events.add('phone:auctions:getVehicles', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:auctions:getVehicles');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:auctions:vehicles', data);
	} catch (e) {
		sendToUI('phone:auctions:vehicles', { success: false, vehicles: [] });
	}
});

mp.events.add('phone:auctions:create', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:auctions:create', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:auctions:createResult', data);
	} catch (e) {
		sendToUI('phone:auctions:createResult', { success: false, message: 'Create failed' });
	}
});

mp.events.add('phone:auctions:bid', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:auctions:bid', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:auctions:bidResult', data);
	} catch (e) {
		sendToUI('phone:auctions:bidResult', { success: false, message: 'Bid failed' });
	}
});

mp.events.add('phone:auctions:cancel', async (auctionId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:auctions:cancel', auctionId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:auctions:cancelResult', data);
	} catch (e) {
		sendToUI('phone:auctions:cancelResult', { success: false, message: 'Cancel failed' });
	}
});

mp.events.add('phone:auctions:update', (payloadJson: string) => {
	try {
		const payload = JSON.parse(payloadJson || '{}');
		sendToUI('phone:auctions:update', payload);
	} catch (e) {
		// ignore
	}
});
