<template>
    <transition name="bm-fade" appear>
        <section v-if="visible" class="bm-shell" role="dialog" aria-label="Black Market">
            <header class="bm-header">
                <div>
                    <p class="bm-eyebrow">restricted access</p>
                    <h2>Black Market</h2>
                </div>
                <button class="bm-close" type="button" @click="closeUi">×</button>
            </header>

            <div class="bm-body">
                <div v-if="items.length === 0" class="bm-empty">No items available.</div>

                <article v-for="item in items" :key="item.name" class="bm-item">
                    <div class="bm-image-wrap">
                        <img :src="item.image" :alt="item.label" @error="handleImageError" />
                    </div>

                    <div class="bm-meta">
                        <h3>{{ item.label }}</h3>
                        <p>{{ item.description }}</p>
                    </div>

                    <div class="bm-actions">
                        <span class="bm-price">${{ item.price }}</span>
                        <div class="bm-qty">
                            <button type="button" @click="adjustQty(item.name, -1)">-</button>
                            <span>{{ getQty(item.name) }}</span>
                            <button type="button" @click="adjustQty(item.name, 1)">+</button>
                        </div>
                        <button class="bm-buy" type="button" @click="buyItem(item)">Buy</button>
                    </div>
                </article>
            </div>

            <p v-if="resultMessage" class="bm-result" :class="resultOk ? 'ok' : 'error'">{{ resultMessage }}</p>
        </section>
    </transition>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

const mp = window.mp;

const visible = ref(false);
const items = ref([]);
const quantities = ref({});
const resultMessage = ref('');
const resultOk = ref(false);
const activeShopId = ref('');

function parsePayload(payload) {
    if (typeof payload !== 'string') return payload;
    try {
        return JSON.parse(payload);
    } catch {
        return null;
    }
}

function getQty(name) {
    return Number(quantities.value[name] || 1);
}

function adjustQty(name, delta) {
    const next = Math.max(1, Math.min(50, getQty(name) + Number(delta || 0)));
    quantities.value = {
        ...quantities.value,
        [name]: next
    };
}

function buyItem(item) {
    if (!mp || !item?.name) return;

    resultMessage.value = '';
    mp.trigger('blackmarket:buy', JSON.stringify({
        shopId: activeShopId.value,
        itemName: item.name,
        quantity: getQty(item.name)
    }));
}

function closeUi() {
    visible.value = false;
    resultMessage.value = '';
    if (mp) mp.trigger('blackmarket:close');
}

function handleOpen(payload) {
    const parsed = parsePayload(payload);
    const openItems = Array.isArray(parsed?.items) ? parsed.items : [];
    activeShopId.value = String(parsed?.shopId || '');

    items.value = openItems.map((entry) => ({
        name: String(entry.name || ''),
        label: String(entry.label || entry.name || 'Unknown'),
        description: String(entry.description || ''),
        price: Number(entry.price || 0),
        image: String(entry.image || `/assets/items/${entry.name}.webp`)
    }));

    const nextQty = {};
    for (const item of items.value) {
        nextQty[item.name] = Number(quantities.value[item.name] || 1);
    }
    quantities.value = nextQty;
    resultMessage.value = '';
    visible.value = true;
}

function handleResult(payload) {
    const parsed = parsePayload(payload);
    resultOk.value = Boolean(parsed?.ok);
    resultMessage.value = String(parsed?.message || (parsed?.ok ? 'Purchase successful.' : 'Purchase failed.'));
}

function handleForceClose() {
    visible.value = false;
    activeShopId.value = '';
    resultMessage.value = '';
}

function handleImageError(event) {
    if (!event?.target) return;
    event.target.src = '/assets/items/box.png';
}

function onKeyDown(event) {
    if (!visible.value) return;
    if (event.key === 'Escape') {
        event.preventDefault();
        closeUi();
    }
}

onMounted(() => {
    window.addEventListener('keydown', onKeyDown);

    if (mp) {
        mp.events.add('blackmarket:open', handleOpen);
        mp.events.add('blackmarket:result', handleResult);
        mp.events.add('blackmarket:forceClose', handleForceClose);
    }
});

onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown);

    if (mp) {
        mp.events.remove('blackmarket:open', handleOpen);
        mp.events.remove('blackmarket:result', handleResult);
        mp.events.remove('blackmarket:forceClose', handleForceClose);
    }
});
</script>

<style scoped>
.bm-shell {
    position: fixed;
    right: 2.4rem;
    top: 50%;
    transform: translateY(-50%);
    width: min(42rem, 92vw);
    max-height: 82vh;
    border: 1px solid #483128;
    border-radius: 16px;
    background: linear-gradient(160deg, #1a1613, #120f0d 55%, #1d1713);
    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.55);
    color: #f5e8d6;
    font-family: 'Rajdhani', 'Segoe UI', sans-serif;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.bm-header {
    padding: 14px 16px;
    border-bottom: 1px solid #3a2a22;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.bm-eyebrow {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.2em;
    font-size: 10px;
    color: #c8a978;
}

.bm-header h2 {
    margin: 2px 0 0;
    font-size: 28px;
    line-height: 1;
}

.bm-close {
    width: 34px;
    height: 34px;
    border: 1px solid #5d4032;
    border-radius: 10px;
    background: #2a1d17;
    color: #f0dbc0;
    cursor: pointer;
    font-size: 22px;
    line-height: 1;
}

.bm-body {
    padding: 12px;
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.bm-empty {
    padding: 20px;
    border: 1px dashed #5d4032;
    border-radius: 12px;
    color: #c8b298;
    text-align: center;
}

.bm-item {
    display: grid;
    grid-template-columns: 64px 1fr auto;
    gap: 12px;
    align-items: center;
    border: 1px solid #3e2d24;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.02);
    padding: 10px;
}

.bm-image-wrap {
    width: 64px;
    height: 64px;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.22);
    border: 1px solid #4c3528;
    display: grid;
    place-items: center;
}

.bm-image-wrap img {
    width: 50px;
    height: 50px;
    object-fit: contain;
}

.bm-meta h3 {
    margin: 0;
    font-size: 17px;
}

.bm-meta p {
    margin: 3px 0 0;
    color: #cfb999;
    font-size: 12px;
}

.bm-actions {
    display: grid;
    grid-auto-flow: row;
    gap: 8px;
    justify-items: end;
}

.bm-price {
    color: #fbc27b;
    font-size: 18px;
    font-weight: 700;
}

.bm-qty {
    display: grid;
    grid-template-columns: 26px 32px 26px;
    align-items: center;
    border: 1px solid #5b3d30;
    border-radius: 9px;
    overflow: hidden;
}

.bm-qty button,
.bm-qty span {
    height: 26px;
    display: grid;
    place-items: center;
}

.bm-qty button {
    border: 0;
    background: #2b1e18;
    color: #f0dbc0;
    cursor: pointer;
}

.bm-buy {
    height: 30px;
    min-width: 84px;
    border: 1px solid #8a5d43;
    border-radius: 9px;
    background: linear-gradient(180deg, #aa6a3e, #8d4f2a);
    color: #fff2df;
    font-weight: 700;
    cursor: pointer;
}

.bm-result {
    margin: 0;
    padding: 10px 14px;
    border-top: 1px solid #3a2a22;
    font-size: 13px;
}

.bm-result.ok {
    color: #8de9b6;
}

.bm-result.error {
    color: #ff9c9c;
}

.bm-fade-enter-active,
.bm-fade-leave-active {
    transition: opacity 0.18s ease;
}

.bm-fade-enter-from,
.bm-fade-leave-to {
    opacity: 0;
}

@media (max-width: 900px) {
    .bm-shell {
        right: 50%;
        transform: translate(50%, -50%);
        width: min(40rem, 95vw);
    }

    .bm-item {
        grid-template-columns: 56px 1fr;
    }

    .bm-actions {
        grid-column: 1 / -1;
        grid-auto-flow: column;
        align-items: center;
        justify-content: space-between;
        width: 100%;
    }
}
</style>
