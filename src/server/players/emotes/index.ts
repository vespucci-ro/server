import { Chat } from '@/chat';
import { loadDpEmoteCatalog } from './catalog';
import { ActiveEmoteState, ActivePropState, EmoteCategory, EmoteDefinition } from '@shared/emotes/types';

const catalog = loadDpEmoteCatalog();
const activeStates = new Map<number, ActiveEmoteState>();
const activeObjects = new Map<number, ObjectMp[]>();
const pendingSharedRequests = new Map<number, { fromPlayerId: number; emoteName: string; expiresAt: number }>();
const CATEGORY_ORDER: EmoteCategory[] = ['emotes', 'dances', 'props', 'shared', 'expressions', 'walks'];

function normalizeEmoteName(raw: string) {
	return String(raw || '').trim().toLowerCase();
}

function normalizeCategory(raw: string): EmoteCategory | null {
	const value = String(raw || '').trim().toLowerCase();
	if ((CATEGORY_ORDER as string[]).includes(value)) {
		return value as EmoteCategory;
	}
	return null;
}

function parsePlacement(values: number[] | undefined, bone = 60309) {
	// PropPlacement format in catalog: [x, y, z, rx, ry, rz]
	// bone is always passed separately via PropBone option
	const list = Array.isArray(values) ? values : [];
	return {
		bone: Math.trunc(Number.isFinite(Number(bone)) ? Number(bone) : 60309),
		x:  Number.isFinite(Number(list[0])) ? Number(list[0]) : 0,
		y:  Number.isFinite(Number(list[1])) ? Number(list[1]) : 0,
		z:  Number.isFinite(Number(list[2])) ? Number(list[2]) : 0,
		rx: Number.isFinite(Number(list[3])) ? Number(list[3]) : 0,
		ry: Number.isFinite(Number(list[4])) ? Number(list[4]) : 0,
		rz: Number.isFinite(Number(list[5])) ? Number(list[5]) : 0
	};
}

function distanceBetween(a: Vector3, b: Vector3) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	const dz = a.z - b.z;
	return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function findNearestPlayer(source: PlayerMp, maxDistance: number) {
	let nearest: PlayerMp | null = null;
	let bestDistance = Number.POSITIVE_INFINITY;

	mp.players.forEach((candidate) => {
		if (!candidate || candidate.id === source.id) return;
		if (!mp.players.exists(candidate)) return;
		if (candidate.dimension !== source.dimension) return;

		const dist = distanceBetween(source.position, candidate.position);
		if (dist <= maxDistance && dist < bestDistance) {
			bestDistance = dist;
			nearest = candidate;
		}
	});

	return nearest;
}

function clearExpiredSharedRequests() {
	const now = Date.now();
	for (const [targetId, request] of pendingSharedRequests.entries()) {
		if (request.expiresAt <= now) {
			pendingSharedRequests.delete(targetId);
		}
	}
}

function buildAnimRuntime(definition: EmoteDefinition) {
	const options = definition.options || {};
	const isLoop = Boolean(options.EmoteLoop);
	const isMoving = Boolean(options.EmoteMoving);
	const duration = typeof options.EmoteDuration === 'number' ? Number(options.EmoteDuration) : (isLoop ? -1 : -1);
	const flag = options.EmoteStuck ? 50 : (isMoving ? 49 : 1);

	return {
		speed: 8,
		speedMultiplier: 8,
		duration,
		flag,
		playbackRate: 0,
		lockX: false,
		lockY: false,
		lockZ: false
	};
}

function cleanupObjectsFor(playerId: number) {
	const objects = activeObjects.get(playerId);
	if (!objects || !objects.length) return;

	for (const object of objects) {
		if (!object) continue;
		if (mp.objects.exists(object)) {
			object.destroy();
		}
	}

	activeObjects.delete(playerId);
}

function stopSyncedEmote(targetPlayer: PlayerMp) {
	cleanupObjectsFor(targetPlayer.id);
	activeStates.delete(targetPlayer.id);

	if (mp.players.exists(targetPlayer)) {
		mp.players.callInRange(targetPlayer.position, 120, 'client:stopSyncedAnimation', [targetPlayer.id]);
	}
}

