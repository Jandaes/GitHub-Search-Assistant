// ===== presets.js =====
// Named, user-saved searches ("presets"). Stored locally, never uploaded.

const PRESET_KEY = 'ghsa:presets';
const PRESET_MAX = 50;

export function createPresetStore(storage) {
  const store = storage || { getItem() { return null; }, setItem() {}, removeItem() {} };

  function read() {
    try {
      const raw = store.getItem(PRESET_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((e) => e && e.name && e.type) : [];
    } catch (e) { return []; }
  }
  function write(arr) {
    try { store.setItem(PRESET_KEY, JSON.stringify(arr.slice(0, PRESET_MAX))); } catch (e) { /* ignore */ }
  }
  function list() {
    return read().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }
  function add(entry) {
    if (!entry || !entry.type) return list();
    const arr = read();
    const name = String(entry.name || '').trim() || '未命名预设';
    const found = arr.find((e) => e.name === name);
    if (found) {
      found.type = entry.type;
      found.query = entry.query || '';
      found.sort = entry.sort || '';
      found.sortOrder = entry.sortOrder || '';
      found.ts = entry.ts || Date.now();
    } else {
      arr.push({
        id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        type: entry.type,
        query: entry.query || '',
        sort: entry.sort || '',
        sortOrder: entry.sortOrder || '',
        ts: entry.ts || Date.now(),
      });
    }
    write(arr);
    return list();
  }
  function remove(id) {
    write(read().filter((e) => e.id !== id));
    return list();
  }
  function rename(id, name) {
    const newName = String(name || '').trim();
    if (!newName) return list();
    const arr = read();
    const target = arr.find((e) => e.id === id);
    if (!target) return list();
    const clash = arr.find((e) => e.name === newName && e.id !== id);
    target.name = newName;
    target.ts = Date.now();
    write(clash ? arr.filter((e) => e.id !== clash.id) : arr);
    return list();
  }

  /** Merge imported presets (same name updates the existing one). */
  function importEntries(entries) {
    const arr = read();
    (Array.isArray(entries) ? entries : []).forEach((e) => {
      if (!e || !e.name || !e.type) return;
      const name = String(e.name);
      const found = arr.find((x) => x.name === name);
      if (found) {
        found.type = e.type;
        found.query = e.query || '';
        found.sort = e.sort || '';
        found.ts = e.ts || Date.now();
      } else {
        arr.push({
          id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name, type: e.type, query: e.query || '', sort: e.sort || '', ts: e.ts || Date.now(),
        });
      }
    });
    write(arr);
    return list();
  }
  return { list, add, remove, rename, importEntries };
}
