import { test, expect } from '@playwright/test';

// /server-map/ is the self-hosted server diagram, and the resume's "a hosted server" links to it.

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

test('resume links "a hosted server" to the server map', async ({ page }) => {
  await page.goto('/resume/');
  const link = page.locator('a', { hasText: 'a hosted server' });
  await expect(link).toHaveAttribute('href', '/server-map/');
});

test('the open source systems bullet ends with a link to the simplified map', async ({ page }) => {
  await page.goto('/resume/');
  const bullet = page.locator('li', { hasText: 'Incorporated and customized open source systems' });
  await expect(bullet).toHaveText(/home management applications \(simplified map of the server\)\.$/);
  await bullet.getByRole('link', { name: 'simplified map of the server' }).click();
  await expect(page.locator('h1')).toHaveText('Self-hosted simplified map');
});
