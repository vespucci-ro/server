<template>
    <transition name="market-fade" appear>
        <div class="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-auto">
            <div
                class="w-[1512px] shrink-0 h-[972px] !font-montserrat overflow-hidden bg-gradient-to-br flex flex-row items-center gap-6 justify-between from-[#201324]/[0.99] to-black/[0.9999] rounded-xl"
                :style="{ transform: `scale(${marketScale})` }">
            <div class=" w-[80%] h-full p-6 bg-red-500/0 flex flex-col">
                <div class="flex flex-col">
                    <div class="flex flex-row items-center gap-3">
                        <span class="text-pink-500 text-5xl font-bold">MARKET</span>
                        <span class="text-white text-5xl font-bold">24/7</span>
                    </div>
                    <span class="text-white/50 w-[518px] mt-3 text-md font-light">De aici poti cumpara ce produse ai
                        nevoie,
                        in
                        special
                        mancare si bauturi pentru a te hranii/hidrata!</span>
                </div>
                <div class="w-full flex-1 mt-3 min-h-0 flex flex-row items-start gap-3">
                    <!-- leftside -->
                    <div class="h-full w-[178px] shrink-0 overflow-y-auto pb-6 pr-2 flex flex-col">
                        <button @click="selectCategory(category)" v-for="category in categories" :key="category.name"
                            class="flex items-center gap-3 mb-4">
                            <div class="min-w-[162px] min-h-[162px] relative rounded-xl overflow-hidden bg-white/5 border border-white/10 flex flex-col text-white/70"
                                :class="category.selected ? 'ring-1 ring-pink-400/50' : ''">
                                <div
                                    class="absolute left-1.5 top-1.5 w-6 h-6 rounded-md bg-black/35 border border-white/10 flex items-center justify-center text-pink-300 text-[11px] z-10">
                                    <i :class="getCategoryIconClass(category.name)"></i>
                                </div>
                                <!-- orbit images around the center image -->
                                <img v-for="(orbit, idx) in orbitSprites" :key="idx" :style="{
                                    opacity: 0.2,
                                    top: '50%',
                                    left: '50%',
                                    transform: orbitTransform(orbit)
                                }" :src="categoryImageSrc(category)" alt="Rotated category image"
                                    class="w-24 h-24 absolute object-cover pointer-events-none motion-blur-sim" />

                                <div
                                    class="absolute left-1/2 top-1/2 w-20 h-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400/25 blur-md pointer-events-none">
                                </div>

                                <img :src="categoryImageSrc(category)" alt="Category Image"
                                    class="w-[4.5rem] h-[4.5rem] absolute inset-0 m-auto object-cover rounded-2xl">

                                <!-- name at bottom center -->
                                <span
                                    class="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-sm font-semibold text-white/80">
                                    {{ category.name }}
                                </span>

                                <div
                                    class="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-[3px] bg-pink-400 rounded-full">
                                </div>
                            </div>
                        </button>
                    </div>
                    <div class="flex-1 min-w-0 h-full overflow-y-auto pr-2 pb-6">
                        <TransitionGroup tag="div" name="product-stagger"
                            class="w-full grid grid-cols-4 gap-2 auto-rows-[248px] content-start">
                            <div v-for="(item, index) in visibleItems" :key="item.name" @dblclick="addOneToCart(item)"
                                :style="{ '--stagger-delay': `${index * 100}ms` }"
                                class="market-item-card relative rounded-xl border border-white/10 bg-[#151121]/90  flex flex-col overflow-hidden">
                                <div
                                    class="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[3px] bg-pink-400 rounded-full">
                                </div>

                                <div
                                    class="mt-1 w-[10.9rem] h-[10.9rem] mx-auto rounded-lg  bg-radient-circle-c from-[#2a1c2d]/20 via-transparent to-transparent relative flex items-center justify-center">
                                    <img v-for="(orbit, idx) in orbitSprites" :key="`item-orbit-${item.name}-${idx}`"
                                        :style="{
                                            opacity: 0.1,
                                            top: '50%',
                                            left: '50%',
                                            transform: orbitTransformSmall(orbit)
                                        }" :src="`/assets/items/${item.name}.png`" alt="Item orbit image"
                                        class="w-20 h-20 absolute object-cover pointer-events-none motion-blur-sim-b" />
                                    <div class="absolute w-24 h-24 rounded-full bg-amber-200/40 blur-2xl"></div>
                                    <img :src="itemImageSrc(item.name)" @error="markItemImageMissing(item.name)"
                                        alt="Item Image"
                                        class="relative w-24 h-24 object-contain drop-shadow-[0_10px_18px_rgba(255,180,80,0.35)]">
                                </div>

                                <div class="mt-2 px-1 w-full">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-sm font-semibold text-white truncate">{{ item.label }}</span>
                                        <span
                                            class="text-[10px] font-bold text-emerald-200 bg-emerald-500/25 border border-emerald-400/25 px-1.5 py-[1px] rounded-sm">${{
                                                item.price }}</span>
                                    </div>
                                    <p class="item-desc-clamp mt-1 text-[11px] leading-[1.05rem] text-white/45">
                                        {{ item.description }}
                                    </p>
                                </div>

                                <div
                                    class="mt-auto w-full h-7 rounded-sm border border-white/10 overflow-hidden grid grid-cols-[1.6rem_1fr_1.6rem]">
                                    <button @click="adjustItemQuantity(item, -1)"
                                        class="text-white/70 bg-[#181326] hover:bg-[#221935] transition-colors">&lt;</button>
                                    <button @click="addItemToCart(item)"
                                        class="text-[12px] font-semibold text-cyan-100 bg-[#273244] hover:bg-[#32435b] transition-colors">Add
                                        {{ getItemQuantity(item) }} to cart</button>
                                    <button @click="adjustItemQuantity(item, 1)"
                                        class="text-white/70 bg-[#181326] hover:bg-[#221935] transition-colors">&gt;</button>
                                </div>
                            </div>
                        </TransitionGroup>
                    </div>
                </div>
            </div>
            <div class="w-[30%] -ml-16 h-full bg-blue-500/0 flex flex-col p-6">
                <div class="flex flex-row items-center gap-3">
                    <span class="text-pink-500 text-5xl font-bold">MARKET</span>
                    <span class="text-white text-5xl font-bold">24/7</span>
                </div>
                <span class="text-white/50 text-wrap mt-3 text-md font-light">Acesta este cosul de cumparaturi,
                    unde poti vedea tot ce ai cumparat
                </span>

                <div class="mt-4 flex-1 min-h-0 flex flex-col">
                    <div class="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
                        <div v-for="cartItem in cartItems" :key="`cart-${cartItem.name}`"
                            class="rounded-lg border border-white/10 bg-[#151121]/85 p-2 grid grid-cols-[3rem_1fr_auto] gap-2 items-center">
                            <div
                                class="w-12 h-12 rounded-md border border-white/10 bg-gradient-to-b from-[#2a1c2d]/50 to-[#171226]/35 flex items-center justify-center relative overflow-hidden">
                                <div class="absolute w-8 h-8 rounded-full bg-amber-200/35 blur-xl"></div>
                                <img :src="itemImageSrc(cartItem.name)" @error="markItemImageMissing(cartItem.name)"
                                    alt="Cart item" class="relative w-10 h-10 object-contain" />
                            </div>

                            <div class="min-w-0">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="text-[13px] font-semibold text-white truncate">{{ cartItem.label
                                        }}</span>
                                    <span
                                        class="text-[10px] font-bold text-emerald-200 bg-emerald-500/25 border border-emerald-400/25 px-1.5 py-[1px] rounded-sm">${{
                                            cartItem.price * cartItem.quantity }}</span>
                                </div>
                                <p class="text-[11px] text-white/45 truncate">{{ cartItem.description }}</p>
                            </div>

                            <div
                                class="h-7 rounded-sm border border-white/10 overflow-hidden grid grid-cols-[1.3rem_1.8rem_1.3rem]">
                                <button @click="changeCartQty(cartItem.name, -1)"
                                    class="text-white/70 bg-[#181326] hover:bg-[#221935] transition-colors">&lt;</button>
                                <div
                                    class="text-[12px] font-semibold text-cyan-100 bg-[#273244] flex items-center justify-center">
                                    {{
                                        cartItem.quantity }}</div>
                                <button @click="changeCartQty(cartItem.name, 1)"
                                    class="text-white/70 bg-[#181326] hover:bg-[#221935] transition-colors">&gt;</button>
                            </div>
                        </div>

                        <div v-if="cartItems.length === 0"
                            class="rounded-lg border border-white/10 bg-[#151121]/70 p-3 text-sm text-white/45">
                            Cosul este gol.
                        </div>
                    </div>

                    <div class="mt-3 border-t border-white/10 pt-3">
                        <div class="flex items-end justify-between">
                            <span class="text-white/45">Total</span>
                            <span class="text-3xl font-bold text-emerald-400">${{ cartTotal }}</span>
                        </div>
                        <div class="mt-3 grid grid-cols-2 gap-2">
                            <button @click="handlePayment('cash')"
                                class="h-10 rounded-md bg-emerald-500 text-white font-semibold hover:bg-emerald-400 transition-colors">Pay
                                by Cash</button>
                            <button @click="handlePayment('card')"
                                class="h-10 rounded-md bg-[#273244] text-cyan-100 font-semibold hover:bg-[#32435b] transition-colors">Pay
                                by Card</button>
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
    </transition>
