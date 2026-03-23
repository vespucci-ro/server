import { Keybinds } from '@/keybinds';
import { NUI } from '@/nui/browser';
import { TextUI } from '@/nui/textui';
import { Key } from './enums';

export class Vector4 {
	x: number;
	y: number;
	z: number;
	heading: number;

	constructor(x: number = 0, y: number = 0, z: number = 0, heading: number = 0) {
		this.x = x;
		this.y = y;
		this.z = z;
		this.heading = heading;
	}
}

interface NPC {
	id: number;
	name: string;
	model: string;
	pos: { x: number; y: number; z: number; heading: number };
	description: string;
	tag: string;
	entity: PedMp;
	buttons: Array<{ id: number; text: string; callback: Function }>;
	scenario?: string;
}

export const NPC = {
	list: new Array<NPC>(),
	nextId: 0,
	create: async (
		name: string,
		model: string,
		pos: Vector4,
		description: string,
		tag: string,
		buttons: Array<{ id: number; text: string; callback: Function }>,
		scenario?: string
	) => {
		// request model
		while (!mp.game.streaming.hasModelLoaded(mp.game.joaat(model))) {
			mp.game.streaming.requestModel(mp.game.joaat(model));
			//await 100ms
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
		const npc: NPC = {
			id: NPC.nextId++,
			name,
			description,
			tag,
			pos,
			model,
			entity: mp.peds.new(mp.game.joaat(model), new mp.Vector3(pos.x, pos.y, pos.z), pos.heading),
			buttons,
			scenario
		};
		if (npc.scenario) {
			npc.entity.taskStartScenarioInPlace(npc.scenario, 0, true);
		}

		//put entity on ground properly ( z index)

		NPC.list.push(npc);
		return npc;
	}
};

let closestNPC: NPC | null = null;

// main render loop
mp.events.add('render', () => {
	let playerPos = mp.players.local.position;
	let minDist = 3;
	let tempClosest: NPC | null = null;

	for (let npc of NPC.list) {
		let dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, npc.pos.x, npc.pos.y, npc.pos.z);
		if (dist < minDist) {
			minDist = 3;
			tempClosest = npc;
		}

		// Draw name above NPC head
	}

	if (closestNPC && !tempClosest) {
		TextUI.Hide();
	}

	closestNPC = tempClosest;

	if (closestNPC) {
		let dist = mp.game.system.vdist(playerPos.x, playerPos.y, playerPos.z, closestNPC.pos.x, closestNPC.pos.y, closestNPC.pos.z);
		if (dist < 3) {
			TextUI.Show('E', `Vorbeste cu ${closestNPC.name}`);
			const headPos = new mp.Vector3(closestNPC.pos.x, closestNPC.pos.y, closestNPC.pos.z + 1.0);
			const screen = mp.game.graphics.world3dToScreen2d(headPos);
			if (screen) {
				mp.game.graphics.drawText(closestNPC.name, [screen.x, screen.y], {
					font: 0,
					color: [255, 255, 255, 255],
					scale: [0.25, 0.25],
					outline: false,
					centre: true
				});
			}
		} else {
			TextUI.Hide();
			closestNPC = null;
			tempClosest = null;
		}
	}
});

// --- camera handling ---
let npcCam: CameraMp | null = null;

Keybinds.register(
	'Interact NPC',
	true,
	() => {
		if (!closestNPC) return;

		// toggle camera off if already active
		if (npcCam) {
			mp.events.call('client::npc:detachCamera');
			NUI.call('talktonpc:hide');
			return;
		}

		const npc = closestNPC;
		const position = {
			x: npc.pos.x,
			y: npc.pos.y,
			z: npc.pos.z,
			heading: npc.pos.heading
		};

		mp.events.call('client::npc:attachCamera', JSON.stringify(position));

		NUI.SetFocus(true, true);
		NUI.call(
			'talktonpc:show',
			npc.id,
			npc.name,
			npc.description,
			npc.tag,
			JSON.stringify(npc.buttons.map((btn) => ({ id: btn.id, text: btn.text })))
		);
	},
	Key.E
);

// attach/detach camera events
mp.events.add({
	'client::npc:attachCamera': (position) => {
		position = JSON.parse(position);

		mp.players.local.setAlpha(0);

		npcCam = mp.cameras.new(
			'default',
			getCameraOffset(new mp.Vector3(position.x, position.y, position.z + 0.6), position.heading + 90, 1.4),
			new mp.Vector3(0, 0, 0),
			50
		);
		npcCam.pointAtCoord(position.x, position.y, position.z + 0.6);
		npcCam.setActive(true);
		mp.game.cam.renderScriptCams(true, true, 700, true, false);
	},

	'client::npc:detachCamera': () => {
		if (!npcCam) return;

		mp.game.cam.renderScriptCams(false, false, 0, true, false);
		npcCam.destroy();
		npcCam = null;

		mp.players.local.setAlpha(255);
	}
});

function getCameraOffset(pos: any, angle: any, dist: any) {
	angle = angle * 0.0174533;

	pos.y = pos.y + dist * Math.sin(angle);
	pos.x = pos.x + dist * Math.cos(angle);
	return pos;
}

// Example NPC

// close UI / camera when ESC or UI closes
mp.events.add('talktonpc:close', () => {
	mp.events.call('client::npc:detachCamera');
	NUI.SetFocus(false, false);
});

// button click
mp.events.add('talktonpc:buttonClick', (npcId, buttonId) => {
	const npc = NPC.list.find((n) => n.id === npcId);
	if (npc) {
		const button = npc.buttons.find((b) => b.id === buttonId);
		if (button && button.callback) {
			button.callback();
		}
	}

	mp.events.call('client::npc:detachCamera');
	NUI.call('talktonpc:hide');
	NUI.SetFocus(false, false);
});

// Driving School NPC
NPC.create(
	'Instructor Auto',
	'a_m_m_prolhost_01',
	new Vector4(214.5923, -1400.2769, 30.5835, -42.7307),
	'Salut! Ești pregătit să obții permisul de conducere?',
	'DRIVING_SCHOOL',
	[
		{
			id: 1,
			text: 'Deschide meniu examinare',
			callback: () => {
				NUI.call('DrivingSchool:Show');
				NUI.SetFocus(true, true);
			}
		},
		{
			id: 2,
			text: 'Nu acum, mulțumesc.',
			callback: () => { }
		}
	],
	'WORLD_HUMAN_CLIPBOARD'
);
