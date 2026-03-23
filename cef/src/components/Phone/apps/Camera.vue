<template>
    <div class="w-full h-full flex flex-col bg-black relative overflow-hidden">
        <!-- Header -->
        <div class="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 pt-12 bg-gradient-to-b from-black/80 to-transparent">
            <button @click="closeCamera" class="text-white text-sm hover:text-[#ff3251] transition-colors">
            <i class="fa-solid fa-xmark text-xl"></i>
            </button>
            <div class="flex items-center gap-2 text-white text-xs font-semibold">
                <span v-if="isRecording" class="recording-dot"></span>
                <span v-if="isRecording">{{ recordingTime }}</span>
            </div>
            <div class="flex items-center ml-3 gap-3">
                <button
                    @click="setCameraMode('video')"
                    :class="cameraMode === 'video' ? 'text-white text-xs px-4 py-1.5 rounded-full bg-[#ff3251] font-semibold' : 'text-white/50 text-xs px-4 py-1.5 rounded-full bg-white/10'"
                >
                    VIDEO
                </button>
                <button
                    @click="setCameraMode('photo')"
                    :class="cameraMode === 'photo' ? 'text-white text-xs px-4 py-1.5 rounded-full bg-[#ff3251] font-semibold' : 'text-white/50 text-xs px-4 py-1.5 rounded-full bg-white/10'"
                >
                    PHOTO
                </button>
                <button class="text-white/50 text-xs px-4 py-1.5 rounded-full bg-white/10">
                    PORTRAIT
                </button>
            </div>
            <div class="w-8"></div>
        </div>

        <!-- Camera Viewfinder / Preview -->
        <div class="flex-1 flex items-center justify-center bg-gray-950 relative">
            <!-- Photo Preview -->
            <div v-if="capturedPhoto" class="absolute inset-0 flex items-center justify-center bg-black z-30 overflow-hidden">
                <div class="relative w-full h-full flex items-center justify-center">
                    <img
                        :src="capturedPhoto"
                        alt="Captured photo"
                        :class="[
                            'h-full',
                            isSelfieMode ? 'camera-crop-selfie' : 'camera-crop-normal'
                        ]"
                    />
                </div>

                <!-- Photo Actions -->
                <div class="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-4">
                    <button
                        @click="discardPhoto"
                        class="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-all"
                    >
                        <i class="fa-solid fa-trash text-lg"></i>
                    </button>
                    <button
                        @click="savePhotoToGallery"
                        class="w-14 h-14 rounded-full bg-[#ff3251] flex items-center justify-center text-white hover:bg-[#ff3251]/80 transition-all font-semibold"
                    >
                        <i class="fa-solid fa-check text-xl"></i>
                    </button>
                </div>
            </div>

            <!-- Taking Photo Animation -->
            <div v-if="isTakingPhoto" class="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20">
                <div class="relative">
                    <div class="w-16 h-16 border-4 border-[#ff3251] border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p class="text-white text-sm mt-4 animate-pulse">Taking photo...</p>
            </div>

            <!-- Live Camera Preview -->
            <div v-if="cameraActive && !capturedPhoto" class="absolute inset-0 flex items-center justify-center bg-black z-10 overflow-hidden">
                <img
                    v-if="livePreviewUrl"
                    :src="livePreviewUrl"
                    alt="Live preview"
                    :class="[
                        'w-full h-full',
                        isSelfieMode ? 'camera-crop-selfie' : 'camera-crop-normal'
                    ]"
                />
            </div>

            <!-- Camera Placeholder (when camera not active) -->
            <div v-if="!cameraActive && !capturedPhoto" class="flex flex-col items-center justify-center text-white/50">
                <i class="fa-solid fa-camera text-6xl mb-4"></i>
                <p class="text-sm">Camera viewfinder</p>
            </div>

            <!-- Flash Effect -->
            <div v-if="flashEffect" class="absolute inset-0 bg-white z-40 animate-flash"></div>
        </div>

        <!-- Bottom Controls -->
        <div v-if="!capturedPhoto" class="absolute bottom-0 left-0 right-0 z-20 pb-8 pt-6 bg-gradient-to-t from-black/90 to-transparent">
            <div class="flex items-center justify-center gap-8 px-8">
                <!-- Gallery Preview (Left) -->
                <button class="w-12 h-12 rounded-lg overflow-hidden border-2 border-white/30 bg-white/10 flex items-center justify-center">
                    <i class="fa-solid fa-image text-white/50"></i>
                </button>

                <!-- Shutter Button (Center) -->
                <button
                    @click="handleShutter"
                    :disabled="isTakingPhoto"
                    class="relative w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <div
                        :class="[
                            'w-16 h-16 rounded-full',
                            cameraMode === 'video' && isRecording ? 'bg-red-600' : 'bg-white'
                        ]"
                    ></div>
                </button>

                <!-- Switch Camera Button (Right) -->
                <button
                    @click="switchCamera"
                    class="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-all"
                >
                    <i class="fa-solid fa-rotate text-xl"></i>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { phoneData } from '../composables';

