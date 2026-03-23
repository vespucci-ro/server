<template>
	<div v-if="visible"
		class="relative w-screen h-screen overflow-hidden flex items-center justify-center font-montserrat select-none">
		<div class="absolute inset-0 z-0">
			<img :src="'/bgauth.webp'" class="w-full h-full object-cover brightness-[0.18] saturate-50"
				alt="Background" />
			<div class="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,rgba(0,0,0,0.88)_100%)]">
			</div>
		</div>

		<div class="absolute left-0 top-0 h-full w-20 bg-gradient-to-r from-black/45 to-transparent overflow-hidden">
			<div
				class="absolute left-1/2 top-1/2 w-[100vh] h-16 -translate-x-1/2 -translate-y-1/2 -rotate-90 origin-center">
				<div class="h-full w-full flex items-center justify-center gap-10 opacity-20">
					<span v-for="i in 4" :key="`auth-l-${i}`"
						class="text-white font-extrabold tracking-widest">AUTH</span>
				</div>
			</div>
		</div>

		<div class="absolute right-0 top-0 h-full w-20 bg-gradient-to-l from-black/45 to-transparent overflow-hidden">
			<div
				class="absolute left-1/2 top-1/2 w-[100vh] h-16 -translate-x-1/2 -translate-y-1/2 rotate-90 origin-center">
				<div class="h-full w-full flex items-center justify-center gap-10 opacity-20">
					<span v-for="i in 4" :key="`auth-r-${i}`"
						class="text-white font-extrabold tracking-widest">AUTH</span>
				</div>
			</div>
		</div>

		<div v-if="showTos"
			class="relative z-20 w-full max-w-2xl h-[86vh] bg-black/75 border border-[#ff3251]/35 backdrop-blur-xl rounded-2xl shadow-[0_0_40px_rgba(255,50,81,0.18)] p-7 flex flex-col gap-5 animate-fade-in">
			<div class="shrink-0 flex flex-col items-center gap-2">
				<h1 class="text-2xl font-extrabold text-white tracking-[0.2em] uppercase">Termeni si Conditii</h1>
				<div class="flex items-center gap-2">
					<div class="w-10 h-[2px] bg-[#ff3251]/60"></div>
					<i class="fa-solid fa-file-contract text-[#ff3251] text-lg"></i>
					<div class="w-10 h-[2px] bg-[#ff3251]/60"></div>
				</div>
				<span class="text-white/50 text-[11px] uppercase tracking-widest text-center">Citeste regulamentul si
					confirma acordul pentru a continua.</span>
			</div>

			<div class="flex-1 overflow-y-auto pr-4 text-white/80 text-sm leading-relaxed flex flex-col gap-4 custom-scrollbar"
				@scroll="handleTosScroll">
				<p class="text-white/45 text-[11px] uppercase tracking-widest font-bold">Ultima actualizare: Azi</p>

				<h3 class="text-[#ff3251] font-bold text-lg">1. Introducere</h3>
				<p>
					Bun venit pe serverul nostru de Roleplay. Prin accesarea si utilizarea serviciilor noastre, esti de
					acord sa respecti acesti
					Termeni si Conditii, precum si Regulamentul Serverului.
				</p>

				<h3 class="text-[#ff3251] font-bold text-lg">2. Prelucrarea Datelor (GDPR)</h3>
				<p>Pentru a asigura o experienta de joc sigura si corecta, colectam si procesam urmatoarele date:</p>
				<ul class="list-disc list-inside pl-2 text-white/70 space-y-1">
					<li>Nume de utilizator si adresa de email (pentru autentificare).</li>
					<li>Adresa IP (pentru securitate si prevenirea fraudelor).</li>
					<li>Identificatori Hardware (HWID) (pentru ban-uri si securitate).</li>
					<li>Log-uri de activitate in joc (chat, tranzactii, interactiuni).</li>
				</ul>
				<p>Aceste date sunt stocate in siguranta si nu sunt partajate cu terti, decat in cazul unor obligatii
					legale.</p>

				<h3 class="text-[#ff3251] font-bold text-lg">3. Regulament Roleplay (Rezumat)</h3>
				<p>Jocul pe acest server necesita respectarea standardelor de Roleplay:</p>
				<ul class="list-disc list-inside pl-2 text-white/70 space-y-1">
					<li><strong>Powergaming (PG):</strong> Interzis. Nu forta actiuni asupra altor jucatori fara
						posibilitatea de replica.</li>
					<li><strong>Metagaming (MG):</strong> Interzis. Nu folosi informatii OOC in scopuri IC.</li>
					<li><strong>Deathmatch (DM):</strong> Atacarea altor jucatori fara un motiv IC valid este interzisa.
					</li>
					<li><strong>Respect:</strong> Pastreaza un limbaj decent si respectuos fata de ceilalti membri ai
						comunitatii.</li>
				</ul>

				<h3 class="text-[#ff3251] font-bold text-lg">4. Sanctiuni</h3>
				<p>
					Incalcarea regulamentului poate duce la sanctiuni temporare sau permanente (ban), fara drept de
					rambursare pentru donatii sau
					bunuri virtuale.
				</p>

				<h3 class="text-[#ff3251] font-bold text-lg">5. Acordul Utilizatorului</h3>
				<p>
					Prin apasarea butonului ACCEPTA, confirmi ca ai peste 16 ani (sau varsta legala pentru consimtamant
					digital in tara ta) si ca ai
					citit, inteles si acceptat integral acesti termeni.
				</p>
				<p class="text-center text-white/30 text-xs italic mt-2">Scroll pana jos pentru a activa butonul de
					acceptare.</p>
				<div ref="tosBottomTrigger" class="h-1 w-full"></div>
			</div>

			<div class="shrink-0 pt-4 border-t border-white/10">
				<button type="button" @click="acceptTos" :disabled="!hasScrolledToBottom"
					class="w-full h-12 bg-[#ff3251] hover:bg-[#ff3f5b] disabled:bg-zinc-800 disabled:text-white/20 disabled:cursor-not-allowed text-white font-bold text-xs tracking-[0.25em] uppercase rounded-lg shadow-[0_0_18px_rgba(255,50,81,0.35)] hover:shadow-[0_0_28px_rgba(255,50,81,0.55)] disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2">
					<span>Accepta si Continua</span>
					<i class="fa-solid fa-check"></i>
				</button>
			</div>
		</div>

		<div v-else
			class="relative z-20 w-full max-w-[430px] bg-black/75 border border-[#ff3251]/35 backdrop-blur-xl rounded-2xl shadow-[0_0_40px_rgba(255,50,81,0.18)] overflow-hidden animate-fade-in">
			<div class="h-1 w-full bg-gradient-to-r from-transparent via-[#ff3251] to-transparent"></div>

			<div class="p-7 flex flex-col gap-6">
				<div class="flex flex-col items-center gap-2">
					<h1 class="text-3xl font-extrabold text-white tracking-[0.16em] uppercase">{{ isLogin ? 'Conectare'
						: 'Inregistrare' }}</h1>
					<div class="flex items-center gap-2">
						<div class="w-8 h-[2px] bg-[#ff3251]/65"></div>
						<i class="fa-solid fa-fingerprint text-[#ff3251] text-xl"></i>
						<div class="w-8 h-[2px] bg-[#ff3251]/65"></div>
					</div>
					<span class="text-white/45 text-[11px] tracking-widest uppercase text-center">
						{{ isLogin ? 'Autentifica-te pentru a intra pe server' : 'Creeaza contul tau de acces' }}
					</span>
				</div>

				<div class="grid grid-cols-2 gap-2 bg-white/5 p-1 rounded-lg border border-white/10">
					<button type="button" @click="isLogin = true"
						class="h-9 text-[11px] font-bold uppercase tracking-widest rounded transition-colors"
						:class="isLogin ? 'bg-[#ff3251] text-white' : 'text-white/60 hover:text-white hover:bg-white/5'">
						Login
					</button>
					<button type="button" @click="isLogin = false"
						class="h-9 text-[11px] font-bold uppercase tracking-widest rounded transition-colors"
						:class="!isLogin ? 'bg-[#ff3251] text-white' : 'text-white/60 hover:text-white hover:bg-white/5'">
						Register
					</button>
				</div>

				<form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
					<div class="flex flex-col gap-2">
						<label class="text-white/50 text-[11px] font-bold uppercase tracking-wider ml-1">Nume de
							utilizator</label>
						<div
							class="relative flex items-center h-11 bg-black/45 border border-white/10 rounded-lg overflow-hidden">
							<div
								class="w-10 h-full flex items-center justify-center bg-white/5 border-r border-white/10">
								<i class="fa-solid fa-user text-white/35 text-sm"></i>
							</div>
							<input v-model="username" type="text" name="username" autocomplete="username"
								placeholder="Introduce numele..."
								class="w-full h-full bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium opacity-50 cursor-not-allowed"
								readonly required />
						</div>
					</div>

					<div class="flex flex-col gap-2">
						<label class="text-white/50 text-[11px] font-bold uppercase tracking-wider ml-1">Parola</label>
						<div
							class="relative flex items-center h-11 bg-black/45 border border-white/10 rounded-lg overflow-hidden">
							<div
								class="w-10 h-full flex items-center justify-center bg-white/5 border-r border-white/10">
								<i class="fa-solid fa-lock text-white/35 text-sm"></i>
							</div>
							<input v-model="password" :type="showPassword ? 'text' : 'password'" name="password"
								autocomplete="current-password" placeholder="Introduce parola..."
								class="w-full h-full bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium"
								required />
							<button type="button" @click="showPassword = !showPassword"
								class="w-10 h-full flex items-center justify-center text-white/35 hover:text-white transition-colors">
								<i class="fa-solid" :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
							</button>
						</div>
					</div>

					<div v-if="isLogin" class="flex items-center gap-2 px-1 mt-0.5">
						<div class="w-4 h-4 rounded border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
							:class="rememberMe ? 'bg-[#ff3251] border-[#ff3251]' : 'bg-black/40 hover:border-white/40'"
							@click="rememberMe = !rememberMe">
							<i v-if="rememberMe" class="fa-solid fa-check text-[10px] text-white"></i>
						</div>
						<span
							class="text-white/55 text-[11px] font-bold uppercase tracking-wider cursor-pointer hover:text-white"
							@click="rememberMe = !rememberMe">Tine-ma minte</span>
					</div>

					<div v-if="!isLogin" class="flex flex-col gap-2 animate-fade-in">
						<label class="text-white/50 text-[11px] font-bold uppercase tracking-wider ml-1">Confirma
							parola</label>
						<div
							class="relative flex items-center h-11 bg-black/45 border border-white/10 rounded-lg overflow-hidden">
							<div
								class="w-10 h-full flex items-center justify-center bg-white/5 border-r border-white/10">
								<i class="fa-solid fa-shield-check text-white/35 text-sm"></i>
							</div>
							<input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'"
								name="confirm-password" autocomplete="new-password" placeholder="Repeta parola..."
								class="w-full h-full bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium"
								required />
						</div>
					</div>

					<button v-if="!discordLinked" type="button" @click="startDiscordAuth"
						class="w-full h-10 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-xs tracking-widest uppercase rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(88,101,242,0.32)] hover:shadow-[0_0_24px_rgba(88,101,242,0.5)]">
						<i class="fa-brands fa-discord text-lg"></i>
						<span>Conecteaza Discord</span>
					</button>

					<div v-else
						class="w-full h-10 bg-green-500/10 border border-green-500/25 rounded-lg flex items-center justify-center gap-2">
						<i class="fa-solid fa-check-circle text-green-500 text-base"></i>
						<span class="text-green-500 font-bold text-[11px] tracking-wider uppercase">Discord
							conectat</span>
					</div>

					<button type="submit" :disabled="!discordLinked"
						class="mt-1 w-full h-12 bg-[#ff3251] hover:bg-[#ff3f5b] disabled:bg-zinc-800 disabled:text-white/20 disabled:cursor-not-allowed text-white font-bold text-xs tracking-[0.25em] uppercase rounded-lg shadow-[0_0_18px_rgba(255,50,81,0.35)] hover:shadow-[0_0_28px_rgba(255,50,81,0.55)] disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2">
						<span>{{ isLogin ? 'Autentificare' : 'Inregistrare' }}</span>
						<i class="fa-solid fa-arrow-right"></i>
					</button>
				</form>

				<div class="flex flex-col items-center gap-2 border-t border-white/10 pt-4">
					<span class="text-white/45 text-xs">{{ isLogin ? 'Nu ai un cont?' : 'Ai deja un cont?' }}</span>
					<button type="button" @click="toggleMode"
						class="text-white/75 hover:text-[#ff3251] text-[11px] font-bold uppercase tracking-wider transition-colors border-b border-transparent hover:border-[#ff3251] pb-0.5">
						{{ isLogin ? 'Creeaza un cont acum' : 'Intoarce-te la autentificare' }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const showTos = ref(true);
const hasScrolledToBottom = ref(false);
const tosBottomTrigger = ref(null);

const isLogin = ref(true);
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const rememberMe = ref(false);
const discordLinked = ref(false);

function startDiscordAuth() {
	if (window.mp) {
		window.mp.trigger('Auth:StartDiscordAuth');
	}
}

function handleTosScroll(e) {
	const el = e.target;
	// Allow 20px tolerance
	if (el.scrollHeight - el.scrollTop <= el.clientHeight + 20) {
		hasScrolledToBottom.value = true;
	}
}

function acceptTos() {
	if (hasScrolledToBottom.value) {
		showTos.value = false;
	}
}

function toggleMode() {
	isLogin.value = !isLogin.value;
	password.value = '';
	confirmPassword.value = '';
	// Keep username for convenience
}

function handleSubmit() {
	if (!isLogin.value && password.value !== confirmPassword.value) {
		// Simple validation feedback
		if (window.mp) {
			window.mp.trigger('Client:Notify', 'Parolele nu coincid!', 'error');
		}
		return;
	}

	const eventName = isLogin.value ? 'Auth:Login' : 'Auth:Register';
	const payload = isLogin.value
		? { username: username.value, password: password.value }
		: { username: username.value, password: password.value, email: '' };

	if (window.mp) {
		if (isLogin.value) {
			window.mp.trigger('Auth:RememberState', username.value, password.value, rememberMe.value);
		}
		window.mp.trigger(eventName, JSON.stringify(payload));
	} else {
		console.log(`[Dev] Triggered ${eventName}`, payload);
	}

	if (isLogin.value) {
		if (rememberMe.value) {
			localStorage.setItem(`auth_pwd_${username.value}`, password.value);
		} else {
			localStorage.removeItem(`auth_pwd_${username.value}`);
		}
	}
}

function setRememberedPassword(savedPassword) {
	const value = String(savedPassword || '');
	if (value.length > 0) {
		password.value = value;
		rememberMe.value = true;
	} else {
		password.value = '';
		rememberMe.value = false;
	}
}

// Window Event Listeners for MP
function setVisible(state) {
	visible.value = state;
}

function setUsername(name) {
	username.value = name;
	const saved = localStorage.getItem(`auth_pwd_${name}`);
	if (saved) {
		password.value = saved;
		rememberMe.value = true;
	} else {
		password.value = '';
		rememberMe.value = false;
	}
}

function setMode(login) {
	isLogin.value = login;
	showTos.value = !login;
}

function setShowTos(state) {
	showTos.value = state;
}

function setDiscordLinked(state) {
	discordLinked.value = state;
}

onMounted(() => {
	window.authApp = { setVisible, setUsername, setMode, setShowTos, setDiscordLinked, setRememberedPassword };

	if (window.mp) {
		window.mp.events.add('Auth:SetVisible', setVisible);
		window.mp.events.add('Auth:SetUsername', setUsername);
		window.mp.events.add('Auth:SetMode', setMode);
		window.mp.events.add('Auth:SetShowTos', setShowTos);
		window.mp.events.add('Auth:SetDiscordLinked', setDiscordLinked);
		window.mp.trigger('Client:Auth:Ready');
	}

	// Check if content is short enough to not need scrolling
	setTimeout(() => {
		// Simple check: if the scrollHeight is close to clientHeight, enable button immediately
		const tosDiv = document.querySelector('.custom-scrollbar'); // Or ref
		if (tosDiv && tosDiv.scrollHeight <= tosDiv.clientHeight + 20) {
			hasScrolledToBottom.value = true;
		}
	}, 100);
});

onUnmounted(() => {
	if (window.authApp) delete window.authApp;
});
</script>

<style scoped>
.animate-fade-in {
	animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(10px);
	}

	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.custom-scrollbar::-webkit-scrollbar {
	width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
	background: rgba(0, 0, 0, 0.2);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
	background: rgba(255, 50, 81, 0.35);
	border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background: rgba(255, 50, 81, 0.55);
}
</style>
