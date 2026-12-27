import { test, expect } from '@playwright/test';

// Red spec: /resume/ renders src/lib/resume-body.html in a plain serif layout; the build writes dist/resume.pdf.

test('resume page renders headings, name and key text', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Noah Silvera');
  const h2s = (await page.locator('h2').allTextContents()).map((t) => t.trim());
  for (const h of ['Work Experience', 'Strengths', 'Open Source and Personal Projects', 'Volunteering', 'Education', 'Interests']) {
    expect(h2s, h).toContain(h);
  }
  const body = await page.locator('body').innerText();
  expect(body).toContain('Super Good Software');
  expect(body).toContain('Framework');
});

test('contact line has plain-text email, no mailto/tel, and a GitHub link', async ({ page }) => {
  await page.goto('/resume/');
  const contact = page.locator('.contact');
  await expect(contact).toHaveCount(1);
  await expect(contact).toContainText(/[^\s@]+@[^\s@]+\.[^\s@]+/);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(contact.locator('a[href="https://github.com/Noah-Silvera"]')).toHaveCount(1);
});

test('resume page is noindex', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.locator('h2', { hasText: 'Work Experience' })).toHaveCount(1);
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toHaveCount(1);
});

test('mobile: no horizontal scroll and readable font size', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/resume/');
  await expect(page.locator('h2', { hasText: 'Work Experience' })).toHaveCount(1);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(390);
  const fontSize = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(16);
});

test('one PDF download link and /resume.pdf is a real PDF', async ({ page, request }) => {
  await page.goto('/resume/');
  const link = page.locator('a[data-testid="resume-pdf"][href="/resume.pdf"][download]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveText('Download');
  // The saved file is named after her, whatever the served path is called.
  await expect(link).toHaveAttribute('download', 'NoahSilveraResume.pdf');
  const res = await request.get('/resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
  const buf = await res.body();
  expect(buf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  expect(buf.length).toBeGreaterThan(10000);
});

test('mobile: the download button stays in the top right corner', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/resume/');
    const button = (await page.getByTestId('resume-pdf').boundingBox())!;
    const name = (await page.locator('.top h1').boundingBox())!;
    // Flush with the banner's 16px gutter, and level with the name rather than wrapped under it.
    expect(width - (button.x + button.width), `right gap at ${width}`).toBeLessThanOrEqual(17);
    expect(button.y, `top at ${width}`).toBeLessThan(name.y + name.height / 2);
    expect(button.x, `clear of the name at ${width}`).toBeGreaterThanOrEqual(name.x + name.width);
  }
});

test('mobile: the download button sits clear of the GitHub icon', async ({ page }) => {
  for (const width of [320, 390, 430, 700]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/resume/');
    const button = (await page.getByTestId('resume-pdf').boundingBox())!;
    const icon = (await page.locator('.contact a.gh').boundingBox())!;
    // Measured on the link, not the glyph, so the tap targets stay apart too.
    expect(icon.y - (button.y + button.height), `gap at ${width}`).toBeGreaterThanOrEqual(8);
  }
});

test('external links carry rel noopener', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.locator('h1')).toHaveCount(1);
  const rels = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => a.getAttribute('rel') ?? ''));
  expect(rels.length).toBeGreaterThan(0);
  for (const r of rels) expect(r).toContain('noopener');
});

test('staging /status/ lists the resume route', async ({ page }) => {
  await page.goto('/status/');
  await expect(page.locator('body')).toContainText('/resume/');
});

test('PDF links to the site itself are absolute, not file paths', async ({ request }) => {
  const pdf = (await (await request.get('/resume.pdf')).body()).toString('latin1');
  expect(pdf).toContain('https://noahsilvera.com/server-map/');
  expect(pdf).not.toContain('file:///');
});

test('the cycle touring link opens the public blog, not the Blogger dashboard', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.getByRole('link', { name: 'including across Canada' })).toHaveAttribute('href', 'https://canada-bike-trip-noah-silvera.blogspot.com/');
  await expect(page.locator('a[href*="www.blogger.com"]')).toHaveCount(0);
});
