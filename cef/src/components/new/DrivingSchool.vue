<template>
  <div v-if="isVisible" class="fixed m-auto inset-0 w-[150vh] h-[90vh] bg-neutral-950 flex flex-col overflow-hidden shadow-2xl rounded-xl
    border border-neutral-800">
    <!-- Header -->
    <div class="w-full h-24 border-b border-neutral-800 flex flex-row items-stretch bg-neutral-900 z-10 shadow-sm">
      <div class="flex items-center h-full min-w-[300px]">
        <div class="p-4 border-r border-neutral-800 bg-neutral-900 h-full flex items-center justify-center">
          <img :src="'/lscity.webp'" class="w-16 h-16 object-contain" />
        </div>
        <div class="flex flex-col items-start ml-10 justify-center">
          <span class="text-white font-montserrat font-bold text-2xl uppercase tracking-tighter leading-tight">Examen
            Auto</span>
          <span class="text-neutral-400 font-montserrat text-sm uppercase tracking-widest mt-1">
            {{ currentView === 'select_exam_type' ? 'Selectează categoria de examen' : 'Chestionar Teoretic' }}
          </span>
        </div>
      </div>

      <!-- Stats Header for Test -->
      <div v-if="currentView === 'in_test'" class="flex items-stretch justify-center h-full flex-1">
        <div class="flex flex-col items-center justify-center px-10 border-l border-neutral-800 h-full">
          <span class="text-white font-montserrat font-black text-2xl">{{ totalQuestions }}</span>
          <span
            class="text-neutral-400 font-montserrat text-[10px] uppercase font-bold tracking-widest leading-none mt-1">Întrebări
            inițiale</span>
        </div>
        <div class="flex flex-col items-center justify-center px-10 border-l border-neutral-800 h-full">
          <span class="text-white font-montserrat font-black text-2xl">{{ questions.length }}</span>
          <span
            class="text-neutral-400 font-montserrat text-[10px] uppercase font-bold tracking-widest leading-none mt-1">Întrebări
            rămase</span>
        </div>
        <div
          class="flex flex-col items-center justify-center px-16 bg-neutral-800 border-l border-neutral-800 min-w-[200px] h-full">
          <span class="text-white font-montserrat font-black text-4xl tabular-nums">{{ formattedTime }}</span>
        </div>
        <div class="flex flex-col items-center justify-center px-10 border-l border-neutral-800 h-full">
          <span class="text-green-600 font-montserrat font-black text-2xl">{{ correctCount }}</span>
          <span
            class="text-neutral-400 font-montserrat text-[10px] uppercase font-bold tracking-widest leading-none mt-1">Răspunsuri
            corecte</span>
        </div>
        <div class="flex flex-col items-center justify-center px-10 border-l border-neutral-800 h-full">
          <span class="text-[#cf1935] font-montserrat font-black text-2xl">{{ wrongCount }}</span>
          <span
            class="text-neutral-400 font-montserrat text-[10px] uppercase font-bold tracking-widest leading-none mt-1">Răspunsuri
            greșite</span>
        </div>
      </div>

      <div v-if="currentView === 'result'" class="flex flex-col items-center px-10 justify-center h-full flex-1">
        <span class="text-neutral-400 font-montserrat text-sm italic">{{ isPassed ? 'Felicitări!' : 'Ne pare rău'
        }}</span>
      </div>

      <div class="h-full flex items-center justify-center border-l border-neutral-800 ml-auto">
        <button @click="closeUI"
          class="px-10 text-neutral-500 hover:text-white transition-colors h-full flex items-center justify-center">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
    </div>

    <div class="w-full h-full flex flex-col items-center relative overflow-hidden">
      <!-- SELECTION VIEW -->
      <div v-if="currentView === 'select_exam_type'"
        class="flex flex-col items-center justify-center w-full h-full gap-10 p-10">
        <div class="flex flex-row gap-6 items-center justify-center w-full flex-1 max-h-[65vh]">
          <div v-for="examType in examTypes" :key="examType.id" @click="selectedExamId = examType.id" :class="[
            'flex border flex-col items-center justify-between w-80 h-full transition-all duration-300 cursor-pointer group hover:scale-[1.02] rounded-sm',
            selectedExamId === examType.id ? 'border-[#cf1935] bg-neutral-900 shadow-xl' : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'
          ]">
            <div :class="[
              'w-full text-center px-4 py-4 transition-colors duration-300',
              selectedExamId === examType.id ? 'bg-[#cf1935]' : 'bg-neutral-800'
            ]">
              <span :class="[
                'font-montserrat font-black text-xs tracking-[0.3em] uppercase transition-colors',
                selectedExamId === examType.id ? 'text-white' : 'text-neutral-400'
              ]">Categoria {{ examType.name }}</span>
            </div>

            <div class="flex flex-col items-center justify-center gap-6 p-8 text-center flex-1">
              <div :class="[
                'w-20 h-20 rounded-full flex items-center justify-center border transition-all duration-500',
                selectedExamId === examType.id ? 'bg-[#cf1935]/10 border-[#cf1935] scale-110 shadow-lg' : 'bg-neutral-800 border-neutral-800 group-hover:border-neutral-700'
              ]">
                <i :class="['fas text-3xl transition-transform duration-500',
                  getIconForCategory(examType.id),
                  selectedExamId === examType.id ? 'text-[#cf1935]' : 'text-neutral-500 group-hover:text-neutral-300 group-hover:scale-110'
                ]"></i>
              </div>
              <div class="flex flex-col gap-2">
                <span :class="[
                  'font-montserrat font-black text-4xl uppercase tracking-tighter transition-colors',
                  selectedExamId === examType.id ? 'text-white' : 'text-neutral-500 group-hover:text-neutral-300'
                ]">{{ examType.description }}</span>
                <span class="text-neutral-600 font-montserrat text-[10px] uppercase font-bold tracking-[0.2em]">Examen
                  Teoretic</span>
              </div>
            </div>

            <div :class="[
              'w-full text-center px-4 py-5 transition-colors duration-300 border-t',
              selectedExamId === examType.id ? 'bg-[#cf1935]/5 border-[#cf1935]/20' : 'bg-neutral-800/50 border-neutral-800'
            ]">
              <span :class="[
                'font-montserrat font-bold text-2xl transition-all',
                selectedExamId === examType.id ? 'text-[#cf1935] scale-110' : 'text-neutral-500'
              ]">{{ formatMoney(examType.price) }}</span>
            </div>
          </div>
        </div>

        <!-- Confirm Button -->
        <Transition enter-active-class="transition-all duration-500 ease-out"
          enter-from-class="opacity-0 translate-y-10 scale-95" enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition-all duration-300 ease-in"
          leave-from-class="opacity-100 translate-y-0 scale-100" leave-to-class="opacity-0 translate-y-10 scale-95">
          <div v-if="selectedExamId" class="flex flex-col items-center gap-4">
            <button @click="generateTest"
              class="px-20 py-5 bg-[#cf1935] hover:bg-[#b0152d] text-white font-montserrat font-black text-xl uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95 group relative overflow-hidden rounded-sm">
              <div
                class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer">
              </div>
              <span class="relative">DĂ TESTUL</span>
            </button>
            <span
              class="text-neutral-400 font-montserrat text-[10px] uppercase font-bold tracking-widest italic animate-pulse">Confirmă
              selecția pentru a începe</span>
          </div>
        </Transition>
      </div>

      <!-- IN TEST VIEW -->
      <div v-if="currentView === 'in_test' && currentQuestion"
        class="flex flex-col items-center justify-between w-full h-full">
        <div class="flex-1 w-full flex flex-col items-center justify-center p-10">
          <div
            class="max-w-5xl w-full flex flex-col items-center gap-14 p-10 bg-neutral-900 rounded-sm shadow-sm border border-neutral-800">
            <h2 class="text-neutral-100 font-medium text-3xl text-center leading-snug tracking-tight max-w-4xl">
              {{ currentQuestion.text }}
            </h2>

            <div class="grid grid-cols-1 gap-6 w-full px-10">
              <div v-for="(option, idx) in currentQuestion.options" :key="idx"
                @click="!isCheckingAnswer && (!selectedOptions.includes(idx) && selectedOptions.push(idx))" :class="[
                  'flex items-stretch border transition-all duration-300 group min-h-[120px] rounded-sm',
                  isCheckingAnswer && feedbackIndices.includes(idx) && !isFeedbackCorrect ? 'border-[#cf1935] bg-[#cf1935]/5 shake' : '',
                  !isCheckingAnswer && selectedOptions.includes(idx) ? 'border-neutral-500 bg-neutral-800 shadow-md' : '',
                  !isCheckingAnswer && !selectedOptions.includes(idx) ? 'border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:border-neutral-700 cursor-pointer' : '',
                  isCheckingAnswer ? 'pointer-events-none' : ''
                ]">
                <div :class="[
                  'w-16 flex items-center justify-center font-montserrat font-black text-4xl transition-colors',
                  isCheckingAnswer && feedbackIndices.includes(idx) && !isFeedbackCorrect ? 'bg-[#cf1935] text-white' :
                    selectedOptions.includes(idx) ? 'bg-neutral-800 text-white' : 'bg-neutral-800 text-neutral-300/20 group-hover:text-neutral-300/40'
                ]">
                  {{ String.fromCharCode(65 + idx) }}
                </div>
                <div class="flex-1 p-8 flex items-center">
                  <span :class="[
                    'font-normal text-xl leading-relaxed transition-colors',
                    isCheckingAnswer && feedbackIndices.includes(idx) && !isFeedbackCorrect ? 'text-[#cf1935] font-bold' :
                      selectedOptions.includes(idx) ? 'text-white' : 'text-neutral-300 group-hover:text-white'
                  ]">{{ option }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Footer -->
        <div
          class="w-full h-24 border-t border-neutral-800 flex items-stretch justify-between bg-neutral-900 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
          <button @click="skipQuestion" :disabled="isCheckingAnswer"
            class="flex flex-1 items-center justify-center gap-3 px-8 hover:bg-amber-500/10 transition-all text-neutral-400 hover:text-amber-600 border-r border-neutral-800 group disabled:opacity-30 disabled:pointer-events-none">
            <i class="fas fa-undo-alt text-lg transition-transform group-hover:rotate-[-45deg]"></i>
            <span class="font-montserrat font-bold text-sm uppercase tracking-wider">Răspunde mai târziu</span>
          </button>

          <button @click="skipAndPass" :disabled="isCheckingAnswer"
            class="flex flex-1 items-center justify-center gap-3 px-8 hover:bg-purple-600/10 transition-all text-neutral-400 hover:text-purple-600 border-r border-neutral-800 group disabled:opacity-30 disabled:pointer-events-none">
            <i class="fas fa-forward text-lg transition-transform group-hover:translate-x-1"></i>
            <span class="font-montserrat font-bold text-sm uppercase tracking-wider">Sari Întrebarea</span>
          </button>

          <button @click="selectedOptions = []" :disabled="selectedOptions.length === 0 || isCheckingAnswer"
            class="flex flex-1 items-center justify-center gap-3 px-8 hover:bg-blue-600/10 transition-all text-neutral-400 hover:text-blue-600 border-r border-neutral-800 group">
            <i class="fas fa-times-circle text-lg transition-transform group-hover:scale-110"></i>
            <span class="font-montserrat font-bold text-sm uppercase tracking-wider">Modifică răspunsul</span>
          </button>

          <button @click="submitAnswer" :disabled="selectedOptions.length === 0 || isCheckingAnswer"
            class="flex-[1.5] flex items-center justify-center gap-3 px-12 bg-[#2ecc71] hover:bg-[#27ae60] transition-all text-white disabled:grayscale disabled:opacity-30 disabled:pointer-events-none group">
            <i
              :class="['fas text-lg transition-transform group-hover:scale-110', isCheckingAnswer ? 'fa-spinner fa-spin' : 'fa-check-circle']"></i>
            <span class="font-montserrat font-black text-sm uppercase tracking-wider">{{ isCheckingAnswer ?
              'Validare...' : 'Trimite răspunsul' }}</span>
          </button>
        </div>
      </div>

      <!-- RESULT VIEW -->
      <div v-if="currentView === 'result'"
        class="flex flex-col items-center justify-center w-full h-full text-center p-10">
        <div
          class="flex flex-col items-center gap-10 max-w-4xl w-full p-20 bg-neutral-900 rounded-sm shadow-sm border border-neutral-800">
          <div :class="[
            'w-28 h-28 rounded-full flex items-center justify-center border-8 shadow-xl transition-all duration-700',
            isPassed ? 'bg-green-50 border-green-500 text-green-500' : 'bg-[#cf1935]/5 border-[#cf1935] text-[#cf1935]'
          ]">
            <i :class="['fas text-5xl', isPassed ? 'fa-check' : 'fa-times']"></i>
          </div>

          <div class="flex flex-col gap-6">
            <h1 :class="[
              'font-normal text-3xl leading-snug',
              isPassed ? 'text-green-600' : 'text-[#cf1935]'
            ]">
              Testul a luat sfârșit. Ați fost declarat <span class="font-bold">{{ isPassed ? 'ADMIS' : 'RESPINS'
              }}</span> la examenul de teorie.
            </h1>
            <p v-if="isPassed" class="text-neutral-400 font-medium text-lg leading-relaxed">
              Ai demonstrat cunoștințe teoretice excelente. Acum ești gata să treci la etapa următoare a instruirii tale
              auto.
            </p>
            <p v-else class="text-neutral-400 font-medium text-lg leading-relaxed">
              Informația teoretică este crucială pentru siguranța ta și a celorlalți. Te invităm să studiezi mai mult și
              să încerci din nou.
            </p>
          </div>

          <div class="flex items-center gap-6 mt-4">
            <button v-if="isPassed && (selectedExamId === 'B' || selectedExamId === 'A' || selectedExamId === 'C')" @click="startPracticalExam"
              class="px-16 py-5 bg-[#2ecc71] hover:bg-[#27ae60] text-white font-montserrat font-black text-xl uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-105 active:scale-95 group relative overflow-hidden rounded-sm">
              <div
                class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer">
              </div>
              <span class="relative">DĂ TESTUL PRACTIC</span>
            </button>
            <button @click="resetUI"
              class="px-12 py-5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white font-montserrat font-bold text-lg uppercase tracking-wider transition-all rounded-sm">
              Înapoi la meniu
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, onMounted, watch } from 'vue';
const emit = defineEmits(['request-close']);
const isVisible = ref(true);

