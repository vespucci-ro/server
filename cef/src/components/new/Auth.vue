<template>
	<div v-if="visible" class="relative w-screen h-screen overflow-hidden flex items-center justify-center font-montserrat select-none">
		<!-- Background Layer -->
		<div class="absolute inset-0 z-0">
			<img :src="'/bgauth.webp'" class="w-full h-full object-cover saturate-10 brightness-[0.2]" alt="Background" />
		</div>

		<!-- Film Noise Overlay -->

		<!-- Vignette -->
		<div class="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

		<!-- TOS Container -->
		<div
			v-if="showTos"
			class="relative z-20 w-full max-w-2xl h-[85vh] bg-zinc-950/80 border border-white/10 backdrop-blur-xl p-8 rounded-2xl shadow-2xl flex flex-col gap-6 animate-fade-in"
		>
			<div class="flex flex-col items-center gap-2 shrink-0">
				<h1 class="text-2xl font-bold text-white tracking-widest uppercase drop-shadow-lg">Termeni si Conditii</h1>
				<div class="flex flex-row items-center gap-2">
					<div class="w-8 h-[2px] bg-pink-500/50 rounded-full"></div>
					<i class="fa-solid fa-file-contract text-pink-500 text-xl"></i>
					<div class="w-8 h-[2px] bg-pink-500/50 rounded-full"></div>
				</div>
				<span class="text-white/40 text-xs font-medium tracking-wide uppercase text-center mt-1">
					Te rugam sa citesti si sa accepti regulamentul inainte de a continua.
				</span>
			</div>

			<div
				class="flex-1 overflow-y-auto pr-4 text-white/80 text-sm font-medium leading-relaxed flex flex-col gap-4 custom-scrollbar"
				@scroll="handleTosScroll"
			>
				<p class="text-white/60 text-xs uppercase tracking-wider font-bold mb-2">Ultima actualizare: Azi</p>

				<h3 class="text-pink-400 font-bold text-lg">1. Introducere</h3>
				<p>
					Bun venit pe serverul nostru de Roleplay. Prin accesarea si utilizarea serviciilor noastre, esti de acord sa respecti acesti
					Termeni si Conditii, precum si Regulamentul Serverului.
				</p>

				<h3 class="text-pink-400 font-bold text-lg">2. Prelucrarea Datelor (GDPR)</h3>
				<p>Pentru a asigura o experienta de joc sigura si corecta, colectam si procesam urmatoarele date:</p>
				<ul class="list-disc list-inside pl-2 text-white/70 space-y-1">
					<li>Nume de utilizator si adresa de email (pentru autentificare).</li>
					<li>Adresa IP (pentru securitate si prevenirea fraudelor).</li>
					<li>Identificatori Hardware (HWID) (pentru ban-uri si securitate).</li>
					<li>Log-uri de activitate in joc (chat, tranzactii, interactiuni).</li>
				</ul>
				<p>Aceste date sunt stocate in siguranta si nu sunt partajate cu terti, decat in cazul unor obligatii legale.</p>

				<h3 class="text-pink-400 font-bold text-lg">3. Regulament Roleplay (Rezumat)</h3>
				<p>Jocul pe acest server necesita respectarea standardelor de Roleplay:</p>
				<ul class="list-disc list-inside pl-2 text-white/70 space-y-1">
					<li><strong>Powergaming (PG):</strong> Interzis. Nu forta actiuni asupra altor jucatori fara posibilitatea de replica.</li>
					<li><strong>Metagaming (MG):</strong> Interzis. Nu folosi informatii OOC in scopuri IC.</li>
					<li><strong>Deathmatch (DM):</strong> Atacarea altor jucatori fara un motiv IC valid este interzisa.</li>
					<li><strong>Respect:</strong> Pastreaza un limbaj decent si respectuos fata de ceilalti membri ai comunitatii.</li>
				</ul>

				<h3 class="text-pink-400 font-bold text-lg">4. Sanctiuni</h3>
				<p>
					Incalcarea regulamentului poate duce la sanctiuni temporare sau permanente (ban), fara drept de rambursare pentru donatii sau
					bunuri virtuale.
				</p>

				<h3 class="text-pink-400 font-bold text-lg">5. Acordul Utilizatorului</h3>
				<p>
					Prin apasarea butonului "ACCEPTA", confirmi ca ai peste 16 ani (sau varsta legala pentru consimtamant digital in tara ta) si ca ai
					citit, inteles si acceptat integral acesti termeni.
				</p>
				<br />
				<br />
				<p class="text-center text-white/30 text-xs italic">Scroll pana jos pentru a activa butonul de acceptare.</p>
				<div ref="tosBottomTrigger" class="h-1 w-full"></div>
			</div>

			<div class="flex flex-col gap-4 shrink-0 pt-4 border-t border-white/10">
				<button
					type="button"
					@click="acceptTos"
					:disabled="!hasScrolledToBottom"
					class="w-full h-12 bg-pink-600 hover:bg-pink-500 disabled:bg-zinc-800 disabled:text-white/20 disabled:cursor-not-allowed text-white font-bold text-sm tracking-widest uppercase rounded-lg shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.5)] disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2 group"
				>
					<span>Accepta si Continua</span>
					<i class="fa-solid fa-check group-hover:scale-110 transition-transform duration-300"></i>
				</button>
			</div>
		</div>

		<!-- Auth Container -->
		<div
			v-else
			class="relative z-20 w-full max-w-[420px] bg-zinc-950/80 border border-white/10 backdrop-blur-xl p-8 rounded-2xl shadow-2xl flex flex-col gap-8 animate-fade-in"
		>
			<!-- Header -->
			<div class="flex flex-col items-center gap-2">
				<h1 class="text-3xl font-bold text-white tracking-widest uppercase drop-shadow-lg">
					{{ isLogin ? 'BINE AI VENIT' : 'INREGISTRARE' }}
				</h1>
				<div class="flex flex-row items-center gap-2">
					<div class="w-8 h-[2px] bg-pink-500/50 rounded-full"></div>
					<i class="fa-solid fa-fingerprint text-pink-500 text-xl"></i>
					<div class="w-8 h-[2px] bg-pink-500/50 rounded-full"></div>
				</div>
				<span class="text-white/40 text-xs font-medium tracking-wide uppercase text-center mt-1">
					{{ isLogin ? 'Autentifica-te pentru a continua' : 'Creeaza un cont nou pentru a incepe' }}
				</span>
			</div>

			<!-- Form -->
			<form @submit.prevent="handleSubmit" class="flex flex-col gap-5">
				<!-- Username Input -->
				<div class="flex flex-col gap-2 group">
					<label class="text-white/50 text-xs font-bold uppercase tracking-wider ml-1 group-focus-within:text-pink-400 transition-colors">
						Nume de utilizator
					</label>
					<div
						class="relative flex items-center bg-black/40 border border-white/10 rounded-lg overflow-hidden group-focus-within:border-pink-500/50 transition-colors duration-300"
					>
						<div class="w-10 h-10 flex items-center justify-center bg-white/5 border-r border-white/10">
							<i class="fa-solid fa-user text-white/30 text-sm group-focus-within:text-white transition-colors"></i>
						</div>
						<input
							v-model="username"
							type="text"
							name="username"
							autocomplete="username"
							placeholder="Introduce numele..."
							class="w-full h-10 bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium opacity-50 cursor-not-allowed"
							readonly
							required
						/>
					</div>
				</div>

				<!-- Password Input -->
				<div class="flex flex-col gap-2 group">
					<label class="text-white/50 text-xs font-bold uppercase tracking-wider ml-1 group-focus-within:text-pink-400 transition-colors">
						Parola
					</label>
					<div
						class="relative flex items-center bg-black/40 border border-white/10 rounded-lg overflow-hidden group-focus-within:border-pink-500/50 transition-colors duration-300"
					>
						<div class="w-10 h-10 flex items-center justify-center bg-white/5 border-r border-white/10">
							<i class="fa-solid fa-lock text-white/30 text-sm group-focus-within:text-white transition-colors"></i>
						</div>
						<input
							v-model="password"
							:type="showPassword ? 'text' : 'password'"
							name="password"
							autocomplete="current-password"
							placeholder="Introduce parola..."
							class="w-full h-10 bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium"
							required
						/>
						<button
							type="button"
							@click="showPassword = !showPassword"
							class="w-10 h-full flex items-center justify-center text-white/30 hover:text-white transition-colors"
						>
							<i class="fa-solid" :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
						</button>
					</div>
				</div>

				<!-- Remember Me (Login Only) -->
				<div v-if="isLogin" class="flex items-center gap-2 px-1">
					<div
						class="w-4 h-4 rounded border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
						:class="rememberMe ? 'bg-pink-500 border-pink-500' : 'bg-black/40 hover:border-white/40'"
						@click="rememberMe = !rememberMe"
					>
						<i v-if="rememberMe" class="fa-solid fa-check text-[10px] text-white"></i>
					</div>
					<span
						class="text-white/50 text-xs font-bold uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
						@click="rememberMe = !rememberMe"
					>
						Tine-ma minte
					</span>
				</div>

				<!-- Confirm Password (Register Only) -->
				<template v-if="!isLogin">
					<div class="flex flex-col gap-2 group animate-fade-in">
						<label
							class="text-white/50 text-xs font-bold uppercase tracking-wider ml-1 group-focus-within:text-pink-400 transition-colors"
						>
							Confirma Parola
						</label>
						<div
							class="relative flex items-center bg-black/40 border border-white/10 rounded-lg overflow-hidden group-focus-within:border-pink-500/50 transition-colors duration-300"
						>
							<div class="w-10 h-10 flex items-center justify-center bg-white/5 border-r border-white/10">
								<i class="fa-solid fa-shield-check text-white/30 text-sm group-focus-within:text-white transition-colors"></i>
							</div>
							<input
								v-model="confirmPassword"
								:type="showPassword ? 'text' : 'password'"
								name="confirm-password"
								autocomplete="new-password"
								placeholder="Repeta parola..."
								class="w-full h-10 bg-transparent text-white text-sm px-3 outline-none placeholder:text-white/20 font-medium"
								required
							/>
						</div>
					</div>
				</template>

				<!-- Discord Link Button -->
				<button
					v-if="!discordLinked"
					type="button"
					@click="startDiscordAuth"
					class="w-full h-10 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-sm tracking-widest uppercase rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group mb-1 shadow-[0_0_15px_rgba(88,101,242,0.3)] hover:shadow-[0_0_25px_rgba(88,101,242,0.5)]"
				>
					<i class="fa-brands fa-discord text-xl"></i>
					<span>Conecteaza Discord</span>
				</button>

				<div v-else class="w-full h-10 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center justify-center gap-2 mb-1">
					<i class="fa-solid fa-check-circle text-green-500 text-lg"></i>
					<span class="text-green-500 font-bold text-xs tracking-wider uppercase">Discord Conectat</span>
				</div>

				<!-- Submit Button -->
				<button
					type="submit"
					:disabled="!discordLinked"
					class="mt-2 w-full h-12 bg-pink-600 hover:bg-pink-500 disabled:bg-zinc-800 disabled:text-white/20 disabled:cursor-not-allowed text-white font-bold text-sm tracking-widest uppercase rounded-lg shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.5)] disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2 group"
				>
					<span>{{ isLogin ? 'Autentificare' : 'Inregistrare' }}</span>
					<i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform duration-300"></i>
				</button>
			</form>

			<!-- Toggle Mode -->
			<div class="flex flex-col items-center gap-3 border-t border-white/10 pt-4">
				<span class="text-white/40 text-xs font-medium">
					{{ isLogin ? 'Nu ai un cont?' : 'Ai deja un cont?' }}
				</span>
				<button
					type="button"
					@click="toggleMode"
					class="text-white/70 hover:text-pink-400 text-xs font-bold uppercase tracking-wider transition-colors border-b border-transparent hover:border-pink-400 pb-0.5"
				>
					{{ isLogin ? 'Creeaza un cont acum' : 'Intoarce-te la autentificare' }}
				</button>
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
	window.authApp = { setVisible, setUsername, setMode, setShowTos, setDiscordLinked };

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
.bg-noise {
	background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E");
}

.animate-grain {
	animation: grain 8s steps(10) infinite;
}

@keyframes grain {
	0%,
	100% {
		background-position: 0 0;
	}
	10% {
		background-position: -5% -10%;
	}
	20% {
		background-position: -15% 5%;
	}
	30% {
		background-position: 7% -25%;
	}
	40% {
		background-position: 20% 25%;
	}
	50% {
		background-position: -25% 10%;
	}
	60% {
		background-position: 15% 5%;
	}
	70% {
		background-position: 0% 15%;
	}
	80% {
		background-position: 25% 35%;
	}
	90% {
		background-position: -10% 10%;
	}
}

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
	background: rgba(236, 72, 153, 0.3);
	border-radius: 3px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background: rgba(236, 72, 153, 0.5);
}
</style>
