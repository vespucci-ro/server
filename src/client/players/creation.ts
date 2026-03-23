import { NUI } from '@/nui/browser';
import { player, PlayerData } from './data';
import { createCamera, destroyCamera } from '@/miscs/camera';
import { Chat } from '@/nui/chat';
import { Config } from '@shared/config';

const CHAR_CREATION_POS = new mp.Vector3(985.5306396484375, 58.91606521606445, 116.20152282714844);

const CHAR_CREATION_HEADING = 4.8189849853515625;

let creationActive = false;

async function waitForPlayerData() {
	while (!PlayerData) {
		await mp.game.waitAsync(100);
	}
}

async function fadeOut(duration = 1000) {
	mp.game.cam.doScreenFadeOut(duration);

	while (!mp.game.cam.isScreenFadedOut()) {
		await mp.game.waitAsync(50);
	}
}

async function fadeIn(duration = 1000) {
	mp.game.cam.doScreenFadeIn(duration);

	while (!mp.game.cam.isScreenFadedIn()) {
		await mp.game.waitAsync(50);
	}
}

async function loadIPL(ipl: string) {
	mp.game.streaming.requestIpl(ipl);

	while (!mp.game.streaming.isIplActive(ipl)) {
		await mp.game.waitAsync(100);
	}
}

async function loadModel(model: string) {
	const hash = mp.game.joaat(model);

	mp.game.streaming.requestModel(hash);

	while (!mp.game.streaming.hasModelLoaded(hash)) {
		await mp.game.waitAsync(50);
	}

	player.model = hash;

	mp.game.streaming.setModelAsNoLongerNeeded(hash);

	// Apply default starter clothes immediately after model change
	const defaultClothes = {
		components: [
			{ id: 1, drawable: 0, texture: 0, palette: 0 },
			{ id: 2, drawable: 151, texture: 0, palette: 0 },
			{ id: 3, drawable: 12, texture: 0, palette: 0 },
			{ id: 4, drawable: 233, texture: 0, palette: 0 },
			{ id: 5, drawable: 45, texture: 0, palette: 0 },
			{ id: 6, drawable: 170, texture: 0, palette: 0 },
			{ id: 7, drawable: 0, texture: 0, palette: 0 },
			{ id: 8, drawable: 15, texture: 0, palette: 0 },
			{ id: 9, drawable: 0, texture: 0, palette: 0 },
			{ id: 10, drawable: 0, texture: 0, palette: 2 },
			{ id: 11, drawable: 626, texture: 0, palette: 0 }
		],
		props: [
			{ id: 0, drawable: -1, texture: 0 },
			{ id: 1, drawable: -1, texture: 0 },
			{ id: 2, drawable: -1, texture: 0 },
			{ id: 6, drawable: -1, texture: 0 },
			{ id: 7, drawable: -1, texture: 0 }
		]
	};

	defaultClothes.components.forEach((comp) => {
		player.setComponentVariation(comp.id, comp.drawable, comp.texture, comp.palette);
	});

	defaultClothes.props.forEach((prop) => {
		if (prop.drawable === -1) {
			player.clearProp(prop.id);
		} else {
			player.setPropIndex(prop.id, prop.drawable, prop.texture, true);
		}
	});
}

function setupPlayerForCreation() {
	//@ts-ignore
	player.setVisible(true, true);
	player.setInvincible(true);
	player.freezePosition(true);
	player.setCollision(true, true);
}

function restorePlayerAfterCreation() {
	player.setInvincible(false);
	player.freezePosition(false);
	player.setCollision(true, true);
}

async function setupCreationEnvironment() {
	await loadIPL('vw_casino_penthouse');

	const interiorId = mp.game.interior.getInteriorAtCoords(976.636, 70.295, 115.164);

	if (interiorId !== 0) {
		const tint = 3;

		const props = [
			'Set_Pent_Tint_Shell',
			'Set_Pent_Pattern_01',
			'Set_Pent_Spa_Bar_Open',
			'Set_Pent_Media_Bar_Open',
			'Set_Pent_Dealer',
			'Set_Pent_Arcade_Modern',
			'Set_Pent_Bar_Clutter',
			'Set_Pent_Clutter_03',
			'set_pent_bar_light_02',
			'set_pent_bar_party_after'
		];

		for (let i = 1; i <= 9; i++) {
			mp.game.interior.disableInteriorProp(interiorId, `Set_Pent_Pattern_0${i}`);
		}

		for (const prop of props) {
			mp.game.interior.enableInteriorProp(interiorId, prop);

			mp.game.invoke('0xC1F1920BAF281317', interiorId, prop, tint);
		}

		mp.game.interior.refreshInterior(interiorId);
	}
}

