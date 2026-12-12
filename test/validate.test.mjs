import test from 'node:test';
import assert from 'node:assert/strict';
import { findConflicts, findQueryWarnings, findSyntaxWarnings } from '../src/validate.js';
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
