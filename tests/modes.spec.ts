import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = join(root, 'tests', 'fixtures');

function build(mode: 'public' | 'staging', pagesDir?: string) {
  const out = mkdtempSync(join(tmpdir(), `resume-${mode}-`));
  execFileSync('npx', ['astro', 'build', '--outDir', out], {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, SITE_MODE: mode, ...(pagesDir ? { PORTFOLIO_PAGES_DIR: pagesDir } : {}) },
  });
  return out;
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

test.describe.configure({ timeout: 120_000 });

test('public build with no `state: live` page emits no pages', () => {
  const out = build('public', join(fixtures, 'none-live'));
  expect(htmlFiles(out)).toEqual([]);
});

test('public build emits only the live page, never /status', () => {
  const out = build('public', join(fixtures, 'one-live'));
  const files = htmlFiles(out).map((f) => f.slice(out.length));
  expect(files).toEqual(['/index.html']);
});

test('staging build emits every page and a /status page listing each with its state', () => {
  const out = build('staging', join(fixtures, 'one-live'));
  for (const p of ['index.html', 'about/index.html', 'projects/index.html', 'status/index.html']) {
    expect(existsSync(join(out, p)), p).toBe(true);
  }
  const status = readFileSync(join(out, 'status', 'index.html'), 'utf8');
  for (const [route, state] of [['/', 'live'], ['/about/', 'mock'], ['/projects/', 'mock']]) {
    expect(status).toMatch(new RegExp(`data-testid="page-row"[^>]*data-route="${route}"[^>]*data-state="${state}"`));
  }
});

test('an unknown state value fails the build (frontmatter schema)', () => {
  expect(() => build('staging', join(fixtures, 'bad-state'))).toThrow();
});

test('the domain root redirects to the resume while the home page is not live', () => {
  const index = join(build('public', join(fixtures, 'resume-live')), 'index.html');
  expect(existsSync(index)).toBe(true);
  const html = readFileSync(index, 'utf8');
  expect(html).toContain('<meta http-equiv="refresh" content="0; url=/resume/">');
  expect(html).toContain('<link rel="canonical" href="https://noahsilvera.com/resume/">');
});

test('a live home page is served as itself, not as a redirect', () => {
  const index = join(build('public', join(fixtures, 'one-live')), 'index.html');
  expect(readFileSync(index, 'utf8')).not.toContain('http-equiv="refresh"');
});
