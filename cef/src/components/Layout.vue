<script setup>
import { ref, defineAsyncComponent, onMounted, onUnmounted, computed, onErrorCaptured } from 'vue';

// Always-visible core components - load immediately
import Chat from './Chat.vue';
import HudNou from './new/HudNou.vue';
import Notifications from './new/Notifications.vue';
import FireNotification from './new/FireNotification.vue';
import ProfilerWindow from './new/ProfilerWindow.vue';
import PaydayReceipt from './new/PaydayReceipt.vue';
import RoAlert from './new/RoAlert.vue';
import AdminAnnounce from './new/AdminAnnounce.vue';
import FineForm from './new/FineForm.vue';
import FineReceipt from './new/FineReceipt.vue';
import NoclipHUD from './new/NoclipHUD.vue';
import PolyZoneWizard from './new/PolyZoneWizard.vue';
// 🟡 Lazy load components that are conditionally shown/rarely used
const DeathScreen = defineAsyncComponent(() => import('./new/DeathScreen.vue'));
const PhoneContainer = defineAsyncComponent(() => import('./Phone/PhoneContainer.vue'));
const ScreenshotCapture = defineAsyncComponent(() => import('./ScreenshotCapture.vue'));
const VehicleCatalog = defineAsyncComponent(() => import('./new/VehicleCatalog.vue'));
const VehicleCatalogNew = defineAsyncComponent(() => import('./new/VehicleCatalogNew.vue'));
const ThreeDMe = defineAsyncComponent(() => import('./ThreeDMe.vue'));
const WalkieTalkie = defineAsyncComponent(() => import('./new/WalkieTalkie.vue'));
const PlayerList = defineAsyncComponent(() => import('./new/PlayerList.vue'));
const Stats = defineAsyncComponent(() => import('./new/Stats.vue'));
const KeybindsSettings = defineAsyncComponent(() => import('./new/KeybindsSettings.vue'));
const Contract = defineAsyncComponent(() => import('./new/Contract.vue'));
const DiscordVerification = defineAsyncComponent(() => import('./DiscordVerification.vue'));
const Ticketing = defineAsyncComponent(() => import('./new/Ticketing.vue'));
const JobReward = defineAsyncComponent(() => import('./new/JobReward.vue'));
// const SkillBar = defineAsyncComponent(() => import('./new/SkillBar.vue'));
const JobUI = defineAsyncComponent(() => import('./new/JobUI.vue'));
import CharCreatorNou from './new/CharCreatorNou.vue';

// Lazy load components that are conditionally shown
const VehicleShop = defineAsyncComponent(() => import('./new/VehicleShop.vue'));
const VehicleShopAdmin = defineAsyncComponent(() => import('./new/VehicleShopAdmin.vue'));
const VipVehicleCatalogNew = defineAsyncComponent(() => import('./new/VipVehicleCatalogNew.vue'));
const VipVehicleShopAdmin = defineAsyncComponent(() => import('./new/VipVehicleShopAdmin.vue'));
const TestDriveTimer = defineAsyncComponent(() => import('./new/TestDriveTimer.vue'));
const GarageAdmin = defineAsyncComponent(() => import('./new/GarageAdmin.vue'));
const Banking = defineAsyncComponent(() => import('./new/Banking.vue'));

const TopRight = defineAsyncComponent(() => import('./new/TopRight.vue'));
const Inventoryv2 = defineAsyncComponent(() => import('./new/Inventoryv2.vue'));
const WeaponAttachmentsDebug = defineAsyncComponent(() => import('./new/WeaponAttachmentsDebug.vue'));
const ParticleFxTester = defineAsyncComponent(() => import('./new/ParticleFxTester.vue'));
const Keyring = defineAsyncComponent(() => import('./new/Keyring.vue'));
const ScreenshotTool = defineAsyncComponent(() => import('./ScreenshotTool.vue'));
const AirRideRemote = defineAsyncComponent(() => import('./AirRideRemote.vue'));
const RadialMenuNew = defineAsyncComponent(() => import('./new/RadialMenuNew.vue'));
const Main = defineAsyncComponent(() => import('./new/Mecanici/Main.vue'));
const FactionAdmin = defineAsyncComponent(() => import('./new/FactionAdmin.vue'));
const FactionMenu = defineAsyncComponent(() => import('./new/FactionMenu.vue'));
const DoorAdmin = defineAsyncComponent(() => import('./new/DoorAdmin.vue'));
const Doors = defineAsyncComponent(() => import('./new/Doors/Doors.vue'));
const Show3DImageLayer = defineAsyncComponent(() => import('./Show3DImageLayer.vue'));
const Garagesv2 = defineAsyncComponent(() => import('./new/Garagesv2.vue'));
const MDTPolitie = defineAsyncComponent(() => import('./new/MDTPolitie.vue'));
const GTAVRouteEditor = defineAsyncComponent(() => import('./new/GTAVRouteEditor.vue'));
const TestSpeedo = defineAsyncComponent(() => import('./new/TestSpeedo.vue'));
const AfkOverlay = defineAsyncComponent(() => import('./new/AfkOverlay.vue'));
const IDCards = defineAsyncComponent(() => import('./new/IDCards.vue'));
const ClothingShop = defineAsyncComponent(() => import('./shops/ClothingShop.vue'));
const MaskShop = defineAsyncComponent(() => import('./shops/MaskShop.vue'));
const HairstyleShop = defineAsyncComponent(() => import('./shops/HairstyleShop.vue'));
const TattooShop = defineAsyncComponent(() => import('./shops/TattooShop.vue'));
const CarWash = defineAsyncComponent(() => import('./new/CarWash.vue'));
const GasStationAdminTablet = defineAsyncComponent(() => import('./new/GasStationAdminTablet.vue'));
const GasStationOwnerTablet = defineAsyncComponent(() => import('./new/GasStationOwnerTablet.vue'));
const LaptopOS = defineAsyncComponent(() => import('./new/Laptop/LaptopOS.vue'));

const mp = window.mp;
import { useHud } from '../composables/useHud.js';
import TaxiMeter from './new/TaxiMeter.vue';
import UnscrewMinigame from './new/UnscrewMinigame.vue';
import Waypoint from './new/Waypoint.vue';
import PauseMenu from './new/PauseMenu.vue';
import EmoteSharedRequest from './new/EmoteSharedRequest.vue';
import Subtitle from './new/Subtitle.vue';
import Tirist from './new/Tirist.vue';
import Auth from './new/Auth.vue';
import PoliceRadar from './new/PoliceRadar.vue';
import PoliceCodes from './new/PoliceCodes.vue';
import JobCreator from './new/JobCreator.vue';
import FuelingDisplay from './new/FuelingDisplay.vue';
import RadioList from './new/RadioList.vue';
import TrunkRequest from './new/TrunkRequest.vue';
import DiceRequest from './new/DiceRequest.vue';
import CraftingTable from './new/CraftingTable.vue';
// import Skillcheck from './new/Skillcheck.vue';
import JailClipboard from './new/JailClipboard.vue';
import DiceGame from './new/DiceGame.vue';
import Blackjack from './new/Blackjack.vue';
import Slots from './new/Slots.vue';
import YTPlayer from './new/YTPlayer.vue';
import TalkToNPC from './new/TalkToNPC.vue';
import EyeTarget from './EyeTarget.vue';
import DeathscreenNew from './DeathscreenNew.vue';
const ChestAdmin = defineAsyncComponent(() => import('./new/ChestAdmin.vue'));
const CraftingAdmin = defineAsyncComponent(() => import('./new/CraftingAdmin.vue'));
const DrivingSchool = defineAsyncComponent(() => import('./new/DrivingSchool.vue'));
const NewDeathscreen = defineAsyncComponent(() => import('./new/NewDeathscreen.vue'));
const { isHudVisible, toggleHud } = useHud();
import SafeCracking from './SafeCracking.vue';
const shouldShowHud = computed(() => isHudVisible.value);

