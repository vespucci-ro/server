<template>
  <div v-if="isVisible" class="skill-check-wrapper">
    <div class="skill-check-card">
      
      <div class="card-header">
        <h2 class="title">Skill Check</h2>
        <div class="status">
          <span class="step">{{ currentHits }}/{{ totalSteps }}</span>
          <span class="diamond"></span>
          <span class="difficulty">{{ difficultyText }}</span>
        </div>
      </div>

      <div class="card-body">
        
        <div class="dial-container">
          <svg viewBox="0 0 100 100" class="dial-svg">
            <circle 
              cx="50" cy="50" r="44" 
              fill="#26040a" 
              stroke="#400812" 
              stroke-width="8" 
              transform="rotate(-90 50 50)" 
            />
            
            <circle 
              cx="50" cy="50" r="44" 
              fill="transparent" 
              stroke="#ff3251" 
              stroke-width="8" 
              stroke-dasharray="46 276.46" 
              :stroke-dashoffset="redZoneOffset" 
              stroke-linecap="round"
              transform="rotate(-90 50 50)" 
            />
            
            <g :transform="`rotate(${currentAngle} 50 50)`">
              <rect x="48" y="1" width="4" height="10" fill="#ffffff" rx="1" />
            </g>
          </svg>
          
          <div class="center-x-btn" @click="checkHit" style="cursor: pointer;">
            SPACE
          </div>
        </div>

        <div class="instructions-container">
          <h3 class="instructions-title">Instructiuni</h3>
          <p class="instructions-text">
            Apasa <span class="kbd">SPACE</span> cand <span class="highlight-white">linia alba</span> este pe <span class="highlight-red">zona roșie</span>
          </p>
          
          <div class="hex-row">
            <div 
              v-for="n in totalSteps" 
              :key="n" 
              class="hex"
              :class="{
                'hex-white': n <= currentHits,
                'hex-red': n === currentHits + 1 && isPlaying,
                'hex-dark': n > currentHits + 1 || (!isPlaying && n > currentHits),
                'hex-pulse': n === currentHits + 1 && isPlaying
              }"
            >
              <i v-if="n <= currentHits" class="fa-solid fa-check"></i>
              <i v-else-if="n === currentHits + 1 && isPlaying" class="fa-solid fa-spinner fa-spin"></i>
              <i v-else class="fa-solid fa-lock"></i>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, onMounted } from 'vue';

// State variables
const difficultyText = ref('Easy');
const currentHits = ref(0);
const totalSteps = ref(4);
const isPlaying = ref(false);
const isVisible = ref(false);
const currentAngle = ref(0); 
const redZoneOffset = ref(-70);
const redZoneWidth = ref(60); // degrees
const mp = window.mp;
let animationId = null;
let speed = 2; 

/**
 * Starts the skill check
 */
const startSkill = (difficulty = 'Easy', requiredSteps = 4) => {
  difficultyText.value = difficulty;
  totalSteps.value = requiredSteps;
  currentHits.value = 0;
  isPlaying.value = true;
  isVisible.value = true; // Show UI immediately
  currentAngle.value = Math.random() * 360;
  randomizeRedZone();
  
  switch(difficulty.toLowerCase()) {
    case 'medium': speed = 4; break;
    case 'hard': speed = 6; break;
    case 'extreme': speed = 8; break;
    case 'easy': default: speed = 2.5; break;
  }

  if (animationId) cancelAnimationFrame(animationId);
  animateDial();
};

const randomizeRedZone = () => {
    // Randomize the red zone position (0 to 360)
    // -redZoneOffset is roughly the start angle in degrees if we consider rotate(-90)
    // Let's just randomize a value and use it in the template
    redZoneOffset.value = -(Math.random() * 200 + 50); 
};

/**
 * Check if current angle is within the red zone
 */
