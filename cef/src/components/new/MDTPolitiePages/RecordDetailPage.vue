<template>
    <div class="flex flex-col gap-4 h-full">
        <!-- Header Info -->
        <div class="bg-[#212941] p-4 border-l-4" :class="record.wanted ? 'border-red-500' : 'border-green-500'">
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h2 class="text-white text-xl font-gilroy-bold mb-1">{{ record.name }}</h2>
                    <div class="text-white/60 text-sm font-gilroy-regular">ID: {{ record.id }}</div>
                </div>
                <div class="flex gap-2">
                    <button v-if="source !== 'citizen'" @click="editMode = !editMode" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                        <i class="fa-solid fa-edit"></i> Editare
                    </button>
                    <button v-if="source !== 'citizen'" @click="deleteRecord" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">
                        <i class="fa-solid fa-trash"></i> Sterge
                    </button>
                </div>
            </div>
            <div class="flex gap-2 flex-wrap">
                <template v-if="source === 'citizen'">
                    <span class="bg-blue-500/20 text-blue-300 px-2 py-1 text-xs font-gilroy-bold">CETATEAN</span>
                    <span class="bg-green-500 text-white px-2 py-1 text-xs font-gilroy-bold">FARA CAZIER</span>
                </template>
                <template v-else>
                    <span v-if="record.wanted" class="bg-red-500 text-white px-2 py-1 text-xs font-gilroy-bold">CAUTAT</span>
                    <span v-else class="bg-green-500 text-white px-2 py-1 text-xs font-gilroy-bold">CURAT</span>
                    <span class="bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular">Amenzi: {{ record.fines }}</span>
                    <span class="bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular">Infractiuni: {{ record.crimes }}</span>
                </template>
            </div>
        </div>

        <!-- Images Section -->
        <div class="bg-[#212941] p-4">
            <div class="flex justify-between items-center mb-3">
                <h3 class="text-white text-sm font-gilroy-bold">Fotografii</h3>
                <button v-if="editMode" @click="addingImage = true" class="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-plus"></i> Adauga
                </button>
            </div>

            <!-- Add image input -->
            <div v-if="editMode && addingImage" class="mb-3 flex gap-2">
                <input
                    v-model="newImageUrl"
                    type="text"
                    placeholder="URL imagine..."
                    class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button @click="addImage" class="bg-green-500 hover:bg-green-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                    Salveaza
                </button>
                <button @click="addingImage = false; newImageUrl = ''" class="bg-red-500 hover:bg-red-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                    Anuleaza
                </button>
            </div>

            <div class="grid grid-cols-3 gap-2">
                <div v-for="(img, idx) in record.images" :key="idx" class="relative group">
                    <img :src="img" class="w-full h-24 object-cover bg-[#171d2f]" />
                    <button v-if="editMode" @click="removeImage(idx)" class="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 text-xs opacity-0 group-hover:opacity-100 transition">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
                <div v-if="record.images.length === 0" class="col-span-3 text-white/40 text-xs font-gilroy-regular text-center py-4">
                    Nu exista imagini atasate
                </div>
            </div>
        </div>

        <!-- Details Section -->
        <div class="bg-[#212941] p-4 flex-1 overflow-auto">
            <h3 class="text-white text-sm font-gilroy-bold mb-3">Detalii Personale</h3>
            <div class="space-y-2">                <div v-if="editMode" class="flex border-b border-white/10 pb-2">
                    <span class="text-white/60 text-xs font-gilroy-regular w-32">Status Cautare:</span>
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input
                            v-model="record.wanted"
                            type="checkbox"
                            class="w-4 h-4"
                        />
                        <span class="text-white text-xs font-gilroy-regular">Persoana Cautata</span>
                    </label>
                </div>                <div class="flex border-b border-white/10 pb-2">
                    <span class="text-white/60 text-xs font-gilroy-regular w-32">Varsta:</span>
                    <input v-if="editMode" v-model="record.age" type="number" class="flex-1 bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular" />
                    <span v-else class="text-white text-xs font-gilroy-regular">{{ record.age }} ani</span>
                </div>
                <div class="flex border-b border-white/10 pb-2">
                    <span class="text-white/60 text-xs font-gilroy-regular w-32">Telefon:</span>
                    <input v-if="editMode" v-model="record.phone" type="text" class="flex-1 bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular" />
                    <span v-else class="text-white text-xs font-gilroy-regular">{{ record.phone }}</span>
                </div>
                <div class="flex border-b border-white/10 pb-2">
                    <span class="text-white/60 text-xs font-gilroy-regular w-32">Adresa:</span>
                    <input v-if="editMode" v-model="record.address" type="text" class="flex-1 bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular" />
                    <span v-else class="text-white text-xs font-gilroy-regular">{{ record.address }}</span>
                </div>
            </div>

            <!-- Tags Section -->
            <h3 class="text-white text-sm font-gilroy-bold mb-3 mt-4">Tag-uri</h3>
            <div class="flex gap-2 flex-wrap mb-3">
                <span v-for="(tag, idx) in record.tags" :key="idx" class="bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular flex items-center gap-2">
                    {{ tag }}
                    <button v-if="editMode" @click="removeTag(idx)" class="text-red-400 hover:text-red-500">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </span>
            </div>
            <div v-if="editMode" class="flex gap-2">
                <input
                    v-model="newTag"
                    @keyup.enter="addTag"
                    type="text"
                    placeholder="Adauga tag..."
                    class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button @click="addTag" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                    <i class="fa-solid fa-plus"></i>
                </button>
            </div>

            <!-- Notes Section -->
            <h3 class="text-white text-sm font-gilroy-bold mb-3 mt-4">Note</h3>
            <textarea
                v-if="editMode"
                v-model="record.notes"
                class="w-full bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                placeholder="Adauga note..."
            ></textarea>
            <div v-else class="text-white/70 text-xs font-gilroy-regular whitespace-pre-wrap">
                {{ record.notes || 'Nu exista note' }}
            </div>

            <!-- History -->
            <h3 class="text-white text-sm font-gilroy-bold mb-3 mt-4">Istoric Activitate</h3>
            <div class="space-y-2">
                <div v-for="(entry, idx) in record.history" :key="idx" class="bg-[#171d2f] p-2 border-l-2" :class="entry.type === 'fine' ? 'border-yellow-500' : entry.type === 'arrest' ? 'border-red-500' : 'border-blue-500'">
                    <div class="text-white text-xs font-gilroy-bold mb-1">{{ entry.title }}</div>
                    <div class="text-white/60 text-xs font-gilroy-regular">{{ entry.description }}</div>
                    <div class="text-white/40 text-xs font-gilroy-regular mt-1">{{ entry.date }} - {{ entry.officer }}</div>
                </div>
            </div>
        </div>

        <!-- Save Button -->
        <div v-if="editMode" class="bg-[#212941] p-3 flex gap-2">
            <button @click="saveChanges" class="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-save"></i> Salveaza Modificarile
            </button>
            <button @click="cancelEdit" class="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-times"></i> Anuleaza
            </button>
        </div>

        <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" @click="cancelDeleteRecord">
            <div class="bg-[#212941] border border-white/10 p-4 w-[420px]" @click.stop>
                <h3 class="text-white font-gilroy-bold text-sm mb-2">Confirmare Stergere</h3>
                <p class="text-white/70 text-xs font-gilroy-regular mb-4">Sigur vrei sa stergi acest cazier?</p>
                <div class="flex justify-end gap-2">
                    <button @click="cancelDeleteRecord" class="bg-[#171d2f] hover:bg-[#1e2538] text-white px-3 py-1 text-xs font-gilroy-bold transition">Anuleaza</button>
                    <button @click="confirmDeleteRecord" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-gilroy-bold transition">Confirma</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';

