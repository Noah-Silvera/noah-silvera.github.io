import { test, expect } from '@playwright/test';

// /server-map/ is the self-hosted server diagram, and the resume's "simplified map of the server" links to it.

test('server map page draws the diagram', async ({ page }) => {
  await page.goto('/server-map/');
  await expect(page.locator('h1')).toHaveText('Self-hosted simplified map');
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toHaveCount(1);
  await expect(page.locator('#map .n')).toHaveCount(27);
  await expect(page.locator('#map .e')).toHaveCount(28);
});

test('tapping a box highlights its connections', async ({ page }) => {
  await page.goto('/server-map/');
  await page.locator('#map .n[data-id="workflow"]').click();
  await expect(page.locator('#map')).toHaveClass(/focus/);
  await expect(page.locator('#map .n.sel')).toHaveAttribute('data-id', 'workflow');
});

test('the resume links to the server map once, and "a hosted server" is plain text', async ({ page }) => {
  await page.goto('/resume/');
  const link = page.locator('a[href="/server-map/"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveText('simplified map of the server');
  await expect(page.locator('li', { hasText: 'open source systems on a hosted server to replace' })).toHaveCount(1);
});

test('the open source systems bullet ends with a link to the simplified map', async ({ page }) => {
  await page.goto('/resume/');
  const bullet = page.locator('li', { hasText: 'Incorporated and customized open source systems' });
  await expect(bullet).toHaveText(/home management applications \(simplified map of the server\)\.$/);
  await bullet.getByRole('link', { name: 'simplified map of the server' }).click();
  await expect(page.locator('h1')).toHaveText('Self-hosted simplified map');
});
