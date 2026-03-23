<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="visible"
            class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
            @click.self="close">

            <div
                class="relative w-[800px] h-[700px] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden border border-zinc-800">

                <!-- Header -->
                <div
                    class="w-full relative overflow-hidden bg-[#ff3251] px-6 py-4 flex flex-row items-center justify-between shrink-0">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div class="z-[2] flex flex-row items-center gap-3">
                        <i class="fas fa-hammer text-white text-2xl"></i>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-bold text-lg">Crafting Admin</span>
                            <span class="text-white/80 font-montserrat font-light text-xs">Manage Tables &
                                Recipes</span>
                        </div>
                    </div>
                    <button @click="close"
                        class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- Tabs -->
                <div class="flex bg-zinc-800 border-b border-zinc-700 shrink-0">
                    <button v-for="tab in ['tables', 'recipes']" :key="tab" @click="activeTab = tab"
                        class="px-8 py-3 font-montserrat font-bold uppercase text-xs tracking-widest transition-all"
                        :class="activeTab === tab ? 'bg-[#ff3251] text-white shadow-lg shadow-[#ff3251]/20' : 'text-white/40 hover:text-white hover:bg-zinc-700'">
                        {{ tab }}
                    </button>
                </div>

                <!-- Content Area -->
                <div class="flex-1 overflow-hidden flex flex-col p-6">

                    <!-- TABLES TAB -->
                    <template v-if="activeTab === 'tables'">
                        <div v-if="view === 'list'" class="flex flex-col h-full">
                            <div class="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-2">
                                <div v-if="tables.length === 0" class="text-white/50 text-center font-montserrat py-8">
                                    No crafting tables active.
                                </div>
                                <div v-for="table in tables" :key="table.id"
                                    class="bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex flex-col gap-3 hover:border-zinc-600 transition-colors">
                                    <div class="flex justify-between items-start">
                                        <div class="flex flex-col">
                                            <span class="text-white font-montserrat font-bold">{{ table.name }}</span>
                                            <span
                                                class="text-white/60 font-montserrat text-xs uppercase tracking-tighter">Type:
                                                {{ table.type }}</span>
                                            <span v-if="table.requiredHours > 0"
                                                class="text-[#ff3251] font-montserrat text-xs font-bold mt-0.5">
                                                <i class="fas fa-clock mr-1"></i>{{ table.requiredHours }} ore necesare
                                            </span>
                                            <span v-else
                                                class="text-green-400 font-montserrat text-xs font-bold mt-0.5">
                                                <i class="fas fa-unlock mr-1"></i>Disponibil oricui
                                            </span>
                                        </div>
                                        <span
                                            class="bg-zinc-950 px-2 py-1 rounded text-white/80 font-montserrat text-[10px] border border-zinc-700">
                                            {{ table.id }}
                                        </span>
                                    </div>
                                    <div class="flex items-center gap-2 mt-auto">
                                        <button @click="deleteTable(table.id)"
                                            class="flex-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white py-1.5 rounded transition-all text-xs font-montserrat font-bold uppercase tracking-widest">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div class="pt-6 border-t border-zinc-800 mt-auto shrink-0 font-montserrat">
                                <span
                                    class="text-white/20 text-[10px] uppercase font-bold tracking-widest mb-2 block">Create
                                    New Table</span>
                                <div class="flex gap-2">
                                    <input v-model="newTable.name" placeholder="Table Name"
                                        class="flex-1 bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    <input v-model="newTable.type" placeholder="Type (general, illegal...)"
                                        class="flex-1 bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    <input v-model.number="newTable.requiredHours" type="number"
                                        placeholder="Ore min (0=oricine)"
                                        class="w-40 bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    <button @click="createTable"
                                        class="bg-[#ff3251] hover:bg-[#e02248] text-white px-6 py-2 rounded font-bold text-xs uppercase transition-all shadow-lg shadow-[#ff3251]/20">Create
                                        Here</button>
                                </div>
                            </div>
                        </div>
                    </template>

                    <!-- RECIPES TAB -->
                    <template v-else-if="activeTab === 'recipes'">
                        <div v-if="view === 'list'" class="flex flex-col h-full">
                            <div class="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-2">
                                <div v-for="recipe in recipes" :key="recipe.id"
                                    class="bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex items-center gap-4 hover:border-zinc-600 transition-colors group">
                                    <div class="w-12 h-12 bg-black/40 rounded-lg flex items-center justify-center p-2">
                                        <img :src="recipe.image" class="w-full h-full object-contain" />
                                    </div>
                                    <div class="flex-1 flex flex-col">
                                        <span class="text-white font-montserrat font-bold">{{ recipe.label }}</span>
                                        <span class="text-white/40 font-montserrat text-[10px] uppercase">For Table: {{
                                            recipe.tableType }}</span>
                                        <span class="text-[#ff3251] font-montserrat text-[10px] uppercase">Cost: ${{
                                            Number(recipe.craftCost || 0).toLocaleString('en-US') }}</span>
                                    </div>
                                    <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button @click="editRecipe(recipe)"
                                            class="bg-zinc-700 hover:bg-zinc-600 text-white w-8 h-8 rounded flex items-center justify-center transition-colors"><i
                                                class="fas fa-edit"></i></button>
                                        <button @click="deleteRecipe(recipe.id)"
                                            class="bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white w-8 h-8 rounded flex items-center justify-center transition-colors"><i
                                                class="fas fa-trash"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div class="pt-4 mt-auto shrink-0">
                                <button @click="openRecipeForm()"
                                    class="w-full bg-[#ff3251] hover:bg-[#e02248] text-white py-3 rounded font-montserrat font-bold text-xs uppercase tracking-widest transition-all">Create
                                    New Recipe</button>
                            </div>
                        </div>

                        <!-- RECIPE FORM -->
                        <div v-else-if="view === 'form'" class="flex flex-col h-full overflow-hidden">
                            <div
                                class="flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-4 font-montserrat">
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="flex flex-col gap-1.5">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Label</label>
                                        <input v-model="recipeForm.label"
                                            class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    </div>
                                    <div class="flex flex-col gap-1.5">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Table
                                            Type Required</label>
                                        <input v-model="recipeForm.tableType"
                                            class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    </div>
                                </div>

                                <div class="flex flex-col gap-1.5">
                                    <label
                                        class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Description</label>
                                    <textarea v-model="recipeForm.description"
                                        class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50 h-20 resize-none"></textarea>
                                </div>

                                <div class="grid grid-cols-4 gap-4">
                                    <div class="flex flex-col gap-1.5">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Image
                                            Path</label>
                                        <input v-model="recipeForm.image"
                                            class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    </div>
                                    <div class="flex flex-col gap-1.5">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Time
                                            (ms)</label>
                                        <input v-model.number="recipeForm.time" type="number"
                                            class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    </div>
                                    <div class="flex flex-col gap-1.5">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Craft
                                            Cost</label>
                                        <input v-model.number="recipeForm.craftCost" type="number"
                                            class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                    </div>
                                    <div class="flex flex-col gap-1.5 relative" ref="categoryDropdownRef">
                                        <label
                                            class="text-white/40 text-[10px] uppercase font-bold tracking-widest">Category</label>
                                        <!-- Custom Dropdown -->
                                        <div class="relative">
                                            <button type="button" @click="categoryDropdownOpen = !categoryDropdownOpen"
                                                class="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none text-left flex items-center justify-between hover:border-[#ff3251]/50 transition-colors">
                                                <span>{{categoryOptions.find(o => o.value ===
                                                    recipeForm.category)?.label || 'Select...'}}</span>
                                                <i
                                                    :class="['fas', categoryDropdownOpen ? 'fa-chevron-up' : 'fa-chevron-down', 'text-white/40 text-xs']"></i>
                                            </button>
                                            <div v-if="categoryDropdownOpen"
                                                class="absolute left-0 right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded shadow-2xl z-50 overflow-hidden">
                                                <button v-for="opt in categoryOptions" :key="opt.value" type="button"
                                                    @click="recipeForm.category = opt.value; categoryDropdownOpen = false"
                                                    class="w-full text-left px-3 py-2 text-sm transition-colors"
                                                    :class="recipeForm.category === opt.value ? 'bg-[#ff3251] text-zinc-950 font-bold' : 'text-white hover:bg-zinc-700'">
                                                    {{ opt.label }}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="border-t border-zinc-800 pt-4">
                                    <div class="flex justify-between items-center mb-3">
                                        <span
                                            class="text-[#ff3251] text-xs font-bold uppercase tracking-widest">Materials</span>
                                        <button @click="addMaterial"
                                            class="text-white bg-zinc-700 px-2 py-1 rounded text-[10px] uppercase font-bold hover:bg-zinc-600 transition-colors">+
                                            Add Material</button>
                                    </div>
                                    <div class="flex flex-col gap-2">
                                        <div v-for="(mat, idx) in recipeForm.materials" :key="idx"
                                            class="flex gap-2 items-center bg-white/5 p-2 rounded border border-white/5">
                                            <input v-model="mat.name" placeholder="Item Name"
                                                class="w-1/4 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white" />
                                            <input v-model="mat.label" placeholder="Label"
                                                class="w-1/4 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white" />
                                            <input v-model.number="mat.quantity" type="number" placeholder="Qty"
                                                class="w-1/6 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white" />
                                            <input v-model="mat.image" placeholder="Img"
                                                class="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white" />
                                            <button @click="recipeForm.materials.splice(idx, 1)"
                                                class="text-red-500 p-1"><i class="fas fa-trash"></i></button>
                                        </div>
                                    </div>
                                </div>

                                <div class="border-t border-zinc-800 pt-4">
                                    <span
                                        class="text-green-500 text-xs font-bold uppercase tracking-widest mb-3 block">Result</span>
                                    <div class="flex gap-4">
                                        <div class="flex flex-col gap-1.5 flex-1">
                                            <label class="text-white/40 text-[10px] uppercase">Item Name</label>
                                            <input v-model="recipeForm.result.name"
                                                class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                        </div>
                                        <div class="flex flex-col gap-1.5 w-20">
                                            <label class="text-white/40 text-[10px] uppercase">Qty</label>
                                            <input v-model.number="recipeForm.result.quantity" type="number"
                                                class="bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-[#ff3251]/50" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="flex gap-4 pt-4 border-t border-zinc-800 mt-4 shrink-0">
                                <button @click="view = 'list'"
                                    class="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded font-bold text-xs uppercase transition-all">Cancel</button>
                                <button @click="saveRecipe"
                                    class="flex-1 bg-[#ff3251] hover:bg-[#e02248] text-white py-3 rounded font-bold text-xs uppercase transition-all shadow-lg shadow-[#ff3251]/20">Save
                                    Recipe</button>
                            </div>
                        </div>
                    </template>
                </div>

            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const categoryDropdownOpen = ref(false);
