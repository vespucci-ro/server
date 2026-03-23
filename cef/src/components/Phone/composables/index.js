import { ref } from "vue";
import StatusBar from '../components/StatusBar.vue';
import NotificationsUnlocked from '../components/NotificationsUnlocked.vue';
import NotificationCenter from '../components/NotificationCenter.vue';
import QuickSettings from '../components/QuickSettings.vue';
import Contacts from '../apps/Contacts.vue';
import Settings from '../apps/Settings.vue';
import Phone from '../apps/Phone.vue';
import Messages from '../apps/Messages.vue';
import Maps from '../apps/Maps.vue';
import Calendar from '../apps/Calendar.vue';
import Camera from '../apps/Camera.vue';
import Gallery from '../apps/Gallery.vue';
import Banking from '../apps/Banking.vue';
import Fotogram from '../apps/Fotogram.vue';
import Garage from '../apps/Garage.vue';
import Vaymo from '../apps/Vaymo.vue';
import Edge from '../apps/Edge.vue';
import Auctions from '../apps/Auctions.vue';
import GasStationOwner from '../apps/GasStationOwner.vue';
import AppStore from '../apps/AppStore.vue';
import Emergency from '../apps/Emergency.vue';
import IncomingCall from '../components/IncomingCall.vue';
import CallScreen from '../components/CallScreen.vue';
import iTube from '../apps/iTube.vue';

const phoneData = ref({
	visible: false,
	locked: false,
	currentApp: null,
	time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
	date: new Date().toLocaleDateString('en-GB'),
	background: "https://i.imgur.com/MGKPSnK.png",
	phoneNumber: '',
	brightness: 80,
	volume: 50,
	scale: 100,
	isSilent: false,
	quickSettingsOpen: false,
	installedApps: []
})

// Call State
const callState = ref({
	active: false,
	incoming: false,
	outgoing: false,
	status: '', // 'ringing', 'active', 'ended'
	callData: null, // { phoneNumber, name, callKey }
});

// Audio System - Map of audio files
const audioMap = {
	notification: new Audio('/assets/phone/sounds/notification.mp3'),
	ringtone: new Audio('/assets/phone/sounds/ringtones/ringtone2.mp3'),
	// Add more sounds here as needed
	// message: new Audio('/sounds/message.mp3'),
};

// Track active fade intervals
let activeFades = {};

// Function to play audio with phone volume
const playSound = (soundName) => {
	if (phoneData.value.isSilent) return;

	const audio = audioMap[soundName];
	if (!audio) {
		console.warn(`[PHONE] Sound "${soundName}" not found in audioMap`);
		return;
	}

	// Calculate volume: phone volume (0-100) converted to 0-0.3
	const calculatedVolume = (phoneData.value.volume / 100) * 0.3;
	audio.volume = calculatedVolume;

	// Reset and play
	audio.currentTime = 0;
	audio.play().catch(err => {
		console.error('[PHONE] Error playing sound:', err);
	});
};

// Play ringtone with fade-in effect (2 seconds)
const playRingtone = () => {
	if (phoneData.value.isSilent) return;

	const audio = audioMap.ringtone;
	if (!audio) {
		console.warn('[PHONE] Ringtone not found in audioMap');
		return;
	}

	// Stop any existing fade
	if (activeFades.ringtone) {
		clearInterval(activeFades.ringtone);
		delete activeFades.ringtone;
	}

	// Calculate target volume
	const targetVolume = (phoneData.value.volume / 100) * 0.3;

	// Start from 0
	audio.volume = 0;
	audio.loop = true;
	audio.currentTime = 0;

	audio.play().catch(err => {
		console.error('[PHONE] Error playing ringtone:', err);
	});

	// Fade in over 2 seconds
	const fadeInDuration = 5000;
	const fadeInSteps = 60; // 60 steps for smooth fade
	const fadeInInterval = fadeInDuration / fadeInSteps;
	const volumeIncrement = targetVolume / fadeInSteps;

	let currentStep = 0;
	activeFades.ringtone = setInterval(() => {
		currentStep++;
		audio.volume = Math.min(volumeIncrement * currentStep, targetVolume);

		if (currentStep >= fadeInSteps) {
			clearInterval(activeFades.ringtone);
			delete activeFades.ringtone;
		}
	}, fadeInInterval);
};

