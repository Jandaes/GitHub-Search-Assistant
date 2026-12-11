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