const handleToggleHudEvent = (toggle) => {
	toggleHud(toggle);
};

const handleLayoutWindowError = (event) => {
	console.error('[CEF][Layout] window error:', event?.error || event?.message || event);
};

const handleLayoutUnhandledRejection = (event) => {
	console.error('[CEF][Layout] unhandled rejection:', event?.reason || event);
};

onErrorCaptured((error, _instance, info) => {
	console.error('[CEF][Layout] captured component error:', error, info);
	return false;
});

// Global button sound effects
const hoverAudio = new Audio('/buttonhover.mp3');
hoverAudio.volume = 0.3;
const clickAudio = new Audio('/buttonclick.mp3');
clickAudio.volume = 0.3;



function playHover() {
	hoverAudio.currentTime = 0;
	hoverAudio.play().catch(() => { });
}
function playClick() {
	clickAudio.currentTime = 0;
	clickAudio.play().catch(() => { });
}
const heartbeatAudio = new Audio('/heartbeat.mp3');
heartbeatAudio.loop = true;
heartbeatAudio.volume = 0;
let heartbeatFadeInterval = null;

const handleHeartbeatToggle = (state) => {
	if (heartbeatFadeInterval) clearInterval(heartbeatFadeInterval);

	if (state) {
		heartbeatAudio.play().catch(() => { });
		heartbeatFadeInterval = setInterval(() => {
			if (heartbeatAudio.volume < 0.5) {
				heartbeatAudio.volume = Math.min(0.5, heartbeatAudio.volume + 0.05);
			} else {
				clearInterval(heartbeatFadeInterval);
			}
		}, 100);
	} else {
		heartbeatFadeInterval = setInterval(() => {
			if (heartbeatAudio.volume > 0) {
				heartbeatAudio.volume = Math.max(0, heartbeatAudio.volume - 0.05);
			} else {
				clearInterval(heartbeatFadeInterval);
				heartbeatAudio.pause();
				heartbeatAudio.currentTime = 0;
			}
		}, 100);
	}
};

function onGlobalMouseOver(e) {
	const btn = e.target.closest('button, [role="button"]');

	// Only play if we found a button AND we aren't already "hovering" it
	if (btn && !btn.dataset.isHovered) {
		btn.dataset.isHovered = "true";
		playHover();

		// Remove the tag when the mouse leaves so it can play again later
		btn.addEventListener('mouseleave', () => {
			delete btn.dataset.isHovered;
		}, { once: true });
	}
}
function onGlobalClick(e) {
	if (e.target.closest('button, [role="button"]')) playClick();
}

const uiState = ref({
	deathScreen: false,
	testDriveTimer: false,
	weaponAttachmentsDebug: false,
	particleFxTester: false,
	garagesV2: false,
	walkieTalkie: false,
	playerList: false,
	vehicleShop: false,
	vehicleShopAdmin: false,
	garageAdmin: false,
	markets: false,
	banking: false,
	talkToNpc: false,
	doorAdmin: false,
	doorCreate: false,
	keyring: false,
	factionAdmin: false,
	factionMenu: false,
	carWash: false,
	gasStationAdminTablet: false,
	gasStationOwnerTablet: false,
	airRideRemote: false,
	screenshotTool: false,
	jobUI: false,
	skillBar: false,
	taxiMeter: false,
	idCards: false,
	unscrewMinigame: false,
	inventory: false,
	vehicleCatalogNew: false,
	jobReward: false,
	stats: false,
	keybindsSettings: false,
	contract: false,
	discordVerification: false,
	laptopOS: false,
	tirist: false,
	jobCreator: false,
	vipVehicleCatalogNew: false,
	vipVehicleShopAdmin: false,
	craftingTable: false,
	drivingSchool: false,
	hudWidget: {
		weather: 'CLEAR',
		time: '12:00',
		street: 'Unknown',
		distance: '0M',
		progress: 0
	}
});


const uiPayload = ref({
	deathData: null,
	testDriveDuration: 0,
	weaponAttachmentsPayload: null,
	particleFxData: null,
	particleFxOpenNonce: 0,
	garagesData: null,
	walkieData: null,
	playerListData: null,
	vehicleShopData: null,
	vehicleShopOpenNonce: 0,
	vehicleShopAdminData: null,
	vehicleShopAdminOpenNonce: 0,
	vipVehicleCatalogData: null,
	vipVehicleCatalogMoney: { cash: 0, bank: 0 },
	vipVehicleCatalogAdminLevel: 0,
	vipVehicleCatalogOpenNonce: 0,
	vipVehicleShopAdminData: null,
	vipVehicleShopAdminOpenNonce: 0,
	garageAdminData: null,
	garageAdminOpenNonce: 0,
	marketsConfig: null,
	marketsOpenNonce: 0,
	bankingData: null,
	bankingHistory: null,
	bankingOpenNonce: 0,
	talkToNpcData: null,
	talkToNpcOpenNonce: 0,
	doorAdminData: null,
	doorAdminOpenNonce: 0,
	doorCreateOpenNonce: 0,
	keyringItemId: '',
	keyringKeys: null,
	keyringOpenNonce: 0,
	factionAdminData: null,
	factionAdminDoors: null,
	factionAdminOpenNonce: 0,
	factionMenuData: null,
	factionMenuOpenNonce: 0,
	carWashOpenNonce: 0,
	gasStationAdminData: null,
	gasStationAdminOpenNonce: 0,
	gasStationOwnerData: null,
	gasStationOwnerOpenNonce: 0,
	airRideOpenNonce: 0,
	screenshotToolOpenNonce: 0,
	jobUIData: null,
	jobUIPlayers: null,
	jobUIOpenNonce: 0,
	skillBarConfig: { difficulty: 1, key: 'E' },
	skillBarOpenNonce: 0,
	taxiMeterRate: 2.5,
	taxiMeterBaseFare: 3.5,
	taxiMeterDistance: 0,
	taxiMeterOpenNonce: 0,
	idCardsShowData: null,
	idCardsShowNonce: 0,
	idCardsProcessData: null,
	idCardsProcessNonce: 0,
	unscrewPayload: null,
	unscrewOpenNonce: 0,
	unscrewCloseNonce: 0,
	inventoryData: null,
	inventoryOpenNonce: 0,
	inventoryCloseNonce: 0,
	vehicleCatalogData: null,
	vehicleCatalogMoney: { cash: 0, bank: 0 },
	vehicleCatalogAdminLevel: 0,
	vehicleCatalogOpenNonce: 0,
	jobRewardAmount: 0,
	jobRewardNonce: 0,
	stats: null,
	keybinds: null,
	contract: null,
	discordNonce: 0,
	laptopData: null,
	laptopNonce: 0,
	garageMaxSlots: 5,
	craftingTableData: null,
	craftingTableOpenNonce: 0
});


