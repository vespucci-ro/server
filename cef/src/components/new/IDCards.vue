<template>
    <Transition name="flip-card">
        <div v-if="visible"
            :class="`fixed overflow-hidden top-1/2 right-16 transform -translate-y-1/2 w-[24vw] h-[25vh] rounded-2xl bg-gradient-to-br ${currentCard.color} flex flex-col justify-between shadow-2xl border border-white/10`"
            style="perspective: 1000px;">
            <!-- Topographic Background Pattern -->
            <svg class="absolute inset-0 w-full h-full opacity-50" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <pattern id="topo" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
                        <!-- Concentric contour lines - elevation point 1 -->
                        <circle cx="50" cy="50" r="10" stroke="white" stroke-width="0.8" fill="none" opacity="0.4" />
                        <circle cx="50" cy="50" r="20" stroke="white" stroke-width="0.7" fill="none" opacity="0.35" />
                        <circle cx="50" cy="50" r="30" stroke="white" stroke-width="0.6" fill="none" opacity="0.3" />
                        <circle cx="50" cy="50" r="40" stroke="white" stroke-width="0.5" fill="none" opacity="0.25" />

                        <!-- Concentric contour lines - elevation point 2 -->
                        <circle cx="150" cy="150" r="15" stroke="white" stroke-width="0.8" fill="none" opacity="0.4" />
                        <circle cx="150" cy="150" r="30" stroke="white" stroke-width="0.7" fill="none" opacity="0.35" />
                        <circle cx="150" cy="150" r="45" stroke="white" stroke-width="0.6" fill="none" opacity="0.3" />

                        <!-- Concentric contour lines - elevation point 3 -->
                        <circle cx="180" cy="40" r="8" stroke="white" stroke-width="0.7" fill="none" opacity="0.35" />
                        <circle cx="180" cy="40" r="16" stroke="white" stroke-width="0.6" fill="none" opacity="0.3" />
                        <circle cx="180" cy="40" r="24" stroke="white" stroke-width="0.5" fill="none" opacity="0.25" />
                        <circle cx="180" cy="40" r="32" stroke="white" stroke-width="0.4" fill="none" opacity="0.2" />

                        <!-- Additional smaller elevation points -->
                        <circle cx="100" cy="120" r="6" stroke="white" stroke-width="0.6" fill="none" opacity="0.3" />
                        <circle cx="100" cy="120" r="12" stroke="white" stroke-width="0.5" fill="none" opacity="0.25" />
                        <circle cx="100" cy="120" r="18" stroke="white" stroke-width="0.4" fill="none" opacity="0.2" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#topo)" />
            </svg>

            <!-- Animated gradient overlay -->
            <div class="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10 animate-pulse">
            </div>

            <!-- Glow effect -->
            <div class="absolute inset-0 bg-gradient-radial from-white/10 via-transparent to-transparent blur-xl"></div>

            <img :src="currentCard.image || currentCard.icon"
                class="h-[80%] saturate-0 absolute opacity-[0.15] -bottom-12 rotate-[30deg] -right-24 mr-6 drop-shadow-2xl" />

            <!-- Corner accents -->
            <div class="absolute top-2 left-2 w-10 h-10 border-t-2 border-l-2 border-white/30 rounded-tl-lg z-0"></div>
            <div class="absolute bottom-2 right-2 w-10 h-10 border-b-2 border-r-2 border-white/30 rounded-br-lg z-0">
            </div>

            <!-- top -->
            <div class="w-full flex flex-row items-center justify-between px-4 mt-4 mb-1  relative z-10">
                <div class="flex flex-row items-center gap-1">
                    <span class="text-white text-xs font-montserrat font-extrabold uppercase">{{ cardData.title ||
                        'Carte de identitate' }}</span>
                </div>
            </div>
            <div class="w-full flex gap-2 px-4 pb-2  relative z-10">
                <span v-for="n in 20" :key="n"
                    class="block h-1 w-full max-w-[20px] bg-white/20 rounded-full shadow-sm"></span>
            </div>

            <!-- content -->
            <div class="w-[24vw] h-full bg-red-500/0 px-6 flex flex-row relative z-10">
                <!-- Photo Box -->
                <div class="min-w-[9vw] min-h-[9vw] bg-black/20 rounded-3xl my-auto inset-0 overflow-hidden relative">
                    <canvas ref="photoCanvas" class="w-full h-full object-cover"></canvas>
                </div>
                <div class="flex w-full h-full bg-red-500/0 flex-row pt-4 ml-4 my-auto">
                    <div class="flex flex-col h-full gap-2 w-full bg-red-500/0">
                        <div class="flex flex-col">
                            <span class="text-white/50 text-xs font-montserrat">Nume de familie</span>
                            <h1 class="font-soloist text-white">{{ cardData.name }}</h1>
                        </div>
                        <div class="flex flex-col" v-if="cardData.showAge">
                            <span class="text-white/50 text-xs font-montserrat">Varsta</span>
                            <h1 class="font-soloist text-white">{{ cardData.age }}</h1>
                        </div>
                        <div class="flex flex-col" v-if="cardData.showRank">
                            <span class="text-white/50 text-xs font-montserrat">Rank</span>
                            <h1 class="font-soloist text-white">{{ cardData.rank }}</h1>
                        </div>
                        <div class="flex flex-col" v-if="cardData.showLicenses">
                            <span class="text-white/50 text-xs font-montserrat">Categorii</span>
                            <h1 class="font-soloist text-white">{{ cardData.licenses }}</h1>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white/50 text-xs font-montserrat">Sex</span>
                            <h1 class="font-soloist text-white">{{ cardData.gender }}</h1>
                        </div>
                    </div>
                    <div class="flex flex-col h-full w-full bg-red-500/0 gap-2">
                        <div class="flex flex-col">
                            <span class="text-white/50 text-xs font-montserrat">Prenume</span>
                            <h1 class="font-soloist text-white">{{ cardData.surname }}</h1>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white/50 text-xs font-montserrat">CNP</span>
                            <h1 class="font-soloist text-white">{{ cardData.id }}</h1>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white/50 text-xs font-montserrat">Semnatura</span>
                            <h1 class=" font-meie-script text-white text-2xl">{{ cardData.name }}</h1>
                        </div>
                    </div>
                </div>
            </div>

            <!-- bottom -->
            <div class="w-full flex gap-2 px-4 pb-2 mt-2 relative z-10">
                <span v-for="n in 20" :key="n"
                    class="block h-1 w-full max-w-[20px] bg-white/20 rounded-full shadow-sm"></span>
            </div>
            <div class="w-full flex flex-row items-center justify-between px-4 mb-4  relative z-10">
                <div class="flex flex-row items-center gap-1">
                    <span class="text-white/30 text-xs font-montserrat font-normal">Data eliberarii:</span>
                    <span class="text-white font-montserrat font-bold text-xs">{{ new
                        Date(cardData.created_at).toLocaleDateString() }}</span>
                </div>
                <span class="text-white font-montserrat font-light text-xs">Los Santos Directie Publica</span>
            </div>
        </div>
    </Transition>