async function createPropForPlayer(targetPlayer: PlayerMp, modelName: string, placement: ReturnType<typeof parsePlacement>) {
	if (!modelName) return null;

	let object: ObjectMp;
	try {
		object = mp.objects.new(mp.joaat(modelName), targetPlayer.position, {
			dimension: targetPlayer.dimension,
			alpha: 255
		});
	} catch (error) {
		console.error('[EMOTES] Failed creating prop', modelName, error);
		return null;
	}

	await new Promise((resolve) => setTimeout(resolve, 250));
	if (!mp.players.exists(targetPlayer) || !mp.objects.exists(object)) {
		if (mp.objects.exists(object)) object.destroy();
		return null;
	}

	mp.players.callInRange(targetPlayer.position, 120, 'client:attachScenarioObject', [
		targetPlayer.id,
		object.id,
		placement.bone,
		placement.x,
		placement.y,
		placement.z,
		placement.rx,
		placement.ry,
		placement.rz
	]);

	return { object, state: { objectId: object.id, bone: placement.bone, x: placement.x, y: placement.y, z: placement.z, rx: placement.rx, ry: placement.ry, rz: placement.rz } as ActivePropState };
}

async function playSyncedEmote(targetPlayer: PlayerMp, definition: EmoteDefinition) {
	if (!mp.players.exists(targetPlayer)) return { success: false, message: 'Target player unavailable' };

	stopSyncedEmote(targetPlayer);

	if (definition.category === 'expressions') {
		mp.players.callInRange(targetPlayer.position, 120, 'client:playSyncedExpression', [targetPlayer.id, definition.anim]);
		activeStates.set(targetPlayer.id, {
			targetPlayerId: targetPlayer.id,
			emoteName: definition.name,
			dict: definition.dict,
			anim: definition.anim,
			speed: 0,
			speedMultiplier: 0,
			duration: -1,
			flag: 0,
			playbackRate: 0,
			lockX: false,
			lockY: false,
			lockZ: false,
			props: [],
			ptfx: undefined,
			startedAt: Date.now()
		});
		return { success: true, message: `Expression set: ${definition.displayName}` };
	}

	if (definition.category === 'walks') {
		targetPlayer.call('client:applyWalkStyle', [definition.dict]);
		return { success: true, message: `Walkstyle set: ${definition.displayName}` };
	}

	const runtime = buildAnimRuntime(definition);
	if (definition.dict === 'Scenario' || definition.dict === 'MaleScenario') {
		mp.players.callInRange(targetPlayer.position, 120, 'client:playSyncedScenario', [targetPlayer.id, definition.anim]);
	} else {
		mp.players.callInRange(targetPlayer.position, 120, 'client:playSyncedAnimation', [
			targetPlayer.id,
			definition.dict,
			definition.anim,
			runtime.speed,
			runtime.speedMultiplier,
			runtime.duration,
			runtime.flag,
			runtime.playbackRate,
			runtime.lockX,
			runtime.lockY,
			runtime.lockZ
		]);
	}

	const createdObjects: ObjectMp[] = [];
	const propStates: ActivePropState[] = [];
	const options = definition.options || {};

	if (options.Prop) {
		const placement = parsePlacement(options.PropPlacement, Number(options.PropBone || 60309));
		const created = await createPropForPlayer(targetPlayer, options.Prop, placement);
		if (created) {
			createdObjects.push(created.object);
			propStates.push(created.state);
		}
	}

	if (options.SecondProp) {
		const placement = parsePlacement(options.SecondPropPlacement, Number(options.SecondPropBone || 28422));
		const created = await createPropForPlayer(targetPlayer, options.SecondProp, placement);
		if (created) {
			createdObjects.push(created.object);
			propStates.push(created.state);
		}
	}

	if (createdObjects.length) {
		activeObjects.set(targetPlayer.id, createdObjects);
	}

	let ptfxState: ActiveEmoteState['ptfx'] = undefined;
	if (options.PtfxAsset && options.PtfxName) {
		const placement = Array.isArray(options.PtfxPlacement) ? options.PtfxPlacement.map((value) => Number(value || 0)) : [0, 0, 0, 0, 0, 0, 1];
		const preferredObject = createdObjects.length ? createdObjects[0] : null;
		const preferredObjectId = preferredObject && mp.objects.exists(preferredObject) ? Number(preferredObject.id) : null;

		ptfxState = {
			asset: String(options.PtfxAsset),
			name: String(options.PtfxName),
			placement,
			noProp: Boolean(options.PtfxNoProp),
			objectId: preferredObjectId
		};

		mp.players.callInRange(targetPlayer.position, 120, 'client:playSyncedPtfx', [
			targetPlayer.id,
			ptfxState.asset,
			ptfxState.name,
			ptfxState.placement,
			ptfxState.noProp,
			ptfxState.objectId
		]);
	}

	activeStates.set(targetPlayer.id, {
		targetPlayerId: targetPlayer.id,
		emoteName: definition.name,
		dict: definition.dict,
		anim: definition.anim,
		speed: runtime.speed,
		speedMultiplier: runtime.speedMultiplier,
		duration: runtime.duration,
		flag: runtime.flag,
		playbackRate: runtime.playbackRate,
		lockX: runtime.lockX,
		lockY: runtime.lockY,
		lockZ: runtime.lockZ,
		props: propStates,
		ptfx: ptfxState,
		startedAt: Date.now()
	});

	return {
		success: true,
		message: `Playing emote: ${definition.displayName}`,
		emote: definition.name
	};
}