async function startCreationFlow(hasName: boolean, hasAppearance: boolean, hasClothes: boolean) {
	creationActive = true;

	NUI.ToggleHud(false);

	destroyCamera();

	await fadeOut();

	await setupCreationEnvironment();

	player.position = CHAR_CREATION_POS;
	player.setHeading(CHAR_CREATION_HEADING);

	setupPlayerForCreation();

	// If player has appearance but no clothes, apply default clothes before showing UI
	if (hasAppearance && !hasClothes) {
		const defaultClothes = {
			components: [
				{ id: 1, drawable: 0, texture: 0, palette: 0 },
				{ id: 2, drawable: 151, texture: 0, palette: 0 },
				{ id: 3, drawable: 12, texture: 0, palette: 0 },
				{ id: 4, drawable: 233, texture: 0, palette: 0 },
				{ id: 5, drawable: 45, texture: 0, palette: 0 },
				{ id: 6, drawable: 170, texture: 0, palette: 0 },
				{ id: 7, drawable: 0, texture: 0, palette: 0 },
				{ id: 8, drawable: 15, texture: 0, palette: 0 },
				{ id: 9, drawable: 0, texture: 0, palette: 0 },
				{ id: 10, drawable: 0, texture: 0, palette: 2 },
				{ id: 11, drawable: 626, texture: 0, palette: 0 }
			],
			props: [
				{ id: 0, drawable: -1, texture: 0 },
				{ id: 1, drawable: -1, texture: 0 },
				{ id: 2, drawable: -1, texture: 0 },
				{ id: 6, drawable: -1, texture: 0 },
				{ id: 7, drawable: -1, texture: 0 }
			]
		};

		defaultClothes.components.forEach((comp) => {
			player.setComponentVariation(comp.id, comp.drawable, comp.texture, comp.palette);
		});

		defaultClothes.props.forEach((prop) => {
			if (prop.drawable === -1) {
				player.clearProp(prop.id);
			} else {
				player.setPropIndex(prop.id, prop.drawable, prop.texture, true);
			}
		});
	}

	createCamera(0);

	await mp.game.waitAsync(500);

	mp.events.call('rotateCam180');

	await fadeIn();

	if (!hasName || !hasAppearance) {
		NUI.call('showCharacterCreation');
	} else if (!hasClothes) {
		NUI.call('showClothesCreation');
	}
}

mp.events.add('Core:PlayerReady', async () => {
	await waitForPlayerData();

	const char = PlayerData?.character;

	const hasName = typeof char?.name === 'string' && char.name.trim().length > 0;

	const hasAppearance = char?.appearance && typeof char.appearance === 'object' && Object.keys(char.appearance).length > 0;

	const hasClothes = char?.clothes != null;

	if (hasName && hasAppearance && hasClothes) {
		return;
	}

	await startCreationFlow(hasName, hasAppearance, hasClothes);
});

mp.events.add('cl:setPlayerModel', async (model: string) => {
	await loadModel(model);
});

mp.events.add(
	'cl:createCharacter',
	async (model: string, nume: string, prenume: string, varsta: number, inaltime: number, nationality: string, gender: string) => {
		mp.events.callRemote('sv:createCharacter', model, nume, prenume, varsta, inaltime, nationality, gender);

		destroyCamera();

		await fadeOut();

		restorePlayerAfterCreation();

		NUI.call('hideCharacterCreation');

		await mp.game.waitAsync(500);

		player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);

		player.setHeading(Config.InitialSpawn.heading);

		mp.events.callRemote('creation:saveClothes');

		await fadeIn();

		NUI.ToggleHud(true);

		creationActive = false;
	}
);

mp.events.add('buyClothing', async () => {
	if (!creationActive) return;

	Chat.AddMessage('Hainele au fost salvate!', 'system');

	mp.events.callRemote('creation:saveClothes');

	destroyCamera();

	await fadeOut();

	restorePlayerAfterCreation();

	await fadeIn();

	NUI.ToggleHud(true);

	creationActive = false;
});

mp.events.add('cl:updateCharacterAppearance', (father, mother, similarity) => {
	mp.events.callRemote('sv:updateCharacterAppearance', father, mother, similarity);
});

mp.events.add('cl:updateFeature', (featureId, value) => {
	mp.events.callRemote('sv:updateFeature', featureId, value);
});

mp.events.add('cl:updateAppearance', (overlayId, style, opacity, variation) => {
	mp.events.callRemote('sv:updateAppearance', overlayId, style, opacity, variation);
});

mp.events.add('cl:updateComponent', (componentId, drawable, texture) => {
	player.setComponentVariation(componentId, drawable, texture, 0);

	mp.events.callRemote('sv:updateComponent', componentId, drawable, texture);
});

mp.events.add('cl:updateProp', (propId, drawable, texture) => {
	if (drawable === -1) player.clearProp(propId);
	else player.setPropIndex(propId, drawable, texture, true);

	mp.events.callRemote('sv:updateProp', propId, drawable, texture);
});