// Stop ringtone with fade-out effect (2 seconds)
const stopRingtone = () => {
	const audio = audioMap.ringtone;
	if (!audio || audio.paused) return;

	// Stop any existing fade
	if (activeFades.ringtone) {
		clearInterval(activeFades.ringtone);
		delete activeFades.ringtone;
	}

	const currentVolume = audio.volume;

	// Fade out over 2 seconds
	const fadeOutDuration = 2000;
	const fadeOutSteps = 60;
	const fadeOutInterval = fadeOutDuration / fadeOutSteps;
	const volumeDecrement = currentVolume / fadeOutSteps;

	let currentStep = 0;
	activeFades.ringtone = setInterval(() => {
		currentStep++;
		audio.volume = Math.max(currentVolume - (volumeDecrement * currentStep), 0);

		if (currentStep >= fadeOutSteps || audio.volume === 0) {
			clearInterval(activeFades.ringtone);
			delete activeFades.ringtone;
			audio.pause();
			audio.currentTime = 0;
		}
	}, fadeOutInterval);
};

// Stop all audio immediately
const stopAllAudio = () => {
	// Clear all active fades
	Object.keys(activeFades).forEach(key => {
		clearInterval(activeFades[key]);
	});
	activeFades = {};

	// Stop all audio in the map
	Object.values(audioMap).forEach(audio => {
		if (audio) {
			audio.pause();
			audio.currentTime = 0;
		}
	});
};

// Listen for page unload/reload to stop all audio
if (typeof window !== 'undefined') {
	window.addEventListener('beforeunload', stopAllAudio);
	window.addEventListener('pagehide', stopAllAudio);
}

// Notifications storage
const notifications = ref([]);
const notificationQueue = ref([]);
const notificationHistory = ref([]);
let notificationIdCounter = 0;
const MAX_VISIBLE_NOTIFICATIONS = 3;

// Contacts storage
const contacts = ref([]);

// Messages storage
const messageThreads = ref([]);
const messageConversations = ref({}); // { [phoneNumber]: messages[] }
const activeConversationPhone = ref(null);

const normalizePhone = (phone) => {
	if (!phone) return '';
	const trimmed = phone.toString().trim();
	if (trimmed.length === 6 && !trimmed.includes('-')) {
		return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
	}
	return trimmed;
};

const findContactName = (phone) => {
	const normalized = normalizePhone(phone);
	const withoutDash = normalized.replace('-', '');
	const withDash = normalized.includes('-') ? normalized : `${normalized.slice(0, 3)}-${normalized.slice(3)}`;
	const match = contacts.value.find(c => c.phone === normalized || c.phone === withoutDash || c.phone === withDash);
	return match ? match.name : '';
};

const upsertThread = (thread) => {
	const index = messageThreads.value.findIndex(t => t.phoneNumber === thread.phoneNumber);
	if (index === -1) {
		messageThreads.value.unshift(thread);
	} else {
		messageThreads.value[index] = { ...messageThreads.value[index], ...thread };
		messageThreads.value.unshift(messageThreads.value.splice(index, 1)[0]);
	}
};

