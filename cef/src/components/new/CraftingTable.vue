<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="visible"
            class="fixed !font-montserrat inset-0 w-full h-full z-[99999] flex items-center justify-center select-none">
            <!-- Background Overlays -->
            <div class="absolute inset-0 bg-zinc-950/0 z-0">
                <img class="w-full h-full object-cover opacity-20 mix-blend-overlay" src="/assets/topografic.avif"
                    alt="" />
            </div>

            <!-- Main Container -->
            <div
                class="relative w-[145vh] h-[85vh] bg-zinc-900/95 border border-white/5 rounded-[2vh] overflow-hidden flex flex-col z-10 shadow-2xl">


                <!-- Decoration SVG (similar to inventory) -->
                <svg class="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" viewBox="0 0 1000 1000"
                    fill="none">
                    <circle cx="500" cy="500" r="450" stroke="white" stroke-width="0.5" stroke-dasharray="10 10" />
                </svg>

                <!-- Header -->
                <div
                    class="h-[10vh] border-b border-white/5 flex items-center justify-between px-[4vh] relative shrink-0">
                    <div class="flex items-center gap-[1.5vh]">
                        <div
                            class="w-[5vh] h-[5vh] bg-[#ff3251] rounded-[1vh] flex items-center justify-center text-zinc-950 text-[2.5vh]">
                            <i class="fas fa-hammer"></i>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white/40 text-[1.2vh] uppercase font-bold tracking-widest">Vespucci
                            </span>
                            <span class="text-white text-[2.4vh] uppercase font-bold">Crafting <span
                                    class="text-[#ff3251]">Table</span></span>
                        </div>
                    </div>

                    <div class="flex items-center gap-[3vh]">
                        <div class="flex flex-col items-end">
                            <span class="text-white/40 text-[1.2vh] uppercase font-bold">Materials Available</span>
                            <span class="text-white text-[1.8vh] font-semibold tracking-wide">{{ inventoryItemsCount }}
                                Items</span>
                        </div>
                        <button @click="close"
                            class="w-[4.5vh] h-[4.5vh] rounded-[1vh] bg-white/5 hover:bg-[#ff3251] hover:text-zinc-950 text-white/40 transition-all duration-200 border border-white/5 flex items-center justify-center text-[1.8vh]">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <!-- Main Body -->
                <div class="flex-1 flex overflow-hidden">
                    <!-- Sidebar: Categories & Search -->
                    <div class="w-[28vh] border-r border-white/5 flex flex-col p-[3vh] gap-[3vh]">

                        <div class="relative w-full h-[5vh]">
                            <i
                                class="fas fa-search absolute left-[1.5vh] top-1/2 -translate-y-1/2 text-white/20 text-[1.4vh]"></i>
                            <input type="text" v-model="searchQuery" placeholder="Search recipe..."
                                class="w-full h-full bg-white/5 border border-white/5 rounded-[1vh] pl-[4.5vh] pr-[1.5vh] text-white text-[1.4vh] outline-none focus:border-[#ff3251]/50 transition-all placeholder:text-white/10" />
                        </div>

                        <div class="flex flex-col gap-[1vh]">
                            <span
                                class="text-white/20 text-[1.1vh] uppercase font-bold tracking-widest ml-[1vh]">Categories</span>
                            <button v-for="cat in categories" :key="cat.id" @click="activeCategory = cat.id"
                                class="flex items-center gap-[1.5vh] px-[2vh] py-[1.5vh] rounded-[1vh] transition-all duration-200"
                                :class="activeCategory === cat.id ? 'bg-[#ff3251] text-zinc-950 shadow-[0_0_20px_rgba(255,50,81,0.3)]' : 'bg-white/0 text-white/40 hover:bg-white/5 hover:text-white'">
                                <i :class="['fas', cat.icon, 'text-[1.8vh]']"></i>
                                <span class="text-[1.5vh] font-bold uppercase tracking-wide">{{ cat.label }}</span>
                            </button>
                        </div>

                        <div
                            class="mt-auto p-[2vh] bg-gradient-to-br from-white/5 to-transparent border border-white/5 rounded-[1.5vh]">
                            <p class="text-white/30 text-[1.1vh] leading-relaxed">
                                Colectează resurse mergand la Miner, unde poti mina pentru a obtine diverse minereuri
                                necesare.
                            </p>
                        </div>
                    </div>

                    <!-- Recipe List -->
                    <div
                        class="flex-1 p-[3vh] overflow-y-auto grid grid-cols-2 lg:grid-cols-3 gap-[2.5vh] content-start custom-scrollbar">

                        <div v-for="recipe in filteredRecipes" :key="recipe.id" @click="selectRecipe(recipe)"
                            class="relative aspect-square bg-white/5 border border-white/5 rounded-[2vh] p-[2.5vh] flex flex-col items-center justify-between cursor-pointer transition-all duration-300 hover:border-[#ff3251]/50 group overflow-hidden"
                            :class="{ 'border-[#ff3251] bg-[#ff3251]/5 scale-[1.02]': selectedRecipe?.id === recipe.id }">

                            <!-- Hover Glow -->
                            <div
                                class="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-radient-circle-c from-[#ff3251]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            </div>

                            <div class="relative z-10 w-full flex justify-between items-start">
                                <div class="flex items-center gap-1">
                                    <div
                                        class="text-[1vh] px-2 py-0.5 rounded-full bg-black/40 text-white/60 font-bold uppercase">
                                        {{ recipe.time / 1000 }}s
                                    </div>
                                    <div
                                        class="text-[1vh] px-2 py-0.5 rounded-full bg-[#ff3251]/15 text-[#ff8fa0] font-bold uppercase border border-[#ff3251]/30">
                                        ${{ formatMoney(recipe.craftCost || 0) }}
                                    </div>
                                </div>
                                <div v-if="canCraft(recipe)"
                                    class="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                            </div>

                            <div class="flex-1 w-full flex items-center justify-center min-h-0 py-[1vh]">
                                <img :src="recipe.image"
                                    class="w-[8vh] h-[8vh] object-contain drop-shadow-2xl relative z-10 group-hover:scale-110 transition-transform duration-500"
                                    alt="" />
                            </div>


                            <div class="relative z-10 w-full mt-auto flex flex-col gap-1">
                                <span class="text-white font-bold text-[1.4vh] leading-tight line-clamp-2">{{
                                    recipe.label }}</span>
                                <div class="flex items-baseline text-white gap-1 opacity-40">
                                    <span
                                        class="text-[0.9vh] uppercase font-bold !font-montserrat tracking-widest">Result:</span>
                                    <span class="text-[1.1vh] font-bold">x{{ recipe.result.quantity }}</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    <!-- Details Panel -->
                    <div class="w-[45vh] border-l border-white/5 flex flex-col relative bg-black/20">

                        <template v-if="selectedRecipe">
                            <div class="flex-1 flex flex-col p-[4vh] overflow-hidden">
                                <!-- Scrollable Content Area -->
                                <div class="flex-1 overflow-y-auto pr-[1vh] custom-scrollbar mb-[2vh]">
                                    <!-- Preview -->
                                    <div
                                        class="w-full aspect-video relative flex items-center justify-center mb-[2vh] rounded-[1.5vh] overflow-visible">
                                        <div
                                            class="absolute inset-0 bg-radient-circle-c from-[#ff3251]/10 to-transparent">
                                        </div>
                                        <img :src="selectedRecipe.image"
                                            class="w-[22vh] h-[22vh] object-contain z-10 drop-shadow-[0_15px_35px_rgba(0,0,0,0.5)]"
                                            alt="" />

                                        <div class="absolute bottom-2 right-2">
                                            <div
                                                class="flex items-center gap-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/5">
                                                <i class="fas fa-clock text-[#ff3251] text-[1vh]"></i>
                                                <span class="text-white text-[1vh] font-bold">{{ selectedRecipe.time /
                                                    1000 }}s</span>
                                            </div>
                                        </div>
                                    </div>

                                    <h3
                                        class="text-white text-[2.4vh] font-bold uppercase mb-[0.5vh] leading-none tracking-tight">
                                        {{ selectedRecipe.label }}</h3>
                                    <p class="text-white/40 text-[1.2vh] leading-relaxed mb-[2.5vh]">{{
                                        selectedRecipe.description }}</p>

                                    <div class="mb-[2.5vh]">
                                        <div
                                            class="inline-flex items-center gap-2 px-3 py-1.5 rounded-[1vh] bg-[#ff3251]/10 border border-[#ff3251]/25">
                                            <i class="fas fa-wallet text-[#ff3251] text-[1.2vh]"></i>
                                            <span
                                                class="text-white/70 text-[1.1vh] uppercase font-bold tracking-widest">Craft
                                                Cost</span>
                                            <span class="text-[#ff8fa0] text-[1.3vh] font-bold">${{
                                                formatMoney(selectedRecipe.craftCost || 0) }}</span>
                                        </div>
                                    </div>

                                    <div class="flex flex-col gap-[1.5vh]">
                                        <div class="flex items-center justify-between">
                                            <span
                                                class="text-white/20 text-[1.1vh] uppercase font-bold tracking-widest">Requirements</span>
                                            <span class="text-white/60 text-[1.1vh]">{{ selectedRecipe.materials.length
                                                }}
                                                Components</span>
                                        </div>

                                        <div class="flex flex-col gap-[0.8vh]">
                                            <div v-for="mat in selectedRecipe.materials" :key="mat.name"
                                                class="flex items-center gap-[1.5vh] bg-white/5 border border-white/5 p-2 rounded-[1.2vh]">
                                                <div
                                                    class="w-[4.5vh] h-[4.5vh] bg-black/40 rounded-[0.8vh] flex items-center justify-center p-2 shrink-0">
                                                    <img :src="mat.image" class="w-full h-full object-contain" alt="" />
                                                </div>
                                                <div class="flex-1 flex flex-col">
                                                    <span class="text-white text-[1.3vh] font-bold">{{ mat.label
                                                        }}</span>
                                                    <div class="flex items-center justify-between text-[1.1vh] mt-0.5">
                                                        <span
                                                            :class="mat.current >= mat.quantity ? 'text-green-400' : 'text-red-400'">
                                                            {{ mat.current }} / {{ mat.quantity }}
                                                        </span>
                                                        <div class="w-1/2 h-1 bg-white/10 rounded-full overflow-hidden">
                                                            <div class="h-full bg-white/30"
                                                                :style="{ width: Math.min(100, (mat.current / mat.quantity) * 100) + '%' }"
                                                                :class="{ 'bg-green-500': mat.current >= mat.quantity }">
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                                <!-- Footer / Action -->
                                <div class="mt-auto pt-[2vh] border-t border-white/5 shrink-0">
                                    <button @click="startCrafting" :disabled="!canCraft(selectedRecipe) || crafting"
                                        class="w-full h-[7vh] rounded-[1.5vh] flex items-center justify-center gap-3 transition-all duration-300 group overflow-hidden relative"
                                        :class="canCraft(selectedRecipe) ? 'bg-[#ff3251] text-zinc-950 hover:shadow-[0_0_30px_rgba(255,50,81,0.4)] hover:scale-[1.02]' : 'bg-white/5 text-white/20 cursor-not-allowed'">

                                        <!-- Progress Fill -->
                                        <div v-if="crafting"
                                            class="absolute top-0 left-0 h-full bg-white/20 transition-all duration-100 ease-linear pointer-events-none z-0"
                                            :style="{ width: craftProgress + '%' }">
                                        </div>

                                        <!-- Shimmer -->
                                        <div v-if="!crafting"
                                            class="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none">
                                        </div>

                                        <div
                                            class="relative z-10 flex items-center gap-3 font-bold uppercase tracking-widest text-[1.8vh]">
                                            <template v-if="crafting">
                                                <i class="fas fa-circle-notch fa-spin text-[2vh]"></i>
                                                <span>{{ Math.round(craftProgress) }}%</span>
                                            </template>
                                            <template v-else>
                                                <i class="fas fa-bolt text-[2vh]"></i>
                                                <span>Assemble Now{{ (selectedRecipe?.craftCost || 0) > 0 ? ` -
                                                    $${formatMoney(selectedRecipe.craftCost)}` : '' }}</span>
                                            </template>
                                        </div>
                                    </button>
                                    <p v-if="!canCraft(selectedRecipe) && !crafting"
                                        class="text-center text-red-500/50 text-[1vh] font-bold uppercase mt-2 tracking-wide">
                                        Insufficient components in inventory
                                    </p>
                                </div>

                            </div>
                        </template>
                        <template v-else>
                            <div class="flex-1 flex flex-col items-center justify-center p-[4vh] opacity-20">
                                <i class="fas fa-hammer text-[8vh] mb-4"></i>
                                <p class="text-[1.4vh] uppercase font-bold tracking-widest">Select a recipe</p>
                            </div>
                        </template>
                    </div>
                </div>

                <!-- Global Progress Overaly (Optional top bar) -->
                <div v-if="crafting" class="absolute top-0 left-0 w-full h-[0.3vh] bg-black/40 z-[100]">
                    <div class="h-full bg-[#ff3251] transition-all duration-100 ease-linear shadow-[0_0_15px_#ff3251]"
                        :style="{ width: craftProgress + '%' }"></div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: { type: [String, Object], default: null },
    openNonce: { type: Number, default: 0 },
});

