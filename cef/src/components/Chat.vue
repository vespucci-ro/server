<template>
	<div class="fixed left-0 top-0 bg-gradient-to-r from-black/0 to-transparent h-screen w-[24vw] flex items-start p-6">
		<div class="w-full h-[36vh] bg-transparent flex flex-col relative overflow-hidden select-none">
			<div v-if="chatVisible"
				class="w-full h-[27vh] max-h-[27vh] overflow-y-scroll flex flex-col gap-2 pr-2 scrollbar-hide"
				:style="messagesContainerStyle()" ref="messagesContainer">
				<div v-for="message in messages" :key="message.id" class="w-full relative">
					<div class="w-full px-1 py block break-words rounded-r-md">
						<span v-if="message.vipTag"
							class="inline-block align-middle text-white !font-montserrat text-[10px] px-1.5 py-[1px] mr-1 uppercase tracking-wide select-none font-bold relative overflow-hidden"
							:class="message.vipColor" :style="getTagStyle(message.vipColor)">
							<span class="absolute inset-0 opacity-20" style="
									background-image: repeating-linear-gradient(
										45deg,
										transparent,
										transparent 2px,
										rgba(255, 255, 255, 0.15) 2px,
										rgba(255, 255, 255, 0.15) 4px
									);
								"></span>
							<span class="relative z-10">{{ message.vipTag }}</span>
						</span>
						<span
							class="inline-block align-middle text-white !font-montserrat text-[10px] px-1.5 py-[1px] mr-1 uppercase tracking-wide select-none font-bold relative overflow-hidden"
							:class="message.tagColor || getBadgeColor(message.type)"
							:style="getTagStyle(message.tagColor || getBadgeColor(message.type))">
							<span class="absolute inset-0 opacity-20" style="
									background-image: repeating-linear-gradient(
										45deg,
										transparent,
										transparent 2px,
										rgba(255, 255, 255, 0.15) 2px,
										rgba(255, 255, 255, 0.15) 4px
									);
								"></span>
							<span class="relative z-10">{{ message.type }}</span>
						</span>

						<span class="inline align-middle">
							<span
								class="font-bold text-white uppercase tracking-wider !font-montserrat text-sm whitespace-nowrap drop-shadow-md">
								{{ message.sender }}&nbsp;:
							</span>

							<span class="font-montserrat text-white/70 text-sm leading-tight drop-shadow-md">
								{{ message.content.replace(/^[A-Z]+:\s*/i, '') }}
							</span>
						</span>
					</div>
				</div>
			</div>

			<div v-if="inputVisible"
				class="relative mt-3 bottom-0 left-0 flex flex-row items-center justify-between w-full pl-3 pr-1 bg-black/50 py-1">
				<div class="flex flex-row w-full items-center gap-2">
					<input v-model="inputText" ref="chatInput" type="text" placeholder="Scrie un mesaj"
						class="w-full bg-transparent placeholder:text-white/30 text-xs placeholder:text-xs outline-none font-montserrat text-white tracking-widest"
						@keydown="handleInputKeydown" />
				</div>
				<div class="w-9 h-6 bg-[#ff3251] flex items-center justify-center">
					<i class="fas fa-paper-plane text-white text-xs"></i>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount, computed } from 'vue';

// --- State Management ---
const messages = ref([]);
let messageIdCounter = 0;

const chatInput = ref(null);
const messagesContainer = ref(null);
const chatVisible = ref(true);
const inputVisible = ref(false);

const inputText = ref('');
const typedMessage = ref('');
const historyIndex = ref(-1);
const messageHistory = ref([]);

const lastMessageTime = ref(0);
const SPAM_COOLDOWN_MS = 1500;

const messagesOpacity = ref(1);
let fadeTimer = null;

// --- Tag Color Configuration ---
const adminConfig = {
	0: { name: 'JUCATOR', color: 'bg-pink-400' },
	1: { name: 'TRIAL HELPER', color: 'bg-cyan-500' },
	2: { name: 'HELPER', color: 'bg-purple-500' },
	3: { name: 'MODERATOR', color: 'bg-green-500' },
	4: { name: 'SUPER MODERATOR', color: 'bg-orange-500' },
	5: { name: 'ADMIN', color: 'bg-red-500' },
	6: { name: 'OWNER', color: 'bg-red-900' },
	7: { name: 'DEV', color: 'bg-[#ff3251]' }
};

const factionColors = {
	'Politia Romana': 'bg-blue-600',
	Medici: 'bg-red-500',
	Smurd: 'bg-orange-500',
	Mecanic: 'bg-yellow-600',
	Taxi: 'bg-yellow-500',
	Mafie: 'bg-gray-800',
	Gang: 'bg-purple-700'
};

