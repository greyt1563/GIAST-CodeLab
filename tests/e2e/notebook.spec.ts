import { expect, test, type Page } from '@playwright/test';
import { watchErrors } from './helpers';

/** The /python-lab page: a notebook of code cells that share one running Python. */

const cell = (page: Page, n: number) => page.getByRole('region', { name: `Cell ${n}`, exact: true });
const output = (page: Page, n: number) => cell(page, n).getByTestId('py-console');
const count = (page: Page, n: number) => cell(page, n).getByTestId('nb-count');
const runBtn = (page: Page, n: number) => page.getByRole('button', { name: `Run cell ${n}`, exact: true });
const ready = (page: Page) => expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 90_000 });

async function type(page: Page, n: number, code: string) {
  await cell(page, n).locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}
/** Open the lab with exactly these cells. */
async function open(page: Page, cells: string[]) {
  await page.goto('/python-lab');
  await page.getByTestId('py-file-input').setInputFiles({ name: 'cells.py', mimeType: 'text/x-python', buffer: Buffer.from(cells.map((c) => `# %%\n${c}\n`).join('\n')) });
  await page.getByRole('button', { name: 'Open file' }).click();
  await expect(page.getByTestId('nb-cell')).toHaveCount(cells.length);
  await ready(page);
}

test('starter: cells run one by one, remember earlier cells and keep every output', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/python-lab');
  await expect(page.getByTestId('nb-cell')).toHaveCount(3);
  await ready(page);
  await runBtn(page, 2).click(); // too early: says which cell to run first
  await expect(output(page, 2)).toContainText('run Cell 1 first');
  await runBtn(page, 1).click();
  await expect(output(page, 1)).toContainText('Hello, my name is Ana');
  await runBtn(page, 2).click();
  await expect(output(page, 2)).toContainText('Next year Ana will be 11');
  await runBtn(page, 3).click();
  await expect(cell(page, 3).getByTestId('turtle-canvas')).toBeVisible();
  await expect(output(page, 3)).toContainText('Finished');
  await expect(output(page, 1)).toContainText('Hello, my name is Ana');
  await expect(count(page, 1)).toHaveText('[2]');
  await expect(count(page, 2)).toHaveText('[3]');
  // A new cell under them uses what they made; the last value is shown without print().
  await page.getByTestId('nb-add-last').click();
  await page.keyboard.insertText('age * 100');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(output(page, 4)).toContainText('1000');
  expect(errors).toEqual([]);
});

test('Shift+Enter, insert, move, delete with Undo, and error lines that name cells', async ({ page }) => {
  await open(page, ['def half(n):\n    return n / 0']);
  await cell(page, 1).locator('.cm-content').click();
  await page.keyboard.press('Shift+Enter');
  await expect(page.getByTestId('nb-cell')).toHaveCount(2);
  await expect(count(page, 1)).toHaveText('[1]');
  await page.keyboard.insertText('half(3)'); // the new cell has the focus
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(output(page, 2)).toContainText('File "Cell 1", line 2, in half');
  await expect(output(page, 2)).toContainText('divided by zero');
  await expect(cell(page, 2).locator('.cm-error-line')).toHaveCount(1);
  await page.getByRole('button', { name: 'Add a cell after cell 1' }).click();
  await page.keyboard.insertText('# middle');
  await expect(cell(page, 2).locator('.cm-content')).toContainText('# middle');
  await page.getByRole('button', { name: 'Move cell 2 up' }).click();
  await expect(cell(page, 1).locator('.cm-content')).toContainText('# middle');
  await expect(output(page, 3)).toContainText('divided by zero'); // outputs move with their cells
  await page.getByRole('button', { name: 'Delete cell 1' }).click();
  await expect(page.getByTestId('nb-cell')).toHaveCount(2);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(cell(page, 1).locator('.cm-content')).toContainText('# middle');
});

test('Stop and the 5 second limit keep the variables; Restart forgets them', async ({ page }) => {
  await open(page, ['kept = 42', 'import time\nwhile True:\n    time.sleep(0.01)', 'kept', 'while True:\n    pass']);
  await runBtn(page, 1).click();
  await expect(count(page, 1)).toHaveText('[1]');
  await runBtn(page, 2).click();
  await expect(count(page, 2)).toHaveText('[*]');
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '■ Stop' }).click();
  await expect(output(page, 2)).toContainText('You stopped the program');
  await runBtn(page, 3).click();
  await expect(output(page, 3)).toContainText('42');
  await runBtn(page, 4).click();
  await expect(output(page, 4)).toContainText('more than 5 seconds');
  await runBtn(page, 3).click();
  await expect(count(page, 3)).toHaveText('[5]');
  await expect(output(page, 3)).toContainText('42');
  await page.getByRole('button', { name: 'Restart Python' }).click();
  await expect(page.locator('.py-notice')).toContainText('clean slate', { timeout: 60_000 });
  await expect(count(page, 1)).toHaveText('[ ]');
  await runBtn(page, 3).click();
  await expect(output(page, 3)).toContainText('run Cell 1 first');
});

