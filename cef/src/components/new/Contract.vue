<template>
    <div class="fixed inset-0 bg-zinc-900/80 flex items-center justify-center overflow-hidden p-8 z-[1000]">

        <div
            class="absolute bottom-6 right-6 flex items-center gap-3 bg-white/10 p-2 rounded-full px-4 backdrop-blur-md print:hidden z-50">
            <span class="text-white text-xs font-mono">ZOOM</span>
            <input type="range" v-model="zoom" min="0.4" max="1" step="0.01" class="w-32 accent-indigo-500">
        </div>

        <article id="contract-sheet"
            class="bg-white shadow-2xl print:shadow-none box-border flex flex-col origin-center relative transition-transform duration-200"
            :style="{
                width: '210mm',
                height: '297mm',
                padding: '20mm',
                transform: `scale(${zoom})`
            }">

            <header class="flex justify-between items-start mb-12">
                <div class="flex-grow">
                    <h1 class="text-5xl font-serif tracking-tighter uppercase focus:bg-indigo-50 outline-none p-1 transition-colors leading-none"
                        :contenteditable="isEditing" @input="updateTitle" ref="titleRef">
                        {{ contractData.title || 'CONTRACT' }}
                    </h1>
                    <p class="text-[10pt] font-mono text-zinc-400 mt-2 uppercase tracking-[0.2em] focus:bg-indigo-50 outline-none p-1"
                        :contenteditable="false">
                        Transfer of Asset Agreement
                    </p>
                </div>

                <div class="text-right border-l pl-6 border-zinc-100">
                    <p class="font-mono text-[9pt] text-zinc-400 uppercase tracking-widest">Effective Date</p>
                    <p class="text-sm font-bold">{{ new Date().toLocaleDateString() }}</p>
                </div>
            </header>

            <section
                class="flex-grow text-[11pt] leading-[1.7] text-zinc-800 outline-none focus:bg-zinc-50 p-2 overflow-hidden"
                :contenteditable="isEditing" spellcheck="false" @input="updateBody" ref="bodyRef">
                <div v-if="contractData.body" v-html="contractData.body"></div>

                <div v-else class="space-y-6">
                    <p>This document serves as a formal declaration between the parties involved.</p>

                    <div class="my-8 py-4 border-y border-zinc-100">
                        <p class="text-zinc-400 italic text-sm">[ Click here to type custom terms, asset identification
                            numbers, or pricing structures. This space is yours. ]</p>
                    </div>

                    <p>The undersigned party confirms that all information provided is accurate and that they possess
                        the legal authority to execute this transfer.</p>
                </div>
            </section>

            <section v-if="contractData.price !== null && contractData.price !== undefined"
                class="border-t border-zinc-200 mt-6 pt-6 mb-6">
                <div class="grid grid-cols-2 gap-8">
                    <div>
                        <p class="text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1">Total Amount</p>
                        <div class="flex items-baseline gap-1">
                            <span class="text-xl">$</span>
                            <span v-if="!isEditing" class="text-2xl font-bold font-serif">{{ contractData.price
                                }}</span>
                            <input v-else type="number" v-model.number="contractData.price"
                                class="bg-transparent border-b border-zinc-400 focus:border-indigo-600 outline-none w-full text-2xl font-bold font-serif"
                                min="0" placeholder="0" />
                        </div>
                    </div>
                    <div>
                        <p class="text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1">Payment Method</p>
                        <p class="text-xl font-serif">Cash (Only)</p>
                    </div>
                </div>
            </section>

            <footer class="mt-auto pt-10 grid grid-cols-2 items-end">
                <div class="space-y-2">
                    <div class="signature-font text-5xl text-indigo-600 h-14 flex items-end ml-2 outline-none"
                        :contenteditable="isEditing" @input="updateSignature" ref="signatureRef">
                        {{ contractData.sellerName }}
                    </div>
                    <div class="h-px bg-black w-full"></div>

                    <p
                        class="text-[8pt] font-mono uppercase tracking-widest text-zinc-400 outline-none focus:bg-indigo-50 inline-block">
                        Seller Signature
                    </p>
                </div>

                <div class="text-right flex flex-col items-end gap-2">
                    <div v-if="mode === 'sign'">
                        <div class="signature-font text-5xl text-indigo-600 h-14 flex items-end ml-2 outline-none"
                            contenteditable="false">
                            <!-- Buyer signs by clicking button, visualizing it here optionally or just assume signed on finish -->
                        </div>
                    </div>

                    <button v-if="mode === 'create'" @click="submitContract"
                        class="print:hidden px-6 py-2 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-indigo-600 transition-colors rounded">
                        SUBMIT CONTRACT
                    </button>
                    <div v-else-if="mode === 'sign'" class="flex gap-2">
                        <button @click="signContract"
                            class="print:hidden px-6 py-2 bg-green-600 text-white text-xs font-mono uppercase tracking-widest hover:bg-green-700 transition-colors rounded">
                            SEMNEAZA (SIGN)
                        </button>
                        <button @click="closeContract"
                            class="print:hidden px-6 py-2 bg-red-600 text-white text-xs font-mono uppercase tracking-widest hover:bg-red-700 transition-colors rounded">
                            REFUSE
                        </button>
                    </div>
                </div>
            </footer>

        </article>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    }
});