</template>
<script setup>
import { ref, nextTick, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
    showData: {
        type: [String, Object],
        default: null
    },
    showNonce: {
        type: Number,
        default: 0
    },
    processData: {
        type: [String, Object],
        default: null
    },
    processNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;
const visible = ref(false);
const photoCanvas = ref(null);
let hideTimeout = null;

const id_cards_types = ref([
    { name: 'Buletin', type: 'buletin', icon: '/assets/id_card.webp', color: 'from-[#1a5fff] via-[#0d2570] to-[#0a1a4d]' },
    { name: 'Politie', type: 'politie', image: '/assets/id_card_police.webp', color: 'from-[#0519a0] via-[#5478ff] to-[#020b33]' },
    { name: 'Medici', type: 'medici', image: '/assets/id_card_medics.webp', color: 'from-[#ff2642] via-[#a01220] to-[#5a0610]' },
    { name: 'Permis de conducere', type: 'driver_license', image: '/assets/id_card_driver_license.webp', color: 'from-[#c2edaf] via-[#7aa667] to-[#c2edaf]' }
]);

const cardData = ref({
    type: 'buletin',
    title: 'Carte de identitate',
    name: '',
    surname: '',
    id: '',
    age: 0,
    gender: '',
    created_at: Date.now(),
    showAge: true,
    showRank: false,
    showLicenses: false,
    rank: '',
    licenses: '',
    photo: null,
    screenResolution: null
});

const currentCard = ref(id_cards_types.value[0]);

// Function to crop and display headshot
const processHeadshot = (photoBase64OrUrl, screenResolutionJson) => {
    if (!photoBase64OrUrl || !screenResolutionJson) {
        console.log('[IDCard] No photo or resolution provided');
        return;
    }

    const screenResolution = typeof screenResolutionJson === 'string' 
        ? JSON.parse(screenResolutionJson) 
        : screenResolutionJson;

    const canvas = photoCanvas.value;
    if (!canvas) return;
    
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const image = new Image();

    image.onload = () => {
        let cropW, cropH;

        // 1. Handle Drawing & Cropping based on the source format
        if (photoBase64OrUrl.startsWith('data:image')) {
            cropW = image.width;
            cropH = image.height;
            canvas.width = cropW;
            canvas.height = cropH;
            context.drawImage(image, 0, 0);
        } else {
            // It's a full-screen screenshot URL, crop exactly from top-left
            cropW = Math.floor(screenResolution.x * 0.10);
            cropH = Math.floor(screenResolution.y * 0.18);
            canvas.width = cropW;
            canvas.height = cropH;
            context.drawImage(image, 0, 0, cropW, cropH, 0, 0, cropW, cropH);
        }

        // 2. BACKGROUND REMOVER & ENHANCER (Now applies to both!)
       const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // CHROMA KEY: Look for Magenta (High Red, High Blue, Low Green)
            if (r > 150 && b > 150 && g < 100) {
                data[i + 3] = 0; // Make transparent
            } else {
                // If it's NOT magenta, keep it visible and slightly enhance it
                data[i] = Math.min(255, r * 1.1);     // Red
                data[i + 1] = Math.min(255, g * 1.1); // Green
                data[i + 2] = Math.min(255, b * 1.1); // Blue
            }
        }

        // Put processed image data back
        context.putImageData(imageData, 0, 0);

        // Put processed image data back
        console.log('[IDCard] Image displayed, cropped, and background removed successfully');
    };

    image.onerror = () => {
        console.error('[IDCard] Failed to load image into canvas');
    };

    // If it's a URL, bypass caching. If Base64, load directly.
    image.src = photoBase64OrUrl.startsWith('data:') 
        ? photoBase64OrUrl 
        : photoBase64OrUrl + '?t=' + Date.now();
};

