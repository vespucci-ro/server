<template>
    <Transition name="market-enter">
        <div class="market-root" @keydown.esc="closeMarket">
            <!-- Left Panel: Categories + Items -->
            <div class="market-main">
                <!-- Top Bar -->
                <div class="top-bar">
                    <div class="top-bar-left">
                        <div class="store-icon">
                            <i class="fas fa-store"></i>
                        </div>
                        <div class="store-info">
                            <h1 class="store-name">{{ currentMarket?.name || 'MAGAZIN' }}</h1>
                            <span class="store-sub">Selectează produsele dorite</span>
                        </div>
                    </div>
                    <button class="close-btn" @click="closeMarket">
                        <i class="fas fa-xmark"></i>
                    </button>
                </div>

                <!-- Category Tabs -->
                <div class="category-tabs">
                    <button v-for="cat in categories" :key="cat.name" class="tab-btn" :class="{ active: cat.selected }"
                        @click="selectCategory(cat)">
                        <i :class="getCategoryIcon(cat.name)" class="tab-icon"></i>
                        {{ cat.name }}
                    </button>
                </div>

                <!-- Items Grid -->
                <div class="items-scroll">
                    <div class="items-grid">
                        <div v-for="item in visibleItems" :key="item.name" class="product-card">
                            <div class="product-img-area">
                                <img :src="`/assets/items/${item.name}.webp`" :alt="item.label"
                                    @error="onImageError(item)">
                            </div>
                            <div class="product-details">
                                <span class="product-label">{{ item.label }}</span>
                                <span class="product-price">{{ formatMoney(item.price) }}</span>
                            </div>
                            <div class="product-actions">
                                <div class="qty-control">
                                    <button class="qty-minus" @click="decrementPreview(item)"
                                        :disabled="!getPreviewQty(item)">
                                        <i class="fas fa-minus"></i>
                                    </button>
                                    <span class="qty-num">{{ getPreviewQty(item) }}</span>
                                    <button class="qty-plus" @click="incrementPreview(item)">
                                        <i class="fas fa-plus"></i>
                                    </button>
                                </div>
                                <button class="btn-add" @click="addItemToCart(item)" :disabled="!getPreviewQty(item)">
                                    <i class="fas fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Panel: Cart -->
            <div class="cart-panel">
                <div class="cart-title-row">
                    <i class="fas fa-shopping-bag cart-bag-icon"></i>
                    <span class="cart-title">Coș</span>
                    <span v-if="cartItemCount > 0" class="cart-count">{{ cartItemCount }}</span>
                </div>

                <!-- Empty State -->
                <div v-if="itemsInCart.length === 0" class="cart-empty-state">
                    <i class="fas fa-basket-shopping"></i>
                    <span>Coșul este gol</span>
                </div>

                <!-- Cart Items -->
                <div v-else class="cart-list-container">
                    <TransitionGroup name="cart-slide" tag="div" class="cart-list">
                        <div v-for="cartItem in itemsInCart" :key="cartItem.name" class="cart-row">
                            <div class="cart-row-left">
                                <span class="cart-item-name">{{ cartItem.label }}</span>
                                <span class="cart-item-sub">
                                    {{ cartItem.amount }}x · {{ formatMoney(cartItem.price * cartItem.amount) }}
                                </span>
                            </div>
                            <div class="cart-row-right">
                                <button class="cart-btn cart-btn-plus" @click="updateCartItemAmount(cartItem, 1)">
                                    <i class="fas fa-plus"></i>
                                </button>
                                <button class="cart-btn cart-btn-minus" @click="updateCartItemAmount(cartItem, -1)">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <button class="cart-btn cart-btn-trash" @click="removeItemFromCart(cartItem)">
                                    <i class="fas fa-trash-alt"></i>
                                </button>
                            </div>
                        </div>
                    </TransitionGroup>
                </div>

                <!-- Footer -->
                <div v-if="itemsInCart.length > 0" class="cart-footer">
                    <div class="cart-total">
                        <span>Total</span>
                        <span class="cart-total-val">{{ formatMoney(totalPrice) }}</span>
                    </div>
                    <div class="cart-pay-row">
                        <button class="pay-card" @click="confirmPurchase('Card')">
                            <i class="fas fa-credit-card"></i>
                            Card
                        </button>
                        <button class="pay-cash" @click="confirmPurchase('Cash')">
                            <i class="fas fa-money-bill-wave"></i>
                            Cash
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
    initialConfig: {
        type: [String, Array],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp || { events: { add: () => { }, call: () => { } } };
const markets = ref([]);
const currentMarket = ref(null);
const brokenImages = reactive({});

const categories = computed(() => {
    if (!currentMarket.value?.categories) return [];
    return currentMarket.value.categories.map((c, index) => ({
        ...c,
        selected: c.selected !== undefined ? c.selected : index === 0
    }));
});

const itemsInCart = ref([]);
const previewQtys = reactive({});

const formatMoney = (amount) => {
    if (typeof amount !== 'number') return '0$';
    return `${amount.toLocaleString('ro-RO')}$`;
};

const getCategoryIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('mâncare') || lower.includes('food')) return 'fas fa-utensils';
    if (lower.includes('băuturi') || lower.includes('drink')) return 'fas fa-glass-water';
    if (lower.includes('electronice') || lower.includes('electronic')) return 'fas fa-microchip';
    return 'fas fa-box';
};

