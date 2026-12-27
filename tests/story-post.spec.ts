import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Step 4 of plan "OSS portfolio A": the context-packs story is the first post (state `mock`): spine beats,
// the diagram, and a marked slot for the owner's copy. Agents write no prose; depth rules of 2026-11-20 hold.

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const slug = 'one-idea-start-to-finish';

test('the context-packs story is a post listed on the home page, state mock', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`[data-testid="post-link"][href="/posts/${slug}/"]`)).toHaveCount(1);
  await page.goto('/status/');
  await expect(page.locator(`[data-testid="page-row"][data-route="/posts/${slug}/"][data-state="mock"]`)).toHaveCount(1);
});

test('the placeholder layout sample is gone', async ({ request }) => {
  expect((await request.get('/posts/layout-sample/')).status()).toBe(404);
});

test('post has spine beats in order, the diagram and the owner copy slot', async ({ page }) => {
  await page.goto(`/posts/${slug}/`);
  await expect(page.locator('article h1')).toContainText(/one idea/i);
  const beats = page.locator('[data-testid="story-beat"]');
  await expect(beats).toHaveCount(3);
  await expect(beats.first()).toContainText(/card review.*backtesting/i);
  await expect(beats.first()).toContainText(/tried .* before/i);
  await expect(beats.nth(1)).toContainText(/nesting/i);
  await expect(beats.last()).toContainText(/rollout/i);
  await expect(page.locator('svg[data-testid="story-diagram"] title')).toHaveText('One idea through the harness');
  await expect(page.locator('[data-testid="copy-slot"]')).toContainText('Slot');
});

test('post is high-level: no digits, file names or ADR numbers (2026-11-20 decision)', async ({ page }) => {
  await page.goto(`/posts/${slug}/`);
  const text = await page.locator('article').evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelector('.status')?.remove(); // the date line is metadata, not copy
    return c.innerText ?? c.textContent ?? '';
  });
  expect(text).not.toMatch(/\d/);
  expect(text).not.toMatch(/\.(mjs|sh|js|md)\b/);
});

test('post is not approved or live: no decisions_checked yet', () => {
  const src = readFileSync(join(root, 'src', 'content', 'posts', `${slug}.md`), 'utf8');
  expect(src).toMatch(/^state: mock$/m);
});