async function requestSharedWithNearest(player: PlayerMp, emoteName: string, explicitTargetId?: number) {
	clearExpiredSharedRequests();

	const definition = findDefinitionByName(emoteName);
	if (!definition || definition.category !== 'shared') {
		return { success: false, message: 'Acest emote nu este shared.' };
	}

	let target: PlayerMp | null = null;
	if (Number(explicitTargetId || 0) > 0) {
		const candidate = mp.players.at(Number(explicitTargetId));
		if (candidate && mp.players.exists(candidate) && candidate.dimension === player.dimension) {
			target = candidate;
		}
	}

	if (!target) {
		target = findNearestPlayer(player, 3);
	}

	if (!target || !mp.players.exists(target)) {
		return { success: false, message: 'Nu este niciun jucator aproape pentru shared emote.' };
	}

	pendingSharedRequests.set(target.id, {
		fromPlayerId: player.id,
		emoteName: definition.name,
		expiresAt: Date.now() + 15000
	});

	target.call('Client:Emotes:SharedRequest', [JSON.stringify({
		fromPlayerId: player.id,
		fromName: player.name,
		emoteName: definition.name,
		displayName: definition.displayName,
		expiresInMs: 15000
	})]);

	Chat.SendMessageToPlayer(player, `Ai trimis request pentru ${definition.displayName} catre ${target.name}.`, 'info');
	Chat.SendMessageToPlayer(target, `${player.name} iti cere shared emote: ${definition.displayName}. /eaccept sau /edeny`, 'info');

	return { success: true, message: `Request trimis catre ${target.name}.` };
}

async function respondShared(player: PlayerMp, accepted: boolean) {
	clearExpiredSharedRequests();

	const request = pendingSharedRequests.get(player.id);
	if (!request) {
		return { success: false, message: 'Nu ai request shared activ.' };
	}

	pendingSharedRequests.delete(player.id);

	const requester = mp.players.at(request.fromPlayerId);
	if (!requester || !mp.players.exists(requester)) {
		return { success: false, message: 'Jucatorul care a trimis request-ul nu mai este online.' };
	}

	if (!accepted) {
		Chat.SendMessageToPlayer(player, 'Ai refuzat request-ul de shared emote.', 'info');
		Chat.SendMessageToPlayer(requester, `${player.name} a refuzat shared emote.`, 'error');
		return { success: true, message: 'Request refuzat.' };
	}

	if (requester.dimension !== player.dimension || distanceBetween(requester.position, player.position) > 4.5) {
		return { success: false, message: 'Jucatorul nu mai este suficient de aproape.' };
	}

	const sourceDefinition = findDefinitionByName(request.emoteName);
	if (!sourceDefinition || sourceDefinition.category !== 'shared') {
		return { success: false, message: 'Shared emote invalid.' };
	}

	const targetDefinition = sourceDefinition.targetEmote ? (findDefinitionByName(sourceDefinition.targetEmote) || sourceDefinition) : sourceDefinition;

	const offsetFront = Number(sourceDefinition.options?.SyncOffsetFront || 1.0);
	const headingRad = requester.heading * (Math.PI / 180);
	const targetX = requester.position.x - Math.sin(headingRad) * offsetFront;
	const targetY = requester.position.y + Math.cos(headingRad) * offsetFront;
	const targetZ = requester.position.z;

	player.position = new mp.Vector3(targetX, targetY, targetZ);
	player.heading = requester.heading - 180.0;

	await playSyncedEmote(requester, sourceDefinition);
	await playSyncedEmote(player, targetDefinition);

	Chat.SendMessageToPlayer(requester, `Shared emote acceptat (${sourceDefinition.displayName}).`, 'info');
	Chat.SendMessageToPlayer(player, `Shared emote pornit (${targetDefinition.displayName}).`, 'info');

	return { success: true, message: 'Shared emote pornit.' };
}