const onImageError = (item) => {
    brokenImages[item.name] = true;
};

const getPreviewQty = (item) => previewQtys[item.name] || 0;

const incrementPreview = (item) => {
    if (!previewQtys[item.name]) previewQtys[item.name] = 0;
    previewQtys[item.name]++;
};

const decrementPreview = (item) => {
    if (previewQtys[item.name] && previewQtys[item.name] > 0) {
        previewQtys[item.name]--;
    }
};

const addItemToCart = (item) => {
    const qty = previewQtys[item.name] || 1;
    if (qty <= 0) return;
    const existing = itemsInCart.value.find(ci => ci.name === item.name);
    if (existing) {
        existing.amount += qty;
    } else {
        itemsInCart.value.push({ ...item, amount: qty, label: item.label });
    }
    previewQtys[item.name] = 0;
};

const updateCartItemAmount = (cartItem, delta) => {
    const item = itemsInCart.value.find(i => i.name === cartItem.name);
    if (item) {
        item.amount = Math.max(0, item.amount + delta);
        if (item.amount === 0) removeItemFromCart(item);
    }
};

const removeItemFromCart = (cartItem) => {
    itemsInCart.value = itemsInCart.value.filter(i => i.name !== cartItem.name);
};

const selectedCategory = computed(() => {
    const list = categories.value || [];
    const sel = list.find(c => c.selected);
    return sel || list[0] || { items: [], name: '' };
});

const visibleItems = computed(() => {
    return (selectedCategory.value.items || []).filter(item => !brokenImages[item.name]);
});

const selectCategory = (category) => {
    if (!currentMarket.value?.categories) return;
    currentMarket.value.categories.forEach(cat => {
        cat.selected = cat.name === category.name;
    });
};

const totalPrice = computed(() =>
    itemsInCart.value.reduce((t, i) => t + (i.price * i.amount), 0)
);

const cartItemCount = computed(() =>
    itemsInCart.value.reduce((s, i) => s + i.amount, 0)
);

const confirmPurchase = (method) => {
    if (itemsInCart.value.length === 0) return;
    const cartData = {
        method,
        items: itemsInCart.value.map(item => ({ name: item.name, qty: item.amount })),
        total: totalPrice.value
    };
    mp.events.call('market:checkout', JSON.stringify(cartData));
    itemsInCart.value = [];
};

const closeMarket = () => {
    mp.events.call('market:close');
    emit('request-close');
};