watch(isVisible, (val) => {
  if (!val) {
    if (window.mp) window.mp.trigger('DrivingSchool:Close');
    emit('request-close');
  }
});
import { formatMoney } from '../../utils/formatMoney';

const mp = window.mp;
const currentView = ref('select_exam_type')
const selectedExamId = ref(null)

// Test State
const totalQuestions = ref(10);
const questions = ref([]);
const correctCount = ref(0);
const wrongCount = ref(0);
const timeLeft = ref(30 * 60); // 30 minutes in seconds
const timerId = ref(null);
const selectedOptions = ref([]);
const isPassed = ref(false);
const minCorrectNeeded = ref(0);

const isCheckingAnswer = ref(false);
const feedbackIndices = ref([]);
const isFeedbackCorrect = ref(true);

const currentQuestion = computed(() => questions.value[0] || null);

const formattedTime = computed(() => {
  const mins = Math.floor(timeLeft.value / 60);
  const secs = timeLeft.value % 60;
  return `${mins} : ${secs.toString().padStart(2, '0')}`;
});

const examTypes = ref([
  {
    id: 'A',
    name: 'A',
    description: 'Motociclete',
    price: 3500,
    totalQuestions: 10,
    minCorrect: 8
  },
  {
    id: 'B',
    name: 'B',
    description: 'Autoturisme',
    price: 10000,
    totalQuestions: 10,
    minCorrect: 8
  },
  {
    id: 'C',
    name: 'C',
    description: 'Camioane',
    price: 25000,
    totalQuestions: 10,
    minCorrect: 8
  },
])

