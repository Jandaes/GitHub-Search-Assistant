import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEARCH_TYPES, SEARCH_TYPE_MAP } from '../src/qualifiers.js';
import { createState, buildQuery, buildSearchUrl, parseQuery } from '../src/query-builder.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('search types have unique ids and at least one populated group', () => {
  const ids = new Set();
  for (const t of SEARCH_TYPES) {
    assert.ok(t.id && !ids.has(t.id), 'unique id: ' + t.id);
    ids.add(t.id);
    assert.ok(Array.isArray(t.groups), t.id + ' groups is an array');
    assert.ok(t.label, t.id + ' has a label');
  }
  const totalItems = SEARCH_TYPES.reduce((n, t) => n + t.groups.reduce((m, g) => m + (g.items ? g.items.length : 0), 0), 0);
  assert.ok(totalItems > 20, 'dataset exposes a meaningful number of fields');
});

test('buildQuery returns a string for empty states across all types', () => {
  for (const t of SEARCH_TYPES) {
    const q = buildQuery(SEARCH_TYPE_MAP[t.id], createState());
    assert.equal(typeof q, 'string', t.id);
  }
});

test('parseQuery tolerates malformed / hostile inputs', () => {
  const bad = ['', '   ', ':::', 'stars:', 'created:abc', '"unclosed', 'AND', 'OR', '-', 'repo:', 'language::x', '\n\t', 'a'.repeat(1000)];
  const types = ['repositories', 'code', 'issues', 'pullrequests'];
  for (const t of types) {
    for (const text of bad) {
      assert.doesNotThrow(() => {
        const st = parseQuery(SEARCH_TYPE_MAP[t], text);
        assert.equal(typeof buildQuery(SEARCH_TYPE_MAP[t], st), 'string');
      }, `${t} should not throw for ${JSON.stringify(text.slice(0, 20))}`);
    }
  }
});

test('buildSearchUrl encodes spaces, quotes and unicode', () => {
  const url = buildSearchUrl(SEARCH_TYPE_MAP.repositories, '"machine learning" 语言:Python', '');
  assert.match(url, /type=repositories/);
  assert.ok(!url.includes('"machine learning"'), 'quotes/spaces encoded');
  assert.match(url, /%22machine%20learning%22/i);
});

test('userscript avoids APIs unsupported by older browsers', () => {
  const files = readdirSync(resolve(root, 'src')).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    const s = readFileSync(resolve(root, 'src', f), 'utf8');
    assert.ok(!/:has\(/.test(s), f + ' uses :has()');
    assert.ok(!/structuredClone\(/.test(s), f + ' uses structuredClone()');
    assert.ok(!/randomUUID\(/.test(s), f + ' uses crypto.randomUUID()');
  }
});
