export type EmoteCategory = 'emotes' | 'dances' | 'props' | 'shared' | 'expressions' | 'walks';

export interface EmoteOptions {
	EmoteLoop?: boolean;
	EmoteMoving?: boolean;
	EmoteStuck?: boolean;
	EmoteDuration?: number;
	SyncOffsetFront?: number;
	Prop?: string;
	PropBone?: number;
	PropPlacement?: number[];
	SecondProp?: string;
	SecondPropBone?: number;
	SecondPropPlacement?: number[];
	PtfxAsset?: string;
	PtfxName?: string;
	PtfxPlacement?: number[];
	PtfxWait?: number;
	PtfxNoProp?: boolean;
}

export interface EmoteDefinition {
	name: string;
	category: EmoteCategory;
	dict: string;
	anim: string;
	displayName: string;
	targetEmote?: string;
	options: EmoteOptions;
}

export interface EmoteCatalog {
	byName: Record<string, EmoteDefinition>;
	categories: Record<EmoteCategory, EmoteDefinition[]>;
	loadedAt: number;
	stats: Record<EmoteCategory, number>;
}

export interface ActivePropState {
	objectId: number;
	bone: number;
	x: number;
	y: number;
	z: number;
	rx: number;
	ry: number;
	rz: number;
}

export interface ActiveEmoteState {
	targetPlayerId: number;
	emoteName: string;
	dict: string;
	anim: string;
	speed: number;
	speedMultiplier: number;
	duration: number;
	flag: number;
	playbackRate: number;
	lockX: boolean;
	lockY: boolean;
	lockZ: boolean;
	props: ActivePropState[];
	ptfx?: {
		asset: string;
		name: string;
		placement: number[];
		noProp: boolean;
		objectId?: number | null;
	};
	startedAt: number;
}
