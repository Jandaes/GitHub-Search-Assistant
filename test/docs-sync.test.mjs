import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const doc = readFileSync(new URL('../docs/coverage.md', import.meta.url), 'utf8');

test('coverage doc lists every search type', () => {
  for (const label of ['仓库', '代码', 'Issues', 'Pull requests', '讨论', '用户', '提交', '话题', '软件包', 'Wiki', 'Gist', 'Marketplace']) {
    assert.ok(doc.includes(label), 'coverage.md mentions ' + label);
  }
});

test('coverage doc is in sync with recent qualifier additions', () => {
  for (const token of ['`filename:`', '`extension:`', '`user-review-requested:`', '`team-review-requested:`', '`review-involves:`', '`team-review-requested-user:`', '`has:status`', '`no:status`']) {
    assert.ok(doc.includes(token), 'coverage.md mentions ' + token);
  }
});
