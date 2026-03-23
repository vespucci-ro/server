<script setup>
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'

const ITUBE_STATE_KEY = 'itube-app-state-v1'

const searchQuery = ref('')
const searchResults = ref([])
const isSearching = ref(false)
const activeTab = ref('search')
const currentTrack = ref(null)
const isPlaying = ref(false)
const errorMessage = ref('')
const volume = ref(30)
const attachToCarPlay = ref(false)
const startedAt = ref(0)
const elapsedBeforePause = ref(0)

const persistState = () => {
    if (typeof localStorage === 'undefined') return

    const snapshot = {
        searchQuery: String(searchQuery.value || ''),
        activeTab: String(activeTab.value || 'search'),
        currentTrack: currentTrack.value || null,
        isPlaying: Boolean(isPlaying.value),
        volume: Math.max(0, Math.min(100, Number(volume.value || 0))),
        elapsedBeforePause: Math.max(0, Number(elapsedBeforePause.value || 0))
    }

    localStorage.setItem(ITUBE_STATE_KEY, JSON.stringify(snapshot))
}

const restoreState = () => {
    if (typeof localStorage === 'undefined') return

    try {
        const raw = localStorage.getItem(ITUBE_STATE_KEY)
        if (!raw) return

        const parsed = JSON.parse(raw)
        if (typeof parsed?.searchQuery === 'string') {
            searchQuery.value = parsed.searchQuery
        }

        if (parsed?.currentTrack && typeof parsed.currentTrack === 'object') {
            currentTrack.value = parsed.currentTrack
        }

        if (parsed?.activeTab === 'playing' || parsed?.activeTab === 'search') {
            activeTab.value = parsed.activeTab
        }

        if (typeof parsed?.isPlaying === 'boolean') {
            isPlaying.value = parsed.isPlaying
        }

        if (Number.isFinite(Number(parsed?.volume))) {
            volume.value = Math.max(0, Math.min(100, Number(parsed.volume)))
        }

        if (Number.isFinite(Number(parsed?.elapsedBeforePause))) {
            elapsedBeforePause.value = Math.max(0, Number(parsed.elapsedBeforePause))
        }
    } catch {
        // ignore invalid saved data
    }
}

const searchTracks = async () => {
    const query = String(searchQuery.value || '').trim()
    if (!query) return

    isSearching.value = true
    errorMessage.value = ''

    try {
        const response = await fetch('/api/soundcloud-search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, limit: 15 })
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data?.error || 'Search failed')
        }

        searchResults.value = Array.isArray(data?.results) ? data.results : []
        activeTab.value = 'search'
        persistState()
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Search failed'
        errorMessage.value = message
        console.error('[iTube] Search error:', message)
    } finally {
        isSearching.value = false
    }
}

const playTrack = async (track) => {
    if (!track?.streamUrl) return

    if (typeof mp !== 'undefined') {
        mp.trigger('iTube:Play', JSON.stringify({
            streamUrl: String(track.streamUrl),
            volume: Math.max(0, Math.min(1, volume.value / 100)),
            startOffsetMs: Math.max(0, Math.floor(elapsedBeforePause.value)),
            attachToCarPlay: Boolean(attachToCarPlay.value)
        }))
    }

    startedAt.value = Date.now() - elapsedBeforePause.value
    isPlaying.value = true
    persistState()
}

const selectTrack = async (track) => {
    currentTrack.value = track
    activeTab.value = 'playing'
    errorMessage.value = ''
    elapsedBeforePause.value = 0
    await playTrack(track)
    persistState()
}

const togglePlayPause = async () => {
    if (!currentTrack.value) return

    if (!isPlaying.value) {
        if (typeof mp !== 'undefined') {
            mp.trigger('iTube:Resume')
        }
        startedAt.value = Date.now() - elapsedBeforePause.value
        isPlaying.value = true
        persistState()
        return
    }

    elapsedBeforePause.value = Math.max(0, Date.now() - startedAt.value)
    if (typeof mp !== 'undefined') {
        mp.trigger('iTube:Pause')
    }
    isPlaying.value = false
    persistState()
}

const stopPlayback = () => {
    elapsedBeforePause.value = 0
    startedAt.value = 0
    if (typeof mp !== 'undefined') {
        mp.trigger('iTube:Stop')
    }
    isPlaying.value = false
    persistState()
}

const applyVolume = () => {
    const normalized = Math.max(0, Math.min(1, Number(volume.value) / 100))
    if (typeof mp !== 'undefined') {
        mp.trigger('iTube:SetVolume', normalized)
    }

    persistState()
}

