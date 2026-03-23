<template>
    <div class="w-full h-full flex flex-col bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <!-- Header -->
        <div class="flex items-center justify-between px-4 py-3 pt-12 bg-black/40 backdrop-blur-md border-b border-[#ff3251]/20">
            <button @click="closeApp" class="text-[#ff3251] text-sm hover:text-[#ff3251]/80 transition-colors">
                <i class="fa-solid fa-chevron-left mr-1"></i>
                Back
            </button>
            <h1 class="text-sm font-bold text-white">Calendar</h1>
            <button @click="goToToday" class="text-[#ff3251] text-xs hover:text-[#ff3251]/80 transition-colors">
                Today
            </button>
        </div>

        <!-- Month Carousel -->
        <div class="relative py-6 px-4 bg-black/20">
            <div class="overflow-hidden">
                <div
                    class="flex transition-transform duration-500 ease-out"
                    :style="{ transform: `translateX(calc(-${currentMonthIndex * 100}% + ${carouselOffset}px))` }"
                    @mousedown="startDrag"
                    @touchstart="startDrag"
                >
                    <div
                        v-for="(month, index) in visibleMonths"
                        :key="month.key"
                        class="flex-shrink-0 w-full flex flex-col items-center justify-center"
                        :style="{
                            opacity: index === currentMonthIndex ? 1 : 0.3,
                            transform: `scale(${index === currentMonthIndex ? 1 : 0.8}) perspective(1000px) rotateY(${(index - currentMonthIndex) * 15}deg)`,
                            transition: 'all 0.5s ease-out'
                        }"
                    >
                        <div class="text-3xl font-bold text-white">{{ month.name }}</div>
                        <div class="text-lg text-[#ff3251]">{{ month.year }}</div>
                    </div>
                </div>
            </div>

            <!-- Month Navigation -->
            <button
                @click="previousMonth"
                class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#ff3251]/20 hover:bg-[#ff3251]/40 flex items-center justify-center text-[#ff3251] transition-all"
            >
                <i class="fa-solid fa-chevron-left text-xs"></i>
            </button>
            <button
                @click="nextMonth"
                class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#ff3251]/20 hover:bg-[#ff3251]/40 flex items-center justify-center text-[#ff3251] transition-all"
            >
                <i class="fa-solid fa-chevron-right text-xs"></i>
            </button>
        </div>

        <!-- Calendar Grid -->
        <div class="flex-1 overflow-y-auto px-4 pb-4">
            <!-- Weekday Headers -->
            <div class="grid grid-cols-7 gap-1 mb-2">
                <div
                    v-for="day in weekdays"
                    :key="day"
                    class="text-center text-xs font-bold text-[#ff3251]/60 py-2"
                >
                    {{ day }}
                </div>
            </div>

            <!-- Calendar Days -->
            <div class="grid grid-cols-7 gap-1">
                <div
                    v-for="day in calendarDays"
                    :key="day.key"
                    :class="[
                        'relative aspect-square rounded-lg p-1 cursor-pointer transition-all',
                        day.isCurrentMonth ? 'bg-white/5 hover:bg-white/10' : 'bg-transparent opacity-30',
                        day.isToday ? 'ring-2 ring-[#ff3251]' : '',
                        selectedDate === day.fullDate ? 'bg-[#ff3251]/20' : ''
                    ]"
                    @click="selectDate(day)"
                    @dblclick="openEventDialog(day.fullDate)"
                >
                    <div class="text-xs font-semibold text-white">{{ day.day }}</div>

                    <!-- Event indicators -->
                    <div v-if="getEventsForDate(day.fullDate).length > 0" class="absolute bottom-1 left-1 right-1 flex gap-0.5 justify-center">
                        <div
                            v-for="event in getEventsForDate(day.fullDate).slice(0, 3)"
                            :key="event.id"
                            class="w-1 h-1 rounded-full"
                            :style="{ backgroundColor: event.color || '#ff3251' }"
                        ></div>
                        <div
                            v-if="getEventsForDate(day.fullDate).length > 3"
                            class="text-[8px] text-[#ff3251]"
                        >
                            +{{ getEventsForDate(day.fullDate).length - 3 }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Selected Date Events -->
            <div v-if="selectedDate && getEventsForDate(selectedDate).length > 0" class="mt-4">
                <h3 class="text-sm font-bold text-white mb-2">Events on {{ formatDate(selectedDate) }}</h3>
                <div class="space-y-2">
                    <div
                        v-for="event in getEventsForDate(selectedDate)"
                        :key="event.id"
                        @click="openEditDialog(event)"
                        class="bg-white/5 hover:bg-white/10 rounded-lg p-3 border-l-4 transition-all cursor-pointer"
                        :style="{ borderColor: event.color || '#ff3251' }"
                    >
                        <div class="flex items-start justify-between">
                            <div class="flex-1">
                                <div class="text-sm font-semibold text-white">{{ event.title }}</div>
                                <div v-if="event.startTime" class="text-xs text-gray-400 mt-1">
                                    <i class="fa-solid fa-clock mr-1"></i>
                                    {{ event.startTime }}{{ event.endTime ? ' - ' + event.endTime : '' }}
                                </div>
                                <div v-if="event.location" class="text-xs text-gray-400 mt-1">
                                    <i class="fa-solid fa-location-dot mr-1"></i>
                                    {{ event.location }}
                                </div>
                                <div v-if="event.description" class="text-xs text-gray-300 mt-2">
                                    {{ event.description }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Event Dialog -->
        <div v-if="eventDialog.show" class="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-6 py-8">
            <div class="bg-gradient-to-br from-gray-900 to-black border border-[#ff3251]/30 rounded-xl p-4 w-full max-w-sm shadow-2xl max-h-full overflow-y-auto">
                <h2 class="text-base font-bold text-white mb-3 flex items-center gap-2 sticky top-0 bg-gradient-to-br from-gray-900 to-black pb-2">
                    <i class="fa-solid fa-calendar-plus text-[#ff3251] text-sm"></i>
                    {{ eventDialog.isEdit ? 'Edit Event' : 'New Event' }}
                </h2>

                <!-- Title -->
                <div class="mb-2">
                    <label class="text-[10px] text-gray-400 mb-0.5 block">Title *</label>
                    <input
                        v-model="eventDialog.data.title"
                        type="text"
                        class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors"
                        placeholder="Event title..."
                    />
                </div>

                <!-- Date -->
                <div class="mb-2">
                    <label class="text-[10px] text-gray-400 mb-0.5 block">Date *</label>
                    <input
                        v-model="eventDialog.data.date"
                        type="date"
                        class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors"
                    />
                </div>

                <!-- Time -->
                <div class="grid grid-cols-2 gap-2 mb-2">
                    <div>
                        <label class="text-[10px] text-gray-400 mb-0.5 block">Start</label>
                        <input
                            v-model="eventDialog.data.startTime"
                            type="time"
                            class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors"
                        />
                    </div>
                    <div>
                        <label class="text-[10px] text-gray-400 mb-0.5 block">End</label>
                        <input
                            v-model="eventDialog.data.endTime"
                            type="time"
                            class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors"
                        />
                    </div>
                </div>

                <!-- Location -->
                <div class="mb-2">
                    <label class="text-[10px] text-gray-400 mb-0.5 block">Location</label>
                    <input
                        v-model="eventDialog.data.location"
                        type="text"
                        class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors"
                        placeholder="Add location..."
                    />
                </div>

                <!-- Description -->
                <div class="mb-2">
                    <label class="text-[10px] text-gray-400 mb-0.5 block">Description</label>
                    <textarea
                        v-model="eventDialog.data.description"
                        rows="2"
                        class="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff3251] transition-colors resize-none"
                        placeholder="Add description..."
                    ></textarea>
                </div>

                <!-- Color -->
                <div class="mb-3">
                    <label class="text-[10px] text-gray-400 mb-0.5 block">Color</label>
                    <div class="flex gap-1.5">
                        <button
                            v-for="color in eventColors"
                            :key="color"
                            @click="eventDialog.data.color = color"
                            class="w-6 h-6 rounded-full transition-transform hover:scale-110"
                            :class="{ 'ring-1 ring-white ring-offset-1 ring-offset-black': eventDialog.data.color === color }"
                            :style="{ backgroundColor: color }"
                        ></button>
                    </div>
                </div>

                <!-- Actions -->
                <div class="flex gap-2 sticky bottom-0 bg-gradient-to-br from-gray-900 to-black pt-2">
                    <button
                        @click="closeEventDialog"
                        class="flex-1 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        @click="saveEvent"
                        :disabled="!eventDialog.data.title || !eventDialog.data.date"
                        class="flex-1 px-3 py-1.5 rounded-md bg-[#ff3251] hover:bg-[#ff3251]/80 disabled:bg-[#ff3251]/30 disabled:cursor-not-allowed text-white text-xs font-medium transition-all"
                    >
                        {{ eventDialog.isEdit ? 'Update' : 'Create' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { phoneData } from '../composables';

// State
const currentDate = ref(new Date());
const currentMonthIndex = ref(1);
const selectedDate = ref(null);
const events = ref([]);
const carouselOffset = ref(0);
const isDragging = ref(false);
const dragStartX = ref(0);

// Event dialog
const eventDialog = ref({
    show: false,
    isEdit: false,
    data: {
        id: null,
        title: '',
        description: '',
        date: '',
        startTime: '',
        endTime: '',
        color: '#ff3251',
        location: '',
        reminder: null
    }
});

const eventColors = ['#ff3251', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Computed
const visibleMonths = computed(() => {
    const months = [];
    for (let i = -1; i <= 1; i++) {
        const date = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + i, 1);
        months.push({
            key: `${date.getFullYear()}-${date.getMonth()}`,
            name: date.toLocaleString('default', { month: 'long' }),
            year: date.getFullYear(),
            date: date
        });
    }
    return months;
});

const calendarDays = computed(() => {
    const year = currentDate.value.getFullYear();
    const month = currentDate.value.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const date = new Date(year, month - 1, day);
        days.push({
            key: `prev-${day}`,
            day,
            fullDate: formatDateYMD(date),
            isCurrentMonth: false,
            isToday: false
        });
    }

    // Current month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === today.toDateString();
        days.push({
            key: `current-${day}`,
            day,
            fullDate: formatDateYMD(date),
            isCurrentMonth: true,
            isToday
        });
    }

    // Next month days
    const remainingDays = 42 - days.length; // 6 rows × 7 days
    for (let day = 1; day <= remainingDays; day++) {
        const date = new Date(year, month + 1, day);
        days.push({
            key: `next-${day}`,
            day,
            fullDate: formatDateYMD(date),
            isCurrentMonth: false,
            isToday: false
        });
    }

    return days;
});

// Methods
const formatDateYMD = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
};

const getEventsForDate = (date) => {
    return events.value.filter(e => e.date === date);
};

const selectDate = (day) => {
    if (day.isCurrentMonth) {
        selectedDate.value = day.fullDate;
    }
};

const previousMonth = () => {
    currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1);
};

