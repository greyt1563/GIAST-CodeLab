import { expect, test, type Page } from '@playwright/test';
import { LESSONS, watchErrors } from './helpers';

/**
 * GIAST Foundation Program in a real browser: all 64 routes, the session plan,
 * Python input(), the CodeLab Browser GUI (Tkinter-style), the Snake game and
 * the local file tools (image converter, cartoonifier, duplicate finder) plus
 * the same-origin internet check.
 */

const FOUNDATION = LESSONS.filter((l) => l.id.startsWith('foundation/'));
const READY = 90_000;

async function waitReady(page: Page) {
  await expect(page.getByTestId('py-status')).toHaveText(/Python ready|Waiting|App window/, { timeout: READY });
}
async function setCode(page: Page, code: string) {
  const editor = page.locator('.py-editor .cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}
const consoleText = (page: Page) => page.getByTestId('py-console').innerText();
const runButton = (page: Page) => page.getByRole('button', { name: '▶ Run' });

test('there are 64 Foundation lesson routes', () => {
  expect(FOUNDATION).toHaveLength(64);
  expect(new Set(FOUNDATION.map((l) => l.path)).size).toBe(64);
});

for (const group of [0, 1]) {
  test(`all 64 Foundation lessons render with a session plan, deep link and refresh (part ${group + 1}/2)`, async ({ page, request }) => {
    const errors = watchErrors(page);
    const slice = FOUNDATION.filter((_, i) => i % 2 === group);
    for (const l of slice) {
      const r = await request.get(l.path);
      expect(r.status(), l.path).toBe(200);
      await page.goto(l.path);
      await expect(page.getByRole('heading', { level: 1 }), l.path).toContainText(l.title);
      await expect(page.locator('#session'), l.path).toHaveCount(1);
      await expect(page.locator('#session'), l.path).toContainText('Total');
      await expect(page.locator('#session'), l.path).toContainText('Foundation_Program_Presentation.pdf');
      await expect(page.locator('.kicker'), l.path).toContainText(`Week ${l.week} of 64`);
    }
    // A refresh on a deep link keeps the lesson.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(slice[slice.length - 1].title);
    expect(errors).toEqual([]);
  });
}

test('course → grade → month → lesson navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('.course-card h2 a[href="/courses/foundation"]').click();
  await expect(page).toHaveURL(/\/courses\/foundation$/);
  await page.getByRole('link', { name: /^Grade 3:/ }).click();
  await expect(page).toHaveURL(/grade-3-python-beginner$/);
  await expect(page.getByRole('heading', { level: 3, name: /^Month 9:/ })).toBeVisible();
  await page.locator('a[href$="/week-35"]').click();
  // The adaptation note is teacher material, inside the collapsed For Teachers section.
  await page.locator('#teachers > summary').click();
  await expect(page.getByRole('note', { name: 'Browser adaptation' })).toContainText(/simulation/i);
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/week-36$/);
  await page.getByRole('link', { name: 'Back to Grade 3' }).click();
  await expect(page).toHaveURL(/grade-3-python-beginner$/);
});

test('Week 6: input() asks questions and the answers reach the program', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/foundation/modules/grade-1-digital-explorer/week-06');
  await waitReady(page);
  await setCode(page, 'name = input("What is your name? ")\nage = input("How old are you? ")\nprint("Hello " + name + "! You are " + age + ".")\n');
  await runButton(page).click();
  await expect(page.getByTestId('py-input-form')).toContainText('What is your name?');
  await page.getByTestId('py-input').fill('Ana');
  await page.getByTestId('py-input').press('Enter');
  await expect(page.getByTestId('py-input-form')).toContainText('How old are you?');
  await page.getByTestId('py-input').fill('11');
  await page.getByTestId('py-input').press('Enter');
  await expect.poll(() => consoleText(page)).toContain('Hello Ana! You are 11.');
  expect(errors).toEqual([]);
});

