<template>
    <div class="flex flex-col gap-4 h-full">
        <div class="bg-[#212941] p-4">
            <h2 class="text-white text-lg font-gilroy-bold mb-4">Creaza Cazier Nou</h2>

            <!-- Basic Info -->
            <div class="space-y-3">
                <div>
                    <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Nume Complet *</label>
                    <input
                        v-model="newRecord.name"
                        type="text"
                        placeholder="Ex: John Doe"
                        class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Varsta</label>
                        <input
                            v-model="newRecord.age"
                            type="number"
                            placeholder="Ex: 32"
                            class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Telefon</label>
                        <input
                            v-model="newRecord.phone"
                            type="text"
                            placeholder="Ex: 555-0123"
                            class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div>
                    <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Adresa</label>
                    <input
                        v-model="newRecord.address"
                        type="text"
                        placeholder="Ex: Grove Street, Los Santos"
                        class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <!-- Images -->
                <div>
                    <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Imagini</label>
                    <div class="space-y-2">
                        <div v-for="(img, idx) in newRecord.images" :key="idx" class="flex gap-2">
                            <input
                                v-model="newRecord.images[idx]"
                                type="text"
                                placeholder="URL imagine..."
                                class="flex-1 bg-[#171d2f] text-white px-3 py-2 text-xs font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button @click="removeImage(idx)" class="bg-red-500 hover:bg-red-600 text-white px-3 py-2 text-xs font-gilroy-bold transition">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </div>
                        <button @click="addImageField" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-xs font-gilroy-bold transition w-full">
                            <i class="fa-solid fa-plus"></i> Adauga Imagine
                        </button>
                    </div>
                </div>

                <!-- Wanted Status -->
                <div>
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input
                            v-model="newRecord.wanted"
                            type="checkbox"
                            class="w-4 h-4"
                        />
                        <span class="text-white text-sm font-gilroy-regular">Persoana Cautata</span>
                    </label>
                </div>

                <!-- Tags -->
                <div>
                    <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Tag-uri</label>
                    <div class="flex gap-2 flex-wrap mb-2">
                        <span v-for="(tag, idx) in newRecord.tags" :key="idx" class="bg-[#171d2f] text-white px-2 py-1 text-xs font-gilroy-regular flex items-center gap-2">
                            {{ tag }}
                            <button @click="removeTag(idx)" class="text-red-400 hover:text-red-500">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </span>
                    </div>
                    <div class="flex gap-2">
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
                </div>

                <!-- Notes -->
                <div>
                    <label class="text-white/60 text-xs font-gilroy-regular mb-1 block">Note</label>
                    <textarea
                        v-model="newRecord.notes"
                        class="w-full bg-[#171d2f] text-white px-3 py-2 text-sm font-gilroy-regular focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                        placeholder="Adauga note despre persoana..."
                    ></textarea>
                </div>

                <!-- Wanted Status -->
                <div class="flex items-center gap-3">
                    <label class="text-white/60 text-xs font-gilroy-regular">Stare:</label>
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input v-model="newRecord.wanted" type="checkbox" class="w-4 h-4" />
                        <span class="text-white text-sm font-gilroy-regular">Marcare ca CAUTAT</span>
                    </label>
                </div>
            </div>
        </div>

        <!-- Actions -->
        <div class="bg-[#212941] p-3 flex gap-2 mt-auto">
            <button @click="createRecord" class="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-save"></i> Creaza Cazier
            </button>
            <button @click="resetForm" class="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 text-sm font-gilroy-bold transition">
                <i class="fa-solid fa-times"></i> Reseteaza
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const mp = window.mp;

const emit = defineEmits(['recordCreated']);

const newRecord = ref({
    name: '',
    age: '',
    phone: '',
    address: '',
    images: [''],
    tags: [],
    notes: '',
    wanted: false
});

const newTag = ref('');

onMounted(() => {
    if (mp && mp.events) {
        mp.events.add('mdt:records:receiveCreate', handleRecordCreated);
    }
});

function handleRecordCreated(responseJson) {
    try {
        const response = JSON.parse(responseJson);
        if (response.success && response.record) {
            emit('recordCreated', response.record);
            resetForm();
        }
    } catch (e) {
        console.error('[CreateRecord] Error:', e);
    }
}

function addImageField() {
    newRecord.value.images.push('');
}

function removeImage(index) {
    newRecord.value.images.splice(index, 1);
    if (newRecord.value.images.length === 0) {
        newRecord.value.images.push('');
    }
}

function addTag() {
    if (newTag.value.trim()) {
        newRecord.value.tags.push(newTag.value.trim());
        newTag.value = '';
    }
}

function removeTag(index) {
    newRecord.value.tags.splice(index, 1);
}

function createRecord() {
    if (!newRecord.value.name.trim()) {
        alert('Numele este obligatoriu!');
        return;
    }

    const filteredImages = newRecord.value.images.filter(img => img.trim());

    const recordData = {
        name: newRecord.value.name,
        age: parseInt(newRecord.value.age) || 0,
        phone: newRecord.value.phone,
        address: newRecord.value.address,
        images: filteredImages,
        tags: newRecord.value.tags,
        notes: newRecord.value.notes,
        wanted: newRecord.value.wanted
    };

    if (mp && mp.events) {
        mp.events.call('mdt:records:create', JSON.stringify(recordData));
    }
}

function resetForm() {
    newRecord.value = {
        name: '',
        age: '',
        phone: '',
        address: '',
        images: [''],
        tags: [],
        notes: '',
        wanted: false
    };
    newTag.value = '';
}
</script>