const handleMarketConfig = (data) => {
    try {
        if (typeof data === 'string') data = JSON.parse(data);
        markets.value = Array.isArray(data) ? data : [];
        currentMarket.value = markets.value[0] || null;
        if (currentMarket.value?.categories?.length) {
            currentMarket.value.categories.forEach((c, i) => { c.selected = i === 0; });
        }
        // Reset broken images on new config
        Object.keys(brokenImages).forEach(k => delete brokenImages[k]);
    } catch (e) {
        console.error('market:config parse error', e);
    }
};

const resetMarketState = () => {
    itemsInCart.value = [];
    Object.keys(previewQtys).forEach(k => delete previewQtys[k]);
    Object.keys(brokenImages).forEach(k => delete brokenImages[k]);
};

const handleCheckoutResult = (data) => {
    try {
        const result = typeof data === 'string' ? JSON.parse(data) : data;
        if (!result.ok) console.error('Purchase failed:', result.message);
    } catch (e) {
        console.error('market:checkoutResult parse error', e);
    }
};

watch(currentMarket, (m) => {
    if (m?.categories?.length) {
        m.categories.forEach((c, i) => (c.selected = i === 0));
    }
});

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

const onKeyDown = (e) => {
    if (e?.key === 'Escape' || e?.code === 'Escape') {
        closeMarket();
    }
};

onMounted(() => {
    window.addEventListener('keydown', onKeyDown);
    if (mp?.events) {
        mp.events.add('market:checkoutResult', handleCheckoutResult);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown);
    if (mp?.events) {
        mp.events.remove('market:checkoutResult', handleCheckoutResult);
    }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border-radius: 0 !important;
}

/* ─── Root Layout ─── */
.market-root {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    gap: 0;
    font-family: 'Inter', sans-serif;
    background: rgba(10, 10, 16, 0.9);
    overflow: hidden;
}

/* ─── Main Panel ─── */
.market-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 2rem 2rem 1.5rem;
}

/* ─── Top Bar ─── */
.top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.25rem;
}

.top-bar-left {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.store-icon {
    width: 44px;
    height: 44px;
    background: #ff3251;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    color: #fff;
    flex-shrink: 0;
}

.store-info {
    display: flex;
    flex-direction: column;
}

.store-name {
    font-size: 1.3rem;
    font-weight: 800;
    color: #fff;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    line-height: 1;
}

.store-sub {
    font-size: 0.7rem;
    color: rgba(255, 255, 255, 0.3);
    font-weight: 500;
    margin-top: 0.2rem;
}

.close-btn {
    width: 36px;
    height: 36px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.03);
    color: rgba(255, 255, 255, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.2s ease;
}

.close-btn:hover {
    background: rgba(255, 50, 81, 0.12);
    border-color: rgba(255, 50, 81, 0.35);
    color: #ff3251;
}

/* ─── Category Tabs ─── */
.category-tabs {
    display: flex;
    gap: 0.35rem;
    margin-bottom: 1rem;

}

.tab-btn {
    padding: 0.55rem 1.1rem;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: rgba(255, 255, 255, 0.03);
    color: rgba(255, 255, 255, 0.35);
    font-family: 'Inter', sans-serif;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
    display: flex;
    align-items: center;
    gap: 0.45rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.tab-btn:hover {
    background: rgba(255, 255, 255, 0.06);
    color: rgba(255, 255, 255, 0.6);
}

.tab-btn.active {
    background: rgba(255, 50, 81, 0.1);
    border-color: rgba(255, 50, 81, 0.3);
    color: #ff3251;
}

.tab-icon {
    font-size: 0.7rem;
}

/* ─── Items Scroll Area ─── */
.items-scroll {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0;
    padding-right: 0.5rem;
}

.items-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 0.5rem;
}

/* ─── Product Card ─── */
.product-card {
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    flex-direction: column;
    transition: border-color 0.15s ease, background 0.15s ease;
    overflow: hidden;
}

.product-card:hover {
    background: rgba(255, 255, 255, 0.065);
    border-color: rgba(255, 50, 81, 0.2);

}

.product-img-area {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem 0.5rem 0.5rem;
}

.product-img-area img {
    width: 64px;
    height: 64px;
    object-fit: contain;

}



.product-details {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.25rem 0.75rem 0.4rem;
    gap: 0.1rem;
}

.product-label {
    color: #fff;
    font-weight: 600;
    font-size: 0.75rem;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
}

.product-price {
    color: #ff3251;
    font-weight: 700;
    font-size: 0.85rem;
}

/* ─── Product Actions ─── */
.product-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4rem 0.6rem;
    border-top: 1px solid rgba(255, 255, 255, 0.04);
    background: rgba(255, 255, 255, 0.02);
}