function findDefinitionByName(name: string) {
	const normalized = normalizeEmoteName(name);
	return catalog.byName[normalized] || null;
}

mp.events.addProc('Emotes:GetCatalog', async () => {
	const result = {
		success: true,
		stats: catalog.stats,
		categoryOrder: CATEGORY_ORDER,
		categories: Object.fromEntries(CATEGORY_ORDER.map((category) => [category, Number(catalog.categories[category]?.length || 0)]))
	};
	return JSON.stringify(result);
});

mp.events.addProc('Emotes:GetCatalogCategory', async (_player: PlayerMp, rawCategory: string) => {
	const category = normalizeCategory(rawCategory);
	if (!category) {
		return JSON.stringify({ success: false, message: 'Invalid category', category: rawCategory, items: [] });
	}

	// Strip to display-only fields — full EmoteDefinition objects make the payload too large
	// for browser.call() transport. CEF only needs name + displayName to render the list.
	const items = (catalog.categories[category] || []).map((e: EmoteDefinition) => ({
		name: e.name,
		displayName: e.displayName
	}));

	return JSON.stringify({
		success: true,
		category,
		items
	});
});

mp.events.addProc('Emotes:Play', async (player: PlayerMp, emoteName: string, targetPlayerId?: number) => {
	try {
		const definition = findDefinitionByName(emoteName);
		if (!definition) {
			return { success: false, message: 'Invalid emote name' };
		}

		if (definition.category === 'shared') {
			return await requestSharedWithNearest(player, definition.name, Number(targetPlayerId || 0));
		}

		const requestedTargetId = Number(targetPlayerId || 0);
		const targetPlayer = requestedTargetId > 0 ? mp.players.at(requestedTargetId) : player;
		if (!targetPlayer || !mp.players.exists(targetPlayer)) {
			return { success: false, message: 'Target not found' };
		}

		return await playSyncedEmote(targetPlayer, definition);
	} catch (error) {
		console.error('[EMOTES] Emotes:Play failed', error);
		return { success: false, message: 'Play emote failed' };
	}
});

mp.events.addProc('Emotes:RequestShared', async (player: PlayerMp, emoteName: string, targetPlayerId?: number) => {
	return await requestSharedWithNearest(player, emoteName, Number(targetPlayerId || 0));
});

mp.events.addProc('Emotes:RespondShared', async (player: PlayerMp, accepted: boolean) => {
	return await respondShared(player, Boolean(accepted));
});

mp.events.addProc('Emotes:Stop', async (player: PlayerMp, targetPlayerId?: number) => {
	const requestedTargetId = Number(targetPlayerId || 0);
	const targetPlayer = requestedTargetId > 0 ? mp.players.at(requestedTargetId) : player;
	if (!targetPlayer || !mp.players.exists(targetPlayer)) {
		return { success: false, message: 'Target not found' };
	}

	stopSyncedEmote(targetPlayer);
	return { success: true };
});

mp.events.addProc('Emotes:GetActiveStateFor', async (_viewer: PlayerMp, targetPlayerId: number) => {
	const state = activeStates.get(Number(targetPlayerId || 0));
	if (!state) {
		return { success: true, state: null };
	}
	return { success: true, state };
});

mp.events.add('playerQuit', (player: PlayerMp) => {
	cleanupObjectsFor(player.id);
	activeStates.delete(player.id);
});

