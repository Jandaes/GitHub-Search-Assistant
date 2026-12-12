import test from 'node:test';
import assert from 'node:assert/strict';
import { findConflicts, findQueryWarnings, findSyntaxWarnings, findFieldWarnings } from '../src/validate.js';
import { SEARCH_TYPE_MAP } from '../src/qualifiers.js';
import { createState } from '../src/query-builder.js';

const st = (quals) => Object.assign(createState(), { quals });

test('merged + unmerged conflict', () => {
  const c = findConflicts(SEARCH_TYPE_MAP.issues, st({ isMerged: true, isUnmerged: true }));
  assert.equal(c.length, 1);
  assert.match(c[0], /已合并.*未合并/);
});

test('open state + merged conflict', () => {
  const c = findConflicts(SEARCH_TYPE_MAP.pullrequests, st({ state: 'open', isMerged: true }));
  assert.equal(c.length, 1);
  assert.match(c[0], /打开.*已合并/);
});

test('queued/draft + merged conflict', () => {
  assert.ok(findConflicts(SEARCH_TYPE_MAP.issues, st({ isQueued: true, isMerged: true })).length);
  assert.ok(findConflicts(SEARCH_TYPE_MAP.issues, st({ isDraft: true, isMerged: true })).length);
});

test('discussions answered + unanswered conflict', () => {
  const c = findConflicts(SEARCH_TYPE_MAP.discussions, st({ answered: true, unanswered: true }));
  assert.equal(c.length, 1);
});

test('no false positives for valid combinations', () => {
  assert.equal(findConflicts(SEARCH_TYPE_MAP.issues, st({ state: 'open', isMerged: false, isUnmerged: true })).length, 0);
  assert.equal(findConflicts(SEARCH_TYPE_MAP.issues, st({ state: 'closed', isUnmerged: true })).length, 0);
  assert.equal(findConflicts(SEARCH_TYPE_MAP.repositories, st({ stars: { op: '>', v1: '1' } })).length, 0);
  assert.equal(findConflicts(SEARCH_TYPE_MAP.issues, createState()).length, 0);
});


test('findQueryWarnings flags long queries and many qualifiers', () => {
  assert.deepEqual(findQueryWarnings(''), []);
  assert.deepEqual(findQueryWarnings('cats stars:>10'), []);
  assert.equal(findQueryWarnings('a'.repeat(300)).length, 1);
  assert.match(findQueryWarnings('a'.repeat(300))[0], /较长/);
  const many = Array.from({ length: 22 }, (_, i) => 'topic:t' + i).join(' ');
  assert.ok(findQueryWarnings(many).some((t) => /条件较多/.test(t)));
});


test('findSyntaxWarnings flags an unclosed quote', () => {
  assert.deepEqual(findSyntaxWarnings('repo:a stars:>1'), []);
  assert.equal(findSyntaxWarnings('"machine learning').length, 1);
  assert.match(findSyntaxWarnings('"machine learning')[0], /引号未闭合/);
  assert.deepEqual(findSyntaxWarnings('"machine learning"'), []);
  assert.deepEqual(findSyntaxWarnings(''), []);
});


test('findFieldWarnings flags invalid numbers and reversed ranges', () => {
  const st = createState();
  st.quals.stars = { op: 'range', v1: '100', v2: '1' };
  assert.ok(findFieldWarnings(SEARCH_TYPE_MAP.repositories, st).some((t) => /区间起点大于终点/.test(t)));
  st.quals.stars = { op: '>', v1: 'abc' };
  assert.ok(findFieldWarnings(SEARCH_TYPE_MAP.repositories, st).some((t) => /不是有效数字/.test(t)));
  const st2 = createState();
  st2.quals.created = { op: 'range', v1: '2026-05-01', v2: '2026-01-01' };
  assert.ok(findFieldWarnings(SEARCH_TYPE_MAP.issues, st2).some((t) => /日期区间起点晚于终点/.test(t)));
});