.qty-control {
    display: flex;
    align-items: center;
    gap: 0.3rem;
}

.qty-minus,
.qty-plus {
    width: 22px;
    height: 22px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: transparent;
    color: rgba(255, 255, 255, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.5rem;
    transition: all 0.2s ease;
}

.qty-minus:hover:not(:disabled),
.qty-plus:hover:not(:disabled) {
    background: rgba(255, 50, 81, 0.15);
    border-color: rgba(255, 50, 81, 0.35);
    color: #ff3251;
}

.qty-minus:disabled,
.qty-plus:disabled {
    opacity: 0.2;
    cursor: not-allowed;
}

.qty-num {
    font-weight: 700;
    font-size: 0.8rem;
    color: #fff;
    min-width: 18px;
    text-align: center;
}

.btn-add {
    width: 30px;
    height: 30px;
    background: #ff3251;
    border: none;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.7rem;
    transition: all 0.2s ease;
}

.btn-add:hover:not(:disabled) {
    background: #e8213d;
    box-shadow: 0 4px 12px rgba(255, 50, 81, 0.35);
}

.btn-add:disabled {
    opacity: 0.25;
    cursor: not-allowed;
}

.btn-add:active:not(:disabled) {
    transform: scale(0.92);
}

/* ═════════════════════════════════════════════════════
   CART PANEL
   ═════════════════════════════════════════════════════ */
.cart-panel {
    width: 280px;
    flex-shrink: 0;
    background: rgba(255, 255, 255, 0.025);
    border-left: 1px solid rgba(255, 255, 255, 0.06);
    display: flex;
    flex-direction: column;
    padding: 2rem 1.2rem 1.2rem;

}

.cart-title-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.cart-bag-icon {
    color: #ff3251;
    font-size: 1rem;
}

.cart-title {
    font-size: 1rem;
    font-weight: 700;
    color: #fff;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.cart-count {
    margin-left: auto;
    background: #ff3251;
    color: #fff;
    font-size: 0.6rem;
    font-weight: 700;
    padding: 0.15rem 0.5rem;
    min-width: 20px;
    text-align: center;
}

/* ── Empty State ── */
.cart-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    color: rgba(255, 255, 255, 0.12);
}

.cart-empty-state i {
    font-size: 2.5rem;
}

.cart-empty-state span {
    font-size: 0.78rem;
    font-weight: 600;
}

/* ── Cart List ── */
.cart-list-container {
    flex: 1;
    overflow-y: auto;
    min-height: 0;
}

.cart-list {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
}

.cart-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 0.6rem;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.03);
    transition: background 0.2s ease;
}

.cart-row:hover {
    background: rgba(255, 255, 255, 0.06);
}

.cart-row-left {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    min-width: 0;
}

