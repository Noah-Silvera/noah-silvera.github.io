import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Step 3 of plan "OSS portfolio A": the site is a blog. Home lists posts from the `posts` collection, each post has
// a page, /projects is a plain list of one-line repo links, /about exists; landing, CV and harness routes do not build.

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fx = join(root, 'tests', 'fixtures', 'blog-live');
const posts = readdirSync(join(root, 'src', 'content', 'posts')).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));

test('home page lists every post and links to its page', async ({ page }) => {
  expect(posts.length).toBeGreaterThanOrEqual(1);
  await page.goto('/');
  const links = page.locator('[data-testid="post-link"]');
  await expect(links).toHaveCount(posts.length);
  for (const slug of posts) await expect(page.locator(`[data-testid="post-link"][href="/posts/${slug}/"]`)).toHaveCount(1);
  await expect(page.locator('nav a[href="/about/"]')).toBeVisible();
  await expect(page.locator('nav a[href="/projects/"]')).toBeVisible();
  await expect(page.locator('nav a[href="/cv/"]')).toHaveCount(0);
});

test('each post has its own page', async ({ page }) => {
  for (const slug of posts) {
    const res = await page.goto(`/posts/${slug}/`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('article h1')).toBeVisible();
  }
});

test('projects is a plain list of one-line repo links', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('[data-testid="project-card"]')).toHaveCount(0);
  const items = page.locator('ul[data-testid="project-list"] > li');
  expect(await items.count()).toBeGreaterThanOrEqual(1);
});

test('about page renders', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator('h1')).toBeVisible();
});

test('landing, CV, harness hub and harness component routes no longer build', async ({ request }) => {
  for (const p of ['/cv/', '/harness/', '/harness/story/', '/harness/lessons/', '/harness/guards/', '/harness/planner/']) {
    expect((await request.get(p)).status(), p).toBe(404);
  }
});

test('status page still lists pages with their state', async ({ page }) => {
  await page.goto('/status/');
  await expect(page.locator('[data-testid="page-row"][data-route="/about/"]')).toHaveCount(1);
});

test.describe('public build', () => {
  test.describe.configure({ timeout: 120_000 });
  const out = () => {
    const dir = mkdtempSync(join(tmpdir(), 'blog-public-'));
    execFileSync('npx', ['astro', 'build', '--outDir', dir], {
      cwd: root,
      stdio: 'pipe',
      env: {
        ...process.env,
        SITE_MODE: 'public',
        PORTFOLIO_PAGES_DIR: join(fx, 'pages'),
        PORTFOLIO_POSTS_DIR: join(fx, 'posts'),
        PORTFOLIO_PROJECTS_DIR: join(fx, 'projects'),
      },
    });
    return dir;
  };

  test('lists only live posts and only public repos', () => {
    const dir = out();
    const home = readFileSync(join(dir, 'index.html'), 'utf8');
    expect(home).toContain('A live post');
    expect(home).not.toContain('A mock post');
    expect(existsSync(join(dir, 'posts', 'live-post', 'index.html'))).toBe(true);
    expect(existsSync(join(dir, 'posts', 'mock-post', 'index.html'))).toBe(false);
    const projects = readFileSync(join(dir, 'projects', 'index.html'), 'utf8');
    expect(projects).toContain('https://github.com/example/open-tool');
    expect(projects).not.toContain('closed-tool');
    expect(existsSync(join(dir, 'status', 'index.html'))).toBe(false);
  });
});
