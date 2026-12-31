import { expect, test } from '@playwright/test';
import { LESSONS, watchErrors } from './helpers';

test('there are 268 lesson URLs (39 Logic Bloom + 69 Young Innovators + 64 Foundation + 96 Advanced)', () => {
  expect(LESSONS).toHaveLength(268);
  expect(LESSONS.filter((l) => l.id.startsWith('logic-bloom'))).toHaveLength(39);
  expect(LESSONS.filter((l) => l.id.startsWith('young-innovators'))).toHaveLength(69);
  expect(LESSONS.filter((l) => l.id.startsWith('foundation'))).toHaveLength(64);
  expect(LESSONS.filter((l) => l.id.startsWith('advanced'))).toHaveLength(96);
});

test('every lesson URL returns 200 on a direct request (deep link)', async ({ request }) => {
  for (const l of LESSONS) {
    const r = await request.get(l.path);
    expect(r.status(), l.path).toBe(200);
    expect(await r.text(), l.path).toContain('<div id="root">');
  }
});

test('static pages and an unknown URL', async ({ page }) => {
  for (const [path, h1] of [['/', /Giast CodeLab|coding|learn to code/i], ['/courses', /courses/i], ['/my-work', /my work/i], ['/privacy', /privacy/i], ['/source', /source code/i], ['/source/', /source code/i], ['/about', /about/i], ['/scratch-lab', /scratch lab/i], ['/no-such-page', /not found|can.t find/i]] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
  }
});

for (const group of [0, 1, 2, 3]) {
  test(`all lessons render with their title and no errors (part ${group + 1}/4)`, async ({ page }) => {
    const errors = watchErrors(page);
    const slice = LESSONS.filter((_, i) => i % 4 === group);
    for (const l of slice) {
      await page.goto(l.path);
      await expect(page.getByRole('heading', { level: 1 }), l.path).toContainText(l.title);
      await expect(page.locator('[data-activity-type]').first()).toBeVisible();
      // "What you are making" (#expected) is left out when it would only repeat an objective, so it is not required here.
      for (const id of ['learn', 'hook', 'objectives', 'try', 'hands-on', 'debug', 'make', 'challenge', 'check', 'finish', 'teachers']) {
        await expect(page.locator(`#${id}`), `${l.path} #${id}`).toHaveCount(1);
      }
    }
    expect(errors).toEqual([]);
  });
}

test('in-app navigation: course → module → lesson → next → back to module', async ({ page }) => {
  await page.goto('/courses/logic-bloom');
  await page.getByRole('link', { name: /Code Explorers/ }).first().click();
  await expect(page).toHaveURL(/modules\/code-explorers$/);
  await page.locator('a[href$="/week-01"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome to the World of Coding');
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/week-02$/);
  await page.getByRole('link', { name: 'Back to Module 1' }).click();
  await expect(page).toHaveURL(/modules\/code-explorers$/);
});

test('notebook downloads are served for Weeks 58-63', async ({ request }) => {
  const nbs = LESSONS.filter((l) => l.notebook);
  expect(nbs).toHaveLength(6);
  for (const l of nbs) {
    const r = await request.get(`/notebooks/${l.notebook}`);
    expect(r.status()).toBe(200);
    const json = JSON.parse(await r.text());
    expect(json.nbformat).toBe(4);
  }
});

test('licence files and the AGPL source archive are served', async ({ request }) => {
  for (const p of ['/licenses/inventory.json', '/licenses/THIRD_PARTY_NOTICES.md', '/scratch/gui/LICENSE', '/source/giast-codelab-source.zip']) {
    const r = await request.get(p);
    expect(r.status(), p).toBe(200);
  }
});
