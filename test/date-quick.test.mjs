import test from 'node:test';
import assert from 'node:assert/strict';
import { quickDateRange, DATE_QUICK_OPTIONS } from '../src/date-quick.js';

const NOW = new Date('2026-03-15T10:00:00');

test('today / yesterday', () => {
  assert.deepEqual(quickDateRange('today', NOW), { op: '=', v1: '2026-03-15', v2: '' });
  assert.deepEqual(quickDateRange('yesterday', NOW), { op: '=', v1: '2026-03-14', v2: '' });
});

test('last N days', () => {
  assert.deepEqual(quickDateRange('last7', NOW), { op: 'range', v1: '2026-03-09', v2: '2026-03-15' });
  assert.deepEqual(quickDateRange('last30', NOW), { op: 'range', v1: '2026-02-14', v2: '2026-03-15' });
  assert.deepEqual(quickDateRange('last90', NOW), { op: 'range', v1: '2025-12-16', v2: '2026-03-15' });
});

test('month / year windows', () => {
  assert.deepEqual(quickDateRange('thisMonth', NOW), { op: 'range', v1: '2026-03-01', v2: '2026-03-15' });
  assert.deepEqual(quickDateRange('lastMonth', NOW), { op: 'range', v1: '2026-02-01', v2: '2026-02-28' });
  assert.deepEqual(quickDateRange('thisYear', NOW), { op: 'range', v1: '2026-01-01', v2: '2026-03-15' });
  assert.deepEqual(quickDateRange('lastYear', NOW), { op: 'range', v1: '2025-01-01', v2: '2025-12-31' });
});

test('unknown key returns null', () => {
  assert.equal(quickDateRange('nope', NOW), null);
});

test('every option except empty has a range', () => {
  for (const o of DATE_QUICK_OPTIONS) {
    if (!o.value) continue;
    assert.ok(quickDateRange(o.value, NOW), `range for ${o.value}`);
  }
});
