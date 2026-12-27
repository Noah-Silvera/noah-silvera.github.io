import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

// The host has no downloaded Playwright browsers; use the system chromium when it is installed.
const systemChromium = '/usr/bin/chromium-browser';
const executablePath = existsSync(systemChromium) ? systemChromium : undefined;

// The spec runs against the built site served by `astro preview`.
export default defineConfig({
  testDir: '.',
  timeout: 30_000,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4321', launchOptions: { executablePath } },
  webServer: {
    command: 'SITE_MODE=staging npm run build && npm run preview -- --ignore-lock --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321/',
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
