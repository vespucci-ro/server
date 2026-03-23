<template>
    <div v-if="visible" class="w-screen h-screen fixed top-0 left-0 z-50 flex justify-end  font-montserrat">
        
        <transition 
            enter-active-class="transition-transform duration-300 ease-out"
            enter-from-class="-translate-x-full" 
            enter-to-class="translate-x-0"
            leave-active-class="transition-transform duration-200 ease-in"
            leave-from-class="translate-x-0" 
            leave-to-class="-translate-x-full">
            
            <div v-show="isCartOpen" class="absolute left-0 top-0 h-full w-full max-w-[400px] bg-[#0f0f0f] border-r border-white/10 flex flex-col shadow-2xl z-20">
                <div class="p-6 border-b border-white/10 flex justify-between items-center bg-[#151515] shrink-0">
                    <div>
                        <span class="text-white/60 font-semibold text-[10px] tracking-widest uppercase block mb-1">Cosul tau</span>
                        <h2 class="text-white font-bold text-xl uppercase">Articole ({{ cart.length }})</h2>
                    </div>
                    <button @click="isCartOpen = false" class="w-8 h-8 flex items-center justify-center bg-white/5 hover:bg-[#cf1935] hover:text-white text-white/50 transition-all rounded-sm">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="flex-1 overflow-y-auto custom-scrollbar p-6 flex flex-col gap-3">
                    <div v-if="cart.length === 0" class="h-full flex flex-col items-center justify-center text-white/30">
                        <i class="fas fa-shopping-basket text-4xl mb-4 opacity-50"></i>
                        <span class="text-sm font-semibold uppercase tracking-wider">Cosul este gol</span>
                    </div>

                    <div v-else v-for="(item, index) in cart" :key="index" class="flex gap-4 bg-[#1a1a1a] border border-white/5 p-3 items-center hover:border-white/10 transition-colors rounded-sm group">
                        <div class="w-16 h-16 bg-[#111] p-2 flex items-center justify-center rounded-sm shrink-0 border border-white/5">
                            <img :src="item.Image.replace(/\.png$/, '-transparent.webp')" :alt="item.Name" 
                                 class="max-w-full max-h-full object-contain drop-shadow-md">
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="text-white/50 text-[9px] uppercase tracking-wider mb-1">{{ item.Category }}</div>
                            <div class="text-white font-bold text-xs truncate leading-tight">{{ item.Name }}</div>
                            <div class="text-[#cf1935] font-extrabold text-sm mt-1">${{ item.Price }}</div>
                        </div>
                        <button @click="removeFromCart(index)" class="w-8 h-8 flex items-center justify-center text-white/30 hover:text-white hover:bg-[#cf1935] transition-all rounded-sm shrink-0">
                            <i class="fas fa-trash text-sm"></i>
                        </button>
                    </div>
                </div>

                <div class="p-6 bg-[#151515] border-t border-white/10 shrink-0">
                    <div class="flex justify-between items-center mb-4">
                        <span class="text-white/60 font-bold uppercase text-xs">Total Plata:</span>
                        <span class="text-[#cf1935] font-extrabold text-2xl">${{ cartTotal }}</span>
                    </div>
                    <button @click="checkout" :disabled="cart.length === 0"
                        class="w-full py-4 bg-[#cf1935] text-white font-extrabold uppercase tracking-widest text-sm hover:bg-[#a6142a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 rounded-sm shadow-lg shadow-[#cf1935]/20">
                        <i class="fas fa-credit-card"></i>
                        Finalizeaza Comanda
                    </button>
                </div>
            </div>
        </transition>

        <div class="w-full h-full flex items-center  pointer-events-none">
            <div class="w-full max-w-[600px] bg-[#121212]/90 border border-white/10 p-5 flex flex-col h-full pointer-events-auto shadow-2xl rounded-sm ml-auto">
                
                <div class="mb-5 shrink-0">
                    <span class="text-[#cf1935] font-semibold text-[10px] tracking-[0.2em] w-full uppercase block mb-1">Catalog Distribuitor</span>
                    <div class="flex justify-between items-end w-full">
                        <h1 class="text-white font-black text-2xl uppercase tracking-wide">Articole Vestimentare</h1>
                        <button @click="isCartOpen = !isCartOpen" 
                            class="flex items-center gap-3 bg-[#1a1a1a] border border-white/10 px-4 py-2 hover:bg-white/5 transition-colors rounded-sm group">
                            <div class="relative">
                                <i class="fas fa-shopping-cart text-white/70 group-hover:text-white transition-colors"></i>
                                <span v-if="cart.length > 0" class="absolute -top-2 -right-3 bg-[#cf1935] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                                    {{ cart.length }}
                                </span>
                            </div>
                            <span class="text-white font-bold text-xs ml-1">${{ cartTotal }}</span>
                        </button>
                    </div>
                </div>

                <div class="flex gap-2 mb-5 overflow-x-auto custom-scrollbar pb-3 shrink-0">
                    <button v-for="category in categories" :key="category"
                        @click="selectedCategory = category"
                        :class="[
                            'transition-all duration-300 py-2.5 px-5 font-bold uppercase text-[10px] tracking-wider flex items-center justify-center whitespace-nowrap rounded-sm',
                            selectedCategory === category
                                ? 'bg-[#cf1935] text-white shadow-lg shadow-[#cf1935]/20'
                                : 'bg-[#1a1a1a] text-white/70 border border-white/5 hover:bg-white/10 hover:text-white'
                        ]">
                        <i :class="getCategoryIcon(category)" class="mr-2.5 text-xs opacity-80"></i>
                        {{ category }}
                    </button>
                </div>

                <div class="flex-1 overflow-y-auto custom-scrollbar pr-2 min-h-0">
                    <div v-if="filteredItems.length === 0" class="w-full h-full flex flex-col items-center justify-center">
                        <div class="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                            <i class="fas fa-box-open text-white/20 text-3xl"></i>
                        </div>
                        <span class="text-white/40 text-sm font-semibold uppercase tracking-wider">Nu exista articole in aceasta categorie.</span>
                    </div>
                    
                    <div v-else class="grid grid-cols-2 gap-4 pb-2">
                        <div v-for="(item, index) in filteredItems" :key="index"
                            class="bg-[#1a1a1a] border border-white/5 p-4 flex flex-col relative group rounded-sm hover:border-[#cf1935]/50 transition-all duration-300">
                            
                            <div class="absolute top-3 right-3 bg-[#cf1935] px-2.5 py-1 text-[10px] font-black tracking-wider text-white z-10 rounded-sm shadow-md">
                                ${{ item.Price }}
                            </div>

                            <div class="h-32 w-full mb-4 mt-2  flex items-center justify-center rounded-sm overflow-hidden">
                                <img :src="item.Image.replace(/\.png$/, '-transparent.webp')" :alt="item.Name" 
                                     class="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500 drop-shadow-xl p-2">
                            </div>

                            <div class="flex-1 flex flex-col justify-end">
                                <h3 class="text-white font-bold text-xs leading-snug mb-4 min-h-[34px] flex items-center">{{ item.Name }}</h3>
                                
                                <button @click="addToCart(item)" 
                                    :disabled="isInCart(item)"
                                    class="w-full py-2.5 text-[10px] font-extrabold tracking-widest uppercase transition-all duration-300 border rounded-sm flex items-center justify-center gap-2"
                                    :class="isInCart(item) 
                                        ? 'bg-green-500/10 text-green-400 border-green-500/20 cursor-not-allowed' 
                                        : 'bg-[#222] border-white/10 text-white hover:bg-[#cf1935] hover:border-[#cf1935]'">
                                    <i :class="isInCart(item) ? 'fas fa-check' : 'fas fa-plus'"></i>
                                    {{ isInCart(item) ? 'Adaugat' : 'Adauga in Cos' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex gap-3 mt-5 pt-5 border-t border-white/10 shrink-0 w-full">
                    <button @click="closeShop"
                        class="flex-1 py-3.5 bg-[#1a1a1a] border border-white/10 hover:bg-white/10 transition-all text-white/80 hover:text-white rounded-sm flex items-center justify-center gap-2 group">
                        <i class="fas fa-sign-out-alt text-white/50 group-hover:text-white"></i>
                        <span class="uppercase font-bold text-xs tracking-widest">Inchide Catalog</span>
                    </button>
                    <button @click="isCartOpen = true" 
                        class="flex-1 py-3.5 bg-[#cf1935] hover:bg-[#a6142a] transition-all text-white rounded-sm flex items-center justify-center gap-2 shadow-lg shadow-[#cf1935]/20">
                        <i class="fas fa-shopping-basket"></i>
                        <span class="uppercase font-bold text-xs tracking-widest">Deschide Cosul</span>
                    </button>
                </div>
                
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const mp = window.mp;

const visible = ref(false); // Start hidden for event-based opening
const items = ref([]);
const cart = ref([]);
const isCartOpen = ref(false);
const selectedCategory = ref('');

// Computed categories from items
const categories = computed(() => {
    const cats = new Set(items.value.map(item => item.Category));
    return Array.from(cats).sort();
});

// Filtered items based on selected category
const filteredItems = computed(() => {
    if (!selectedCategory.value) return items.value;
    return items.value.filter(item => item.Category === selectedCategory.value);
});

// Cart calculations
const cartTotal = computed(() => {
    return cart.value.reduce((total, item) => total + item.Price, 0);
});

function isInCart(item) {
    return cart.value.some(cartItem => cartItem.Drawableid === item.Drawableid && cartItem.Textureid === item.Textureid && cartItem.Category === item.Category);
}

function addToCart(item) {
    if (!isInCart(item)) {
        cart.value.push(item);
        // Optionally trigger a client event to preview item on character
        if (mp) mp.trigger('cl:previewClothingItem', item.Category, item.Drawableid, item.Textureid);
    }
}

function removeFromCart(index) {
    cart.value.splice(index, 1);
}

function getCategoryIcon(category) {
    const icons = {
        'Shoes': 'fas fa-shoe-prints',
        'Tops': 'fas fa-tshirt',
        'Pants': 'fas fa-socks',
        'Undershirts': 'fas fa-vest',
        'Masks': 'fas fa-mask',
        'Accessories': 'fas fa-ring',
        'Hats': 'fas fa-hat-cowboy',
        'Glasses': 'fas fa-glasses'
    };
    return icons[category] || 'fas fa-box';
}

function closeShop() {
    if (mp) mp.trigger('ClothingItemsShop:Close');
    visible.value = false;
    cart.value = [];
    isCartOpen.value = false;
}

function checkout() {
    if (cart.value.length === 0) return;
    
    const purchaseData = cart.value.map(item => ({
        category: item.Category,
        drawable: item.Drawableid,
        texture: item.Textureid,
        image: item.Image
    }));
    
    if (mp) mp.trigger('ClothingItemsShop:Buy', cartTotal.value, JSON.stringify(purchaseData));
    closeShop();
}

// Event handlers
if (mp) {
    mp.events.add('ClothingItemsShop:Show', (itemsJson) => {
        try {
            items.value = JSON.parse(itemsJson);
            if (categories.value.length > 0) {
                selectedCategory.value = categories.value[0];
            } else {
                selectedCategory.value = '';
            }
            cart.value = [];
            isCartOpen.value = false;
            visible.value = true;
        } catch (e) {
            console.error("Failed to parse clothing items data", e);
        }
    });
    
    mp.events.add('ClothingItemsShop:Hide', () => {
        visible.value = false;
    });
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.02);
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(207, 25, 53, 0.3);
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(207, 25, 53, 0.8);
}
</style>