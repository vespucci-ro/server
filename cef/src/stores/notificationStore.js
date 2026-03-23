import { reactive } from 'vue';

const STORAGE_KEY = 'phone_notifications_v1';

const state = reactive({
  list: []
});

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function save() {
  try {
    const copy = state.list.map((n) => ({ ...n }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
  } catch (e) {
    // ignore
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    // ensure dates and defaults
    state.list.splice(0, state.list.length, ...parsed.map((p) => ({
      id: p.id,
      title: p.title || '',
      body: p.body || '',
      icon: p.icon || null,
      createdAt: p.createdAt || new Date().toISOString(),
      expanded: !!p.expanded,
      timeout: p.timeout || 0
    })));
  } catch (e) {
    // ignore
  }
}

function notify({ title = '', body = '', timeout = 6000, icon = null } = {}) {
  const id = makeId();
  const item = {
    id,
    title,
    body,
    icon,
    createdAt: new Date().toISOString(),
    expanded: false,
    timeout
  };

  // newest first
  state.list.unshift(item);
  save();

  if (timeout && timeout > 0) {
    setTimeout(() => {
      remove(id);
    }, timeout);
  }

  return id;
}

function remove(id) {
  const idx = state.list.findIndex((n) => n.id === id);
  if (idx !== -1) state.list.splice(idx, 1);
  save();
}

function toggleExpand(id) {
  const n = state.list.find((x) => x.id === id);
  if (n) {
    n.expanded = !n.expanded;
    save();
  }
}

function clearAll() {
  state.list.splice(0, state.list.length);
  save();
}

// load from storage on module import
if (typeof window !== 'undefined') {
  try {
    load();
    // expose a global helper for quick testing (window scope)
    window.__notify = notify;
  } catch (e) {
    // ignore
  }
}

export default {
  state,
  notify,
  remove,
  toggleExpand,
  clearAll
};
