<template>
    <div class="flex flex-col gap-3 h-full">
        <!-- Header -->
        <div class="bg-[#212941] p-3">
            <div class="text-white text-sm font-gilroy-bold uppercase">Coduri de Backup (10-Codes)</div>
            <div class="text-white/60 text-xs font-gilroy-regular mt-1">Trimite cod de backup către tot personalul activ</div>
        </div>

        <!-- Search -->
        <div class="bg-[#212941] p-3">
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Caută cod..."
                class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        </div>

        <!-- Backup Codes List -->
        <div class="flex-1 overflow-auto bg-[#212941] p-3 space-y-2">
            <div
                v-for="code in filteredCodes"
                :key="code.code"
                @click="sendBackup(code)"
                class="bg-[#171d2f] p-3 border-l-4 cursor-pointer hover:bg-[#1e2538] transition"
                :class="code.color"
            >
                <div class="flex justify-between items-center">
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="text-white font-gilroy-bold text-lg">{{ code.code }}</span>
                            <span :class="getCodeBadgeClass(code.priority)" class="px-2 py-0.5 text-xs font-gilroy-bold uppercase">
                                {{ code.priority }}
                            </span>
                        </div>
                        <div class="text-white/80 text-sm font-gilroy-regular">{{ code.description }}</div>
                        <div class="text-white/40 text-xs font-gilroy-regular mt-1">{{ code.details }}</div>
                    </div>
                    <div class="text-white/60 hover:text-white transition">
                        <i class="fa-solid fa-circle-exclamation text-2xl"></i>
                    </div>
                </div>
            </div>

            <div v-if="filteredCodes.length === 0" class="text-white/40 text-center py-8">
                Niciun cod găsit
            </div>
        </div>

        <!-- Confirmation Dialog -->
        <div v-if="showConfirmation" class="fixed inset-0 bg-black/80 flex items-center justify-center z-50" @click="showConfirmation = false">
            <div @click.stop class="bg-[#212941] p-6 w-[500px] border-l-4" :class="selectedCode?.color">
                <div class="text-white text-lg font-gilroy-bold mb-2">Confirmare Backup</div>
                <div class="text-white/80 text-sm font-gilroy-regular mb-4">
                    Ești sigur că vrei să trimiți <span class="text-yellow-400 font-gilroy-bold">{{ selectedCode?.code }}</span>?
                </div>
                <div class="bg-[#171d2f] p-3 mb-4">
                    <div class="text-white/60 text-xs font-gilroy-bold uppercase mb-2">Detalii</div>
                    <div class="text-white text-sm font-gilroy-regular">{{ selectedCode?.description }}</div>
                    <div class="text-white/60 text-xs font-gilroy-regular mt-1">{{ selectedCode?.details }}</div>
                </div>
                <div class="flex gap-2">
                    <button
                        @click="confirmBackup"
                        class="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 text-sm font-gilroy-bold transition uppercase"
                    >
                        <i class="fa-solid fa-bell mr-2"></i>
                        Trimite Backup
                    </button>
                    <button
                        @click="showConfirmation = false"
                        class="flex-1 bg-[#171d2f] hover:bg-[#1e2538] text-white px-4 py-2 text-sm font-gilroy-bold transition uppercase"
                    >
                        Anulează
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const mp = window.mp;

const searchQuery = ref('');
const showConfirmation = ref(false);
const selectedCode = ref(null);