const handleStatsShow = (dataJson) => {
	uiPayload.value.stats = dataJson;
	uiState.value.stats = true;
};

const handleStatsHide = () => {
	uiState.value.stats = false;
	uiPayload.value.stats = null;
};

const handleKeybindsOpen = (keybindsJson) => {
	uiPayload.value.keybinds = keybindsJson;
	uiState.value.keybindsSettings = true;
};

const handleKeybindsClose = () => {
	uiState.value.keybindsSettings = false;
	uiPayload.value.keybinds = null;
};

const handleContractShow = (dataJson) => {
	uiPayload.value.contract = dataJson;
	uiState.value.contract = true;
};

const handleContractHide = () => {
	uiState.value.contract = false;
	uiPayload.value.contract = null;
};

const handleDiscordShow = () => {
	uiPayload.value.discordNonce += 1;
	uiState.value.discordVerification = true;
};

const handleDiscordHide = () => {
	uiState.value.discordVerification = false;
};

const handleDeathShow = (dataJson) => {
	uiPayload.value.deathData = dataJson;
	uiState.value.deathScreen = true;
};

const handleDeathHide = () => {
	uiState.value.deathScreen = false;
	uiPayload.value.deathData = null;
};

const handleTestDriveStart = (durationSec) => {
	uiPayload.value.testDriveDuration = Number(durationSec || 0);
	uiState.value.testDriveTimer = uiPayload.value.testDriveDuration > 0;
};

const handleTestDriveStop = () => {
	uiState.value.testDriveTimer = false;
	uiPayload.value.testDriveDuration = 0;
};

const handleWeaponAttachmentsOpen = (payloadJson) => {
	uiPayload.value.weaponAttachmentsPayload = payloadJson;
	uiState.value.weaponAttachmentsDebug = true;
};

const handleWeaponAttachmentsHide = () => {
	uiState.value.weaponAttachmentsDebug = false;
	uiPayload.value.weaponAttachmentsPayload = null;
};

const handleParticleFxTesterOpen = (payloadJson) => {
	uiPayload.value.particleFxData = payloadJson;
	uiPayload.value.particleFxOpenNonce += 1;
	uiState.value.particleFxTester = true;
};

const handleParticleFxTesterHide = () => {
	uiState.value.particleFxTester = false;
};

const handleGarageOpen = (dataJson, maxSlots) => {
	uiPayload.value.garagesData = dataJson;
	uiPayload.value.garageMaxSlots = Number(maxSlots || 5);
	uiState.value.garagesV2 = true;
};

const handleGarageClose = () => {
	uiState.value.garagesV2 = false;
	uiPayload.value.garagesData = null;
};

const handleRadioOpen = (data) => {
	uiPayload.value.walkieData = data;
	uiState.value.walkieTalkie = true;
};

const handleRadioClose = () => {
	uiState.value.walkieTalkie = false;
	uiPayload.value.walkieData = null;
};

const handlePlayerListOpen = (dataJson) => {
	uiPayload.value.playerListData = dataJson;
	uiState.value.playerList = true;
};

const handlePlayerListClose = () => {
	uiState.value.playerList = false;
	uiPayload.value.playerListData = null;
};

const handleVehicleShopOpen = (shopJson) => {
	uiPayload.value.vehicleShopData = shopJson;
	uiPayload.value.vehicleShopOpenNonce += 1;
	uiState.value.vehicleShop = true;
};

const handleVehicleShopClose = () => {
	uiState.value.vehicleShop = false;
};

const handleVehicleShopAdminOpen = (shopsJson) => {
	uiPayload.value.vehicleShopAdminData = shopsJson;
	uiPayload.value.vehicleShopAdminOpenNonce += 1;
	uiState.value.vehicleShopAdmin = true;
};

const handleVehicleShopAdminDataUpdate = (shopsJson) => {
	// Refresh shop list data without resetting the view (preserves edit state)
	uiPayload.value.vehicleShopAdminData = shopsJson;
};

const handleGarageAdminOpen = (garagesJson) => {
	uiPayload.value.garageAdminData = garagesJson;
	uiPayload.value.garageAdminOpenNonce += 1;
	uiState.value.garageAdmin = true;
};

const handleMarketConfig = (configJson) => {
	uiPayload.value.marketsConfig = configJson;
};

const handleMarketToggle = (toggleData) => {
	let parsed = toggleData;
	if (typeof toggleData === 'string') {
		try {
			parsed = JSON.parse(toggleData);
		} catch {
			parsed = { visible: false };
		}
	}
	const visible = Boolean(parsed?.visible);
	if (visible) {
		uiPayload.value.marketsOpenNonce += 1;
	}
	uiState.value.markets = visible;
};

const handleBankingToggle = (state) => {
	const isOpen = Boolean(state);
	if (isOpen) {
		uiPayload.value.bankingOpenNonce += 1;
	}
	uiState.value.banking = isOpen;
};

const handleBankingUpdate = (data) => {
	uiPayload.value.bankingData = data;
};

const handleBankingHistory = (data) => {
	uiPayload.value.bankingHistory = data;
};

const handleTalkToNpcShow = (id, name, description, tag, buttonsJson) => {
	uiPayload.value.talkToNpcData = {
		id: Number(id || 0),
		name: String(name || 'NPC'),
		description: String(description || 'Vorbeste cu NPC-ul pentru ajutor'),
		tag: String(tag || ''),
		buttons: buttonsJson
	};
	uiPayload.value.talkToNpcOpenNonce += 1;
	uiState.value.talkToNpc = true;
};

const handleTalkToNpcHide = () => {
	uiState.value.talkToNpc = false;
};

const handleDoorAdminShow = (doorsData) => {
	uiPayload.value.doorAdminData = doorsData;
	uiPayload.value.doorAdminOpenNonce += 1;
	uiState.value.doorAdmin = true;
};

const handleDoorCreateShow = () => {
	uiPayload.value.doorCreateOpenNonce += 1;
	uiState.value.doorCreate = true;
};

const handleKeyringOpen = (itemId, keysJson) => {
	uiPayload.value.keyringItemId = String(itemId || '');
	uiPayload.value.keyringKeys = keysJson;
	uiPayload.value.keyringOpenNonce += 1;
	uiState.value.keyring = true;
};

const handleOpenFactionAdmin = (dataJson) => {
	uiPayload.value.factionAdminData = dataJson;
	uiPayload.value.factionAdminOpenNonce += 1;
	uiState.value.factionAdmin = true;
};

const handleSetFactionAdminData = (dataJson) => {
	uiPayload.value.factionAdminData = dataJson;
};