const emit = defineEmits(['request-close']);

const mp = window.mp;

// --- State ---
const visible = ref(false);
const searchQuery = ref('');
const activeCategory = ref('');
const selectedRecipe = ref(null);
const inventoryItemsCount = ref(0);
const crafting = ref(false);
const craftProgress = ref(0);

const categoryMeta = {
    weapon: { label: 'Weapons', icon: 'fa-gun' },
    weapons: { label: 'Weapons', icon: 'fa-gun' },
    ammo: { label: 'Ammo', icon: 'fa-bullseye' },
    armor: { label: 'Armor', icon: 'fa-shield-halved' },
    material: { label: 'Materials', icon: 'fa-cubes' },
    materials: { label: 'Materials', icon: 'fa-cubes' },
    misc: { label: 'Miscellaneous', icon: 'fa-toolbox' }
};

const recipes = ref([]);

const formatMoney = (value) => {
    return Number(value || 0).toLocaleString('en-US');
};

const toCategoryLabel = (raw) => {
    const key = String(raw || 'misc').toLowerCase();
    if (categoryMeta[key]) return categoryMeta[key].label;
    return key.charAt(0).toUpperCase() + key.slice(1);
};

const categories = computed(() => {
    const unique = Array.from(new Set(recipes.value.map((r) => String(r.category || 'misc').toLowerCase())));
    return unique.map((id) => ({
        id,
        label: toCategoryLabel(id),
        icon: categoryMeta[id]?.icon || 'fa-toolbox'
    }));
});

