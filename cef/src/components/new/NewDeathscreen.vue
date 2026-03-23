<template>
  <div class="fixed hidden inset-0 w-full h-full bg-transparent overflow-hidden select-none z-50 pointer-events-none flex flex-col items-center">

    <div class="absolute inset-0 z-0 opacity-40" :style="gridStyle"></div>

    <div class="absolute top-12 left-1/2 -translate-x-1/2 flex flex-col z-10 pointer-events-auto">
      <div class="flex h-[42px] bg-[#00000099] border border-white/5 rounded-sm overflow-hidden -blur-sm">
        <div class="w-16 flex items-center justify-center border-r border-white/10 bg-white/[0.02]">
          <span class="text-white/40 font-mono text-[22px] font-medium mt-1">8</span>
        </div>
        <div class="flex items-center justify-center px-6 border-r border-white/10 bg-red-900/20">
          <span class="text-red-600 font-mono text-[22px] font-bold tracking-[0.2em] mt-1 text-shadow-red">2 : 4</span>
        </div>
        <div class="w-16 flex items-center justify-center bg-red-900/20">
          <span class="text-red-600 font-mono text-[22px] font-bold mt-1 text-shadow-red">1</span>
        </div>
      </div>
      <div class="w-full flex justify-end">
         <div class="h-[3px] w-[calc(100%-4rem)] bg-red-600 shadow-[0_0_15px_rgba(220,38,38,1)]"></div>
      </div>
    </div>

    <div class="absolute bottom-[10%] w-full max-w-4xl flex flex-col items-center z-10">

      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[65%] w-80 h-80 opacity-[0.06] pointer-events-none flex items-center justify-center">
        <svg viewBox="0 0 100 100" fill="white" xmlns="http://www.w3.org/2000/svg" class="w-full h-full drop-shadow-lg">
          <path d="M50 5 C20 5 10 30 10 50 C10 68 20 75 28 90 L72 90 C80 75 90 68 90 50 C90 30 80 5 50 5 Z" />
          <ellipse cx="32" cy="55" rx="10" ry="12" fill="black" />
          <ellipse cx="68" cy="55" rx="10" ry="12" fill="black" />
          <path d="M46 75 L54 75 L50 85 Z" fill="black" />
        </svg>
      </div>

      <h3 class="text-[14px] font-bold tracking-[0.25em] uppercase text-red-600 mb-[-15px] z-10 text-shadow-red font-rajdhani">
        You Are
      </h3>
      <h1 class="text-[7rem] font-black tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-[#d1d5db] to-[#6b7280] drop-shadow-[0_5px_8px_rgba(0,0,0,0.8)] z-10 font-michroma">
        Dead
      </h1>

      <p class="max-w-[400px] mt-0 text-[11px] leading-[1.4] text-gray-400/70 uppercase tracking-widest text-center z-10 font-rajdhani font-semibold">
        Lorem Ipsum is simply dummy text of the printing and typesetting industry.
      </p>

      <div class="relative w-[120%] h-24 mt-8 flex items-center justify-center z-10">
        <svg class="absolute w-full h-full text-red-900/30" viewBox="0 0 800 100" preserveAspectRatio="none">
          <path d="M0,50 L250,50 L265,30 L285,90 L300,10 L320,70 L340,40 L360,60 L380,50 L800,50" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        </svg>
        
        <svg class="absolute w-full h-full text-red-600 drop-shadow-[0_0_8px_rgba(220,38,38,0.9)]" viewBox="0 0 800 100" preserveAspectRatio="none">
          <path 
            class="animate-ekg"
            d="M0,50 L250,50 L265,30 L285,90 L300,10 L320,70 L340,40 L360,60 L380,50 L800,50" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2.5" 
            stroke-linejoin="round"
            stroke-dasharray="1000"
            stroke-dashoffset="1000"
          />
          <circle cx="50" cy="50" r="3.5" fill="#dc2626" class="drop-shadow-[0_0_5px_#dc2626]" />
          <circle cx="750" cy="50" r="3.5" fill="#dc2626" class="drop-shadow-[0_0_5px_#dc2626]" />
        </svg>
      </div>

      <div class="w-64 h-[2px] bg-white mt-4 mb-12 shadow-[0_0_10px_rgba(255,255,255,0.8)] z-10"></div>

      <div class="flex gap-14 z-10 pointer-events-auto">
        <div class="group flex items-center space-x-3 cursor-pointer hover:brightness-125 transition-all">
          <div class="key-box">
            <span class="text-xl font-bold text-white font-michroma">E</span>
          </div>
          <div class="flex flex-col justify-center leading-none">
            <span class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 font-rajdhani">To</span>
            <span class="text-[15px] text-white font-bold uppercase tracking-[0.1em] font-michroma">Respawn</span>
          </div>
        </div>

        <div class="group flex items-center space-x-3 cursor-pointer hover:brightness-125 transition-all">
          <div class="key-box">
            <span class="text-xl font-bold text-white font-michroma">G</span>
          </div>
          <div class="flex flex-col justify-center leading-none">
            <span class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 font-rajdhani">To</span>
            <span class="text-[15px] text-white font-bold uppercase tracking-[0.1em] font-michroma">Respawn</span>
          </div>
        </div>

        <div class="group flex items-center space-x-3 cursor-pointer hover:brightness-125 transition-all">
          <div class="key-box">
            <span class="text-xl font-bold text-white font-michroma">N</span>
          </div>
          <div class="flex flex-col justify-center leading-none">
            <span class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 font-rajdhani">To</span>
            <span class="text-[15px] text-white font-bold uppercase tracking-[0.1em] font-michroma">Respawn</span>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const gridStyle = computed(() => {
  return {
    backgroundImage: `
      linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)
    `,
    backgroundSize: '60px 60px',
    // Fades out entirely as it moves up
    maskImage: 'linear-gradient(to top, black 0%, transparent 40%)',
    webkitMaskImage: 'linear-gradient(to top, black 0%, transparent 40%)'
  };
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Michroma&family=Rajdhani:wght@500;600;700&family=Share+Tech+Mono&display=swap');

.font-rajdhani { font-family: 'Rajdhani', sans-serif; }
.font-michroma { font-family: 'Michroma', sans-serif; }
.font-mono { font-family: 'Share Tech Mono', monospace; }

.text-shadow-red {
  text-shadow: 0 0 12px rgba(220, 38, 38, 0.9);
}

/* Specific styling for the keystroke boxes to match the 1:1 image fidelity */
.key-box {
  width: 48px;
  height: 48px;
  background: rgba(20, 20, 20, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  /* Inner top highlight to create that beveled glass look */
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.2), 
              0 4px 6px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  
}

/* EKG Monitor Sweeping Animation */
@keyframes ekg-sweep {
  0% { stroke-dashoffset: 1000; }
  50% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: -1000; }
}

.animate-ekg {
  animation: ekg-sweep 3s linear infinite;
}
</style>