</template>
<script setup>
import { ref, computed, reactive, watch, onMounted, onBeforeUnmount } from 'vue';

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);
const updateDimensions = () => {
    windowWidth.value = window.innerWidth;
    windowHeight.value = window.innerHeight;
};
const marketScale = computed(() => Math.min(windowWidth.value / 1920, windowHeight.value / 1080));

const props = defineProps({
    initialConfig: {
        type: [String, Array, Object],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const getMp = () => window.mp;

const normalizeCategoryKey = (value) =>
    String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

const ensureGratarCategory = (market) => {
    if (!market || !Array.isArray(market.categories)) return market;

    const hasGratar = market.categories.some((cat) => {
        const key = normalizeCategoryKey(cat?.name);
        return key === 'gratar' || key === 'bbq';
    });

    if (hasGratar) return market;

    return {
        ...market,
        categories: [
            ...market.categories,
            {
                name: 'Gratar',
                items: [
                    {
                        name: 'saccarbuni',
                        label: 'Sac de Carbuni',
                        description: 'Sac de carbuni pentru gratar',
                        price: 300
                    }
                ]
            }
        ]
    };
};

const orbitSprites = [
    { x: -4.9, y: -3.7, rot: -35 },
    { x: 4.9, y: -3.7, rot: 35 },
    { x: 0, y: 5.3, rot: 180 }
];

const orbitTransform = (orbit) => {
    return `translate(-50%, -50%) translate(${orbit.x}rem, ${orbit.y}rem) rotate(${orbit.rot}deg) scaleX(-1)`;
};

const orbitTransformSmall = (orbit) => {
    const scale = 0.9;
    return `translate(-50%, -50%) translate(${orbit.x * scale}rem, ${orbit.y * scale}rem) rotate(${orbit.rot}deg) scaleX(-1)`;
};

const markets = ref([]);
const currentMarket = ref(null);
const selectedCategory = computed(() => {
    const list = categories.value || [];
    const selected = list.find((cat) => cat.selected);
    return selected || list[0] || { name: '', items: [] };
});
const categories = computed(() => {
    const source = currentMarket.value?.categories || [];
    return source.map((cat, index) => ({
        ...cat,
        selected: cat.selected !== undefined ? Boolean(cat.selected) : index === 0
    }));
});
const itemQuantities = ref({});
const cart = ref([]);
const brokenImages = reactive({});
let checkoutAudio = null;

const itemImageSrc = (name) => `/assets/items/${name}.png`;

const categoryImageSrc = (category) => {
    const explicit = String(category?.img || '').trim();
    if (explicit) return explicit;

    const items = Array.isArray(category?.items) ? category.items : [];
    const firstNamed = items.find((item) => item?.name);
    if (firstNamed?.name) return itemImageSrc(firstNamed.name);

    return '/assets/items/box.png';
};

const hasItemImage = (name) => !brokenImages[String(name || '')];

const markItemImageMissing = (name) => {
    const key = String(name || '');
    if (!key || brokenImages[key]) return;
    brokenImages[key] = true;

    cart.value = cart.value.filter((entry) => entry.name !== key);
    const qty = { ...itemQuantities.value };
    delete qty[key];
    itemQuantities.value = qty;
};

const visibleItems = computed(() => {
    const items = selectedCategory.value?.items || [];
    return items.filter((item) => hasItemImage(item.name));
});

const cartItems = computed(() => cart.value.filter((entry) => hasItemImage(entry.name)));
const cartTotal = computed(() => cartItems.value.reduce((sum, entry) => sum + entry.price * entry.quantity, 0));

const getItemQuantity = (item) => Number(itemQuantities.value[item.name] || 1);

const setItemQuantity = (item, value) => {
    const safe = Math.max(1, Math.min(99, Number(value) || 1));
    itemQuantities.value = {
        ...itemQuantities.value,
        [item.name]: safe
    };
};

const adjustItemQuantity = (item, delta) => {
    setItemQuantity(item, getItemQuantity(item) + delta);
};

const addItemToCart = (item) => {
    if (!hasItemImage(item.name)) return;
    const qty = getItemQuantity(item);
    const idx = cart.value.findIndex((entry) => entry.name === item.name);
    if (idx >= 0) {
        const next = [...cart.value];
        next[idx] = { ...next[idx], quantity: Math.min(99, next[idx].quantity + qty) };
        cart.value = next;
        return;
    }
    cart.value = [
        ...cart.value,
        {
            name: item.name,
            label: item.label,
            description: item.description,
            price: item.price,
            quantity: qty
        }
    ];
};

const addOneToCart = (item) => {
    if (!hasItemImage(item.name)) return;
    const idx = cart.value.findIndex((entry) => entry.name === item.name);
    if (idx >= 0) {
        const next = [...cart.value];
        next[idx] = { ...next[idx], quantity: Math.min(99, next[idx].quantity + 1) };
        cart.value = next;
        return;
    }
    cart.value = [
        ...cart.value,
        {
            name: item.name,
            label: item.label,
            description: item.description,
            price: item.price,
            quantity: 1
        }
    ];
};

const changeCartQty = (itemName, delta) => {
    const idx = cart.value.findIndex((entry) => entry.name === itemName);
    if (idx === -1) return;
    const nextQty = (cart.value[idx].quantity || 1) + delta;
    if (nextQty <= 0) {
        cart.value = cart.value.filter((entry) => entry.name !== itemName);
        return;
    }
    const next = [...cart.value];
    next[idx] = { ...next[idx], quantity: Math.min(99, nextQty) };
    cart.value = next;
};

const playCheckoutSound = () => {
    if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return;
    if (checkoutAudio) {
        checkoutAudio.pause();
        checkoutAudio.currentTime = 0;
    }
    checkoutAudio = new window.Audio('/assets/checkout.mp3');
    checkoutAudio.volume = 0.1;
    const playPromise = checkoutAudio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => { });
    }
};

const handlePayment = (method) => {
    if (!cartItems.value.length) return;
    if (method !== 'cash' && method !== 'card') return;

    const cartData = {
        method: method === 'cash' ? 'Cash' : 'Card',
        items: cartItems.value.map((item) => ({ name: item.name, qty: item.quantity })),
        total: cartTotal.value
    };

    getMp()?.events?.call('market:checkout', JSON.stringify(cartData));
    playCheckoutSound();
    cart.value = [];
    itemQuantities.value = {};
    closeMarket();
};

const getCategoryIconClass = (name) => {
    const lower = String(name || '').toLowerCase();
    if (lower.includes('mancare') || lower.includes('mâncare') || lower.includes('food')) return 'fas fa-utensils';
    if (lower.includes('bauturi') || lower.includes('băuturi') || lower.includes('drink')) return 'fas fa-glass-water';
    if (lower.includes('gratar') || lower.includes('grătar') || lower.includes('bbq')) return 'fas fa-fire-burner';
    if (lower.includes('electro')) return 'fas fa-microchip';
    if (lower.includes('med')) return 'fas fa-kit-medical';
    if (lower.includes('mecanic') || lower.includes('tool')) return 'fas fa-screwdriver-wrench';
    if (lower.includes('fun')) return 'fas fa-dice';
    return 'fas fa-box';
};

const selectCategory = (category) => {
    if (!currentMarket.value?.categories) return;
    currentMarket.value.categories.forEach((cat) => {
        cat.selected = cat.name === category.name;
    });
};

const closeMarket = () => {
    getMp()?.events?.call('market:close');
    emit('request-close');
};

const handleMarketConfig = (data) => {
    try {
        let parsed = data;
        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
        const list = (Array.isArray(parsed) ? parsed : (parsed ? [parsed] : [])).map((market) => ensureGratarCategory(market));
        markets.value = list;
        currentMarket.value = markets.value[0] || null;
        if (currentMarket.value?.categories?.length) {
            currentMarket.value.categories.forEach((cat, index) => {
                cat.selected = index === 0;
            });
        }
        Object.keys(brokenImages).forEach((k) => delete brokenImages[k]);
    } catch (error) {
        console.error('market:config parse error', error);
    }
};

const resetMarketState = () => {
    cart.value = [];
    itemQuantities.value = {};
    Object.keys(brokenImages).forEach((k) => delete brokenImages[k]);
};

const handleCheckoutResult = (data) => {
    try {
        const result = typeof data === 'string' ? JSON.parse(data) : data;
        if (!result?.ok) {
            console.error('Purchase failed:', result?.message);
        }
    } catch (error) {
        console.error('market:checkoutResult parse error', error);
    }
};

const onKeyDown = (e) => {
    if (e?.key === 'Escape' || e?.code === 'Escape') {
        closeMarket();
    }
};

watch(
    () => props.initialConfig,
    (config) => {
        if (config == null) return;
        handleMarketConfig(config);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        resetMarketState();
        if (props.initialConfig != null) {
            handleMarketConfig(props.initialConfig);
        }
    }
);

watch(currentMarket, (market) => {
    if (market?.categories?.length) {
        market.categories.forEach((cat, index) => {
            cat.selected = index === 0;
        });
    }
});

onMounted(() => {
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('keydown', onKeyDown);
    const runtimeMp = getMp();
    if (runtimeMp?.events) {
        runtimeMp.events.add('market:checkoutResult', handleCheckoutResult);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateDimensions);
    window.removeEventListener('keydown', onKeyDown);
    const runtimeMp = getMp();
    if (runtimeMp?.events) {
        runtimeMp.events.remove('market:checkoutResult', handleCheckoutResult);
    }
});

</script>

<style scoped>
.motion-blur-sim-b {
    filter: blur(2.8px) drop-shadow(20px 0 0 rgba(255, 255, 255, 0.12)) drop-shadow(20px 0 0 rgba(255, 255, 255, 0.09)) drop-shadow(18px 0 0 rgba(255, 255, 255, 0.06)) drop-shadow(-5px 0 0 rgba(255, 255, 255, 0.08)) drop-shadow(-10px 0 0 rgba(255, 255, 255, 0.05));
    mix-blend-mode: screen;
}

.motion-blur-sim {
    filter: blur(2.8px) drop-shadow(40px 0 0 rgba(255, 255, 255, 0.12)) drop-shadow(58px 0 0 rgba(255, 255, 255, 0.09)) drop-shadow(18px 0 0 rgba(255, 255, 255, 0.06)) drop-shadow(-5px 0 0 rgba(255, 255, 255, 0.08)) drop-shadow(-10px 0 0 rgba(255, 255, 255, 0.05));
    mix-blend-mode: screen;
}

.item-desc-clamp {
    display: -webkit-box;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 2.1rem;
}

.market-fade-enter-active,
.market-fade-leave-active {
    transition: opacity 100ms ease;
}

.market-fade-enter-from,
.market-fade-leave-to {
    opacity: 0;
}

.product-stagger-enter-active {
    transition: opacity 200ms ease, transform 200ms ease;
    transition-delay: var(--stagger-delay);
}

.product-stagger-enter-from {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
}
</style>