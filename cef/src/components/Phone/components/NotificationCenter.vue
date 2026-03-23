<template>
	<div>
		<!-- Notification Center -->
		<Transition name="slide-down">
			<div v-if="isOpen" class="absolute inset-0 w-full !font-montserrat bg-black/70 pointer-events-auto z-40">
				<div class="w-full h-full overflow-y-auto px-3 pt-12 pb-6" @click="closeCenter">
					<!-- Header -->
					<div class="flex items-center justify-between mb-4 px-2">
						<h2 class="text-white text-xl font-bold">Notifications</h2>
						<button v-if="notificationHistory.length > 0" @click="clearAllHistory" class="text-blue-400 text-sm font-semibold">
							Clear All
						</button>
					</div>

					<!-- Notification History -->
					<div v-if="notificationHistory.length === 0" class="flex flex-col items-center justify-center mt-20">
						<i class="fa-regular fa-bell-slash text-white/50 text-6xl mb-4"></i>
						<p class="text-white/50 text-lg">No Notifications</p>
					</div>

					<TransitionGroup name="notification-list" tag="div">
						<div
							v-for="notification in notificationHistory"
							:key="notification.id"
							class="mb-3 p-3 bg-black/60 backdrop-blur-xl rounded-2xl shadow-xl"
						>
							<div class="flex items-start gap-3">
								<!-- App Icon -->
								<div
									class="relative w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-lg shadow-lg overflow-hidden"
									:style="{ backgroundColor: notification.color }"
								>
									<!-- Gradient overlay -->
									<div class="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/30"></div>

									<!-- Dot pattern -->
									<div
										class="absolute inset-0 opacity-10"
										style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 8px 8px"
									></div>

									<!-- Icon -->
									<i :class="notification.icon" class="relative z-10 drop-shadow-md"></i>

									<!-- Shine effect -->
									<div class="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-xl"></div>
								</div>

								<!-- Content -->
								<div class="flex-1 min-w-0">
									<div class="flex items-center justify-between mb-1">
										<span class="text-white font-semibold text-sm">{{ notification.appName }}</span>
										<span class="text-white/50 text-xs">{{ notification.timestamp }}</span>
									</div>
									<div class="text-white font-medium text-sm mb-1">{{ notification.title }}</div>
									<div class="text-gray-300 text-xs">{{ notification.description }}</div>
								</div>
							</div>
						</div>
					</TransitionGroup>
				</div>
			</div>
		</Transition>

		<!-- Click area for toggle (on top of everything) -->
		<div class="flex flex-row w-full absolute top-0 left-0 items-center justify-between z-[1000000]">
			<div
				class="top-[0rem] left-0 w-1/2 h-12 pointer-events-auto cursor-pointer"
				@click="toggleCenter"
			></div>
		</div>
	</div>
</template>

<script setup>
import { ref } from 'vue';
import { notificationHistory, phoneData } from '../composables';

const isOpen = ref(false);

const toggleCenter = () => {
	isOpen.value = !isOpen.value;
};

const closeCenter = () => {
	isOpen.value = false;
};

const clearAllHistory = () => {
	notificationHistory.value = [];
};
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-down-enter-from {
	opacity: 0;
	transform: translateY(-100%);
}

.slide-down-leave-to {
	opacity: 0;
	transform: translateY(-100%);
}

.notification-list-enter-active {
	transition: all 0.3s ease;
}

.notification-list-leave-active {
	transition: all 0.3s ease;
	position: absolute;
}

.notification-list-enter-from {
	opacity: 0;
	transform: translateX(-20px);
}

.notification-list-leave-to {
	opacity: 0;
	transform: translateX(20px);
}
</style>