// Mock Romanian Questions
const baseQuestions = [
  {
    text: "Ce trebuie să faci la culoarea galbenă a semaforului în oraș?",
    options: ["Accelerez pentru a trece mai repede;", "Mă pregătesc să opresc dacă pot face asta în siguranță;", "Ignor semaforul, e doar un joc."],
    correct: [1]
  },
  {
    text: "Ce indică semnul STOP la o intersecție din Los Santos?",
    options: ["Încetinire;", "Oprire obligatorie, altfel riști amendă de la LSPD;", "Prioritate."],
    correct: [1]
  },
  {
    text: "Cine are prioritate într-o intersecție fără indicatoare pe server?",
    options: ["Vehiculul care vine din stânga;", "Vehiculul care vine din dreapta;", "Vehiculul mai rapid sau cel mai scump."],
    correct: [1]
  },
  {
    text: "Când ai voie să depășești un alt jucător în trafic?",
    options: ["Pe linie continuă;", "În curbă fără vizibilitate;", "Când marcajul și vizibilitatea permit acest lucru în siguranță."],
    correct: [2]
  },
  {
    text: "Ce trebuie să faci când auzi o sirenă de la EMS (Ambulanță) sau LSPD (Poliție)?",
    options: ["Continui normal drumul (Fail RP);", "Tragi pe dreapta sau eliberezi banda pentru a le permite să treacă;", "Accelerezi ca să te ții după ei."],
    correct: [1]
  },
  {
    text: "Ce trebuie să faci înainte de a schimba banda?",
    options: ["Claxonezi;", "Te asiguri și semnalizezi intenția;", "Frânezi brusc."],
    correct: [1]
  },
  {
    text: "Care este limita de viteză obișnuită în oraș (Los Santos) pe acest server?",
    options: ["50 km/h;", "100 km/h;", "200 km/h."],
    correct: [1]
  },
  {
    text: "Ce faci la trecerea de pietoni dacă alți jucători traversează strada?",
    options: ["Accelerezi și treci peste ei (VDM);", "Acord prioritate pietonilor;", "Îi claxonez să se dea la o parte."],
    correct: [1]
  },
  {
    text: "Este permis să conduci sub influența alcoolului (după ce ai consumat iteme la bar)?",
    options: ["Da;", "Nu, riști dosar penal In-Character;", "Doar noaptea, când sunt mai puțini polițiști pe server."],
    correct: [1]
  },
  {
    text: "Ce faci dacă ești implicat sau vezi un accident grav de circulație?",
    options: ["Pleci mai departe ca și cum nimic nu s-a întâmplat (Fail RP);", "Oprești, folosești comenzile /me și /do pentru a simula rănile/ajutorul și anunți EMS/LSPD;", "Faci doar poze cu telefonul pentru LifeInvader."],
    correct: [1]
  }
];
const generateTest = () => {
  if (!selectedExamId.value) return;

  const examType = examTypes.value.find(ex => ex.id === selectedExamId.value);
  if (!examType) return;

  // Create a randomized pool of questions
  const pool = [...baseQuestions].sort(() => 0.5 - Math.random());
  questions.value = pool.slice(0, examType.totalQuestions);
  totalQuestions.value = questions.value.length;
  minCorrectNeeded.value = examType.minCorrect;

  correctCount.value = 0;
  wrongCount.value = 0;
  timeLeft.value = 30 * 60;
  selectedOptions.value = [];
  currentView.value = 'in_test';

  startTimer();
};