const handleFactionAdminDoors = (doorsJson) => {
	uiPayload.value.factionAdminDoors = doorsJson;
};

const handleFactionMenuOpen = (dataJson) => {
	uiPayload.value.factionMenuData = dataJson;
	uiPayload.value.factionMenuOpenNonce += 1;
	uiState.value.factionMenu = true;
};

const handleCarWashShow = (state) => {
	const isOpen = Boolean(state);
	if (isOpen) {
		uiPayload.value.carWashOpenNonce += 1;
	}
	uiState.value.carWash = isOpen;
};

const handleGasStationAdminOpen = (payload) => {
	uiPayload.value.gasStationAdminData = payload;
	uiPayload.value.gasStationAdminOpenNonce += 1;
	uiState.value.gasStationAdminTablet = true;
};

const handleGasStationAdminSync = (payload) => {
	uiPayload.value.gasStationAdminData = payload;
};

const handleGasStationOwnerOpen = (payload) => {
	uiPayload.value.gasStationOwnerData = payload;
	uiPayload.value.gasStationOwnerOpenNonce += 1;
	uiState.value.gasStationOwnerTablet = true;
};

const handleGasStationOwnerSync = (payload) => {
	uiPayload.value.gasStationOwnerData = payload;
};

const handleAirRideToggle = (state) => {
	const isOpen = Boolean(state);
	if (isOpen) {
		uiPayload.value.airRideOpenNonce += 1;
	}
	uiState.value.airRideRemote = isOpen;
};

const handleScreenshotToolToggle = (state) => {
	const isOpen = Boolean(state);
	if (isOpen) {
		uiPayload.value.screenshotToolOpenNonce += 1;
	}
	uiState.value.screenshotTool = isOpen;
};

const handleJobUIOpen = (dataJson) => {
	uiPayload.value.jobUIData = dataJson;
	uiPayload.value.jobUIOpenNonce += 1;
	uiState.value.jobUI = true;
};

const handleJobUIPlayers = (playersJson) => {
	uiPayload.value.jobUIPlayers = playersJson;
};

const handleSkillCheckStart = (difficulty, key) => {
	uiPayload.value.skillBarConfig = {
		difficulty: Number(difficulty || 1),
		key: String(key || 'E')
	};
	uiPayload.value.skillBarOpenNonce += 1;
	uiState.value.skillBar = true;
};

const handleSkillCheckStop = () => {
	uiState.value.skillBar = false;
};

const handleTaxiStartMeter = (rate, base) => {
	uiPayload.value.taxiMeterRate = Number(rate || 2.5);
	uiPayload.value.taxiMeterBaseFare = Number(base || 3.5);
	uiPayload.value.taxiMeterDistance = 0;
	uiPayload.value.taxiMeterOpenNonce += 1;
	uiState.value.taxiMeter = true;
};

const handleTaxiUpdateDistance = (distance) => {
	uiPayload.value.taxiMeterDistance = Number(distance || 0);
};

const handleTaxiEndMeter = () => {
	uiState.value.taxiMeter = false;
	uiPayload.value.taxiMeterDistance = 0;
};

const handleIdCardShow = (cardDataJson) => {
	uiPayload.value.idCardsShowData = cardDataJson;
	uiPayload.value.idCardsShowNonce += 1;
	uiState.value.idCards = true;
};

const handleIdCardProcess = (processJson) => {
	uiPayload.value.idCardsProcessData = processJson;
	uiPayload.value.idCardsProcessNonce += 1;
	uiState.value.idCards = true;
};

const handleUnscrewOpen = (payload) => {
	uiPayload.value.unscrewPayload = payload;
	uiPayload.value.unscrewOpenNonce += 1;
	uiState.value.unscrewMinigame = true;
};

const handleWeatherUpdate = (data) => {
	try {
		const parsed = typeof data === 'string' ? JSON.parse(data) : data;
		if (parsed) {
			uiState.value.hudWidget = {
				...uiState.value.hudWidget,
				weather: parsed.weather || uiState.value.hudWidget.weather,
				time: parsed.time || uiState.value.hudWidget.time
			};
		}
	} catch (e) { }
};

const handleNavigationUpdate = (data) => {
	try {
		const parsed = typeof data === 'string' ? JSON.parse(data) : data;
		if (parsed) {
			uiState.value.hudWidget = {
				...uiState.value.hudWidget,
				street: parsed.street || uiState.value.hudWidget.street,
				distance: parsed.distance || uiState.value.hudWidget.distance,
				progress: typeof parsed.progress === 'number' ? parsed.progress : uiState.value.hudWidget.progress
			};
		}
	} catch (e) { }
};

const handleUnscrewClose = () => {
	uiPayload.value.unscrewCloseNonce += 1;
	uiState.value.unscrewMinigame = false;
};

const handleInventoryShow = (dataJson) => {
	uiPayload.value.inventoryData = dataJson;
	uiPayload.value.inventoryOpenNonce += 1;
	uiState.value.inventory = true;
};

const handleInventoryClose = () => {
	uiPayload.value.inventoryCloseNonce += 1;
	uiState.value.inventory = false;
};

const handleVehicleCatalogSetData = (shopDataJson) => {
	uiPayload.value.vehicleCatalogData = shopDataJson;
};

const handleVehicleCatalogSetMoney = (cash, bank) => {
	uiPayload.value.vehicleCatalogMoney = {
		cash: Number(cash || 0),
		bank: Number(bank || 0)
	};
};

const handleVehicleCatalogSetAdminLevel = (level) => {
	uiPayload.value.vehicleCatalogAdminLevel = Number(level || 0);
};

const handleVehicleCatalogShow = () => {
	uiState.value.vipVehicleCatalogNew = false;
	uiPayload.value.vehicleCatalogOpenNonce += 1;
	uiState.value.vehicleCatalogNew = true;
};

const handleVehicleCatalogHide = () => {
	uiState.value.vehicleCatalogNew = false;
};

const handleJobReward = (reward) => {
	uiPayload.value.jobRewardAmount = Number(reward || 0);
	uiPayload.value.jobRewardNonce += 1;
	uiState.value.jobReward = true;
};

const handleCraftingOpen = (dataJson) => {
	uiPayload.value.craftingTableData = dataJson;
	uiPayload.value.craftingTableOpenNonce += 1;
	uiState.value.craftingTable = true;
};

const handleCraftingClose = () => {
	uiState.value.craftingTable = false;
};

const handleDrivingSchoolShow = () => {
	uiState.value.drivingSchool = true;
};

const handleDrivingSchoolHide = () => {
	uiState.value.drivingSchool = false;
};

const handleVipVehicleCatalogSetData = (data) => {
	uiPayload.value.vipVehicleCatalogData = data;
};

const handleVipVehicleCatalogSetMoney = (cash, bank) => {
	uiPayload.value.vipVehicleCatalogMoney = { cash, bank };
};

const handleVipVehicleCatalogSetAdminLevel = (level) => {
	uiPayload.value.vipVehicleCatalogAdminLevel = level;
};

const handleVipVehicleCatalogShow = () => {
	uiState.value.vehicleCatalogNew = false;
	uiState.value.vipVehicleCatalogNew = true;
	uiPayload.value.vipVehicleCatalogOpenNonce++;
};