const applyAttachToCarPlay = () => {
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('itube-attach-to-carplay', attachToCarPlay.value ? '1' : '0')
    }

    if (typeof mp !== 'undefined') {
        mp.trigger('iTube:SetAttachToCarPlay', Boolean(attachToCarPlay.value))
    }

    persistState()
}

const relatedTracks = computed(() => {
    if (!currentTrack.value) return []
    return searchResults.value
        .filter((track) => track.id !== currentTrack.value.id)
        .slice(0, 10)
})

const getInitial = (name) => {
    const parsed = String(name || '').trim()
    return parsed ? parsed[0].toUpperCase() : '?'
}

onMounted(() => {
    restoreState()

    if (typeof localStorage !== 'undefined') {
        attachToCarPlay.value = localStorage.getItem('itube-attach-to-carplay') === '1'
    }

    applyAttachToCarPlay()
    persistState()
})

onUnmounted(() => {
    if (typeof mp !== 'undefined' && !attachToCarPlay.value) {
        mp.trigger('iTube:Stop')
        isPlaying.value = false
        startedAt.value = 0
        elapsedBeforePause.value = 0
    }

    persistState()
})

watch(searchQuery, persistState)
watch(activeTab, persistState)
watch(volume, persistState)
watch(isPlaying, persistState)
watch(elapsedBeforePause, persistState)
watch(currentTrack, persistState, { deep: true })
</script>

