import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

/**
 * Browser tests. By default they start `vite preview` on port 4173 (run `npm run build` first).
 * To test the Docker container instead: E2E_BASE_URL=http://localhost:8080 npx playwright test
 * CHROME_PATH selects a browser binary; otherwise system Google Chrome is used when present,
 * else Playwright's own Chromium (`npx playwright install chromium`).
 */
const baseURL = process.env.E2E_BASE_URL || 'http://localhost:4173';
const executablePath = process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e-results.json' }]],
  use: {
    baseURL,
    viewport: { width: 1366, height: 900 },
    acceptDownloads: true,
    launchOptions: { executablePath, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] },
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 60_000 },
});
