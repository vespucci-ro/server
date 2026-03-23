<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const searchQuery = ref('')
const searchResults = ref([])
const isSearching = ref(false)
const currentVideo = ref(null)
const playerWrapper = ref(null)
const relatedVideos = ref([])
const isLoadingRelated = ref(false)
const volume = ref(30)
const activeTab = ref('search') // 'search' or 'playing'
let ytPlayer = null

// Bypass Logic
const bypassInstances = [
    'https://www.youtube-nocookie.com',
    'https://yewtu.be',
    'https://invidious.nerdvpn.de',
    'https://inv.nadeko.net',
    'https://invidious.asir.dev',
    'https://inv.tux.rs'
]
const currentBypassIndex = ref(0)
const isBypassMode = ref(false)
const bypassUrl = ref('')
const hasBypassError = ref(false)
const bypassErrorMessage = ref('')

const searchVideos = async () => {
    if (!searchQuery.value.trim()) return
    isSearching.value = true
    try {
        const response = await fetch('/api/youtube-search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: searchQuery.value, limit: 15 })
        })
        const data = await response.json()
        searchResults.value = data.results || []
        activeTab.value = 'search'
    } catch (error) {
        console.error('[iTube] Search error:', error)
    } finally {
        isSearching.value = false
    }
}

const selectVideo = async (video) => {
    // Cleanup existing player
    if (ytPlayer && ytPlayer.destroy) {
        try { ytPlayer.destroy(); } catch (e) { }
        ytPlayer = null;
    }

    currentVideo.value = video
    activeTab.value = 'playing'
    isBypassMode.value = false
    bypassUrl.value = ''
    hasBypassError.value = false
    bypassErrorMessage.value = ''

    await nextTick()
    initPlayer(video.videoId)
    fetchRelated(video.videoId, video.title)
}

const fetchRelated = async (videoId, title) => {
    isLoadingRelated.value = true
    try {
        const response = await fetch('/api/youtube-related', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ videoId, title, limit: 10 })
        })
        const data = await response.json()
        relatedVideos.value = data.results || []
    } catch (error) {
        console.error('[iTube] Related fetch error:', error)
    } finally {
        isLoadingRelated.value = false
    }
}

const initPlayer = (videoId) => {
    if (window.YT && window.YT.Player) {
        createPlayer(videoId)
        return
    }

    if (!document.getElementById('yt-iframe-api')) {
        const tag = document.createElement('script')
        tag.id = 'yt-iframe-api'
        tag.src = "https://www.youtube.com/iframe_api"
        const firstScriptTag = document.getElementsByTagName('script')[0]
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag)
    }

    const previousOnReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
        if (previousOnReady) previousOnReady();
        createPlayer(videoId)
    }
}

const enableBypass = () => {
    if (!currentVideo.value) return

    if (ytPlayer && ytPlayer.destroy) {
        try { ytPlayer.destroy(); } catch (e) { }
        ytPlayer = null;
    }

    isBypassMode.value = true
    hasBypassError.value = false
    const instance = bypassInstances[currentBypassIndex.value]
    bypassUrl.value = `${instance}/embed/${currentVideo.value.videoId}?autoplay=1`
    console.log(`[iTube] Bypass enabled using: ${instance}`)
}

const cycleBypassInstance = () => {
    currentBypassIndex.value = (currentBypassIndex.value + 1) % bypassInstances.length
    enableBypass()
}

const createPlayer = (videoId) => {
    try {
        if (!playerWrapper.value) return
        playerWrapper.value.innerHTML = '<div id="phone-yt-player"></div>'

        ytPlayer = new window.YT.Player('phone-yt-player', {
            height: '100%',
            width: '100%',
            videoId: videoId,
            playerVars: {
                'playsinline': 1,
                'autoplay': 1,
                'rel': 0,
                'controls': 1,
                'enablejsapi': 1,
                'origin': 'https://www.youtube.com'
            },
            events: {
                'onReady': (event) => {
                    if (event.target && event.target.setVolume) {
                        event.target.setVolume(volume.value)
                        event.target.playVideo()
                    }
                },
                'onError': (event) => {
                    const errorCode = event.data
                    console.warn(`[iTube] YT Player Error: ${errorCode}`)
                    // 101/150 = restricted embedding (VEVO/Copyright)
                    if (errorCode === 101 || errorCode === 150) {
                        enableBypass()
                    }
                }
            }
        })
    } catch (err) {
        console.error('[iTube] Player creation failed:', err)
        enableBypass()
    }
}