mp.events.add('cl:updateHairColor', (hairColor, highlightColor) => {
	mp.events.callRemote('sv:updateHairColor', hairColor, highlightColor);
});

mp.events.add('cl:updateEyeColor', (color) => {
	mp.events.callRemote('sv:updateEyeColor', color);
});

mp.events.add('zoomCamera', (delta) => {
	mp.events.call('adjustCameraZoom', delta);
});

mp.events.add('rotateCamera', (deltaX) => {
	const speed = 0.5;

	player.setHeading(player.getHeading() - deltaX * speed);
});

mp.events.add('adjustCameraHeight', (deltaY) => {
	mp.events.call('moveCameraVertical', deltaY);
});

// Handle loading clothing data for character creation
mp.events.add('loadClothingData', () => {
	const clothingItems: any[] = [];

	// Components: 3: Torso, 4: Pants, 5: Bag, 6: Shoes, 7: Accessories, 8: Undershirt, 9: Body Armor, 10: Decals, 11: Tops
	const componentIds = [3, 4, 5, 6, 7, 8, 9, 10, 11];
	componentIds.forEach((id) => {
		const currentDrawable = player.getDrawableVariation(id);
		clothingItems.push({
			isProp: false,
			id: id,
			max_drawable: player.getNumberOfDrawableVariations(id) - 1,
			current_drawable: currentDrawable,
			current_texture: player.getTextureVariation(id),
			max_texture: player.getNumberOfTextureVariations(id, currentDrawable) - 1
		});
	});

	// Props: 0: Hat, 1: Glasses, 2: Ears, 6: Watches, 7: Bracelets
	const propIds = [0, 1, 2, 6, 7];
	propIds.forEach((id) => {
		const currentDrawable = player.getPropIndex(id);
		const maxDrawable = player.getNumberOfPropDrawableVariations(id) - 1;
		const maxTexture = currentDrawable === -1 ? 0 : player.getNumberOfPropTextureVariations(id, currentDrawable) - 1;
		const currentTexture = currentDrawable === -1 ? 0 : player.getPropTextureIndex(id);

		clothingItems.push({
			isProp: true,
			id: id,
			max_drawable: maxDrawable,
			current_drawable: currentDrawable,
			current_texture: currentTexture,
			max_texture: Math.max(0, maxTexture)
		});
	});

	// Organize into categories
	const categories = [
		{ id: 'tops', name: 'HAINE SUS', items: [] as any[] },
		{ id: 'bottoms', name: 'PANTALONI', items: [] as any[] },
		{ id: 'shoes', name: 'INCALTAMINTE', items: [] as any[] },
		{ id: 'accessories', name: 'ACCESORII', items: [] as any[] },
		{ id: 'hats', name: 'PALARII & CASCI', items: [] as any[] },
		{ id: 'glasses', name: 'OCHELARI', items: [] as any[] },
		{ id: 'extras', name: 'EXTRA', items: [] as any[] }
	];

	clothingItems.forEach((item) => {
		let category = null;
		let name = '';

		if (item.isProp) {
			// Props mapping
			if (item.id === 0) {
				category = categories.find((c) => c.id === 'hats');
				name = 'PALARIE/CASCA';
			} else if (item.id === 1) {
				category = categories.find((c) => c.id === 'glasses');
				name = 'OCHELARI';
			} else if (item.id === 2 || item.id === 6 || item.id === 7) {
				category = categories.find((c) => c.id === 'accessories');
				name = item.id === 2 ? 'CERCEI' : item.id === 6 ? 'CEAS' : 'BRATARA';
			}
		} else {
			// Components mapping
			if (item.id === 11 || item.id === 3) {
				category = categories.find((c) => c.id === 'tops');
				name = item.id === 11 ? 'BLUZA/HAINA' : 'MAINI';
			} else if (item.id === 4) {
				category = categories.find((c) => c.id === 'bottoms');
				name = 'PANTALONI';
			} else if (item.id === 6) {
				category = categories.find((c) => c.id === 'shoes');
				name = 'INCALTAMINTE';
			} else if (item.id === 8) {
				category = categories.find((c) => c.id === 'tops');
				name = 'TRICOU';
			} else if (item.id === 5 || item.id === 7) {
				category = categories.find((c) => c.id === 'accessories');
				name = item.id === 5 ? 'GEANTA' : 'ACCESORII';
			} else if (item.id === 9 || item.id === 10) {
				category = categories.find((c) => c.id === 'extras');
				name = item.id === 9 ? 'VESTA' : 'EMBLEME';
			}
		}

		if (category) {
			item.name = name;
			category.items.push(item);
		}
	});

	// Send back to UI
	NUI.call('setClothingData', JSON.stringify(categories));
});
