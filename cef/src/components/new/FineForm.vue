<template>
    <Transition name="fine-slide">
        <div v-if="visible" class="fine-overlay" @click.self="close">
            <div class="receipt-wrapper">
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
                        <div class="font-normal">Formular Amendă</div>
                    </div>

                    <div class="s-line"></div>

                    <div class="form-group">
                        <label class="form-label">SUMA ($)</label>
                        <input ref="amountInput" v-model="amount" type="number" class="form-input" placeholder="0"
                            min="1" @keydown.enter="submit" />
                    </div>

                    <div class="form-group">
                        <label class="form-label">MOTIV</label>
                        <textarea v-model="reason" class="form-input textarea" placeholder="Descrierea amenzii..."
                            rows="3" @keydown.ctrl.enter="submit"></textarea>
                    </div>

                    <div class="s-line mt-l"></div>

                    <div class="r-totals-wrap">
                        <div class="r-totals">
                            <div class="r-total-row grand">
                                <span class="r-label">TOTAL AMENDĂ</span>
                                <span>${{ formatMoney(amount || 0) }}</span>
                            </div>
                            <div class="s-line mt-s"></div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button class="btn btn-cancel" @click="close">ANULEAZĂ</button>
                        <button class="btn btn-submit" @click="submit">TRIMITE</button>
                    </div>

                    <div class="d-line mt-l mb-l"></div>
                    <div class="r-barcode"></div>
                </div>

                <div class="scallop-bottom"></div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';

const visible = ref(false);
const amount = ref('');
const reason = ref('');
const targetRemoteId = ref(-1);
const amountInput = ref(null);

const currentDate = computed(() => {
    const d = new Date();
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
});

function formatMoney(val) {
    return Number(val).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function openForm(remoteId) {
    const parsedRemoteId = Number.parseInt(String(remoteId), 10);
    if (!Number.isFinite(parsedRemoteId) || parsedRemoteId < 0) return;

    targetRemoteId.value = parsedRemoteId;
    amount.value = '';
    reason.value = '';
    visible.value = true;
    if (window.mp) {
        mp.invoke('focus', true);
    }
    nextTick(() => {
        if (amountInput.value) amountInput.value.focus();
    });
}

function close() {
    visible.value = false;
    if (window.mp) {
        mp.invoke('focus', false);
    }
}

function submit() {
    const amt = parseInt(amount.value);
    if (!amt || amt <= 0) return;
    if (!reason.value.trim()) return;

    if (window.mp) {
        mp.trigger('police:giveFine', targetRemoteId.value, amt, reason.value.trim());
    }
    close();
}

onMounted(() => {
    if (window.mp) {
        mp.events.add('fine:openForm', openForm);
    }
});


onUnmounted(() => {
    if (window.mp) {
        mp.events.remove('fine:openForm', openForm);
    }
});
</script>

<style scoped>
.fine-overlay {
    position: fixed;
    inset: 0;
    z-index: 99998;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(0, 0, 0, 0.4);
}

.receipt-wrapper {
    filter: drop-shadow(0px 8px 16px rgba(0, 0, 0, 0.25));
    width: 320px;
    pointer-events: auto;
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
    background: #000000;
    margin: 10px 0;
}

.mt-l {
    margin-top: 15px;
}

.mt-s {
    margin-top: 4px;
}

.mb-l {
    margin-bottom: 15px;
}

.form-group {
    margin-bottom: 12px;
}

.form-label {
    display: block;
    font-size: 9px;
    font-weight: bold;
    margin-bottom: 4px;
    letter-spacing: 1px;
}

.form-input {
    width: 100%;
    border: 1px solid #000;
    background: #fafafa;
    padding: 8px 10px;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 12px;
    font-weight: bold;
    text-transform: uppercase;
    outline: none;
    box-sizing: border-box;
}

.form-input:focus {
    border-color: #333;
    background: #fff;
}

.form-input.textarea {
    resize: none;
    min-height: 60px;
    font-size: 10px;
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

.form-actions {
    display: flex;
    gap: 10px;
    margin-top: 15px;
}

.btn {
    flex: 1;
    padding: 8px;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 10px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
    cursor: pointer;
    border: 1px solid #000;
    transition: all 0.15s ease;
}

.btn-cancel {
    background: #fff;
    color: #000;
}

.btn-cancel:hover {
    background: #f0f0f0;
}

.btn-submit {
    background: #000;
    color: #fff;
}

.btn-submit:hover {
    background: #333;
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

/* Transition */
.fine-slide-enter-active {
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.fine-slide-leave-active {
    transition: all 0.3s ease-in;
}

.fine-slide-enter-from,
.fine-slide-leave-to {
    transform: scale(0.9);
    opacity: 0;
}
</style>