const handleProcessScreenshot = async (dataJson) => {
    if (!dataJson) return;
    console.log('[IDCard] Processing screenshot:', dataJson);
    const data = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
    const screenshotName = data.screenshotName;
    const screenResolution = data.screenResolution;

    try {
        const screenshotUrl = `//screenshots/${screenshotName}.webp`;
        console.log('[IDCard] Fetching screenshot from:', screenshotUrl);

        const response = await fetch(screenshotUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status}`);
        }

        const blob = await response.blob();
        console.log('[IDCard] Screenshot blob received, size:', blob.size);

        // Create image from blob to crop it
        const image = new Image();
        const blobUrl = URL.createObjectURL(blob);

        image.onload = () => {
            console.log('[IDCard] Screenshot loaded, cropping and converting to base64');
            const tempCanvas = document.createElement('canvas');
            const context = tempCanvas.getContext('2d');

            const width = screenResolution.x / 11;
            const height = screenResolution.y / 6;

            tempCanvas.width = width;
            tempCanvas.height = height;
            context.drawImage(image, 0, 0, width, height, 0, 0, width, height);

            const base64 = tempCanvas.toDataURL('image/png', 1.0);
            console.log('[IDCard] Base64 ready, length:', base64.length);

            URL.revokeObjectURL(blobUrl);
            mp.trigger('idcard:base64Ready', base64);
        };

        image.onerror = () => {
            console.error('[IDCard] Failed to load image from blob');
            URL.revokeObjectURL(blobUrl);
            mp.trigger('idcard:base64Ready', '');
        };

        image.src = blobUrl;
    } catch (error) {
        console.error('[IDCard] Failed to process screenshot:', error);
        mp.trigger('idcard:base64Ready', '');
    }
};

const handleShowCard = async (cardDataJson) => {
    if (!cardDataJson) return;
    console.log('[IDCard] Showing card:', cardDataJson);
    const data = typeof cardDataJson === 'string' ? JSON.parse(cardDataJson) : cardDataJson;
    cardData.value = data;

    // Find matching card type
    const matchingCard = id_cards_types.value.find(c => c.type === data.type);
    if (matchingCard) {
        currentCard.value = matchingCard;
    }

    // Show card
    visible.value = true;

    // Process headshot after DOM update
    await nextTick();
    if (data.photo && data.screenResolution) {
        console.log('[IDCard] Processing photo, has data:', !!data.photo, !!data.screenResolution);
        processHeadshot(data.photo, data.screenResolution);
    } else {
        console.log('[IDCard] No photo data available');
    }
    // Auto-hide after 5 seconds
    if (hideTimeout) {
        clearTimeout(hideTimeout);
    }
    hideTimeout = setTimeout(() => {
        visible.value = false;
        emit('request-close');
    }, 5000);
};

watch(
    () => props.processNonce,
    () => {
        if (props.processData == null) return;
        handleProcessScreenshot(props.processData);
    },
    { immediate: true }
);

watch(
    () => props.showNonce,
    () => {
        if (props.showData == null) return;
        handleShowCard(props.showData);
    },
    { immediate: true }
);

onMounted(() => {
    if (mp) {
        mp.trigger('idcard:ready');
    }
});

onUnmounted(() => {
    if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
    }
});
</script>

<style scoped>
/* 3D Flip Card Animation */
.flip-card-enter-active {
    animation: flipIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.flip-card-leave-active {
    animation: flipOut 0.5s cubic-bezier(0.6, -0.28, 0.735, 0.045);
}

@keyframes flipIn {
    0% {
        transform: translateY(-50%) rotateY(-90deg) translateX(100px);
        opacity: 0;
    }

    50% {
        opacity: 0.5;
    }

    100% {
        transform: translateY(-50%) rotateY(0deg) translateX(0);
        opacity: 1;
    }
}

@keyframes flipOut {
    0% {
        transform: translateY(-50%) rotateY(0deg) translateX(0) scale(1);
        opacity: 1;
    }

    100% {
        transform: translateY(-50%) rotateY(90deg) translateX(100px) scale(0.8);
        opacity: 0;
    }
}
</style>