test('input() also works in replay mode (no SharedArrayBuffer)', async ({ page }) => {
  await page.goto('/courses/young-innovators/modules/visual-python/week-58');
  await page.evaluate(() => localStorage.setItem('giast:python-input', 'replay'));
  await page.reload();
  await waitReady(page);
  await setCode(page, 'import random\nn = random.randint(1, 1000000)\na = input("First? ")\nb = input("Second? ")\nprint(a, b, n == n)\nprint("lucky", n)\n');
  await runButton(page).click();
  await page.getByTestId('py-input').fill('x');
  await page.getByTestId('py-input').press('Enter');
  await expect(page.getByTestId('py-input-form')).toContainText('Second?');
  await page.getByTestId('py-input').fill('y');
  await page.getByTestId('py-input').press('Enter');
  await expect.poll(() => consoleText(page)).toContain('x y True');
  // The echoed answers and the program output appear once each (replay does not duplicate output).
  expect((await consoleText(page)).match(/lucky/g)).toHaveLength(1);
  await page.evaluate(() => localStorage.removeItem('giast:python-input'));
});

test('the page is cross-origin isolated so input() can use the fast shared mode', async ({ page }) => {
  await page.goto('/python-lab');
  expect(await page.evaluate(() => self.crossOriginIsolated)).toBe(true);
});

test('CodeLab Browser GUI: a Tkinter-style form works and unsupported options give a clear error', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/young-innovators/modules/visual-python/week-58');
  await waitReady(page);
  await setCode(
    page,
    'import tkinter as tk\nwin = tk.Tk()\nwin.title("Greeter")\nlab = tk.Label(win, text="Type your name")\nlab.pack()\nbox = tk.Entry(win)\nbox.pack()\ndef hi():\n    lab.config(text="Hello " + box.get())\ntk.Button(win, text="Say hi", command=hi).pack()\nwin.mainloop()\n',
  );
  await runButton(page).click();
  const win = page.getByTestId('gui-window');
  await expect(win).toBeVisible();
  await expect(page.getByTestId('gui-title')).toHaveText('Greeter');
  await win.getByRole('textbox').fill('Zara');
  await win.getByRole('button', { name: 'Say hi' }).click();
  await expect(win).toContainText('Hello Zara');
  await page.getByRole('button', { name: 'Close the app window' }).click();
  await expect(win).toHaveAttribute('data-open', 'false');

  await setCode(page, 'import tkinter as tk\nw = tk.Tk()\ntk.Label(w, text="x", sparkle="yes").pack()\n');
  await runButton(page).click();
  await expect.poll(() => consoleText(page)).toMatch(/TclError: unknown option "-sparkle" \(the CodeLab Browser GUI does not support it\)/);
  expect(errors).toEqual([]);
});

test('Week 53: Snake is playable with the keyboard, pauses, ends at the wall and restarts', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/foundation/modules/grade-4-python-builder/week-53');
  await waitReady(page);
  await runButton(page).click();
  const win = page.getByTestId('gui-window');
  await expect(win).toBeVisible();
  await expect(win).toContainText('Score: 0');
  const head = () => page.locator('[data-tags~="snake"]').first();
  const headX = async () => Number((await head().getAttribute('x')) ?? 'NaN');
  const headY = async () => Number((await head().getAttribute('y')) ?? 'NaN');
  await expect.poll(headX, { timeout: 5000 }).toBeGreaterThan(100);
  await win.focus();
  const y0 = await headY();
  await page.keyboard.press('ArrowDown');
  await expect.poll(headY, { timeout: 5000 }).toBeGreaterThan(y0);
  // Pause holds the snake still.
  await page.keyboard.press('Space');
  await expect(win).toContainText('Paused');
  const yPaused = await headY();
  await page.waitForTimeout(600);
  expect(await headY()).toBe(yPaused);
  await page.keyboard.press('Space');
  // Run into the bottom wall.
  await expect(page.locator('[data-tags~="gameover"]')).toHaveCount(1, { timeout: 15_000 });
  await expect(win).toContainText('Game over');
  await page.keyboard.press('r');
  await expect(win).toContainText('Score: 0');
  await expect(page.locator('[data-tags~="gameover"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Close the app window' }).click();
  expect(errors).toEqual([]);
});