const categoryDropdownRef = ref(null);
const categoryOptions = [
    { value: 'weapon', label: 'Weapons' },
    { value: 'ammo', label: 'Ammo' },
    { value: 'armor', label: 'Armor' },
    { value: 'material', label: 'Materials' },
    { value: 'misc', label: 'Miscellaneous' },
];

const visible = ref(false);
const activeTab = ref('tables');
const view = ref('list');

const tables = ref([]);
const recipes = ref([]);

const newTable = ref({ name: '', type: 'general', requiredHours: 0 });

const recipeForm = ref({
    id: null,
    tableType: 'general',
    label: '',
    description: '',
    image: '',
    time: 5000,
    craftCost: 0,
    materials: [],
    result: { name: '', quantity: 1 },
    category: 'misc'
});

const close = () => {
    visible.value = false;
    if (window.mp) window.mp.trigger('craftingadmin:close');
};

const createTable = () => {
    if (!newTable.value.name) return;
    if (window.mp) window.mp.trigger('craftingadmin:saveTable', JSON.stringify(newTable.value));
    newTable.value = { name: '', type: 'general', requiredHours: 0 };
};

const deleteTable = (id) => {
    if (window.mp) window.mp.trigger('craftingadmin:deleteTable', id);
};

const openRecipeForm = (recipe = null) => {
    if (recipe) {
        recipeForm.value = JSON.parse(JSON.stringify(recipe));
    } else {
        recipeForm.value = {
            id: null,
            tableType: 'general',
            label: '',
            description: '',
            image: '',
            time: 5000,
            craftCost: 0,
            materials: [],
            result: { name: '', quantity: 1 },
            category: 'misc'
        };
    }
    view.value = 'form';
};

