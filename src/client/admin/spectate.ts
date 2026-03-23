type SpectateUiInfo = {
	name: string;
	dbId: number;
	admin: number;
};

let isSpectating = false;
let targetRemoteId: number | null = null;
let spectateCam: CameraMp | null = null;
let spectateHealth = 0;
let spectateArmour = 0;
let orbitYawDeg = 0;
let orbitPitchDeg = 2;
let orbitRadius = 2.55;
let spectateInfo: SpectateUiInfo = {
	name: 'Unknown',
	dbId: 0,
	admin: 0
};

const ORBIT_RADIUS_DEFAULT = 2.55;
const ORBIT_RADIUS_MIN = 1.5;
const ORBIT_RADIUS_MAX = 5.0;
const ORBIT_SCROLL_STEP = 0.2;
const ORBIT_FOCUS_Z = 0.62;
const ORBIT_SENS_X = 7.5;
const ORBIT_SENS_Y = 5.8;

function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value));
}

function getOrbitCameraPos(target: PlayerMp) {
	const yawRad = orbitYawDeg * (Math.PI / 180);
	const pitchRad = orbitPitchDeg * (Math.PI / 180);

	const focusX = target.position.x;
	const focusY = target.position.y;
	const focusZ = target.position.z + ORBIT_FOCUS_Z;

	const horizontalRadius = orbitRadius * Math.cos(pitchRad);

	return {
		x: focusX + Math.sin(yawRad) * horizontalRadius,
		y: focusY + Math.cos(yawRad) * horizontalRadius,
		z: focusZ + Math.sin(pitchRad) * orbitRadius
	};
}

function disableSpectateControls() {
	mp.game.controls.disableControlAction(0, 30, true);
	mp.game.controls.disableControlAction(0, 31, true);
	mp.game.controls.disableControlAction(0, 32, true);
	mp.game.controls.disableControlAction(0, 33, true);
	mp.game.controls.disableControlAction(0, 34, true);
	mp.game.controls.disableControlAction(0, 35, true);
}

function resetLocalAppearance() {
	const localPlayer = mp.players.local;
	localPlayer.freezePosition(false);
	localPlayer.setVisible(true, false);
	localPlayer.setAlpha(255);
	localPlayer.setCollision(true, true);
	localPlayer.setInvincible(false);
}

function applySpectatorAppearance() {
	const localPlayer = mp.players.local;
	localPlayer.freezePosition(true);
	localPlayer.setVisible(false, false);
	localPlayer.setAlpha(0);
	localPlayer.setCollision(false, false);
	localPlayer.setInvincible(true);
}

function stopSpectateLocally() {
	if (spectateCam) {
		spectateCam.setActive(false);
		spectateCam.destroy();
		spectateCam = null;
	}
	mp.game.cam.renderScriptCams(false, false, 0, true, false);
	resetLocalAppearance();

	isSpectating = false;
	targetRemoteId = null;
	spectateHealth = 0;
	spectateArmour = 0;
	orbitYawDeg = 0;
	orbitPitchDeg = 2;
	orbitRadius = ORBIT_RADIUS_DEFAULT;
	spectateInfo = {
		name: 'Unknown',
		dbId: 0,
		admin: 0
	};
}

mp.events.add('admin:spectate:start', (remoteId: number, info: SpectateUiInfo) => {
	if (isSpectating) {
		stopSpectateLocally();
	}

	applySpectatorAppearance();

	const target = mp.players.atRemoteId(Number(remoteId));

	if (target && target.handle !== 0) {
		orbitYawDeg = Number(target.getHeading()) || 0;
		orbitPitchDeg = 2;
		orbitRadius = ORBIT_RADIUS_DEFAULT;
	}

	const camPos = target && target.handle !== 0
		? getOrbitCameraPos(target)
		: {
			x: mp.players.local.position.x,
			y: mp.players.local.position.y,
			z: mp.players.local.position.z + 2.0
		};

	spectateCam = mp.cameras.new('default', new mp.Vector3(camPos.x, camPos.y, camPos.z), new mp.Vector3(0, 0, 0), 55);
	spectateCam.setActive(true);
	mp.game.cam.renderScriptCams(true, false, 0, true, false);

	isSpectating = true;
	targetRemoteId = Number(remoteId);
	spectateInfo = {
		name: String(info?.name || target?.name || 'Unknown'),
		dbId: Number(info?.dbId || 0),
		admin: Number(info?.admin || 0)
	};
});

