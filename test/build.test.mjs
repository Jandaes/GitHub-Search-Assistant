import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const pkg = JSON.parse(read('../package.json'));
const root = read('../github-search-assistant.user.js');

test('built userscript version matches package.json', () => {
  assert.match(root, new RegExp('// @version\\s+' + pkg.version.replace(/\./g, '\\.') + '\\b'));
  assert.match(root, new RegExp("const APP_VERSION = [\"']" + pkg.version.replace(/\./g, '\\.') + "[\"']"));
});

test('bundle has no leftover module syntax', () => {
  const offenders = root.split('\n').filter((line) => /^\s*export\s/.test(line) || /^\s*import\s+[^;]*from\s+['"]/.test(line));
  assert.deepEqual(offenders, []);
});

test('dist copy matches the root userscript', () => {
  assert.equal(read('../dist/github-search-assistant.user.js'), root);
});