Chat.RegisterCommand('e', async (player: PlayerMp, args: string[]) => {
	if (!args.length) {
		player.call('Client:Emotes:OpenMenu');
		return;
	}

	const raw = normalizeEmoteName(args.join(''));
	if (raw === 'c' || raw === 'cancel' || raw === 'stop') {
		stopSyncedEmote(player);
		return;
	}

	const definition = findDefinitionByName(raw);
	if (!definition) {
		Chat.SendMessageToPlayer(player, 'Emote invalid.', 'error');
		return;
	}

	if (definition.category === 'shared') {
		const requestResult = await requestSharedWithNearest(player, definition.name);
		if (!requestResult.success) {
			Chat.SendMessageToPlayer(player, String(requestResult.message || 'Shared request failed.'), 'error');
		}
		return;
	}

	const result = await playSyncedEmote(player, definition);
	if (!result?.success) {
		Chat.SendMessageToPlayer(player, String(result?.message || 'Emote failed'), 'error');
	}
}, 0);

Chat.RegisterCommand('emote', async (player: PlayerMp, args: string[]) => {
	if (!args.length) {
		player.call('Client:Emotes:OpenMenu');
		return;
	}

	const definition = findDefinitionByName(normalizeEmoteName(args.join('')));
	if (!definition) {
		Chat.SendMessageToPlayer(player, 'Emote invalid.', 'error');
		return;
	}

	const result = await playSyncedEmote(player, definition);
	if (!result?.success) {
		Chat.SendMessageToPlayer(player, String(result?.message || 'Emote failed'), 'error');
	}
}, 0);

Chat.RegisterCommand('walk', async (player: PlayerMp, args: string[]) => {
	if (!args.length) {
		Chat.SendMessageToPlayer(player, 'Usage: /walk [style]', 'info');
		return;
	}
	const definition = findDefinitionByName(normalizeEmoteName(args.join('')));
	if (!definition || definition.category !== 'walks') {
		Chat.SendMessageToPlayer(player, 'Walkstyle invalid.', 'error');
		return;
	}

	const result = await playSyncedEmote(player, definition);
	if (!result?.success) {
		Chat.SendMessageToPlayer(player, String(result?.message || 'Walk failed'), 'error');
	}
}, 0);

Chat.RegisterCommand('nearby', async (player: PlayerMp, args: string[]) => {
	if (!args.length) {
		Chat.SendMessageToPlayer(player, 'Usage: /nearby [sharedEmoteName]', 'info');
		return;
	}

	const emoteName = normalizeEmoteName(args[0]);
	const result = await requestSharedWithNearest(player, emoteName);
	if (!result.success) {
		Chat.SendMessageToPlayer(player, String(result.message || 'Shared request failed.'), 'error');
	}
}, 0);

Chat.RegisterCommand('emotes', (player: PlayerMp) => {
	const names = Object.keys(catalog.byName)
		.filter((name) => {
			const item = catalog.byName[name];
			return item && ['emotes', 'dances', 'props', 'shared'].includes(item.category);
		})
		.sort((a, b) => a.localeCompare(b));

	const preview = names.slice(0, 80).join(', ');
	Chat.SendMessageToPlayer(player, `Emotes (${names.length}): ${preview}${names.length > 80 ? ' ...' : ''}`, 'info');
}, 0);

Chat.RegisterCommand('walks', (player: PlayerMp) => {
	const names = catalog.categories.walks.map((item) => item.name).sort((a, b) => a.localeCompare(b));
	const preview = names.slice(0, 80).join(', ');
	Chat.SendMessageToPlayer(player, `Walks (${names.length}): ${preview}${names.length > 80 ? ' ...' : ''}`, 'info');
}, 0);

Chat.RegisterCommand('eaccept', async (player: PlayerMp) => {
	const result = await respondShared(player, true);
	if (!result.success) {
		Chat.SendMessageToPlayer(player, String(result.message || 'Nu ai request activ.'), 'error');
	}
}, 0);

Chat.RegisterCommand('edeny', async (player: PlayerMp) => {
	const result = await respondShared(player, false);
	if (!result.success) {
		Chat.SendMessageToPlayer(player, String(result.message || 'Nu ai request activ.'), 'error');
	}
}, 0);

console.log(`[EMOTES] Catalog loaded: ${JSON.stringify(catalog.stats)}`);