test('Run all stops at the first problem; input() asks under its own cell, and Stop cancels the question', async ({ page }) => {
  await open(page, ['name = input("Name? ")', 'print("Hi", name)', 'oops', 'print("never")']);
  await page.getByTestId('nb-run-all').click();
  await cell(page, 1).getByTestId('py-input').fill('Bo');
  await cell(page, 1).getByTestId('py-input').press('Enter');
  await expect(output(page, 2)).toContainText('Hi Bo');
  await expect(output(page, 3)).toContainText('NameError');
  await expect(runBtn(page, 4)).toBeEnabled();
  await expect(count(page, 4)).toHaveText('[ ]');
  await runBtn(page, 1).click();
  await expect(cell(page, 1).getByTestId('py-input')).toBeVisible();
  await page.getByRole('button', { name: '■ Stop' }).click();
  await expect(output(page, 1)).toContainText('You stopped the program');
  await runBtn(page, 2).click();
  await expect(output(page, 2)).toContainText('Hi Bo'); // name kept
});

test('turtle: a later cell continues the drawing in its own picture, and the first picture stays', async ({ page }) => {
  await open(page, ['import turtle\nt = turtle.Turtle()\nt.forward(100)', 't.left(90)\nt.forward(50)', 'print("plain")']);
  for (const n of [1, 2, 3]) {
    await runBtn(page, n).click();
    await expect(output(page, n)).toContainText('Finished');
  }
  await expect(cell(page, 1).getByTestId('turtle-info')).toHaveAttribute('data-items', '1');
  await expect(cell(page, 2).getByTestId('turtle-info')).toHaveAttribute('data-items', '2');
  await expect(cell(page, 3).getByTestId('turtle-canvas')).toHaveCount(0);
  await runBtn(page, 1).click(); // starts over instead of drawing on top
  await expect(count(page, 1)).toHaveText('[4]');
  await expect(cell(page, 1).getByTestId('turtle-info')).toHaveAttribute('data-items', '1');
  const download = page.waitForEvent('download');
  await cell(page, 2).getByRole('button', { name: 'Save PNG' }).click();
  expect((await download).suggestedFilename()).toBe('python-lab-playground-cell-2.png');
});

test('app window: works under its cell while other cells run, and Stop closes it', async ({ page }) => {
  await open(page, ['import tkinter as tk\nclicks = 0\ndef hit():\n    global clicks\n    clicks += 1\n    print("hit", clicks)\nwin = tk.Tk()\ntk.Button(win, text="Hit", command=hit).pack()\nwin.mainloop()', 'clicks']);
  await runBtn(page, 1).click();
  const win = cell(page, 1).getByTestId('gui-window');
  await win.getByRole('button', { name: 'Hit' }).click();
  await expect(output(page, 1)).toContainText('hit 1');
  await runBtn(page, 2).click();
  await expect(output(page, 2)).toContainText('1');
  await win.getByRole('button', { name: 'Hit' }).click();
  await expect(output(page, 1)).toContainText('hit 2');
  await page.getByRole('button', { name: '■ Stop' }).click();
  await expect(win).toHaveAttribute('data-open', 'false');
  await runBtn(page, 2).click();
  await expect(output(page, 2)).toContainText('2');
});

test('saved work: old single programs open as one cell; cells survive a reload and download as .py', async ({ page }) => {
  await page.goto('/python-lab');
  await ready(page);
  // What version 1.4.0 stored for this page.
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('giast-codelab');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction('kv', 'readwrite');
          const store = tx.objectStore('kv');
          const value = { code: 'print("old work")\n', updatedAt: Date.now(), name: 'Python Lab playground' };
          if (store.keyPath) store.put({ [store.keyPath as string]: 'python:code:lab', ...value });
          else store.put(value, 'python:code:lab');
          tx.oncomplete = () => (req.result.close(), resolve());
          tx.onerror = () => reject(tx.error);
        };
      }),
  );
  await page.reload();
  await expect(page.getByTestId('nb-cell')).toHaveCount(1);
  await expect(cell(page, 1).locator('.cm-content')).toContainText('old work');
  await page.getByTestId('nb-add-last').click();
  await page.keyboard.insertText('print("new work")');
  await expect(page.getByTestId('py-save')).toHaveText(/Saved in this browser/);
  await page.reload();
  await expect(page.getByTestId('nb-cell')).toHaveCount(2);
  await expect(cell(page, 2).locator('.cm-content')).toContainText('new work');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download \.py/ }).click();
  const { readFileSync } = await import('node:fs');
  expect(readFileSync(await (await download).path(), 'utf8')).toBe('# %%\nprint("old work")\n\n# %%\nprint("new work")\n');
});

test('replay mode (Safari): input() keeps cells correct', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('giast:python-input', 'replay'));
  await open(page, ['tries = 0', 'tries += 1\na = input("A? ")\nb = input("B? ")\nprint(a, b, tries)']);
  await runBtn(page, 1).click();
  await expect(count(page, 1)).toHaveText('[1]');
  await runBtn(page, 2).click();
  for (const v of ['x', 'y']) {
    await expect(page.getByTestId('py-input-form')).toContainText(v === 'x' ? 'A?' : 'B?');
    await page.getByTestId('py-input').fill(v);
    await page.getByTestId('py-input').press('Enter');
  }
  await expect(output(page, 2)).toContainText('x y 1');
});

for (const width of [360, 768]) {
  test(`no sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/python-lab');
    await ready(page);
    await page.getByTestId('nb-run-all').click();
    await expect(output(page, 3)).toContainText('Finished');
    const sides = await page.getByTestId('nb-cell').evaluateAll((els) => els.map((e) => [e.getBoundingClientRect().left, e.getBoundingClientRect().right]));
    for (const [l, r] of sides) {
      expect(l).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(width);
    }
  });
}