const nextMonth = () => {
    currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1);
};

const goToToday = () => {
    currentDate.value = new Date();
    selectedDate.value = formatDateYMD(new Date());
};

const startDrag = (e) => {
    isDragging.value = true;
    dragStartX.value = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;

    const onMove = (e) => {
        if (!isDragging.value) return;
        const currentX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        carouselOffset.value = currentX - dragStartX.value;
    };

    const onEnd = () => {
        if (Math.abs(carouselOffset.value) > 50) {
            if (carouselOffset.value > 0) {
                previousMonth();
            } else {
                nextMonth();
            }
        }
        isDragging.value = false;
        carouselOffset.value = 0;
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onEnd);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onEnd);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove);
    document.addEventListener('touchend', onEnd);
};

const openEventDialog = (date) => {
    eventDialog.value = {
        show: true,
        isEdit: false,
        data: {
            id: null,
            title: '',
            description: '',
            date: date || formatDateYMD(new Date()),
            startTime: '',
            endTime: '',
            color: '#ff3251',
            location: '',
            reminder: null
        }
    };
};

const openEditDialog = (event) => {
    eventDialog.value = {
        show: true,
        isEdit: true,
        data: { ...event }
    };
};

const closeEventDialog = () => {
    eventDialog.value.show = false;
};

