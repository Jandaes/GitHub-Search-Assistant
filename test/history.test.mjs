import test from 'node:test';
import assert from 'node:assert/strict';
import { createHistoryStore, historyKey } from '../src/history.js';

function memStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _dump: () => m,
  };
}

test('add stores entries and dedupes by type+query+sort', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'cats', sort: '', ts: 1 });
  s.add({ type: 'repositories', query: 'cats', sort: '', ts: 2 });
  const list = s.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].ts, 2, 'timestamp updated on duplicate');
});

test('list orders pinned first then newest', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'a', ts: 1 });
  s.add({ type: 'code', query: 'b', ts: 2 });
  s.add({ type: 'issues', query: 'c', ts: 3 });
  s.togglePin(historyKey('repositories', 'a', ''));
  const list = s.list();
  assert.equal(list[0].query, 'a', 'pinned first');
  assert.equal(list[1].query, 'c', 'then newest');
  assert.equal(list[2].query, 'b');
});

test('remove / togglePin / clear(keepPinned)', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'a', ts: 1 });
  s.add({ type: 'code', query: 'b', ts: 2 });
  s.togglePin(historyKey('code', 'b', ''));
  s.remove(historyKey('repositories', 'a', ''));
  assert.deepEqual(s.list().map((e) => e.query), ['b']);
  s.clear(true);
  assert.deepEqual(s.list().map((e) => e.query), ['b'], 'pinned kept');
  s.clear(false);
  assert.equal(s.list().length, 0);
});

test('caps the list at 30 entries', () => {
  const s = createHistoryStore(memStorage());
  for (let i = 0; i < 40; i += 1) s.add({ type: 'repositories', query: 'q' + i, ts: i });
  assert.equal(s.list().length, 30);
});

test('survives corrupted storage', () => {
  const st = memStorage();
  st.setItem('ghsa:history', '{not json');
  const s = createHistoryStore(st);
  assert.deepEqual(s.list(), []);
  s.add({ type: 'code', query: 'x', ts: 1 });
  assert.equal(s.list().length, 1);
});

test('importEntries merges by key and keeps pinned', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'a', ts: 1 });
  s.importEntries([
    { type: 'repositories', query: 'a', ts: 5, pinned: true },
    { type: 'code', query: 'b', ts: 2 },
  ]);
  const list = s.list();
  assert.equal(list.length, 2);
  assert.equal(list.find((e) => e.query === 'a').pinned, true, 'pinned merged');
  assert.equal(list.find((e) => e.query === 'a').ts, 5, 'ts merged to max');
});

test('stores and keeps sortOrder', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'cats', sort: 'stars', sortOrder: 'asc', ts: 1 });
  const e = s.list()[0];
  assert.equal(e.sort, 'stars');
  assert.equal(e.sortOrder, 'asc');
});

test('clearType only removes the given type while keeping pins', () => {
  const s = createHistoryStore(memStorage());
  s.add({ type: 'repositories', query: 'a', ts: 1 });
  s.add({ type: 'issues', query: 'b', ts: 2 });
  s.add({ type: 'repositories', query: 'pinned', ts: 3 });
  s.togglePin(s.list().find((e) => e.query === 'pinned').key);
  s.clearType('repositories', true);
  const left = s.list();
  assert.equal(left.length, 2);
  assert.ok(left.some((e) => e.type === 'issues'));
  assert.ok(left.some((e) => e.query === 'pinned'), 'pinned kept');
});
