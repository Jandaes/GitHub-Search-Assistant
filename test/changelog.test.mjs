import test from 'node:test';
import assert from 'node:assert/strict';
import { CHANGELOG, compareVersions, currentVersion, entriesToShow } from '../src/changelog.js';

test('compareVersions', () => {
  assert.equal(compareVersions('1.0.0', '1.0.0'), 0);
  assert.equal(compareVersions('1.1.0', '1.0.0'), 1);
  assert.equal(compareVersions('1.0.0', '1.1.0'), -1);
  assert.equal(compareVersions('v1.10.0', '1.9.9'), 1);
  assert.equal(compareVersions('2.0', '2.0.0'), 0);
});

test('CHANGELOG is well-formed and newest-first', () => {
  assert.ok(CHANGELOG.length >= 2);
  const versions = new Set();
  for (const e of CHANGELOG) {
    assert.match(e.version, /^\d+\.\d+\.\d+$/);
    assert.ok(!versions.has(e.version), 'unique version ' + e.version);
    versions.add(e.version);
    assert.ok(Array.isArray(e.highlights) && e.highlights.length > 0, 'has highlights');
    assert.ok(e.date, 'has date');
  }
  for (let i = 1; i < CHANGELOG.length; i += 1) {
    assert.equal(compareVersions(CHANGELOG[i - 1].version, CHANGELOG[i].version), 1, 'descending order');
  }
});

test('currentVersion falls back to latest changelog entry', () => {
  assert.equal(currentVersion(), CHANGELOG[0].version);
});

test('entriesToShow: first run shows only the latest', () => {
  const entries = entriesToShow(null, CHANGELOG[0].version);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].version, CHANGELOG[0].version);
});

test('entriesToShow: update shows every newer version', () => {
  const latest = CHANGELOG[0].version;
  const oldest = CHANGELOG[CHANGELOG.length - 1].version;
  const entries = entriesToShow(oldest, latest);
  assert.ok(entries.length >= 1);
  assert.ok(entries.every((e) => compareVersions(e.version, oldest) > 0));
  assert.equal(entries[0].version, latest);
});

test('entriesToShow: no entries when already current', () => {
  assert.deepEqual(entriesToShow(CHANGELOG[0].version, CHANGELOG[0].version), []);
});