// Client event handlers for contacts
if (typeof mp !== 'undefined') {
	// Load phone settings on init
	mp.events.add('phone:settings:receive', (settingsJson) => {
		try {
			const settings = JSON.parse(settingsJson);
			phoneData.value.phoneNumber = settings.phoneNumber || '';
			phoneData.value.brightness = settings.brightness;
			phoneData.value.volume = settings.volume;
			phoneData.value.scale = settings.scale || 100;
			phoneData.value.isSilent = settings.isSilent;
			phoneData.value.background = settings.background;
			phoneData.value.installedApps = Array.isArray(settings.installedApps) ? settings.installedApps : [];
		} catch (e) {
			console.error('[PHONE UI] Error parsing settings:', e);
		}
	});

	// Set wallpaper
	mp.events.add('phone:settings:setWallpaper', (photoUrl) => {
		phoneData.value.background = photoUrl;
		console.log('[PHONE UI] Wallpaper updated to:', photoUrl);
	});

	// Receive all contacts from client
	mp.events.add('phone:contacts:receiveAll', (contactsJson) => {
		try {
			const parsedContacts = JSON.parse(contactsJson);
			contacts.value = parsedContacts;
		} catch (e) {
			console.error('[PHONE UI] Error parsing contacts:', e);
		}
	});

	// Receive newly added contact
	mp.events.add('phone:contacts:receiveAdd', (contactJson) => {
		try {
			const contact = JSON.parse(contactJson);
			contacts.value.push(contact);
		} catch (e) {
			console.error('[PHONE UI] Error parsing added contact:', e);
		}
	});

	// Receive edited contact
	mp.events.add('phone:contacts:receiveEdit', (contactJson) => {
		try {
			const contact = JSON.parse(contactJson);
			const index = contacts.value.findIndex(c => c.id === contact.id);
			if (index !== -1) {
				contacts.value[index] = contact;
			}
		} catch (e) {
			console.error('[PHONE UI] Error parsing edited contact:', e);
		}
	});

	// Receive removed contact ID
	mp.events.add('phone:contacts:receiveRemove', (id) => {
		const index = contacts.value.findIndex(c => c.id === id);
		if (index !== -1) {
			contacts.value.splice(index, 1);
		}
	});

	// Messages: threads
	mp.events.add('phone:messages:receiveThreads', (threadsJson) => {
		try {
			const threads = JSON.parse(threadsJson);
			messageThreads.value = threads.map(t => ({
				...t,
				name: t.name || findContactName(t.phoneNumber),
			}));
		} catch (e) {
			console.error('[PHONE UI] Error parsing message threads:', e);
		}
	});

	// Messages: conversation
	mp.events.add('phone:messages:receiveConversation', (conversationJson) => {
		try {
			const data = JSON.parse(conversationJson);
			const phoneNumber = data.phoneNumber;
			messageConversations.value[phoneNumber] = data.messages || [];
			// reset unread for this thread
			upsertThread({
				phoneNumber,
				name: data.name || findContactName(phoneNumber),
				unread: 0,
				lastMessage: data.messages?.length ? data.messages[data.messages.length - 1].message : '',
				lastTimestamp: data.messages?.length ? data.messages[data.messages.length - 1].timestamp : new Date().toISOString(),
			});
		} catch (e) {
			console.error('[PHONE UI] Error parsing conversation:', e);
		}
	});

	// Messages: new incoming or outgoing
	mp.events.add('phone:messages:receive', (messageJson) => {
		try {
			const msg = JSON.parse(messageJson);
			const localPhone = phoneData.value.phoneNumber || '';
			const isOutgoing = msg.senderPhone === localPhone;
			const otherPhone = isOutgoing ? msg.receiverPhone : msg.senderPhone;

			if (!messageConversations.value[otherPhone]) {
				messageConversations.value[otherPhone] = [];
			}
			messageConversations.value[otherPhone].push({
				...msg,
				name: findContactName(msg.senderPhone),
			});

			const name = findContactName(otherPhone);

			// Determine notification text based on message type
			let notificationText = msg.message;
			if (msg.photoUrl) {
				notificationText = '📷 Photo';
			} else if (msg.locationData) {
				notificationText = '📍 Location';
			}

			const unreadInc = !isOutgoing && activeConversationPhone.value !== otherPhone ? 1 : 0;
			upsertThread({
				phoneNumber: otherPhone,
				name: name || '',
				lastMessage: notificationText,
				lastTimestamp: msg.timestamp,
				unread: (messageThreads.value.find(t => t.phoneNumber === otherPhone)?.unread || 0) + unreadInc,
			});

			if (!isOutgoing && activeConversationPhone.value !== otherPhone) {
				spawnNotification('messages', name || otherPhone, notificationText, otherPhone);
			}
		} catch (e) {
			console.error('[PHONE UI] Error parsing incoming message:', e);
		}
	});

	// Messages: send success (echo for sender)
	mp.events.add('phone:messages:sendSuccess', (messageJson) => {
		try {
			const msg = JSON.parse(messageJson);
			const otherPhone = msg.receiverPhone;
			if (!messageConversations.value[otherPhone]) {
				messageConversations.value[otherPhone] = [];
			}
			messageConversations.value[otherPhone].push(msg);
			upsertThread({
				phoneNumber: otherPhone,
				name: findContactName(otherPhone),
				lastMessage: msg.message,
				lastTimestamp: msg.timestamp,
				unread: 0,
			});
		} catch (e) {
			console.error('[PHONE UI] Error parsing send message:', e);
		}
	});

	// Messages errors
	mp.events.add('phone:messages:error', (message) => {
		console.error('[PHONE UI] Messages error:', message);
		spawnNotification('messages', 'Messages', message);
	});

	// Handle errors
	mp.events.add('phone:contacts:error', (message) => {
		console.error('[PHONE UI] Contact error:', message);
		// Could show a notification here
	});

	// Call Events
	mp.events.add('phone:call:incoming', (callDataJson) => {
		try {
			const data = JSON.parse(callDataJson);
			callState.value = {
				active: false,
				incoming: true,
				outgoing: false,
				status: 'ringing',
				callData: data,
			};
			playRingtone();
		} catch (e) {
			console.error('[PHONE UI] Error parsing incoming call:', e);
		}
	});

	mp.events.add('phone:call:outgoing', (callDataJson) => {
		try {
			const data = JSON.parse(callDataJson);
			callState.value = {
				active: false,
				incoming: false,
				outgoing: true,
				status: 'ringing',
				callData: data,
			};
		} catch (e) {
			console.error('[PHONE UI] Error parsing outgoing call:', e);
		}
	});

	mp.events.add('phone:call:answered', (callDataJson) => {
		try {
			const data = JSON.parse(callDataJson);
			stopRingtone();
			callState.value = {
				active: true,
				incoming: false,
				outgoing: false,
				status: 'active',
				callData: data,
			};
		} catch (e) {
			console.error('[PHONE UI] Error parsing call answered:', e);
		}
	});

	mp.events.add('phone:call:declined', () => {
		stopRingtone();
		callState.value = {
			active: false,
			incoming: false,
			outgoing: false,
			status: '',
			callData: null,
		};
		spawnNotification('phone', 'Call Declined', 'The other party declined your call');
	});

	mp.events.add('phone:call:ended', (reason) => {
		stopRingtone();
		const wasActive = callState.value.active;
		callState.value = {
			active: false,
			incoming: false,
			outgoing: false,
			status: '',
			callData: null,
		};
		if (wasActive && reason) {
			spawnNotification('phone', 'Call Ended', reason);
		}
	});

	mp.events.add('phone:call:error', (error) => {
		stopRingtone();
		callState.value = {
			active: false,
			incoming: false,
			outgoing: false,
			status: '',
			callData: null,
		};
		spawnNotification('phone', 'Call Error', error);
	});
}

