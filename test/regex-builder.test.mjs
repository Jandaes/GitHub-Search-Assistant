import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeRegex, buildRegexFromSteps, describeSteps, parseRegexToSteps,
  testRegex, REGEX_PRESETS, REGEX_TYPES,
} from '../src/regex-builder.js';

test('escapeRegex escapes all special characters', () => {
  assert.equal(escapeRegex('a.b*c'), 'a\\.b\\*c');
  assert.equal(escapeRegex('(a)[b]{c}|d^e$f+?'), '\\(a\\)\\[b\\]\\{c\\}\\|d\\^e\\$f\\+\\?');
  assert.equal(escapeRegex('plain'), 'plain');
});

test('builds each fragment type', () => {
  const s = (o) => buildRegexFromSteps([{ quant: '1', ...o }]);
  assert.equal(s({ type: 'text', value: 'abc' }), 'abc');
  assert.equal(s({ type: 'any' }), '.');
  assert.equal(s({ type: 'digit' }), '\\d');
  assert.equal(s({ type: 'word' }), '\\w');
  assert.equal(s({ type: 'space' }), '\\s');
  assert.equal(s({ type: 'letter' }), '[a-zA-Z]');
  assert.equal(s({ type: 'lower' }), '[a-z]');
  assert.equal(s({ type: 'upper' }), '[A-Z]');
  assert.equal(s({ type: 'alnum' }), '[a-zA-Z0-9]');
  assert.equal(s({ type: 'class', value: 'a-z0-9_' }), '[a-z0-9_]');
  assert.equal(s({ type: 'group', value: 'cat|dog' }), '(?:cat|dog)');
  assert.equal(s({ type: 'start' }), '^');
  assert.equal(s({ type: 'end' }), '$');
  assert.equal(s({ type: 'boundary' }), '\\b');
});

test('quantifiers', () => {
  const q = (quant, extra) => buildRegexFromSteps([{ type: 'digit', quant, ...extra }]);
  assert.equal(q('1'), '\\d');
  assert.equal(q('?'), '\\d?');
  assert.equal(q('*'), '\\d*');
  assert.equal(q('+'), '\\d+');
  assert.equal(q('n', { n: 3 }), '\\d{3}');
  assert.equal(q('range', { n: 1, m: 3 }), '\\d{1,3}');
  assert.equal(q('range', { n: 2, m: '' }), '\\d{2,}');
  // a multi-character literal is grouped before a quantifier
  assert.equal(buildRegexFromSteps([{ type: 'text', value: 'ab', quant: '+' }]), '(?:ab)+');
  assert.equal(buildRegexFromSteps([{ type: 'text', value: 'a', quant: '+' }]), 'a+');
});

test('ordered steps concatenate', () => {
  assert.equal(buildRegexFromSteps([
    { type: 'start' },
    { type: 'digit', quant: 'range', n: 1, m: 3 },
    { type: 'text', value: 'px' },
    { type: 'end' },
  ]), '^\\d{1,3}px$');
});

test('describeSteps is human readable', () => {
  const d = describeSteps([
    { type: 'digit', quant: 'range', n: 1, m: 3 },
    { type: 'text', value: 'px', quant: '1' },
  ]);
  assert.match(d, /数字（1到3次）/);
  assert.match(d, /文本“px”（1次）/);
  assert.equal(describeSteps([]), '（还没有片段）');
});

test('parse -> build round-trips common patterns', () => {
  const patterns = [
    '^\\d{1,3}px$', 'error', 'TODO', '\\bTODO\\b', '[a-z]+', '(?:cat|dog)',
    'https?://[^\\s]+', '\\d+\\.\\d+\\.\\d+', '#[0-9a-fA-F]{3,8}',
  ];
  for (const p of patterns) {
    const steps = parseRegexToSteps(p);
    assert.ok(Array.isArray(steps), `parses ${p}`);
    assert.equal(buildRegexFromSteps(steps), p, `round-trips ${p}`);
  }
});

test('parse rejects unsupported constructs', () => {
  assert.equal(parseRegexToSteps('(?=foo)'), null);
  assert.equal(parseRegexToSteps('foo|bar'), null);
  assert.equal(parseRegexToSteps('[unclosed'), null);
  assert.deepEqual(parseRegexToSteps(''), []);
});

test('all presets are valid, round-trippable regexes', () => {
  for (const p of REGEX_PRESETS) {
    assert.doesNotThrow(() => new RegExp(p.value), `preset ${p.label} compiles`);
    const steps = parseRegexToSteps(p.value);
    assert.ok(Array.isArray(steps), `preset ${p.label} parses`);
    assert.equal(buildRegexFromSteps(steps), p.value, `preset ${p.label} round-trips`);
  }
});

test('testRegex highlights and escapes safely', () => {
  const res = testRegex('\\d+', 'a1<script>b22');
  assert.equal(res.ok, true);
  assert.equal(res.count, 2);
  assert.match(res.html, /<mark>1<\/mark>/);
  assert.match(res.html, /<mark>22<\/mark>/);
  assert.match(res.html, /&lt;script&gt;/, 'HTML in sample text is escaped');
  assert.doesNotMatch(res.html, /<script>/);
});

test('testRegex reports invalid patterns', () => {
  const res = testRegex('(unclosed', 'x');
  assert.equal(res.ok, false);
  assert.ok(res.error);
});

test('every regex type is representable', () => {
  for (const t of REGEX_TYPES) {
    const step = { type: t.value, quant: '1' };
    if (t.value === 'text' || t.value === 'class' || t.value === 'group') step.value = 'x';
    assert.doesNotThrow(() => new RegExp(buildRegexFromSteps([step])), `type ${t.value}`);
  }
});