const saveEvent = () => {
    if (!eventDialog.value.data.title || !eventDialog.value.data.date) return;

    console.log('[CALENDAR UI] Saving event:', eventDialog.value.data);

    if (typeof mp !== 'undefined') {
        const eventData = { ...eventDialog.value.data };

        if (eventDialog.value.isEdit) {
            console.log('[CALENDAR UI] Updating event:', eventData.id);
            mp.trigger('phone:calendar:update', eventData.id, JSON.stringify(eventData));
        } else {
            delete eventData.id;
            console.log('[CALENDAR UI] Creating new event:', eventData);
            mp.trigger('phone:calendar:create', JSON.stringify(eventData));
        }
    }

    closeEventDialog();
};

const deleteEvent = (event) => {
    if (confirm(`Delete "${event.title}"?`)) {
        if (typeof mp !== 'undefined') {
            mp.trigger('phone:calendar:delete', event.id);
        }
    }
};

const loadEvents = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:calendar:load');
    }
};

const closeApp = () => {
    phoneData.value.currentApp = null;
};

// Event listeners
onMounted(() => {
    loadEvents();

    if (typeof mp !== 'undefined') {
        mp.events.add('phone:calendar:receiveEvents', (eventsJson) => {
            console.log('[CALENDAR UI] Received events:', eventsJson);
            events.value = JSON.parse(eventsJson);
        });

        mp.events.add('phone:calendar:eventCreated', (eventJson) => {
            console.log('[CALENDAR UI] Event created:', eventJson);
            const event = JSON.parse(eventJson);
            events.value.push(event);
        });

        mp.events.add('phone:calendar:eventUpdated', (eventJson) => {
            console.log('[CALENDAR UI] Event updated:', eventJson);
            const updatedEvent = JSON.parse(eventJson);
            const index = events.value.findIndex(e => e.id === updatedEvent.id);
            if (index !== -1) {
                events.value[index] = updatedEvent;
            }
        });

        mp.events.add('phone:calendar:eventDeleted', (eventId) => {
            events.value = events.value.filter(e => e.id !== eventId);
        });
    }

    // Select today's date
    selectedDate.value = formatDateYMD(new Date());
});
</script>

<style scoped>
/* Custom scrollbar */
::-webkit-scrollbar {
    width: 4px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.3);
    border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.5);
}

/* Date input styling */
input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1);
    cursor: pointer;
}

input[type="time"]::-webkit-calendar-picker-indicator {
    filter: invert(1);
    cursor: pointer;
}
</style>