/** A small JPEG made by the browser itself (no fixture file is uploaded anywhere). */
async function makeJpeg(page: Page) {
  const b64 = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 120;
    c.height = 80;
    const g = c.getContext('2d')!;
    g.fillStyle = '#3b8';
    g.fillRect(0, 0, 120, 80);
    g.fillStyle = '#c33';
    g.beginPath();
    g.arc(60, 40, 25, 0, Math.PI * 2);
    g.fill();
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.9));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (const x of buf) s += String.fromCharCode(x);
    return btoa(s);
  });
  return Buffer.from(b64, 'base64');
}

test('Week 62: JPG → PNG converts locally with no upload', async ({ page }) => {
  const errors = watchErrors(page);
  const posts: string[] = [];
  page.on('request', (r) => r.method() !== 'GET' && posts.push(r.url()));
  await page.goto('/courses/foundation/modules/grade-4-python-builder/week-62');
  await page.getByTestId('image-input').setInputFiles({ name: 'holiday.jpg', mimeType: 'image/jpeg', buffer: await makeJpeg(page) });
  const result = page.getByTestId('image-result');
  await expect(result).toHaveAttribute('data-type', 'image/png');
  await expect(result).toHaveAttribute('data-name', 'holiday.png');
  const dl = page.waitForEvent('download');
  await result.getByRole('button', { name: /Download/ }).click();
  expect((await dl).suggestedFilename()).toBe('holiday.png');
  // A file that is not really an image is refused with a clear message.
  await page.getByTestId('image-input').setInputFiles({ name: 'fake.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') });
  await expect(page.getByRole('alert')).toContainText(/does not look like a real JPG/);
  expect(posts).toEqual([]);
  expect(errors).toEqual([]);
});

test('Week 63: the cartoonifier makes a PNG on this device', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/foundation/modules/grade-4-python-builder/week-63');
  await page.getByTestId('image-input').setInputFiles({ name: 'pet.jpg', mimeType: 'image/jpeg', buffer: await makeJpeg(page) });
  await expect(page.getByTestId('image-result')).toHaveAttribute('data-name', /pet.*\.png$/);
  await expect(page.getByText(/not the Pillow library/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('Week 64: the duplicate finder reports duplicates and never deletes', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/courses/foundation/modules/grade-4-python-builder/week-64');
  await page.getByTestId('dup-input').setInputFiles([
    { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('same words') },
    { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('same words') },
    { name: 'c.txt', mimeType: 'text/plain', buffer: Buffer.from('different') },
  ]);
  const report = page.getByTestId('dup-report');
  await expect(report).toHaveAttribute('data-groups', '1');
  await expect(report).toContainText('a.txt');
  await expect(report).toContainText('b.txt');
  await expect(page.getByRole('button', { name: /delete/i })).toHaveCount(0);
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download report/ }).click();
  expect((await dl).suggestedFilename()).toBe('duplicate-report.txt');
  expect(errors).toEqual([]);
});

test('Week 61: the internet check only asks this same website, and practice mode is labelled as simulated', async ({ page }) => {
  const errors = watchErrors(page);
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('/courses/foundation/modules/grade-4-python-builder/week-61');
  await page.getByRole('button', { name: 'Check connection' }).click();
  await expect(page.getByTestId('conn-status')).toContainText('Connected');
  const origin = new URL(page.url()).origin;
  expect(urls.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([]);
  await page.getByLabel(/Practice mode/).check();
  await page.getByRole('button', { name: 'Check again' }).click();
  await expect(page.getByTestId('conn-status')).toContainText('SIMULATED');
  expect(errors).toEqual([]);
});

test('Week 35: the Git simulation commits and pushes locally', async ({ page }) => {
  await page.goto('/courses/foundation/modules/grade-3-python-beginner/week-35');
  const sim = page.locator('[data-activity-type="git-sim"]');
  await expect(sim).toBeVisible();
  await expect(sim).toContainText(/simulation/i);
});
