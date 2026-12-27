// Renders <dir>/resume/index.html to <dir>/resume.pdf with print CSS; skips when the page was pruned.
import { chromium } from '@playwright/test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = resolve(process.argv[2] ?? 'dist');
const html = join(dir, 'resume', 'index.html');
if (!existsSync(html)) {
  console.log('no resume page, skipping');
  process.exit(0);
}

const systemChromium = '/usr/bin/chromium-browser';
const executablePath = existsSync(systemChromium) ? systemChromium : undefined;
const out = join(dir, 'resume.pdf');

const browser = await chromium.launch({ executablePath });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(html).href);
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: false });
} finally {
  await browser.close();
}

if (!existsSync(out) || readFileSync(out).subarray(0, 5).toString('latin1') !== '%PDF-') {
  console.error(`resume.pdf missing or not a PDF: ${out}`);
  process.exit(1);
}
console.log(`wrote ${out} (${statSync(out).size} bytes)`);
