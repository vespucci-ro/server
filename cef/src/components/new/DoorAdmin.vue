<template>
    <div class="admin-overlay">
        <div class="admin-container">
            <!-- Header -->
            <div class="admin-header">
                <h2>Door Management System</h2>
                <button class="btn-close" @click="close">×</button>
            </div>

            <!-- Stats Cards -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Total Doors</div>
                    <div class="stat-value">{{ doors.length }}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Locked</div>
                    <div class="stat-value text-danger">{{doors.filter(d => d.lock === 0).length}}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Unlocked</div>
                    <div class="stat-value text-success">{{doors.filter(d => d.lock === 1).length}}</div>
                </div>
            </div>

            <!-- Doors Table -->
            <div class="content-section">
                <h3 class="section-title">All Doors</h3>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Faction/Job</th>
                                <th>Model</th>
                                <th>Position</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="doors.length === 0">
                                <td colspan="7" class="text-center text-muted">
                                    No doors found. Use /door create to add doors.
                                </td>
                            </tr>
                            <tr v-for="door in doors" :key="door.id">
                                <td>{{ door.id }}</td>
                                <td>
                                    <input type="text" v-model="door.name" @change="updateDoor(door)"
                                        class="form-control form-control-sm" placeholder="Door name" />
                                </td>
                                <td>
                                    <input type="text" v-model="door.factionOrJob" @change="updateDoor(door)"
                                        class="form-control form-control-sm" placeholder="Any" />
                                </td>
                                <td class="text-muted small">{{ door.model }}</td>
                                <td class="text-muted small">
                                    {{ door.position.x.toFixed(1) }}, {{ door.position.y.toFixed(1) }}, {{
                                    door.position.z.toFixed(1) }}
                                </td>
                                <td>
                                    <span v-if="door.lock === 0" class="badge badge-danger">
                                        🔒 Locked
                                    </span>
                                    <span v-else class="badge badge-success">
                                        🔓 Unlocked
                                    </span>
                                </td>
                                <td>
                                    <div class="btn-group-sm">
                                        <button @click="toggleDoor(door)" class="btn btn-primary btn-sm"
                                            title="Toggle lock state">
                                            Toggle
                                        </button>
                                        <button @click="teleportToDoor(door)" class="btn btn-info btn-sm"
                                            title="Teleport to door">
                                            TP
                                        </button>
                                        <button @click="confirmDelete(door)" class="btn btn-danger btn-sm"
                                            title="Delete door">
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Confirmation Modal -->
        <div v-if="modal.show" class="modal-overlay">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h5>{{ modal.title }}</h5>
                </div>
                <div class="modal-body">
                    <p>{{ modal.message }}</p>
                </div>
                <div class="modal-footer">
                    <button @click="modal.show = false" class="btn btn-secondary">Cancel</button>
                    <button @click="handleModalConfirm" class="btn btn-danger">Confirm</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Array],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const doors = ref([]);
const modal = ref({
    show: false,
    title: '',
    message: '',
    callback: null
});

const mp = window.mp || {
    events: { add: () => { } },
    trigger: () => { }
};

function close() {
    modal.value.show = false;
    if (window.mp) {
        window.mp.trigger('doorAdmin:close');
    }
    emit('request-close');
}

const applyOpenData = (doorsData) => {
    try {
        const parsed = typeof doorsData === 'string' ? JSON.parse(doorsData) : doorsData;
        doors.value = Array.isArray(parsed) ? parsed : [];
    } catch {
        doors.value = [];
    }
};

function updateDoor(door) {
    if (window.mp) {
        window.mp.trigger('doorAdmin:update', door.id, door.name, door.factionOrJob);
    }
}

function toggleDoor(door) {
    if (window.mp) {
        window.mp.trigger('doorAdmin:toggle', door.id);
    }
}

function teleportToDoor(door) {
    if (window.mp) {
        window.mp.trigger('doorAdmin:teleport', door.id);
    }
}

function confirmDelete(door) {
    modal.value = {
        show: true,
        title: 'Delete Door',
        message: `Are you sure you want to delete "${door.name}"? This action cannot be undone.`,
        callback: () => deleteDoor(door)
    };
}

function deleteDoor(door) {
    if (window.mp) {
        window.mp.trigger('doorAdmin:delete', door.id);
    }
    modal.value.show = false;
}

function handleModalConfirm() {
    if (modal.value.callback) {
        modal.value.callback();
    }
    modal.value.show = false;
}

function handleEsc(e) {
    if (e.key === 'Escape') {
        if (modal.value.show) {
            modal.value.show = false;
        } else {
            close();
        }
    }
}