<template>
    <div class="absolute inset-0 bg-[#0f0f0f] flex flex-col font-sans overflow-hidden text-white pt-8">
        <!-- Top Bar -->
        <div class="px-4 py-3 flex items-center justify-between bg-[#0f0f0f] z-20">
            <div class="flex items-center space-x-2">
                <button v-if="activeTab === 'playing'" @click="activeTab = 'search'" class="w-8 h-8 -ml-2 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
                    <i class="fa-solid fa-chevron-left text-lg"></i>
                </button>
                <div v-else class="flex items-center space-x-1">
                    <i class="fa-brands fa-youtube text-red-600 text-2xl"></i>
                    <span class="font-bold text-xl tracking-tighter">iTube</span>
                </div>
            </div>
            
            <div v-if="activeTab === 'playing'" class="font-medium text-sm truncate max-w-[180px]">
                Now Playing
            </div>
            <div v-else class="flex space-x-3 text-xl">
                <i class="fa-solid fa-cast text-white/80 hover:text-white transition-colors cursor-pointer"></i>
                <i class="fa-regular fa-bell text-white/80 hover:text-white transition-colors cursor-pointer"></i>
                <i class="fa-solid fa-magnifying-glass text-white/80 hover:text-white transition-colors cursor-pointer" @click="document.getElementById('searchInput')?.focus()"></i>
            </div>
        </div>

        <div class="flex-1 flex flex-col overflow-y-auto custom-scrollbar relative">
            <!-- Search View -->
            <div v-show="activeTab === 'search'" class="flex flex-col flex-1 pb-20">
                <!-- Search Bar -->
                <div class="px-4 py-2 sticky top-0 bg-[#0f0f0f] z-10 pb-4">
                    <div class="flex items-center bg-[#272727] rounded-full px-4 py-2 focus-within:bg-[#0f0f0f] focus-within:border focus-within:border-blue-500 border border-transparent transition-all">
                        <i class="fa-solid fa-magnifying-glass text-gray-400 text-sm mr-3"></i>
                        <input id="searchInput" v-model="searchQuery" type="text" placeholder="Search iTube"
                            class="bg-transparent border-none outline-none text-sm w-full text-white placeholder-gray-400" @keyup.enter="searchTracks" />
                        <button v-if="searchQuery" @click="searchQuery = ''; searchResults = []" class="text-gray-400 hover:text-white mx-2">
                            <i class="fa-solid fa-xmark text-sm"></i>
                        </button>
                        <button @click="searchTracks" class="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center -mr-2 hover:bg-white/20 transition-colors">
                            <i class="fa-solid fa-magnifying-glass text-xs"></i>
                        </button>
                    </div>
                </div>

                <div v-if="isSearching" class="flex flex-col items-center justify-center py-20 space-y-4">
                    <div class="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                    <span class="text-xs text-gray-400 font-medium">Searching tracks...</span>
                </div>

                <div v-else-if="searchResults.length > 0" class="flex flex-col px-4 gap-y-4">
                    <div v-for="track in searchResults" :key="track.id"
                        class="flex flex-col cursor-pointer group"
                        @click="selectTrack(track)">
                        <div class="relative w-full aspect-video rounded-xl overflow-hidden mb-3">
                            <img :src="track.thumbnail || 'https://placehold.co/600x338/111827/9ca3af?text=iTube'"
                                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            <div
                                class="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 rounded text-xs font-medium text-white">
                                {{ track.durationLabel || '0:00' }}
                            </div>
                        </div>
                        <div class="flex space-x-3">
                            <div class="w-10 h-10 rounded-full bg-[#272727] flex-shrink-0 flex items-center justify-center text-sm font-bold shadow-inner overflow-hidden relative">
                                <img v-if="track.thumbnail" :src="track.thumbnail" class="absolute inset-0 w-full h-full object-cover opacity-50 blur-sm" />
                                <span class="relative z-10">{{ getInitial(track.artist) }}</span>
                            </div>
                            <div class="flex flex-col flex-1">
                                <h3 class="text-sm font-medium line-clamp-2 text-white leading-tight group-hover:text-blue-400 transition-colors">{{ track.title }}</h3>
                                <div class="text-xs text-gray-400 mt-1 flex items-center">
                                    <span>{{ track.artist }}</span>
                                    <span class="mx-1.5 text-[8px]">•</span>
                                    <span>SoundCloud</span>
                                </div>
                            </div>
                            <button class="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-white">
                                <i class="fa-solid fa-ellipsis-vertical"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div v-else
                    class="flex flex-col items-center justify-center py-32 px-8 text-center space-y-4 opacity-50">
                    <i class="fa-brands fa-youtube text-6xl text-gray-600"></i>
                    <p class="text-sm font-medium">Find your favorite tracks</p>
                </div>

                <div v-if="errorMessage" class="px-4 pb-4 text-xs text-red-400 text-center bg-red-900/20 py-2 mx-4 rounded-lg mt-4">{{ errorMessage }}</div>
            </div>

            <!-- Player View -->
            <div v-if="activeTab === 'playing' && currentTrack" class="flex flex-col flex-1 bg-[#0f0f0f]">
                <!-- Video Player Area -->
                <div class="w-full aspect-video relative bg-black shrink-0">
                    <img :src="currentTrack.thumbnail || 'https://placehold.co/600x338/111827/9ca3af?text=iTube'"
                        class="w-full h-full object-cover" :class="{ 'opacity-50 blur-sm': !isPlaying }" />
                    <div class="absolute inset-0 bg-black/20 flex items-center justify-center transition-all duration-300" :class="{ 'bg-black/50': !isPlaying }">
                        <button @click="togglePlayPause" class="w-16 h-16 rounded-full bg-black/50 hover:bg-red-600/90 flex items-center justify-center text-white transition-all transform hover:scale-105 backdrop-blur-sm shadow-lg">
                            <i :class="isPlaying ? 'fa-solid fa-pause text-2xl' : 'fa-solid fa-play text-2xl ml-1'"></i>
                        </button>
                    </div>
                    <!-- Fake progress bar at bottom of video -->
                    <div class="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                        <div class="h-full bg-red-600" style="width: 30%"></div>
                    </div>
                </div>

                <div class="p-4 flex flex-col flex-1">
                    <h2 class="text-xl font-bold leading-snug line-clamp-2">{{ currentTrack.title }}</h2>
                    <div class="flex items-center justify-between mt-2 mb-6">
                        <p class="text-sm text-gray-400 font-medium">{{ currentTrack.artist }}</p>
                        <span class="text-xs font-bold bg-white/10 px-2 py-1 rounded text-white">{{ currentTrack.durationLabel || '0:00' }}</span>
                    </div>

                    <!-- Actions Row -->
                    <div class="flex justify-around items-center bg-[#272727] rounded-full p-1 mb-6 shadow-inner">
                        <button @click="stopPlayback" class="flex-1 py-2 flex flex-col items-center text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                            <i class="fa-solid fa-stop mb-1"></i>
                            <span class="text-[10px] font-medium">Stop</span>
                        </button>
                        <div class="w-[1px] h-6 bg-white/10"></div>
                        <button class="flex-1 py-2 flex flex-col items-center text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                            <i class="fa-solid fa-share text-lg mb-1"></i>
                            <span class="text-[10px] font-medium">Share</span>
                        </button>
                        <div class="w-[1px] h-6 bg-white/10"></div>
                        <button class="flex-1 py-2 flex flex-col items-center text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                            <i class="fa-solid fa-download text-lg mb-1"></i>
                            <span class="text-[10px] font-medium">Save</span>
                        </button>
                    </div>

                    <!-- Volume Control -->
                    <div class="bg-[#1a1a1a] rounded-xl p-4 mb-4 border border-white/5 shadow-sm">
                        <div class="flex items-center justify-between text-xs text-gray-300 mb-3 font-medium">
                            <div class="flex items-center space-x-2">
                                <i class="fa-solid fa-volume-low text-gray-400" v-if="volume < 50"></i>
                                <i class="fa-solid fa-volume-high text-gray-400" v-else></i>
                                <span>Volume</span>
                            </div>
                            <span class="text-white bg-[#272727] px-2 py-0.5 rounded font-bold">{{ volume }}%</span>
                        </div>
                        <div class="relative flex items-center h-6">
                            <input v-model.number="volume" type="range" min="0" max="100" 
                                class="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/50"
                                @change="applyVolume" @mouseup="applyVolume" @touchend="applyVolume" />
                        </div>
                    </div>

                    <!-- CarPlay Toggle -->
                    <label class="flex items-center justify-between cursor-pointer p-4 bg-[#1a1a1a] rounded-xl border border-white/5 hover:bg-[#222222] transition-colors shadow-sm select-none">
                        <div class="flex flex-col">
                            <span class="text-sm font-bold text-white flex items-center gap-2">
                                <i class="fa-solid fa-car text-gray-400"></i>
                                Attach to CarPlay
                            </span>
                            <span class="text-[10px] text-gray-400 mt-1 leading-tight">Keep playback active when outside<br>the vehicle on foot.</span>
                        </div>
                        <div class="relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300" :class="attachToCarPlay ? 'bg-red-600' : 'bg-gray-600'">
                            <input v-model="attachToCarPlay" type="checkbox" class="sr-only" @change="applyAttachToCarPlay" />
                            <span class="inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 shadow-md"
                                :class="attachToCarPlay ? 'translate-x-6' : 'translate-x-1'"></span>
                        </div>
                    </label>
                </div>
            </div>
        </div>

        <!-- Mini Player (Floating at bottom if track exists but on search tab) -->
        <div v-if="activeTab === 'search' && currentTrack" class="absolute bottom-6 left-2 right-2 bg-[#272727] border border-white/10 rounded-xl p-2 flex items-center shadow-2xl cursor-pointer hover:bg-[#333] transition-colors z-30" @click="activeTab = 'playing'">
            <div class="w-12 h-12 shrink-0 rounded-lg overflow-hidden relative mr-3">
                <img :src="currentTrack.thumbnail" class="w-full h-full object-cover" />
                <div v-if="isPlaying" class="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div class="flex space-x-0.5 items-end h-3">
                        <div class="w-0.5 h-3 bg-red-500 animate-pulse"></div>
                        <div class="w-0.5 h-2 bg-red-500 animate-pulse delay-75"></div>
                        <div class="w-0.5 h-3 bg-red-500 animate-pulse delay-150"></div>
                    </div>
                </div>
            </div>
            <div class="flex flex-col flex-1 min-w-0 mr-2">
                <span class="text-xs font-bold text-white truncate">{{ currentTrack.title }}</span>
                <span class="text-[10px] text-gray-400 truncate">{{ currentTrack.artist }}</span>
            </div>
            <button @click.stop="togglePlayPause" class="w-10 h-10 flex items-center justify-center text-white hover:text-red-500 transition-colors">
                <i :class="isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play'"></i>
            </button>
            <button @click.stop="stopPlayback(); currentTrack = null" class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
    </div>
</template>

<style scoped>
/* Style updates for range slider cross-browser support */
input[type=range] {
  -webkit-appearance: none;
}
input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #dc2626; /* red-600 */
  cursor: pointer;
  margin-top: -5px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.5);
}
input[type=range]::-moz-range-thumb {
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #dc2626;
  cursor: pointer;
  border: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.5);
}
input[type=range]::-webkit-slider-runnable-track {
  width: 100%;
  height: 6px;
  cursor: pointer;
  background: #4b5563; /* gray-600 */
  border-radius: 4px;
}
input[type=range]:focus::-webkit-slider-runnable-track {
  background: #4b5563;
}
input[type=range]::-moz-range-track {
  width: 100%;
  height: 6px;
  cursor: pointer;
  background: #4b5563;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 2px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
}

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
