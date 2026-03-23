import { NUI } from '@/nui/browser';

mp.events.add('phone:banking:requestData', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:banking:getData');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		NUI.call('phone:banking:data', JSON.stringify(data));
	} catch (e) {
		console.error('[PHONE BANKING CLIENT] Failed to get data:', e);
	}
});

mp.events.add('phone:banking:transfer', async (phoneNumber: string, amount: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:banking:transfer', phoneNumber, amount);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		NUI.call('phone:banking:transferResult', JSON.stringify(data));
		if (data && typeof data.bank === 'number') {
			NUI.call('phone:banking:data', JSON.stringify({ bank: data.bank, name: data.name }));
		}
	} catch (e) {
		console.error('[PHONE BANKING CLIENT] Transfer failed:', e);
		NUI.call('phone:banking:transferResult', JSON.stringify({ success: false, message: 'Transfer failed.' }));
	}
});
