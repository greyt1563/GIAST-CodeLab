import { writeFileSync, mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/** Measures Python Lab first load (cold cache) and warm restart; writes test-results/python-load.json. */
test('Python Lab first-load and restart time', async ({ page, browserName }) => {
  const bytes: Record<string, number> = {};
  page.on('response', async (r) => {
    if (r.url().includes('/pyodide/') || r.url().includes('/assets/')) {
      const len = Number(r.headers()['content-length'] ?? 0) || (await r.body().catch(() => Buffer.alloc(0))).length;
      bytes[new URL(r.url()).pathname] = len;
    }
  });
  const t0 = Date.now();
  await page.goto('/python-lab');
  await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 120_000 });
  const coldMs = Date.now() - t0;
  const t1 = Date.now();
  await page.getByRole('button', { name: 'Restart Python' }).click();
  await expect(page.getByTestId('py-console')).toContainText('Python restarted', { timeout: 60_000 });
  const restartMs = Date.now() - t1;
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  const result = { browserName, baseURL: page.url(), coldMs, restartMs, transferredBytesPythonPage: total, files: bytes };
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/python-load.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ coldMs, restartMs, total }));
  expect(coldMs).toBeLessThan(120_000);
});
