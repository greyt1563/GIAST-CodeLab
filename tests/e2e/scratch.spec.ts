import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { LESSONS, watchErrors } from './helpers';

const lesson = LESSONS.find((l) => l.id === 'logic-bloom/week-07')!;

async function openWorkspace(page: Page) {
  await page.goto(lesson.path);
  await page.getByRole('button', { name: /Open the Scratch workspace/ }).click();
  const frame = page.frameLocator('iframe[title="Scratch 3 editor"]');
  await expect(page.getByRole('button', { name: 'Run (green flag)' })).toBeEnabled({ timeout: 90_000 });
  // wait until the initial load finished (toolbar buttons re-enabled)
  await expect(page.getByRole('button', { name: /Download \.sb3/ })).toBeEnabled({ timeout: 60_000 });
  return frame;
}

const vmInfo = (page: Page) =>
  page.frame({ url: /editor\.html/ })!.evaluate(() => {
    const vm = (window as unknown as { giastScratch: { vm: any } }).giastScratch.vm;
    const ts = vm.runtime.targets.filter((t: any) => t.isOriginal);
    return { names: ts.map((t: any) => t.getName()), x: ts[1]?.x, threads: vm.runtime.threads.length, vars: Object.values(vm.runtime.getTargetForStage().variables).map((v: any) => v.name) };
  });