// --- Design Configuration ---
// Background styles for the message row
const message_types = {
	success: 'to-green-900/60 border-l-green-500',
	warning: 'to-yellow-900/60 border-l-yellow-500',
	normal: 'to-pink-500 !border-l-pink-500',
	announcement: 'to-purple-900/60 border-l-purple-500',
	error: 'to-red-900/60 border-l-red-500',
	ad: 'to-lime-900/60 border-l-lime-500',
	system: 'to-blue-900/60 border-l-blue-500',
	admin: 'to-red-900/60 border-l-red-500', // Added admin specific style if needed
	medical: 'to-red-500/60 border-l-red-500' // Added admin specific style if needed
};

// Specific solid colors for the BADGE itself
const badge_colors = {
	success: 'bg-green-600',
	warning: 'bg-yellow-600',
	normal: 'bg-pink-600',
	announcement: 'bg-purple-600',
	error: 'bg-red-600',
	ad: 'bg-lime-600',
	system: 'bg-blue-600',
	admin: 'bg-red-600',
	medical: 'bg-red-600'
};

function getGradientClass(type) {
	// Returns background gradient + border color
	return (message_types[type] || 'to-zinc-950/50 border-l-transparent') + ' bg-gradient-to-r from-transparent';
}

function getBadgeColor(type) {
	// Returns the solid color for the small tag
	return badge_colors[type] || 'bg-zinc-600';
}

function getTagStyle(colorClass) {
	// Extract color from class name and create subtle glow
	const colorMap = {
		'bg-lime-500': '132, 204, 22',
		'bg-lime-600': '101, 163, 13',
		'bg-green-500': '34, 197, 94',
		'bg-green-600': '22, 163, 74',
		'bg-cyan-500': '6, 182, 212',
		'bg-cyan-600': '8, 145, 178',
		'bg-blue-500': '59, 130, 246',
		'bg-blue-600': '37, 99, 235',
		'bg-purple-500': '168, 85, 247',
		'bg-purple-600': '147, 51, 234',
		'bg-pink-500': '236, 72, 153',
		'bg-pink-600': '219, 39, 119',
		'bg-red-600': '220, 38, 38',
		'bg-red-500': '239, 68, 68',
		'bg-orange-500': '249, 115, 22',
		'bg-yellow-600': '202, 138, 4',
		'bg-yellow-500': '234, 179, 8',
		'bg-gray-800': '31, 41, 55',
		'bg-gray-600': '75, 85, 99',
		'bg-purple-700': '126, 34, 206',
		'bg-indigo-600': '79, 70, 229',
		'bg-zinc-600': '82, 82, 91'
	};

	const rgb = colorMap[colorClass] || '82, 82, 91';
	return {
		boxShadow: `0 0 8px rgba(${rgb}, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)`,
		textShadow: `0 0 6px rgba(${rgb}, 0.6)`
	};
}

// --- Logic ---
function AddChatMessage(type = 'normal', text, adminLevel = 0, factionName = '', vipType = '') {
	const regex = /^(.+? \(\d+\)):\s+(.+)$/;
	const match = text.match(regex);

	let sender = '';
	let content = text;
	let displayTag = type.toUpperCase();
	let tagColor = badge_colors[type] || 'bg-zinc-600';
	let vipTag = '';
	let vipColor = '';

	// VIP tag configuration
	const vipConfig = {
		silver: { label: 'SILVER', color: 'bg-gray-400' },
		gold: { label: 'GOLD', color: 'bg-yellow-500' },
		diamond: { label: 'DIAMOND', color: 'bg-cyan-400' }
	};

	if (vipType && vipConfig[vipType]) {
		vipTag = vipConfig[vipType].label;
		vipColor = vipConfig[vipType].color;
	}

	if (match) {
		sender = match[1];
		content = match[2];
	}

	// Determine tag based on admin level or faction
	if (type === 'normal') {
		if (adminLevel > 0) {
			const config = adminConfig[adminLevel];
			if (config) {
				displayTag = config.name;
				tagColor = config.color;
			} else {
				displayTag = `ADMIN ${adminLevel}`;
				tagColor = 'bg-red-600';
			}
		} else if (factionName) {
			displayTag = factionName.toUpperCase();
			tagColor = factionColors[factionName] || 'bg-indigo-600';
		} else {
			displayTag = 'USER';
			tagColor = 'bg-gray-600';
		}
	}

	messages.value.push({
		id: messageIdCounter++,
		type: displayTag,
		sender: sender,
		content: content,
		tagColor: tagColor,
		vipTag: vipTag,
		vipColor: vipColor
	});

	if (messages.value.length > 100) messages.value.shift();
	resetFadeTimer();
	scrollToBottom();
}