const editRecipe = (recipe) => openRecipeForm(recipe);

const addMaterial = () => {
    recipeForm.value.materials.push({ name: '', label: '', quantity: 1, image: '' });
};

const saveRecipe = () => {
    if (!recipeForm.value.label || !recipeForm.value.result.name) return;
    if (window.mp) window.mp.trigger('craftingadmin:saveRecipe', JSON.stringify(recipeForm.value));
    view.value = 'list';
};

const deleteRecipe = (id) => {
    if (window.mp) window.mp.trigger('craftingadmin:deleteRecipe', id);
};

onMounted(() => {
    if (window.mp) {
        window.mp.events.add('craftingadmin:toggle', (state, tablesJson, recipesJson) => {
            if (state) {
                tables.value = JSON.parse(tablesJson);
                recipes.value = JSON.parse(recipesJson);
                visible.value = true;
            } else {
                visible.value = false;
            }
        });

        window.mp.events.add('craftingadmin:updateTableList', (tablesJson) => {
            tables.value = JSON.parse(tablesJson);
        });

        window.mp.events.add('craftingadmin:updateRecipeList', (recipesJson) => {
            recipes.value = JSON.parse(recipesJson);
        });
    }

    // Close dropdown on outside click
    document.addEventListener('mousedown', (e) => {
        if (categoryDropdownRef.value && !categoryDropdownRef.value.contains(e.target)) {
            categoryDropdownOpen.value = false;
        }
    });
});

onUnmounted(() => {
    if (window.mp) {
        window.mp.events.remove('craftingadmin:toggle');
        window.mp.events.remove('craftingadmin:updateTableList');
        window.mp.events.remove('craftingadmin:updateRecipeList');
    }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.1);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.3);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.6);
}
</style>
