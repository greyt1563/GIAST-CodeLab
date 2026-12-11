import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

/**
 * The learning-experience update in a real browser: child-first lesson, finishing
 * a lesson and keeping it after a reload, Run This into Python Lab, the Python Lab
 * examples, Web Lab and Scratch loading states, Download All My Work, and the
 * layout at eight screen sizes.
 */
const SHOTS = join(process.cwd(), 'docs/test-reports/learning-experience/screenshots');
mkdirSync(SHOTS, { recursive: true });

test('finish a lesson: Completed ✓ stays after reload and shows on the module and home pages', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/logic-bloom/modules/code-explorers/week-02');
  await expect(page.locator('#teachers')).not.toHaveAttribute('open', '');
  const finish = page.getByTestId('finish-button');
  await expect(finish).toHaveText(/I Finished This Lesson/);
  await finish.click();
  await expect(finish).toHaveText('Completed ✓');
  await page.reload();
  await expect(page.getByTestId('finish-button')).toHaveText('Completed ✓');
  await expect(page.getByTestId('lesson-status')).toContainText('✓ Completed');
  await page.goto('/courses/logic-bloom/modules/code-explorers');
  await expect(page.getByTestId('progress-bar').first()).toContainText('1 of 6 lessons complete');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Continue learning' })).toBeVisible();
  await expect(page.getByTestId('rewards')).toContainText('1 lesson finished');
  expect(errors).toEqual([]);
});

test('Run This puts a lesson example into the Python Lab on the page and runs it', async ({ page }) => {
  await page.goto('/courses/foundation/modules/grade-1-digital-explorer/week-05');
  await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 90_000 });
  await page.locator('#examples').getByRole('button', { name: /Run This/ }).first().click();
  const dialog = page.getByRole('alertdialog');
  if (await dialog.isVisible().catch(() => false)) await dialog.getByRole('button', { name: /Replace and run/ }).click();
  await expect.poll(() => page.getByTestId('py-console').innerText(), { timeout: 30_000 }).toMatch(/Hello, I am a coder!/);
  // The child view of Week 5 never sends learners to Google Colab.
  await expect(page.locator('.lesson-section').filter({ hasText: /Colab/ })).toHaveCount(0);
});

test('Python Lab: examples above the editor, a second Run button and line wrapping', async ({ page }) => {
  await page.goto('/python-lab');
  const examples = page.locator('.lab-examples');
  const editor = page.locator('.py-editor');
  await expect(examples).toBeVisible();
  await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 90_000 });
  expect((await examples.boundingBox())!.y).toBeLessThan((await editor.boundingBox())!.y);
  await page.getByTestId('lab-example-times-table').click();
  const dialog = page.getByRole('alertdialog');
  if (await dialog.isVisible().catch(() => false)) await dialog.getByRole('button', { name: /Replace and run/ }).click();
  // The example asks which times table; answer it like a learner would.
  await expect(page.getByTestId('py-input')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('py-input').fill('7');
  await page.getByTestId('py-input').press('Enter');
  await expect.poll(() => page.getByTestId('py-console').innerText(), { timeout: 30_000 }).toMatch(/7 x 10 = 70|7 × 10 = 70|70/);
  await expect(page.getByTestId('py-run-bottom')).toBeVisible();
  await expect(page.locator('.py-editor .cm-lineWrapping')).toHaveCount(1);
});

test('Web Lab shows a loading state, then the preview; a second Run button sits under the console', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/web-lab');
  await expect(page.getByTestId('web-lab')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('web-preview-loading')).toHaveCount(0, { timeout: 20_000 });
  await expect(page.getByTestId('web-run-bottom')).toBeVisible();
  await expect(page.locator('.web-lab .cm-lineWrapping').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('Scratch shows a loading state that clears when the editor is ready', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/courses/logic-bloom/modules/digital-storytellers/week-07');
  await page.getByRole('button', { name: /Open the Scratch workspace/ }).click();
  await expect(page.getByTestId('scratch-loading')).toBeVisible();
  await expect(page.getByTestId('scratch-loading')).toHaveCount(0, { timeout: 150_000 });
  await expect(page.locator('.scratch-frame')).not.toHaveClass(/not-ready/);
});

test('My Work: Download All My Work gives a valid ZIP with a manifest', async ({ page }) => {
  await page.goto('/python-lab');
  await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 90_000 });
  const editor = page.locator('.py-editor .cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText('print("backup me")\n');
  await expect(page.getByTestId('py-save')).toHaveText(/Saved in this browser/, { timeout: 10_000 });
  await page.goto('/my-work');
  await expect(page.getByTestId('save-warning')).toHaveCount(1);
  await expect(page.getByTestId('tab-python')).toContainText('Python (1)');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-all').click()]);
  expect(download.suggestedFilename()).toMatch(/^giast-codelab-my-work-\d{4}-\d\d-\d\d\.zip$/);
  const path = await download.path();
  const zip = await JSZip.loadAsync(readFileSync(path));
  const manifest = JSON.parse(await zip.file('manifest.json')!.async('string'));
  expect(manifest.format).toBe('giast-codelab-backup');
  expect(manifest.counts.python).toBe(1);
  expect(zip.file(manifest.items[0].path)).toBeTruthy();
  expect(zip.file('data/progress.json')).toBeTruthy();
  // Delete everything is not on the page until asked for, and then needs two steps.
  await expect(page.getByRole('button', { name: /Yes, delete everything/ })).toHaveCount(0);
});

const VIEWPORTS = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
] as const;

for (const [w, h] of VIEWPORTS) {
  test(`layout at ${w}×${h}: no sideways scrolling, usable menu, On this page bar below the header`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    await page.goto('/');
    expect(await fits()).toBe(true);
    const menu = page.locator('#menu-button');
    if (w < 900) {
      await expect(menu).toBeVisible();
      await expect(page.locator('#main-nav')).toBeHidden();
      await menu.click();
      await expect(page.locator('#main-nav')).toBeVisible();
      const box = (await page.locator('#main-nav a').first().boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      await page.screenshot({ path: join(SHOTS, `home-menu-${w}x${h}.png`) });
      await page.keyboard.press('Escape');
    } else {
      await expect(menu).toBeHidden();
      await expect(page.locator('#main-nav')).toBeVisible();
    }
    await page.screenshot({ path: join(SHOTS, `home-${w}x${h}.png`) });

    await page.goto('/courses/foundation/modules/grade-1-digital-explorer/week-03');
    expect(await fits()).toBe(true);
    await page.locator('#try').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    const header = (await page.locator('.site-header').boundingBox())!;
    const toc = (await page.locator('.lesson-toc').boundingBox())!;
    expect(toc.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    // Buttons in the lesson are at least 44 px tall.
    const small = await page.$$eval('.lesson-section button:not([disabled])', (bs) => bs.filter((b) => (b as HTMLElement).offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent));
    expect(small).toEqual([]);
    await page.screenshot({ path: join(SHOTS, `lesson-${w}x${h}.png`) });

    await page.goto('/my-work');
    expect(await fits()).toBe(true);
    await page.screenshot({ path: join(SHOTS, `my-work-${w}x${h}.png`) });
  });
}