// Process queue to show next notification
const processNotificationQueue = () => {
	if (notifications.value.length < MAX_VISIBLE_NOTIFICATIONS && notificationQueue.value.length > 0) {
		const nextNotification = notificationQueue.value.shift();
		notifications.value.push(nextNotification);

		// Play notification sound for queued notification
		playSound('notification');

		// Auto-remove after 5 seconds
		setTimeout(() => {
			const index = notifications.value.findIndex(n => n.id === nextNotification.id);
			if (index !== -1) {
				notifications.value.splice(index, 1);
				notificationHistory.value.unshift(nextNotification);
				processNotificationQueue();
			}
		}, 5000);
	}
};

// Spawn a new notification
const spawnNotification = (fromApp, title, description, conversationPhone = null) => {
	// Get app config for icon and color
	const app = appConfig[fromApp];
	if (!app) {
		console.error(`[Phone] Cannot spawn notification from unknown app: ${fromApp}`);
		return;
	}

	const notification = {
		id: notificationIdCounter++,
		app: fromApp,
		icon: app.icon,
		color: app.color,
		appName: app.name,
		title,
		description,
		timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
		conversationPhone: conversationPhone // Add conversation phone for messages
	};

	// Play notification sound
	playSound('notification');

	if (notifications.value.length < MAX_VISIBLE_NOTIFICATIONS) {
		notifications.value.push(notification);

		// Auto-remove after 5 seconds
		setTimeout(() => {
			const index = notifications.value.findIndex(n => n.id === notification.id);
			if (index !== -1) {
				notifications.value.splice(index, 1);
				notificationHistory.value.unshift(notification);
				processNotificationQueue();
			}
		}, 5000);
	} else {
		// Add to queue if max notifications reached
		notificationQueue.value.push(notification);
	}
};