function resetFadeTimer() {
	if (fadeTimer) clearTimeout(fadeTimer);
	messagesOpacity.value = 1;
	if (!inputVisible.value) {
		fadeTimer = setTimeout(() => {
			messagesOpacity.value = 0.0;
		}, 3000);
	}
}

const messagesContainerStyle = () => ({
	opacity: inputVisible.value ? 1 : messagesOpacity.value,
	transition: 'opacity 0.5s ease-in-out'
});

// Custom scrollbar styles

function scrollToBottom() {
	nextTick(() => {
		const container = messagesContainer.value;
		if (container) {
			container.scrollTop = container.scrollHeight;
		}
	});
}

function showHistoryMessage(index) {
	if (index >= 0 && index < messageHistory.value.length) {
		inputText.value = messageHistory.value[index];
	} else if (index === -1) {
		inputText.value = typedMessage.value;
	}
}

function handleInputKeydown(e) {
	if (e.key === 'ArrowUp') {
		e.preventDefault();
		if (historyIndex.value === -1) typedMessage.value = inputText.value;
		if (historyIndex.value < messageHistory.value.length - 1) {
			historyIndex.value++;
			showHistoryMessage(historyIndex.value);
		}
	} else if (e.key === 'ArrowDown') {
		e.preventDefault();
		if (historyIndex.value > -1) {
			historyIndex.value--;
			showHistoryMessage(historyIndex.value);
		}
	}
}

const handleChatOpen = async () => {
	chatVisible.value = true;
	inputVisible.value = true;
	inputText.value = '';
	typedMessage.value = '';
	historyIndex.value = -1;
	resetFadeTimer();
	await nextTick();
	chatInput.value?.focus();
	scrollToBottom();
};

const handleChatAddMessage = (text, type = 'normal') => {
	AddChatMessage(type, text);
};

const handleChatAddMessageWithMeta = (text, type = 'normal', adminLevel = 0, factionName = '', vipType = '') => {
	AddChatMessage(type, text, adminLevel, factionName, vipType);
};

const handleChatClear = () => {
	messages.value = [];
};

const handleChatToggle = (visible) => {
	chatVisible.value = visible;
};

// --- NUI Events ---
function handleKeydown(e) {
	if (e.key === 'Enter') {
		if (!inputVisible.value) {
		} else {
			const text = inputText.value.trim();
			if (text !== '') {
				const isCommand = text.startsWith('/');
				const now = Date.now();
				if (!isCommand && now - lastMessageTime.value < SPAM_COOLDOWN_MS) {
					AddChatMessage('error', 'Asteapta putin înainte de a trimite un alt mesaj.');
				} else {
					messageHistory.value.unshift(text);
					if (messageHistory.value.length > 50) messageHistory.value.pop();
					if (window.mp) mp.events.call('Chat:SendMessage', text);
					if (!isCommand) {
						lastMessageTime.value = now;
					}
				}
			}
			closeInput();
		}
	}

	if (e.key === 'Escape' && inputVisible.value) {
		closeInput();
	}
}

function closeInput() {
	inputVisible.value = false;
	inputText.value = '';
	typedMessage.value = '';
	historyIndex.value = -1;
	if (window.mp) {
		mp.events.call('NUI:ToggleFocus', false);
		mp.events.call('Client:Chat:Close');
	}
	resetFadeTimer();
	scrollToBottom();
}

onMounted(() => {
	document.addEventListener('keydown', handleKeydown);
	if (window.mp) {
		mp.events.add('Chat:Open', handleChatOpen);
		mp.events.add('Chat:AddMessage', handleChatAddMessage);
		mp.events.add('Chat:AddMessageWithMeta', handleChatAddMessageWithMeta);
		mp.events.add('Chat:Clear', handleChatClear);
		mp.events.add('Chat:Toggle', handleChatToggle);
	}
});

onBeforeUnmount(() => {
	document.removeEventListener('keydown', handleKeydown);
	if (window.mp) {
		mp.events.remove('Chat:Open', handleChatOpen);
		mp.events.remove('Chat:AddMessage', handleChatAddMessage);
		mp.events.remove('Chat:AddMessageWithMeta', handleChatAddMessageWithMeta);
		mp.events.remove('Chat:Clear', handleChatClear);
		mp.events.remove('Chat:Toggle', handleChatToggle);
	}
	if (fadeTimer) clearTimeout(fadeTimer);
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
	display: none;
}

.scrollbar-hide {
	-ms-overflow-style: none;
	scrollbar-width: none;
}

.font-agencyfb {
	font-family: 'Agency FB', sans-serif;
}

.font-montserrat {
	font-family: 'Gilroy-Regular', sans-serif;
}
</style>