// --- Computed ---
const filteredRecipes = computed(() => {
    return recipes.value.filter(r => {
        const matchesCategory = !activeCategory.value || String(r.category || '').toLowerCase() === activeCategory.value;
        const matchesSearch = r.label.toLowerCase().includes(searchQuery.value.toLowerCase());
        return matchesCategory && matchesSearch;
    });
});

const canCraft = (recipe) => {
    if (!recipe) return false;
    return recipe.materials.every(m => m.current >= m.quantity);
};

// --- Functions ---
const selectRecipe = (recipe) => {
    if (crafting.value) return;
    selectedRecipe.value = recipe;
};

const startCrafting = () => {
    if (!selectedRecipe.value || !canCraft(selectedRecipe.value) || crafting.value) return;

    crafting.value = true;
    craftProgress.value = 0;

    if (mp) mp.trigger('CraftingTable:Start', selectedRecipe.value.id);

    const duration = selectedRecipe.value.time;
    const intervalTime = 50;
    const step = (intervalTime / duration) * 100;

    const interval = setInterval(() => {
        craftProgress.value += step;
        if (craftProgress.value >= 100) {
            craftProgress.value = 100;
            clearInterval(interval);
            setTimeout(() => {
                crafting.value = false;
                craftProgress.value = 0;
            }, 500);
        }
    }, intervalTime);
};

