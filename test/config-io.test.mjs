import test from 'node:test';
import assert from 'node:assert/strict';
import { buildConfig, parseConfig, CONFIG_APP } from '../src/config-io.js';

test('buildConfig -> parseConfig round-trip', () => {
  const cfg = buildConfig(
    [{ type: 'repositories', query: 'cats', sort: '', ts: 1, pinned: true }],
    [{ name: '待审', type: 'pullrequests', query: 'is:pr', ts: 2 }]
  );
  assert.equal(cfg.app, CONFIG_APP);
  const res = parseConfig(JSON.stringify(cfg));
  assert.equal(res.ok, true);
  assert.equal(res.history.length, 1);
  assert.equal(res.history[0].pinned, true);
  assert.equal(res.presets.length, 1);
  assert.equal(res.presets[0].name, '待审');
});

test('parseConfig rejects invalid input', () => {
  assert.equal(parseConfig('not json').ok, false);
  assert.equal(parseConfig('[]').ok, false);
  assert.equal(parseConfig(JSON.stringify({ app: 'other' })).ok, false);
  assert.equal(parseConfig('{}').ok, false);
});

test('parseConfig filters malformed entries', () => {
  const res = parseConfig(JSON.stringify({
    app: CONFIG_APP,
    history: [{ type: 'code', query: 'x' }, { bad: 1 }, null],
    presets: [{ name: 'ok', type: 'code' }, { type: 'code' }],
  }));
  assert.equal(res.ok, true);
  assert.equal(res.history.length, 1);
  assert.equal(res.presets.length, 1);
});

test('settings round-trip and sanitization', () => {
  const settings = {
    theme: 'dark',
    lastType: 'issues',
    launcherPos: { x: 120, y: 240 },
    launcherHidden: true,
    sorts: { repositories: 'stars', issues: 'updated' },
  };
  const cfg = buildConfig([], [], settings);
  const res = parseConfig(JSON.stringify(cfg));
  assert.equal(res.ok, true);
  assert.deepEqual(res.settings, settings);

  const bad = parseConfig(JSON.stringify({
    app: CONFIG_APP,
    settings: { theme: 'neon', lastType: 42, launcherPos: { x: 'a', y: 1 }, launcherHidden: 'yes', sorts: [] },
  }));
  assert.deepEqual(bad.settings, {});
});


test('settings include sort orders and group states', () => {
  const settings = {
    theme: 'light',
    sort: {},
    sortOrders: { repositories: 'asc', issues: 'bogus' },
    groups: { repositories: { metrics: true, language: false }, bad: 'nope' },
  };
  const res = parseConfig(JSON.stringify({ app: CONFIG_APP, settings }));
  assert.equal(res.settings.sortOrders.repositories, 'asc');
  assert.equal('issues' in res.settings.sortOrders, false, 'invalid order dropped');
  assert.deepEqual(res.settings.groups.repositories, { metrics: true, language: false });
  assert.equal('bad' in res.settings.groups, false);
});


test('historyCollapsed setting round-trips and is validated', () => {
  const res = parseConfig(JSON.stringify({ app: CONFIG_APP, settings: { historyCollapsed: true } }));
  assert.equal(res.settings.historyCollapsed, true);
  const bad = parseConfig(JSON.stringify({ app: CONFIG_APP, settings: { historyCollapsed: 'yes' } }));
  assert.equal('historyCollapsed' in bad.settings, false);
});