test('Scratch workflow: starter, run/stop, autosave, restore, export, import, delete', async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const errors = watchErrors(page);
  await openWorkspace(page);
  await expect(page.locator('.scratch-message')).toContainText('starter project');
  const start = await vmInfo(page);
  expect(start.names.length).toBeGreaterThan(1);

  // Run and stop
  await page.getByRole('button', { name: 'Run (green flag)' }).click();
  await expect(page.getByTestId('save-status')).toContainText('Running', { timeout: 10_000 }).catch(() => undefined);
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect.poll(async () => (await vmInfo(page)).threads).toBe(0);

  // Make a change inside the editor: create a stage variable through the VM (fires PROJECT_CHANGED).
  // editor-host ignores change events for 0.8 s after a load while the GUI settles, so wait first.
  await page.waitForTimeout(1500);
  await page.frame({ url: /editor\.html/ })!.evaluate(() => {
    const vm = (window as unknown as { giastScratch: { vm: any } }).giastScratch.vm;
    vm.runtime.getTargetForStage().createVariable('giast-e2e-id', 'e2e score', '');
    vm.runtime.emitProjectChanged();
  });
  await expect(page.getByTestId('save-status')).toContainText('Saved in this browser', { timeout: 15_000 });

  // Reload → restored from IndexedDB
  await page.reload();
  await page.getByRole('button', { name: /Open the Scratch workspace/ }).click();
  await expect(page.locator('.scratch-message')).toContainText('Welcome back', { timeout: 90_000 });
  expect((await vmInfo(page)).vars).toContain('e2e score');

  // Export
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download \.sb3/ }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.sb3$/);
  const out = testInfo.outputPath('exported.sb3');
  await download.saveAs(out);
  const bytes = readFileSync(out);
  expect(bytes.subarray(0, 2).toString()).toBe('PK');

  // Invalid import shows a helpful error and changes nothing
  await page.getByTestId('sb3-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.getByRole('alert')).toContainText('ends in .sb3');
  await page.getByTestId('sb3-input').setInputFiles({ name: 'broken.sb3', mimeType: 'application/octet-stream', buffer: Buffer.from('not a zip') });
  await expect(page.getByRole('alert')).toContainText('not a ZIP');
  expect((await vmInfo(page)).vars).toContain('e2e score');

  // Valid import asks first; Cancel keeps the project
  const other = readFileSync(join(process.cwd(), 'public/assets/starters/lb-08-magician.sb3'));
  await page.getByTestId('sb3-input').setInputFiles({ name: 'magician.sb3', mimeType: 'application/octet-stream', buffer: other });
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
  expect((await vmInfo(page)).vars).toContain('e2e score');
  await page.getByTestId('sb3-input').setInputFiles({ name: 'magician.sb3', mimeType: 'application/octet-stream', buffer: other });
  await page.getByRole('alertdialog').getByRole('button', { name: 'Replace' }).click();
  await expect(page.locator('.scratch-message')).toContainText('was imported and saved');
  expect((await vmInfo(page)).vars).not.toContain('e2e score');

  // Re-import our exported file (round trip)
  await page.getByTestId('sb3-input').setInputFiles(out);
  await page.getByRole('alertdialog').getByRole('button', { name: 'Replace' }).click();
  await expect(page.locator('.scratch-message')).toContainText('was imported and saved');
  expect((await vmInfo(page)).vars).toContain('e2e score');

  // New project
  await page.getByRole('button', { name: /New project/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Start new' }).click();
  await expect(page.locator('.scratch-message')).toContainText('new, empty project');
  expect((await vmInfo(page)).vars).not.toContain('e2e score');

  // Delete saved copy → starter again, and after reload no "Welcome back"
  await page.getByRole('button', { name: /Delete saved copy/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.scratch-message')).toContainText('was deleted');
  await expect(page.getByTestId('save-status')).toContainText('Not saved yet');
  await page.reload();
  await page.getByRole('button', { name: /Open the Scratch workspace/ }).click();
  await expect(page.locator('.scratch-message')).toContainText('starter project', { timeout: 90_000 });

  // My Work: project appears after a save, and Clear all removes it
  await page.getByRole('button', { name: /Save now/ }).click();
  await expect(page.getByTestId('save-status')).toContainText('Saved in this browser');
  await page.goto('/my-work');
  await expect(page.getByText(lesson.title).first()).toBeVisible();
  await page.getByTestId('delete-all-start').click();
  await page.getByTestId('delete-all-continue').click();
  await page.getByRole('alertdialog').getByRole('button', { name: /yes, delete everything/i }).click();
  await expect(page.getByText(/no saved (scratch )?projects|nothing saved|no projects/i).first()).toBeVisible();

  expect(errors.filter((e) => !/favicon/.test(e))).toEqual([]);
});

test('Scratch Lab: opens from the header, saves its own project and leaves lesson projects alone', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Scratch Lab' }).click();
  await expect(page).toHaveURL(/\/scratch-lab$/);
  await expect(page.getByRole('button', { name: /Download \.sb3/ })).toBeEnabled({ timeout: 90_000 });
  await expect(page.locator('.scratch-message')).toContainText('new Scratch project is ready');
  await expect(page.getByRole('button', { name: /Reset to starter/ })).toHaveCount(0);

  await page.waitForTimeout(1500); // editor-host ignores change events just after a load
  await page.frame({ url: /editor\.html/ })!.evaluate(() => {
    const vm = (window as unknown as { giastScratch: { vm: any } }).giastScratch.vm;
    vm.runtime.getTargetForStage().createVariable('giast-lab-id', 'lab score', '');
    vm.runtime.emitProjectChanged();
  });
  await expect(page.getByTestId('save-status')).toContainText('Saved in this browser', { timeout: 15_000 });
  await page.reload();
  await expect(page.locator('.scratch-message')).toContainText('Welcome back', { timeout: 90_000 });
  expect((await vmInfo(page)).vars).toContain('lab score');

  // The Week 7 lesson still opens its own starter project.
  await openWorkspace(page);
  await expect(page.locator('.scratch-message')).toContainText('starter project');
  expect((await vmInfo(page)).vars).not.toContain('lab score');

  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Scratch Lab project' }).click();
  await expect(page).toHaveURL(/\/scratch-lab$/);
  expect(errors).toEqual([]);
});

test('every starter project loads in the real Scratch VM, runs and re-exports', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = watchErrors(page);
  await page.goto('/scratch/editor.html');
  await page.waitForFunction(() => (window as any).giastScratch?.vm.runtime.targets.length > 0, null, { timeout: 90_000 });
  const starters = [...new Set(LESSONS.map((l) => l.starter).filter(Boolean))] as string[];
  expect(starters.length).toBeGreaterThanOrEqual(40);
  for (const f of starters) {
    const b64 = readFileSync(join(process.cwd(), 'public/assets/starters', f)).toString('base64');
    const res = await page.evaluate(async (data) => {
      const vm = (window as any).giastScratch.vm;
      const bin = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      try { await vm.loadProject(bin.buffer); } catch (e) { return { err: String(e) }; }
      vm.greenFlag();
      await new Promise((r) => setTimeout(r, 400));
      vm.stopAll();
      const sb3 = await vm.saveProjectSb3();
      return { targets: vm.runtime.targets.filter((t: any) => t.isOriginal).length, size: sb3.size };
    }, b64);
    expect(res, f).not.toHaveProperty('err');
    expect(res.targets, f).toBeGreaterThan(1);
    expect(res.size, f).toBeGreaterThan(100);
  }
  expect(errors).toEqual([]);
});