const checkHit = () => {
    if (!isPlaying.value) return;

    // Calculate normalized red zone start and end in degrees
    // Dashoffset is in pixels, let's convert or just use a simpler method.
    // Actually, let's just use degree-based logic for the red zone for easier calc.
    // The dashoffset -70 on 276.46 circ: 
    // offset_deg = (-70 / 276.46) * 360 = -91.1 deg
    // rotate(-90) adds another -90.
    
    // Simpler: Let's use a degree variable for red zone and bind it to stroke-dashoffset
    const arcLengthPx = 46;
    const circ = 2 * Math.PI * 44;
    const arcDeg = (arcLengthPx / circ) * 360; // ~60 deg
    
    const currentRedStart = ((-redZoneOffset.value) / circ) * 360;
    const currentRedEnd = currentRedStart + arcDeg;
    
    const normalizedAngle = currentAngle.value % 360;
    
    // Check hit
    let isHit = false;
    if (currentRedEnd > 360) {
        isHit = (normalizedAngle >= currentRedStart || normalizedAngle <= (currentRedEnd - 360));
    } else {
        isHit = (normalizedAngle >= currentRedStart && normalizedAngle <= currentRedEnd);
    }

    if (isHit) {
        currentHits.value++;
        isVisible.value = true; // Show UI after successful first hit
        let s = new Audio('/skilltestgood.mp3')
        s.volume = 0.05;
        s.play();
        if (currentHits.value >= totalSteps.value) {
            finish(true);
        } else {
            randomizeRedZone();
            // Optional: increase speed slightly?
            speed += 0.2;
        }
    } else {
        let s = new Audio('/skilltestbad.mp3')
        s.volume = 0.05;
        s.play();
        finish(false);
    }
};

const finish = (success) => {
    isPlaying.value = false;
    isVisible.value = false;
    if (animationId) cancelAnimationFrame(animationId);
    
    if (mp) {
        mp.trigger('Skillcheck:Result', success);
    }
};

const animateDial = () => {
  currentAngle.value = (currentAngle.value + speed) % 360;
  animationId = requestAnimationFrame(animateDial);
};

// Handle keys
const handleKeyDown = (e) => {
    if (!isPlaying.value) return;
    if (e.key.toLowerCase() === 'x' || e.code === 'Space') {
        checkHit();
    }
};

onMounted(() => {
  // We handle inputs via the window.triggerSpace bridge from the client to avoid focus issues
  // and prevent double-triggering when the browser does have focus.
  
    mp.events.add('Skillcheck:Start', (difficulty, steps) => {
        startSkill(difficulty, steps || 4);
    });
  
  // Bridge for old triggerSpace if needed
  window.triggerSpace = () => {
      if (isPlaying.value) checkHit();
  };
});

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId);
  delete window.triggerSpace;
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

.skill-check-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  box-sizing: border-box;
}

.skill-check-card {
  width: 520px;
  background: linear-gradient(180deg, #181a1c 0%, #111213 100%);
  border: 1px solid #282a2d;
  border-radius: 12px;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

/* Header Styles */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #282a2d;
  background: rgba(255, 255, 255, 0.02);
}

.title {
  margin: 0;
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}

.step {
  color: #7b7d80;
}

.diamond {
  width: 6px;
  height: 6px;
  background-color: #ff3251;
  transform: rotate(45deg);
  display: inline-block;
  border-radius: 1px;
}

.difficulty {
  color: #ff3251;
}

/* Body Styles */
.card-body {
  display: flex;
  padding: 24px 20px 32px 20px;
  gap: 32px;
}

/* Dial Component */
.dial-container {
  position: relative;
  width: 130px;
  height: 130px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dial-svg {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.center-x-btn {
  width: 80px;
  height: 44px;
  background-color: #120204;
  border-radius: 8px;
  color: #ff3251;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 0 1px #300810, 0 4px 10px rgba(0, 0, 0, 0.4);
  z-index: 2;
  transition: transform 0.1s, background-color 0.1s;
}

.center-x-btn:active {
  transform: scale(0.95);
  background-color: #1a0407;
}

/* Instructions Component */
.instructions-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.instructions-title {
  color: #ff3251;
  margin: 0 0 12px 0;
  font-size: 18px;
  font-weight: 600;
}

.instructions-text {
  color: #7b7d80;
  font-size: 14px;
  line-height: 1.5;
  margin: 0 0 20px 0;
}

.kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #3b3d40;
  color: #ffffff;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 13px;
  margin: 0 2px;
}

.highlight-white {
  color: #ffffff;
  font-weight: 600;
}

.highlight-red {
  color: #ff3251;
  font-weight: 600;
}

/* Hexagon Row */
.hex-row {
  display: flex;
  gap: 12px;
}

.hex {
  width: 46px;
  height: 52px;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.3s ease;
}

.hex-white {
  background-color: #ffffff;
  color: #111213;
}

.hex-red {
  background-color: #ff3251;
  color: #111213;
}

.hex-dark {
  background-color: #212325;
  color: #18191a;
}

@keyframes hex-pulse {
  0% { transform: scale(1); filter: brightness(1); }
  50% { transform: scale(1.05); filter: brightness(1.2); }
  100% { transform: scale(1); filter: brightness(1); }
}

.hex-pulse {
  animation: hex-pulse 1.5s infinite ease-in-out;
}
</style>