const appConfig = {
	// Add apps here
	// Example:
	edge: {
		name: 'Browser',
		icon: 'fa-brands fa-edge',
		color: '#00A1DE',
		location: 'dock',
		pos: 1,
		component: Edge,
	},
	camera: {
		name: 'Camera',
		icon: 'fa-solid fa-camera',
		color: '#FF0000',
		location: 'dock',
		pos: 2,
		component: Camera,
	},
	phone: {
		name: 'Phone',
		icon: 'fa-solid fa-phone',
		color: '#34C759',
		location: 'dock',
		pos: 3,
		component: Phone,
	},
	messages: {
		name: 'Messages',
		icon: 'fa-solid fa-message',
		color: '#007AFF',
		location: 'dock',
		pos: 4,
		component: Messages,
	},
	appstore: {
		name: 'App Store',
		icon: 'fa-solid fa-store',
		color: '#1d4ed8',
		location: 'top',
		pos: 3,
		component: AppStore,
	},
	settings: {
		name: 'Settings',
		icon: 'fa-solid fa-gear',
		color: '#8E8E93',
		location: 'top',
		pos: 1,
		component: Settings,
	},
	gallery: {
		name: 'Gallery',
		icon: 'fa-solid fa-images',
		color: '#FF9500',
		location: 'top',
		pos: 2,
		component: Gallery,
	},
	maps: {
		name: 'Maps',
		icon: 'fa-solid fa-map',
		color: '#5AC8FA',
		location: 'top',
		pos: 4,
		component: Maps,
	},
	weather: {
		name: 'Weather',
		icon: 'fa-solid fa-cloud-sun',
		color: '#4A90E2',
		location: 'top',
		pos: 5,
		component: null,
	},
	calendar: {
		name: 'Calendar',
		icon: 'fa-solid fa-calendar',
		color: '#ff3251',
		location: 'top',
		pos: 6,
		component: Calendar,
	},
	notes: {
		name: 'Notes',
		icon: 'fa-solid fa-note-sticky',
		color: '#FFD60A',
		location: 'top',
		pos: 7,
		component: null,
	},
	contacts: {
		name: 'Contacts',
		icon: 'fa-solid fa-address-book',
		color: '#34C759',
		location: 'top',
		pos: 8,
		component: Contacts,
	},
	fotogram: {
		name: 'FotoGram',
		icon: 'fa-brands fa-instagram',
		color: '#E1306C',
		location: 'top',
		pos: 10,
		requiresInstall: true,
		component: Fotogram,
	},
	garage: {
		name: 'Garage',
		icon: 'fa-solid fa-warehouse',
		color: '#111827',
		location: 'top',
		pos: 11,
		component: Garage,
	},
	emergency: {
		name: 'Emergency',
		icon: 'fa-solid fa-triangle-exclamation',
		color: '#dc2626',
		location: 'top',
		pos: 16,
		component: Emergency,
	},
	vaymo: {
		name: 'Vaymo',
		icon: 'fa-solid fa-taxi',
		color: '#0ea5e9',
		location: 'top',
		pos: 12,
		requiresInstall: true,
		component: Vaymo,
	},
	banking: {
		name: 'Banking',
		icon: 'fa-solid fa-building-columns',
		color: '#1F2937',
		location: 'top',
		pos: 9,
		component: Banking,
	},
	auctions: {
		name: 'Auctions',
		icon: 'fa-solid fa-gavel',
		color: '#8b5cf6',
		location: 'top',
		pos: 13,
		requiresInstall: true,
		component: Auctions,
	},
	gasstation: {
		name: 'Gas Station',
		icon: 'fa-solid fa-gas-pump',
		color: '#ff3251',
		location: 'top',
		pos: 14,
		requiresInstall: true,
		component: GasStationOwner,
	},
	itube: {
		name: 'iTube',
		icon: 'fa-brands fa-youtube',
		color: '#FF0000',
		location: 'top',
		pos: 15,
		requiresInstall: false,
		component: iTube,
	},

}

const isAppInstalled = (appKey) => {
	const app = appConfig[appKey];
	if (!app) return false;
	if (!app.requiresInstall) return true;
	return Array.isArray(phoneData.value.installedApps) && phoneData.value.installedApps.includes(appKey);
}

// Components that are always visible on top of apps
const alwaysShowComponents = [
	NotificationCenter,
	QuickSettings,
	StatusBar,
	NotificationsUnlocked,
	// Add more always-visible components here
]



// Manually dismiss a notification
const dismissNotification = (notificationId) => {
	const index = notifications.value.findIndex(n => n.id === notificationId);
	if (index !== -1) {
		const notification = notifications.value[index];
		notifications.value.splice(index, 1);
		notificationHistory.value.unshift(notification);
		processNotificationQueue();
	}
};

// Event listener for spawning notifications from client
if (typeof mp !== 'undefined') {
	mp.events.add('phone:spawnNotification', (app, title, description) => {
		spawnNotification(app, title, description);
	});
}

export { phoneData, appConfig, isAppInstalled, alwaysShowComponents, notifications, notificationHistory, spawnNotification, dismissNotification, contacts, messageThreads, messageConversations, activeConversationPhone, playSound, audioMap, playRingtone, stopRingtone, stopAllAudio, callState, IncomingCall, CallScreen }