const handleVipVehicleCatalogHide = () => {
	uiState.value.vipVehicleCatalogNew = false;
};

const handleVipVehicleShopAdminOpen = (data) => {
	uiPayload.value.vipVehicleShopAdminData = data;
	uiState.value.vipVehicleShopAdmin = true;
	uiPayload.value.vipVehicleShopAdminOpenNonce++;
};

const handleVipVehicleShopAdminClose = () => {
	uiState.value.vipVehicleShopAdmin = false;
};

const handleVipVehicleShopAdminDataUpdate = (data) => {
	uiPayload.value.vipVehicleShopAdminData = data;
};

const handleTruckerOpen = () => {
	console.log('[CEF] Received trucker:open event');
	uiState.value.tirist = true;
	console.log('[CEF] Set tirist UI state to:', uiState.value.tirist);
};

const handleTruckerClose = () => {
	uiState.value.tirist = false;
};

const handleTruckerAdminOpen = () => {
	uiState.value.jobCreator = true;
};

const handleTruckerAdminClose = () => {
	uiState.value.jobCreator = false;
};

const handleLaptopShow = (data) => {
	try {
		uiPayload.value.laptopData = typeof data === 'string' ? JSON.parse(data) : data;
	} catch (e) {
		uiPayload.value.laptopData = data;
	}
	uiPayload.value.laptopNonce += 1;
	uiState.value.laptopOS = true;
};

const handleLaptopHide = () => {
	uiState.value.laptopOS = false;
};


onMounted(() => {
	window.addEventListener('error', handleLayoutWindowError);
	window.addEventListener('unhandledrejection', handleLayoutUnhandledRejection);
	mp.events.add('ToggleHud', handleToggleHudEvent);

	mp.events.add('heartbeat:toggle', handleHeartbeatToggle);
	mp.events.add('death:show', handleDeathShow);
	mp.events.add('death:hide', handleDeathHide);
	mp.events.add('TestDrive:Start', handleTestDriveStart);
	mp.events.add('TestDrive:Stop', handleTestDriveStop);
	mp.events.add('WeaponAttachments:Open', handleWeaponAttachmentsOpen);
	mp.events.add('WeaponAttachments:Hide', handleWeaponAttachmentsHide);
	mp.events.add('ParticleFxTester:Open', handleParticleFxTesterOpen);
	mp.events.add('ParticleFxTester:Hide', handleParticleFxTesterHide);
	mp.events.add('Garage:Open', handleGarageOpen);
	mp.events.add('Garage:Close', handleGarageClose);
	mp.events.add('radio:open', handleRadioOpen);
	mp.events.add('radio:close', handleRadioClose);
	mp.events.add('playerlist:open', handlePlayerListOpen);
	mp.events.add('playerlist:close', handlePlayerListClose);
	mp.events.add('VehicleShop:Open', handleVehicleShopOpen);
	mp.events.add('VehicleShop:Close', handleVehicleShopClose);
	mp.events.add('VehicleShopAdmin:Open', handleVehicleShopAdminOpen);
	mp.events.add('VehicleShopAdmin:DataUpdate', handleVehicleShopAdminDataUpdate);
	mp.events.add('GarageAdmin:Open', handleGarageAdminOpen);
	mp.events.add('market:config', handleMarketConfig);
	mp.events.add('market:toggle', handleMarketToggle);
	mp.events.add('banking:toggle', handleBankingToggle);
	mp.events.add('banking:update', handleBankingUpdate);
	mp.events.add('banking:history', handleBankingHistory);
	mp.events.add('talktonpc:show', handleTalkToNpcShow);
	mp.events.add('talktonpc:hide', handleTalkToNpcHide);
	mp.events.add('doorAdmin:show', handleDoorAdminShow);
	mp.events.add('doorCreateShow', handleDoorCreateShow);
	mp.events.add('keyring:open', handleKeyringOpen);
	mp.events.add('openFactionAdmin', handleOpenFactionAdmin);
	mp.events.add('setFactionAdminData', handleSetFactionAdminData);
	mp.events.add('faction:ui_receiveDoors', handleFactionAdminDoors);
	mp.events.add('faction:ui_openMenu', handleFactionMenuOpen);
	mp.events.add('carwash:show', handleCarWashShow);
	mp.events.add('gasstation:adminOpen', handleGasStationAdminOpen);
	mp.events.add('gasstation:adminSync', handleGasStationAdminSync);
	mp.events.add('gasstation:ownerOpen', handleGasStationOwnerOpen);
	mp.events.add('gasstation:ownerSync', handleGasStationOwnerSync);
	mp.events.add('airride:toggle', handleAirRideToggle);
	mp.events.add('screenshotTool:toggle', handleScreenshotToolToggle);
	mp.events.add('jobUI:open', handleJobUIOpen);
	mp.events.add('jobUI:updatePlayers', handleJobUIPlayers);
	// mp.events.add('skillCheck:start', handleSkillCheckStart);
	mp.events.add('skillCheck:stop', handleSkillCheckStop);
	mp.events.add('taxi:startMeter', handleTaxiStartMeter);
	mp.events.add('taxi:updateDistance', handleTaxiUpdateDistance);
	mp.events.add('taxi:endMeter', handleTaxiEndMeter);
	mp.events.add('idcard:show', handleIdCardShow);
	mp.events.add('idcard:processScreenshot', handleIdCardProcess);
	mp.events.add('oilwell:minigameOpen', handleUnscrewOpen);
	mp.events.add('oilwell:minigameClose', handleUnscrewClose);
	mp.events.add('showInventory', handleInventoryShow);
	mp.events.add('raisen', handleInventoryClose);
	mp.events.add('VehicleCatalog:SetData', handleVehicleCatalogSetData);
	mp.events.add('VehicleCatalog:SetMoney', handleVehicleCatalogSetMoney);
	mp.events.add('VehicleCatalog:SetAdminLevel', handleVehicleCatalogSetAdminLevel);
	mp.events.add('VehicleCatalog:Show', handleVehicleCatalogShow);
	mp.events.add('VehicleCatalog:Hide', handleVehicleCatalogHide);

	// VIP Vehicle Catalog
	mp.events.add('VipVehicleCatalog:SetData', handleVipVehicleCatalogSetData);
	mp.events.add('VipVehicleCatalog:SetMoney', handleVipVehicleCatalogSetMoney);
	mp.events.add('VipVehicleCatalog:SetAdminLevel', handleVipVehicleCatalogSetAdminLevel);
	mp.events.add('VipVehicleCatalog:Show', handleVipVehicleCatalogShow);
	mp.events.add('VipVehicleCatalog:Hide', handleVipVehicleCatalogHide);

	// VIP Vehicle Shop Admin
	mp.events.add('VipVehicleShopAdmin:Open', handleVipVehicleShopAdminOpen);
	mp.events.add('VipVehicleShopAdmin:Close', handleVipVehicleShopAdminClose);
	mp.events.add('VipVehicleShopAdmin:DataUpdate', handleVipVehicleShopAdminDataUpdate);
	mp.events.add('JobReward', handleJobReward);
	mp.events.add('stats:show', handleStatsShow);
	mp.events.add('stats:hide', handleStatsHide);
	mp.events.add('keybindsSettings:open', handleKeybindsOpen);
	mp.events.add('keybindsSettings:close', handleKeybindsClose);
	mp.events.add('Contract:Show', handleContractShow);
	mp.events.add('Contract:Hide', handleContractHide);
	mp.events.add('discord:show', handleDiscordShow);
	mp.events.add('discord:hide', handleDiscordHide);
	// Trucking job UI
	mp.events.add('trucker:open', handleTruckerOpen);
	mp.events.add('trucker:close', handleTruckerClose);

	// Trucking job creator (admin)
	mp.events.add('truckerAdmin:open', handleTruckerAdminOpen);
	mp.events.add('truckerAdmin:close', handleTruckerAdminClose);
	mp.events.add('laptop:show', handleLaptopShow);
	mp.events.add('laptop:hide', handleLaptopHide);
	mp.events.add('CraftingTable:Open', handleCraftingOpen);
	mp.events.add('CraftingTable:Close', handleCraftingClose);
	mp.events.add('DrivingSchool:Show', handleDrivingSchoolShow);
	mp.events.add('DrivingSchool:Hide', handleDrivingSchoolHide);

	mp.events.add('Hud:WeatherUpdate', handleWeatherUpdate);
	mp.events.add('Hud:NavigationUpdate', handleNavigationUpdate);
});