watch(
    () => props.initialData,
    (data) => {
        if (data == null) return;
        applyOpenData(data);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        modal.value.show = false;
        if (props.initialData != null) {
            applyOpenData(props.initialData);
        }
    }
);

const handleUpdateData = (doorsData) => {
    applyOpenData(doorsData);
};

onMounted(() => {
    window.addEventListener('keyup', handleEsc);

    mp.events.add('doorAdmin:updateData', handleUpdateData);
});

onUnmounted(() => {
    window.removeEventListener('keyup', handleEsc);
    mp.events.remove('doorAdmin:updateData', handleUpdateData);
});
</script>

<style scoped>
.admin-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.85);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 20px;
}

.admin-container {
    background: #1a1a1a;
    border-radius: 8px;
    width: 100%;
    max-width: 1400px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.admin-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px 30px;
    border-radius: 8px 8px 0 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.admin-header h2 {
    margin: 0;
    color: white;
    font-size: 24px;
    font-weight: 600;
}

.btn-close {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    font-size: 32px;
    width: 40px;
    height: 40px;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    transition: background 0.2s;
}

.btn-close:hover {
    background: rgba(255, 255, 255, 0.3);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    padding: 20px 30px;
    background: #222;
}

.stat-card {
    background: #2a2a2a;
    padding: 20px;
    border-radius: 6px;
    border: 1px solid #333;
}

.stat-label {
    color: #999;
    font-size: 13px;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.stat-value {
    color: white;
    font-size: 28px;
    font-weight: 700;
}

.content-section {
    padding: 20px 30px;
}

.section-title {
    color: white;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 2px solid #333;
}

.table-responsive {
    overflow-x: auto;
}

.data-table {
    width: 100%;
    border-collapse: collapse;
    background: #2a2a2a;
    border-radius: 6px;
    overflow: hidden;
}

.data-table thead {
    background: #333;
}

.data-table th {
    padding: 12px 15px;
    text-align: left;
    color: #aaa;
    font-weight: 600;
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 2px solid #444;
}

.data-table td {
    padding: 12px 15px;
    color: #ddd;
    border-bottom: 1px solid #333;
}

.data-table tbody tr:hover {
    background: #333;
}

.form-control {
    background: #1a1a1a;
    border: 1px solid #444;
    color: white;
    padding: 6px 12px;
    border-radius: 4px;
    width: 100%;
    font-size: 14px;
}

.form-control:focus {
    outline: none;
    border-color: #667eea;
    background: #222;
}

.form-control-sm {
    padding: 4px 8px;
    font-size: 13px;
}

.badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
}

.badge-danger {
    background: rgba(220, 53, 69, 0.2);
    color: #ff6b6b;
}

.badge-success {
    background: rgba(40, 167, 69, 0.2);
    color: #51cf66;
}

.btn {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
    margin-right: 5px;
}

.btn-sm {
    padding: 4px 10px;
    font-size: 12px;
}

.btn-primary {
    background: #667eea;
    color: white;
}

.btn-primary:hover {
    background: #5568d3;
}

.btn-info {
    background: #17a2b8;
    color: white;
}

.btn-info:hover {
    background: #138496;
}

.btn-danger {
    background: #dc3545;
    color: white;
}

.btn-danger:hover {
    background: #c82333;
}

.btn-secondary {
    background: #6c757d;
    color: white;
}

.btn-secondary:hover {
    background: #5a6268;
}

.btn-group-sm {
    display: flex;
    gap: 5px;
}

.text-center {
    text-align: center;
}

.text-muted {
    color: #999 !important;
}

.text-danger {
    color: #ff6b6b !important;
}

.text-success {
    color: #51cf66 !important;
}

.small {
    font-size: 12px;
}

/* Modal Styles */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
}

.modal-dialog {
    background: #2a2a2a;
    border-radius: 8px;
    width: 90%;
    max-width: 500px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    border: 1px solid #444;
}

.modal-header {
    padding: 20px 25px;
    border-bottom: 1px solid #444;
}

.modal-header h5 {
    margin: 0;
    color: white;
    font-size: 18px;
    font-weight: 600;
}

.modal-body {
    padding: 20px 25px;
}

.modal-body p {
    margin: 0;
    color: #ddd;
    line-height: 1.6;
}

.modal-footer {
    padding: 15px 25px;
    border-top: 1px solid #444;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

/* Custom Scrollbar */
.admin-container::-webkit-scrollbar {
    width: 10px;
}

.admin-container::-webkit-scrollbar-track {
    background: #1a1a1a;
}

.admin-container::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 5px;
}

.admin-container::-webkit-scrollbar-thumb:hover {
    background: #555;
}
</style>
