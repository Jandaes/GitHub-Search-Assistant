import test from 'node:test';
import assert from 'node:assert/strict';
import { highlightQuery } from '../src/highlight.js';

test('highlights qualifier keys and values', () => {
  const html = highlightQuery('repo:owner/name stars:>10');
  assert.match(html, /ghsa-hl-key">repo:<\/span>/);
  assert.match(html, /ghsa-hl-op">&gt;<\/span>/);
  assert.match(html, /ghsa-hl-val">10<\/span>/);
});

test('highlights booleans, negation, quoted phrases and ops', () => {
  const html = highlightQuery('-language:go AND "machine learning" created:>=2024-01-01');
  assert.match(html, /ghsa-hl-neg">-/);
  assert.match(html, /ghsa-hl-bool">AND</);
  assert.match(html, /ghsa-hl-quote">&quot;machine learning&quot;/);
  assert.match(html, /ghsa-hl-op">&gt;=</);
});

test('escapes user text (no HTML injection)', () => {
  const html = highlightQuery('<img src=x onerror=alert(1)> foo&bar');
  assert.ok(!html.includes('<img'));
  assert.match(html, /&lt;img/);
  assert.match(html, /foo&amp;bar/);
});

test('empty input returns empty string', () => {
  assert.equal(highlightQuery(''), '');
  assert.equal(highlightQuery(null), '');
});