// Camera FPS Configuration
const cameraConfig = {
    recordingFPS: 20,  // FPS for video recording
    previewFPS: 20     // FPS for live preview
};

// Auto-calculated delays from FPS
const recordingDelay = computed(() => Math.round(1000 / cameraConfig.recordingFPS));
const previewDelay = computed(() => Math.round(1000 / cameraConfig.previewFPS));

// State
const cameraActive = ref(false);
const isTakingPhoto = ref(false);
const flashEffect = ref(false);
const capturedPhoto = ref(null);
const currentPhotoData = ref(null);
const isSelfieMode = ref(false);
const takePhotoTimeoutId = ref(null);
const cameraMode = ref('photo');
const isRecording = ref(false);
const recordedSeconds = ref(0);
const recordingTimerId = ref(null);
const livePreviewUrl = ref(null);
const previewIntervalId = ref(null);
let previewCurrentUrl = null;
const recordingCanvas = document.createElement('canvas');
const mediaRecorder = ref(null);
const recordedChunks = ref([]);

const mp = window.mp;

const recordingTime = computed(() => {
    const mins = String(Math.floor(recordedSeconds.value / 60)).padStart(2, '0');
    const secs = String(recordedSeconds.value % 60).padStart(2, '0');
    return `${mins}:${secs}`;
});

// Methods
const closeCamera = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:camera:close');
    }
    phoneData.value.currentApp = null;
};

const switchCamera = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:camera:switch');
    }
};

const setCameraMode = (mode) => {
    if (isRecording.value) return;
    cameraMode.value = mode;
};

const takePhoto = async () => {
    if (isTakingPhoto.value) return;

    console.log('[CAMERA UI] Taking photo');

    // Flash effect
    flashEffect.value = true;
    setTimeout(() => {
        flashEffect.value = false;
    }, 100);

    // Show taking photo animation
    isTakingPhoto.value = true;
    if (takePhotoTimeoutId.value) {
        clearTimeout(takePhotoTimeoutId.value);
    }
    takePhotoTimeoutId.value = setTimeout(() => {
        if (isTakingPhoto.value) {
            console.error('[CAMERA UI] Photo capture timeout');
            isTakingPhoto.value = false;
        }
    }, 6000);

    // Trigger photo capture on client
    if (typeof mp !== 'undefined') {
        console.log('[CAMERA UI] Triggering phone:camera:takePhoto event');
        mp.trigger('phone:camera:takePhoto');
    } else {
        console.error('[CAMERA UI] mp is undefined!');
        isTakingPhoto.value = false;
    }
};

const captureFrame = async (updatePreview = false) => {
    try {
        const response = await fetch('http://screenshots/take');
        if (!response.ok) return null;
        const blob = await response.blob();

        const objectUrl = URL.createObjectURL(blob);
        if (updatePreview) {
            if (previewCurrentUrl) {
                URL.revokeObjectURL(previewCurrentUrl);
            }
            previewCurrentUrl = objectUrl;
            livePreviewUrl.value = objectUrl;
        }

        const img = await new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = (e) => reject(e);
            image.src = objectUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0);
        const frameData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        if (!updatePreview) {
            URL.revokeObjectURL(objectUrl);
        }
        return frameData;
    } catch (err) {
        console.error('[CAMERA UI] Frame capture error:', err);
        return null;
    }
};

