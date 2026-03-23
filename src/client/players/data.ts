import { Core } from '@/core';
import { playAnim, playSyncedAnimation, stopAnim } from '@/miscs/animation';
import { Key } from '@/miscs/enums';

export let PlayerData = {} as any;
export let allPlayersData = new Map<number, any>();
export let player = mp.players.local;

let isPlayingAnimation = false;
let alwaysShowTags = false;
let lastRagdollAirFixAt = 0;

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

mp.events.add('Core:UpdateData', (data) => {
	PlayerData = typeof data === 'string' ? JSON.parse(data) : data;
});

let delKeyWasUp = true;

mp.events.add('render', () => {
	const local = mp.players.local;
	if (local && local.handle && !local.vehicle && local.isRagdoll() && mp.game.entity.isInAir(local.handle)) {
		const now = Date.now();
		if (now - lastRagdollAirFixAt > 120) {
			// Safety watchdog for rare no-gravity/freefall desync while ragdolled in air.
			local.freezePosition(false);
			mp.game.entity.detach(local.handle, true, false);
			mp.game.invoke('0x4A4722448F18EEF5', local.handle, true); // SET_ENTITY_HAS_GRAVITY
			lastRagdollAirFixAt = now;
		}
	}

	const delDown = mp.keys.isDown(Key.DELETE);

	// Refresh data once per key press
	if (delDown && delKeyWasUp) {
		delKeyWasUp = false;
		refreshAllPlayersData();
	} else if (!delDown) {
		delKeyWasUp = true;
	}

	const showFullTag = alwaysShowTags || delDown;

	if (showFullTag) {
		if (delDown && !isPlayingAnimation) {
			isPlayingAnimation = true;
			Core.Me('Se scarpina la ochi..');
			playSyncedAnimation(mp.players.local, 'anim@mp_player_intupperface_palm', 'idle_a', 8.0, 8.0, -1, 50, 0.0, false, false, false);
		}
	} else if (isPlayingAnimation) {
		isPlayingAnimation = false;
		stopAnim();
	}

	// OPTIMIZATION: Use getVariable for shared data (synchronized by server)
	mp.players.forEachInRange(mp.players.local.position, 10, (targetPlayer) => {
		const isAduty = targetPlayer.getVariable('aduty') === true;

		// 1. Render Aduty Tag
		// if (isAduty) {
		// 	const position = targetPlayer.position;
		// 	mp.game.graphics.drawText(`~p~ADMIN`, [position.x, position.y, position.z + 1.2], {
		// 		font: 0,
		// 		scale: [0.3, 0.3],
		// 		outline: true,
		// 		color: [255, 255, 255, 255]
		// 	});
		// }

		// 2. Render normal player tag if requested
		if (showFullTag) {
			const name = targetPlayer.getVariable('name');
			const dbid = targetPlayer.getVariable('dbid');
			const admin = targetPlayer.getVariable('admin') || 0;

			if (name) {
				const position = targetPlayer.position;
				// If they are on aduty, we draw the name slightly lower or we just don't draw the "ADMIN" part again.
				let textBlocks = `${name} (${dbid || '?'})`;
				if (admin > 0 && !isAduty) {
					textBlocks += `~n~~p~ADMIN`;
				}

				// Adjust Z so it doesn't overlap the aduty tag
				const zOffset = isAduty ? 1.0 : 1.2;

				mp.game.graphics.drawText(textBlocks, [position.x, position.y, position.z + zOffset], {
					font: 0,
					scale: [0.4, 0.4],
					outline: true,
					color: [255, 255, 255, 255]
				});
			}
		}
	});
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
