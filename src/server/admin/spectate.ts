//@ts-nocheck
import { Chat } from '@/chat';
import { Core } from '@/core';

type SpectateState = {
	targetRgscId: number;
	targetDbId: number;
	targetName: string;
	targetAdmin: number;
	lastPosition: Vector3;
	lastDimension: number;
	lastAlpha: number;
};

const activeSpectators = new Map<number, SpectateState>();

function setSpectatorStateServer(player: PlayerMp, enabled: boolean) {
	if (enabled) {
		if (player.vehicle && mp.vehicles.exists(player.vehicle)) {
			player.removeFromVehicle();
		}
		player.alpha = 0;
		player.setVariable('noclip', true); // Reuse noclip variable for hidden state
		if (typeof (player as any).freezePosition === 'function') {
			(player as any).freezePosition(true);
		}
	} else {
		player.alpha = 255;
		player.setVariable('noclip', false);
		if (typeof (player as any).freezePosition === 'function') {
			(player as any).freezePosition(false);
		}
	}

	// Immediate sync for nearby players
	mp.players.callInRange(player.position, 200, enabled ? 'client:setEntityInvisible' : 'client:resetEntityAlpha', [player.id, -1]);
}

async function stopSpectateForPlayer(player: PlayerMp, notifyText?: string) {
	const spectatorRgscId = Number(player.rgscId);
	const state = activeSpectators.get(spectatorRgscId);
	if (!state) return false;

	setSpectatorStateServer(player, false);
	player.alpha = state.lastAlpha;
	player.dimension = state.lastDimension;
	player.position = new mp.Vector3(state.lastPosition.x, state.lastPosition.y, state.lastPosition.z);
	player.call('admin:spectate:stop');

	activeSpectators.delete(spectatorRgscId);
	if (notifyText) {
		Chat.SendMessageToPlayer(player, notifyText, 'system');
	}

	return true;
}

Chat.RegisterCommand(
	'spec',
	async (player: PlayerMp, args: string[]) => {
		const dbId = Number(args[0]);
		if (!Number.isInteger(dbId) || dbId <= 0) {
			Chat.SendMessageToPlayer(player, 'Utilizare: /spec [dbid]', 'system');
			return;
		}

		const targetPlayer = Core.GetPlayerById(dbId);
		if (!targetPlayer) {
			Chat.SendMessageToPlayer(player, `Jucatorul cu DB ID ${dbId} nu este online.`, 'error');
			return;
		}

		if (targetPlayer.id === player.id) {
			Chat.SendMessageToPlayer(player, 'Nu te poti specta pe tine.', 'error');
			return;
		}

		await stopSpectateForPlayer(player);

		const targetData = await Core.GetPlayerData(targetPlayer);
		const targetName = targetData?.character
			? `${targetData.character.name || ''} ${targetData.character.surname || ''}`.trim() || targetData.name || targetPlayer.name
			: targetData?.name || targetPlayer.name;

		const spectatorRgscId = Number(player.rgscId);
		activeSpectators.set(spectatorRgscId, {
			targetRgscId: Number(targetPlayer.rgscId),
			targetDbId: Number(targetData?.id || dbId),
			targetName: String(targetName || targetPlayer.name || 'Unknown'),
			targetAdmin: Number(targetData?.admin || 0),
			lastPosition: {
				x: player.position.x,
				y: player.position.y,
				z: player.position.z
			},
			lastDimension: Number(player.dimension || 0),
			lastAlpha: Number(player.alpha || 255)
		});

		setSpectatorStateServer(player, true);
		player.dimension = targetPlayer.dimension;
		player.position = new mp.Vector3(targetPlayer.position.x, targetPlayer.position.y, targetPlayer.position.z + 100.0);

		player.call('admin:spectate:start', [
			Number(targetPlayer.id),
			{
				name: targetName,
				dbId: Number(targetData?.id || dbId),
				admin: Number(targetData?.admin || 0)
			}
		]);

		Chat.SendMessageToPlayer(player, `Spectezi acum: ${targetName} (${Number(targetData?.id || dbId)}).`, 'success');
	},
	1
);

Chat.RegisterCommand(
	'specoff',
	async (player: PlayerMp) => {
		const stopped = await stopSpectateForPlayer(player, 'Ai iesit din spectate.');
		if (!stopped) {
			Chat.SendMessageToPlayer(player, 'Nu esti in spectate.', 'error');
		}
	},
	1
);

mp.events.add('playerQuit', async (player: PlayerMp) => {
	const quitterRgscId = Number(player.rgscId);

	if (activeSpectators.has(quitterRgscId)) {
		activeSpectators.delete(quitterRgscId);
	}

	const affectedSpectators: PlayerMp[] = [];
	mp.players.forEach((onlinePlayer) => {
		const state = activeSpectators.get(Number(onlinePlayer.rgscId));
		if (!state) return;
		if (state.targetRgscId === quitterRgscId) {
			affectedSpectators.push(onlinePlayer);
		}
	});

	for (const spectator of affectedSpectators) {
		await stopSpectateForPlayer(spectator, 'Spectate oprit: jucatorul s-a deconectat.');
	}
});

setInterval(() => {
	const spectatorsToStop: PlayerMp[] = [];

	mp.players.forEach((spectator) => {
		const state = activeSpectators.get(Number(spectator.rgscId));
		if (!state) return;

		let target: PlayerMp | null = null;
		mp.players.forEach((candidate) => {
			if (target) return;
			if (Number(candidate.rgscId) === state.targetRgscId) {
				target = candidate;
			}
		});

		if (!target || !mp.players.exists(target)) {
			spectatorsToStop.push(spectator);
			return;
		}

		setSpectatorStateServer(spectator, true);
		spectator.dimension = target.dimension;
		spectator.position = new mp.Vector3(target.position.x, target.position.y, target.position.z + 100.0);

		spectator.call('admin:spectate:sync', [
			{
				name: state.targetName,
				dbId: state.targetDbId,
				admin: state.targetAdmin,
				health: Number(target.health || 0),
				armour: Number(target.armour || 0),
				remoteId: Number(target.id)
			}
		]);
	});

	for (const spectator of spectatorsToStop) {
		stopSpectateForPlayer(spectator, 'Spectate oprit: tinta nu mai este disponibila.');
	}
}, 1000);