const captureFrameBitmap = async () => {
    try {
        const response = await fetch('http://screenshots/take');
        if (!response.ok) return null;
        const blob = await response.blob();

        // Create an image element and load the blob
        const img = await new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = (e) => reject(e);
            image.src = URL.createObjectURL(blob);
        });

        // Draw to a temporary canvas to get ImageData
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0);

        // Clean up
        URL.revokeObjectURL(img.src);

        // Return the image element (can be drawn directly to canvas)
        return img;
    } catch (err) {
        console.error('[CAMERA UI] Frame capture error:', err);
        return null;
    }
};

const updateLivePreview = async () => {
    try {
        const response = await fetch('http://screenshots/take');
        if (!response.ok) return;
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        if (previewCurrentUrl) {
            URL.revokeObjectURL(previewCurrentUrl);
        }
        previewCurrentUrl = url;
        livePreviewUrl.value = url;
    } catch (err) {
        console.error('[CAMERA UI] Live preview error:', err);
    }
};

const startPreview = () => {
    if (previewIntervalId.value) return;
    updateLivePreview();
    previewIntervalId.value = setInterval(updateLivePreview, previewDelay.value);
};

const stopPreview = () => {
    if (previewIntervalId.value) {
        clearInterval(previewIntervalId.value);
        previewIntervalId.value = null;
    }
    if (previewCurrentUrl) {
        URL.revokeObjectURL(previewCurrentUrl);
        previewCurrentUrl = null;
    }
    livePreviewUrl.value = null;
};

const startRecordingTimer = () => {
    recordedSeconds.value = 0;
    if (recordingTimerId.value) clearInterval(recordingTimerId.value);
    recordingTimerId.value = setInterval(() => {
        recordedSeconds.value += 1;
    }, 1000);
};

const stopRecordingTimer = () => {
    if (recordingTimerId.value) {
        clearInterval(recordingTimerId.value);
        recordingTimerId.value = null;
    }
};

const startRecording = async () => {
    if (isRecording.value) return;
    isRecording.value = true;
    recordedChunks.value = [];
    startRecordingTimer();

    console.log('[CAMERA UI] Starting recording...');

    const width = 720;
    const height = 1280;
    recordingCanvas.width = width;
    recordingCanvas.height = height;
    const ctx = recordingCanvas.getContext('2d', { alpha: false });

    const stream = recordingCanvas.captureStream(30);
    console.log('[CAMERA UI] Canvas stream created');

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

    console.log('[CAMERA UI] Using mimeType:', mimeType);

    mediaRecorder.value = new MediaRecorder(stream, {
        mimeType: mimeType,
        videoBitsPerSecond: 2500000
    });

    mediaRecorder.value.ondataavailable = (e) => {
        if (e.data.size > 0) {
            recordedChunks.value.push(e.data);
            console.log('[CAMERA UI] Recorded chunk:', e.data.size, 'bytes, total chunks:', recordedChunks.value.length);
        }
    };

    mediaRecorder.value.onerror = (e) => {
        console.error('[CAMERA UI] MediaRecorder error:', e);
    };

    mediaRecorder.value.start(100); // Emit data every 100ms
    console.log('[CAMERA UI] MediaRecorder started');

    let frameCount = 0;
    while (isRecording.value) {
        const img = await captureFrameBitmap();

        if (img) {
            const sRatio = img.width / img.height;
            const dRatio = width / height;
            let sx, sy, sWidth, sHeight;

            if (sRatio > dRatio) {
                sHeight = img.height;
                sWidth = sHeight * dRatio;
                sx = (img.width - sWidth) / 2;
                sy = 0;
            } else {
                sWidth = img.width;
                sHeight = sWidth / dRatio;
                sx = 0;
                sy = (img.height - sHeight) / 2;
            }

            ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);
            frameCount++;
            if (frameCount % 30 === 0) {
                console.log('[CAMERA UI] Captured', frameCount, 'frames');
            }
        } else {
            console.warn('[CAMERA UI] Failed to capture bitmap');
        }

        await new Promise(r => setTimeout(r, 10));
    }

    console.log('[CAMERA UI] Recording loop ended, total frames:', frameCount);
};

