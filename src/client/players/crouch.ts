import { Keybinds } from '@/keybinds';
import { Key } from '@/miscs/enums';

const MOVEMENT_CLIP_SET = 'move_ped_crouched';
const STRAFE_CLIP_SET = 'move_ped_crouched_strafing';
const CLIP_SET_SWITCH_TIME = 0.25;
const INPUT_DUCK = 36;

class CrouchManager {
	private isCrouched = false;
	private readonly localPlayer = mp.players.local;

	constructor() {
		mp.game.streaming.requestClipSet(MOVEMENT_CLIP_SET);
		mp.game.streaming.requestClipSet(STRAFE_CLIP_SET);

		Keybinds.register('Toggle Crouch', true, () => {
			this.onToggleCrouchKey();
		}, Key.LEFT_CTRL, true);

		mp.events.add('render', () => {
			this.onRenderCheck();
		});

		mp.events.add('playerEnterVehicle', () => {
			if (this.isCrouched) {
				this.setCrouch(false);
			}
		});
	}

	private canCrouchNow(): boolean {
		if (this.localPlayer.vehicle) {
			return false;
		}

		const isDowned = Boolean(this.localPlayer.getVariable('isDowned'));
		if (isDowned) {
			return false;
		}

		return true;
	}

	private setCrouch(nextState: boolean): void {
		if (this.isCrouched === nextState) {
			return;
		}

		this.isCrouched = nextState;

		if (nextState) {
			this.localPlayer.setMovementClipset(MOVEMENT_CLIP_SET, CLIP_SET_SWITCH_TIME);
			this.localPlayer.setStrafeClipset(STRAFE_CLIP_SET);
			return;
		}

		this.localPlayer.resetMovementClipset(CLIP_SET_SWITCH_TIME);
		this.localPlayer.resetStrafeClipset();
	}

	public onToggleCrouchKey(): void {
		if (!this.canCrouchNow()) {
			if (this.isCrouched) {
				this.setCrouch(false);
			}
			return;
		}

		this.setCrouch(!this.isCrouched);
	}

	public onRenderCheck(): void {
		// Block native CTRL stealth so the key only controls custom crouch.
		mp.game.controls.disableControlAction(0, INPUT_DUCK, true);

		if (this.isCrouched && !this.canCrouchNow()) {
			this.setCrouch(false);
		}
	}
}

new CrouchManager();
