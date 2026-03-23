<template>
    <Teleport to="body">
        <div v-if="isVisible" class="profiler-window" :style="{ left: position.x + 'px', top: position.y + 'px' }"
            @mousedown="startDrag">
            <div class="profiler-header">
                <span>PERFORMANCE MONITOR</span>
                <div class="header-controls">
                    <span class="badge">{{ filteredData.length }} / {{ profilerData.length }} events</span>
                    <button class="ctrl-btn" @click="togglePause" :class="{ active: isPaused }">
                        {{ isPaused ? '▶' : '⏸' }}
                    </button>
                    <button class="ctrl-btn" @click="resetData">⟳</button>
                    <button class="close-btn" @click="close">×</button>
                </div>
            </div>

            <div class="profiler-controls">
                <div class="filter-group">
                    <label>Category:</label>
                    <div class="custom-select" @click="toggleDropdown">
                        <span class="selected">{{ categoryLabels[categoryFilter] }}</span>
                        <span class="arrow">▼</span>
                        <div v-if="dropdownOpen" class="dropdown-menu">
                            <div class="dropdown-item" @click.stop="setCategoryFilter('all')">All</div>
                            <div class="dropdown-item" @click.stop="setCategoryFilter('event')">Events</div>
                            <div class="dropdown-item" @click.stop="setCategoryFilter('keybind')">Keybinds</div>
                        </div>
                    </div>
                </div>

                <div class="filter-group">
                    <label>Search:</label>
                    <input type="text" v-model="searchQuery" class="search-input" placeholder="Filter by name..." />
                </div>
            </div>

            <div class="profiler-content">
                <table class="profiler-table">
                    <thead>
                        <tr>
                            <th @click="sort('id')">
                                Name {{ sortKey === 'id' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}
                            </th>
                            <th @click="sort('count')">
                                Calls {{ sortKey === 'count' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}
                            </th>
                            <th @click="sort('last')">
                                Current (ms) {{ sortKey === 'last' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}
                            </th>
                            <th @click="sort('avg')">
                                Avg (ms) {{ sortKey === 'avg' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}
                            </th>
                            <th @click="sort('max')">
                                Max (ms) {{ sortKey === 'max' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in sortedData" :key="item.id" :class="getRowClass(item.last, item.category)">
                            <td class="name-col">{{ item.id }}</td>
                            <td class="num-col">{{ item.count }}</td>
                            <td class="num-col">{{ (item.last / 1000).toFixed(2) }}</td>
                            <td class="num-col">{{ (item.avg / 1000).toFixed(2) }}</td>
                            <td class="num-col">{{ (item.max / 1000).toFixed(2) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);
const profilerData = ref([]);
const sortKey = ref('last');
const sortDir = ref('desc');
const isPaused = ref(false);
const categoryFilter = ref('all');
const searchQuery = ref('');
const dropdownOpen = ref(false);

const position = ref({ x: 50, y: 50 });
const isDragging = ref(false);
const dragOffset = ref({ x: 0, y: 0 });

const categoryLabels = {
    all: 'All',
    event: 'Events',
    keybind: 'Keybinds'
};

const filteredData = computed(() => {
    let data = profilerData.value;

    // Filter by category
    if (categoryFilter.value !== 'all') {
        data = data.filter(item => item.category === categoryFilter.value);
    }

    // Filter by search query
    if (searchQuery.value.trim()) {
        const query = searchQuery.value.toLowerCase();
        data = data.filter(item => item.id.toLowerCase().includes(query));
    }

    return data;
});

const sortedData = computed(() => {
    const data = [...filteredData.value];
    data.sort((a, b) => {
        let aVal = a[sortKey.value];
        let bVal = b[sortKey.value];

        if (sortKey.value === 'id') {
            aVal = String(aVal).toLowerCase();
            bVal = String(bVal).toLowerCase();
        }

        if (sortDir.value === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    return data;
});

const sort = (key) => {
    if (sortKey.value === key) {
        sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
    } else {
        sortKey.value = key;
        sortDir.value = 'desc';
    }
};

const getRowClass = (last, category) => {
    const lastMs = last / 1000;
    let classes = [];

    if (lastMs > 10) classes.push('row-critical');
    else if (lastMs > 5) classes.push('row-warning');

    if (category === 'keybind') classes.push('row-keybind');

    return classes.join(' ');
};

const toggleDropdown = () => {
    dropdownOpen.value = !dropdownOpen.value;
};

const setCategoryFilter = (category) => {
    categoryFilter.value = category;
    dropdownOpen.value = false;
};

const togglePause = () => {
    isPaused.value = !isPaused.value;
    if (window.mp) {
        window.mp.trigger('profiler:togglePause');
    }
};

const resetData = () => {
    profilerData.value = [];
    if (window.mp) {
        window.mp.trigger('profiler:reset');
    }
};

const startDrag = (e) => {
    if (e.target.closest('.profiler-header') &&
        !e.target.closest('.close-btn') &&
        !e.target.closest('.ctrl-btn') &&
        !e.target.closest('.badge')) {
        isDragging.value = true;
        dragOffset.value = {
            x: e.clientX - position.value.x,
            y: e.clientY - position.value.y
        };
    }
};

const onMouseMove = (e) => {
    if (isDragging.value) {
        position.value = {
            x: e.clientX - dragOffset.value.x,
            y: e.clientY - dragOffset.value.y
        };
    }
};

const onMouseUp = () => {
    isDragging.value = false;
};

const close = () => {
    isVisible.value = false;
};

// Close dropdown when clicking outside
const handleClickOutside = (e) => {
    if (dropdownOpen.value && !e.target.closest('.custom-select')) {
        dropdownOpen.value = false;
    }
};

onMounted(() => {
    if (window.mp) {
        window.mp.events.add('profiler:toggle', () => {
            isVisible.value = !isVisible.value;
        });

        window.mp.events.add('profiler:update', (data) => {
            profilerData.value = JSON.parse(data);
        });
    }

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.profiler-window {
    position: fixed;
    background: #1a1a1a;
    border: 1px solid #3a3a3a;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 13px;
    color: #e0e0e0;
    z-index: 10000;
    min-width: 700px;
    max-width: 900px;
    user-select: none;
}

.profiler-header {
    background: #252525;
    padding: 6px 10px;
    border-bottom: 1px solid #3a3a3a;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: move;
    font-weight: bold;
    font-size: 12px;
    letter-spacing: 0.5px;
}

.header-controls {
    display: flex;
    align-items: center;
    gap: 8px;
}

.badge {
    background: #333;
    padding: 2px 8px;
    border-radius: 3px;
    font-size: 11px;
    color: #999;
    cursor: default;
}

.ctrl-btn,
.close-btn {
    background: #333;
    border: 1px solid #444;
    color: #999;
    font-size: 14px;
    cursor: pointer;
    padding: 2px 8px;
    transition: all 0.15s;
    font-family: inherit;
}

.ctrl-btn:hover,
.close-btn:hover {
    background: #444;
    color: #fff;
    border-color: #555;
}

.ctrl-btn.active {
    background: #4a9eff;
    color: #fff;
    border-color: #5aafff;
}

.close-btn {
    font-size: 18px;
    padding: 0px 6px;
}

.profiler-controls {
    background: #1e1e1e;
    padding: 8px 10px;
    border-bottom: 1px solid #3a3a3a;
    display: flex;
    gap: 16px;
    align-items: center;
}

.filter-group {
    display: flex;
    align-items: center;
    gap: 6px;
}

.filter-group label {
    font-size: 11px;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.custom-select {
    position: relative;
    background: #252525;
    border: 1px solid #3a3a3a;
    padding: 4px 24px 4px 8px;
    cursor: pointer;
    min-width: 90px;
    transition: border-color 0.15s;
}

.custom-select:hover {
    border-color: #4a4a4a;
}

.custom-select .selected {
    font-size: 12px;
}

.custom-select .arrow {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 10px;
    color: #666;
}

.dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #252525;
    border: 1px solid #3a3a3a;
    margin-top: 2px;
    z-index: 100;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.dropdown-item {
    padding: 6px 8px;
    font-size: 12px;
    cursor: pointer;
    transition: background 0.1s;
}

.dropdown-item:hover {
    background: #333;
}

.search-input {
    background: #252525;
    border: 1px solid #3a3a3a;
    padding: 4px 8px;
    color: #e0e0e0;
    font-family: inherit;
    font-size: 12px;
    width: 200px;
    transition: border-color 0.15s;
}

.search-input:focus {
    outline: none;
    border-color: #4a9eff;
}

.search-input::placeholder {
    color: #666;
}

.profiler-content {
    max-height: 500px;
    overflow-y: auto;
}

.profiler-table {
    width: 100%;
    border-collapse: collapse;
}

.profiler-table thead {
    background: #202020;
    position: sticky;
    top: 0;
    z-index: 1;
}

.profiler-table th {
    padding: 6px 10px;
    text-align: left;
    border-bottom: 1px solid #3a3a3a;
    font-weight: 600;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition: background 0.15s;
}

.profiler-table th:hover {
    background: #2a2a2a;
}

.profiler-table tbody tr {
    border-bottom: 1px solid #2a2a2a;
    transition: background 0.1s;
}

.profiler-table tbody tr:hover {
    background: #222;
}

.profiler-table td {
    padding: 4px 10px;
    font-size: 12px;
}

.name-col {
    font-weight: 500;
}

.num-col {
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.row-warning {
    color: #ffaa44;
}

.row-critical {
    color: #ff4444;
}

.row-keybind .name-col {
    color: #88ccff;
}

::-webkit-scrollbar {
    width: 8px;
}

::-webkit-scrollbar-track {
    background: #1a1a1a;
}

::-webkit-scrollbar-thumb {
    background: #3a3a3a;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #4a4a4a;
}
</style>