const stopRecording = async () => {
    if (!isRecording.value || !mediaRecorder.value) return;

    isRecording.value = false;
    stopRecordingTimer();

    mediaRecorder.value.stop();

    await new Promise(resolve => {
        mediaRecorder.value.onstop = resolve;
    });

    console.log('[CAMERA UI] Recording stopped, chunks:', recordedChunks.value.length);
    const blob = new Blob(recordedChunks.value, { type: 'video/webm' });
    console.log('[CAMERA UI] Blob created, size:', blob.size);
    const videoId = `video_${Date.now()}`;

    if (blob.size === 0) {
        console.error('[CAMERA UI] Blob is empty, cannot save video');
        if (!capturedPhoto.value && cameraActive.value) {
            startPreview();
        }
        return;
    }

    try {
        const response = await fetch('/api/camera/save-video', {
            method: 'POST',
            headers: {
                'X-Video-Id': videoId,
                'Content-Type': 'video/webm'
            },
            body: blob
        });

        const result = await response.json();
        console.log('[CAMERA UI] Save response:', result);

        if (typeof mp !== 'undefined') {
            mp.trigger('phone:camera:saveVideoMeta', videoId);
        }

        currentPhotoData.value = { videoId, videoUrl: result.path, success: true };
        capturedPhoto.value = result.path;

        if (!capturedPhoto.value && cameraActive.value) {
            startPreview();
        }
    } catch (e) {
        console.error('[CAMERA UI] Upload failed', e);
    }
};

const handleShutter = () => {
    if (cameraMode.value === 'photo') {
        takePhoto();
        return;
    }

    if (isRecording.value) {
        stopRecording();
    } else {
        startRecording();
    }
};

const fetchScreenshotBase64 = async (photoId) => {
    const screenshotUrl = `//screenshots/${photoId}.webp`;
    try {
        const response = await fetch(screenshotUrl, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Failed to fetch screenshot: ${response.status}`);
        }
        const blob = await response.blob();
        return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (e) {
        console.error('[CAMERA UI] Error fetching screenshot:', e);
        return null;
    }
};

const fetchScreenshotBlob = async (photoId) => {
    const screenshotUrl = `//screenshots/${photoId}.webp`;
    try {
        const response = await fetch(screenshotUrl, { cache: 'no-store' });
        console.log('[CAMERA UI] fetchScreenshotBlob response:', response);
        if (!response.ok) {
            throw new Error(`Failed to fetch screenshot: ${response.status}`);
        }
        return await response.blob();
    } catch (e) {
        console.error('[CAMERA UI] Error fetching screenshot (blob):', e);
        return null;
    }
};

const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !capturedPhoto.value && !isTakingPhoto.value) {
        handleShutter();
    } else if (e.key === 'Escape') {
        if (capturedPhoto.value) {
            discardPhoto();
        } else {
            closeCamera();
        }
    }
};

const discardPhoto = () => {
    console.log('[CAMERA UI] Discarding photo');
    capturedPhoto.value = null;
    currentPhotoData.value = null;
    if (cameraMode.value === 'video') {
        recordedSeconds.value = 0;
    }
    if (cameraActive.value) {
        startPreview();
    }
};

const savePhotoToGallery = () => {
    console.log('[CAMERA UI] Saving photo to gallery');
    if (!currentPhotoData.value) {
        console.error('[CAMERA UI] No photo data to save');
        return;
    }

    // Photo is already saved via the screenshotReady handler
    // Just close the camera and return to gallery
    phoneData.value.currentApp = null;
};

