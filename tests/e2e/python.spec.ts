import { expect, test, type Page } from '@playwright/test';
import { watchErrors } from './helpers';

/**
 * Python Lab in a real browser: Pyodide in a Web Worker, the browser turtle,
 * timeout/Stop/Reset, autosave and .py import/export. Run against the
 * production build (vite preview) or a deployment (E2E_BASE_URL).
 */

const READY = 90_000;
/** Any lesson with a Python Lab of its own; the /python-lab page is a notebook (notebook.spec.ts). */
const LESSON = '/courses/young-innovators/modules/visual-python/week-58';

async function waitReady(page: Page) {
  await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: READY });
}

async function setCode(page: Page, code: string) {
  const editor = page.locator('.py-editor .cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  // insertText avoids the editor's auto-indent and bracket closing, so the code arrives exactly.
  await page.keyboard.insertText(code);
}

async function run(page: Page) {
  const runs = Number((await page.locator('.py-workspace').getAttribute('data-runs')) ?? '0');
  await page.getByRole('button', { name: '▶ Run' }).click();
  await expect(page.locator('.py-workspace')).toHaveAttribute('data-runs', String(runs + 1));
  await expect(page.locator('.py-workspace')).not.toHaveAttribute('data-status', 'running', { timeout: 20_000 });
}

const consoleText = (page: Page) => page.getByTestId('py-console').innerText();

test.describe('Python Lab', () => {
  test('runs real Python and draws with turtle; no student code leaves the browser', async ({ page }) => {
    const errors = watchErrors(page);
    const requests: { url: string; method: string; body: string | null }[] = [];
    page.on('request', (r) => requests.push({ url: r.url(), method: r.method(), body: r.postData() }));
    await page.goto(LESSON);
    await expect(page.getByRole('heading', { name: /Code it in Python Lab/ })).toBeVisible();
    await waitReady(page);
    await setCode(page, 'import turtle\nprint("Hello, GIAST!")\nt = turtle.Turtle()\nfor i in range(4):\n    t.forward(100)\n    t.right(90)\nprint(t.position())\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('Hello, GIAST!');
    expect(await consoleText(page)).toContain('(0.00,0.00)');
    await expect(page.getByTestId('turtle-info')).toHaveAttribute('data-items', '4');
    // Python ran locally: every request is same-origin and none is a POST carrying code.
    const origin = new URL(page.url()).origin;
    expect(requests.filter((r) => !r.url.startsWith(origin) && !r.url.startsWith('data:') && !r.url.startsWith('blob:'))).toEqual([]);
    expect(requests.filter((r) => r.method !== 'GET')).toEqual([]);
    expect(requests.some((r) => r.url.includes('/pyodide/') && r.url.endsWith('pyodide.asm.wasm'))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('shows tracebacks with line numbers and child-friendly help', async ({ page }) => {
    await page.goto(LESSON);
    await waitReady(page);
    for (const [code, type, help] of [
      ['x = 1\nprint(y)\n', /NameError: name 'y' is not defined/, /does not know the name "y" on line 2/],
      ['for i in range(3)\n    print(i)\n', /SyntaxError/, /colon/],
      ['def f():\nprint(1)\n', /IndentationError/, /4 spaces/],
      ['def draw(size):\n    pass\ndraw()\n', /TypeError/, /draw\(50\)/],
    ] as const) {
      await setCode(page, code);
      await run(page);
      await expect.poll(() => consoleText(page)).toMatch(type);
      expect(await consoleText(page)).toMatch(help);
      expect(await consoleText(page)).toMatch(/line \d/);
    }
    await expect(page.locator('.cm-error-line')).toHaveCount(1);
  });

  test('timeout stops an infinite loop, then a fresh Python works (recovery)', async ({ page }) => {
    await page.goto(LESSON);
    await waitReady(page);
    await setCode(page, 'while True:\n    pass\n');
    const started = Date.now();
    await run(page);
    await expect.poll(() => consoleText(page)).toMatch(/more than 5 seconds/);
    expect(Date.now() - started).toBeGreaterThanOrEqual(4_500);
    await waitReady(page);
    await setCode(page, 'print(6 * 7)\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('42');
  });

  test('Stop ends a running program immediately; output floods are cut', async ({ page }) => {
    await page.goto(LESSON);
    await waitReady(page);
    await setCode(page, 'import time\nwhile True:\n    time.sleep(0.01)\n');
    await page.getByRole('button', { name: '▶ Run' }).click();
    await expect(page.locator('.py-workspace')).toHaveAttribute('data-status', 'running');
    await page.waitForTimeout(500);
    // A second Stop sits under the Output; use the toolbar one.
    await page.getByRole('toolbar', { name: 'Python Lab controls' }).getByRole('button', { name: '■ Stop' }).click();
    await expect.poll(() => consoleText(page)).toMatch(/You stopped the program/);
    await waitReady(page);
    await setCode(page, 'for i in range(10**6):\n    print("flood", i)\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toMatch(/printed too much/);
    expect((await consoleText(page)).length).toBeLessThan(70_000);
  });

  test('autosaves, restores after reload, resets to starter, exports and imports .py', async ({ page }, testInfo) => {
    await page.goto(LESSON);
    await waitReady(page);
    await setCode(page, 'print("saved code 123")\n');
    await expect(page.getByTestId('py-save')).toHaveText(/Saved in this browser/, { timeout: 10_000 });
    await page.reload();
    await expect(page.locator('.py-editor .cm-content')).toContainText('saved code 123');
    await expect(page.getByText('Your saved code was restored.')).toBeVisible();

    // Export
    const dl = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download \.py/ }).click();
    const file = await dl;
    expect(file.suggestedFilename()).toMatch(/\.py$/);
    const path = testInfo.outputPath('export.py');
    await file.saveAs(path);
    const { readFileSync, writeFileSync } = await import('node:fs');
    expect(readFileSync(path, 'utf8')).toBe('print("saved code 123")\n');

    // Import: invalid type rejected; valid file asks before replacing
    const bad = testInfo.outputPath('game.sb3');
    writeFileSync(bad, 'PK');
    await page.getByTestId('py-file-input').setInputFiles(bad);
    await expect(page.getByRole('alert')).toContainText(/not a Python file/);
    const good = testInfo.outputPath('mine.py');
    writeFileSync(good, 'print("imported!")\n');
    await page.getByTestId('py-file-input').setInputFiles(good);
    await expect(page.getByRole('alertdialog')).toContainText(/Open mine\.py\?/);
    await page.getByRole('button', { name: 'Open file' }).click();
    await expect(page.locator('.py-editor .cm-content')).toContainText('imported!');
    // Python restarted with the reload above; on a busy machine (the route tests load Python on every
    // Foundation lesson in parallel) that can take longer than the 20 s poll below.
    await waitReady(page);
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('imported!');

    // Reset to starter
    await page.getByRole('button', { name: /Reset to starter/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Reset' }).click();
    await expect(page.locator('.py-editor .cm-content')).toContainText('Week 58');
  });

  test('Ctrl+Enter runs only from inside the editor; Tab indents inside the editor', async ({ page }) => {
    await page.goto(LESSON);
    await waitReady(page);
    await setCode(page, 'if True:');
    await page.keyboard.press('Enter');
    await page.keyboard.insertText('print("tab ok")');
    await page.keyboard.press('ControlOrMeta+Enter');
    await expect.poll(() => consoleText(page)).toContain('tab ok');
    await page.getByRole('heading', { name: /Python Lab/ }).first().click();
    const runs = await page.locator('.py-workspace').getAttribute('data-runs');
    await page.keyboard.press('ControlOrMeta+Enter');
    await page.waitForTimeout(300);
    expect(await page.locator('.py-workspace').getAttribute('data-runs')).toBe(runs);
  });
});

test.describe('Python lessons (Young Innovators Weeks 58-63)', () => {
  for (const [week, slug] of [
    [58, 'week-58'],
    [59, 'week-59'],
    [60, 'week-60'],
    [61, 'week-61'],
    [62, 'week-62'],
    [63, 'week-63'],
  ] as const) {
    test(`Week ${week} loads its own starter, runs it and draws`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/courses/young-innovators/modules/visual-python/${slug}`);
      await expect(page.getByRole('heading', { name: /Code it in Python Lab/ })).toBeVisible();
      await expect(page.locator('.py-editor .cm-content')).toContainText(`Week ${week}`, { timeout: 30_000 });
      await waitReady(page);
      await run(page);
      await expect.poll(() => consoleText(page)).toMatch(/Finished in/);
      expect(Number(await page.getByTestId('turtle-info').getAttribute('data-items'))).toBeGreaterThan(3);
      await expect(page.getByText(/Show a possible solution/)).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test('Scratch-only lessons do not load the Python runtime', async ({ page }) => {
    const wasm: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/pyodide/')) wasm.push(r.url());
    });
    await page.goto('/courses/logic-bloom/modules/code-explorers/week-07');
    await page.waitForLoadState('networkidle');
    await page.goto('/courses/young-innovators/modules/digital-art/week-29');
    await page.waitForLoadState('networkidle');
    expect(wasm).toEqual([]);
  });
});

test.describe('Python Lab: Turtle panel only for turtle programs, large Output', () => {
  const toggle = (page: Page) => page.getByTestId('turtle-toggle');
  const consoleBox = async (page: Page) => (await page.getByTestId('py-console').boundingBox())!;
  const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  const canvasPixels = (page: Page) => page.getByTestId('turtle-canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());

  test('1-2. ordinary and input() programs: no Turtle panel or toggle, large Output', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(LESSON);
    await waitReady(page);
    await expect(toggle(page)).toHaveCount(0); // nothing before a run either
    await expect(page.getByTestId('turtle-canvas')).toHaveCount(0);
    await setCode(page, 'print("Hello World")\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('Hello World');
    await expect(toggle(page)).toHaveCount(0);
    await expect(page.getByTestId('turtle-canvas')).toHaveCount(0);
    await expect(page.getByText('Turtle drawing', { exact: true })).toHaveCount(0);
    // Output is large (was capped at 240 px) and fills the column beside the editor.
    const out = await consoleBox(page);
    const ed = (await page.locator('.py-editor').boundingBox())!;
    expect(out.height).toBeGreaterThan(400);
    // Output plus the "Run again" row under it fills the column beside the editor.
    const again = (await page.locator('.py-run-again').first().boundingBox())!;
    expect(again.y + again.height).toBeGreaterThan(ed.y + ed.height - 30);

    await setCode(page, 'name = input("Enter your name: ")\nprint("Hello", name)\n');
    await page.getByRole('button', { name: '▶ Run' }).click();
    await page.getByTestId('py-input').fill('Ada');
    await page.getByTestId('py-input').press('Enter');
    await expect.poll(() => consoleText(page)).toContain('Enter your name: Ada\nHello Ada');
    await expect(toggle(page)).toHaveCount(0);
    expect((await consoleBox(page)).height).toBeGreaterThan(400);
    expect(await noSideScroll(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('3-5. turtle toggle: collapsed by default, drawing kept when hidden, removed for ordinary Python', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(LESSON);
    await waitReady(page);
    await setCode(page, 'import turtle\nturtle.forward(100)\n');
    await run(page);
    await expect(toggle(page)).toHaveText('Show Turtle drawing');
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('turtle-canvas')).toBeHidden();
    expect((await consoleBox(page)).height).toBeGreaterThan(400);
    await toggle(page).click();
    await expect(toggle(page)).toHaveText('Hide Turtle drawing');
    await expect(page.getByTestId('turtle-canvas')).toBeVisible();
    await expect(page.getByTestId('turtle-info')).toHaveAttribute('data-items', '1');
    await expect(page.getByTestId('py-console')).toBeVisible();
    expect((await consoleBox(page)).height).toBeGreaterThanOrEqual(300); // still usable with the drawing open

    // 4. several drawing commands; hide and show keeps the very same picture.
    await setCode(page, 'import turtle\nt = turtle.Turtle()\nt.speed(0)\nfor i in range(36):\n    t.forward(120)\n    t.left(170)\nt.dot(20, "red")\nprint("done")\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('done');
    await expect(toggle(page)).toHaveText('Hide Turtle drawing'); // stays open across runs
    await page.getByRole('button', { name: 'Skip animation' }).click();
    const items = await page.getByTestId('turtle-info').getAttribute('data-items');
    expect(Number(items)).toBe(37);
    const before = await canvasPixels(page);
    await toggle(page).click();
    await expect(page.getByTestId('turtle-canvas')).toBeHidden();
    await expect(page.getByTestId('py-console')).toBeVisible();
    await toggle(page).click();
    await expect(page.getByTestId('turtle-canvas')).toBeVisible();
    await expect(page.getByTestId('turtle-info')).toHaveAttribute('data-items', items!);
    await expect.poll(() => canvasPixels(page)).toBe(before);
    expect(await page.locator('.py-workspace').getAttribute('data-runs')).toBe('2'); // nothing re-ran
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save PNG' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.png$/);

    // 5. switch to ordinary Python: no stale toggle or drawing.
    await setCode(page, 'print("Hello World")\n');
    await run(page);
    await expect.poll(() => consoleText(page)).toContain('Hello World');
    await expect(toggle(page)).toHaveCount(0);
    await expect(page.getByTestId('turtle-canvas')).toHaveCount(0);
    expect(await noSideScroll(page)).toBe(true);
    expect(errors).toEqual([]);
  });
});