onUnmounted(() => {
	window.removeEventListener('error', handleLayoutWindowError);
	window.removeEventListener('unhandledrejection', handleLayoutUnhandledRejection);
	mp.events.remove('ToggleHud', handleToggleHudEvent);

	mp.events.remove('heartbeat:toggle', handleHeartbeatToggle);
	mp.events.remove('death:show', handleDeathShow);
	mp.events.remove('death:hide', handleDeathHide);
	mp.events.remove('TestDrive:Start', handleTestDriveStart);
	mp.events.remove('TestDrive:Stop', handleTestDriveStop);
	mp.events.remove('WeaponAttachments:Open', handleWeaponAttachmentsOpen);
	mp.events.remove('WeaponAttachments:Hide', handleWeaponAttachmentsHide);
	mp.events.remove('ParticleFxTester:Open', handleParticleFxTesterOpen);
	mp.events.remove('ParticleFxTester:Hide', handleParticleFxTesterHide);
	mp.events.remove('Garage:Open', handleGarageOpen);
	mp.events.remove('Garage:Close', handleGarageClose);
	mp.events.remove('radio:open', handleRadioOpen);
	mp.events.remove('radio:close', handleRadioClose);
	mp.events.remove('playerlist:open', handlePlayerListOpen);
	mp.events.remove('playerlist:close', handlePlayerListClose);
	mp.events.remove('VehicleShop:Open', handleVehicleShopOpen);
	mp.events.remove('VehicleShop:Close', handleVehicleShopClose);
	mp.events.remove('VehicleShopAdmin:Open', handleVehicleShopAdminOpen);
	mp.events.remove('VehicleShopAdmin:DataUpdate', handleVehicleShopAdminDataUpdate);
	mp.events.remove('GarageAdmin:Open', handleGarageAdminOpen);
	mp.events.remove('market:config', handleMarketConfig);
	mp.events.remove('market:toggle', handleMarketToggle);
	mp.events.remove('banking:toggle', handleBankingToggle);
	mp.events.remove('banking:update', handleBankingUpdate);
	mp.events.remove('banking:history', handleBankingHistory);
	mp.events.remove('talktonpc:show', handleTalkToNpcShow);
	mp.events.remove('talktonpc:hide', handleTalkToNpcHide);
	mp.events.remove('doorAdmin:show', handleDoorAdminShow);
	mp.events.remove('doorCreateShow', handleDoorCreateShow);
	mp.events.remove('keyring:open', handleKeyringOpen);
	mp.events.remove('openFactionAdmin', handleOpenFactionAdmin);
	mp.events.remove('setFactionAdminData', handleSetFactionAdminData);
	mp.events.remove('faction:ui_receiveDoors', handleFactionAdminDoors);
	mp.events.remove('faction:ui_openMenu', handleFactionMenuOpen);
	mp.events.remove('carwash:show', handleCarWashShow);
	mp.events.remove('gasstation:adminOpen', handleGasStationAdminOpen);
	mp.events.remove('gasstation:adminSync', handleGasStationAdminSync);
	mp.events.remove('gasstation:ownerOpen', handleGasStationOwnerOpen);
	mp.events.remove('gasstation:ownerSync', handleGasStationOwnerSync);
	mp.events.remove('airride:toggle', handleAirRideToggle);
	mp.events.remove('screenshotTool:toggle', handleScreenshotToolToggle);
	mp.events.remove('jobUI:open', handleJobUIOpen);
	mp.events.remove('jobUI:updatePlayers', handleJobUIPlayers);
	// mp.events.remove('skillCheck:start', handleSkillCheckStart);
	mp.events.remove('skillCheck:stop', handleSkillCheckStop);
	mp.events.remove('taxi:startMeter', handleTaxiStartMeter);
	mp.events.remove('taxi:updateDistance', handleTaxiUpdateDistance);
	mp.events.remove('taxi:endMeter', handleTaxiEndMeter);
	mp.events.remove('idcard:show', handleIdCardShow);
	mp.events.remove('idcard:processScreenshot', handleIdCardProcess);
	mp.events.remove('oilwell:minigameOpen', handleUnscrewOpen);
	mp.events.remove('oilwell:minigameClose', handleUnscrewClose);
	mp.events.remove('showInventory', handleInventoryShow);
	mp.events.remove('raisen', handleInventoryClose);
	mp.events.remove('VehicleCatalog:SetData', handleVehicleCatalogSetData);
	mp.events.remove('VehicleCatalog:SetMoney', handleVehicleCatalogSetMoney);
	mp.events.remove('VehicleCatalog:SetAdminLevel', handleVehicleCatalogSetAdminLevel);
	mp.events.remove('VehicleCatalog:Show', handleVehicleCatalogShow);
	mp.events.remove('VehicleCatalog:Hide', handleVehicleCatalogHide);
	mp.events.remove('VipVehicleCatalog:SetData', handleVipVehicleCatalogSetData);
	mp.events.remove('VipVehicleCatalog:SetMoney', handleVipVehicleCatalogSetMoney);
	mp.events.remove('VipVehicleCatalog:SetAdminLevel', handleVipVehicleCatalogSetAdminLevel);
	mp.events.remove('VipVehicleCatalog:Show', handleVipVehicleCatalogShow);
	mp.events.remove('VipVehicleCatalog:Hide', handleVipVehicleCatalogHide);
	mp.events.remove('VipVehicleShopAdmin:Open', handleVipVehicleShopAdminOpen);
	mp.events.remove('VipVehicleShopAdmin:Close', handleVipVehicleShopAdminClose);
	mp.events.remove('VipVehicleShopAdmin:DataUpdate', handleVipVehicleShopAdminDataUpdate);
	mp.events.remove('JobReward', handleJobReward);
	mp.events.remove('stats:show', handleStatsShow);
	mp.events.remove('stats:hide', handleStatsHide);
	mp.events.remove('keybindsSettings:open', handleKeybindsOpen);
	mp.events.remove('keybindsSettings:close', handleKeybindsClose);
	mp.events.remove('Contract:Show', handleContractShow);
	mp.events.remove('Contract:Hide', handleContractHide);
	mp.events.remove('discord:show', handleDiscordShow);
	mp.events.remove('discord:hide', handleDiscordHide);
	mp.events.remove('trucker:open', handleTruckerOpen);
	mp.events.remove('trucker:close', handleTruckerClose);
	mp.events.remove('truckerAdmin:open', handleTruckerAdminOpen);
	mp.events.remove('truckerAdmin:close', handleTruckerAdminClose);
	mp.events.remove('laptop:show', handleLaptopShow);
	mp.events.remove('laptop:hide', handleLaptopHide);
	mp.events.remove('CraftingTable:Open', handleCraftingOpen);
	mp.events.remove('CraftingTable:Close', handleCraftingClose);
	mp.events.remove('DrivingSchool:Show', handleDrivingSchoolShow);
	mp.events.remove('DrivingSchool:Hide', handleDrivingSchoolHide);

	mp.events.remove('Hud:WeatherUpdate', handleWeatherUpdate);
	mp.events.remove('Hud:NavigationUpdate', handleNavigationUpdate);
});

