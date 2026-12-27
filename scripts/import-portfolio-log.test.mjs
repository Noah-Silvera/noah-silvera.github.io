// Spec: import-portfolio-log copies only `status: approved` portfolio-log entries into the
// projects content collection, and refuses any entry that trips the privacy scrub.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'import-portfolio-log.mjs');

function entry({ status = 'approved', title = 'Plan store port', extra = '' } = {}) {
  return `---
title: ${title}
kind: port
from: markdown plan tree
to: Beads plan store
started: 2026-10-12
ended: ongoing
status: ${status}
sub_plan: A
plans: x
sources: y
---

#### Problem
- The markdown plan tree hit merge conflicts.${extra}

#### What we built
- A Beads-backed store.
`;
}

function run(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'portlog-'));
  const src = path.join(root, 'log');
  const out = path.join(root, 'projects');
  fs.mkdirSync(src);
  fs.mkdirSync(out);
  for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(src, n), c);
  const r = spawnSync('/usr/bin/node', [SCRIPT, '--src', src, '--out', out], { encoding: 'utf8', timeout: 20000 });
  return { ...r, out, outFiles: fs.readdirSync(out) };
}

test('copies an approved entry as a staged project with the collection schema', () => {
  const r = run({ '2026-11-plan-store.md': entry() });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.outFiles, ['2026-11-plan-store.md']);
  const body = fs.readFileSync(path.join(r.out, '2026-11-plan-store.md'), 'utf8');
  assert.match(body, /^title: "Plan store port"$/m);
  assert.match(body, /^summary: ".+"$/m);
  assert.match(body, /^order: \d+$/m);
  assert.match(body, /^status: "staged"$/m);
  assert.match(body, /#### What we built/);
});

test('skips draft and owner-reviewed entries', () => {
  const r = run({
    'a.md': entry({ status: 'draft' }),
    'b.md': entry({ status: 'owner-reviewed' }),
    'c.md': entry({ status: 'approved' }),
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.outFiles, ['c.md']);
});

for (const [name, leak] of [
  ['a home path', '/home/claude-agent/servers'],
  ['a host name', 'board.wheneverbaby.ca'],
  ['a token', 'sk-ant-abcdefghijklmnopqrstuvwx'],
  ['a personal name', 'Noah Silvera'],
]) {
  test(`fails the import on ${name} and writes nothing`, () => {
    const r = run({ 'ok.md': entry(), 'bad.md': entry({ extra: `\n- leaked ${leak}` }) });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /bad\.md/);
    assert.deepEqual(r.outFiles, []);
  });
}

test('a privacy hit in a draft entry does not fail the import', () => {
  const r = run({ 'd.md': entry({ status: 'draft', extra: '\n- /home/claude-agent/x' }) });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.outFiles, []);
});