const init = (data) => {
    if (!data) return;
    let parsed = data;
    if (typeof data === 'string') {
        try {
            parsed = JSON.parse(data);
        } catch (e) {
            console.error('Failed to parse CraftingTable data', e);
            return;
        }
    }

    recipes.value = parsed.recipes || [];
    inventoryItemsCount.value = parsed.inventoryCount || 0;
    visible.value = true;

    if (recipes.value.length > 0) {
        selectedRecipe.value = recipes.value[0];
        activeCategory.value = String(selectedRecipe.value.category || '').toLowerCase();
    }
};

const close = () => {
    if (crafting.value) return;
    visible.value = false;
    if (mp) mp.trigger('CraftingTable:Close');
    emit('request-close');
};

const updateMaterials = (data) => {
    let parsed = data;
    if (typeof data === 'string') {
        try {
            parsed = JSON.parse(data);
        } catch (e) { return; }
    }
    // parsed.materials: { name: quantity }
    recipes.value.forEach(recipe => {
        recipe.materials.forEach(mat => {
            if (parsed.materials && parsed.materials[mat.name] !== undefined) {
                mat.current = parsed.materials[mat.name];
            }
        });
    });
};

// --- Watchers ---
watch(() => props.openNonce, () => {
    init(props.initialData);
});

