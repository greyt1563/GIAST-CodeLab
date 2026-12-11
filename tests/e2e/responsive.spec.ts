import { expect, test } from '@playwright/test';

/** Phone and tablet viewports: logo, navigation and Python Lab stay usable without sideways scrolling. */
for (const [name, viewport] of [
  ['phone', { width: 375, height: 812 }],
  ['tablet', { width: 768, height: 1024 }],
] as const) {
  test.describe(`${name} viewport`, () => {
    test.use({ viewport, hasTouch: true });

    test('home shows the GIAST logo and fits the screen', async ({ page }) => {
      await page.goto('/');
      const logo = page.getByRole('img', { name: 'GIAST — Global Institute for Advanced Science and Technology' }).first();
      await expect(logo).toBeVisible();
      const ratio = await logo.evaluate((img: HTMLImageElement) => img.getBoundingClientRect().width / img.getBoundingClientRect().height);
      expect(ratio).toBeGreaterThan(2.5);
      expect(ratio).toBeLessThan(2.75); // 176:67 kept, never stretched
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    });

    test('Python Lab runs and draws', async ({ page }) => {
      await page.goto('/courses/young-innovators/modules/visual-python/week-59');
      await expect(page.getByTestId('py-status')).toHaveText('Python ready', { timeout: 90_000 });
      await page.getByRole('button', { name: '▶ Run' }).click();
      await expect.poll(() => page.getByTestId('py-console').innerText(), { timeout: 20_000 }).toMatch(/Finished in/);
      // Turtle programs get a toggle; the drawing is collapsed until it is opened.
      const toggle = page.getByTestId('turtle-toggle');
      await expect(toggle).toHaveText('Show Turtle drawing');
      const collapsed = (await page.getByTestId('py-console').boundingBox())!;
      expect(collapsed.height).toBeGreaterThanOrEqual(280);
      await toggle.click();
      await expect(toggle).toHaveText('Hide Turtle drawing');
      const canvas = page.getByTestId('turtle-canvas');
      await expect(canvas).toBeVisible();
      const box = await canvas.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(viewport.width);
      expect(Math.abs(box!.width * 0.75 - box!.height)).toBeLessThan(2); // 4:3 world kept
      // Stacked layout: editor, then drawing, then Output, which stays large and in its own scroll box.
      const editor = (await page.locator('.py-editor').boundingBox())!;
      const out = (await page.getByTestId('py-console').boundingBox())!;
      expect(editor.height).toBeGreaterThanOrEqual(300);
      expect(box!.y).toBeGreaterThan(editor.y + editor.height - 1);
      expect(out.y).toBeGreaterThan(box!.y + box!.height - 1);
      expect(out.height).toBeGreaterThanOrEqual(280);
      expect(out.width).toBeLessThanOrEqual(viewport.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    });
  });
}
