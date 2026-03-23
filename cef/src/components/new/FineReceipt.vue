<template>
    <Transition name="receipt-slide">
        <div v-if="visible" class="receipt-wrapper">
            <div class="scallop-top"></div>

            <div class="receipt-inner">
                <h1 class="r-title">AMENDĂ</h1>
                <div class="d-line"></div>

                <div class="r-date-block">
                    <div class="r-label">DATE</div>
                    <div>{{ currentDate }}</div>
                </div>

                <div class="r-company">
                    <div>POLITIA ROMANA</div>
                    <div class="font-normal">Proces Verbal</div>
                </div>

                <div class="s-line"></div>

                <div class="r-table-head">
                    <span class="col-desc">DESCRIPTION</span>
                    <span class="col-total">TOTAL</span>
                </div>

                <div class="r-table-row">
                    <span class="col-desc">AMENDA</span>
                    <span class="col-total">-${{ formatMoney(fineData.amount) }}</span>
                </div>

                <div class="s-line mt-l"></div>

                <div class="r-totals-wrap">
                    <div class="r-totals">
                        <div class="r-total-row grand">
                            <span class="r-label">TOTAL PLĂTIT</span>
                            <span>-${{ formatMoney(fineData.amount) }}</span>
                        </div>
                        <div class="s-line mt-s"></div>
                    </div>
                </div>

                <div class="r-notes">
                    <div class="note-title">1) OFIȚER</div>
                    <div class="note-sub">{{ fineData.officerName }}</div>

                    <div class="note-title mt">2) MOTIV</div>
                    <div class="note-sub">{{ fineData.reason }}</div>
                </div>

                <div class="d-line mt-xl mb-l"></div>
                <div class="r-barcode"></div>
            </div>

            <div class="scallop-bottom"></div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const visible = ref(false);
const fineData = ref({
    amount: 0,
    reason: '',
    officerName: ''
});

let hideTimeout = null;

const currentDate = computed(() => {
    const d = new Date();
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
});

function formatMoney(val) {
    return Number(val).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function showFine(dataJson) {
    try {
        fineData.value = JSON.parse(dataJson);
    } catch (e) {
        return;
    }
    visible.value = true;
    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
        visible.value = false;
    }, 15000);
}

onMounted(() => {
    if (window.mp) {
        mp.events.add('fine:showReceipt', showFine);
    }
});

onUnmounted(() => {
    if (window.mp) {
        mp.events.remove('fine:showReceipt', showFine);
    }
    if (hideTimeout) clearTimeout(hideTimeout);
});
</script>

<style scoped>
.receipt-wrapper {
    position: fixed;
    bottom: 30vh;
    right: 40px;
    z-index: 9999;
    pointer-events: none;
    filter: drop-shadow(0px 8px 16px rgba(0, 0, 0, 0.25));
    width: 320px;
}

.scallop-top {
    height: 8px;
    background-image: radial-gradient(circle at 50% 0%, transparent 4px, #ffffff 4.5px);
    background-size: 12px 10px;
    background-repeat: repeat-x;
}

.scallop-bottom {
    height: 8px;
    background-image: radial-gradient(circle at 50% 100%, transparent 4px, #ffffff 4.5px);
    background-size: 12px 10px;
    background-repeat: repeat-x;
}

.receipt-inner {
    background: #ffffff;
    color: #000000;
    font-family: Arial, Helvetica, sans-serif;
    padding: 10px 25px 25px 25px;
    text-transform: uppercase;
}

.r-title {
    font-size: 26px;
    font-weight: 800;
    text-align: center;
    letter-spacing: -0.5px;
    margin: 0 0 15px 0;
}

.r-date-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-size: 9px;
    font-weight: bold;
    margin: 15px 0;
}

.r-company {
    font-size: 10px;
    font-weight: bold;
    margin-bottom: 15px;
    line-height: 1.4;
}

.font-normal {
    font-weight: normal;
}

.r-label {
    font-weight: bold;
}

.d-line {
    height: 1px;
    background-image: linear-gradient(to right, #000 50%, transparent 50%);
    background-size: 10px 1px;
    margin: 10px 0;
}

.s-line {
    height: 1px;
    background: #000;
    margin: 10px 0;
}

.mt-l {
    margin-top: 15px;
}

.mt-xl {
    margin-top: 25px;
}

.mt-s {
    margin-top: 4px;
}

.mb-l {
    margin-bottom: 15px;
}

.mt {
    margin-top: 10px;
}

.r-table-head {
    display: flex;
    font-size: 9px;
    font-weight: bold;
    margin: 12px 0;
}

.r-table-row {
    display: flex;
    font-size: 10px;
    font-weight: bold;
    margin-bottom: 8px;
}

.col-desc {
    flex: 1;
    text-align: left;
}

.col-total {
    width: 80px;
    text-align: right;
}

.r-totals-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: 15px;
}

.r-totals {
    width: 180px;
}

.r-total-row {
    display: flex;
    justify-content: space-between;
    font-size: 9px;
    font-weight: bold;
    margin: 6px 0;
}

.r-total-row.grand {
    font-size: 10px;
}

.r-notes {
    font-size: 9px;
    font-weight: bold;
    line-height: 1.4;
    margin-top: 25px;
}

.note-title {
    margin-bottom: 2px;
}

.note-sub {
    font-weight: normal;
    margin-left: 12px;
}

.r-barcode {
    height: 45px;
    width: 100%;
    background:
        repeating-linear-gradient(90deg, #000 0, #000 2px, transparent 2px, transparent 4px),
        repeating-linear-gradient(90deg, #000 0, #000 1px, transparent 1px, transparent 6px),
        repeating-linear-gradient(90deg, transparent 0, transparent 3px, #000 3px, #000 5px);
    background-size: 23px 100%, 17px 100%, 11px 100%;
    background-color: #ffffff;
}

/* Slide Transition */
.receipt-slide-enter-active {
    transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.receipt-slide-leave-active {
    transition: all 0.4s ease-in;
}

.receipt-slide-enter-from,
.receipt-slide-leave-to {
    transform: translateX(120%);
    opacity: 0;
}
</style>