// Backup codes list
const backupCodes = ref([
    // Emergency
    { code: '10-0', description: 'Ofițer în pericol', details: 'Situație de urgență maximă', priority: 'URGENT', color: 'border-red-500' },
    { code: '10-13', description: 'Ofițer în dificultate', details: 'Necesită asistență imediată', priority: 'URGENT', color: 'border-red-500' },
    { code: '10-99', description: 'Ofițer împușcat', details: 'Ofițer rănit, necesită medici', priority: 'URGENT', color: 'border-red-500' },

    // High Priority
    { code: '10-10', description: 'Luptă în desfășurare', details: 'Conflict violent în curs', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-30', description: 'Jaf în desfășurare', details: 'Tentativă de jaf, suspectați la fața locului', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-31', description: 'Crimă în desfășurare', details: 'Crimă violentă în curs', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-32', description: 'Persoană armată', details: 'Suspect cu armă de foc', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-50', description: 'Accident de trafic', details: 'Accident vehicular cu răniți', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-60', description: 'Urmărire vehicul', details: 'Urmărire activă în desfășurare', priority: 'HIGH', color: 'border-orange-500' },
    { code: '10-80', description: 'Explozie', details: 'Explozie sau bombă', priority: 'HIGH', color: 'border-orange-500' },

    // Medium Priority
    { code: '10-20', description: 'Locație', details: 'Solicită locația curentă', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-21', description: 'Apel telefonic', details: 'Contactează prin telefon', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-23', description: 'Sosit la locație', details: 'Ajuns la destinație', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-34', description: 'Tulburare ordine publică', details: 'Perturbare a liniștii publice', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-35', description: 'Informații confidențiale', details: 'Informații sensibile', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-40', description: 'Alarmă', details: 'Alarmă activată', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-56', description: 'Persoană intoxicată', details: 'Persoană sub influență alcool/droguri', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-57', description: 'Persoană suspectă', details: 'Comportament suspect', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-65', description: 'Verificare vehicul', details: 'Verificare plăcuță înmatriculare', priority: 'MEDIUM', color: 'border-yellow-500' },
    { code: '10-70', description: 'Incendiu', details: 'Incendiu raportat', priority: 'MEDIUM', color: 'border-yellow-500' },

    // Low Priority
    { code: '10-4', description: 'Ok / Înțeles', details: 'Mesaj primit și înțeles', priority: 'LOW', color: 'border-green-500' },
    { code: '10-6', description: 'Ocupat', details: 'Momentan indisponibil', priority: 'LOW', color: 'border-green-500' },
    { code: '10-7', description: 'În afara serviciului', details: 'Terminat tura', priority: 'LOW', color: 'border-green-500' },
    { code: '10-8', description: 'În serviciu', details: 'Disponibil pentru apeluri', priority: 'LOW', color: 'border-green-500' },
    { code: '10-15', description: 'Suspect în custodie', details: 'Suspect arestat', priority: 'LOW', color: 'border-green-500' },
    { code: '10-22', description: 'Anulare apel', details: 'Ignoră ultima comandă', priority: 'LOW', color: 'border-green-500' },
    { code: '10-24', description: 'Misiune completă', details: 'Apel rezolvat', priority: 'LOW', color: 'border-green-500' },
    { code: '10-25', description: 'Raport', details: 'Întâlnire la stație', priority: 'LOW', color: 'border-green-500' },
    { code: '10-27', description: 'Verificare permis', details: 'Verificare permis conducere', priority: 'LOW', color: 'border-green-500' },
    { code: '10-28', description: 'Verificare proprietar vehicul', details: 'Informații proprietar vehicul', priority: 'LOW', color: 'border-green-500' },
    { code: '10-29', description: 'Verificare mandate', details: 'Verificare mandate în baza de date', priority: 'LOW', color: 'border-green-500' },
    { code: '10-45', description: 'Cadavru', details: 'Persoană decedată găsită', priority: 'LOW', color: 'border-green-500' },
    { code: '10-55', description: 'Conducere sub influență', details: 'DUI - Șofer beat', priority: 'LOW', color: 'border-green-500' },
    { code: '10-66', description: 'Persoană suspectă', details: 'Activitate suspectă raportată', priority: 'LOW', color: 'border-green-500' },
    { code: '10-78', description: 'Necesită asistență', details: 'Backup non-urgent', priority: 'LOW', color: 'border-green-500' },
    { code: '10-90', description: 'Vehicul furat', details: 'Vehicul raportat furat', priority: 'LOW', color: 'border-green-500' },
    { code: '10-91', description: 'Verificare persoană', details: 'Control identitate', priority: 'LOW', color: 'border-green-500' },
    { code: '10-97', description: 'Sosire la scenă', details: 'Ajuns la locul incidentului', priority: 'LOW', color: 'border-green-500' },
    { code: '10-98', description: 'Misiune finalizată', details: 'Disponibil pentru noi apeluri', priority: 'LOW', color: 'border-green-500' }
]);

const filteredCodes = computed(() => {
    if (!searchQuery.value) return backupCodes.value;
    const query = searchQuery.value.toLowerCase();
    return backupCodes.value.filter(code =>
        code.code.toLowerCase().includes(query) ||
        code.description.toLowerCase().includes(query) ||
        code.details.toLowerCase().includes(query)
    );
});

function getCodeBadgeClass(priority) {
    const classes = {
        'URGENT': 'bg-red-500/20 text-red-400',
        'HIGH': 'bg-orange-500/20 text-orange-400',
        'MEDIUM': 'bg-yellow-500/20 text-yellow-400',
        'LOW': 'bg-green-500/20 text-green-400'
    };
    return classes[priority] || 'bg-gray-500/20 text-gray-400';
}

function sendBackup(code) {
    selectedCode.value = code;
    showConfirmation.value = true;
}

function confirmBackup() {
    if (!selectedCode.value) return;

    console.log('[BACKUP] Sending code:', selectedCode.value.code);

    // Request coordinates from client and send backup
    if (mp && mp.events) {
        mp.events.call('mdt:backup:send', JSON.stringify({
            code: selectedCode.value.code,
            description: selectedCode.value.description,
            priority: selectedCode.value.priority
        }));
    }

    showConfirmation.value = false;
    selectedCode.value = null;
}
</script>
