import { EmoteCatalog, EmoteCategory, EmoteDefinition } from '@shared/emotes/types';

let catalog = {
	byName: {
		drink: {
			name: 'drink',
			category: 'emotes',
			dict: 'mp_player_inteat@pnq',
			anim: 'loop',
			displayName: 'Drink',
			options: { EmoteMoving: true, EmoteDuration: 2500 }
		},
		beast: {
			name: 'beast',
			category: 'emotes',
			dict: 'anim@mp_fm_event@intro',
			anim: 'beast_transform',
			displayName: 'Beast',
			options: { EmoteMoving: true, EmoteDuration: 5000 }
		},
		chill: {
			name: 'chill',
			category: 'emotes',
			dict: 'switch@trevor@scares_tramp',
			anim: 'trev_scares_tramp_idle_tramp',
			displayName: 'Chill',
			options: { EmoteLoop: true }
		},
		cloudgaze: {
			name: 'cloudgaze',
			category: 'emotes',
			dict: 'switch@trevor@annoys_sunbathers',
			anim: 'trev_annoys_sunbathers_loop_girl',
			displayName: 'Cloudgaze',
			options: { EmoteLoop: true }
		},
		cloudgaze2: {
			name: 'cloudgaze2',
			category: 'emotes',
			dict: 'switch@trevor@annoys_sunbathers',
			anim: 'trev_annoys_sunbathers_loop_guy',
			displayName: 'Cloudgaze 2',
			options: { EmoteLoop: true }
		},
		prone: {
			name: 'prone',
			category: 'emotes',
			dict: 'missfbi3_sniping',
			anim: 'prone_dave',
			displayName: 'Prone',
			options: { EmoteLoop: true }
		},
		pullover: {
			name: 'pullover',
			category: 'emotes',
			dict: 'misscarsteal3pullover',
			anim: 'pull_over_right',
			displayName: 'Pullover',
			options: { EmoteMoving: true, EmoteDuration: 1300 }
		},
		idle: {
			name: 'idle',
			category: 'emotes',
			dict: 'anim@heists@heist_corona@team_idles@male_a',
			anim: 'idle',
			displayName: 'Idle',
			options: { EmoteLoop: true }
		},
		idle8: {
			name: 'idle8',
			category: 'emotes',
			dict: 'amb@world_human_hang_out_street@male_b@idle_a',
			anim: 'idle_b',
			displayName: 'Idle 8',
			options: {}
		},
		idle9: {
			name: 'idle9',
			category: 'emotes',
			dict: 'friends@fra@ig_1',
			anim: 'base_idle',
			displayName: 'Idle 9',
			options: { EmoteLoop: true }
		},
		idle10: {
			name: 'idle10',
			category: 'emotes',
			dict: 'mp_move@prostitute@m@french',
			anim: 'idle',
			displayName: 'Idle 10',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		idle11: {
			name: 'idle11',
			category: 'emotes',
			dict: 'random@countrysiderobbery',
			anim: 'idle_a',
			displayName: 'Idle 11',
			options: { EmoteLoop: true }
		},
		idle2: {
			name: 'idle2',
			category: 'emotes',
			dict: 'anim@heists@heist_corona@team_idles@female_a',
			anim: 'idle',
			displayName: 'Idle 2',
			options: { EmoteLoop: true }
		},
		idle3: {
			name: 'idle3',
			category: 'emotes',
			dict: 'anim@heists@humane_labs@finale@strip_club',
			anim: 'ped_b_celebrate_loop',
			displayName: 'Idle 3',
			options: { EmoteLoop: true }
		},
		idle4: {
			name: 'idle4',
			category: 'emotes',
			dict: 'anim@mp_celebration@idles@female',
			anim: 'celebration_idle_f_a',
			displayName: 'Idle 4',
			options: { EmoteLoop: true }
		},
		idle5: {
			name: 'idle5',
			category: 'emotes',
			dict: 'anim@mp_corona_idles@female_b@idle_a',
			anim: 'idle_a',
			displayName: 'Idle 5',
			options: { EmoteLoop: true }
		},
		idle6: {
			name: 'idle6',
			category: 'emotes',
			dict: 'anim@mp_corona_idles@male_c@idle_a',
			anim: 'idle_a',
			displayName: 'Idle 6',
			options: { EmoteLoop: true }
		},
		idle7: {
			name: 'idle7',
			category: 'emotes',
			dict: 'anim@mp_corona_idles@male_d@idle_a',
			anim: 'idle_a',
			displayName: 'Idle 7',
			options: { EmoteLoop: true }
		},
		wait3: {
			name: 'wait3',
			category: 'emotes',
			dict: 'amb@world_human_hang_out_street@female_hold_arm@idle_a',
			anim: 'idle_a',
			displayName: 'Wait 3',
			options: { EmoteLoop: true }
		},
		idledrunk: {
			name: 'idledrunk',
			category: 'emotes',
			dict: 'random@drunk_driver_1',
			anim: 'drunk_driver_stand_loop_dd1',
			displayName: 'Idle Drunk',
			options: { EmoteLoop: true }
		},
		idledrunk2: {
			name: 'idledrunk2',
			category: 'emotes',
			dict: 'random@drunk_driver_1',
			anim: 'drunk_driver_stand_loop_dd2',
			displayName: 'Idle Drunk 2',
			options: { EmoteLoop: true }
		},
		idledrunk3: {
			name: 'idledrunk3',
			category: 'emotes',
			dict: 'missarmenian2',
			anim: 'standing_idle_loop_drunk',
			displayName: 'Idle Drunk 3',
			options: { EmoteLoop: true }
		},
		airguitar: {
			name: 'airguitar',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@air_guitar',
			anim: 'air_guitar',
			displayName: 'Air Guitar',
			options: {}
		},
		airsynth: {
			name: 'airsynth',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@air_synth',
			anim: 'air_synth',
			displayName: 'Air Synth',
			options: {}
		},
		argue: {
			name: 'argue',
			category: 'emotes',
			dict: 'misscarsteal4@actor',
			anim: 'actor_berating_loop',
			displayName: 'Argue',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		argue2: {
			name: 'argue2',
			category: 'emotes',
			dict: 'oddjobs@assassinate@vice@hooker',
			anim: 'argue_a',
			displayName: 'Argue 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		bartender: {
			name: 'bartender',
			category: 'emotes',
			dict: 'anim@amb@clubhouse@bar@drink@idle_a',
			anim: 'idle_a_bartender',
			displayName: 'Bartender',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		blowkiss: {
			name: 'blowkiss',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@blow_kiss',
			anim: 'blow_kiss',
			displayName: 'Blow Kiss',
			options: {}
		},
		blowkiss2: {
			name: 'blowkiss2',
			category: 'emotes',
			dict: 'anim@mp_player_intselfieblow_kiss',
			anim: 'exit',
			displayName: 'Blow Kiss 2',
			options: { EmoteMoving: true, EmoteDuration: 2000 }
		},
		curtsy: {
			name: 'curtsy',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationpaired@f_f_sarcastic',
			anim: 'sarcastic_left',
			displayName: 'Curtsy',
			options: {}
		},
		bringiton: {
			name: 'bringiton',
			category: 'emotes',
			dict: 'misscommon@response',
			anim: 'bring_it_on',
			displayName: 'Bring It On',
			options: { EmoteMoving: true, EmoteDuration: 3000 }
		},
		comeatmebro: {
			name: 'comeatmebro',
			category: 'emotes',
			dict: 'mini@triathlon',
			anim: 'want_some_of_this',
			displayName: 'Come at me bro',
			options: { EmoteMoving: true, EmoteDuration: 2000 }
		},
		cop2: { name: 'cop2', category: 'walks', dict: 'move_m@business@b', anim: '', displayName: 'Cop2', options: {} },
		cop3: { name: 'cop3', category: 'walks', dict: 'move_m@business@c', anim: '', displayName: 'Cop3', options: {} },
		crossarms: {
			name: 'crossarms',
			category: 'emotes',
			dict: 'amb@world_human_hang_out_street@female_arms_crossed@idle_a',
			anim: 'idle_a',
			displayName: 'Crossarms',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		crossarms2: {
			name: 'crossarms2',
			category: 'emotes',
			dict: 'amb@world_human_hang_out_street@male_c@idle_a',
			anim: 'idle_b',
			displayName: 'Crossarms 2',
			options: { EmoteMoving: true }
		},
		crossarms3: {
			name: 'crossarms3',
			category: 'emotes',
			dict: 'anim@heists@heist_corona@single_team',
			anim: 'single_team_loop_boss',
			displayName: 'Crossarms 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		crossarms4: {
			name: 'crossarms4',
			category: 'emotes',
			dict: 'random@street_race',
			anim: '_car_b_lookout',
			displayName: 'Crossarms 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		crossarms5: {
			name: 'crossarms5',
			category: 'emotes',
			dict: 'anim@amb@nightclub@peds@',
			anim: 'rcmme_amanda1_stand_loop_cop',
			displayName: 'Crossarms 5',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		foldarms2: {
			name: 'foldarms2',
			category: 'emotes',
			dict: 'anim@amb@nightclub@peds@',
			anim: 'rcmme_amanda1_stand_loop_cop',
			displayName: 'Fold Arms 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		crossarms6: {
			name: 'crossarms6',
			category: 'emotes',
			dict: 'random@shop_gunstore',
			anim: '_idle',
			displayName: 'Crossarms 6',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		foldarms: {
			name: 'foldarms',
			category: 'emotes',
			dict: 'anim@amb@business@bgen@bgen_no_work@',
			anim: 'stand_phone_phoneputdown_idle_nowork',
			displayName: 'Fold Arms',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		crossarmsside: {
			name: 'crossarmsside',
			category: 'emotes',
			dict: 'rcmnigel1a_band_groupies',
			anim: 'base_m2',
			displayName: 'Crossarms Side',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		damn: {
			name: 'damn',
			category: 'emotes',
			dict: 'gestures@m@standing@casual',
			anim: 'gesture_damn',
			displayName: 'Damn',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		damn2: {
			name: 'damn2',
			category: 'emotes',
			dict: 'anim@am_hold_up@male',
			anim: 'shoplift_mid',
			displayName: 'Damn 2',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		pointdown: {
			name: 'pointdown',
			category: 'emotes',
			dict: 'gestures@f@standing@casual',
			anim: 'gesture_hand_down',
			displayName: 'Point Down',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		surrender: {
			name: 'surrender',
			category: 'emotes',
			dict: 'random@arrests@busted',
			anim: 'idle_a',
			displayName: 'Surrender',
			options: { EmoteLoop: true }
		},
		facepalm2: {
			name: 'facepalm2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@face_palm',
			anim: 'face_palm',
			displayName: 'Facepalm 2',
			options: { EmoteMoving: true, EmoteDuration: 8000 }
		},
		facepalm: {
			name: 'facepalm',
			category: 'emotes',
			dict: 'random@car_thief@agitated@idle_a',
			anim: 'agitated_idle_a',
			displayName: 'Facepalm',
			options: { EmoteMoving: true, EmoteDuration: 8000 }
		},
		facepalm3: {
			name: 'facepalm3',
			category: 'emotes',
			dict: 'missminuteman_1ig_2',
			anim: 'tasered_2',
			displayName: 'Facepalm 3',
			options: { EmoteMoving: true, EmoteDuration: 8000 }
		},
		facepalm4: {
			name: 'facepalm4',
			category: 'emotes',
			dict: 'anim@mp_player_intupperface_palm',
			anim: 'idle_a',
			displayName: 'Facepalm 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		fallover: {
			name: 'fallover',
			category: 'emotes',
			dict: 'random@drunk_driver_1',
			anim: 'drunk_fall_over',
			displayName: 'Fall Over',
			options: {}
		},
		fallover2: { name: 'fallover2', category: 'emotes', dict: 'mp_suicide', anim: 'pistol', displayName: 'Fall Over 2', options: {} },
		fallover3: { name: 'fallover3', category: 'emotes', dict: 'mp_suicide', anim: 'pill', displayName: 'Fall Over 3', options: {} },
		fallover4: {
			name: 'fallover4',
			category: 'emotes',
			dict: 'friends@frf@ig_2',
			anim: 'knockout_plyr',
			displayName: 'Fall Over 4',
			options: {}
		},
		fallover5: {
			name: 'fallover5',
			category: 'emotes',
			dict: 'anim@gangops@hostage@',
			anim: 'victim_fail',
			displayName: 'Fall Over 5',
			options: {}
		},
		fallasleep: {
			name: 'fallasleep',
			category: 'emotes',
			dict: 'mp_sleep',
			anim: 'sleep_loop',
			displayName: 'Fall Asleep',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		fightme: {
			name: 'fightme',
			category: 'emotes',
			dict: 'anim@deathmatch_intros@unarmed',
			anim: 'intro_male_unarmed_c',
			displayName: 'Fight Me',
			options: {}
		},
		fightme2: {
			name: 'fightme2',
			category: 'emotes',
			dict: 'anim@deathmatch_intros@unarmed',
			anim: 'intro_male_unarmed_e',
			displayName: 'Fight Me 2',
			options: {}
		},
		finger: {
			name: 'finger',
			category: 'emotes',
			dict: 'anim@mp_player_intselfiethe_bird',
			anim: 'idle_a',
			displayName: 'Finger',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		finger2: {
			name: 'finger2',
			category: 'emotes',
			dict: 'anim@mp_player_intupperfinger',
			anim: 'idle_a_fp',
			displayName: 'Finger 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		handshake: {
			name: 'handshake',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'handshake_guy_a',
			displayName: 'Handshake',
			options: { EmoteMoving: true, EmoteDuration: 3000, SyncOffsetFront: 0.9 },
			targetEmote: 'handshake2'
		},
		handshake2: {
			name: 'handshake2',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'handshake_guy_b',
			displayName: 'Handshake 2',
			options: { EmoteMoving: true, EmoteDuration: 3000 },
			targetEmote: 'handshake'
		},
		wait4: {
			name: 'wait4',
			category: 'emotes',
			dict: 'amb@world_human_hang_out_street@Female_arm_side@idle_a',
			anim: 'idle_a',
			displayName: 'Wait 4',
			options: { EmoteLoop: true }
		},
		wait5: {
			name: 'wait5',
			category: 'emotes',
			dict: 'missclothing',
			anim: 'idle_storeclerk',
			displayName: 'Wait 5',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait6: {
			name: 'wait6',
			category: 'emotes',
			dict: 'timetable@amanda@ig_2',
			anim: 'ig_2_base_amanda',
			displayName: 'Wait 6',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait7: {
			name: 'wait7',
			category: 'emotes',
			dict: 'rcmnigel1cnmt_1c',
			anim: 'base',
			displayName: 'Wait 7',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait8: {
			name: 'wait8',
			category: 'emotes',
			dict: 'rcmjosh1',
			anim: 'idle',
			displayName: 'Wait 8',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait9: {
			name: 'wait9',
			category: 'emotes',
			dict: 'rcmjosh2',
			anim: 'josh_2_intp1_base',
			displayName: 'Wait 9',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait10: {
			name: 'wait10',
			category: 'emotes',
			dict: 'timetable@amanda@ig_3',
			anim: 'ig_3_base_tracy',
			displayName: 'Wait 10',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait11: {
			name: 'wait11',
			category: 'emotes',
			dict: 'misshair_shop@hair_dressers',
			anim: 'keeper_base',
			displayName: 'Wait 11',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		hiking: { name: 'hiking', category: 'walks', dict: 'move_m@hiking', anim: '', displayName: 'Hiking', options: {} },
		hug: {
			name: 'hug',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'kisses_guy_a',
			displayName: 'Hug',
			options: { EmoteMoving: false, EmoteDuration: 5000, SyncOffsetFront: 1.05 },
			targetEmote: 'hug2'
		},
		hug2: {
			name: 'hug2',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'kisses_guy_b',
			displayName: 'Hug 2',
			options: { EmoteMoving: false, EmoteDuration: 5000, SyncOffsetFront: 1.13 },
			targetEmote: 'hug'
		},
		hug3: { name: 'hug3', category: 'emotes', dict: 'mp_ped_interaction', anim: 'hugs_guy_a', displayName: 'Hug 3', options: {} },
		inspect: { name: 'inspect', category: 'emotes', dict: 'random@train_tracks', anim: 'idle_e', displayName: 'Inspect', options: {} },
		jazzhands: {
			name: 'jazzhands',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@jazz_hands',
			anim: 'jazz_hands',
			displayName: 'Jazzhands',
			options: { EmoteMoving: true, EmoteDuration: 6000 }
		},
		jog2: {
			name: 'jog2',
			category: 'emotes',
			dict: 'amb@world_human_jog_standing@male@idle_a',
			anim: 'idle_a',
			displayName: 'Jog 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		jog3: {
			name: 'jog3',
			category: 'emotes',
			dict: 'amb@world_human_jog_standing@female@idle_a',
			anim: 'idle_a',
			displayName: 'Jog 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		jog4: {
			name: 'jog4',
			category: 'emotes',
			dict: 'amb@world_human_power_walker@female@idle_a',
			anim: 'idle_a',
			displayName: 'Jog 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		jog5: {
			name: 'jog5',
			category: 'emotes',
			dict: 'move_m@joy@a',
			anim: 'walk',
			displayName: 'Jog 5',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		jumpingjacks: {
			name: 'jumpingjacks',
			category: 'emotes',
			dict: 'timetable@reunited@ig_2',
			anim: 'jimmy_getknocked',
			displayName: 'Jumping Jacks',
			options: { EmoteLoop: true }
		},
		kneel2: { name: 'kneel2', category: 'emotes', dict: 'rcmextreme3', anim: 'idle', displayName: 'Kneel 2', options: { EmoteLoop: true } },
		kneel3: {
			name: 'kneel3',
			category: 'emotes',
			dict: 'amb@world_human_bum_wash@male@low@idle_a',
			anim: 'idle_a',
			displayName: 'Kneel 3',
			options: { EmoteLoop: true }
		},
		knock: {
			name: 'knock',
			category: 'emotes',
			dict: 'timetable@jimmy@doorknock@',
			anim: 'knockdoor_idle',
			displayName: 'Knock',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		knock2: {
			name: 'knock2',
			category: 'emotes',
			dict: 'missheistfbi3b_ig7',
			anim: 'lift_fibagent_loop',
			displayName: 'Knock 2',
			options: { EmoteLoop: true }
		},
		knucklecrunch: {
			name: 'knucklecrunch',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@knuckle_crunch',
			anim: 'knuckle_crunch',
			displayName: 'Knuckle Crunch',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		lapdance: { name: 'lapdance', category: 'emotes', dict: 'mp_safehouse', anim: 'lap_dance_girl', displayName: 'Lapdance', options: {} },
		lean2: {
			name: 'lean2',
			category: 'emotes',
			dict: 'amb@world_human_leaning@female@wall@back@hand_up@idle_a',
			anim: 'idle_a',
			displayName: 'Lean 2',
			options: { EmoteLoop: true }
		},
		lean3: {
			name: 'lean3',
			category: 'emotes',
			dict: 'amb@world_human_leaning@female@wall@back@holding_elbow@idle_a',
			anim: 'idle_a',
			displayName: 'Lean 3',
			options: { EmoteLoop: true }
		},
		lean4: {
			name: 'lean4',
			category: 'emotes',
			dict: 'amb@world_human_leaning@male@wall@back@foot_up@idle_a',
			anim: 'idle_a',
			displayName: 'Lean 4',
			options: { EmoteLoop: true }
		},
		lean5: {
			name: 'lean5',
			category: 'emotes',
			dict: 'amb@world_human_leaning@male@wall@back@hands_together@idle_b',
			anim: 'idle_b',
			displayName: 'Lean 5',
			options: { EmoteLoop: true }
		},
		leanflirt: {
			name: 'leanflirt',
			category: 'emotes',
			dict: 'random@street_race',
			anim: '_car_a_flirt_girl',
			displayName: 'Lean Flirt',
			options: { EmoteLoop: true }
		},
		leanbar2: {
			name: 'leanbar2',
			category: 'emotes',
			dict: 'amb@prop_human_bum_shopping_cart@male@idle_a',
			anim: 'idle_c',
			displayName: 'Lean Bar 2',
			options: { EmoteLoop: true }
		},
		leanbar3: {
			name: 'leanbar3',
			category: 'emotes',
			dict: 'anim@amb@nightclub@lazlow@ig1_vip@',
			anim: 'clubvip_base_laz',
			displayName: 'Lean Bar 3',
			options: { EmoteLoop: true }
		},
		leanbar4: {
			name: 'leanbar4',
			category: 'emotes',
			dict: 'anim@heists@prison_heist',
			anim: 'ped_b_loop_a',
			displayName: 'Lean Bar 4',
			options: { EmoteLoop: true }
		},
		leanhigh: {
			name: 'leanhigh',
			category: 'emotes',
			dict: 'anim@mp_ferris_wheel',
			anim: 'idle_a_player_one',
			displayName: 'Lean High',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		leanhigh2: {
			name: 'leanhigh2',
			category: 'emotes',
			dict: 'anim@mp_ferris_wheel',
			anim: 'idle_a_player_two',
			displayName: 'Lean High 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		leanside: {
			name: 'leanside',
			category: 'emotes',
			dict: 'timetable@mime@01_gc',
			anim: 'idle_a',
			displayName: 'Leanside',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		leanside2: {
			name: 'leanside2',
			category: 'emotes',
			dict: 'misscarstealfinale',
			anim: 'packer_idle_1_trevor',
			displayName: 'Leanside 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		leanside3: {
			name: 'leanside3',
			category: 'emotes',
			dict: 'misscarstealfinalecar_5_ig_1',
			anim: 'waitloop_lamar',
			displayName: 'Leanside 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		leanside4: {
			name: 'leanside4',
			category: 'emotes',
			dict: 'misscarstealfinalecar_5_ig_1',
			anim: 'waitloop_lamar',
			displayName: 'Leanside 4',
			options: { EmoteLoop: true, EmoteMoving: false }
		},
		leanside5: {
			name: 'leanside5',
			category: 'emotes',
			dict: 'rcmjosh2',
			anim: 'josh_2_intp1_base',
			displayName: 'Leanside 5',
			options: { EmoteLoop: true, EmoteMoving: false }
		},
		me: {
			name: 'me',
			category: 'emotes',
			dict: 'gestures@f@standing@casual',
			anim: 'gesture_me_hard',
			displayName: 'Me',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		mechanic: {
			name: 'mechanic',
			category: 'emotes',
			dict: 'mini@repair',
			anim: 'fixing_a_ped',
			displayName: 'Mechanic',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		mechanic2: {
			name: 'mechanic2',
			category: 'emotes',
			dict: 'amb@world_human_vehicle_mechanic@male@base',
			anim: 'idle_a',
			displayName: 'Mechanic 2',
			options: { EmoteLoop: true }
		},
		mechanic3: {
			name: 'mechanic3',
			category: 'emotes',
			dict: 'anim@amb@clubhouse@tutorial@bkr_tut_ig3@',
			anim: 'machinic_loop_mechandplayer',
			displayName: 'Mechanic 3',
			options: { EmoteLoop: true }
		},
		mechanic4: {
			name: 'mechanic4',
			category: 'emotes',
			dict: 'anim@amb@clubhouse@tutorial@bkr_tut_ig3@',
			anim: 'machinic_loop_mechandplayer',
			displayName: 'Mechanic 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		medic2: {
			name: 'medic2',
			category: 'emotes',
			dict: 'amb@medic@standing@tendtodead@base',
			anim: 'base',
			displayName: 'Medic 2',
			options: { EmoteLoop: true }
		},
		meditate: {
			name: 'meditate',
			category: 'emotes',
			dict: 'rcmcollect_paperleadinout@',
			anim: 'meditiate_idle',
			displayName: 'Meditiate',
			options: {}
		},
		meditate2: {
			name: 'meditate2',
			category: 'emotes',
			dict: 'rcmepsilonism3',
			anim: 'ep_3_rcm_marnie_meditating',
			displayName: 'Meditiate 2',
			options: {}
		},
		meditate3: { name: 'meditate3', category: 'emotes', dict: 'rcmepsilonism3', anim: 'base_loop', displayName: 'Meditiate 3', options: {} },
		metal: { name: 'metal', category: 'emotes', dict: 'anim@mp_player_intincarrockstd@ps@', anim: 'idle_a', displayName: 'Metal', options: {} },
		no: {
			name: 'no',
			category: 'emotes',
			dict: 'anim@heists@ornate_bank@chat_manager',
			anim: 'fail',
			displayName: 'No',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		no2: {
			name: 'no2',
			category: 'emotes',
			dict: 'mp_player_int_upper_nod',
			anim: 'mp_player_int_nod_no',
			displayName: 'No 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		nosepick: {
			name: 'nosepick',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@nose_pick',
			anim: 'nose_pick',
			displayName: 'Nose Pick',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		noway: {
			name: 'noway',
			category: 'emotes',
			dict: 'gestures@m@standing@casual',
			anim: 'gesture_no_way',
			displayName: 'No Way',
			options: { EmoteMoving: true, EmoteDuration: 1500 }
		},
		ok: {
			name: 'ok',
			category: 'emotes',
			dict: 'anim@mp_player_intselfiedock',
			anim: 'idle_a',
			displayName: 'OK',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		outofbreath: {
			name: 'outofbreath',
			category: 'emotes',
			dict: 're@construction',
			anim: 'out_of_breath',
			displayName: 'Out of Breath',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		pickup: { name: 'pickup', category: 'emotes', dict: 'random@domestic', anim: 'pickup_low', displayName: 'Pickup', options: {} },
		push: {
			name: 'push',
			category: 'emotes',
			dict: 'missfinale_c2ig_11',
			anim: 'pushcar_offcliff_f',
			displayName: 'Push',
			options: { EmoteLoop: true }
		},
		push2: {
			name: 'push2',
			category: 'emotes',
			dict: 'missfinale_c2ig_11',
			anim: 'pushcar_offcliff_m',
			displayName: 'Push 2',
			options: { EmoteLoop: true }
		},
		point: {
			name: 'point',
			category: 'emotes',
			dict: 'gestures@f@standing@casual',
			anim: 'gesture_point',
			displayName: 'Point',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		pushup: {
			name: 'pushup',
			category: 'emotes',
			dict: 'amb@world_human_push_ups@male@idle_a',
			anim: 'idle_d',
			displayName: 'Pushup',
			options: { EmoteLoop: true }
		},
		countdown: {
			name: 'countdown',
			category: 'emotes',
			dict: 'random@street_race',
			anim: 'grid_girl_race_start',
			displayName: 'Countdown',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		pointright: {
			name: 'pointright',
			category: 'emotes',
			dict: 'mp_gun_shop_tut',
			anim: 'indicate_right',
			displayName: 'Point Right',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		salute: {
			name: 'salute',
			category: 'emotes',
			dict: 'anim@mp_player_intincarsalutestd@ds@',
			anim: 'idle_a',
			displayName: 'Salute',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		salute2: {
			name: 'salute2',
			category: 'emotes',
			dict: 'anim@mp_player_intincarsalutestd@ps@',
			anim: 'idle_a',
			displayName: 'Salute 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		salute3: {
			name: 'salute3',
			category: 'emotes',
			dict: 'anim@mp_player_intuppersalute',
			anim: 'idle_a',
			displayName: 'Salute 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		scared: { name: 'scared', category: 'walks', dict: 'move_f@scared', anim: '', displayName: 'Scared', options: {} },
		scared2: {
			name: 'scared2',
			category: 'emotes',
			dict: 'random@homelandsecurity',
			anim: 'knees_loop_girl',
			displayName: 'Scared 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		screwyou: {
			name: 'screwyou',
			category: 'emotes',
			dict: 'misscommon@response',
			anim: 'screw_you',
			displayName: 'Screw You',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		shakeoff: {
			name: 'shakeoff',
			category: 'emotes',
			dict: 'move_m@_idles@shake_off',
			anim: 'shakeoff_1',
			displayName: 'Shake Off',
			options: { EmoteMoving: true, EmoteDuration: 3500 }
		},
		shot: { name: 'shot', category: 'emotes', dict: 'random@dealgonewrong', anim: 'idle_a', displayName: 'Shot', options: { EmoteLoop: true } },
		sleep: {
			name: 'sleep',
			category: 'emotes',
			dict: 'timetable@tracy@sleep@',
			anim: 'idle_c',
			displayName: 'Sleep',
			options: { EmoteLoop: true }
		},
		shrug: {
			name: 'shrug',
			category: 'emotes',
			dict: 'gestures@f@standing@casual',
			anim: 'gesture_shrug_hard',
			displayName: 'Shrug',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		shrug2: {
			name: 'shrug2',
			category: 'emotes',
			dict: 'gestures@m@standing@casual',
			anim: 'gesture_shrug_hard',
			displayName: 'Shrug 2',
			options: { EmoteMoving: true, EmoteDuration: 1000 }
		},
		sit: {
			name: 'sit',
			category: 'emotes',
			dict: 'anim@amb@business@bgen@bgen_no_work@',
			anim: 'sit_phone_phoneputdown_idle_nowork',
			displayName: 'Sit',
			options: { EmoteLoop: true }
		},
		sit2: { name: 'sit2', category: 'emotes', dict: 'rcm_barry3', anim: 'barry_3_sit_loop', displayName: 'Sit 2', options: { EmoteLoop: true } },
		sit3: {
			name: 'sit3',
			category: 'emotes',
			dict: 'amb@world_human_picnic@male@idle_a',
			anim: 'idle_a',
			displayName: 'Sit 3',
			options: { EmoteLoop: true }
		},
		sit4: {
			name: 'sit4',
			category: 'emotes',
			dict: 'amb@world_human_picnic@female@idle_a',
			anim: 'idle_a',
			displayName: 'Sit 4',
			options: { EmoteLoop: true }
		},
		sit5: {
			name: 'sit5',
			category: 'emotes',
			dict: 'anim@heists@fleeca_bank@ig_7_jetski_owner',
			anim: 'owner_idle',
			displayName: 'Sit 5',
			options: { EmoteLoop: true }
		},
		sit6: {
			name: 'sit6',
			category: 'emotes',
			dict: 'timetable@jimmy@mics3_ig_15@',
			anim: 'idle_a_jimmy',
			displayName: 'Sit 6',
			options: { EmoteLoop: true }
		},
		sit7: {
			name: 'sit7',
			category: 'emotes',
			dict: 'anim@amb@nightclub@lazlow@lo_alone@',
			anim: 'lowalone_base_laz',
			displayName: 'Sit 7',
			options: { EmoteLoop: true }
		},
		sit8: {
			name: 'sit8',
			category: 'emotes',
			dict: 'timetable@jimmy@mics3_ig_15@',
			anim: 'mics3_15_base_jimmy',
			displayName: 'Sit 8',
			options: { EmoteLoop: true }
		},
		sit9: {
			name: 'sit9',
			category: 'emotes',
			dict: 'amb@world_human_stupor@male@idle_a',
			anim: 'idle_a',
			displayName: 'Sit 9',
			options: { EmoteLoop: true }
		},
		sitlean: {
			name: 'sitlean',
			category: 'emotes',
			dict: 'timetable@tracy@ig_14@',
			anim: 'ig_14_base_tracy',
			displayName: 'Sit Lean',
			options: { EmoteLoop: true }
		},
		sitsad: {
			name: 'sitsad',
			category: 'emotes',
			dict: 'anim@amb@business@bgen@bgen_no_work@',
			anim: 'sit_phone_phoneputdown_sleeping-noworkfemale',
			displayName: 'Sit Sad',
			options: { EmoteLoop: true }
		},
		sitscared: {
			name: 'sitscared',
			category: 'emotes',
			dict: 'anim@heists@ornate_bank@hostages@hit',
			anim: 'hit_loop_ped_b',
			displayName: 'Sit Scared',
			options: { EmoteLoop: true }
		},
		sitscared2: {
			name: 'sitscared2',
			category: 'emotes',
			dict: 'anim@heists@ornate_bank@hostages@ped_c@',
			anim: 'flinch_loop',
			displayName: 'Sit Scared 2',
			options: { EmoteLoop: true }
		},
		sitscared3: {
			name: 'sitscared3',
			category: 'emotes',
			dict: 'anim@heists@ornate_bank@hostages@ped_e@',
			anim: 'flinch_loop',
			displayName: 'Sit Scared 3',
			options: { EmoteLoop: true }
		},
		sitdrunk: {
			name: 'sitdrunk',
			category: 'emotes',
			dict: 'timetable@amanda@drunk@base',
			anim: 'base',
			displayName: 'Sit Drunk',
			options: { EmoteLoop: true }
		},
		sitchair2: {
			name: 'sitchair2',
			category: 'emotes',
			dict: 'timetable@ron@ig_5_p3',
			anim: 'ig_5_p3_base',
			displayName: 'Sit Chair 2',
			options: { EmoteLoop: true }
		},
		sitchair3: {
			name: 'sitchair3',
			category: 'emotes',
			dict: 'timetable@reunited@ig_10',
			anim: 'base_amanda',
			displayName: 'Sit Chair 3',
			options: { EmoteLoop: true }
		},
		sitchair4: {
			name: 'sitchair4',
			category: 'emotes',
			dict: 'timetable@ron@ig_3_couch',
			anim: 'base',
			displayName: 'Sit Chair 4',
			options: { EmoteLoop: true }
		},
		sitchair5: {
			name: 'sitchair5',
			category: 'emotes',
			dict: 'timetable@jimmy@mics3_ig_15@',
			anim: 'mics3_15_base_tracy',
			displayName: 'Sit Chair 5',
			options: { EmoteLoop: true }
		},
		sitchair6: {
			name: 'sitchair6',
			category: 'emotes',
			dict: 'timetable@maid@couch@',
			anim: 'base',
			displayName: 'Sit Chair 6',
			options: { EmoteLoop: true }
		},
		sitchairside: {
			name: 'sitchairside',
			category: 'emotes',
			dict: 'timetable@ron@ron_ig_2_alt1',
			anim: 'ig_2_alt1_base',
			displayName: 'Sit Chair Side',
			options: { EmoteLoop: true }
		},
		situp: {
			name: 'situp',
			category: 'emotes',
			dict: 'amb@world_human_sit_ups@male@idle_a',
			anim: 'idle_a',
			displayName: 'Sit Up',
			options: { EmoteLoop: true }
		},
		clapangry: {
			name: 'clapangry',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'angry_clap_a_player_a',
			displayName: 'Clap Angry',
			options: { EmoteLoop: true }
		},
		slowclap3: {
			name: 'slowclap3',
			category: 'emotes',
			dict: 'anim@mp_player_intupperslow_clap',
			anim: 'idle_a',
			displayName: 'Slow Clap 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		clap: {
			name: 'clap',
			category: 'emotes',
			dict: 'amb@world_human_cheering@male_a',
			anim: 'base',
			displayName: 'Clap',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		slowclap: {
			name: 'slowclap',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@slow_clap',
			anim: 'slow_clap',
			displayName: 'Slow Clap',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		slowclap2: {
			name: 'slowclap2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationmale@slow_clap',
			anim: 'slow_clap',
			displayName: 'Slow Clap 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		smell: {
			name: 'smell',
			category: 'emotes',
			dict: 'move_p_m_two_idles@generic',
			anim: 'fidget_sniff_fingers',
			displayName: 'Smell',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		stickup: {
			name: 'stickup',
			category: 'shared',
			dict: 'random@countryside_gang_fight',
			anim: 'biker_02_stickup_loop',
			displayName: 'Stick Up',
			options: { EmoteLoop: true, EmoteMoving: true },
			targetEmote: 'stickupscared'
		},
		stumble: {
			name: 'stumble',
			category: 'emotes',
			dict: 'misscarsteal4@actor',
			anim: 'stumble',
			displayName: 'Stumble',
			options: { EmoteLoop: true }
		},
		stunned: {
			name: 'stunned',
			category: 'emotes',
			dict: 'stungun@standing',
			anim: 'damage',
			displayName: 'Stunned',
			options: { EmoteLoop: true }
		},
		sunbathe: {
			name: 'sunbathe',
			category: 'emotes',
			dict: 'amb@world_human_sunbathe@male@back@base',
			anim: 'base',
			displayName: 'Sunbathe',
			options: { EmoteLoop: true }
		},
		sunbathe2: {
			name: 'sunbathe2',
			category: 'emotes',
			dict: 'amb@world_human_sunbathe@female@back@base',
			anim: 'base',
			displayName: 'Sunbathe 2',
			options: { EmoteLoop: true }
		},
		t: {
			name: 't',
			category: 'emotes',
			dict: 'missfam5_yoga',
			anim: 'a2_pose',
			displayName: 'T',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		t2: { name: 't2', category: 'emotes', dict: 'mp_sleep', anim: 'bind_pose_180', displayName: 'T 2', options: { EmoteLoop: true } },
		think5: {
			name: 'think5',
			category: 'emotes',
			dict: 'mp_cp_welcome_tutthink',
			anim: 'b_think',
			displayName: 'Think 5',
			options: { EmoteMoving: true, EmoteDuration: 2000 }
		},
		think: {
			name: 'think',
			category: 'emotes',
			dict: 'misscarsteal4@aliens',
			anim: 'rehearsal_base_idle_director',
			displayName: 'Think',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		think3: {
			name: 'think3',
			category: 'emotes',
			dict: 'timetable@tracy@ig_8@base',
			anim: 'base',
			displayName: 'Think 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		think2: {
			name: 'think2',
			category: 'emotes',
			dict: 'missheist_jewelleadinout',
			anim: 'jh_int_outro_loop_a',
			displayName: 'Think 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		thumbsup3: {
			name: 'thumbsup3',
			category: 'emotes',
			dict: 'anim@mp_player_intincarthumbs_uplow@ds@',
			anim: 'enter',
			displayName: 'Thumbs Up 3',
			options: { EmoteMoving: true, EmoteDuration: 3000 }
		},
		thumbsup2: {
			name: 'thumbsup2',
			category: 'emotes',
			dict: 'anim@mp_player_intselfiethumbs_up',
			anim: 'idle_a',
			displayName: 'Thumbs Up 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		thumbsup: {
			name: 'thumbsup',
			category: 'emotes',
			dict: 'anim@mp_player_intupperthumbs_up',
			anim: 'idle_a',
			displayName: 'Thumbs Up',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		type: {
			name: 'type',
			category: 'emotes',
			dict: 'anim@heists@prison_heiststation@cop_reactions',
			anim: 'cop_b_idle',
			displayName: 'Type',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		type2: {
			name: 'type2',
			category: 'emotes',
			dict: 'anim@heists@prison_heistig1_p1_guard_checks_bus',
			anim: 'loop',
			displayName: 'Type 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		type3: {
			name: 'type3',
			category: 'emotes',
			dict: 'mp_prison_break',
			anim: 'hack_loop',
			displayName: 'Type 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		type4: { name: 'type4', category: 'emotes', dict: 'mp_fbi_heist', anim: 'loop', displayName: 'Type 4', options: { EmoteLoop: true } },
		warmth: {
			name: 'warmth',
			category: 'emotes',
			dict: 'amb@world_human_stand_fire@male@idle_a',
			anim: 'idle_a',
			displayName: 'Warmth',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave4: {
			name: 'wave4',
			category: 'emotes',
			dict: 'random@mugging5',
			anim: '001445_01_gangintimidation_1_female_idle_b',
			displayName: 'Wave 4',
			options: { EmoteMoving: true, EmoteDuration: 3000 }
		},
		wave2: {
			name: 'wave2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@wave',
			anim: 'wave',
			displayName: 'Wave 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave3: {
			name: 'wave3',
			category: 'emotes',
			dict: 'friends@fra@ig_1',
			anim: 'over_here_idle_a',
			displayName: 'Wave 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave: {
			name: 'wave',
			category: 'emotes',
			dict: 'friends@frj@ig_1',
			anim: 'wave_a',
			displayName: 'Wave',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave5: {
			name: 'wave5',
			category: 'emotes',
			dict: 'friends@frj@ig_1',
			anim: 'wave_b',
			displayName: 'Wave 5',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave6: {
			name: 'wave6',
			category: 'emotes',
			dict: 'friends@frj@ig_1',
			anim: 'wave_c',
			displayName: 'Wave 6',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave7: {
			name: 'wave7',
			category: 'emotes',
			dict: 'friends@frj@ig_1',
			anim: 'wave_d',
			displayName: 'Wave 7',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave8: {
			name: 'wave8',
			category: 'emotes',
			dict: 'friends@frj@ig_1',
			anim: 'wave_e',
			displayName: 'Wave 8',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wave9: {
			name: 'wave9',
			category: 'emotes',
			dict: 'gestures@m@standing@casual',
			anim: 'gesture_hello',
			displayName: 'Wave 9',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		whistle: {
			name: 'whistle',
			category: 'emotes',
			dict: 'taxi_hail',
			anim: 'hail_taxi',
			displayName: 'Whistle',
			options: { EmoteMoving: true, EmoteDuration: 1300 }
		},
		whistle2: {
			name: 'whistle2',
			category: 'emotes',
			dict: 'rcmnigel1c',
			anim: 'hailing_whistle_waive_a',
			displayName: 'Whistle 2',
			options: { EmoteMoving: true, EmoteDuration: 2000 }
		},
		yeah: {
			name: 'yeah',
			category: 'emotes',
			dict: 'anim@mp_player_intupperair_shagging',
			anim: 'idle_a',
			displayName: 'Yeah',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		lift: {
			name: 'lift',
			category: 'emotes',
			dict: 'random@hitch_lift',
			anim: 'idle_f',
			displayName: 'Lift',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		lol: {
			name: 'lol',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@paired@no_props@',
			anim: 'laugh_a_player_b',
			displayName: 'LOL',
			options: { EmoteLoop: true }
		},
		lol2: {
			name: 'lol2',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'giggle_a_player_b',
			displayName: 'LOL 2',
			options: { EmoteLoop: true }
		},
		statue2: {
			name: 'statue2',
			category: 'emotes',
			dict: 'fra_0_int-1',
			anim: 'cs_lamardavis_dual-1',
			displayName: 'Statue 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		statue3: {
			name: 'statue3',
			category: 'emotes',
			dict: 'club_intro2-0',
			anim: 'csb_englishdave_dual-0',
			displayName: 'Statue 3',
			options: { EmoteLoop: true }
		},
		gangsign: {
			name: 'gangsign',
			category: 'emotes',
			dict: 'mp_player_int_uppergang_sign_a',
			anim: 'mp_player_int_gang_sign_a',
			displayName: 'Gang Sign',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		gangsign2: {
			name: 'gangsign2',
			category: 'emotes',
			dict: 'mp_player_int_uppergang_sign_b',
			anim: 'mp_player_int_gang_sign_b',
			displayName: 'Gang Sign 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		passout: {
			name: 'passout',
			category: 'emotes',
			dict: 'missarmenian2',
			anim: 'drunk_loop',
			displayName: 'Passout',
			options: { EmoteLoop: true }
		},
		passout2: {
			name: 'passout2',
			category: 'emotes',
			dict: 'missarmenian2',
			anim: 'corpse_search_exit_ped',
			displayName: 'Passout 2',
			options: { EmoteLoop: true }
		},
		passout3: {
			name: 'passout3',
			category: 'emotes',
			dict: 'anim@gangops@morgue@table@',
			anim: 'body_search',
			displayName: 'Passout 3',
			options: { EmoteLoop: true }
		},
		passout4: {
			name: 'passout4',
			category: 'emotes',
			dict: 'mini@cpr@char_b@cpr_def',
			anim: 'cpr_pumpchest_idle',
			displayName: 'Passout 4',
			options: { EmoteLoop: true }
		},
		passout5: {
			name: 'passout5',
			category: 'emotes',
			dict: 'random@mugging4',
			anim: 'flee_backward_loop_shopkeeper',
			displayName: 'Passout 5',
			options: { EmoteLoop: true }
		},
		petting: {
			name: 'petting',
			category: 'emotes',
			dict: 'creatures@rottweiler@tricks@',
			anim: 'petting_franklin',
			displayName: 'Petting',
			options: { EmoteLoop: true }
		},
		crawl: {
			name: 'crawl',
			category: 'emotes',
			dict: 'move_injured_ground',
			anim: 'front_loop',
			displayName: 'Crawl',
			options: { EmoteLoop: true }
		},
		flip2: {
			name: 'flip2',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'cap_a_player_a',
			displayName: 'Flip 2',
			options: {}
		},
		flip: {
			name: 'flip',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'flip_a_player_a',
			displayName: 'Flip',
			options: {}
		},
		slide: {
			name: 'slide',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'slide_a_player_a',
			displayName: 'Slide',
			options: {}
		},
		slide2: {
			name: 'slide2',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'slide_b_player_a',
			displayName: 'Slide 2',
			options: {}
		},
		slide3: {
			name: 'slide3',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'slide_c_player_a',
			displayName: 'Slide 3',
			options: {}
		},
		slugger: {
			name: 'slugger',
			category: 'emotes',
			dict: 'anim@arena@celeb@flat@solo@no_props@',
			anim: 'slugger_a_player_a',
			displayName: 'Slugger',
			options: {}
		},
		flipoff: {
			name: 'flipoff',
			category: 'emotes',
			dict: 'anim@arena@celeb@podium@no_prop@',
			anim: 'flip_off_a_1st',
			displayName: 'Flip Off',
			options: { EmoteMoving: true }
		},
		flipoff2: {
			name: 'flipoff2',
			category: 'emotes',
			dict: 'anim@arena@celeb@podium@no_prop@',
			anim: 'flip_off_c_1st',
			displayName: 'Flip Off 2',
			options: { EmoteMoving: true }
		},
		bow: {
			name: 'bow',
			category: 'emotes',
			dict: 'anim@arena@celeb@podium@no_prop@',
			anim: 'regal_c_1st',
			displayName: 'Bow',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		bow2: {
			name: 'bow2',
			category: 'emotes',
			dict: 'anim@arena@celeb@podium@no_prop@',
			anim: 'regal_a_1st',
			displayName: 'Bow 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		keyfob: {
			name: 'keyfob',
			category: 'emotes',
			dict: 'anim@mp_player_intmenu@key_fob@',
			anim: 'fob_click',
			displayName: 'Key Fob',
			options: { EmoteLoop: false, EmoteMoving: true, EmoteDuration: 1000 }
		},
		golfswing: { name: 'golfswing', category: 'emotes', dict: 'rcmnigel1d', anim: 'swing_a_mark', displayName: 'Golf Swing', options: {} },
		eat: {
			name: 'eat',
			category: 'emotes',
			dict: 'mp_player_inteat@burger',
			anim: 'mp_player_int_eat_burger',
			displayName: 'Eat',
			options: { EmoteMoving: true, EmoteDuration: 3000 }
		},
		reaching: {
			name: 'reaching',
			category: 'emotes',
			dict: 'move_m@intimidation@cop@unarmed',
			anim: 'idle',
			displayName: 'Reaching',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait: {
			name: 'wait',
			category: 'emotes',
			dict: 'random@shop_tattoo',
			anim: '_idle_a',
			displayName: 'Wait',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait2: {
			name: 'wait2',
			category: 'emotes',
			dict: 'missbigscore2aig_3',
			anim: 'wait_for_van_c',
			displayName: 'Wait 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait12: {
			name: 'wait12',
			category: 'emotes',
			dict: 'rcmjosh1',
			anim: 'idle',
			displayName: 'Wait 12',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		wait13: {
			name: 'wait13',
			category: 'emotes',
			dict: 'rcmnigel1a',
			anim: 'base',
			displayName: 'Wait 13',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		lapdance2: {
			name: 'lapdance2',
			category: 'emotes',
			dict: 'mini@strip_club@private_dance@idle',
			anim: 'priv_dance_idle',
			displayName: 'Lapdance 2',
			options: { EmoteLoop: true }
		},
		lapdance3: {
			name: 'lapdance3',
			category: 'emotes',
			dict: 'mini@strip_club@private_dance@part3',
			anim: 'priv_dance_p3',
			displayName: 'Lapdance 3',
			options: { EmoteLoop: true }
		},
		twerk: {
			name: 'twerk',
			category: 'emotes',
			dict: 'switch@trevor@mocks_lapdance',
			anim: '001443_01_trvs_28_idle_stripper',
			displayName: 'Twerk',
			options: { EmoteLoop: true }
		},
		slap: {
			name: 'slap',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'plyr_takedown_front_slap',
			displayName: 'Slap',
			options: { EmoteLoop: true, EmoteMoving: true, EmoteDuration: 2000 },
			targetEmote: 'slapped'
		},
		headbutt: {
			name: 'headbutt',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'plyr_takedown_front_headbutt',
			displayName: 'Headbutt',
			options: {},
			targetEmote: 'headbutted'
		},
		fishdance: {
			name: 'fishdance',
			category: 'emotes',
			dict: 'anim@mp_player_intupperfind_the_fish',
			anim: 'idle_a',
			displayName: 'Fish Dance',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		peace: {
			name: 'peace',
			category: 'emotes',
			dict: 'mp_player_int_upperpeace_sign',
			anim: 'mp_player_int_peace_sign',
			displayName: 'Peace',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		peace2: {
			name: 'peace2',
			category: 'emotes',
			dict: 'anim@mp_player_intupperpeace',
			anim: 'idle_a',
			displayName: 'Peace 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		cpr: {
			name: 'cpr',
			category: 'emotes',
			dict: 'mini@cpr@char_a@cpr_str',
			anim: 'cpr_pumpchest',
			displayName: 'CPR',
			options: { EmoteLoop: true }
		},
		cpr2: {
			name: 'cpr2',
			category: 'emotes',
			dict: 'mini@cpr@char_a@cpr_str',
			anim: 'cpr_pumpchest',
			displayName: 'CPR 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		ledge: { name: 'ledge', category: 'emotes', dict: 'missfbi1', anim: 'ledge_loop', displayName: 'Ledge', options: { EmoteLoop: true } },
		airplane: {
			name: 'airplane',
			category: 'emotes',
			dict: 'missfbi1',
			anim: 'ledge_loop',
			displayName: 'Air Plane',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		peek: {
			name: 'peek',
			category: 'emotes',
			dict: 'random@paparazzi@peek',
			anim: 'left_peek_a',
			displayName: 'Peek',
			options: { EmoteLoop: true }
		},
		cough: {
			name: 'cough',
			category: 'emotes',
			dict: 'timetable@gardener@smoking_joint',
			anim: 'idle_cough',
			displayName: 'Cough',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		stretch: {
			name: 'stretch',
			category: 'emotes',
			dict: 'mini@triathlon',
			anim: 'idle_e',
			displayName: 'Stretch',
			options: { EmoteLoop: true }
		},
		stretch2: {
			name: 'stretch2',
			category: 'emotes',
			dict: 'mini@triathlon',
			anim: 'idle_f',
			displayName: 'Stretch 2',
			options: { EmoteLoop: true }
		},
		stretch3: {
			name: 'stretch3',
			category: 'emotes',
			dict: 'mini@triathlon',
			anim: 'idle_d',
			displayName: 'Stretch 3',
			options: { EmoteLoop: true }
		},
		stretch4: {
			name: 'stretch4',
			category: 'emotes',
			dict: 'rcmfanatic1maryann_stretchidle_b',
			anim: 'idle_e',
			displayName: 'Stretch 4',
			options: { EmoteLoop: true }
		},
		celebrate: {
			name: 'celebrate',
			category: 'emotes',
			dict: 'rcmfanatic1celebrate',
			anim: 'celebrate',
			displayName: 'Celebrate',
			options: { EmoteLoop: true }
		},
		punching: {
			name: 'punching',
			category: 'emotes',
			dict: 'rcmextreme2',
			anim: 'loop_punching',
			displayName: 'Punching',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		superhero: { name: 'superhero', category: 'emotes', dict: 'rcmbarry', anim: 'base', displayName: 'Superhero', options: { EmoteLoop: true } },
		superhero2: {
			name: 'superhero2',
			category: 'emotes',
			dict: 'rcmbarry',
			anim: 'base',
			displayName: 'Superhero 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		mindcontrol: {
			name: 'mindcontrol',
			category: 'emotes',
			dict: 'rcmbarry',
			anim: 'mind_control_b_loop',
			displayName: 'Mind Control',
			options: { EmoteLoop: true }
		},
		mindcontrol2: {
			name: 'mindcontrol2',
			category: 'emotes',
			dict: 'rcmbarry',
			anim: 'bar_1_attack_idle_aln',
			displayName: 'Mind Control 2',
			options: { EmoteLoop: true }
		},
		clown: { name: 'clown', category: 'emotes', dict: 'rcm_barry2', anim: 'clown_idle_0', displayName: 'Clown', options: { EmoteLoop: true } },
		clown2: {
			name: 'clown2',
			category: 'emotes',
			dict: 'rcm_barry2',
			anim: 'clown_idle_1',
			displayName: 'Clown 2',
			options: { EmoteLoop: true }
		},
		clown3: {
			name: 'clown3',
			category: 'emotes',
			dict: 'rcm_barry2',
			anim: 'clown_idle_2',
			displayName: 'Clown 3',
			options: { EmoteLoop: true }
		},
		clown4: {
			name: 'clown4',
			category: 'emotes',
			dict: 'rcm_barry2',
			anim: 'clown_idle_3',
			displayName: 'Clown 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		clown5: {
			name: 'clown5',
			category: 'emotes',
			dict: 'rcm_barry2',
			anim: 'clown_idle_6',
			displayName: 'Clown 5',
			options: { EmoteLoop: true }
		},
		tryclothes: {
			name: 'tryclothes',
			category: 'emotes',
			dict: 'mp_clothing@female@trousers',
			anim: 'try_trousers_neutral_a',
			displayName: 'Try Clothes',
			options: { EmoteLoop: true }
		},
		tryclothes2: {
			name: 'tryclothes2',
			category: 'emotes',
			dict: 'mp_clothing@female@shirt',
			anim: 'try_shirt_positive_a',
			displayName: 'Try Clothes 2',
			options: { EmoteLoop: true }
		},
		tryclothes3: {
			name: 'tryclothes3',
			category: 'emotes',
			dict: 'mp_clothing@female@shoes',
			anim: 'try_shoes_positive_a',
			displayName: 'Try Clothes 3',
			options: { EmoteLoop: true }
		},
		nervous2: {
			name: 'nervous2',
			category: 'emotes',
			dict: 'mp_missheist_countrybank@nervous',
			anim: 'nervous_idle',
			displayName: 'Nervous 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		nervous: {
			name: 'nervous',
			category: 'emotes',
			dict: 'amb@world_human_bum_standing@twitchy@idle_a',
			anim: 'idle_c',
			displayName: 'Nervous',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		nervous3: {
			name: 'nervous3',
			category: 'emotes',
			dict: 'rcmme_tracey1',
			anim: 'nervous_loop',
			displayName: 'Nervous 3',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		uncuff: {
			name: 'uncuff',
			category: 'emotes',
			dict: 'mp_arresting',
			anim: 'a_uncuff',
			displayName: 'Uncuff',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		namaste: {
			name: 'namaste',
			category: 'emotes',
			dict: 'timetable@amanda@ig_4',
			anim: 'ig_4_base',
			displayName: 'Namaste',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		dj: {
			name: 'dj',
			category: 'emotes',
			dict: 'anim@amb@nightclub@djs@dixon@',
			anim: 'dixn_dance_cntr_open_dix',
			displayName: 'DJ',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		threaten: {
			name: 'threaten',
			category: 'emotes',
			dict: 'random@atmrobberygen',
			anim: 'b_atm_mugging',
			displayName: 'Threaten',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		radio: {
			name: 'radio',
			category: 'emotes',
			dict: 'random@arrests',
			anim: 'generic_radio_chatter',
			displayName: 'Radio',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		pull: {
			name: 'pull',
			category: 'emotes',
			dict: 'random@mugging4',
			anim: 'struggle_loop_b_thief',
			displayName: 'Pull',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		bird: { name: 'bird', category: 'emotes', dict: 'random@peyote@bird', anim: 'wakeup', displayName: 'Bird', options: {} },
		chicken: {
			name: 'chicken',
			category: 'emotes',
			dict: 'random@peyote@chicken',
			anim: 'wakeup',
			displayName: 'Chicken',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		bark: { name: 'bark', category: 'emotes', dict: 'random@peyote@dog', anim: 'wakeup', displayName: 'Bark', options: {} },
		rabbit: { name: 'rabbit', category: 'emotes', dict: 'random@peyote@rabbit', anim: 'wakeup', displayName: 'Rabbit', options: {} },
		spiderman: {
			name: 'spiderman',
			category: 'emotes',
			dict: 'missexile3',
			anim: 'ex03_train_roof_idle',
			displayName: 'Spider-Man',
			options: { EmoteLoop: true }
		},
		boi: {
			name: 'boi',
			category: 'emotes',
			dict: 'special_ped@jane@monologue_5@monologue_5c',
			anim: 'brotheradrianhasshown_2',
			displayName: 'BOI',
			options: { EmoteMoving: true, EmoteDuration: 3000 }
		},
		adjust: {
			name: 'adjust',
			category: 'emotes',
			dict: 'missmic4',
			anim: 'michael_tux_fidget',
			displayName: 'Adjust',
			options: { EmoteMoving: true, EmoteDuration: 4000 }
		},
		handsup: {
			name: 'handsup',
			category: 'emotes',
			dict: 'missminuteman_1ig_2',
			anim: 'handsup_base',
			displayName: 'Hands Up',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		pee: {
			name: 'pee',
			category: 'emotes',
			dict: 'misscarsteal2peeing',
			anim: 'peeing_loop',
			displayName: 'Pee',
			options: {
				EmoteStuck: true,
				PtfxNoProp: true,
				PtfxWait: 3000,
				PtfxAsset: 'scr_amb_chop',
				PtfxName: 'ent_anim_dog_peeing',
				PtfxPlacement: [-0.05, 0.3, 0.0, 0.0, 90.0, 90.0, 1.0]
			}
		},
		atm: { name: 'atm', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_ATM', displayName: 'ATM', options: {} },
		bbq: { name: 'bbq', category: 'emotes', dict: 'MaleScenario', anim: 'PROP_HUMAN_BBQ', displayName: 'BBQ', options: {} },
		bumbin: { name: 'bumbin', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_BUM_BIN', displayName: 'Bum Bin', options: {} },
		bumsleep: { name: 'bumsleep', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_BUM_SLUMPED', displayName: 'Bum Sleep', options: {} },
		cheer: { name: 'cheer', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_CHEERING', displayName: 'Cheer', options: {} },
		chinup: { name: 'chinup', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_MUSCLE_CHIN_UPS', displayName: 'Chinup', options: {} },
		clipboard2: {
			name: 'clipboard2',
			category: 'emotes',
			dict: 'MaleScenario',
			anim: 'WORLD_HUMAN_CLIPBOARD',
			displayName: 'Clipboard 2',
			options: {}
		},
		cop: { name: 'cop', category: 'walks', dict: 'move_m@business@a', anim: '', displayName: 'Cop', options: {} },
		copbeacon: {
			name: 'copbeacon',
			category: 'emotes',
			dict: 'MaleScenario',
			anim: 'WORLD_HUMAN_CAR_PARK_ATTENDANT',
			displayName: 'Cop Beacon',
			options: {}
		},
		filmshocking: {
			name: 'filmshocking',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_MOBILE_FILM_SHOCKING',
			displayName: 'Film Shocking',
			options: {}
		},
		flex: { name: 'flex', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_MUSCLE_FLEX', displayName: 'Flex', options: {} },
		guard: { name: 'guard', category: 'walks', dict: 'move_m@prison_gaurd', anim: '', displayName: 'Guard', options: {} },
		hammer: { name: 'hammer', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HAMMERING', displayName: 'Hammer', options: {} },
		hangout: { name: 'hangout', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HANG_OUT_STREET', displayName: 'Hangout', options: {} },
		impatient: {
			name: 'impatient',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_STAND_IMPATIENT',
			displayName: 'Impatient',
			options: {}
		},
		janitor: { name: 'janitor', category: 'walks', dict: 'move_p_m_zero_janitor', anim: '', displayName: 'Janitor', options: {} },
		jog: { name: 'jog', category: 'walks', dict: 'move_m@jog@', anim: '', displayName: 'Jog', options: {} },
		kneel: { name: 'kneel', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_MEDIC_KNEEL', displayName: 'Kneel', options: {} },
		leafblower: {
			name: 'leafblower',
			category: 'emotes',
			dict: 'MaleScenario',
			anim: 'WORLD_HUMAN_GARDENER_LEAF_BLOWER',
			displayName: 'Leafblower',
			options: {}
		},
		lean: { name: 'lean', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_LEANING', displayName: 'Lean', options: {} },
		leanbar: {
			name: 'leanbar',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'PROP_HUMAN_BUM_SHOPPING_CART',
			displayName: 'Lean Bar',
			options: {}
		},
		lookout: { name: 'lookout', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_CROSS_ROAD_WAIT', displayName: 'Lookout', options: {} },
		maid: { name: 'maid', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_MAID_CLEAN', displayName: 'Maid', options: {} },
		medic: { name: 'medic', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_MEDIC_TEND_TO_DEAD', displayName: 'Medic', options: {} },
		musician: { name: 'musician', category: 'emotes', dict: 'MaleScenario', anim: 'WORLD_HUMAN_MUSICIAN', displayName: 'Musician', options: {} },
		notepad2: {
			name: 'notepad2',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'CODE_HUMAN_MEDIC_TIME_OF_DEATH',
			displayName: 'Notepad 2',
			options: {}
		},
		parkingmeter: {
			name: 'parkingmeter',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'PROP_HUMAN_PARKING_METER',
			displayName: 'Parking Meter',
			options: {}
		},
		party: { name: 'party', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_PARTYING', displayName: 'Party', options: {} },
		texting: { name: 'texting', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_STAND_MOBILE', displayName: 'Texting', options: {} },
		prosthigh: {
			name: 'prosthigh',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_PROSTITUTE_HIGH_CLASS',
			displayName: 'Prostitue High',
			options: {}
		},
		prostlow: {
			name: 'prostlow',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_PROSTITUTE_LOW_CLASS',
			displayName: 'Prostitue Low',
			options: {}
		},
		puddle: { name: 'puddle', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_BUM_WASH', displayName: 'Puddle', options: {} },
		record: {
			name: 'record',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_MOBILE_FILM_SHOCKING',
			displayName: 'Record',
			options: {}
		},
		sitchair: {
			name: 'sitchair',
			category: 'emotes',
			dict: 'ScenarioObject',
			anim: 'PROP_HUMAN_SEAT_CHAIR_MP_PLAYER',
			displayName: 'Sit Chair',
			options: {}
		},
		smoke: { name: 'smoke', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_SMOKING', displayName: 'Smoke', options: {} },
		smokeweed: {
			name: 'smokeweed',
			category: 'emotes',
			dict: 'MaleScenario',
			anim: 'WORLD_HUMAN_DRUG_DEALER',
			displayName: 'Smoke Weed',
			options: {}
		},
		statue: { name: 'statue', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HUMAN_STATUE', displayName: 'Statue', options: {} },
		sunbathe3: { name: 'sunbathe3', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_SUNBATHE', displayName: 'Sunbathe 3', options: {} },
		sunbatheback: {
			name: 'sunbatheback',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_SUNBATHE_BACK',
			displayName: 'Sunbathe Back',
			options: {}
		},
		weld: { name: 'weld', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_WELDING', displayName: 'Weld', options: {} },
		windowshop: {
			name: 'windowshop',
			category: 'emotes',
			dict: 'Scenario',
			anim: 'WORLD_HUMAN_WINDOW_SHOP_BROWSE',
			displayName: 'Window Shop',
			options: {}
		},
		yoga: { name: 'yoga', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_YOGA', displayName: 'Yoga', options: {} },
		karate: {
			name: 'karate',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@karate_chops',
			anim: 'karate_chops',
			displayName: 'Karate',
			options: {}
		},
		karate2: {
			name: 'karate2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationmale@karate_chops',
			anim: 'karate_chops',
			displayName: 'Karate 2',
			options: {}
		},
		cutthroat: {
			name: 'cutthroat',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationmale@cut_throat',
			anim: 'cut_throat',
			displayName: 'Cut Throat',
			options: {}
		},
		cutthroat2: {
			name: 'cutthroat2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@cut_throat',
			anim: 'cut_throat',
			displayName: 'Cut Throat 2',
			options: {}
		},
		mindblown: {
			name: 'mindblown',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationmale@mind_blown',
			anim: 'mind_blown',
			displayName: 'Mind Blown',
			options: { EmoteMoving: true, EmoteDuration: 4000 }
		},
		mindblown2: {
			name: 'mindblown2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@mind_blown',
			anim: 'mind_blown',
			displayName: 'Mind Blown 2',
			options: { EmoteMoving: true, EmoteDuration: 4000 }
		},
		boxing: {
			name: 'boxing',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationmale@shadow_boxing',
			anim: 'shadow_boxing',
			displayName: 'Boxing',
			options: { EmoteMoving: true, EmoteDuration: 4000 }
		},
		boxing2: {
			name: 'boxing2',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@shadow_boxing',
			anim: 'shadow_boxing',
			displayName: 'Boxing 2',
			options: { EmoteMoving: true, EmoteDuration: 4000 }
		},
		stink: {
			name: 'stink',
			category: 'emotes',
			dict: 'anim@mp_player_intcelebrationfemale@stinker',
			anim: 'stinker',
			displayName: 'Stink',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		think4: {
			name: 'think4',
			category: 'emotes',
			dict: 'anim@amb@casino@hangout@ped_male@stand@02b@idles',
			anim: 'idle_a',
			displayName: 'Think 4',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		adjusttie: {
			name: 'adjusttie',
			category: 'emotes',
			dict: 'clothingtie',
			anim: 'try_tie_positive_a',
			displayName: 'Adjust Tie',
			options: { EmoteMoving: true, EmoteDuration: 5000 }
		},
		dancef: {
			name: 'dancef',
			category: 'dances',
			dict: 'anim@amb@nightclub@dancers@solomun_entourage@',
			anim: 'mi_dance_facedj_17_v1_female^1',
			displayName: 'Dance F',
			options: { EmoteLoop: true }
		},
		dancef2: {
			name: 'dancef2',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'high_center',
			displayName: 'Dance F2',
			options: { EmoteLoop: true }
		},
		dancef3: {
			name: 'dancef3',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'high_center_up',
			displayName: 'Dance F3',
			options: { EmoteLoop: true }
		},
		dancef4: {
			name: 'dancef4',
			category: 'dances',
			dict: 'anim@amb@nightclub@dancers@crowddance_facedj@hi_intensity',
			anim: 'hi_dance_facedj_09_v2_female^1',
			displayName: 'Dance F4',
			options: { EmoteLoop: true }
		},
		dancef5: {
			name: 'dancef5',
			category: 'dances',
			dict: 'anim@amb@nightclub@dancers@crowddance_facedj@hi_intensity',
			anim: 'hi_dance_facedj_09_v2_female^3',
			displayName: 'Dance F5',
			options: { EmoteLoop: true }
		},
		dancef6: {
			name: 'dancef6',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'high_center_up',
			displayName: 'Dance F6',
			options: { EmoteLoop: true }
		},
		danceslow2: {
			name: 'danceslow2',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'low_center',
			displayName: 'Dance Slow 2',
			options: { EmoteLoop: true }
		},
		danceslow3: {
			name: 'danceslow3',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'low_center_down',
			displayName: 'Dance Slow 3',
			options: { EmoteLoop: true }
		},
		danceslow4: {
			name: 'danceslow4',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
			anim: 'low_center',
			displayName: 'Dance Slow 4',
			options: { EmoteLoop: true }
		},
		dance: {
			name: 'dance',
			category: 'dances',
			dict: 'anim@amb@nightclub@dancers@podium_dancers@',
			anim: 'hi_dance_facedj_17_v2_male^5',
			displayName: 'Dance',
			options: { EmoteLoop: true }
		},
		dance2: {
			name: 'dance2',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
			anim: 'high_center_down',
			displayName: 'Dance 2',
			options: { EmoteLoop: true }
		},
		dance3: {
			name: 'dance3',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_a@',
			anim: 'high_center',
			displayName: 'Dance 3',
			options: { EmoteLoop: true }
		},
		dance4: {
			name: 'dance4',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
			anim: 'high_center_up',
			displayName: 'Dance 4',
			options: { EmoteLoop: true }
		},
		danceupper: {
			name: 'danceupper',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
			anim: 'high_center',
			displayName: 'Dance Upper',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		danceupper2: {
			name: 'danceupper2',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
			anim: 'high_center_up',
			displayName: 'Dance Upper 2',
			options: { EmoteLoop: true, EmoteMoving: true }
		},
		danceshy: {
			name: 'danceshy',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_a@',
			anim: 'low_center',
			displayName: 'Dance Shy',
			options: { EmoteLoop: true }
		},
		danceshy2: {
			name: 'danceshy2',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
			anim: 'low_center_down',
			displayName: 'Dance Shy 2',
			options: { EmoteLoop: true }
		},
		danceslow: {
			name: 'danceslow',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
			anim: 'low_center',
			displayName: 'Dance Slow',
			options: { EmoteLoop: true }
		},
		dancesilly9: {
			name: 'dancesilly9',
			category: 'dances',
			dict: 'rcmnigel1bnmt_1b',
			anim: 'dance_loop_tyler',
			displayName: 'Dance Silly 9',
			options: { EmoteLoop: true }
		},
		dance6: {
			name: 'dance6',
			category: 'dances',
			dict: 'misschinese2_crystalmazemcs1_cs',
			anim: 'dance_loop_tao',
			displayName: 'Dance 6',
			options: { EmoteLoop: true }
		},
		dance7: {
			name: 'dance7',
			category: 'dances',
			dict: 'misschinese2_crystalmazemcs1_ig',
			anim: 'dance_loop_tao',
			displayName: 'Dance 7',
			options: { EmoteLoop: true }
		},
		dance8: {
			name: 'dance8',
			category: 'dances',
			dict: 'missfbi3_sniping',
			anim: 'dance_m_default',
			displayName: 'Dance 8',
			options: { EmoteLoop: true }
		},
		dancesilly: {
			name: 'dancesilly',
			category: 'dances',
			dict: 'special_ped@mountain_dancer@monologue_3@monologue_3a',
			anim: 'mnt_dnc_buttwag',
			displayName: 'Dance Silly',
			options: { EmoteLoop: true }
		},
		dancesilly2: {
			name: 'dancesilly2',
			category: 'dances',
			dict: 'move_clown@p_m_zero_idles@',
			anim: 'fidget_short_dance',
			displayName: 'Dance Silly 2',
			options: { EmoteLoop: true }
		},
		dancesilly3: {
			name: 'dancesilly3',
			category: 'dances',
			dict: 'move_clown@p_m_two_idles@',
			anim: 'fidget_short_dance',
			displayName: 'Dance Silly 3',
			options: { EmoteLoop: true }
		},
		dancesilly4: {
			name: 'dancesilly4',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_podium@',
			anim: 'danceidle_hi_11_buttwiggle_b_laz',
			displayName: 'Dance Silly 4',
			options: { EmoteLoop: true }
		},
		dancesilly5: {
			name: 'dancesilly5',
			category: 'dances',
			dict: 'timetable@tracy@ig_5@idle_a',
			anim: 'idle_a',
			displayName: 'Dance Silly 5',
			options: { EmoteLoop: true }
		},
		dancesilly6: {
			name: 'dancesilly6',
			category: 'dances',
			dict: 'timetable@tracy@ig_8@idle_b',
			anim: 'idle_d',
			displayName: 'Dance Silly 6',
			options: { EmoteLoop: true }
		},
		dance9: {
			name: 'dance9',
			category: 'dances',
			dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
			anim: 'med_center_up',
			displayName: 'Dance 9',
			options: { EmoteLoop: true }
		},
		dancesilly8: {
			name: 'dancesilly8',
			category: 'dances',
			dict: 'anim@mp_player_intcelebrationfemale@the_woogie',
			anim: 'the_woogie',
			displayName: 'Dance Silly 8',
			options: { EmoteLoop: true }
		},
		dancesilly7: {
			name: 'dancesilly7',
			category: 'dances',
			dict: 'anim@amb@casino@mini@dance@dance_solo@female@var_b@',
			anim: 'high_center',
			displayName: 'Dance Silly 7',
			options: { EmoteLoop: true }
		},
		dance5: {
			name: 'dance5',
			category: 'dances',
			dict: 'anim@amb@casino@mini@dance@dance_solo@female@var_a@',
			anim: 'med_center',
			displayName: 'Dance 5',
			options: { EmoteLoop: true }
		},
		danceglowstick: {
			name: 'danceglowstick',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_railing@',
			anim: 'ambclub_13_mi_hi_sexualgriding_laz',
			displayName: 'Dance Glowsticks',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 28422,
				Prop: 'p_amb_glowstick_01b',
				SecondPropBone: 60309,
				SecondProp: 'p_amb_glowstick_01a',
				PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0, 0.0],
				SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0, 0.0]
			}
		},
		danceglowstick2: {
			name: 'danceglowstick2',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_railing@',
			anim: 'ambclub_12_mi_hi_bootyshake_laz',
			displayName: 'Dance Glowsticks 2',
			options: {
				EmoteLoop: true,
				PropBone: 28422,
				Prop: 'p_amb_glowstick_01b',
				SecondPropBone: 60309,
				SecondProp: 'p_amb_glowstick_01a',
				PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0, 0.0],
				SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0, 0.0]
			}
		},
		danceglowstick3: {
			name: 'danceglowstick3',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_railing@',
			anim: 'ambclub_09_mi_hi_bellydancer_laz',
			displayName: 'Dance Glowsticks 3',
			options: {
				EmoteLoop: true,
				PropBone: 28422,
				Prop: 'p_amb_glowstick_01b',
				SecondPropBone: 60309,
				SecondProp: 'p_amb_glowstick_01a',
				PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0, 0.0],
				SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0, 0.0]
			}
		},
		dancehorse: {
			name: 'dancehorse',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
			anim: 'dancecrowd_li_15_handup_laz',
			displayName: 'Dance Horse',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 28422,
				Prop: 'ba_prop_battle_hobby_horse',
				PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
			}
		},
		dancehorse2: {
			name: 'dancehorse2',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
			anim: 'crowddance_hi_11_handup_laz',
			displayName: 'Dance Horse 2',
			options: { EmoteLoop: true, PropBone: 28422, Prop: 'ba_prop_battle_hobby_horse', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		dancehorse3: {
			name: 'dancehorse3',
			category: 'dances',
			dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
			anim: 'dancecrowd_li_11_hu_shimmy_laz',
			displayName: 'Dance Horse 3',
			options: { EmoteLoop: true, PropBone: 28422, Prop: 'ba_prop_battle_hobby_horse', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		umbrella: {
			name: 'umbrella',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@base',
			anim: 'base',
			displayName: 'Umbrella',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 57005,
				Prop: 'p_amb_brolly_01',
				PropPlacement: [0.15, 0.005, 0.0, 87.0, -20.0, 180.0]
			}
		},
		notepad: {
			name: 'notepad',
			category: 'props',
			dict: 'missheistdockssetup1clipboard@base',
			anim: 'base',
			displayName: 'Notepad',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 18905,
				Prop: 'prop_notepad_01',
				SecondPropBone: 58866,
				SecondProp: 'prop_pencil_01',
				PropPlacement: [0.1, 0.02, 0.05, 10.0, 0.0, 0.0],
				SecondPropPlacement: [0.11, -0.02, 0.001, -120.0, 0.0, 0.0]
			}
		},
		box: {
			name: 'box',
			category: 'props',
			dict: 'anim@heists@box_carry@',
			anim: 'idle',
			displayName: 'Box',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 60309,
				Prop: 'hei_prop_heist_box',
				PropPlacement: [0.025, 0.08, 0.255, -145.0, 290.0, 0.0]
			}
		},
		rose: {
			name: 'rose',
			category: 'props',
			dict: 'anim@heists@humane_labs@finale@keycards',
			anim: 'ped_a_enter_loop',
			displayName: 'Rose',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 18905,
				Prop: 'prop_single_rose',
				PropPlacement: [0.13, 0.15, 0.0, -100.0, 0.0, -20.0]
			}
		},
		smoke2: {
			name: 'smoke2',
			category: 'props',
			dict: 'amb@world_human_aa_smoke@male@idle_a',
			anim: 'idle_c',
			displayName: 'Smoke 2',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'ng_proc_cigarette_01a', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		smoke3: {
			name: 'smoke3',
			category: 'props',
			dict: 'amb@world_human_aa_smoke@male@idle_a',
			anim: 'idle_b',
			displayName: 'Smoke 3',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'ng_proc_cigarette_01a', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		smoke4: {
			name: 'smoke4',
			category: 'props',
			dict: 'amb@world_human_smoking@female@idle_a',
			anim: 'idle_b',
			displayName: 'Smoke 4',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'ng_proc_cigarette_01a', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		bong: {
			name: 'bong',
			category: 'props',
			dict: 'anim@safehouse@bong',
			anim: 'bong_stage3',
			displayName: 'Bong',
			options: { PropBone: 18905, Prop: 'p_cs_bong_01', PropPlacement: [0.1, -0.25, 0.0, 95.0, 190.0, 180.0] }
		},
		suitcase: {
			name: 'suitcase',
			category: 'props',
			dict: 'missheistdocksprep1hold_cellphone',
			anim: 'static',
			displayName: 'Suitcase',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 57005,
				Prop: 'prop_ld_suitcase_01',
				PropPlacement: [0.39, 0.0, 0.0, 0.0, 266.0, 60.0]
			}
		},
		suitcase2: {
			name: 'suitcase2',
			category: 'props',
			dict: 'missheistdocksprep1hold_cellphone',
			anim: 'static',
			displayName: 'Suitcase 2',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 57005,
				Prop: 'prop_security_case_01',
				PropPlacement: [0.1, 0.0, 0.0, 0.0, 280.0, 53.0]
			}
		},
		mugshot: {
			name: 'mugshot',
			category: 'props',
			dict: 'mp_character_creation@customise@male_a',
			anim: 'loop',
			displayName: 'Mugshot',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 58868, PropPlacement: [0.12, 0.24, 0.0, 5.0, 0.0, 70.0] }
		},
		coffee: {
			name: 'coffee',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@idle_a',
			anim: 'idle_c',
			displayName: 'Coffee',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'p_amb_coffeecup_01', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		whiskey: {
			name: 'whiskey',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@idle_a',
			anim: 'idle_c',
			displayName: 'Whiskey',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_amb_whiskey_glass', PropPlacement: [0.01, -0.01, -0.06, 0.0, 0.0, 0.0] }
		},
		beer: {
			name: 'beer',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@idle_a',
			anim: 'idle_c',
			displayName: 'Beer',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		cup: {
			name: 'cup',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@idle_a',
			anim: 'idle_c',
			displayName: 'Cup',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		donut: {
			name: 'donut',
			category: 'props',
			dict: 'mp_player_inteat@burger',
			anim: 'mp_player_int_eat_burger',
			displayName: 'Donut',
			options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
		},
		burger: {
			name: 'burger',
			category: 'props',
			dict: 'mp_player_inteat@burger',
			anim: 'mp_player_int_eat_burger',
			displayName: 'Burger',
			options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
		},
		sandwich: {
			name: 'sandwich',
			category: 'props',
			dict: 'mp_player_inteat@burger',
			anim: 'mp_player_int_eat_burger',
			displayName: 'Sandwich',
			options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
		},
		soda: {
			name: 'soda',
			category: 'props',
			dict: 'amb@world_human_drinking@coffee@male@idle_a',
			anim: 'idle_c',
			displayName: 'Soda',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 130.0] }
		},
		egobar: {
			name: 'egobar',
			category: 'props',
			dict: 'mp_player_inteat@burger',
			anim: 'mp_player_int_eat_burger',
			displayName: 'Ego Bar',
			options: { EmoteMoving: true, PropBone: 60309, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		wine: {
			name: 'wine',
			category: 'props',
			dict: 'anim@heists@humane_labs@finale@keycards',
			anim: 'ped_a_enter_loop',
			displayName: 'Wine',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
		},
		flute: {
			name: 'flute',
			category: 'props',
			dict: 'anim@heists@humane_labs@finale@keycards',
			anim: 'ped_a_enter_loop',
			displayName: 'Flute',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
		},
		champagne: {
			name: 'champagne',
			category: 'props',
			dict: 'anim@heists@humane_labs@finale@keycards',
			anim: 'ped_a_enter_loop',
			displayName: 'Champagne',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
		},
		cigar: {
			name: 'cigar',
			category: 'props',
			dict: 'amb@world_human_smoking@male@male_a@enter',
			anim: 'enter',
			displayName: 'Cigar',
			options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.01, 0.0, 0.0, 50.0, 0.0, -80.0] }
		},
		cigar2: {
			name: 'cigar2',
			category: 'props',
			dict: 'amb@world_human_smoking@male@male_a@enter',
			anim: 'enter',
			displayName: 'Cigar 2',
			options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.01, 0.0, 0.0, 50.0, 0.0, -80.0] }
		},
		guitar: {
			name: 'guitar',
			category: 'props',
			dict: 'amb@world_human_musician@guitar@male@idle_a',
			anim: 'idle_b',
			displayName: 'Guitar',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
		},
		guitar2: {
			name: 'guitar2',
			category: 'props',
			dict: 'switch@trevor@guitar_beatdown',
			anim: '001370_02_trvs_8_guitar_beatdown_idle_busker',
			displayName: 'Guitar 2',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.05, 0.31, 0.1, 0.0, 20.0, 150.0] }
		},
		guitarelectric: {
			name: 'guitarelectric',
			category: 'props',
			dict: 'amb@world_human_musician@guitar@male@idle_a',
			anim: 'idle_b',
			displayName: 'Guitar Electric',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
		},
		guitarelectric2: {
			name: 'guitarelectric2',
			category: 'props',
			dict: 'amb@world_human_musician@guitar@male@idle_a',
			anim: 'idle_b',
			displayName: 'Guitar Electric 2',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
		},
		book: {
			name: 'book',
			category: 'props',
			dict: 'cellphone@',
			anim: 'cellphone_text_read_base',
			displayName: 'Book',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 6286, PropPlacement: [0.15, 0.03, -0.065, 0.0, 180.0, 90.0] }
		},
		bouquet: {
			name: 'bouquet',
			category: 'props',
			dict: 'impexp_int-0',
			anim: 'mp_m_waremech_01_dual-0',
			displayName: 'Bouquet',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24817, PropPlacement: [-0.29, 0.4, -0.02, -90.0, -90.0, 0.0] }
		},
		teddy: {
			name: 'teddy',
			category: 'props',
			dict: 'impexp_int-0',
			anim: 'mp_m_waremech_01_dual-0',
			displayName: 'Teddy',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24817, PropPlacement: [-0.2, 0.46, -0.016, -180.0, -90.0, 0.0] }
		},
		backpack: {
			name: 'backpack',
			category: 'props',
			dict: 'move_p_m_zero_rucksack',
			anim: 'idle',
			displayName: 'Backpack',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [0.07, -0.11, -0.05, 0.0, 90.0, 175.0] }
		},
		clipboard: {
			name: 'clipboard',
			category: 'props',
			dict: 'missfam4',
			anim: 'base',
			displayName: 'Clipboard',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 36029, PropPlacement: [0.16, 0.08, 0.1, -130.0, -50.0, 0.0] }
		},
		map: {
			name: 'map',
			category: 'props',
			dict: 'amb@world_human_tourist_map@male@base',
			anim: 'base',
			displayName: 'Map',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		beg: {
			name: 'beg',
			category: 'props',
			dict: 'amb@world_human_bum_freeway@male@base',
			anim: 'base',
			displayName: 'Beg',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 58868, PropPlacement: [0.19, 0.18, 0.0, 5.0, 0.0, 40.0] }
		},
		makeitrain: {
			name: 'makeitrain',
			category: 'props',
			dict: 'anim@mp_player_intupperraining_cash',
			anim: 'idle_a',
			displayName: 'Make It Rain',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 60309,
				PtfxWait: 500,
				PtfxAsset: 'scr_xs_celebration',
				PtfxName: 'scr_xs_money_rain',
				PropPlacement: [0.0, 0.0, 0.0, 180.0, 0.0, 70.0],
				PtfxPlacement: [0.0, 0.0, -0.09, -80.0, 0.0, 0.0, 1.0]
			}
		},
		camera: {
			name: 'camera',
			category: 'props',
			dict: 'amb@world_human_paparazzi@male@base',
			anim: 'base',
			displayName: 'Camera',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 28422,
				PtfxWait: 200,
				PtfxAsset: 'scr_bike_business',
				PtfxName: 'scr_bike_cfid_camera_flash',
				PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
				PtfxPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0]
			}
		},
		champagnespray: {
			name: 'champagnespray',
			category: 'props',
			dict: 'anim@mp_player_intupperspray_champagne',
			anim: 'idle_a',
			displayName: 'Champagne Spray',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 28422,
				PtfxWait: 500,
				PtfxAsset: 'scr_ba_club',
				PtfxName: 'scr_ba_club_champagne_spray',
				PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
				PtfxPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
			}
		},
		joint: {
			name: 'joint',
			category: 'props',
			dict: 'amb@world_human_smoking@male@male_a@enter',
			anim: 'enter',
			displayName: 'Joint',
			options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.015, -0.009, 0.003, 55.0, 0.0, 110.0] }
		},
		cig: {
			name: 'cig',
			category: 'props',
			dict: 'amb@world_human_smoking@male@male_a@enter',
			anim: 'enter',
			displayName: 'Cig',
			options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.015, -0.009, 0.003, 55.0, 0.0, 110.0] }
		},
		brief3: {
			name: 'brief3',
			category: 'props',
			dict: 'missheistdocksprep1hold_cellphone',
			anim: 'static',
			displayName: 'Brief 3',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 57005,
				Prop: 'prop_ld_case_01',
				PropPlacement: [0.1, 0.0, 0.0, 0.0, 280.0, 53.0]
			}
		},
		tablet: {
			name: 'tablet',
			category: 'props',
			dict: 'amb@world_human_tourist_map@male@base',
			anim: 'base',
			displayName: 'Tablet',
			options: {
				EmoteLoop: true,
				EmoteMoving: true,
				PropBone: 28422,
				Prop: 'prop_cs_tablet',
				PropPlacement: [0.0, -0.03, 0.0, 20.0, -90.0, 0.0]
			}
		},
		tablet2: {
			name: 'tablet2',
			category: 'props',
			dict: 'amb@code_human_in_bus_passenger_idles@female@tablet@idle_a',
			anim: 'idle_a',
			displayName: 'Tablet 2',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_cs_tablet', PropPlacement: [-0.05, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		phonecall: {
			name: 'phonecall',
			category: 'props',
			dict: 'cellphone@',
			anim: 'cellphone_call_listen_base',
			displayName: 'Phone Call',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_npc_phone_02', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		phone: {
			name: 'phone',
			category: 'props',
			dict: 'cellphone@',
			anim: 'cellphone_text_read_base',
			displayName: 'Phone',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_npc_phone_02', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
		},
		clean: {
			name: 'clean',
			category: 'props',
			dict: 'timetable@floyd@clean_kitchen@base',
			anim: 'base',
			displayName: 'Clean',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_sponge_01', PropPlacement: [0.0, 0.0, -0.01, 90.0, 0.0, 0.0] }
		},
		clean2: {
			name: 'clean2',
			category: 'props',
			dict: 'amb@world_human_maid_clean@',
			anim: 'base',
			displayName: 'Clean 2',
			options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, Prop: 'prop_sponge_01', PropPlacement: [0.0, 0.0, -0.01, 90.0, 0.0, 0.0] }
		},
		bro: {
			name: 'bro',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'hugs_guy_a',
			displayName: 'Bro',
			options: { SyncOffsetFront: 1.14 },
			targetEmote: 'bro2'
		},
		bro2: {
			name: 'bro2',
			category: 'shared',
			dict: 'mp_ped_interaction',
			anim: 'hugs_guy_b',
			displayName: 'Bro 2',
			options: { SyncOffsetFront: 1.14 },
			targetEmote: 'bro'
		},
		give: {
			name: 'give',
			category: 'shared',
			dict: 'mp_common',
			anim: 'givetake1_a',
			displayName: 'Give',
			options: { EmoteMoving: true, EmoteDuration: 2000 },
			targetEmote: 'give2'
		},
		give2: {
			name: 'give2',
			category: 'shared',
			dict: 'mp_common',
			anim: 'givetake1_b',
			displayName: 'Give 2',
			options: { EmoteMoving: true, EmoteDuration: 2000 },
			targetEmote: 'give'
		},
		baseball: {
			name: 'baseball',
			category: 'shared',
			dict: 'anim@arena@celeb@flat@paired@no_props@',
			anim: 'baseball_a_player_a',
			displayName: 'Baseball',
			options: {},
			targetEmote: 'baseballthrow'
		},
		baseballthrow: {
			name: 'baseballthrow',
			category: 'shared',
			dict: 'anim@arena@celeb@flat@paired@no_props@',
			anim: 'baseball_a_player_b',
			displayName: 'Baseball Throw',
			options: {},
			targetEmote: 'baseball'
		},
		stickupscared: {
			name: 'stickupscared',
			category: 'shared',
			dict: 'missminuteman_1ig_2',
			anim: 'handsup_base',
			displayName: 'Stickup Scared',
			options: { EmoteLoop: true, EmoteMoving: true },
			targetEmote: 'stickup'
		},
		punch: {
			name: 'punch',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'plyr_takedown_rear_lefthook',
			displayName: 'Punch',
			options: {},
			targetEmote: 'punched'
		},
		punched: {
			name: 'punched',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'victim_takedown_front_cross_r',
			displayName: 'Punched',
			options: {},
			targetEmote: 'punch'
		},
		headbutted: {
			name: 'headbutted',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'victim_takedown_front_headbutt',
			displayName: 'Headbutted',
			options: {},
			targetEmote: 'headbutt'
		},
		slap2: {
			name: 'slap2',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'plyr_takedown_front_backslap',
			displayName: 'Slap 2',
			options: { EmoteLoop: true, EmoteMoving: true, EmoteDuration: 2000 },
			targetEmote: 'slapped2'
		},
		slapped: {
			name: 'slapped',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'victim_takedown_front_slap',
			displayName: 'Slapped',
			options: {},
			targetEmote: 'slap'
		},
		slapped2: {
			name: 'slapped2',
			category: 'shared',
			dict: 'melee@unarmed@streamed_variations',
			anim: 'victim_takedown_front_backslap',
			displayName: 'Slapped 2',
			options: {},
			targetEmote: 'slap2'
		},
		angry: { name: 'angry', category: 'expressions', dict: 'Expression', anim: 'mood_angry_1', displayName: 'Angry', options: {} },
		drunk: { name: 'drunk', category: 'walks', dict: 'move_m@drunk@slightlydrunk', anim: '', displayName: 'Drunk', options: {} },
		dumb: { name: 'dumb', category: 'expressions', dict: 'Expression', anim: 'pose_injured_1', displayName: 'Dumb', options: {} },
		electrocuted: {
			name: 'electrocuted',
			category: 'expressions',
			dict: 'Expression',
			anim: 'electrocuted_1',
			displayName: 'Electrocuted',
			options: {}
		},
		grumpy: { name: 'grumpy', category: 'expressions', dict: 'Expression', anim: 'effort_1', displayName: 'Grumpy', options: {} },
		grumpy2: { name: 'grumpy2', category: 'expressions', dict: 'Expression', anim: 'mood_drivefast_1', displayName: 'Grumpy2', options: {} },
		grumpy3: { name: 'grumpy3', category: 'expressions', dict: 'Expression', anim: 'pose_angry_1', displayName: 'Grumpy3', options: {} },
		happy: { name: 'happy', category: 'expressions', dict: 'Expression', anim: 'mood_happy_1', displayName: 'Happy', options: {} },
		injured: { name: 'injured', category: 'expressions', dict: 'Expression', anim: 'mood_injured_1', displayName: 'Injured', options: {} },
		joyful: { name: 'joyful', category: 'expressions', dict: 'Expression', anim: 'mood_dancing_low_1', displayName: 'Joyful', options: {} },
		mouthbreather: {
			name: 'mouthbreather',
			category: 'expressions',
			dict: 'Expression',
			anim: 'smoking_hold_1',
			displayName: 'Mouthbreather',
			options: {}
		},
		'never blink': {
			name: 'never blink',
			category: 'expressions',
			dict: 'Expression',
			anim: 'pose_normal_1',
			displayName: 'Never Blink',
			options: {}
		},
		'one eye': { name: 'one eye', category: 'expressions', dict: 'Expression', anim: 'pose_aiming_1', displayName: 'One Eye', options: {} },
		shocked: { name: 'shocked', category: 'expressions', dict: 'Expression', anim: 'shocked_1', displayName: 'Shocked', options: {} },
		shocked2: { name: 'shocked2', category: 'expressions', dict: 'Expression', anim: 'shocked_2', displayName: 'Shocked2', options: {} },
		sleeping: { name: 'sleeping', category: 'expressions', dict: 'Expression', anim: 'mood_sleeping_1', displayName: 'Sleeping', options: {} },
		sleeping2: { name: 'sleeping2', category: 'expressions', dict: 'Expression', anim: 'dead_1', displayName: 'Sleeping2', options: {} },
		sleeping3: { name: 'sleeping3', category: 'expressions', dict: 'Expression', anim: 'dead_2', displayName: 'Sleeping3', options: {} },
		smug: { name: 'smug', category: 'expressions', dict: 'Expression', anim: 'mood_smug_1', displayName: 'Smug', options: {} },
		speculative: {
			name: 'speculative',
			category: 'expressions',
			dict: 'Expression',
			anim: 'mood_aiming_1',
			displayName: 'Speculative',
			options: {}
		},
		stressed: { name: 'stressed', category: 'expressions', dict: 'Expression', anim: 'mood_stressed_1', displayName: 'Stressed', options: {} },
		sulking: { name: 'sulking', category: 'expressions', dict: 'Expression', anim: 'mood_sulk_1', displayName: 'Sulking', options: {} },
		weird: { name: 'weird', category: 'expressions', dict: 'Expression', anim: 'effort_2', displayName: 'Weird', options: {} },
		weird2: { name: 'weird2', category: 'expressions', dict: 'Expression', anim: 'effort_3', displayName: 'Weird2', options: {} },
		alien: { name: 'alien', category: 'walks', dict: 'move_m@alien', anim: '', displayName: 'Alien', options: {} },
		armored: { name: 'armored', category: 'walks', dict: 'anim_group_move_ballistic', anim: '', displayName: 'Armored', options: {} },
		arrogant: { name: 'arrogant', category: 'walks', dict: 'move_f@arrogant@a', anim: '', displayName: 'Arrogant', options: {} },
		brave: { name: 'brave', category: 'walks', dict: 'move_m@brave', anim: '', displayName: 'Brave', options: {} },
		casual: { name: 'casual', category: 'walks', dict: 'move_m@casual@a', anim: '', displayName: 'Casual', options: {} },
		casual2: { name: 'casual2', category: 'walks', dict: 'move_m@casual@b', anim: '', displayName: 'Casual2', options: {} },
		casual3: { name: 'casual3', category: 'walks', dict: 'move_m@casual@c', anim: '', displayName: 'Casual3', options: {} },
		casual4: { name: 'casual4', category: 'walks', dict: 'move_m@casual@d', anim: '', displayName: 'Casual4', options: {} },
		casual5: { name: 'casual5', category: 'walks', dict: 'move_m@casual@e', anim: '', displayName: 'Casual5', options: {} },
		casual6: { name: 'casual6', category: 'walks', dict: 'move_m@casual@f', anim: '', displayName: 'Casual6', options: {} },
		chichi: { name: 'chichi', category: 'walks', dict: 'move_f@chichi', anim: '', displayName: 'Chichi', options: {} },
		confident: { name: 'confident', category: 'walks', dict: 'move_m@confident', anim: '', displayName: 'Confident', options: {} },
		'default female': {
			name: 'default female',
			category: 'walks',
			dict: 'move_f@multiplayer',
			anim: '',
			displayName: 'Default Female',
			options: {}
		},
		'default male': { name: 'default male', category: 'walks', dict: 'move_m@multiplayer', anim: '', displayName: 'Default Male', options: {} },
		drunk2: { name: 'drunk2', category: 'walks', dict: 'move_m@buzzed', anim: '', displayName: 'Drunk2', options: {} },
		drunk3: { name: 'drunk3', category: 'walks', dict: 'move_m@drunk@verydrunk', anim: '', displayName: 'Drunk3', options: {} },
		femme: { name: 'femme', category: 'walks', dict: 'move_f@femme@', anim: '', displayName: 'Femme', options: {} },
		fire: { name: 'fire', category: 'walks', dict: 'move_characters@franklin@fire', anim: '', displayName: 'Fire', options: {} },
		fire2: { name: 'fire2', category: 'walks', dict: 'move_characters@michael@fire', anim: '', displayName: 'Fire2', options: {} },
		fire3: { name: 'fire3', category: 'walks', dict: 'move_m@fire', anim: '', displayName: 'Fire3', options: {} },
		flee: { name: 'flee', category: 'walks', dict: 'move_f@flee@a', anim: '', displayName: 'Flee', options: {} },
		franklin: { name: 'franklin', category: 'walks', dict: 'move_p_m_one', anim: '', displayName: 'Franklin', options: {} },
		gangster: { name: 'gangster', category: 'walks', dict: 'move_m@gangster@generic', anim: '', displayName: 'Gangster', options: {} },
		gangster2: { name: 'gangster2', category: 'walks', dict: 'move_m@gangster@ng', anim: '', displayName: 'Gangster2', options: {} },
		gangster3: { name: 'gangster3', category: 'walks', dict: 'move_m@gangster@var_e', anim: '', displayName: 'Gangster3', options: {} },
		gangster4: { name: 'gangster4', category: 'walks', dict: 'move_m@gangster@var_f', anim: '', displayName: 'Gangster4', options: {} },
		gangster5: { name: 'gangster5', category: 'walks', dict: 'move_m@gangster@var_i', anim: '', displayName: 'Gangster5', options: {} },
		grooving: { name: 'grooving', category: 'walks', dict: 'anim@move_m@grooving@', anim: '', displayName: 'Grooving', options: {} },
		handcuffs: { name: 'handcuffs', category: 'walks', dict: 'move_m@prisoner_cuffed', anim: '', displayName: 'Handcuffs', options: {} },
		heels: { name: 'heels', category: 'walks', dict: 'move_f@heels@c', anim: '', displayName: 'Heels', options: {} },
		heels2: { name: 'heels2', category: 'walks', dict: 'move_f@heels@d', anim: '', displayName: 'Heels2', options: {} },
		hipster: { name: 'hipster', category: 'walks', dict: 'move_m@hipster@a', anim: '', displayName: 'Hipster', options: {} },
		hobo: { name: 'hobo', category: 'walks', dict: 'move_m@hobo@a', anim: '', displayName: 'Hobo', options: {} },
		hurry: { name: 'hurry', category: 'walks', dict: 'move_f@hurry@a', anim: '', displayName: 'Hurry', options: {} },
		janitor2: { name: 'janitor2', category: 'walks', dict: 'move_p_m_zero_slow', anim: '', displayName: 'Janitor2', options: {} },
		lemar: { name: 'lemar', category: 'walks', dict: 'anim_group_move_lemar_alley', anim: '', displayName: 'Lemar', options: {} },
		lester: { name: 'lester', category: 'walks', dict: 'move_heist_lester', anim: '', displayName: 'Lester', options: {} },
		lester2: { name: 'lester2', category: 'walks', dict: 'move_lester_caneup', anim: '', displayName: 'Lester2', options: {} },
		maneater: { name: 'maneater', category: 'walks', dict: 'move_f@maneater', anim: '', displayName: 'Maneater', options: {} },
		michael: { name: 'michael', category: 'walks', dict: 'move_ped_bucket', anim: '', displayName: 'Michael', options: {} },
		money: { name: 'money', category: 'walks', dict: 'move_m@money', anim: '', displayName: 'Money', options: {} },
		muscle: { name: 'muscle', category: 'walks', dict: 'move_m@muscle@a', anim: '', displayName: 'Muscle', options: {} },
		posh: { name: 'posh', category: 'walks', dict: 'move_m@posh@', anim: '', displayName: 'Posh', options: {} },
		posh2: { name: 'posh2', category: 'walks', dict: 'move_f@posh@', anim: '', displayName: 'Posh2', options: {} },
		quick: { name: 'quick', category: 'walks', dict: 'move_m@quick', anim: '', displayName: 'Quick', options: {} },
		runner: { name: 'runner', category: 'walks', dict: 'female_fast_runner', anim: '', displayName: 'Runner', options: {} },
		sad: { name: 'sad', category: 'walks', dict: 'move_m@sad@a', anim: '', displayName: 'Sad', options: {} },
		sassy: { name: 'sassy', category: 'walks', dict: 'move_m@sassy', anim: '', displayName: 'Sassy', options: {} },
		sassy2: { name: 'sassy2', category: 'walks', dict: 'move_f@sassy', anim: '', displayName: 'Sassy2', options: {} },
		sexy: { name: 'sexy', category: 'walks', dict: 'move_f@sexy@a', anim: '', displayName: 'Sexy', options: {} },
		shady: { name: 'shady', category: 'walks', dict: 'move_m@shadyped@a', anim: '', displayName: 'Shady', options: {} },
		slow: { name: 'slow', category: 'walks', dict: 'move_characters@jimmy@slow@', anim: '', displayName: 'Slow', options: {} },
		swagger: { name: 'swagger', category: 'walks', dict: 'move_m@swagger', anim: '', displayName: 'Swagger', options: {} },
		tough: { name: 'tough', category: 'walks', dict: 'move_m@tough_guy@', anim: '', displayName: 'Tough', options: {} },
		tough2: { name: 'tough2', category: 'walks', dict: 'move_f@tough_guy@', anim: '', displayName: 'Tough2', options: {} },
		trash: { name: 'trash', category: 'walks', dict: 'clipset@move@trash_fast_turn', anim: '', displayName: 'Trash', options: {} },
		trash2: { name: 'trash2', category: 'walks', dict: 'missfbi4prepp1_garbageman', anim: '', displayName: 'Trash2', options: {} },
		trevor: { name: 'trevor', category: 'walks', dict: 'move_p_m_two', anim: '', displayName: 'Trevor', options: {} },
		wide: { name: 'wide', category: 'walks', dict: 'move_m@bag', anim: '', displayName: 'Wide', options: {} },
		caution: { name: 'caution', category: 'walks', dict: 'move_m@caution', anim: '', displayName: 'Caution', options: {} },
		chubby: { name: 'chubby', category: 'walks', dict: 'anim@move_m@chubby@a', anim: '', displayName: 'Chubby', options: {} },
		crazy: { name: 'crazy', category: 'walks', dict: 'move_m@crazy', anim: '', displayName: 'Crazy', options: {} },
		joy: { name: 'joy', category: 'walks', dict: 'move_m@joy@a', anim: '', displayName: 'Joy', options: {} },
		power: { name: 'power', category: 'walks', dict: 'move_m@power', anim: '', displayName: 'Power', options: {} },
		sad2: { name: 'sad2', category: 'walks', dict: 'anim@move_m@depression@a', anim: '', displayName: 'Sad2', options: {} },
		sad3: { name: 'sad3', category: 'walks', dict: 'move_m@depression@b', anim: '', displayName: 'Sad3', options: {} },
		sad4: { name: 'sad4', category: 'walks', dict: 'move_m@depression@d', anim: '', displayName: 'Sad4', options: {} },
		wading: { name: 'wading', category: 'walks', dict: 'move_m@wading', anim: '', displayName: 'Wading', options: {} }
	},
	categories: {
		emotes: [
			{
				name: 'drink',
				category: 'emotes',
				dict: 'mp_player_inteat@pnq',
				anim: 'loop',
				displayName: 'Drink',
				options: { EmoteMoving: true, EmoteDuration: 2500 }
			},
			{
				name: 'beast',
				category: 'emotes',
				dict: 'anim@mp_fm_event@intro',
				anim: 'beast_transform',
				displayName: 'Beast',
				options: { EmoteMoving: true, EmoteDuration: 5000 }
			},
			{
				name: 'chill',
				category: 'emotes',
				dict: 'switch@trevor@scares_tramp',
				anim: 'trev_scares_tramp_idle_tramp',
				displayName: 'Chill',
				options: { EmoteLoop: true }
			},
			{
				name: 'cloudgaze',
				category: 'emotes',
				dict: 'switch@trevor@annoys_sunbathers',
				anim: 'trev_annoys_sunbathers_loop_girl',
				displayName: 'Cloudgaze',
				options: { EmoteLoop: true }
			},
			{
				name: 'cloudgaze2',
				category: 'emotes',
				dict: 'switch@trevor@annoys_sunbathers',
				anim: 'trev_annoys_sunbathers_loop_guy',
				displayName: 'Cloudgaze 2',
				options: { EmoteLoop: true }
			},
			{ name: 'prone', category: 'emotes', dict: 'missfbi3_sniping', anim: 'prone_dave', displayName: 'Prone', options: { EmoteLoop: true } },
			{
				name: 'pullover',
				category: 'emotes',
				dict: 'misscarsteal3pullover',
				anim: 'pull_over_right',
				displayName: 'Pullover',
				options: { EmoteMoving: true, EmoteDuration: 1300 }
			},
			{
				name: 'idle',
				category: 'emotes',
				dict: 'anim@heists@heist_corona@team_idles@male_a',
				anim: 'idle',
				displayName: 'Idle',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle8',
				category: 'emotes',
				dict: 'amb@world_human_hang_out_street@male_b@idle_a',
				anim: 'idle_b',
				displayName: 'Idle 8',
				options: {}
			},
			{ name: 'idle9', category: 'emotes', dict: 'friends@fra@ig_1', anim: 'base_idle', displayName: 'Idle 9', options: { EmoteLoop: true } },
			{
				name: 'idle10',
				category: 'emotes',
				dict: 'mp_move@prostitute@m@french',
				anim: 'idle',
				displayName: 'Idle 10',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'idle11',
				category: 'emotes',
				dict: 'random@countrysiderobbery',
				anim: 'idle_a',
				displayName: 'Idle 11',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle2',
				category: 'emotes',
				dict: 'anim@heists@heist_corona@team_idles@female_a',
				anim: 'idle',
				displayName: 'Idle 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle3',
				category: 'emotes',
				dict: 'anim@heists@humane_labs@finale@strip_club',
				anim: 'ped_b_celebrate_loop',
				displayName: 'Idle 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle4',
				category: 'emotes',
				dict: 'anim@mp_celebration@idles@female',
				anim: 'celebration_idle_f_a',
				displayName: 'Idle 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle5',
				category: 'emotes',
				dict: 'anim@mp_corona_idles@female_b@idle_a',
				anim: 'idle_a',
				displayName: 'Idle 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle6',
				category: 'emotes',
				dict: 'anim@mp_corona_idles@male_c@idle_a',
				anim: 'idle_a',
				displayName: 'Idle 6',
				options: { EmoteLoop: true }
			},
			{
				name: 'idle7',
				category: 'emotes',
				dict: 'anim@mp_corona_idles@male_d@idle_a',
				anim: 'idle_a',
				displayName: 'Idle 7',
				options: { EmoteLoop: true }
			},
			{
				name: 'wait3',
				category: 'emotes',
				dict: 'amb@world_human_hang_out_street@female_hold_arm@idle_a',
				anim: 'idle_a',
				displayName: 'Wait 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'idledrunk',
				category: 'emotes',
				dict: 'random@drunk_driver_1',
				anim: 'drunk_driver_stand_loop_dd1',
				displayName: 'Idle Drunk',
				options: { EmoteLoop: true }
			},
			{
				name: 'idledrunk2',
				category: 'emotes',
				dict: 'random@drunk_driver_1',
				anim: 'drunk_driver_stand_loop_dd2',
				displayName: 'Idle Drunk 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'idledrunk3',
				category: 'emotes',
				dict: 'missarmenian2',
				anim: 'standing_idle_loop_drunk',
				displayName: 'Idle Drunk 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'airguitar',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@air_guitar',
				anim: 'air_guitar',
				displayName: 'Air Guitar',
				options: {}
			},
			{
				name: 'airsynth',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@air_synth',
				anim: 'air_synth',
				displayName: 'Air Synth',
				options: {}
			},
			{
				name: 'argue',
				category: 'emotes',
				dict: 'misscarsteal4@actor',
				anim: 'actor_berating_loop',
				displayName: 'Argue',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'argue2',
				category: 'emotes',
				dict: 'oddjobs@assassinate@vice@hooker',
				anim: 'argue_a',
				displayName: 'Argue 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'bartender',
				category: 'emotes',
				dict: 'anim@amb@clubhouse@bar@drink@idle_a',
				anim: 'idle_a_bartender',
				displayName: 'Bartender',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'blowkiss',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@blow_kiss',
				anim: 'blow_kiss',
				displayName: 'Blow Kiss',
				options: {}
			},
			{
				name: 'blowkiss2',
				category: 'emotes',
				dict: 'anim@mp_player_intselfieblow_kiss',
				anim: 'exit',
				displayName: 'Blow Kiss 2',
				options: { EmoteMoving: true, EmoteDuration: 2000 }
			},
			{
				name: 'curtsy',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationpaired@f_f_sarcastic',
				anim: 'sarcastic_left',
				displayName: 'Curtsy',
				options: {}
			},
			{
				name: 'bringiton',
				category: 'emotes',
				dict: 'misscommon@response',
				anim: 'bring_it_on',
				displayName: 'Bring It On',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'comeatmebro',
				category: 'emotes',
				dict: 'mini@triathlon',
				anim: 'want_some_of_this',
				displayName: 'Come at me bro',
				options: { EmoteMoving: true, EmoteDuration: 2000 }
			},
			{
				name: 'cop2',
				category: 'emotes',
				dict: 'anim@amb@nightclub@peds@',
				anim: 'rcmme_amanda1_stand_loop_cop',
				displayName: 'Cop 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'cop3',
				category: 'emotes',
				dict: 'amb@code_human_police_investigate@idle_a',
				anim: 'idle_b',
				displayName: 'Cop 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'crossarms',
				category: 'emotes',
				dict: 'amb@world_human_hang_out_street@female_arms_crossed@idle_a',
				anim: 'idle_a',
				displayName: 'Crossarms',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'crossarms2',
				category: 'emotes',
				dict: 'amb@world_human_hang_out_street@male_c@idle_a',
				anim: 'idle_b',
				displayName: 'Crossarms 2',
				options: { EmoteMoving: true }
			},
			{
				name: 'crossarms3',
				category: 'emotes',
				dict: 'anim@heists@heist_corona@single_team',
				anim: 'single_team_loop_boss',
				displayName: 'Crossarms 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'crossarms4',
				category: 'emotes',
				dict: 'random@street_race',
				anim: '_car_b_lookout',
				displayName: 'Crossarms 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'crossarms5',
				category: 'emotes',
				dict: 'anim@amb@nightclub@peds@',
				anim: 'rcmme_amanda1_stand_loop_cop',
				displayName: 'Crossarms 5',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'foldarms2',
				category: 'emotes',
				dict: 'anim@amb@nightclub@peds@',
				anim: 'rcmme_amanda1_stand_loop_cop',
				displayName: 'Fold Arms 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'crossarms6',
				category: 'emotes',
				dict: 'random@shop_gunstore',
				anim: '_idle',
				displayName: 'Crossarms 6',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'foldarms',
				category: 'emotes',
				dict: 'anim@amb@business@bgen@bgen_no_work@',
				anim: 'stand_phone_phoneputdown_idle_nowork',
				displayName: 'Fold Arms',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'crossarmsside',
				category: 'emotes',
				dict: 'rcmnigel1a_band_groupies',
				anim: 'base_m2',
				displayName: 'Crossarms Side',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'damn',
				category: 'emotes',
				dict: 'gestures@m@standing@casual',
				anim: 'gesture_damn',
				displayName: 'Damn',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'damn2',
				category: 'emotes',
				dict: 'anim@am_hold_up@male',
				anim: 'shoplift_mid',
				displayName: 'Damn 2',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'pointdown',
				category: 'emotes',
				dict: 'gestures@f@standing@casual',
				anim: 'gesture_hand_down',
				displayName: 'Point Down',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'surrender',
				category: 'emotes',
				dict: 'random@arrests@busted',
				anim: 'idle_a',
				displayName: 'Surrender',
				options: { EmoteLoop: true }
			},
			{
				name: 'facepalm2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@face_palm',
				anim: 'face_palm',
				displayName: 'Facepalm 2',
				options: { EmoteMoving: true, EmoteDuration: 8000 }
			},
			{
				name: 'facepalm',
				category: 'emotes',
				dict: 'random@car_thief@agitated@idle_a',
				anim: 'agitated_idle_a',
				displayName: 'Facepalm',
				options: { EmoteMoving: true, EmoteDuration: 8000 }
			},
			{
				name: 'facepalm3',
				category: 'emotes',
				dict: 'missminuteman_1ig_2',
				anim: 'tasered_2',
				displayName: 'Facepalm 3',
				options: { EmoteMoving: true, EmoteDuration: 8000 }
			},
			{
				name: 'facepalm4',
				category: 'emotes',
				dict: 'anim@mp_player_intupperface_palm',
				anim: 'idle_a',
				displayName: 'Facepalm 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'fallover', category: 'emotes', dict: 'random@drunk_driver_1', anim: 'drunk_fall_over', displayName: 'Fall Over', options: {} },
			{ name: 'fallover2', category: 'emotes', dict: 'mp_suicide', anim: 'pistol', displayName: 'Fall Over 2', options: {} },
			{ name: 'fallover3', category: 'emotes', dict: 'mp_suicide', anim: 'pill', displayName: 'Fall Over 3', options: {} },
			{ name: 'fallover4', category: 'emotes', dict: 'friends@frf@ig_2', anim: 'knockout_plyr', displayName: 'Fall Over 4', options: {} },
			{ name: 'fallover5', category: 'emotes', dict: 'anim@gangops@hostage@', anim: 'victim_fail', displayName: 'Fall Over 5', options: {} },
			{
				name: 'fallasleep',
				category: 'emotes',
				dict: 'mp_sleep',
				anim: 'sleep_loop',
				displayName: 'Fall Asleep',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'fightme',
				category: 'emotes',
				dict: 'anim@deathmatch_intros@unarmed',
				anim: 'intro_male_unarmed_c',
				displayName: 'Fight Me',
				options: {}
			},
			{
				name: 'fightme2',
				category: 'emotes',
				dict: 'anim@deathmatch_intros@unarmed',
				anim: 'intro_male_unarmed_e',
				displayName: 'Fight Me 2',
				options: {}
			},
			{
				name: 'finger',
				category: 'emotes',
				dict: 'anim@mp_player_intselfiethe_bird',
				anim: 'idle_a',
				displayName: 'Finger',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'finger2',
				category: 'emotes',
				dict: 'anim@mp_player_intupperfinger',
				anim: 'idle_a_fp',
				displayName: 'Finger 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'handshake',
				category: 'emotes',
				dict: 'mp_ped_interaction',
				anim: 'handshake_guy_a',
				displayName: 'Handshake',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'handshake2',
				category: 'emotes',
				dict: 'mp_ped_interaction',
				anim: 'handshake_guy_b',
				displayName: 'Handshake 2',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'wait4',
				category: 'emotes',
				dict: 'amb@world_human_hang_out_street@Female_arm_side@idle_a',
				anim: 'idle_a',
				displayName: 'Wait 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'wait5',
				category: 'emotes',
				dict: 'missclothing',
				anim: 'idle_storeclerk',
				displayName: 'Wait 5',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait6',
				category: 'emotes',
				dict: 'timetable@amanda@ig_2',
				anim: 'ig_2_base_amanda',
				displayName: 'Wait 6',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait7',
				category: 'emotes',
				dict: 'rcmnigel1cnmt_1c',
				anim: 'base',
				displayName: 'Wait 7',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait8',
				category: 'emotes',
				dict: 'rcmjosh1',
				anim: 'idle',
				displayName: 'Wait 8',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait9',
				category: 'emotes',
				dict: 'rcmjosh2',
				anim: 'josh_2_intp1_base',
				displayName: 'Wait 9',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait10',
				category: 'emotes',
				dict: 'timetable@amanda@ig_3',
				anim: 'ig_3_base_tracy',
				displayName: 'Wait 10',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait11',
				category: 'emotes',
				dict: 'misshair_shop@hair_dressers',
				anim: 'keeper_base',
				displayName: 'Wait 11',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'hiking',
				category: 'emotes',
				dict: 'move_m@hiking',
				anim: 'idle',
				displayName: 'Hiking',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'hug', category: 'emotes', dict: 'mp_ped_interaction', anim: 'kisses_guy_a', displayName: 'Hug', options: {} },
			{ name: 'hug2', category: 'emotes', dict: 'mp_ped_interaction', anim: 'kisses_guy_b', displayName: 'Hug 2', options: {} },
			{ name: 'hug3', category: 'emotes', dict: 'mp_ped_interaction', anim: 'hugs_guy_a', displayName: 'Hug 3', options: {} },
			{ name: 'inspect', category: 'emotes', dict: 'random@train_tracks', anim: 'idle_e', displayName: 'Inspect', options: {} },
			{
				name: 'jazzhands',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@jazz_hands',
				anim: 'jazz_hands',
				displayName: 'Jazzhands',
				options: { EmoteMoving: true, EmoteDuration: 6000 }
			},
			{
				name: 'jog2',
				category: 'emotes',
				dict: 'amb@world_human_jog_standing@male@idle_a',
				anim: 'idle_a',
				displayName: 'Jog 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'jog3',
				category: 'emotes',
				dict: 'amb@world_human_jog_standing@female@idle_a',
				anim: 'idle_a',
				displayName: 'Jog 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'jog4',
				category: 'emotes',
				dict: 'amb@world_human_power_walker@female@idle_a',
				anim: 'idle_a',
				displayName: 'Jog 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'jog5',
				category: 'emotes',
				dict: 'move_m@joy@a',
				anim: 'walk',
				displayName: 'Jog 5',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'jumpingjacks',
				category: 'emotes',
				dict: 'timetable@reunited@ig_2',
				anim: 'jimmy_getknocked',
				displayName: 'Jumping Jacks',
				options: { EmoteLoop: true }
			},
			{ name: 'kneel2', category: 'emotes', dict: 'rcmextreme3', anim: 'idle', displayName: 'Kneel 2', options: { EmoteLoop: true } },
			{
				name: 'kneel3',
				category: 'emotes',
				dict: 'amb@world_human_bum_wash@male@low@idle_a',
				anim: 'idle_a',
				displayName: 'Kneel 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'knock',
				category: 'emotes',
				dict: 'timetable@jimmy@doorknock@',
				anim: 'knockdoor_idle',
				displayName: 'Knock',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'knock2',
				category: 'emotes',
				dict: 'missheistfbi3b_ig7',
				anim: 'lift_fibagent_loop',
				displayName: 'Knock 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'knucklecrunch',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@knuckle_crunch',
				anim: 'knuckle_crunch',
				displayName: 'Knuckle Crunch',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'lapdance', category: 'emotes', dict: 'mp_safehouse', anim: 'lap_dance_girl', displayName: 'Lapdance', options: {} },
			{
				name: 'lean2',
				category: 'emotes',
				dict: 'amb@world_human_leaning@female@wall@back@hand_up@idle_a',
				anim: 'idle_a',
				displayName: 'Lean 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'lean3',
				category: 'emotes',
				dict: 'amb@world_human_leaning@female@wall@back@holding_elbow@idle_a',
				anim: 'idle_a',
				displayName: 'Lean 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'lean4',
				category: 'emotes',
				dict: 'amb@world_human_leaning@male@wall@back@foot_up@idle_a',
				anim: 'idle_a',
				displayName: 'Lean 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'lean5',
				category: 'emotes',
				dict: 'amb@world_human_leaning@male@wall@back@hands_together@idle_b',
				anim: 'idle_b',
				displayName: 'Lean 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'leanflirt',
				category: 'emotes',
				dict: 'random@street_race',
				anim: '_car_a_flirt_girl',
				displayName: 'Lean Flirt',
				options: { EmoteLoop: true }
			},
			{
				name: 'leanbar2',
				category: 'emotes',
				dict: 'amb@prop_human_bum_shopping_cart@male@idle_a',
				anim: 'idle_c',
				displayName: 'Lean Bar 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'leanbar3',
				category: 'emotes',
				dict: 'anim@amb@nightclub@lazlow@ig1_vip@',
				anim: 'clubvip_base_laz',
				displayName: 'Lean Bar 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'leanbar4',
				category: 'emotes',
				dict: 'anim@heists@prison_heist',
				anim: 'ped_b_loop_a',
				displayName: 'Lean Bar 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'leanhigh',
				category: 'emotes',
				dict: 'anim@mp_ferris_wheel',
				anim: 'idle_a_player_one',
				displayName: 'Lean High',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'leanhigh2',
				category: 'emotes',
				dict: 'anim@mp_ferris_wheel',
				anim: 'idle_a_player_two',
				displayName: 'Lean High 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'leanside',
				category: 'emotes',
				dict: 'timetable@mime@01_gc',
				anim: 'idle_a',
				displayName: 'Leanside',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'leanside2',
				category: 'emotes',
				dict: 'misscarstealfinale',
				anim: 'packer_idle_1_trevor',
				displayName: 'Leanside 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'leanside3',
				category: 'emotes',
				dict: 'misscarstealfinalecar_5_ig_1',
				anim: 'waitloop_lamar',
				displayName: 'Leanside 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'leanside4',
				category: 'emotes',
				dict: 'misscarstealfinalecar_5_ig_1',
				anim: 'waitloop_lamar',
				displayName: 'Leanside 4',
				options: { EmoteLoop: true, EmoteMoving: false }
			},
			{
				name: 'leanside5',
				category: 'emotes',
				dict: 'rcmjosh2',
				anim: 'josh_2_intp1_base',
				displayName: 'Leanside 5',
				options: { EmoteLoop: true, EmoteMoving: false }
			},
			{
				name: 'me',
				category: 'emotes',
				dict: 'gestures@f@standing@casual',
				anim: 'gesture_me_hard',
				displayName: 'Me',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'mechanic',
				category: 'emotes',
				dict: 'mini@repair',
				anim: 'fixing_a_ped',
				displayName: 'Mechanic',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'mechanic2',
				category: 'emotes',
				dict: 'amb@world_human_vehicle_mechanic@male@base',
				anim: 'idle_a',
				displayName: 'Mechanic 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'mechanic3',
				category: 'emotes',
				dict: 'anim@amb@clubhouse@tutorial@bkr_tut_ig3@',
				anim: 'machinic_loop_mechandplayer',
				displayName: 'Mechanic 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'mechanic4',
				category: 'emotes',
				dict: 'anim@amb@clubhouse@tutorial@bkr_tut_ig3@',
				anim: 'machinic_loop_mechandplayer',
				displayName: 'Mechanic 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'medic2',
				category: 'emotes',
				dict: 'amb@medic@standing@tendtodead@base',
				anim: 'base',
				displayName: 'Medic 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'meditate',
				category: 'emotes',
				dict: 'rcmcollect_paperleadinout@',
				anim: 'meditiate_idle',
				displayName: 'Meditiate',
				options: {}
			},
			{
				name: 'meditate2',
				category: 'emotes',
				dict: 'rcmepsilonism3',
				anim: 'ep_3_rcm_marnie_meditating',
				displayName: 'Meditiate 2',
				options: {}
			},
			{ name: 'meditate3', category: 'emotes', dict: 'rcmepsilonism3', anim: 'base_loop', displayName: 'Meditiate 3', options: {} },
			{ name: 'metal', category: 'emotes', dict: 'anim@mp_player_intincarrockstd@ps@', anim: 'idle_a', displayName: 'Metal', options: {} },
			{
				name: 'no',
				category: 'emotes',
				dict: 'anim@heists@ornate_bank@chat_manager',
				anim: 'fail',
				displayName: 'No',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'no2',
				category: 'emotes',
				dict: 'mp_player_int_upper_nod',
				anim: 'mp_player_int_nod_no',
				displayName: 'No 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'nosepick',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@nose_pick',
				anim: 'nose_pick',
				displayName: 'Nose Pick',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'noway',
				category: 'emotes',
				dict: 'gestures@m@standing@casual',
				anim: 'gesture_no_way',
				displayName: 'No Way',
				options: { EmoteMoving: true, EmoteDuration: 1500 }
			},
			{
				name: 'ok',
				category: 'emotes',
				dict: 'anim@mp_player_intselfiedock',
				anim: 'idle_a',
				displayName: 'OK',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'outofbreath',
				category: 'emotes',
				dict: 're@construction',
				anim: 'out_of_breath',
				displayName: 'Out of Breath',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'pickup', category: 'emotes', dict: 'random@domestic', anim: 'pickup_low', displayName: 'Pickup', options: {} },
			{
				name: 'push',
				category: 'emotes',
				dict: 'missfinale_c2ig_11',
				anim: 'pushcar_offcliff_f',
				displayName: 'Push',
				options: { EmoteLoop: true }
			},
			{
				name: 'push2',
				category: 'emotes',
				dict: 'missfinale_c2ig_11',
				anim: 'pushcar_offcliff_m',
				displayName: 'Push 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'point',
				category: 'emotes',
				dict: 'gestures@f@standing@casual',
				anim: 'gesture_point',
				displayName: 'Point',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'pushup',
				category: 'emotes',
				dict: 'amb@world_human_push_ups@male@idle_a',
				anim: 'idle_d',
				displayName: 'Pushup',
				options: { EmoteLoop: true }
			},
			{
				name: 'countdown',
				category: 'emotes',
				dict: 'random@street_race',
				anim: 'grid_girl_race_start',
				displayName: 'Countdown',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'pointright',
				category: 'emotes',
				dict: 'mp_gun_shop_tut',
				anim: 'indicate_right',
				displayName: 'Point Right',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'salute',
				category: 'emotes',
				dict: 'anim@mp_player_intincarsalutestd@ds@',
				anim: 'idle_a',
				displayName: 'Salute',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'salute2',
				category: 'emotes',
				dict: 'anim@mp_player_intincarsalutestd@ps@',
				anim: 'idle_a',
				displayName: 'Salute 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'salute3',
				category: 'emotes',
				dict: 'anim@mp_player_intuppersalute',
				anim: 'idle_a',
				displayName: 'Salute 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'scared',
				category: 'emotes',
				dict: 'random@domestic',
				anim: 'f_distressed_loop',
				displayName: 'Scared',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'scared2',
				category: 'emotes',
				dict: 'random@homelandsecurity',
				anim: 'knees_loop_girl',
				displayName: 'Scared 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'screwyou',
				category: 'emotes',
				dict: 'misscommon@response',
				anim: 'screw_you',
				displayName: 'Screw You',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'shakeoff',
				category: 'emotes',
				dict: 'move_m@_idles@shake_off',
				anim: 'shakeoff_1',
				displayName: 'Shake Off',
				options: { EmoteMoving: true, EmoteDuration: 3500 }
			},
			{ name: 'shot', category: 'emotes', dict: 'random@dealgonewrong', anim: 'idle_a', displayName: 'Shot', options: { EmoteLoop: true } },
			{ name: 'sleep', category: 'emotes', dict: 'timetable@tracy@sleep@', anim: 'idle_c', displayName: 'Sleep', options: { EmoteLoop: true } },
			{
				name: 'shrug',
				category: 'emotes',
				dict: 'gestures@f@standing@casual',
				anim: 'gesture_shrug_hard',
				displayName: 'Shrug',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'shrug2',
				category: 'emotes',
				dict: 'gestures@m@standing@casual',
				anim: 'gesture_shrug_hard',
				displayName: 'Shrug 2',
				options: { EmoteMoving: true, EmoteDuration: 1000 }
			},
			{
				name: 'sit',
				category: 'emotes',
				dict: 'anim@amb@business@bgen@bgen_no_work@',
				anim: 'sit_phone_phoneputdown_idle_nowork',
				displayName: 'Sit',
				options: { EmoteLoop: true }
			},
			{ name: 'sit2', category: 'emotes', dict: 'rcm_barry3', anim: 'barry_3_sit_loop', displayName: 'Sit 2', options: { EmoteLoop: true } },
			{
				name: 'sit3',
				category: 'emotes',
				dict: 'amb@world_human_picnic@male@idle_a',
				anim: 'idle_a',
				displayName: 'Sit 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit4',
				category: 'emotes',
				dict: 'amb@world_human_picnic@female@idle_a',
				anim: 'idle_a',
				displayName: 'Sit 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit5',
				category: 'emotes',
				dict: 'anim@heists@fleeca_bank@ig_7_jetski_owner',
				anim: 'owner_idle',
				displayName: 'Sit 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit6',
				category: 'emotes',
				dict: 'timetable@jimmy@mics3_ig_15@',
				anim: 'idle_a_jimmy',
				displayName: 'Sit 6',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit7',
				category: 'emotes',
				dict: 'anim@amb@nightclub@lazlow@lo_alone@',
				anim: 'lowalone_base_laz',
				displayName: 'Sit 7',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit8',
				category: 'emotes',
				dict: 'timetable@jimmy@mics3_ig_15@',
				anim: 'mics3_15_base_jimmy',
				displayName: 'Sit 8',
				options: { EmoteLoop: true }
			},
			{
				name: 'sit9',
				category: 'emotes',
				dict: 'amb@world_human_stupor@male@idle_a',
				anim: 'idle_a',
				displayName: 'Sit 9',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitlean',
				category: 'emotes',
				dict: 'timetable@tracy@ig_14@',
				anim: 'ig_14_base_tracy',
				displayName: 'Sit Lean',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitsad',
				category: 'emotes',
				dict: 'anim@amb@business@bgen@bgen_no_work@',
				anim: 'sit_phone_phoneputdown_sleeping-noworkfemale',
				displayName: 'Sit Sad',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitscared',
				category: 'emotes',
				dict: 'anim@heists@ornate_bank@hostages@hit',
				anim: 'hit_loop_ped_b',
				displayName: 'Sit Scared',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitscared2',
				category: 'emotes',
				dict: 'anim@heists@ornate_bank@hostages@ped_c@',
				anim: 'flinch_loop',
				displayName: 'Sit Scared 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitscared3',
				category: 'emotes',
				dict: 'anim@heists@ornate_bank@hostages@ped_e@',
				anim: 'flinch_loop',
				displayName: 'Sit Scared 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitdrunk',
				category: 'emotes',
				dict: 'timetable@amanda@drunk@base',
				anim: 'base',
				displayName: 'Sit Drunk',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchair2',
				category: 'emotes',
				dict: 'timetable@ron@ig_5_p3',
				anim: 'ig_5_p3_base',
				displayName: 'Sit Chair 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchair3',
				category: 'emotes',
				dict: 'timetable@reunited@ig_10',
				anim: 'base_amanda',
				displayName: 'Sit Chair 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchair4',
				category: 'emotes',
				dict: 'timetable@ron@ig_3_couch',
				anim: 'base',
				displayName: 'Sit Chair 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchair5',
				category: 'emotes',
				dict: 'timetable@jimmy@mics3_ig_15@',
				anim: 'mics3_15_base_tracy',
				displayName: 'Sit Chair 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchair6',
				category: 'emotes',
				dict: 'timetable@maid@couch@',
				anim: 'base',
				displayName: 'Sit Chair 6',
				options: { EmoteLoop: true }
			},
			{
				name: 'sitchairside',
				category: 'emotes',
				dict: 'timetable@ron@ron_ig_2_alt1',
				anim: 'ig_2_alt1_base',
				displayName: 'Sit Chair Side',
				options: { EmoteLoop: true }
			},
			{
				name: 'situp',
				category: 'emotes',
				dict: 'amb@world_human_sit_ups@male@idle_a',
				anim: 'idle_a',
				displayName: 'Sit Up',
				options: { EmoteLoop: true }
			},
			{
				name: 'clapangry',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'angry_clap_a_player_a',
				displayName: 'Clap Angry',
				options: { EmoteLoop: true }
			},
			{
				name: 'slowclap3',
				category: 'emotes',
				dict: 'anim@mp_player_intupperslow_clap',
				anim: 'idle_a',
				displayName: 'Slow Clap 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'clap',
				category: 'emotes',
				dict: 'amb@world_human_cheering@male_a',
				anim: 'base',
				displayName: 'Clap',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'slowclap',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@slow_clap',
				anim: 'slow_clap',
				displayName: 'Slow Clap',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'slowclap2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationmale@slow_clap',
				anim: 'slow_clap',
				displayName: 'Slow Clap 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'smell',
				category: 'emotes',
				dict: 'move_p_m_two_idles@generic',
				anim: 'fidget_sniff_fingers',
				displayName: 'Smell',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'stickup',
				category: 'emotes',
				dict: 'random@countryside_gang_fight',
				anim: 'biker_02_stickup_loop',
				displayName: 'Stick Up',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'stumble',
				category: 'emotes',
				dict: 'misscarsteal4@actor',
				anim: 'stumble',
				displayName: 'Stumble',
				options: { EmoteLoop: true }
			},
			{ name: 'stunned', category: 'emotes', dict: 'stungun@standing', anim: 'damage', displayName: 'Stunned', options: { EmoteLoop: true } },
			{
				name: 'sunbathe',
				category: 'emotes',
				dict: 'amb@world_human_sunbathe@male@back@base',
				anim: 'base',
				displayName: 'Sunbathe',
				options: { EmoteLoop: true }
			},
			{
				name: 'sunbathe2',
				category: 'emotes',
				dict: 'amb@world_human_sunbathe@female@back@base',
				anim: 'base',
				displayName: 'Sunbathe 2',
				options: { EmoteLoop: true }
			},
			{
				name: 't',
				category: 'emotes',
				dict: 'missfam5_yoga',
				anim: 'a2_pose',
				displayName: 'T',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 't2', category: 'emotes', dict: 'mp_sleep', anim: 'bind_pose_180', displayName: 'T 2', options: { EmoteLoop: true } },
			{
				name: 'think5',
				category: 'emotes',
				dict: 'mp_cp_welcome_tutthink',
				anim: 'b_think',
				displayName: 'Think 5',
				options: { EmoteMoving: true, EmoteDuration: 2000 }
			},
			{
				name: 'think',
				category: 'emotes',
				dict: 'misscarsteal4@aliens',
				anim: 'rehearsal_base_idle_director',
				displayName: 'Think',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'think3',
				category: 'emotes',
				dict: 'timetable@tracy@ig_8@base',
				anim: 'base',
				displayName: 'Think 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'think2',
				category: 'emotes',
				dict: 'missheist_jewelleadinout',
				anim: 'jh_int_outro_loop_a',
				displayName: 'Think 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'thumbsup3',
				category: 'emotes',
				dict: 'anim@mp_player_intincarthumbs_uplow@ds@',
				anim: 'enter',
				displayName: 'Thumbs Up 3',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'thumbsup2',
				category: 'emotes',
				dict: 'anim@mp_player_intselfiethumbs_up',
				anim: 'idle_a',
				displayName: 'Thumbs Up 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'thumbsup',
				category: 'emotes',
				dict: 'anim@mp_player_intupperthumbs_up',
				anim: 'idle_a',
				displayName: 'Thumbs Up',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'type',
				category: 'emotes',
				dict: 'anim@heists@prison_heiststation@cop_reactions',
				anim: 'cop_b_idle',
				displayName: 'Type',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'type2',
				category: 'emotes',
				dict: 'anim@heists@prison_heistig1_p1_guard_checks_bus',
				anim: 'loop',
				displayName: 'Type 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'type3',
				category: 'emotes',
				dict: 'mp_prison_break',
				anim: 'hack_loop',
				displayName: 'Type 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'type4', category: 'emotes', dict: 'mp_fbi_heist', anim: 'loop', displayName: 'Type 4', options: { EmoteLoop: true } },
			{
				name: 'warmth',
				category: 'emotes',
				dict: 'amb@world_human_stand_fire@male@idle_a',
				anim: 'idle_a',
				displayName: 'Warmth',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave4',
				category: 'emotes',
				dict: 'random@mugging5',
				anim: '001445_01_gangintimidation_1_female_idle_b',
				displayName: 'Wave 4',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'wave2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@wave',
				anim: 'wave',
				displayName: 'Wave 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave3',
				category: 'emotes',
				dict: 'friends@fra@ig_1',
				anim: 'over_here_idle_a',
				displayName: 'Wave 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave',
				category: 'emotes',
				dict: 'friends@frj@ig_1',
				anim: 'wave_a',
				displayName: 'Wave',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave5',
				category: 'emotes',
				dict: 'friends@frj@ig_1',
				anim: 'wave_b',
				displayName: 'Wave 5',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave6',
				category: 'emotes',
				dict: 'friends@frj@ig_1',
				anim: 'wave_c',
				displayName: 'Wave 6',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave7',
				category: 'emotes',
				dict: 'friends@frj@ig_1',
				anim: 'wave_d',
				displayName: 'Wave 7',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave8',
				category: 'emotes',
				dict: 'friends@frj@ig_1',
				anim: 'wave_e',
				displayName: 'Wave 8',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wave9',
				category: 'emotes',
				dict: 'gestures@m@standing@casual',
				anim: 'gesture_hello',
				displayName: 'Wave 9',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'whistle',
				category: 'emotes',
				dict: 'taxi_hail',
				anim: 'hail_taxi',
				displayName: 'Whistle',
				options: { EmoteMoving: true, EmoteDuration: 1300 }
			},
			{
				name: 'whistle2',
				category: 'emotes',
				dict: 'rcmnigel1c',
				anim: 'hailing_whistle_waive_a',
				displayName: 'Whistle 2',
				options: { EmoteMoving: true, EmoteDuration: 2000 }
			},
			{
				name: 'yeah',
				category: 'emotes',
				dict: 'anim@mp_player_intupperair_shagging',
				anim: 'idle_a',
				displayName: 'Yeah',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'lift',
				category: 'emotes',
				dict: 'random@hitch_lift',
				anim: 'idle_f',
				displayName: 'Lift',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'lol',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@paired@no_props@',
				anim: 'laugh_a_player_b',
				displayName: 'LOL',
				options: { EmoteLoop: true }
			},
			{
				name: 'lol2',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'giggle_a_player_b',
				displayName: 'LOL 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'statue2',
				category: 'emotes',
				dict: 'fra_0_int-1',
				anim: 'cs_lamardavis_dual-1',
				displayName: 'Statue 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'statue3',
				category: 'emotes',
				dict: 'club_intro2-0',
				anim: 'csb_englishdave_dual-0',
				displayName: 'Statue 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'gangsign',
				category: 'emotes',
				dict: 'mp_player_int_uppergang_sign_a',
				anim: 'mp_player_int_gang_sign_a',
				displayName: 'Gang Sign',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'gangsign2',
				category: 'emotes',
				dict: 'mp_player_int_uppergang_sign_b',
				anim: 'mp_player_int_gang_sign_b',
				displayName: 'Gang Sign 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'passout', category: 'emotes', dict: 'missarmenian2', anim: 'drunk_loop', displayName: 'Passout', options: { EmoteLoop: true } },
			{
				name: 'passout2',
				category: 'emotes',
				dict: 'missarmenian2',
				anim: 'corpse_search_exit_ped',
				displayName: 'Passout 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'passout3',
				category: 'emotes',
				dict: 'anim@gangops@morgue@table@',
				anim: 'body_search',
				displayName: 'Passout 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'passout4',
				category: 'emotes',
				dict: 'mini@cpr@char_b@cpr_def',
				anim: 'cpr_pumpchest_idle',
				displayName: 'Passout 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'passout5',
				category: 'emotes',
				dict: 'random@mugging4',
				anim: 'flee_backward_loop_shopkeeper',
				displayName: 'Passout 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'petting',
				category: 'emotes',
				dict: 'creatures@rottweiler@tricks@',
				anim: 'petting_franklin',
				displayName: 'Petting',
				options: { EmoteLoop: true }
			},
			{
				name: 'crawl',
				category: 'emotes',
				dict: 'move_injured_ground',
				anim: 'front_loop',
				displayName: 'Crawl',
				options: { EmoteLoop: true }
			},
			{
				name: 'flip2',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'cap_a_player_a',
				displayName: 'Flip 2',
				options: {}
			},
			{
				name: 'flip',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'flip_a_player_a',
				displayName: 'Flip',
				options: {}
			},
			{
				name: 'slide',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'slide_a_player_a',
				displayName: 'Slide',
				options: {}
			},
			{
				name: 'slide2',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'slide_b_player_a',
				displayName: 'Slide 2',
				options: {}
			},
			{
				name: 'slide3',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'slide_c_player_a',
				displayName: 'Slide 3',
				options: {}
			},
			{
				name: 'slugger',
				category: 'emotes',
				dict: 'anim@arena@celeb@flat@solo@no_props@',
				anim: 'slugger_a_player_a',
				displayName: 'Slugger',
				options: {}
			},
			{
				name: 'flipoff',
				category: 'emotes',
				dict: 'anim@arena@celeb@podium@no_prop@',
				anim: 'flip_off_a_1st',
				displayName: 'Flip Off',
				options: { EmoteMoving: true }
			},
			{
				name: 'flipoff2',
				category: 'emotes',
				dict: 'anim@arena@celeb@podium@no_prop@',
				anim: 'flip_off_c_1st',
				displayName: 'Flip Off 2',
				options: { EmoteMoving: true }
			},
			{
				name: 'bow',
				category: 'emotes',
				dict: 'anim@arena@celeb@podium@no_prop@',
				anim: 'regal_c_1st',
				displayName: 'Bow',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'bow2',
				category: 'emotes',
				dict: 'anim@arena@celeb@podium@no_prop@',
				anim: 'regal_a_1st',
				displayName: 'Bow 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'keyfob',
				category: 'emotes',
				dict: 'anim@mp_player_intmenu@key_fob@',
				anim: 'fob_click',
				displayName: 'Key Fob',
				options: { EmoteLoop: false, EmoteMoving: true, EmoteDuration: 1000 }
			},
			{ name: 'golfswing', category: 'emotes', dict: 'rcmnigel1d', anim: 'swing_a_mark', displayName: 'Golf Swing', options: {} },
			{
				name: 'eat',
				category: 'emotes',
				dict: 'mp_player_inteat@burger',
				anim: 'mp_player_int_eat_burger',
				displayName: 'Eat',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'reaching',
				category: 'emotes',
				dict: 'move_m@intimidation@cop@unarmed',
				anim: 'idle',
				displayName: 'Reaching',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait',
				category: 'emotes',
				dict: 'random@shop_tattoo',
				anim: '_idle_a',
				displayName: 'Wait',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait2',
				category: 'emotes',
				dict: 'missbigscore2aig_3',
				anim: 'wait_for_van_c',
				displayName: 'Wait 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait12',
				category: 'emotes',
				dict: 'rcmjosh1',
				anim: 'idle',
				displayName: 'Wait 12',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'wait13',
				category: 'emotes',
				dict: 'rcmnigel1a',
				anim: 'base',
				displayName: 'Wait 13',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'lapdance2',
				category: 'emotes',
				dict: 'mini@strip_club@private_dance@idle',
				anim: 'priv_dance_idle',
				displayName: 'Lapdance 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'lapdance3',
				category: 'emotes',
				dict: 'mini@strip_club@private_dance@part2',
				anim: 'priv_dance_p2',
				displayName: 'Lapdance 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'lapdance3',
				category: 'emotes',
				dict: 'mini@strip_club@private_dance@part3',
				anim: 'priv_dance_p3',
				displayName: 'Lapdance 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'twerk',
				category: 'emotes',
				dict: 'switch@trevor@mocks_lapdance',
				anim: '001443_01_trvs_28_idle_stripper',
				displayName: 'Twerk',
				options: { EmoteLoop: true }
			},
			{
				name: 'slap',
				category: 'emotes',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_front_slap',
				displayName: 'Slap',
				options: { EmoteLoop: true, EmoteMoving: true, EmoteDuration: 2000 }
			},
			{
				name: 'headbutt',
				category: 'emotes',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_front_headbutt',
				displayName: 'Headbutt',
				options: {}
			},
			{
				name: 'fishdance',
				category: 'emotes',
				dict: 'anim@mp_player_intupperfind_the_fish',
				anim: 'idle_a',
				displayName: 'Fish Dance',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'peace',
				category: 'emotes',
				dict: 'mp_player_int_upperpeace_sign',
				anim: 'mp_player_int_peace_sign',
				displayName: 'Peace',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'peace2',
				category: 'emotes',
				dict: 'anim@mp_player_intupperpeace',
				anim: 'idle_a',
				displayName: 'Peace 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'cpr',
				category: 'emotes',
				dict: 'mini@cpr@char_a@cpr_str',
				anim: 'cpr_pumpchest',
				displayName: 'CPR',
				options: { EmoteLoop: true }
			},
			{
				name: 'cpr2',
				category: 'emotes',
				dict: 'mini@cpr@char_a@cpr_str',
				anim: 'cpr_pumpchest',
				displayName: 'CPR 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'ledge', category: 'emotes', dict: 'missfbi1', anim: 'ledge_loop', displayName: 'Ledge', options: { EmoteLoop: true } },
			{
				name: 'airplane',
				category: 'emotes',
				dict: 'missfbi1',
				anim: 'ledge_loop',
				displayName: 'Air Plane',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'peek',
				category: 'emotes',
				dict: 'random@paparazzi@peek',
				anim: 'left_peek_a',
				displayName: 'Peek',
				options: { EmoteLoop: true }
			},
			{
				name: 'cough',
				category: 'emotes',
				dict: 'timetable@gardener@smoking_joint',
				anim: 'idle_cough',
				displayName: 'Cough',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'stretch', category: 'emotes', dict: 'mini@triathlon', anim: 'idle_e', displayName: 'Stretch', options: { EmoteLoop: true } },
			{ name: 'stretch2', category: 'emotes', dict: 'mini@triathlon', anim: 'idle_f', displayName: 'Stretch 2', options: { EmoteLoop: true } },
			{ name: 'stretch3', category: 'emotes', dict: 'mini@triathlon', anim: 'idle_d', displayName: 'Stretch 3', options: { EmoteLoop: true } },
			{
				name: 'stretch4',
				category: 'emotes',
				dict: 'rcmfanatic1maryann_stretchidle_b',
				anim: 'idle_e',
				displayName: 'Stretch 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'celebrate',
				category: 'emotes',
				dict: 'rcmfanatic1celebrate',
				anim: 'celebrate',
				displayName: 'Celebrate',
				options: { EmoteLoop: true }
			},
			{
				name: 'punching',
				category: 'emotes',
				dict: 'rcmextreme2',
				anim: 'loop_punching',
				displayName: 'Punching',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'superhero', category: 'emotes', dict: 'rcmbarry', anim: 'base', displayName: 'Superhero', options: { EmoteLoop: true } },
			{
				name: 'superhero2',
				category: 'emotes',
				dict: 'rcmbarry',
				anim: 'base',
				displayName: 'Superhero 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'mindcontrol',
				category: 'emotes',
				dict: 'rcmbarry',
				anim: 'mind_control_b_loop',
				displayName: 'Mind Control',
				options: { EmoteLoop: true }
			},
			{
				name: 'mindcontrol2',
				category: 'emotes',
				dict: 'rcmbarry',
				anim: 'bar_1_attack_idle_aln',
				displayName: 'Mind Control 2',
				options: { EmoteLoop: true }
			},
			{ name: 'clown', category: 'emotes', dict: 'rcm_barry2', anim: 'clown_idle_0', displayName: 'Clown', options: { EmoteLoop: true } },
			{ name: 'clown2', category: 'emotes', dict: 'rcm_barry2', anim: 'clown_idle_1', displayName: 'Clown 2', options: { EmoteLoop: true } },
			{ name: 'clown3', category: 'emotes', dict: 'rcm_barry2', anim: 'clown_idle_2', displayName: 'Clown 3', options: { EmoteLoop: true } },
			{
				name: 'clown4',
				category: 'emotes',
				dict: 'rcm_barry2',
				anim: 'clown_idle_3',
				displayName: 'Clown 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'clown5', category: 'emotes', dict: 'rcm_barry2', anim: 'clown_idle_6', displayName: 'Clown 5', options: { EmoteLoop: true } },
			{
				name: 'tryclothes',
				category: 'emotes',
				dict: 'mp_clothing@female@trousers',
				anim: 'try_trousers_neutral_a',
				displayName: 'Try Clothes',
				options: { EmoteLoop: true }
			},
			{
				name: 'tryclothes2',
				category: 'emotes',
				dict: 'mp_clothing@female@shirt',
				anim: 'try_shirt_positive_a',
				displayName: 'Try Clothes 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'tryclothes3',
				category: 'emotes',
				dict: 'mp_clothing@female@shoes',
				anim: 'try_shoes_positive_a',
				displayName: 'Try Clothes 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'nervous2',
				category: 'emotes',
				dict: 'mp_missheist_countrybank@nervous',
				anim: 'nervous_idle',
				displayName: 'Nervous 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'nervous',
				category: 'emotes',
				dict: 'amb@world_human_bum_standing@twitchy@idle_a',
				anim: 'idle_c',
				displayName: 'Nervous',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'nervous3',
				category: 'emotes',
				dict: 'rcmme_tracey1',
				anim: 'nervous_loop',
				displayName: 'Nervous 3',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'uncuff',
				category: 'emotes',
				dict: 'mp_arresting',
				anim: 'a_uncuff',
				displayName: 'Uncuff',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'namaste',
				category: 'emotes',
				dict: 'timetable@amanda@ig_4',
				anim: 'ig_4_base',
				displayName: 'Namaste',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'dj',
				category: 'emotes',
				dict: 'anim@amb@nightclub@djs@dixon@',
				anim: 'dixn_dance_cntr_open_dix',
				displayName: 'DJ',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'threaten',
				category: 'emotes',
				dict: 'random@atmrobberygen',
				anim: 'b_atm_mugging',
				displayName: 'Threaten',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'radio',
				category: 'emotes',
				dict: 'random@arrests',
				anim: 'generic_radio_chatter',
				displayName: 'Radio',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'pull',
				category: 'emotes',
				dict: 'random@mugging4',
				anim: 'struggle_loop_b_thief',
				displayName: 'Pull',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'bird', category: 'emotes', dict: 'random@peyote@bird', anim: 'wakeup', displayName: 'Bird', options: {} },
			{
				name: 'chicken',
				category: 'emotes',
				dict: 'random@peyote@chicken',
				anim: 'wakeup',
				displayName: 'Chicken',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{ name: 'bark', category: 'emotes', dict: 'random@peyote@dog', anim: 'wakeup', displayName: 'Bark', options: {} },
			{ name: 'rabbit', category: 'emotes', dict: 'random@peyote@rabbit', anim: 'wakeup', displayName: 'Rabbit', options: {} },
			{
				name: 'spiderman',
				category: 'emotes',
				dict: 'missexile3',
				anim: 'ex03_train_roof_idle',
				displayName: 'Spider-Man',
				options: { EmoteLoop: true }
			},
			{
				name: 'boi',
				category: 'emotes',
				dict: 'special_ped@jane@monologue_5@monologue_5c',
				anim: 'brotheradrianhasshown_2',
				displayName: 'BOI',
				options: { EmoteMoving: true, EmoteDuration: 3000 }
			},
			{
				name: 'adjust',
				category: 'emotes',
				dict: 'missmic4',
				anim: 'michael_tux_fidget',
				displayName: 'Adjust',
				options: { EmoteMoving: true, EmoteDuration: 4000 }
			},
			{
				name: 'handsup',
				category: 'emotes',
				dict: 'missminuteman_1ig_2',
				anim: 'handsup_base',
				displayName: 'Hands Up',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'pee',
				category: 'emotes',
				dict: 'misscarsteal2peeing',
				anim: 'peeing_loop',
				displayName: 'Pee',
				options: {
					EmoteStuck: true,
					PtfxNoProp: true,
					PtfxWait: 3000,
					PtfxAsset: 'scr_amb_chop',
					PtfxName: 'ent_anim_dog_peeing',
					PtfxPlacement: [-0.05, 0.3, 0.0, 0.0, 90.0, 90.0, 1.0]
				}
			},
			{ name: 'atm', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_ATM', displayName: 'ATM', options: {} },
			{ name: 'bbq', category: 'emotes', dict: 'MaleScenario', anim: 'PROP_HUMAN_BBQ', displayName: 'BBQ', options: {} },
			{ name: 'bumbin', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_BUM_BIN', displayName: 'Bum Bin', options: {} },
			{ name: 'bumsleep', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_BUM_SLUMPED', displayName: 'Bum Sleep', options: {} },
			{ name: 'cheer', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_CHEERING', displayName: 'Cheer', options: {} },
			{ name: 'chinup', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_MUSCLE_CHIN_UPS', displayName: 'Chinup', options: {} },
			{ name: 'clipboard2', category: 'emotes', dict: 'MaleScenario', anim: 'WORLD_HUMAN_CLIPBOARD', displayName: 'Clipboard 2', options: {} },
			{ name: 'cop', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_COP_IDLES', displayName: 'Cop', options: {} },
			{
				name: 'copbeacon',
				category: 'emotes',
				dict: 'MaleScenario',
				anim: 'WORLD_HUMAN_CAR_PARK_ATTENDANT',
				displayName: 'Cop Beacon',
				options: {}
			},
			{
				name: 'filmshocking',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'WORLD_HUMAN_MOBILE_FILM_SHOCKING',
				displayName: 'Film Shocking',
				options: {}
			},
			{ name: 'flex', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_MUSCLE_FLEX', displayName: 'Flex', options: {} },
			{ name: 'guard', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_GUARD_STAND', displayName: 'Guard', options: {} },
			{ name: 'hammer', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HAMMERING', displayName: 'Hammer', options: {} },
			{ name: 'hangout', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HANG_OUT_STREET', displayName: 'Hangout', options: {} },
			{ name: 'impatient', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_STAND_IMPATIENT', displayName: 'Impatient', options: {} },
			{ name: 'janitor', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_JANITOR', displayName: 'Janitor', options: {} },
			{ name: 'jog', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_JOG_STANDING', displayName: 'Jog', options: {} },
			{ name: 'kneel', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_MEDIC_KNEEL', displayName: 'Kneel', options: {} },
			{
				name: 'leafblower',
				category: 'emotes',
				dict: 'MaleScenario',
				anim: 'WORLD_HUMAN_GARDENER_LEAF_BLOWER',
				displayName: 'Leafblower',
				options: {}
			},
			{ name: 'lean', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_LEANING', displayName: 'Lean', options: {} },
			{ name: 'leanbar', category: 'emotes', dict: 'Scenario', anim: 'PROP_HUMAN_BUM_SHOPPING_CART', displayName: 'Lean Bar', options: {} },
			{ name: 'lookout', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_CROSS_ROAD_WAIT', displayName: 'Lookout', options: {} },
			{ name: 'maid', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_MAID_CLEAN', displayName: 'Maid', options: {} },
			{ name: 'medic', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_MEDIC_TEND_TO_DEAD', displayName: 'Medic', options: {} },
			{ name: 'musician', category: 'emotes', dict: 'MaleScenario', anim: 'WORLD_HUMAN_MUSICIAN', displayName: 'Musician', options: {} },
			{ name: 'notepad2', category: 'emotes', dict: 'Scenario', anim: 'CODE_HUMAN_MEDIC_TIME_OF_DEATH', displayName: 'Notepad 2', options: {} },
			{
				name: 'parkingmeter',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'PROP_HUMAN_PARKING_METER',
				displayName: 'Parking Meter',
				options: {}
			},
			{ name: 'party', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_PARTYING', displayName: 'Party', options: {} },
			{ name: 'texting', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_STAND_MOBILE', displayName: 'Texting', options: {} },
			{
				name: 'prosthigh',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'WORLD_HUMAN_PROSTITUTE_HIGH_CLASS',
				displayName: 'Prostitue High',
				options: {}
			},
			{
				name: 'prostlow',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'WORLD_HUMAN_PROSTITUTE_LOW_CLASS',
				displayName: 'Prostitue Low',
				options: {}
			},
			{ name: 'puddle', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_BUM_WASH', displayName: 'Puddle', options: {} },
			{ name: 'record', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_MOBILE_FILM_SHOCKING', displayName: 'Record', options: {} },
			{
				name: 'sitchair',
				category: 'emotes',
				dict: 'ScenarioObject',
				anim: 'PROP_HUMAN_SEAT_CHAIR_MP_PLAYER',
				displayName: 'Sit Chair',
				options: {}
			},
			{ name: 'smoke', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_SMOKING', displayName: 'Smoke', options: {} },
			{ name: 'smokeweed', category: 'emotes', dict: 'MaleScenario', anim: 'WORLD_HUMAN_DRUG_DEALER', displayName: 'Smoke Weed', options: {} },
			{ name: 'statue', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_HUMAN_STATUE', displayName: 'Statue', options: {} },
			{ name: 'sunbathe3', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_SUNBATHE', displayName: 'Sunbathe 3', options: {} },
			{
				name: 'sunbatheback',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'WORLD_HUMAN_SUNBATHE_BACK',
				displayName: 'Sunbathe Back',
				options: {}
			},
			{ name: 'weld', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_WELDING', displayName: 'Weld', options: {} },
			{
				name: 'windowshop',
				category: 'emotes',
				dict: 'Scenario',
				anim: 'WORLD_HUMAN_WINDOW_SHOP_BROWSE',
				displayName: 'Window Shop',
				options: {}
			},
			{ name: 'yoga', category: 'emotes', dict: 'Scenario', anim: 'WORLD_HUMAN_YOGA', displayName: 'Yoga', options: {} },
			{
				name: 'karate',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@karate_chops',
				anim: 'karate_chops',
				displayName: 'Karate',
				options: {}
			},
			{
				name: 'karate2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationmale@karate_chops',
				anim: 'karate_chops',
				displayName: 'Karate 2',
				options: {}
			},
			{
				name: 'cutthroat',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationmale@cut_throat',
				anim: 'cut_throat',
				displayName: 'Cut Throat',
				options: {}
			},
			{
				name: 'cutthroat2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@cut_throat',
				anim: 'cut_throat',
				displayName: 'Cut Throat 2',
				options: {}
			},
			{
				name: 'mindblown',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationmale@mind_blown',
				anim: 'mind_blown',
				displayName: 'Mind Blown',
				options: { EmoteMoving: true, EmoteDuration: 4000 }
			},
			{
				name: 'mindblown2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@mind_blown',
				anim: 'mind_blown',
				displayName: 'Mind Blown 2',
				options: { EmoteMoving: true, EmoteDuration: 4000 }
			},
			{
				name: 'boxing',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationmale@shadow_boxing',
				anim: 'shadow_boxing',
				displayName: 'Boxing',
				options: { EmoteMoving: true, EmoteDuration: 4000 }
			},
			{
				name: 'boxing2',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@shadow_boxing',
				anim: 'shadow_boxing',
				displayName: 'Boxing 2',
				options: { EmoteMoving: true, EmoteDuration: 4000 }
			},
			{
				name: 'stink',
				category: 'emotes',
				dict: 'anim@mp_player_intcelebrationfemale@stinker',
				anim: 'stinker',
				displayName: 'Stink',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'think4',
				category: 'emotes',
				dict: 'anim@amb@casino@hangout@ped_male@stand@02b@idles',
				anim: 'idle_a',
				displayName: 'Think 4',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'adjusttie',
				category: 'emotes',
				dict: 'clothingtie',
				anim: 'try_tie_positive_a',
				displayName: 'Adjust Tie',
				options: { EmoteMoving: true, EmoteDuration: 5000 }
			}
		],
		dances: [
			{
				name: 'dancef',
				category: 'dances',
				dict: 'anim@amb@nightclub@dancers@solomun_entourage@',
				anim: 'mi_dance_facedj_17_v1_female^1',
				displayName: 'Dance F',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancef2',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'high_center',
				displayName: 'Dance F2',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancef3',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'high_center_up',
				displayName: 'Dance F3',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancef4',
				category: 'dances',
				dict: 'anim@amb@nightclub@dancers@crowddance_facedj@hi_intensity',
				anim: 'hi_dance_facedj_09_v2_female^1',
				displayName: 'Dance F4',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancef5',
				category: 'dances',
				dict: 'anim@amb@nightclub@dancers@crowddance_facedj@hi_intensity',
				anim: 'hi_dance_facedj_09_v2_female^3',
				displayName: 'Dance F5',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancef6',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'high_center_up',
				displayName: 'Dance F6',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceslow2',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'low_center',
				displayName: 'Dance Slow 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceslow3',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'low_center_down',
				displayName: 'Dance Slow 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceslow4',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
				anim: 'low_center',
				displayName: 'Dance Slow 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance',
				category: 'dances',
				dict: 'anim@amb@nightclub@dancers@podium_dancers@',
				anim: 'hi_dance_facedj_17_v2_male^5',
				displayName: 'Dance',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance2',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
				anim: 'high_center_down',
				displayName: 'Dance 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance3',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_a@',
				anim: 'high_center',
				displayName: 'Dance 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance4',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
				anim: 'high_center_up',
				displayName: 'Dance 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceupper',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
				anim: 'high_center',
				displayName: 'Dance Upper',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'danceupper2',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
				anim: 'high_center_up',
				displayName: 'Dance Upper 2',
				options: { EmoteLoop: true, EmoteMoving: true }
			},
			{
				name: 'danceshy',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_a@',
				anim: 'low_center',
				displayName: 'Dance Shy',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceshy2',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_b@',
				anim: 'low_center_down',
				displayName: 'Dance Shy 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceslow',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@male@var_b@',
				anim: 'low_center',
				displayName: 'Dance Slow',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly9',
				category: 'dances',
				dict: 'rcmnigel1bnmt_1b',
				anim: 'dance_loop_tyler',
				displayName: 'Dance Silly 9',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance6',
				category: 'dances',
				dict: 'misschinese2_crystalmazemcs1_cs',
				anim: 'dance_loop_tao',
				displayName: 'Dance 6',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance7',
				category: 'dances',
				dict: 'misschinese2_crystalmazemcs1_ig',
				anim: 'dance_loop_tao',
				displayName: 'Dance 7',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance8',
				category: 'dances',
				dict: 'missfbi3_sniping',
				anim: 'dance_m_default',
				displayName: 'Dance 8',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly',
				category: 'dances',
				dict: 'special_ped@mountain_dancer@monologue_3@monologue_3a',
				anim: 'mnt_dnc_buttwag',
				displayName: 'Dance Silly',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly2',
				category: 'dances',
				dict: 'move_clown@p_m_zero_idles@',
				anim: 'fidget_short_dance',
				displayName: 'Dance Silly 2',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly3',
				category: 'dances',
				dict: 'move_clown@p_m_two_idles@',
				anim: 'fidget_short_dance',
				displayName: 'Dance Silly 3',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly4',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_podium@',
				anim: 'danceidle_hi_11_buttwiggle_b_laz',
				displayName: 'Dance Silly 4',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly5',
				category: 'dances',
				dict: 'timetable@tracy@ig_5@idle_a',
				anim: 'idle_a',
				displayName: 'Dance Silly 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly6',
				category: 'dances',
				dict: 'timetable@tracy@ig_8@idle_b',
				anim: 'idle_d',
				displayName: 'Dance Silly 6',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance9',
				category: 'dances',
				dict: 'anim@amb@nightclub@mini@dance@dance_solo@female@var_a@',
				anim: 'med_center_up',
				displayName: 'Dance 9',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly8',
				category: 'dances',
				dict: 'anim@mp_player_intcelebrationfemale@the_woogie',
				anim: 'the_woogie',
				displayName: 'Dance Silly 8',
				options: { EmoteLoop: true }
			},
			{
				name: 'dancesilly7',
				category: 'dances',
				dict: 'anim@amb@casino@mini@dance@dance_solo@female@var_b@',
				anim: 'high_center',
				displayName: 'Dance Silly 7',
				options: { EmoteLoop: true }
			},
			{
				name: 'dance5',
				category: 'dances',
				dict: 'anim@amb@casino@mini@dance@dance_solo@female@var_a@',
				anim: 'med_center',
				displayName: 'Dance 5',
				options: { EmoteLoop: true }
			},
			{
				name: 'danceglowstick',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_railing@',
				anim: 'ambclub_13_mi_hi_sexualgriding_laz',
				displayName: 'Dance Glowsticks',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					SecondPropBone: 60309,
					PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0],
					SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0]
				}
			},
			{
				name: 'danceglowstick2',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_railing@',
				anim: 'ambclub_12_mi_hi_bootyshake_laz',
				displayName: 'Dance Glowsticks 2',
				options: {
					EmoteLoop: true,
					PropBone: 28422,
					SecondPropBone: 60309,
					PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0],
					SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0]
				}
			},
			{
				name: 'danceglowstick3',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_railing@',
				anim: 'ambclub_09_mi_hi_bellydancer_laz',
				displayName: 'Dance Glowsticks 3',
				options: {
					EmoteLoop: true,
					PropBone: 28422,
					SecondPropBone: 60309,
					PropPlacement: [0.07, 0.14, 0.0, -80.0, 20.0],
					SecondPropPlacement: [0.07, 0.09, 0.0, -120.0, -20.0]
				}
			},
			{
				name: 'dancehorse',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
				anim: 'dancecrowd_li_15_handup_laz',
				displayName: 'Dance Horse',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'ba_prop_battle_hobby_horse',
					PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
				}
			},
			{
				name: 'dancehorse2',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
				anim: 'crowddance_hi_11_handup_laz',
				displayName: 'Dance Horse 2',
				options: { EmoteLoop: true, PropBone: 28422, Prop: 'ba_prop_battle_hobby_horse', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'dancehorse3',
				category: 'dances',
				dict: 'anim@amb@nightclub@lazlow@hi_dancefloor@',
				anim: 'dancecrowd_li_11_hu_shimmy_laz',
				displayName: 'Dance Horse 3',
				options: { EmoteLoop: true, PropBone: 28422, Prop: 'ba_prop_battle_hobby_horse', PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			}
		],
		props: [
			{
				name: 'umbrella',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@base',
				anim: 'base',
				displayName: 'Umbrella',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 57005,
					Prop: 'p_amb_brolly_01',
					PropPlacement: [0.15, 0.005, 0.0, 87.0, -20.0, 180.0]
				}
			},
			{
				name: 'notepad',
				category: 'props',
				dict: 'missheistdockssetup1clipboard@base',
				anim: 'base',
				displayName: 'Notepad',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 18905,
					SecondPropBone: 58866,
					PropPlacement: [0.1, 0.02, 0.05, 10.0, 0.0, 0.0],
					SecondPropPlacement: [0.11, -0.02, 0.001, -120.0, 0.0, 0.0]
				}
			},
			{
				name: 'box',
				category: 'props',
				dict: 'anim@heists@box_carry@',
				anim: 'idle',
				displayName: 'Box',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 60309,
					Prop: 'hei_prop_heist_box',
					PropPlacement: [0.025, 0.08, 0.255, -145.0, 290.0, 0.0]
				}
			},
			{
				name: 'rose',
				category: 'props',
				dict: 'anim@heists@humane_labs@finale@keycards',
				anim: 'ped_a_enter_loop',
				displayName: 'Rose',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 18905,
					Prop: 'prop_single_rose',
					PropPlacement: [0.13, 0.15, 0.0, -100.0, 0.0, -20.0]
				}
			},
			{
				name: 'smoke2',
				category: 'props',
				dict: 'amb@world_human_aa_smoke@male@idle_a',
				anim: 'idle_c',
				displayName: 'Smoke 2',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'smoke3',
				category: 'props',
				dict: 'amb@world_human_aa_smoke@male@idle_a',
				anim: 'idle_b',
				displayName: 'Smoke 3',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'smoke4',
				category: 'props',
				dict: 'amb@world_human_smoking@female@idle_a',
				anim: 'idle_b',
				displayName: 'Smoke 4',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'bong',
				category: 'props',
				dict: 'anim@safehouse@bong',
				anim: 'bong_stage3',
				displayName: 'Bong',
				options: { PropBone: 18905, PropPlacement: [0.1, -0.25, 0.0, 95.0, 190.0, 180.0] }
			},
			{
				name: 'suitcase',
				category: 'props',
				dict: 'missheistdocksprep1hold_cellphone',
				anim: 'static',
				displayName: 'Suitcase',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 57005,
					Prop: 'prop_ld_suitcase_01',
					PropPlacement: [0.39, 0.0, 0.0, 0.0, 266.0, 60.0]
				}
			},
			{
				name: 'suitcase2',
				category: 'props',
				dict: 'missheistdocksprep1hold_cellphone',
				anim: 'static',
				displayName: 'Suitcase 2',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 57005,
					Prop: 'prop_security_case_01',
					PropPlacement: [0.1, 0.0, 0.0, 0.0, 280.0, 53.0]
				}
			},
			{
				name: 'mugshot',
				category: 'props',
				dict: 'mp_character_creation@customise@male_a',
				anim: 'loop',
				displayName: 'Mugshot',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 58868, PropPlacement: [0.12, 0.24, 0.0, 5.0, 0.0, 70.0] }
			},
			{
				name: 'coffee',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@idle_a',
				anim: 'idle_c',
				displayName: 'Coffee',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'whiskey',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@idle_a',
				anim: 'idle_c',
				displayName: 'Whiskey',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.01, -0.01, -0.06, 0.0, 0.0, 0.0] }
			},
			{
				name: 'beer',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@idle_a',
				anim: 'idle_c',
				displayName: 'Beer',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'cup',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@idle_a',
				anim: 'idle_c',
				displayName: 'Cup',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'donut',
				category: 'props',
				dict: 'mp_player_inteat@burger',
				anim: 'mp_player_int_eat_burger',
				displayName: 'Donut',
				options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
			},
			{
				name: 'burger',
				category: 'props',
				dict: 'mp_player_inteat@burger',
				anim: 'mp_player_int_eat_burger',
				displayName: 'Burger',
				options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
			},
			{
				name: 'sandwich',
				category: 'props',
				dict: 'mp_player_inteat@burger',
				anim: 'mp_player_int_eat_burger',
				displayName: 'Sandwich',
				options: { EmoteMoving: true, PropBone: 18905, PropPlacement: [0.13, 0.05, 0.02, -50.0, 16.0, 60.0] }
			},
			{
				name: 'soda',
				category: 'props',
				dict: 'amb@world_human_drinking@coffee@male@idle_a',
				anim: 'idle_c',
				displayName: 'Soda',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 130.0] }
			},
			{
				name: 'egobar',
				category: 'props',
				dict: 'mp_player_inteat@burger',
				anim: 'mp_player_int_eat_burger',
				displayName: 'Ego Bar',
				options: { EmoteMoving: true, PropBone: 60309, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'wine',
				category: 'props',
				dict: 'anim@heists@humane_labs@finale@keycards',
				anim: 'ped_a_enter_loop',
				displayName: 'Wine',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
			},
			{
				name: 'flute',
				category: 'props',
				dict: 'anim@heists@humane_labs@finale@keycards',
				anim: 'ped_a_enter_loop',
				displayName: 'Flute',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
			},
			{
				name: 'champagne',
				category: 'props',
				dict: 'anim@heists@humane_labs@finale@keycards',
				anim: 'ped_a_enter_loop',
				displayName: 'Champagne',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 18905, PropPlacement: [0.1, -0.03, 0.03, -100.0, 0.0, -10.0] }
			},
			{
				name: 'cigar',
				category: 'props',
				dict: 'amb@world_human_smoking@male@male_a@enter',
				anim: 'enter',
				displayName: 'Cigar',
				options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.01, 0.0, 0.0, 50.0, 0.0, -80.0] }
			},
			{
				name: 'cigar2',
				category: 'props',
				dict: 'amb@world_human_smoking@male@male_a@enter',
				anim: 'enter',
				displayName: 'Cigar 2',
				options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.01, 0.0, 0.0, 50.0, 0.0, -80.0] }
			},
			{
				name: 'guitar',
				category: 'props',
				dict: 'amb@world_human_musician@guitar@male@idle_a',
				anim: 'idle_b',
				displayName: 'Guitar',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
			},
			{
				name: 'guitar2',
				category: 'props',
				dict: 'switch@trevor@guitar_beatdown',
				anim: '001370_02_trvs_8_guitar_beatdown_idle_busker',
				displayName: 'Guitar 2',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.05, 0.31, 0.1, 0.0, 20.0, 150.0] }
			},
			{
				name: 'guitarelectric',
				category: 'props',
				dict: 'amb@world_human_musician@guitar@male@idle_a',
				anim: 'idle_b',
				displayName: 'Guitar Electric',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
			},
			{
				name: 'guitarelectric2',
				category: 'props',
				dict: 'amb@world_human_musician@guitar@male@idle_a',
				anim: 'idle_b',
				displayName: 'Guitar Electric 2',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [-0.1, 0.31, 0.1, 0.0, 20.0, 150.0] }
			},
			{
				name: 'book',
				category: 'props',
				dict: 'cellphone@',
				anim: 'cellphone_text_read_base',
				displayName: 'Book',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 6286, PropPlacement: [0.15, 0.03, -0.065, 0.0, 180.0, 90.0] }
			},
			{
				name: 'bouquet',
				category: 'props',
				dict: 'impexp_int-0',
				anim: 'mp_m_waremech_01_dual-0',
				displayName: 'Bouquet',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24817, PropPlacement: [-0.29, 0.4, -0.02, -90.0, -90.0, 0.0] }
			},
			{
				name: 'teddy',
				category: 'props',
				dict: 'impexp_int-0',
				anim: 'mp_m_waremech_01_dual-0',
				displayName: 'Teddy',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24817, PropPlacement: [-0.2, 0.46, -0.016, -180.0, -90.0, 0.0] }
			},
			{
				name: 'backpack',
				category: 'props',
				dict: 'move_p_m_zero_rucksack',
				anim: 'idle',
				displayName: 'Backpack',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 24818, PropPlacement: [0.07, -0.11, -0.05, 0.0, 90.0, 175.0] }
			},
			{
				name: 'clipboard',
				category: 'props',
				dict: 'missfam4',
				anim: 'base',
				displayName: 'Clipboard',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 36029, PropPlacement: [0.16, 0.08, 0.1, -130.0, -50.0, 0.0] }
			},
			{
				name: 'map',
				category: 'props',
				dict: 'amb@world_human_tourist_map@male@base',
				anim: 'base',
				displayName: 'Map',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 28422, PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }
			},
			{
				name: 'beg',
				category: 'props',
				dict: 'amb@world_human_bum_freeway@male@base',
				anim: 'base',
				displayName: 'Beg',
				options: { EmoteLoop: true, EmoteMoving: true, PropBone: 58868, PropPlacement: [0.19, 0.18, 0.0, 5.0, 0.0, 40.0] }
			},
			{
				name: 'makeitrain',
				category: 'props',
				dict: 'anim@mp_player_intupperraining_cash',
				anim: 'idle_a',
				displayName: 'Make It Rain',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 60309,
					PtfxWait: 500,
					PtfxAsset: 'scr_xs_celebration',
					PtfxName: 'scr_xs_money_rain',
					PropPlacement: [0.0, 0.0, 0.0, 180.0, 0.0, 70.0],
					PtfxPlacement: [0.0, 0.0, -0.09, -80.0, 0.0, 0.0, 1.0]
				}
			},
			{
				name: 'camera',
				category: 'props',
				dict: 'amb@world_human_paparazzi@male@base',
				anim: 'base',
				displayName: 'Camera',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					PtfxWait: 200,
					PtfxAsset: 'scr_bike_business',
					PtfxName: 'scr_bike_cfid_camera_flash',
					PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
					PtfxPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0]
				}
			},
			{
				name: 'champagnespray',
				category: 'props',
				dict: 'anim@mp_player_intupperspray_champagne',
				anim: 'idle_a',
				displayName: 'Champagne Spray',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					PtfxWait: 500,
					PtfxAsset: 'scr_ba_club',
					PtfxName: 'scr_ba_club_champagne_spray',
					PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
					PtfxPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
				}
			},
			{
				name: 'joint',
				category: 'props',
				dict: 'amb@world_human_smoking@male@male_a@enter',
				anim: 'enter',
				displayName: 'Joint',
				options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.015, -0.009, 0.003, 55.0, 0.0, 110.0] }
			},
			{
				name: 'cig',
				category: 'props',
				dict: 'amb@world_human_smoking@male@male_a@enter',
				anim: 'enter',
				displayName: 'Cig',
				options: { EmoteMoving: true, EmoteDuration: 2600, PropBone: 47419, PropPlacement: [0.015, -0.009, 0.003, 55.0, 0.0, 110.0] }
			},
			{
				name: 'brief3',
				category: 'props',
				dict: 'missheistdocksprep1hold_cellphone',
				anim: 'static',
				displayName: 'Brief 3',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 57005,
					Prop: 'prop_ld_case_01',
					PropPlacement: [0.1, 0.0, 0.0, 0.0, 280.0, 53.0]
				}
			},
			{
				name: 'tablet',
				category: 'props',
				dict: 'amb@world_human_tourist_map@male@base',
				anim: 'base',
				displayName: 'Tablet',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_cs_tablet',
					PropPlacement: [0.0, -0.03, 0.0, 20.0, -90.0, 0.0]
				}
			},
			{
				name: 'tablet2',
				category: 'props',
				dict: 'amb@code_human_in_bus_passenger_idles@female@tablet@idle_a',
				anim: 'idle_a',
				displayName: 'Tablet 2',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_cs_tablet',
					PropPlacement: [-0.05, 0.0, 0.0, 0.0, 0.0, 0.0]
				}
			},
			{
				name: 'phonecall',
				category: 'props',
				dict: 'cellphone@',
				anim: 'cellphone_call_listen_base',
				displayName: 'Phone Call',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_npc_phone_02',
					PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
				}
			},
			{
				name: 'phone',
				category: 'props',
				dict: 'cellphone@',
				anim: 'cellphone_text_read_base',
				displayName: 'Phone',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_npc_phone_02',
					PropPlacement: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
				}
			},
			{
				name: 'clean',
				category: 'props',
				dict: 'timetable@floyd@clean_kitchen@base',
				anim: 'base',
				displayName: 'Clean',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_sponge_01',
					PropPlacement: [0.0, 0.0, -0.01, 90.0, 0.0, 0.0]
				}
			},
			{
				name: 'clean2',
				category: 'props',
				dict: 'amb@world_human_maid_clean@',
				anim: 'base',
				displayName: 'Clean 2',
				options: {
					EmoteLoop: true,
					EmoteMoving: true,
					PropBone: 28422,
					Prop: 'prop_sponge_01',
					PropPlacement: [0.0, 0.0, -0.01, 90.0, 0.0, 0.0]
				}
			}
		],
		shared: [
			{
				name: 'handshake',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'handshake_guy_a',
				displayName: 'Handshake',
				options: { EmoteMoving: true, EmoteDuration: 3000, SyncOffsetFront: 0.9 },
				targetEmote: 'handshake2'
			},
			{
				name: 'handshake2',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'handshake_guy_b',
				displayName: 'Handshake 2',
				options: { EmoteMoving: true, EmoteDuration: 3000 },
				targetEmote: 'handshake'
			},
			{
				name: 'hug',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'kisses_guy_a',
				displayName: 'Hug',
				options: { EmoteMoving: false, EmoteDuration: 5000, SyncOffsetFront: 1.05 },
				targetEmote: 'hug2'
			},
			{
				name: 'hug2',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'kisses_guy_b',
				displayName: 'Hug 2',
				options: { EmoteMoving: false, EmoteDuration: 5000, SyncOffsetFront: 1.13 },
				targetEmote: 'hug'
			},
			{
				name: 'bro',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'hugs_guy_a',
				displayName: 'Bro',
				options: { SyncOffsetFront: 1.14 },
				targetEmote: 'bro2'
			},
			{
				name: 'bro2',
				category: 'shared',
				dict: 'mp_ped_interaction',
				anim: 'hugs_guy_b',
				displayName: 'Bro 2',
				options: { SyncOffsetFront: 1.14 },
				targetEmote: 'bro'
			},
			{
				name: 'give',
				category: 'shared',
				dict: 'mp_common',
				anim: 'givetake1_a',
				displayName: 'Give',
				options: { EmoteMoving: true, EmoteDuration: 2000 },
				targetEmote: 'give2'
			},
			{
				name: 'give2',
				category: 'shared',
				dict: 'mp_common',
				anim: 'givetake1_b',
				displayName: 'Give 2',
				options: { EmoteMoving: true, EmoteDuration: 2000 },
				targetEmote: 'give'
			},
			{
				name: 'baseball',
				category: 'shared',
				dict: 'anim@arena@celeb@flat@paired@no_props@',
				anim: 'baseball_a_player_a',
				displayName: 'Baseball',
				options: {},
				targetEmote: 'baseballthrow'
			},
			{
				name: 'baseballthrow',
				category: 'shared',
				dict: 'anim@arena@celeb@flat@paired@no_props@',
				anim: 'baseball_a_player_b',
				displayName: 'Baseball Throw',
				options: {},
				targetEmote: 'baseball'
			},
			{
				name: 'stickup',
				category: 'shared',
				dict: 'random@countryside_gang_fight',
				anim: 'biker_02_stickup_loop',
				displayName: 'Stick Up',
				options: { EmoteLoop: true, EmoteMoving: true },
				targetEmote: 'stickupscared'
			},
			{
				name: 'stickupscared',
				category: 'shared',
				dict: 'missminuteman_1ig_2',
				anim: 'handsup_base',
				displayName: 'Stickup Scared',
				options: { EmoteLoop: true, EmoteMoving: true },
				targetEmote: 'stickup'
			},
			{
				name: 'punch',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_rear_lefthook',
				displayName: 'Punch',
				options: {},
				targetEmote: 'punched'
			},
			{
				name: 'punched',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'victim_takedown_front_cross_r',
				displayName: 'Punched',
				options: {},
				targetEmote: 'punch'
			},
			{
				name: 'headbutt',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_front_headbutt',
				displayName: 'Headbutt',
				options: {},
				targetEmote: 'headbutted'
			},
			{
				name: 'headbutted',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'victim_takedown_front_headbutt',
				displayName: 'Headbutted',
				options: {},
				targetEmote: 'headbutt'
			},
			{
				name: 'slap2',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_front_backslap',
				displayName: 'Slap 2',
				options: { EmoteLoop: true, EmoteMoving: true, EmoteDuration: 2000 },
				targetEmote: 'slapped2'
			},
			{
				name: 'slap',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'plyr_takedown_front_slap',
				displayName: 'Slap',
				options: { EmoteLoop: true, EmoteMoving: true, EmoteDuration: 2000 },
				targetEmote: 'slapped'
			},
			{
				name: 'slapped',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'victim_takedown_front_slap',
				displayName: 'Slapped',
				options: {},
				targetEmote: 'slap'
			},
			{
				name: 'slapped2',
				category: 'shared',
				dict: 'melee@unarmed@streamed_variations',
				anim: 'victim_takedown_front_backslap',
				displayName: 'Slapped 2',
				options: {},
				targetEmote: 'slap2'
			}
		],
		expressions: [
			{ name: 'angry', category: 'expressions', dict: 'Expression', anim: 'mood_angry_1', displayName: 'Angry', options: {} },
			{ name: 'drunk', category: 'expressions', dict: 'Expression', anim: 'mood_drunk_1', displayName: 'Drunk', options: {} },
			{ name: 'dumb', category: 'expressions', dict: 'Expression', anim: 'pose_injured_1', displayName: 'Dumb', options: {} },
			{ name: 'electrocuted', category: 'expressions', dict: 'Expression', anim: 'electrocuted_1', displayName: 'Electrocuted', options: {} },
			{ name: 'grumpy', category: 'expressions', dict: 'Expression', anim: 'effort_1', displayName: 'Grumpy', options: {} },
			{ name: 'grumpy2', category: 'expressions', dict: 'Expression', anim: 'mood_drivefast_1', displayName: 'Grumpy2', options: {} },
			{ name: 'grumpy3', category: 'expressions', dict: 'Expression', anim: 'pose_angry_1', displayName: 'Grumpy3', options: {} },
			{ name: 'happy', category: 'expressions', dict: 'Expression', anim: 'mood_happy_1', displayName: 'Happy', options: {} },
			{ name: 'injured', category: 'expressions', dict: 'Expression', anim: 'mood_injured_1', displayName: 'Injured', options: {} },
			{ name: 'joyful', category: 'expressions', dict: 'Expression', anim: 'mood_dancing_low_1', displayName: 'Joyful', options: {} },
			{ name: 'mouthbreather', category: 'expressions', dict: 'Expression', anim: 'smoking_hold_1', displayName: 'Mouthbreather', options: {} },
			{ name: 'never blink', category: 'expressions', dict: 'Expression', anim: 'pose_normal_1', displayName: 'Never Blink', options: {} },
			{ name: 'one eye', category: 'expressions', dict: 'Expression', anim: 'pose_aiming_1', displayName: 'One Eye', options: {} },
			{ name: 'shocked', category: 'expressions', dict: 'Expression', anim: 'shocked_1', displayName: 'Shocked', options: {} },
			{ name: 'shocked2', category: 'expressions', dict: 'Expression', anim: 'shocked_2', displayName: 'Shocked2', options: {} },
			{ name: 'sleeping', category: 'expressions', dict: 'Expression', anim: 'mood_sleeping_1', displayName: 'Sleeping', options: {} },
			{ name: 'sleeping2', category: 'expressions', dict: 'Expression', anim: 'dead_1', displayName: 'Sleeping2', options: {} },
			{ name: 'sleeping3', category: 'expressions', dict: 'Expression', anim: 'dead_2', displayName: 'Sleeping3', options: {} },
			{ name: 'smug', category: 'expressions', dict: 'Expression', anim: 'mood_smug_1', displayName: 'Smug', options: {} },
			{ name: 'speculative', category: 'expressions', dict: 'Expression', anim: 'mood_aiming_1', displayName: 'Speculative', options: {} },
			{ name: 'stressed', category: 'expressions', dict: 'Expression', anim: 'mood_stressed_1', displayName: 'Stressed', options: {} },
			{ name: 'sulking', category: 'expressions', dict: 'Expression', anim: 'mood_sulk_1', displayName: 'Sulking', options: {} },
			{ name: 'weird', category: 'expressions', dict: 'Expression', anim: 'effort_2', displayName: 'Weird', options: {} },
			{ name: 'weird2', category: 'expressions', dict: 'Expression', anim: 'effort_3', displayName: 'Weird2', options: {} }
		],
		walks: [
			{ name: 'alien', category: 'walks', dict: 'move_m@alien', anim: '', displayName: 'Alien', options: {} },
			{ name: 'armored', category: 'walks', dict: 'anim_group_move_ballistic', anim: '', displayName: 'Armored', options: {} },
			{ name: 'arrogant', category: 'walks', dict: 'move_f@arrogant@a', anim: '', displayName: 'Arrogant', options: {} },
			{ name: 'brave', category: 'walks', dict: 'move_m@brave', anim: '', displayName: 'Brave', options: {} },
			{ name: 'casual', category: 'walks', dict: 'move_m@casual@a', anim: '', displayName: 'Casual', options: {} },
			{ name: 'casual2', category: 'walks', dict: 'move_m@casual@b', anim: '', displayName: 'Casual2', options: {} },
			{ name: 'casual3', category: 'walks', dict: 'move_m@casual@c', anim: '', displayName: 'Casual3', options: {} },
			{ name: 'casual4', category: 'walks', dict: 'move_m@casual@d', anim: '', displayName: 'Casual4', options: {} },
			{ name: 'casual5', category: 'walks', dict: 'move_m@casual@e', anim: '', displayName: 'Casual5', options: {} },
			{ name: 'casual6', category: 'walks', dict: 'move_m@casual@f', anim: '', displayName: 'Casual6', options: {} },
			{ name: 'chichi', category: 'walks', dict: 'move_f@chichi', anim: '', displayName: 'Chichi', options: {} },
			{ name: 'confident', category: 'walks', dict: 'move_m@confident', anim: '', displayName: 'Confident', options: {} },
			{ name: 'cop', category: 'walks', dict: 'move_m@business@a', anim: '', displayName: 'Cop', options: {} },
			{ name: 'cop2', category: 'walks', dict: 'move_m@business@b', anim: '', displayName: 'Cop2', options: {} },
			{ name: 'cop3', category: 'walks', dict: 'move_m@business@c', anim: '', displayName: 'Cop3', options: {} },
			{ name: 'default female', category: 'walks', dict: 'move_f@multiplayer', anim: '', displayName: 'Default Female', options: {} },
			{ name: 'default male', category: 'walks', dict: 'move_m@multiplayer', anim: '', displayName: 'Default Male', options: {} },
			{ name: 'drunk', category: 'walks', dict: 'move_m@drunk@a', anim: '', displayName: 'Drunk', options: {} },
			{ name: 'drunk', category: 'walks', dict: 'move_m@drunk@slightlydrunk', anim: '', displayName: 'Drunk', options: {} },
			{ name: 'drunk2', category: 'walks', dict: 'move_m@buzzed', anim: '', displayName: 'Drunk2', options: {} },
			{ name: 'drunk3', category: 'walks', dict: 'move_m@drunk@verydrunk', anim: '', displayName: 'Drunk3', options: {} },
			{ name: 'femme', category: 'walks', dict: 'move_f@femme@', anim: '', displayName: 'Femme', options: {} },
			{ name: 'fire', category: 'walks', dict: 'move_characters@franklin@fire', anim: '', displayName: 'Fire', options: {} },
			{ name: 'fire2', category: 'walks', dict: 'move_characters@michael@fire', anim: '', displayName: 'Fire2', options: {} },
			{ name: 'fire3', category: 'walks', dict: 'move_m@fire', anim: '', displayName: 'Fire3', options: {} },
			{ name: 'flee', category: 'walks', dict: 'move_f@flee@a', anim: '', displayName: 'Flee', options: {} },
			{ name: 'franklin', category: 'walks', dict: 'move_p_m_one', anim: '', displayName: 'Franklin', options: {} },
			{ name: 'gangster', category: 'walks', dict: 'move_m@gangster@generic', anim: '', displayName: 'Gangster', options: {} },
			{ name: 'gangster2', category: 'walks', dict: 'move_m@gangster@ng', anim: '', displayName: 'Gangster2', options: {} },
			{ name: 'gangster3', category: 'walks', dict: 'move_m@gangster@var_e', anim: '', displayName: 'Gangster3', options: {} },
			{ name: 'gangster4', category: 'walks', dict: 'move_m@gangster@var_f', anim: '', displayName: 'Gangster4', options: {} },
			{ name: 'gangster5', category: 'walks', dict: 'move_m@gangster@var_i', anim: '', displayName: 'Gangster5', options: {} },
			{ name: 'grooving', category: 'walks', dict: 'anim@move_m@grooving@', anim: '', displayName: 'Grooving', options: {} },
			{ name: 'guard', category: 'walks', dict: 'move_m@prison_gaurd', anim: '', displayName: 'Guard', options: {} },
			{ name: 'handcuffs', category: 'walks', dict: 'move_m@prisoner_cuffed', anim: '', displayName: 'Handcuffs', options: {} },
			{ name: 'heels', category: 'walks', dict: 'move_f@heels@c', anim: '', displayName: 'Heels', options: {} },
			{ name: 'heels2', category: 'walks', dict: 'move_f@heels@d', anim: '', displayName: 'Heels2', options: {} },
			{ name: 'hiking', category: 'walks', dict: 'move_m@hiking', anim: '', displayName: 'Hiking', options: {} },
			{ name: 'hipster', category: 'walks', dict: 'move_m@hipster@a', anim: '', displayName: 'Hipster', options: {} },
			{ name: 'hobo', category: 'walks', dict: 'move_m@hobo@a', anim: '', displayName: 'Hobo', options: {} },
			{ name: 'hurry', category: 'walks', dict: 'move_f@hurry@a', anim: '', displayName: 'Hurry', options: {} },
			{ name: 'janitor', category: 'walks', dict: 'move_p_m_zero_janitor', anim: '', displayName: 'Janitor', options: {} },
			{ name: 'janitor2', category: 'walks', dict: 'move_p_m_zero_slow', anim: '', displayName: 'Janitor2', options: {} },
			{ name: 'jog', category: 'walks', dict: 'move_m@jog@', anim: '', displayName: 'Jog', options: {} },
			{ name: 'lemar', category: 'walks', dict: 'anim_group_move_lemar_alley', anim: '', displayName: 'Lemar', options: {} },
			{ name: 'lester', category: 'walks', dict: 'move_heist_lester', anim: '', displayName: 'Lester', options: {} },
			{ name: 'lester2', category: 'walks', dict: 'move_lester_caneup', anim: '', displayName: 'Lester2', options: {} },
			{ name: 'maneater', category: 'walks', dict: 'move_f@maneater', anim: '', displayName: 'Maneater', options: {} },
			{ name: 'michael', category: 'walks', dict: 'move_ped_bucket', anim: '', displayName: 'Michael', options: {} },
			{ name: 'money', category: 'walks', dict: 'move_m@money', anim: '', displayName: 'Money', options: {} },
			{ name: 'muscle', category: 'walks', dict: 'move_m@muscle@a', anim: '', displayName: 'Muscle', options: {} },
			{ name: 'posh', category: 'walks', dict: 'move_m@posh@', anim: '', displayName: 'Posh', options: {} },
			{ name: 'posh2', category: 'walks', dict: 'move_f@posh@', anim: '', displayName: 'Posh2', options: {} },
			{ name: 'quick', category: 'walks', dict: 'move_m@quick', anim: '', displayName: 'Quick', options: {} },
			{ name: 'runner', category: 'walks', dict: 'female_fast_runner', anim: '', displayName: 'Runner', options: {} },
			{ name: 'sad', category: 'walks', dict: 'move_m@sad@a', anim: '', displayName: 'Sad', options: {} },
			{ name: 'sassy', category: 'walks', dict: 'move_m@sassy', anim: '', displayName: 'Sassy', options: {} },
			{ name: 'sassy2', category: 'walks', dict: 'move_f@sassy', anim: '', displayName: 'Sassy2', options: {} },
			{ name: 'scared', category: 'walks', dict: 'move_f@scared', anim: '', displayName: 'Scared', options: {} },
			{ name: 'sexy', category: 'walks', dict: 'move_f@sexy@a', anim: '', displayName: 'Sexy', options: {} },
			{ name: 'shady', category: 'walks', dict: 'move_m@shadyped@a', anim: '', displayName: 'Shady', options: {} },
			{ name: 'slow', category: 'walks', dict: 'move_characters@jimmy@slow@', anim: '', displayName: 'Slow', options: {} },
			{ name: 'swagger', category: 'walks', dict: 'move_m@swagger', anim: '', displayName: 'Swagger', options: {} },
			{ name: 'tough', category: 'walks', dict: 'move_m@tough_guy@', anim: '', displayName: 'Tough', options: {} },
			{ name: 'tough2', category: 'walks', dict: 'move_f@tough_guy@', anim: '', displayName: 'Tough2', options: {} },
			{ name: 'trash', category: 'walks', dict: 'clipset@move@trash_fast_turn', anim: '', displayName: 'Trash', options: {} },
			{ name: 'trash2', category: 'walks', dict: 'missfbi4prepp1_garbageman', anim: '', displayName: 'Trash2', options: {} },
			{ name: 'trevor', category: 'walks', dict: 'move_p_m_two', anim: '', displayName: 'Trevor', options: {} },
			{ name: 'wide', category: 'walks', dict: 'move_m@bag', anim: '', displayName: 'Wide', options: {} },
			{ name: 'caution', category: 'walks', dict: 'move_m@caution', anim: '', displayName: 'Caution', options: {} },
			{ name: 'chubby', category: 'walks', dict: 'anim@move_m@chubby@a', anim: '', displayName: 'Chubby', options: {} },
			{ name: 'crazy', category: 'walks', dict: 'move_m@crazy', anim: '', displayName: 'Crazy', options: {} },
			{ name: 'joy', category: 'walks', dict: 'move_m@joy@a', anim: '', displayName: 'Joy', options: {} },
			{ name: 'power', category: 'walks', dict: 'move_m@power', anim: '', displayName: 'Power', options: {} },
			{ name: 'sad2', category: 'walks', dict: 'anim@move_m@depression@a', anim: '', displayName: 'Sad2', options: {} },
			{ name: 'sad3', category: 'walks', dict: 'move_m@depression@b', anim: '', displayName: 'Sad3', options: {} },
			{ name: 'sad4', category: 'walks', dict: 'move_m@depression@d', anim: '', displayName: 'Sad4', options: {} },
			{ name: 'wading', category: 'walks', dict: 'move_m@wading', anim: '', displayName: 'Wading', options: {} }
		]
	},
	loadedAt: 0,
	stats: { emotes: 332, dances: 38, props: 48, shared: 20, expressions: 24, walks: 78 }
};

type RawCatalog = {
	byName?: Record<string, EmoteDefinition>;
	categories?: Record<EmoteCategory, EmoteDefinition[]>;
	stats?: Record<EmoteCategory, number>;
};

function createEmptyCatalog(): EmoteCatalog {
	return {
		byName: {},
		categories: {
			emotes: [],
			dances: [],
			props: [],
			shared: [],
			expressions: [],
			walks: []
		},
		loadedAt: Date.now(),
		stats: {
			emotes: 0,
			dances: 0,
			props: 0,
			shared: 0,
			expressions: 0,
			walks: 0
		}
	};
}

function loadRawCatalogFile(): RawCatalog {
	return catalog as RawCatalog;
}

function normalizeCatalog(raw: RawCatalog): EmoteCatalog {
	const fallback = createEmptyCatalog();
	const categories = raw.categories || fallback.categories;

	const normalized: EmoteCatalog = {
		byName: raw.byName || {},
		categories: {
			emotes: Array.isArray(categories.emotes) ? categories.emotes : [],
			dances: Array.isArray(categories.dances) ? categories.dances : [],
			props: Array.isArray(categories.props) ? categories.props : [],
			shared: Array.isArray(categories.shared) ? categories.shared : [],
			expressions: Array.isArray(categories.expressions) ? categories.expressions : [],
			walks: Array.isArray(categories.walks) ? categories.walks : []
		},
		loadedAt: Date.now(),
		stats: {
			emotes: Number(raw.stats?.emotes || (Array.isArray(categories.emotes) ? categories.emotes.length : 0)),
			dances: Number(raw.stats?.dances || (Array.isArray(categories.dances) ? categories.dances.length : 0)),
			props: Number(raw.stats?.props || (Array.isArray(categories.props) ? categories.props.length : 0)),
			shared: Number(raw.stats?.shared || (Array.isArray(categories.shared) ? categories.shared.length : 0)),
			expressions: Number(raw.stats?.expressions || (Array.isArray(categories.expressions) ? categories.expressions.length : 0)),
			walks: Number(raw.stats?.walks || (Array.isArray(categories.walks) ? categories.walks.length : 0))
		}
	};

	return normalized;
}

export function loadDpEmoteCatalog(): EmoteCatalog {
	const raw = loadRawCatalogFile();
	return normalizeCatalog(raw);
}