const emit = defineEmits(['request-close']);

const mode = ref('create'); // 'create' | 'sign'
const contractData = ref({
    contractId: null,
    title: 'Sale Agreement',
    sellerName: 'Alex Sterling',
    body: ''
});

const zoom = ref(0.7);
const titleRef = ref(null);
const bodyRef = ref(null);
const signatureRef = ref(null);

const isEditing = computed(() => mode.value === 'create');

// Auto-adjust zoom to fit height on mount
onMounted(() => {
    const availableHeight = window.innerHeight - 100;
    const paperHeight = 1122; // approx height of A4 in px at 96dpi
    zoom.value = Math.min(availableHeight / paperHeight, 1);

    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
})

const handleKeydown = (e) => {
    if (e.key === 'Escape') {
        closeContract();
    }
};

const handleShow = (dataJson) => {
    const data = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
    contractData.value = {
        contractId: data.contractId,
        title: data.title || 'Sale Agreement',
        body: data.body || '',
        sellerName: data.sellerName || '',
        price: data.price
    };
    mode.value = data.type || 'create';
};

const handleHide = () => {
    emit('request-close');
};

const updateTitle = (e) => {
    contractData.value.title = e.target.innerText;
};

const updateBody = (e) => {
    contractData.value.body = e.target.innerHTML;
};

const updateSignature = (e) => {
    contractData.value.sellerName = e.target.innerText;
};

const submitContract = () => {
    if (window.mp) {
        window.mp.trigger('Contract:Submit', JSON.stringify(contractData.value));
        emit('request-close');
    }
};

const signContract = () => {
    if (window.mp) {
        window.mp.trigger('Contract:Sign', JSON.stringify({ contractId: contractData.value.contractId }));
        emit('request-close');
    }
};

const closeContract = () => {
    if (window.mp) {
        window.mp.trigger('Contract:Cancel', JSON.stringify({ contractId: contractData.value.contractId }));
        emit('request-close');
    }
};

watch(
    () => props.initialData,
    (value) => {
        if (value) {
            handleShow(value);
        }
    },
    { immediate: true }
);

</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Space+Mono&family=Pinyon+Script&display=swap');

/* Main Document Font */
.font-serif,
[contenteditable="true"] {
    font-family: 'DM Serif Display', serif;
}

/* Metadata / Labels */
.font-mono {
    font-family: 'Space Mono', monospace;
}

/* Handwritten Signature */
.signature-font {
    font-family: 'Pinyon Script', cursive;
}

@media print {
    @page {
        size: A4;
        margin: 0;
    }

    /* Reset scaling and centering for actual print */
    #contract-sheet {
        transform: scale(1) !important;
        position: static !important;
        margin: 0 !important;
        box-shadow: none !important;
    }

    .fixed {
        position: static !important;
        display: block !important;
        padding: 0 !important;
        background: white !important;
        overflow: visible !important;
    }

    .print\:hidden {
        display: none !important;
    }
}

/* Prevent text overflow from breaking the page visually while editing */
[contenteditable="true"] {
    white-space: pre-wrap;
    word-wrap: break-word;
}
</style>