.cart-item-name {
    color: #fff;
    font-weight: 600;
    font-size: 0.75rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.cart-item-sub {
    font-size: 0.65rem;
    color: rgba(255, 255, 255, 0.3);
    font-weight: 500;
}

.cart-row-right {
    display: flex;
    gap: 0.2rem;
    flex-shrink: 0;
}

.cart-btn {
    width: 22px;
    height: 22px;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: transparent;
    color: rgba(255, 255, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.45rem;
    transition: all 0.2s ease;
}

.cart-btn-plus:hover {
    background: rgba(80, 200, 120, 0.12);
    border-color: rgba(80, 200, 120, 0.3);
    color: #50c878;
}

.cart-btn-minus:hover,
.cart-btn-trash:hover {
    background: rgba(255, 50, 81, 0.12);
    border-color: rgba(255, 50, 81, 0.3);
    color: #ff3251;
}

/* ── Cart Footer ── */
.cart-footer {
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    padding-top: 0.8rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    flex-shrink: 0;
}

.cart-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0.6rem;
    background: rgba(255, 255, 255, 0.03);
}

.cart-total span:first-child {
    color: rgba(255, 255, 255, 0.4);
    font-weight: 600;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.cart-total-val {
    color: #ff3251;
    font-weight: 800;
    font-size: 1.1rem;
}

.cart-pay-row {
    display: flex;
    gap: 0.35rem;
}

.pay-card,
.pay-cash {
    flex: 1;
    padding: 0.55rem 0;
    border: 1px solid;
    font-weight: 700;
    font-size: 0.72rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    transition: all 0.2s ease;
    font-family: 'Inter', sans-serif;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.pay-card {
    background: rgba(80, 200, 120, 0.06);
    border-color: rgba(80, 200, 120, 0.2);
    color: #50c878;
}

.pay-card:hover {
    background: rgba(80, 200, 120, 0.14);
    box-shadow: 0 3px 10px rgba(80, 200, 120, 0.12);
}

.pay-cash {
    background: rgba(255, 165, 0, 0.06);
    border-color: rgba(255, 165, 0, 0.2);
    color: #ffa500;
}

.pay-cash:hover {
    background: rgba(255, 165, 0, 0.14);
    box-shadow: 0 3px 10px rgba(255, 165, 0, 0.12);
}

/* ─── Scrollbar ─── */
.items-scroll::-webkit-scrollbar,
.cart-list-container::-webkit-scrollbar {
    width: 3px;
}

.items-scroll::-webkit-scrollbar-track,
.cart-list-container::-webkit-scrollbar-track {
    background: transparent;
}

.items-scroll::-webkit-scrollbar-thumb,
.cart-list-container::-webkit-scrollbar-thumb {
    background: rgba(255, 50, 81, 0.2);
}

.items-scroll::-webkit-scrollbar-thumb:hover,
.cart-list-container::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 50, 81, 0.4);
}

/* ═════════════════════════════════════════════════════
   ANIMATIONS
   ═════════════════════════════════════════════════════ */

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-12px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fadeUp {
    from {
        opacity: 0;
        transform: translateY(8px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes slideLeft {
    from {
        opacity: 0;
        transform: translateX(20px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

@keyframes cardReveal {
    from {
        opacity: 0;
        transform: scale(0.92);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

/* ── Transitions ── */
.market-enter-enter-active {
    transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.market-enter-leave-active {
    transition: all 0.25s ease-in;
}

.market-enter-enter-from,
.market-enter-leave-to {
    opacity: 0;
    transform: scale(0.97);
}

.item-reveal-enter-active {
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.item-reveal-leave-active {
    transition: all 0.2s ease-in;
}

.item-reveal-enter-from {
    opacity: 0;
    transform: scale(0.9);
}

.item-reveal-leave-to {
    opacity: 0;
    transform: scale(0.85);
}

.cart-slide-enter-active {
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.cart-slide-leave-active {
    transition: all 0.15s ease-in;
}

.cart-slide-enter-from {
    opacity: 0;
    transform: translateX(12px);
}

.cart-slide-leave-to {
    opacity: 0;
    transform: translateX(-12px);
}
</style>
