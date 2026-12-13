import test from 'node:test';
import assert from 'node:assert/strict';
import { createPresetStore } from '../src/presets.js';

function mem() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test('add / list / remove', () => {
  const s = createPresetStore(mem());
  s.add({ name: '待审 PR', type: 'pullrequests', query: 'is:pr review-requested:@me', ts: 2 });
  s.add({ name: '好上手', type: 'issues', query: 'is:open label:"good first issue"', ts: 1 });
  assert.deepEqual(s.list().map((e) => e.name), ['待审 PR', '好上手'], 'newest first');
  const id = s.list()[0].id;
  s.remove(id);
  assert.deepEqual(s.list().map((e) => e.name), ['好上手']);
});

test('same name updates instead of duplicating', () => {
  const s = createPresetStore(mem());
  s.add({ name: 'A', type: 'repositories', query: 'cats', ts: 1 });
  s.add({ name: 'A', type: 'code', query: 'dogs', ts: 2 });
  const list = s.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].type, 'code');
  assert.equal(list[0].query, 'dogs');
});

test('blank name falls back to 未命名预设; caps at 50', () => {
  const s = createPresetStore(mem());
  s.add({ name: '   ', type: 'repositories', query: 'x' });
  assert.equal(s.list()[0].name, '未命名预设');
  const s2 = createPresetStore(mem());
  for (let i = 0; i < 60; i += 1) s2.add({ name: 'p' + i, type: 'code', query: 'q' + i });
  assert.equal(s2.list().length, 50);
});

test('survives corrupted storage', () => {
  const st = mem();
  st.setItem('ghsa:presets', 'nope');
  const s = createPresetStore(st);
  assert.deepEqual(s.list(), []);
  s.add({ name: 'ok', type: 'code', query: 'x' });
  assert.equal(s.list().length, 1);
});

test('importEntries merges by name', () => {
  const s = createPresetStore(mem());
  s.add({ name: 'A', type: 'repositories', query: 'old', ts: 1 });
  s.importEntries([
    { name: 'A', type: 'code', query: 'new', ts: 2 },
    { name: 'B', type: 'issues', query: 'x', ts: 3 },
  ]);
  const list = s.list();
  assert.equal(list.length, 2);
  assert.equal(list.find((e) => e.name === 'A').query, 'new');
  assert.equal(list.find((e) => e.name === 'A').type, 'code');
});

test('rename updates name and merges a name clash', () => {
  const s = createPresetStore(mem());
  s.add({ name: 'A', type: 'repositories', query: 'a', ts: 1 });
  s.add({ name: 'B', type: 'code', query: 'b', ts: 2 });
  const idA = s.list().find((e) => e.name === 'A').id;
  s.rename(idA, 'A2');
  assert.ok(s.list().some((e) => e.name === 'A2'));
  // renaming A2 to B (existing) merges: only one B remains
  s.rename(idA, 'B');
  const names = s.list().map((e) => e.name);
  assert.equal(names.filter((n) => n === 'B').length, 1);
});

test('stores sortOrder', () => {
  const s = createPresetStore(mem());
  s.add({ name: 'A', type: 'repositories', query: 'cats', sort: 'stars', sortOrder: 'asc', ts: 1 });
  const p = s.list()[0];
  assert.equal(p.sort, 'stars');
  assert.equal(p.sortOrder, 'asc');
});