const mp = window.mp;

const props = defineProps({
    recordId: {
        type: String,
        required: true
    },
    source: {
        type: String,
        default: 'record'
    }
});

const editMode = ref(false);
const addingImage = ref(false);
const newImageUrl = ref('');
const newTag = ref('');
const isLoading = ref(true);

const record = reactive({
    id: props.recordId,
    name: '',
    age: 0,
    phone: '',
    address: '',
    wanted: false,
    fines: 0,
    crimes: 0,
    images: [],
    tags: [],
    notes: '',
    history: []
});

const originalRecord = ref(null);
const showDeleteConfirm = ref(false);

onMounted(() => {
    loadRecord();
    if (mp && mp.events) {
        mp.events.add('mdt:records:receiveById', handleRecordReceived);
        mp.events.add('mdt:records:receiveUpdate', handleRecordUpdated);
    }
});

function loadRecord() {
    isLoading.value = true;
    if (props.source === 'citizen') {
        // For citizens, we don't load from PoliceRecord - use the data already passed or just show basic info
        // The basic data (name, id) is already set from props
        isLoading.value = false;
        return;
    }
    if (mp && mp.events) {
        mp.events.call('mdt:records:getById', parseInt(props.recordId));
    }
}

function handleRecordReceived(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.record) {
            Object.assign(record, response.record);
            originalRecord.value = JSON.parse(JSON.stringify(response.record));
        }
    } catch (e) {
        console.error('[RecordDetail] Error:', e);
    } finally {
        isLoading.value = false;
    }
}

function handleRecordUpdated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.record) {
            Object.assign(record, response.record);
            originalRecord.value = JSON.parse(JSON.stringify(response.record));
            editMode.value = false;
        }
    } catch (e) {
        console.error('[RecordDetail] Update error:', e);
    }
}

// Mock data - in production, fetch based on recordId



function addImage() {
    if (newImageUrl.value.trim()) {
        record.images.push(newImageUrl.value.trim());
        newImageUrl.value = '';
        addingImage.value = false;
    }
}

function removeImage(index) {
    record.images.splice(index, 1);
}

function addTag() {
    if (newTag.value.trim()) {
        record.tags.push(newTag.value.trim());
        newTag.value = '';
    }
}

function removeTag(index) {
    record.tags.splice(index, 1);
}

function saveChanges() {
    if (mp && mp.events) {
        const updates = {
            name: record.name,
            age: record.age,
            phone: record.phone,
            address: record.address,
            wanted: record.wanted,
            notes: record.notes,
            tags: record.tags,
            images: record.images
        };
        mp.events.call('mdt:records:update', parseInt(props.recordId), JSON.stringify(updates));
    }
}

function cancelEdit() {
    if (originalRecord.value) {
        Object.assign(record, JSON.parse(JSON.stringify(originalRecord.value)));
    }
    editMode.value = false;
}
function deleteRecord() {
    showDeleteConfirm.value = true;
}

function confirmDeleteRecord() {
    if (mp && mp.events) {
        mp.events.call('mdt:records:delete', parseInt(props.recordId));
    }
    showDeleteConfirm.value = false;
}

function cancelDeleteRecord() {
    showDeleteConfirm.value = false;
}
</script>
