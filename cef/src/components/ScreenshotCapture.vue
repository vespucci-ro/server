<template>
  <div class="screenshot-container">
    <img ref="imageRef" class="screenshot-image" />
    <div class="controls">
      <button @click="takeScreenshot" class="screenshot-button">Take Screenshot</button>
      <button @click="() => generateVideo(5)" class="screenshot-button" :disabled="isGenerating">
        {{ isGenerating ? `Recording... ${capturedFrames}` : 'Record 5s Video' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
//@ts-ignore
import GIF from 'gif.js';

const imageRef = ref<HTMLImageElement | null>(null);
let intervalId: number | null = null;
let currentUrl: string | null = null;
const isGenerating = ref(false);
const capturedFrames = ref(0);

async function takeScreenshot() {
  try {
    const response = await fetch('http://screenshots/take');
    if (!response.ok) {
      console.error('Screenshot failed:', response.status);
      return;
    }

    const blob = await response.blob();
    console.log('Blob received:', blob.size, 'bytes, type:', blob.type);

    // Revoke old URL
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      console.log('Revoked old URL:', currentUrl);
    }

    // Create new URL and update img src
    const url = URL.createObjectURL(blob);
    currentUrl = url;

    if (imageRef.value) {
      imageRef.value.src = url;
      console.log('Updated image src:', url);
    }
  } catch (err) {
    console.error('Screenshot error:', err);
  }
}

async function captureFrame(): Promise<ImageData | null> {
  try {
    const response = await fetch('http://screenshots/take');
    if (!response.ok) return null;

    const blob = await response.blob();

    // Convert blob to Image
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const objectUrl = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };
      image.onerror = (e) => reject(e);
      image.src = objectUrl;
    });

    // Draw to canvas to get ImageData
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);

    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch (err) {
    console.error('Frame capture error:', err);
    return null;
  }
}


async function generateVideo(captureTime: number) {
  isGenerating.value = true;
  capturedFrames.value = 0;

  const frameDelay = 100; // 100ms = 10fps (slower playback)
  const totalFrames = Math.floor((captureTime * 1000) / frameDelay);
  const frames: ImageData[] = [];

  console.log(`Capturing ${totalFrames} frames over ${captureTime} seconds...`);

  // Capture frames
  for (let i = 0; i < totalFrames; i++) {
    const frame = await captureFrame();
    if (frame) {
      frames.push(frame);
      capturedFrames.value = frames.length;
    }
    await new Promise(resolve => setTimeout(resolve, frameDelay));
  }

  console.log(`Captured ${frames.length} frames. Generating GIF...`);

  // Generate GIF
  const gif = new GIF({
    workers: 2,
    quality: 10,
    width: frames[0].width,
    height: frames[0].height,
    workerScript: '/gif.worker.js'
  });

  frames.forEach(frame => {
    gif.addFrame(frame, { delay: frameDelay });
  });

  gif.on('finished', (blob: Blob) => {
    console.log('GIF generated:', blob.size, 'bytes');

    // Display the GIF
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    const url = URL.createObjectURL(blob);
    currentUrl = url;

    if (imageRef.value) {
      imageRef.value.src = url;
    }

    isGenerating.value = false;
    capturedFrames.value = 0;
  });

  gif.render();
}

onMounted(() => {
//   intervalId = setInterval(() => {
//     takeScreenshot();
//   }, 50);
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
  }
});
</script>

<style scoped>
.screenshot-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
}

.screenshot-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.controls {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10000;
  display: flex;
  gap: 12px;
}

.screenshot-button {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  background: rgba(59, 130, 246, 0.9);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.2s ease;
}

.screenshot-button:hover:not(:disabled) {
  background: rgba(59, 130, 246, 1);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.screenshot-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.screenshot-button:active {
  transform: translateY(0);
}
</style>
