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


test('README shortcut table documents the main shortcuts', async () => {
  const { readFileSync } = await import('node:fs');
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const token of ['Ctrl/⌘+Shift+K', 'Shift+Enter', 'Ctrl/⌘+Enter', '摘要', '模板', '撤销']) {
    assert.ok(readme.includes(token), 'README mentions ' + token);
  }
});
