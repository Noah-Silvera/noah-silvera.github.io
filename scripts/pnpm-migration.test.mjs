// resume-site installs with pnpm: committed pnpm-lock.yaml, no package-lock.json, pinned packageManager.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('pnpm-lock.yaml is committed and package-lock.json is gone', () => {
  assert.ok(existsSync(join(root, 'pnpm-lock.yaml')) && statSync(join(root, 'pnpm-lock.yaml')).size > 0);
  assert.ok(!existsSync(join(root, 'package-lock.json')));
});

test('packageManager pins pnpm 10.34.10', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.packageManager, 'pnpm@10.34.10');
});

test('README tells readers to install with pnpm', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  assert.match(readme, /pnpm install/);
  assert.doesNotMatch(readme, /(?<!p)npm install/);
});