const startTimer = () => {
  if (timerId.value) clearInterval(timerId.value);
  timerId.value = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
    } else {
      finishTest(false);
    }
  }, 1000);
};

const skipQuestion = () => {
  if (isCheckingAnswer.value || questions.value.length <= 1) return;
  const skipped = questions.value.shift();
  questions.value.push(skipped);
  selectedOptions.value = [];
};

const skipAndPass = () => {
  if (isCheckingAnswer.value) return;
  correctCount.value++;
  processNext();
};

const submitAnswer = async () => {
  if (selectedOptions.value.length === 0 || isCheckingAnswer.value) return;

  const current = questions.value[0];

  // Sort both arrays to compare them properly
  const sortedSelected = [...selectedOptions.value].sort();
  const sortedCorrect = [...current.correct].sort();

  const isCorrect = sortedSelected.length === sortedCorrect.length &&
    sortedSelected.every((val, index) => val === sortedCorrect[index]);

  isCheckingAnswer.value = true;
  feedbackIndices.value = [...selectedOptions.value];
  isFeedbackCorrect.value = isCorrect;

  if (isCorrect) {
    correctCount.value++;
    processNext();
  } else {
    wrongCount.value++;
    setTimeout(() => {
      processNext();
    }, 2000);
  }
};

const processNext = () => {
  questions.value.shift();
  selectedOptions.value = [];
  isCheckingAnswer.value = false;
  feedbackIndices.value = [];

  const maxAllowedWrong = totalQuestions.value - minCorrectNeeded.value;

  if (questions.value.length === 0) {
    finishTest();
  } else if (wrongCount.value > maxAllowedWrong) { // Fail threshold
    finishTest(false);
  }
};