import ClothingItemsShop from './shops/ClothingItemsShop.vue';
import WaveyBoxes from './WaveyBoxes.vue';
import WaveHex from './WaveHex.vue';
import NewSkill from './new/NewSkill.vue';
import NewNotifications from './new/NewNotifications.vue';
import HudWidget from './new/HudWidget.vue';
import TestShowroom from './TestShowroom.vue';
import Garaje from './Garaje.vue';
//TuningRedesign
import TuningRedesign from './TuningRedesign.vue';
import MarketsNew from './MarketsNew.vue';
import Smelting from './new/Smelting.vue';
import BlackMarket from './new/BlackMarket.vue';
import PlantStatus from './PlantStatus.vue';
import PlantingWizard from './new/PlantingWizard.vue';
import SoundsApiBridge from './new/SoundsApiBridge.vue';

</script>
<template>
	<div @mouseover="onGlobalMouseOver" @click.capture="onGlobalClick">
		<!-- <HudV2 v-if="hud_visible" /> -->
		<Chat v-if="shouldShowHud" />
		<!-- <CharCreation /> -->

		<!-- NEW -->
		<DeathscreenNew v-if="uiState.deathScreen" :initial-data="uiPayload.deathData" />
		<VehicleShop v-if="uiState.vehicleShop" :initial-data="uiPayload.vehicleShopData"
			:open-nonce="uiPayload.vehicleShopOpenNonce" @request-close="uiState.vehicleShop = false" />
		<VehicleShopAdmin v-if="uiState.vehicleShopAdmin" :initial-data="uiPayload.vehicleShopAdminData"
			:open-nonce="uiPayload.vehicleShopAdminOpenNonce" @request-close="uiState.vehicleShopAdmin = false" />
		<TestDriveTimer v-if="uiState.testDriveTimer" :initial-duration="uiPayload.testDriveDuration"
			@request-close="uiState.testDriveTimer = false" />
		<GarageAdmin v-if="uiState.garageAdmin" :initial-data="uiPayload.garageAdminData"
			:open-nonce="uiPayload.garageAdminOpenNonce" @request-close="uiState.garageAdmin = false" />
		<Notifications />
		<FireNotification />
		<ProfilerWindow />
		<MarketsNew v-if="uiState.markets" :initial-config="uiPayload.marketsConfig"
			:open-nonce="uiPayload.marketsOpenNonce" @request-close="uiState.markets = false" />
		<Banking v-if="uiState.banking" :banking-data="uiPayload.bankingData"
			:banking-history="uiPayload.bankingHistory" :open-nonce="uiPayload.bankingOpenNonce"
			@request-close="uiState.banking = false" />
		<TalkToNPC v-if="uiState.talkToNpc" :initial-data="uiPayload.talkToNpcData"
			:open-nonce="uiPayload.talkToNpcOpenNonce" @request-close="uiState.talkToNpc = false" />
		<TuningRedesign />
		<WeaponAttachmentsDebug v-if="uiState.weaponAttachmentsDebug"
			:initial-payload="uiPayload.weaponAttachmentsPayload"
			@request-close="uiState.weaponAttachmentsDebug = false" />
		<ParticleFxTester v-if="uiState.particleFxTester" :initial-payload="uiPayload.particleFxData"
			:open-nonce="uiPayload.particleFxOpenNonce" @request-close="uiState.particleFxTester = false" />

		<!--  -->
		<TopRight class="hidden" />
		<!--  -->

		<!-- NEW -->
		<Inventoryv2 :initial-data="uiPayload.inventoryData" :open-nonce="uiPayload.inventoryOpenNonce"
			:close-nonce="uiPayload.inventoryCloseNonce" @request-close="uiState.inventory = false" />
		<Keyring v-if="uiState.keyring" :item-id="uiPayload.keyringItemId" :keys-json="uiPayload.keyringKeys"
			:open-nonce="uiPayload.keyringOpenNonce" @request-close="uiState.keyring = false" />
		<ScreenshotTool v-if="uiState.screenshotTool" :open-nonce="uiPayload.screenshotToolOpenNonce"
			@request-close="uiState.screenshotTool = false" />
		<AirRideRemote v-if="uiState.airRideRemote" :open-nonce="uiPayload.airRideOpenNonce"
			@request-close="uiState.airRideRemote = false" />
		<RadialMenuNew />
		<Main />
		<FactionAdmin v-if="uiState.factionAdmin" :initial-data="uiPayload.factionAdminData"
			:initial-doors="uiPayload.factionAdminDoors" :open-nonce="uiPayload.factionAdminOpenNonce"
			@request-close="uiState.factionAdmin = false" />
		<FactionMenu v-if="uiState.factionMenu" :initial-data="uiPayload.factionMenuData"
			:open-nonce="uiPayload.factionMenuOpenNonce" @request-close="uiState.factionMenu = false" />
		<DoorAdmin v-if="uiState.doorAdmin" :initial-data="uiPayload.doorAdminData"
			:open-nonce="uiPayload.doorAdminOpenNonce" @request-close="uiState.doorAdmin = false" />
		<Doors v-if="uiState.doorCreate" :open-nonce="uiPayload.doorCreateOpenNonce"
			@request-close="uiState.doorCreate = false" />
		<Show3DImageLayer />
		<Garaje v-if="uiState.garagesV2" :initial-data="uiPayload.garagesData" :max-slots="uiPayload.garageMaxSlots"
			@request-close="uiState.garagesV2 = false" />
		<MDTPolitie />
		<GTAVRouteEditor />
		<HudNou v-if="shouldShowHud" />
		<AfkOverlay />
		<TestSpeedo />
		<LaptopOS v-if="uiState.laptopOS" :initial-data="uiPayload.laptopData" :open-nonce="uiPayload.laptopNonce"
			@request-close="uiState.laptopOS = false" />
		<IDCards v-if="uiState.idCards" :show-data="uiPayload.idCardsShowData" :show-nonce="uiPayload.idCardsShowNonce"
			:process-data="uiPayload.idCardsProcessData" :process-nonce="uiPayload.idCardsProcessNonce"
			@request-close="uiState.idCards = false" />
		<CharCreatorNou />
		<ClothingShop />
		<MaskShop />
		<HairstyleShop />
		<TattooShop />
		<PhoneContainer />
		<TestShowroom v-if="uiState.vehicleCatalogNew" :key="`normal-${uiPayload.vehicleCatalogOpenNonce}`"
			:initial-data="uiPayload.vehicleCatalogData" :initial-money="uiPayload.vehicleCatalogMoney"
			:initial-admin-level="uiPayload.vehicleCatalogAdminLevel" :open-nonce="uiPayload.vehicleCatalogOpenNonce"
			shop-mode="normal" @request-close="uiState.vehicleCatalogNew = false" />

		<TestShowroom v-if="uiState.vipVehicleCatalogNew" :key="`vip-${uiPayload.vipVehicleCatalogOpenNonce}`"
			:initial-data="uiPayload.vipVehicleCatalogData" :initial-money="uiPayload.vipVehicleCatalogMoney"
			:initial-admin-level="uiPayload.vipVehicleCatalogAdminLevel"
			:open-nonce="uiPayload.vipVehicleCatalogOpenNonce" shop-mode="vip"
			@request-close="uiState.vipVehicleCatalogNew = false" />

		<VipVehicleShopAdmin v-if="uiState.vipVehicleShopAdmin" :initial-data="uiPayload.vipVehicleShopAdminData"
			:open-nonce="uiPayload.vipVehicleShopAdminOpenNonce" @request-close="uiState.vipVehicleShopAdmin = false" />
		<ThreeDMe />
		<WalkieTalkie v-if="uiState.walkieTalkie" :initial-data="uiPayload.walkieData"
			@request-close="uiState.walkieTalkie = false" />
		<PlayerList v-if="uiState.playerList" :initial-data="uiPayload.playerListData"
			@request-close="uiState.playerList = false" />
		<Stats v-if="uiState.stats" :initial-data="uiPayload.stats" @request-close="uiState.stats = false" />
		<KeybindsSettings v-if="uiState.keybindsSettings" :keybinds-json="uiPayload.keybinds"
			@request-close="uiState.keybindsSettings = false" />
		<Contract v-if="uiState.contract" :initial-data="uiPayload.contract"
			@request-close="uiState.contract = false" />
		<DiscordVerification v-if="uiState.discordVerification" :open-nonce="uiPayload.discordNonce"
			@request-close="uiState.discordVerification = false" />
		<Ticketing />
		<JobReward v-if="uiState.jobReward" :reward-value="uiPayload.jobRewardAmount"
			:open-nonce="uiPayload.jobRewardNonce" @request-close="uiState.jobReward = false" />
		<!-- <SkillBar v-if="uiState.skillBar" :skill-config="uiPayload.skillBarConfig"
			:open-nonce="uiPayload.skillBarOpenNonce" @request-close="uiState.skillBar = false" /> -->
		<JobUI v-if="uiState.jobUI" :initial-data="uiPayload.jobUIData" :players-data="uiPayload.jobUIPlayers"
			:open-nonce="uiPayload.jobUIOpenNonce" @request-close="uiState.jobUI = false" />
		<TaxiMeter v-if="uiState.taxiMeter" :rate-per-km="uiPayload.taxiMeterRate"
			:base-fare="uiPayload.taxiMeterBaseFare" :distance-km="uiPayload.taxiMeterDistance"
			:open-nonce="uiPayload.taxiMeterOpenNonce" @request-close="uiState.taxiMeter = false" />
		<CarWash v-if="uiState.carWash" :open-nonce="uiPayload.carWashOpenNonce"
			@request-close="uiState.carWash = false" />
		<GasStationAdminTablet v-if="uiState.gasStationAdminTablet" :initial-data="uiPayload.gasStationAdminData"
			:open-nonce="uiPayload.gasStationAdminOpenNonce" @request-close="uiState.gasStationAdminTablet = false" />
		<GasStationOwnerTablet v-if="uiState.gasStationOwnerTablet" :initial-data="uiPayload.gasStationOwnerData"
			:open-nonce="uiPayload.gasStationOwnerOpenNonce" @request-close="uiState.gasStationOwnerTablet = false" />
		<UnscrewMinigame v-if="uiState.unscrewMinigame" :initial-data="uiPayload.unscrewPayload"
			:open-nonce="uiPayload.unscrewOpenNonce" :close-nonce="uiPayload.unscrewCloseNonce"
			@request-close="uiState.unscrewMinigame = false" />
		<!-- <ScreenshotCapture /> -->
		<!-- Waypoint.vue -->
		<Waypoint />
		<PauseMenu />
		<EmoteSharedRequest />
		<Subtitle />
		<Tirist v-if="uiState.tirist" @request-close="uiState.tirist = false" />
		<JobCreator v-if="uiState.jobCreator" @request-close="uiState.jobCreator = false" />
		<CraftingTable v-if="uiState.craftingTable" :initial-data="uiPayload.craftingTableData"
			:open-nonce="uiPayload.craftingTableOpenNonce" @request-close="handleCraftingClose" />
		<Auth />


		<!-- Always-on overlay components -->
		<PaydayReceipt />
		<RoAlert />
		<AdminAnnounce />
		<FineForm />
		<FineReceipt />
		<JailClipboard />
		<FuelingDisplay />
		<RadioList />
		<TrunkRequest />
		<DiceRequest />
		<ChestAdmin />
		<CraftingAdmin />
		<DiceGame />
		<Blackjack />
		<YTPlayer />
		<ClothingItemsShop />
		<!-- <div class="absolute m-auto inset-0 flex flex-col gap-2">
			 <WaveyBoxes color="#ff0000" :size="50" :radius="10" :level="0.3" />
			 <WaveHex color="#1ac8c8" :size="80" />
		</div> -->
		<NewSkill />
		<NewNotifications />
		<HudWidget v-if="shouldShowHud" :weather="uiState.hudWidget.weather" :time="uiState.hudWidget.time"
			:street="uiState.hudWidget.street" :distance="uiState.hudWidget.distance"
			:progress="uiState.hudWidget.progress" />
		<DrivingSchool v-if="uiState.drivingSchool" @request-close="handleDrivingSchoolHide" />
		<NewDeathscreen />
		<PoliceRadar />
		<PoliceCodes />

		<!-- Render the Noclip HUD (handles its own internal v-if overlay) -->
		<NoclipHUD />
		<PolyZoneWizard />
		<PlantingWizard />
		<SoundsApiBridge />
		<EyeTarget />
		<Smelting />
		<BlackMarket />
		<PlantStatus />
		<!-- <SafeCracking /> -->
	</div>
</template>
