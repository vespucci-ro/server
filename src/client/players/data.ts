import { Core } from '@/core';
import { playAnim, playSyncedAnimation, stopAnim } from '@/miscs/animation';
import { Key } from '@/miscs/enums';

export let PlayerData = {} as any;
export let allPlayersData = new Map<number, any>();
export let player = mp.players.local;

let isPlayingAnimation = false;
let alwaysShowTags = false;

export function setAlwaysShowTags(state: boolean) {
	alwaysShowTags = state;
}

let dataFetchRetries = 0;

export const requestPlayerData = () => {
	mp.events
		.callRemoteProc('Core:GetData')
		.then((data) => {
			if (!data) {
				dataFetchRetries++;
				if (dataFetchRetries < 20) {
					setTimeout(requestPlayerData, 2000);
				}
				return;
			}

			PlayerData = typeof data === 'string' ? JSON.parse(data) : data;
			mp.events.call('Core:PlayerReady');
		})
		.catch((_err) => {
			dataFetchRetries++;
			if (dataFetchRetries < 20) {
				setTimeout(requestPlayerData, 2000);
			}
		});
};

const refreshAllPlayersData = () => {
	mp.events
		.callRemoteProc('Core:GetAllPlayersData')
		.then((res: any) => {
			const list = typeof res === 'string' ? JSON.parse(res) : res;
			if (Array.isArray(list)) {
				list.forEach((d: any) => allPlayersData.set(d.id, d));
			}
		})
		.catch(() => { });
};

mp.events.add('playerReady', () => { });

mp.events.add('Core:PlayerReady', () => {
	refreshAllPlayersData();
});

mp.events.add('Core:SendToAllData', (dataJson: string) => {
	const data = JSON.parse(dataJson);
	allPlayersData.set(data.id, data);
});

mp.events.add('Core:UpdateData', (data) => {
	PlayerData = typeof data === 'string' ? JSON.parse(data) : data;
});

let delKeyWasUp = true;

mp.events.add('render', () => {
	const delDown = mp.keys.isDown(Key.DELETE);

	// Refresh data once per key press
	if (delDown && delKeyWasUp) {
		delKeyWasUp = false;
		refreshAllPlayersData();
	} else if (!delDown) {
		delKeyWasUp = true;
	}

	if (allPlayersData.size > 0) {
		if (alwaysShowTags || delDown) {
			if (delDown && !isPlayingAnimation) {
				isPlayingAnimation = true;
				Core.Me('Se scarpina la ochi..');
				playSyncedAnimation(mp.players.local, 'anim@mp_player_intupperface_palm', 'idle_a', 8.0, 8.0, -1, 50, 0.0, false, false, false);
			}

			// OPTIMIZATION: Only iterate through streamed-in players
			mp.players.forEachInStreamRange((targetPlayer) => {
				const data = allPlayersData.get(targetPlayer.remoteId);
				if (data) {
					const position = targetPlayer.position;
					mp.game.graphics.drawText(
						`${data.name} (${data.dbid})~n~${data.admin > 0 ? '~p~ADMIN' : ''}`,
						[position.x, position.y, position.z + 1.2],
						{
							font: 0,
							scale: [0.4, 0.4],
							outline: true,
							color: [255, 255, 255, 255],
						}
					);
				}
			});
		} else if (isPlayingAnimation) {
			isPlayingAnimation = false;
			stopAnim();
		}
	}
});

// Check cuffed state on spawn
mp.events.add('client:checkCuffedState', () => {
	const cuffed = mp.players.local.getVariable('cuffed');
	if (cuffed) {
		playAnim('mp_arresting', 'idle', 8.0, 1.0, -1, 49, 0, false, false);
	}
});

mp.events.add('client:stopAllAnimations', () => {
	mp.players.local.clearTasks();
});

mp.events.add('client:setGodmode', (enable: boolean) => {
	mp.players.local.setInvincible(enable);
	mp.players.local.setProofs(enable, enable, enable, enable, enable, enable, enable, enable);
});

mp.events.add('entityStreamIn', (entity: EntityMp) => {
	if (entity.getVariable('noclip')) {
		entity.setAlpha(0);
		entity.setVisible(false, false);
	}
});

mp.events.add('client:setEntityInvisible', (playerId: number, vehicleId: number) => {
	const p = mp.players.atRemoteId(playerId);
	if (p && p.handle !== 0 && p.handle !== mp.players.local.handle) {
		p.setAlpha(0);
		p.setVisible(false, false);
	}
	if (vehicleId !== -1) {
		const v = mp.vehicles.atRemoteId(vehicleId);
		if (v && v.handle !== 0) {
			// Skip hiding vehicle locally if it's our own vehicle
			const localVeh = mp.players.local.vehicle;
			if (!localVeh || v.handle !== localVeh.handle) {
				v.setAlpha(0);
				v.setVisible(false, false);
			}
		}
	}
});

mp.events.add('client:resetEntityAlpha', (playerId: number, vehicleId: number) => {
	const p = mp.players.atRemoteId(playerId);
	if (p && p.handle !== 0) {
		p.setAlpha(255);
		p.setVisible(true, false);
	}
	if (vehicleId !== -1) {
		const v = mp.vehicles.atRemoteId(vehicleId);
		if (v && v.handle !== 0) {
			v.setAlpha(255);
			v.setVisible(true, false);
		}
	}
});