const finishTest = (manualPassed = null) => {
  clearInterval(timerId.value);
  isPassed.value = manualPassed !== null ? manualPassed : (correctCount.value >= minCorrectNeeded.value);
  currentView.value = 'result';
};

const startPracticalExam = () => {
  if (window.mp) window.mp.trigger('DrivingSchool:CheckStartPoint', selectedExamId.value);
};

const resetUI = () => {
  currentView.value = 'select_exam_type';
  selectedExamId.value = null;
  questions.value = [];
};

const getIconForCategory = (id) => {
  switch (id) {
    case 'A': return 'fa-motorcycle';
    case 'B': return 'fa-car';
    case 'C': return 'fa-truck';
    default: return 'fa-steering-wheel';
  }
}

const forceCloseUI = () => {
  isVisible.value = false;
}

const closeUI = () => {
  if (currentView.value === 'in_test' || currentView.value === 'result') {
    resetUI();
  } else {
    forceCloseUI();
  }
}

const handleKeyDown = (e) => {
  if (e.key === 'Escape') {
    forceCloseUI();
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);

  if (window.mp) {
    window.mp.events.add('DrivingSchool:CheckStartPointResponse', (isFree) => {
      if (isFree) {
        if (window.mp) window.mp.trigger('DrivingSchool:StartPractical', selectedExamId.value);
        forceCloseUI();
      } else {
        if (window.addNotification) {
          window.addNotification({
            theme: 'error',
            title: 'Scoală Auto',
            text: 'Zona de start este ocupată de un alt vehicul.',
            icon: 'fa-solid fa-xmark'
          }, 5000);
        }
      }
    });
  }
});

onUnmounted(() => {
  if (timerId.value) clearInterval(timerId.value);
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}

.animate-shimmer {
  animation: shimmer 2s infinite;
}

@keyframes shake {

  0%,
  100% {
    transform: translateX(0);
  }

  25% {
    transform: translateX(-5px);
  }

  75% {
    transform: translateX(5px);
  }
}

.shake {
  animation: shake 0.2s ease-in-out 0s 2;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>