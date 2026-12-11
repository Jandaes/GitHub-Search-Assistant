import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANGELOG, compareVersions } from '../src/changelog.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const md = readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8');
const heads = [...md.matchAll(/^##\s+v(\d+\.\d+\.\d+)/gm)].map((m) => m[1]);

test('every version in src/changelog.js has a section in CHANGELOG.md', () => {
  for (const e of CHANGELOG) {
    const re = new RegExp('^##\\s+v' + e.version.replace(/\./g, '\\.') + '\\b', 'm');
    assert.match(md, re, `CHANGELOG.md 缺少 v${e.version} 小节（弹框“查看完整更新日志”指向它）`);
  }
});

test('CHANGELOG.md has no versions unknown to src/changelog.js', () => {
  const known = new Set(CHANGELOG.map((e) => e.version));
  for (const v of heads) assert.ok(known.has(v), `CHANGELOG.md 多出未知版本 ${v}`);
});

test('CHANGELOG.md is newest-first', () => {
  for (let i = 1; i < heads.length; i += 1) {
    assert.equal(compareVersions(heads[i - 1], heads[i]), 1, `${heads[i - 1]} 应排在 ${heads[i]} 之前`);
  }
});
