<template>
	<div
		class="fixed top-0 left-0 w-screen h-screen z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-sm">
		<!-- Main Container -->
		<div class="relative flex flex-col items-center justify-center max-w-2xl w-full px-8">
			<!-- Discord Logo with Glow -->
			<div class="mb-8 relative">
				<div class="absolute inset-0 blur-3xl bg-[#5865F2] opacity-40 rounded-full"></div>
				<div class="relative bg-[#5865F2] p-8 rounded-3xl shadow-2xl">
					<svg class="w-24 h-24 text-white" viewBox="0 0 127.14 96.36" fill="currentColor">
						<path
							d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
					</svg>
				</div>
			</div>

			<!-- Title -->
			<h1 class="text-white font-montserrat font-extrabold text-4xl uppercase mb-3 text-center">
				Discord Verification
			</h1>

			<!-- Subtitle -->
		<p class="text-white/70 font-montserrat text-center text-sm mb-4 max-w-md">
			Pentru a juca pe server, trebuie să fii membru al serverului nostru Discord.
		</p>

		<!-- Discord Invite Link -->
		<div class="mb-6 bg-black/40 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3 max-w-md w-full">
			<i class="fab fa-discord text-[#5865F2] text-2xl"></i>
			<div class="flex-1">
				<p class="text-white/50 font-montserrat text-xs uppercase mb-0.5">Server Discord</p>
				<a :href="discordInviteLink" target="_blank"
					class="text-[#5865F2] font-montserrat font-semibold text-sm hover:underline">
					{{ discordInviteLink }}
				</a>
			</div>
			<button @click="copyInviteLink"
				class="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-white/70 hover:text-white transition-all">
				<i :class="copied ? 'fas fa-check' : 'fas fa-copy'"></i>
			</button>
		</div>
			<!-- Verification Code Display -->
			<div v-if="verificationCode"
				class="mb-6 bg-gradient-to-br from-[#5865F2]/20 to-[#5865F2]/10 border-2 border-[#5865F2] rounded-xl p-6 backdrop-blur-md">
				<div class="flex flex-col items-center gap-3">
					<p class="text-white/70 font-montserrat text-sm text-center">Codul tău de verificare:</p>
					<div class="flex items-center gap-3">
						<div class="bg-black/40 px-6 py-3 rounded-lg border border-white/20">
							<span class="text-white font-mono font-bold text-3xl tracking-wider">{{ verificationCode }}</span>
						</div>
						<button @click="copyCode"
							class="px-4 py-3 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all">
							<i :class="codeCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
						</button>
					</div>
					<p class="text-white/50 font-montserrat text-xs text-center max-w-md">
						Folosește comanda <span class="text-[#5865F2] font-semibold">/verify {{ verificationCode }}</span> pe
						Discord
					</p>
				</div>
			</div>

			<!-- Status Card -->
			<div
				class="w-full bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-xl p-6 mb-6 backdrop-blur-md">
				<!-- Connected Status -->
				<div v-if="isConnected" class="flex items-center justify-between">
					<div class="flex items-center gap-3">
						<div class="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
							<i class="fas fa-check text-green-500 text-xl"></i>
						</div>
						<div>
							<p class="text-white font-montserrat font-bold text-lg">{{ discordUsername }}</p>
							<p class="text-white/50 font-montserrat text-sm">Conectat cu succes</p>
						</div>
					</div>
					<div class="animate-pulse">
						<div class="w-3 h-3 rounded-full bg-green-500"></div>
					</div>
				</div>

				<!-- Not Connected Status -->
				<div v-else class="flex items-center justify-between">
					<div class="flex items-center gap-3">
						<div class="w-12 h-12 rounded-full bg-[#ff3251]/20 flex items-center justify-center">
							<i class="fas fa-exclamation text-[#ff3251] text-xl"></i>
						</div>
						<div>
							<p class="text-white font-montserrat font-bold text-lg">Nu ești conectat</p>
							<p class="text-white/50 font-montserrat text-sm">{{ statusMessage }}</p>
						</div>
					</div>
					<div v-if="isVerifying" class="animate-spin">
						<i class="fas fa-spinner text-white/50 text-xl"></i>
					</div>
				</div>
			</div>

			<!-- Instructions -->
			<div class="w-full bg-black/40 border border-white/10 rounded-xl p-6 mb-6">
				<div class="flex items-start gap-4 mb-4">
					<div
						class="w-8 h-8 rounded-full bg-[#5865F2]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
						<span class="text-[#5865F2] font-montserrat font-bold text-sm">1</span>
					</div>
					<div>
						<p class="text-white font-montserrat font-semibold text-sm mb-1">Alătură-te serverului Discord
						</p>
						<p class="text-white/60 font-montserrat text-xs">Dă click pe butonul de mai jos pentru a intra
							pe serverul nostru oficial.</p>
					</div>
				</div>

				<div class="flex items-start gap-4 mb-4">
					<div
						class="w-8 h-8 rounded-full bg-[#5865F2]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
						<span class="text-[#5865F2] font-montserrat font-bold text-sm">2</span>
					</div>
					<div>
						<p class="text-white font-montserrat font-semibold text-sm mb-1">Verifică-te automat</p>
						<p class="text-white/60 font-montserrat text-xs">După ce te-ai alăturat, apasă butonul
							"Verifică" pentru a-ți valida contul.</p>
					</div>
				</div>

				<div class="flex items-start gap-4">
					<div
						class="w-8 h-8 rounded-full bg-[#5865F2]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
						<span class="text-[#5865F2] font-montserrat font-bold text-sm">3</span>
					</div>
					<div>
						<p class="text-white font-montserrat font-semibold text-sm mb-1">Începe să joci</p>
						<p class="text-white/60 font-montserrat text-xs">Odată verificat, vei putea intra pe server și
							juca!</p>
					</div>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="w-full flex flex-col gap-3">
				<!-- Verify Button -->
				<button @click="verifyDiscord" :disabled="isVerifying"
					:class="[
						'w-full px-8 py-4 font-montserrat font-extrabold text-white rounded-lg transition-all duration-300 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98]',
						isVerifying
							? 'bg-white/10 cursor-not-allowed'
							: 'bg-gradient-to-r from-[#ff3251] to-[#cf1935] hover:from-[#cf1935] hover:to-[#ff3251] border-t-2 border-t-[#ff5270]'
					]">
					<i :class="[
						'fas text-xl',
						isVerifying ? 'fa-spinner animate-spin' : 'fa-shield-check'
					]"></i>
					<span class="uppercase">{{ isVerifying ? 'Se verifică...' : 'Verifică Discord' }}</span>
				</button>
			</div>

			<!-- Footer Info -->
			<div class="mt-6 flex items-center gap-2 text-white/40 font-montserrat text-xs">
				<i class="fas fa-info-circle"></i>
				<p>Verificarea este necesară pentru securitatea serverului</p>
			</div>
		</div>

		<!-- Background Decoration -->
		<div class="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
			<!-- Animated Circles -->
			<div class="absolute top-20 left-20 w-64 h-64 bg-[#5865F2]/10 rounded-full blur-3xl animate-pulse"></div>
			<div class="absolute bottom-20 right-20 w-96 h-96 bg-[#ff3251]/10 rounded-full blur-3xl animate-pulse"
				style="animation-delay: 1s;"></div>
			<div class="absolute top-1/2 left-1/2 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
				style="animation-delay: 0.5s;"></div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps<{
	openNonce?: number;
}>();

