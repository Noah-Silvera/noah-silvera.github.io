import { test, expect } from '@playwright/test';

// The email in the resume banner copies itself on click (no mailto: or tel: links; the site
// keeps contact details as plain text). A short status message confirms the copy.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('clicking the email copies it and says so', async ({ page }) => {
  await page.goto('/resume/');
  const email = page.locator('.contact button[data-copy^="noah."]');
  await expect(email).toHaveCount(1);
  await expect(email).toHaveText('noah.a.silvera@gmail.com');
  await email.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('noah.a.silvera@gmail.com');
  await expect(page.locator('[role="status"]')).toContainText(/copied/i);
});

test('the resume shows no phone number', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.locator('.contact button[data-kind="phone"]')).toHaveCount(0);
  await expect(page.locator('.contact')).not.toContainText(/\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/);
});

test('copy buttons are keyboard reachable and contact stays free of mailto and tel links', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.locator('.contact button[type="button"]')).toHaveCount(1);
  await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
});
