import { test, expect } from '@playwright/test';

// Step 5 of plan "OSS portfolio A": the About page is a marked slot for the owner's paragraph plus a contact list
// (email as plain text, never a mailto link; GitHub and LinkedIn) and a CV section. Agents write no copy.

test('about page has the paragraph slot, contact list and CV section', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator('[data-testid="about-slot"]')).toHaveCount(1);
  const contact = page.locator('[data-testid="contact"]');
  await expect(contact.locator('[data-testid="contact-email"]')).toHaveCount(1);
  await expect(contact.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(contact.locator('a[href="https://github.com/Noah-Silvera"]')).toHaveCount(1);
  await expect(contact.locator('[data-testid="contact-linkedin"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="cv"]')).toHaveCount(1);
});

test('no broken CV link: any CV href points at a file that is served', async ({ page, request }) => {
  await page.goto('/about/');
  await expect(page.locator('[data-testid="cv"]')).toHaveCount(1);
  const hrefs = await page.locator('[data-testid="cv"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  for (const h of hrefs) expect((await request.get(h!)).status(), h!).toBe(200);
});
