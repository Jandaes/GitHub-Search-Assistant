#!/usr/bin/env node
// One-command release: bump version -> rebuild -> print the publish checklist.
// Usage: node release.mjs [patch|minor|major|x.y.z]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const pkgPath = resolve(root, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const arg = process.argv[2] || 'patch';
const parts = String(pkg.version).split('.').map((n) => parseInt(n, 10) || 0);

let next;
if (/^\d+\.\d+\.\d+$/.test(arg)) next = arg;
else if (arg === 'major') next = `${parts[0] + 1}.0.0`;
else if (arg === 'minor') next = `${parts[0]}.${parts[1] + 1}.0`;
else if (arg === 'patch') next = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
else { console.error('用法: node release.mjs [patch|minor|major|x.y.z]'); process.exit(1); }

const changelog = readFileSync(resolve(root, 'src', 'changelog.js'), 'utf8');
if (!new RegExp(`version:\\s*['"]${next}['"]`).test(changelog)) {
  console.error(`\n⚠ src/changelog.js 还没有 v${next} 的条目。请先在 CHANGELOG 顶部添加：`);
  console.error(`  { version: '${next}', date: '${new Date().toISOString().slice(0, 10)}', highlights: ['本次更新…'] },\n`);
  console.error('然后重新运行 npm run release。');
  process.exit(2);
}

pkg.version = next;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log('version ->', next);

execFileSync(process.execPath, [resolve(root, 'build.mjs')], { stdio: 'inherit' });

console.log('\n✅ 已构建。接下来发布：');
console.log(`  1) git add -A && git commit -m "release: v${next}"`);
console.log(`  2) git tag v${next} && git push origin main --tags   # GitHub Actions 自动构建并创建 Release`);
console.log(`  3) 同步到 Greasy Fork：打开脚本页面「更新脚本」，粘贴/上传 github-search-assistant.user.js 并保存`);
console.log(`     https://greasyfork.org/zh-CN/scripts/607419`);
console.log(`  4) Tampermonkey 用户会在下次检查（默认 24h，可设为自动）收到 v${next}`);
