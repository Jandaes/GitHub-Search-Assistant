import test from 'node:test';
import assert from 'node:assert/strict';
import { getTokenAt, getSuggestions, collectQualifiers } from '../src/autocomplete.js';
import { SEARCH_TYPES, LANGUAGES, LICENSE_KEYWORDS } from '../src/qualifiers.js';

const ctx = { qualifiers: collectQualifiers(SEARCH_TYPES), languages: LANGUAGES, licenses: LICENSE_KEYWORDS };

test('getTokenAt finds the word around the caret', () => {
  assert.deepEqual(getTokenAt('repo:a stars:>10', 4), { start: 0, end: 6, token: 'repo:a' });
  assert.deepEqual(getTokenAt('foo bar', 7), { start: 4, end: 7, token: 'bar' });
  assert.deepEqual(getTokenAt('', 0), { start: 0, end: 0, token: '' });
});

test('suggests qualifier names by prefix', () => {
  const s = getSuggestions('lan', ctx);
  assert.ok(s.includes('language:'));
  const s2 = getSuggestions('repo', ctx);
  assert.equal(s2[0], 'repo:');
});

test('suggests language and license values', () => {
  assert.ok(getSuggestions('language:py', ctx).includes('language:Python'));
  assert.ok(getSuggestions('license:mi', ctx).includes('license:mit'));
  assert.deepEqual(getSuggestions('language:zzz', ctx), []);
});

test('keeps negation prefix', () => {
  assert.ok(getSuggestions('-language:py', ctx).includes('-language:Python'));
  assert.ok(getSuggestions('-lan', ctx).includes('-language:'));
});

test('collectQualifiers returns unique sorted names', () => {
  const q = collectQualifiers(SEARCH_TYPES);
  assert.ok(q.includes('repo'));
  assert.ok(q.includes('language'));
  assert.equal(new Set(q).size, q.length);
  assert.deepEqual(q.slice().sort(), q);
});
