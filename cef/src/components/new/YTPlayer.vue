<script setup>
import { ref, watch } from 'vue'

const mediaUrl = ref('https://www.youtube.com/watch?v=o_8h4_Zs-BY&list=RDo_8h4_Zs-BY&start_radio=1')
const volume = ref(10) // Default volume set to 10%
const playerWrapper = ref(null) // New ref to protect the DOM from Vue

let ytPlayer = null

const getVideoId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return (match && match[2].length === 11) ? match[2] : null
}

const loadAndPlayVideo = () => {
    const videoId = getVideoId(mediaUrl.value)

    if (!videoId) {
        alert('Please enter a valid YouTube URL')
        return
    }

    if (ytPlayer && ytPlayer.loadVideoById) {
        ytPlayer.loadVideoById(videoId)
    } else {
        initYTPlayer(videoId)
    }
}

const initYTPlayer = (videoId) => {
    if (window.YT && window.YT.Player) {
        createPlayer(videoId)
        return
    }

    const tag = document.createElement('script')
    tag.src = "https://www.youtube.com/iframe_api"
    const firstScriptTag = document.getElementsByTagName('script')[0]
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag)

    window.onYouTubeIframeAPIReady = () => {
        createPlayer(videoId)
    }
}

const createPlayer = (videoId) => {
    // CRASH FIX: We manually inject the target div so Vue's Virtual DOM doesn't track it.
    // When YouTube replaces this inner div with an iframe, Vue won't care.
    if (playerWrapper.value) {
        playerWrapper.value.innerHTML = '<div id="yt-player"></div>'
    }

    ytPlayer = new window.YT.Player('yt-player', {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
            'playsinline': 1,
            'autoplay': 1,
            'rel': 0
        },
        events: {
            'onReady': onPlayerReady
        }
    })
}

const onPlayerReady = (event) => {
    event.target.setVolume(volume.value)
    event.target.playVideo()
}

watch(volume, (newVolume) => {
    if (ytPlayer && typeof ytPlayer.setVolume === 'function') {
        ytPlayer.setVolume(newVolume)
    }
})
</script>

<template>
    <div
        class="fixed inset-0 hidden m-auto flex flex-col items-center justify-center space-y-6 max-w-2xl p-6 bg-slate-50 shadow-2xl rounded-xl h-fit">

        <div class="w-full flex space-x-2">
            <input v-model="mediaUrl" type="url" placeholder="Enter YouTube URL"
                class="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700" />
            <button @click="loadAndPlayVideo"
                class="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors whitespace-nowrap">
                Load & Play
            </button>
        </div>

        <div ref="playerWrapper" class="w-full bg-black rounded-lg overflow-hidden shadow-inner aspect-video"></div>

        <div class="w-full flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <label for="volume-slider" class="font-medium text-slate-600 text-sm whitespace-nowrap">
                Volume
            </label>
            <input id="volume-slider" type="range" v-model.number="volume" min="0" max="100" step="1"
                class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
            <span class="text-sm font-mono text-slate-500 w-12 text-right">
                {{ volume }}%
            </span>
        </div>

    </div>
</template>