const emit = defineEmits(['request-close']);

// State
const isConnected = ref(false);
const isVerifying = ref(false);
const discordUsername = ref('');
const statusMessage = ref('Așteptăm verificarea...');
const verificationCode = ref('');
const copied = ref(false);
const codeCopied = ref(false);
const mp = window.mp;

// Discord Server Link
const discordInviteLink = 'https://discord.gg/u2mWqQuuZp'; // Replace with your actual Discord invite

// Functions
const generateCode = (): string => {
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	let code = '';
	for (let i = 0; i < 6; i++) {
		code += characters.charAt(Math.floor(Math.random() * characters.length));
	}
	return code;
};

const copyInviteLink = () => {
	navigator.clipboard.writeText(discordInviteLink);
	copied.value = true;
	setTimeout(() => (copied.value = false), 2000);
};

const copyCode = () => {
	navigator.clipboard.writeText(verificationCode.value);
	codeCopied.value = true;
	setTimeout(() => (codeCopied.value = false), 2000);
};

const verifyDiscord = async () => {
	if (isVerifying.value) return;

	isVerifying.value = true;
	statusMessage.value = 'Se generează cod...';

	// Generate verification code
	const code = generateCode();
	verificationCode.value = code;

	// Send to client-side which will forward to server
	if (mp) {
		mp.trigger('client:discord:startVerification', code);
	}

	statusMessage.value = 'Așteptăm verificarea pe Discord...';
};

// Event Handlers from Server

//@ts-nocheck
const handleVerificationResult = (result: string) => {
    result = JSON.parse(result);
	isVerifying.value = false;
    //@ts-ignore
	if (result.success) {
		isConnected.value = true;
    //@ts-ignore
		discordUsername.value = result.username || 'Discord User';
		statusMessage.value = 'Verificat cu succes!';

		// Close after 2 seconds
		setTimeout(() => {
			emit('request-close');
			if (mp) {
				mp.trigger('discord:verificationComplete');
			}
		}, 2000);
	} else {
    //@ts-ignore
		statusMessage.value = result.message || 'Verificarea a eșuat. Încearcă din nou.';
	}
};

const resetVerificationState = () => {
	isConnected.value = false;
	isVerifying.value = false;
	discordUsername.value = '';
	verificationCode.value = '';
	codeCopied.value = false;
	copied.value = false;
	statusMessage.value = 'Așteptăm verificarea...';
};

// Mount/Unmount
onMounted(() => {
	if (mp) {
		mp.events.add('discord:verificationResult', handleVerificationResult);
	}
});

onUnmounted(() => {
	if (mp) {
		mp.events.remove('discord:verificationResult', handleVerificationResult);
	}
});

watch(
	() => props.openNonce,
	() => {
		resetVerificationState();
	},
	{ immediate: true }
);

</script>

<style scoped>
/* Custom animations */
@keyframes pulse {
	0%,
	100% {
		opacity: 0.3;
		transform: scale(1);
	}

	50% {
		opacity: 0.5;
		transform: scale(1.05);
	}
}

/* Smooth transitions */
button {
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

button:active {
	transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Glow effect on hover */
button:hover {
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}
</style>