// Event listeners
onMounted(() => {
    console.log('[CAMERA UI] Camera app mounted');

    // Open camera on mount
    if (typeof mp !== 'undefined') {
        console.log('[CAMERA UI] Opening camera');
        mp.trigger('phone:camera:open');
        cameraActive.value = true;
        startPreview();
    } else {
        console.error('[CAMERA UI] mp is undefined on mount!');
    }

    // Listen for photo taken event
    if (typeof mp !== 'undefined') {
        mp.events.add('phone:camera:photoTaken', (photoDataJson) => {
            console.log('[CAMERA UI] Photo taken event received:', photoDataJson);
            const photoData = JSON.parse(photoDataJson);

            if (photoData.success) {
                currentPhotoData.value = photoData;
                isSelfieMode.value = photoData.isSelfie || false;
                console.log('[CAMERA UI] Photo saved successfully:', photoData);
                // Display the photo using the URL returned from API
                capturedPhoto.value = photoData.photoUrl;
                stopPreview();
                isTakingPhoto.value = false;
                if (takePhotoTimeoutId.value) {
                    clearTimeout(takePhotoTimeoutId.value);
                    takePhotoTimeoutId.value = null;
                }
            } else {
                console.error('[CAMERA UI] Photo failed:', photoData.error);
                isTakingPhoto.value = false;
                // TODO: Show error message
                if (takePhotoTimeoutId.value) {
                    clearTimeout(takePhotoTimeoutId.value);
                    takePhotoTimeoutId.value = null;
                }
            }
        });

        mp.events.add('phone:camera:screenshotReady', async (payload) => {
            try {
                const data = JSON.parse(payload);
                const imageBlob = await fetchScreenshotBlob(data.photoId);
                if (!imageBlob) {
                    console.error('[CAMERA UI] Failed to get screenshot blob');
                    isTakingPhoto.value = false;
                    return;
                }

                console.log('[CAMERA UI] Blob details:', {
                    size: imageBlob.size,
                    type: imageBlob.type
                });

                // Preview from screenshots:// while saving
                capturedPhoto.value = `//screenshots/${data.photoId}.webp`;
                stopPreview();

                const response = await fetch('/api/camera/save-photo', {
                    method: 'POST',
                    headers: {
                        'X-Photo-Id': data.photoId
                    },
                    body: imageBlob
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('[CAMERA UI] API request failed:', response.status, errorText);
                    isTakingPhoto.value = false;
                    return;
                }

                const result = await response.json();
                console.log('[CAMERA UI] API response:', result)
                if (!result.success) {
                    console.error('[CAMERA UI] Failed to save photo via API:', result.message || result.error);
                    isTakingPhoto.value = false;
                    return;
                }

                // Save DB meta via client/server
                if (typeof mp !== 'undefined') {
                    mp.trigger('phone:camera:savePhotoMeta', data.photoId);
                }

                currentPhotoData.value = { photoId: data.photoId, photoUrl: result.path, success: true };
                capturedPhoto.value = result.path;
                stopPreview();
                isTakingPhoto.value = false;
                if (takePhotoTimeoutId.value) {
                    clearTimeout(takePhotoTimeoutId.value);
                    takePhotoTimeoutId.value = null;
                }
            } catch (e) {
                console.error('[CAMERA UI] screenshotReady handler error:', e);
                isTakingPhoto.value = false;
            }
        });

        mp.events.add('phone:camera:modeSwitched', (selfieMode) => {
            console.log('[CAMERA UI] Camera mode switched:', selfieMode);
            isSelfieMode.value = selfieMode;
        });
    }

    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
});

onUnmounted(() => {
    console.log('[CAMERA UI] Camera app unmounted');

    // Close camera on unmount
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:camera:close');
    }
    cameraActive.value = false;
    stopPreview();
    stopRecordingTimer();
    isRecording.value = false;

    document.removeEventListener('keydown', handleKeyPress);
});
</script>

<style scoped>
/* Camera crop styles */
.camera-crop-selfie {
    object-fit: cover;
    object-position: 30% center;
    /* Shifted to show more of the left side */
}

.camera-crop-normal {
    object-fit: cover;
    object-position: center;

}

.recording-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    background: #ff3251;
    box-shadow: 0 0 8px rgba(255, 50, 81, 0.8);
}

@keyframes flash {
    0% {
        opacity: 0;
    }
    50% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}

.animate-flash {
    animation: flash 0.2s ease-out;
}
</style>