// --- Lifecycle ---
onMounted(() => {
    if (props.initialData) init(props.initialData);

    if (mp) {
        mp.events.add('CraftingTable:UpdateMaterials', updateMaterials);
        mp.events.add('CraftingTable:Finish', () => {
            crafting.value = false;
            craftProgress.value = 0;
        });
        mp.events.add('CraftingTable:Cancel', () => {
            crafting.value = false;
            craftProgress.value = 0;
        });
    }

    window.addEventListener('keyup', (e) => {
        if (e.key === 'Escape' && visible.value) close();
    });

    // Placeholder test data with verified assets from assets/items
    if (!props.initialData) {
        init({
            inventoryCount: 12,
            recipes: [
                {
                    id: 'pistol_50',
                    category: 'weapons',
                    label: 'Desert Eagle .50',
                    description: 'A large-framed gas-operated semi-automatic pistol, known for its incredible stopping power.',
                    image: '/assets/items/WEAPON_PISTOL50.webp',
                    time: 10000,
                    materials: [
                        { name: 'steel', label: 'Steel Ingot', quantity: 20, current: 25, image: '/assets/items/Steel ingot.webp' },
                        { name: 'aluminum', label: 'Aluminum', quantity: 15, current: 10, image: '/assets/items/aluminum.webp' },
                        { name: 'rubber', label: 'Rubber', quantity: 5, current: 8, image: '/assets/items/rubber.webp' }
                    ],
                    result: { name: 'weapon_pistol50', quantity: 1 }
                },
                {
                    id: 'body_armor_heavy',
                    category: 'armor',
                    label: 'Heavy Body Armor',
                    description: 'Full tactical plate carrier providing maximum protection against small arms fire.',
                    image: '/assets/items/armor.webp',
                    time: 8000,
                    materials: [
                        { name: 'steel', label: 'Steel Ingot', quantity: 10, current: 12, image: '/assets/items/Steel ingot.webp' },
                        { name: 'rubber', label: 'Rubber', quantity: 20, current: 15, image: '/assets/items/rubber.webp' },
                        { name: 'aluminum', label: 'Aluminum', quantity: 8, current: 5, image: '/assets/items/aluminum.webp' }
                    ],
                    result: { name: 'armor_heavy', quantity: 1 }
                },
                {
                    id: 'advanced_drill',
                    category: 'misc',
                    label: 'Advanced Mining Drill',
                    description: 'A high-powered drill designed for heavy-duty resource extraction.',
                    image: '/assets/items/miningdrill.webp',
                    time: 5000,
                    materials: [
                        { name: 'ironore', label: 'Iron Ore', quantity: 25, current: 10, image: '/assets/items/ironore.webp' },
                        { name: 'copper', label: 'Copper', quantity: 15, current: 20, image: '/assets/items/copper.webp' },
                        { name: 'goldore', label: 'Gold Ore', quantity: 2, current: 1, image: '/assets/items/goldore.webp' }
                    ],
                    result: { name: 'tool_drill_adv', quantity: 1 }
                },
                {
                    id: 'lockpick_pack',
                    category: 'misc',
                    label: 'Lockpick Set',
                    description: 'A professional set of tools for bypass or non-destructive entry.',
                    image: '/assets/items/lockpick.webp',
                    time: 3000,
                    materials: [
                        { name: 'steel', label: 'Steel Ingot', quantity: 5, current: 30, image: '/assets/items/Steel ingot.webp' },
                        { name: 'ironore', label: 'Iron Ore', quantity: 10, current: 5, image: '/assets/items/ironore.webp' }
                    ],
                    result: { name: 'item_lockpick', quantity: 1 }
                }
            ]
        });
        // Default category setup
        activeCategory.value = 'weapon';
        visible.value = false; // Hide by default, let system/dev open it
    }
});

onUnmounted(() => {
    if (mp) {
        mp.events.remove('CraftingTable:UpdateMaterials', updateMaterials);
        mp.events.remove('CraftingTable:Finish', null);
    }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 0.4vh;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.02);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.2);
    border-radius: 1vh;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.5);
}

@keyframes shimmer {
    0% {
        transform: translateX(-100%);
    }

    100% {
        transform: translateX(100%);
    }
}

.animate-shimmer {
    animation: shimmer 2s infinite;
}
</style>