const onBypassError = () => {
    hasBypassError.value = true
    bypassErrorMessage.value = 'Instance failed. Try switching source.'
}

onUnmounted(() => {
    if (ytPlayer && ytPlayer.destroy) {
        try { ytPlayer.destroy(); } catch (e) { }
        ytPlayer = null;
    }
})

const formatViews = (views) => {
    if (!views) return '0 views'
    if (typeof views === 'string') return views
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M views'
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K views'
    return views + ' views'
}
</script>

<template>
    <div class="absolute inset-0 bg-[#0f0f0f] flex flex-col pt-12 text-white font-sans overflow-hidden">
        <!-- Header / Search Bar -->
        <div class="px-4 py-2 flex items-center space-x-2 bg-[#0f0f0f] z-10 border-b border-white/10">
            <div
                class="flex-1 bg-white/10 rounded-full flex items-center px-4 py-1.5 border border-white/5 focus-within:border-blue-500 transition-colors">
                <i class="fa-solid fa-magnifying-glass text-gray-400 text-sm mr-2"></i>
                <input v-model="searchQuery" type="text" placeholder="Search iTube"
                    class="bg-transparent border-none outline-none text-sm w-full" @keyup.enter="searchVideos" />
            </div>
            <button v-if="currentVideo" @click="activeTab = 'playing'"
                class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <i class="fa-solid fa-play text-xs"></i>
            </button>
        </div>

        <!-- Content Area -->
        <div class="flex-1 overflow-y-auto pb-20 custom-scrollbar">
            <!-- Search Results -->
            <div v-if="activeTab === 'search'">
                <div v-if="isSearching" class="flex flex-col items-center justify-center py-20 space-y-4">
                    <div class="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span class="text-xs text-gray-400">Searching...</span>
                </div>

                <div v-else-if="searchResults.length > 0" class="flex flex-col">
                    <div v-for="video in searchResults" :key="video.videoId"
                        class="flex flex-col mb-4 active:bg-white/5 transition-colors cursor-pointer"
                        @click="selectVideo(video)">
                        <div class="relative w-full aspect-video">
                            <img :src="video.thumbnail" class="w-full h-full object-cover" />
                            <div
                                class="absolute bottom-2 right-2 bg-black/80 px-1 py-0.5 rounded text-[10px] font-bold">
                                {{ video.duration }}
                            </div>
                        </div>
                        <div class="flex p-3 space-x-3">
                            <div
                                class="w-9 h-9 rounded-full bg-gradient-to-br from-red-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-xs font-bold">
                                {{ video.author?.[0] || '?' }}
                            </div>
                            <div class="flex flex-col flex-1 overflow-hidden">
                                <h3 class="text-sm font-medium line-clamp-2 text-gray-100">{{ video.title }}</h3>
                                <div class="text-[11px] text-gray-400 mt-1">
                                    {{ video.author }} • {{ formatViews(video.views) }} • {{ video.uploadedAt }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else
                    class="flex flex-col items-center justify-center py-20 px-8 text-center space-y-4 opacity-40">
                    <i class="fa-brands fa-youtube text-6xl"></i>
                    <p class="text-sm">Enter a search term to find videos</p>
                </div>
            </div>

            <!-- Video Player View -->
            <div v-else-if="activeTab === 'playing' && currentVideo" class="flex flex-col">
                <div class="sticky top-0 z-20 bg-black min-h-[210px] flex items-center justify-center">
                    <div v-show="!isBypassMode" ref="playerWrapper" class="w-full aspect-video bg-black"></div>

                    <div v-if="isBypassMode" class="w-full aspect-video relative bg-black">
                        <iframe v-if="!hasBypassError" :src="bypassUrl" class="w-full h-full border-none"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerpolicy="strict-origin-when-cross-origin" allowfullscreen
                            @error="onBypassError"></iframe>

                        <div v-if="hasBypassError"
                            class="absolute inset-0 flex flex-col items-center justify-center p-4 text-center space-y-2 bg-[#1a1a1a]">
                            <i class="fa-solid fa-triangle-exclamation text-xl text-yellow-500"></i>
                            <span class="text-[10px]">{{ bypassErrorMessage }}</span>
                            <button @click="cycleBypassInstance"
                                class="text-[10px] bg-white/10 px-3 py-1.5 rounded-full mt-2">Try Another
                                Player</button>
                        </div>

                        <!-- Bypass Controls Overlay -->
                        <div class="absolute bottom-2 right-2 opacity-50 hover:opacity-100 transition-opacity">
                            <button @click="cycleBypassInstance" title="Change Player Source"
                                class="w-7 h-7 bg-black/60 rounded-full flex items-center justify-center border border-white/20">
                                <i class="fa-solid fa-rotate text-[10px]"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="p-4 flex flex-col border-b border-white/10">
                    <div v-if="isBypassMode" class="mb-2 flex items-center space-x-1.5">
                        <span
                            class="px-1.5 py-0.5 bg-green-500/20 text-green-400 text-[8px] font-bold rounded uppercase tracking-wider">Immortal
                            Bypass Active</span>
                        <span class="text-[9px] text-gray-500">Source: {{ new
                            URL(bypassInstances[currentBypassIndex]).hostname }}</span>
                    </div>

                    <h2 class="text-base font-bold leading-snug">{{ currentVideo.title }}</h2>
                    <div class="text-xs text-gray-400 mt-2">
                        {{ formatViews(currentVideo.views) }} • {{ currentVideo.uploadedAt }}
                    </div>

                    <div class="flex items-center mt-4 space-x-3">
                        <div
                            class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
                            {{ currentVideo.author?.[0] }}
                        </div>
                        <div class="flex flex-col">
                            <span class="text-sm font-medium">{{ currentVideo.author }}</span>
                            <span class="text-[10px] text-gray-500 uppercase font-bold">Subscriber</span>
                        </div>
                        <div class="flex-1"></div>
                        <button class="bg-white text-black text-xs font-bold px-4 py-2 rounded-full">Subscribe</button>
                    </div>

                    <div class="flex items-center justify-around mt-6 pt-4 border-t border-white/5">
                        <div class="flex flex-col items-center space-y-1 opacity-70">
                            <i class="fa-solid fa-thumbs-up text-lg"></i>
                            <span class="text-[10px]">Like</span>
                        </div>
                        <div class="flex flex-col items-center space-y-1 opacity-70">
                            <i class="fa-solid fa-share text-lg"></i>
                            <span class="text-[10px]">Share</span>
                        </div>
                        <div class="flex flex-col items-center space-y-1 opacity-70">
                            <i class="fa-solid fa-download text-lg"></i>
                            <span class="text-[10px]">Download</span>
                        </div>
                        <div class="flex flex-col items-center space-y-1 opacity-70"
                            @click="isBypassMode = !isBypassMode">
                            <i class="fa-solid fa-shield-halved text-lg"
                                :class="{ 'text-green-500': isBypassMode }"></i>
                            <span class="text-[10px]">Bypass</span>
                        </div>
                    </div>
                </div>

                <!-- Related Videos -->
                <div class="p-4 flex flex-col">
                    <h3 class="text-sm font-bold mb-4">Related Videos</h3>

                    <div v-if="isLoadingRelated" class="flex justify-center py-4">
                        <div class="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    </div>

                    <div v-for="video in relatedVideos" :key="video.videoId"
                        class="flex space-x-3 mb-4 active:bg-white/5 rounded-lg transition-colors cursor-pointer"
                        @click="selectVideo(video)">
                        <div class="relative w-32 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <img :src="video.thumbnail" class="w-full h-full object-cover" />
                            <div class="absolute bottom-1 right-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-bold">
                                {{ video.duration }}
                            </div>
                        </div>
                        <div class="flex flex-col flex-1 overflow-hidden justify-center">
                            <h4 class="text-xs font-medium line-clamp-2">{{ video.title }}</h4>
                            <span class="text-[10px] text-gray-500 mt-1">{{ video.author }}</span>
                            <span class="text-[10px] text-gray-500">{{ formatViews(video.views) }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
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
