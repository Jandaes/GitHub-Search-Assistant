// ===== history.js =====
// Recent-search history + favorites, persisted in localStorage.
// Pure logic with an injected storage object so it can be unit-tested.

const KEY = 'ghsa:history';
const MAX = 30;

export function historyKey(type, query, sort) {
  return String(type || '') + '|' + String(query || '') + '|' + String(sort || '');
}

export function createHistoryStore(storage) {
  const store = storage || { getItem() { return null; }, setItem() {}, removeItem() {} };

  function read() {
    try {
      const raw = store.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((e) => e && e.type) : [];
    } catch (e) { return []; }
  }
  function write(arr) {
    try { store.setItem(KEY, JSON.stringify(arr.slice(0, MAX))); } catch (e) { /* storage full/blocked */ }
  }
  function list() {
    return read().sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || ((b.ts || 0) - (a.ts || 0)));
  }
  function add(entry) {
    if (!entry || !entry.type) return list();
    const arr = read();
    const key = historyKey(entry.type, entry.query, entry.sort);
    const found = arr.find((e) => e.key === key);
    if (found) {
      found.ts = entry.ts || Date.now();
    } else {
      arr.push({
        key,
        type: entry.type,
        query: entry.query || '',
        sort: entry.sort || '',
        sortOrder: entry.sortOrder || '',
        ts: entry.ts || Date.now(),
        pinned: false,
      });
    }
    write(arr);
    return list();
  }
  function remove(key) {
    write(read().filter((e) => e.key !== key));
    return list();
  }
  function togglePin(key) {
    const arr = read();
    const found = arr.find((e) => e.key === key);
    if (found) found.pinned = !found.pinned;
    write(arr);
    return list();
  }
  function clearType(type, keepPinned) {
    if (!type || type === 'all') return clear(keepPinned);
    const arr = read().filter((e) => !(e.type === type && !(keepPinned && e.pinned)));
    write(arr);
    return list();
  }

  function clear(keepPinned) {
    write(keepPinned ? read().filter((e) => e.pinned) : []);
    return list();
  }
  /** Merge imported entries (dedupe by type+query+sort). */
  function importEntries(entries) {
    const arr = read();
    (Array.isArray(entries) ? entries : []).forEach((e) => {
      if (!e || !e.type) return;
      const key = historyKey(e.type, e.query, e.sort);
      const found = arr.find((x) => x.key === key);
      if (found) {
        found.ts = Math.max(found.ts || 0, e.ts || 0);
        found.pinned = !!(found.pinned || e.pinned);
      } else {
        arr.push({ key, type: e.type, query: e.query || '', sort: e.sort || '', sortOrder: e.sortOrder || '', ts: e.ts || Date.now(), pinned: !!e.pinned });
      }
    });
    write(arr);
    return list();
  }
  return { list, add, remove, togglePin, clear, clearType, importEntries };
}
