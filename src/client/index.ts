import './miscs/profiler';
import './players/data';
import './players/needs';
import './core';
import './nui/browser';
import './players/creation';
import './nui/chat';
import './nui/commands';
import './admin';
import './admin/jail';
import './admin/spectate';
import './admin/planting_wizard';

import './players/clothes';
import './inventory';
import './inventory/keyring';
import './inventory/usableevents';
import './inventory/radio';
import './players/interaction';
import './players/fingerpointing';
import './players/handsup';
import './players/crouch';
import './players/playerlist';
import './eye';
import './eye/blane';
import './eye/dumpsters';
import './keybinds';
import './keybinds/menu';
import './miscs/removals';
import './miscs/robbablePeds';
import './miscs/animation';
import './miscs/sounds';
import { BlipManager } from './miscs/blipmanager';
import { ProgressBar } from './miscs/progressbar';

// Global BlipManager instance
export const blipManager = new BlipManager();
export { ProgressBar };
import './world/weather';
import './vehicles/speedometer';
import './features/noclip';
import './features/dicegame';
import './nui/textui';
import './vehicles/vehicleshop';
import './vehicles/vehicleshop_admin';
import './vehicles/vip_vehicleshop';
import './vehicles/vip_vehicleshop_admin';
import './vehicles/garages';
import './vehicles/gasstations';
import './nui/hud';
import './nui/notifications';
import './nui/skillcheck';
import './markets';
import './blackmarket';
import './smelting';
import './banking';
import './threedme';
import './vehicles/fuel';
import './vehicles/tuning';
import './vehicles/security';
import './vehicles/limiter';
import './vehicles/seatbelt';
import './vehicles/engine';
import './vehicles/airride';
import './vehicles/mechanic';
import './vehicles/offroad';
import './vehicles/vehicleDamage';
import './vehicles/carwash';
import './vehicles/pushvehicle';
import './vehicles/police_radar';
import './vehicles/police_codes';
import './weapons/attachments';
import './weapons/recoil';
import './weapons/damage';
// client_packages/index.ts
import './nui/radial_menu';
import './death/index';
import './shops/clothing';
import './shops/mask';
import './shops/clothingitems';
import './shops/hairstyle';
import './shops/tattoo';
import './doors/index';
import './factions';
import './tickets';

/* MDT System */
import './mdt';
import './mdt/jailpolitie';

/* MDT System */

import './players/idcards';

import './miscs/talktonpc';

import './cnn';
import './discord-verification';

/* Phone System */
import './phone/contacts';
import './phone/settings';
import './phone/calls';
import './phone/phone-calls';
import './phone/messages';
import './phone/maps';
import './phone/calendar';
import './phone/camera';
import './phone/gallery';
import './phone/notifications';
import './phone/banking';
import './phone/fotogram';
import './phone/garage';
import './phone/vaymo';
import './phone/auctions';
import './phone/appstore';
import './phone/edge-jobs';
import './phone/emergency';
import './phone/ui';
/* Phone System */

import './players/voice';
import './miscs/casino';
import './casino/blackjack';
import './casino/slots';
import './miscs/attachments';
import './gamemode/contract';
import './stats';
import './pausemenu';

import './jobs';
import './jobs/fireman';
import './jobs/cleaner';
import './jobs/metaldetector';
import './jobs/taxi';
import './jobs/oilwell';
import './jobs/petrolist';
import './jobs/electrician';
import './jobs/trucking';
import './jobs/trucking-ui';
import './jobs/miner';
import './jobs/curier';
import './jobs/ilegale/plants_farming';
import './vehicles/trailer_sync';
import './vehicles/vehicle_sync';
import './miscs/polyzones';
import './players/laptop';
import './players/afk';
import './jobs/transportforestier';

import './vehicles/utillitruck';
import './vehicles/scoalasoferi';
import './core/auth';

let spawnedProp: ObjectMp | null = null;

const animDict = '17mov_garbage';
const animClip = 'prop_dumpster_01a_1'; // Stage 1 dumpster animation
const propModel = 'prop_dumpster_01a';
