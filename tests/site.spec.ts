import { test, expect } from '@playwright/test';

test('unknown path serves the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('404');
});

test('robots.txt disallows crawling while the site is private', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.ok()).toBeTruthy();
  expect(await res.text()).toMatch(/Disallow:\s*\/\s*$/m);
});