mp.events.add('admin:spectate:stop', () => {
	stopSpectateLocally();
});

mp.events.add('admin:spectate:sync', (payload: any) => {
	const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
	if (!data) return;

	spectateInfo = {
		name: String(data.name || spectateInfo.name || 'Unknown'),
		dbId: Number(data.dbId || spectateInfo.dbId || 0),
		admin: Number(data.admin || 0)
	};

	spectateHealth = Math.max(0, Math.floor(Number(data.health || 0)));
	spectateArmour = Math.max(0, Math.floor(Number(data.armour || 0)));

	if (Number.isInteger(Number(data.remoteId)) && Number(data.remoteId) >= 0) {
		targetRemoteId = Number(data.remoteId);
	}
});

mp.events.add('render', () => {
	if (!isSpectating || targetRemoteId === null) return;

	disableSpectateControls();

	const target = mp.players.atRemoteId(targetRemoteId);
	if (target && target.handle !== 0 && spectateCam) {
		const mouseX = mp.game.controls.getDisabledControlNormal(0, 1);
		const mouseY = mp.game.controls.getDisabledControlNormal(0, 2);
		const scrollUp = mp.game.controls.getDisabledControlNormal(0, 241);
		const scrollDown = mp.game.controls.getDisabledControlNormal(0, 242);

		orbitYawDeg += mouseX * ORBIT_SENS_X;
		orbitPitchDeg = clamp(orbitPitchDeg + mouseY * ORBIT_SENS_Y, -55, 45);

		if (scrollUp > 0.01) {
			orbitRadius = clamp(orbitRadius - ORBIT_SCROLL_STEP, ORBIT_RADIUS_MIN, ORBIT_RADIUS_MAX);
		}
		if (scrollDown > 0.01) {
			orbitRadius = clamp(orbitRadius + ORBIT_SCROLL_STEP, ORBIT_RADIUS_MIN, ORBIT_RADIUS_MAX);
		}

		const camPos = getOrbitCameraPos(target);
		spectateCam.setCoord(camPos.x, camPos.y, camPos.z);
		spectateCam.pointAtCoord(target.position.x, target.position.y, target.position.z + ORBIT_FOCUS_Z);

		spectateHealth = Math.max(0, Math.floor(target.getHealth()));
		spectateArmour = Math.max(0, Math.floor(target.getArmour()));

		const adminLine = spectateInfo.admin > 0 ? '~p~ADMIN' : '~r~NOT ADMIN';
		const infoText = `~p~${spectateInfo.name} ~w~(${spectateInfo.dbId})~n~${adminLine}~n~~w~HP: ~p~${spectateHealth} ~w~ARM: ~p~${spectateArmour}`;

		mp.game.graphics.drawText(infoText, [0.5, 0.89], {
			font: 0,
			scale: [0.45, 0.45],
			color: [255, 255, 255, 255],
			outline: true,
			centre: true
		});
		return;
	}

	mp.game.graphics.drawText('~r~Target not streamed yet...', [0.5, 0.89], {
		font: 0,
		scale: [0.45, 0.45],
		color: [255, 255, 255, 255],
		outline: true,
		centre: true
	});
});

mp.events.add('playerQuit', (player: PlayerMp) => {
	if (!isSpectating || targetRemoteId === null) return;
	if (player.remoteId !== targetRemoteId) return;
	stopSpectateLocally();
	mp.events.call('Notifications:Show', 'error', 'Spec', 'Tinta s-a deconectat.');
});
