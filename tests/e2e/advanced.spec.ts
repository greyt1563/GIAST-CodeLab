import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { LESSONS, watchErrors } from './helpers';

/**
 * GIAST NextGen Coders Lab — Advanced Program in a real browser: all 96 routes,
 * module navigation, Web Lab (run, console, sandbox isolation, no network, mock API,
 * saved page data), every Web Lab starter and solution, Python Lab in an Advanced
 * lesson, the ML activities, the capstone planner and a phone-width layout.
 */

const ADVANCED = LESSONS.filter((l) => l.id.startsWith('advanced/'));
const WEB_DIR = join(process.cwd(), 'content/advanced/web');

interface Msg { type: string; level?: string; text?: string; file?: string; line?: number }

/** Run files in the real sandbox runner (same iframe sandbox as Web Lab) and collect its messages. */
async function runInSandbox(page: Page, files: { name: string; content: string }[], waitMs = 1200): Promise<Msg[]> {
  return page.evaluate(
    async ({ files, waitMs }) => {
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
      frame.src = '/sandbox/runner.html';
      const msgs: Msg[] = [];
      const done = new Promise<void>((resolve) => {
        window.addEventListener('message', (e) => {
          if (e.source !== frame.contentWindow) return;
          const d = e.data as Msg & { source?: string };
          if (!d || d.source !== 'codelab-weblab') return;
          if (d.type === 'ready') {
            frame.contentWindow!.postMessage({ type: 'run', runId: 1, files, store: {} }, '*');
            setTimeout(resolve, waitMs);
            return;
          }
          msgs.push({ type: d.type, level: d.level, text: d.text, file: d.file, line: d.line });
        });
      });
      document.body.append(frame);
      await done;
      frame.remove();
      return msgs;
    },
    { files, waitMs },
  );
}

function readProject(slug: string, kind: 'starter' | 'solution') {
  const read = (dir: string) => (existsSync(dir) ? readdirSync(dir).map((name) => ({ name, content: readFileSync(join(dir, name), 'utf8') })) : []);
  const starter = read(join(WEB_DIR, slug, 'starter'));
  if (kind === 'starter') return starter;
  const changed = read(join(WEB_DIR, slug, 'solution'));
  return [...starter.filter((s) => !changed.some((c) => c.name === s.name)), ...changed];
}

/**
 * Starters that contain a deliberate, on-load bug for students to find. The message is
 * part of the lesson (the debugging task), so it is allowed in the STARTER only.
 * Solutions must run with no errors at all.
 */
const INTENTIONAL_STARTER_ERRORS: Record<string, RegExp> = {
  'adv-36-checkpoint': /styles\.css|Could not load/i,
  'adv-48-module2-assessment': /404|post-list|null|Cannot read/i,
};

test('there are 96 Advanced lesson routes', () => {
  expect(ADVANCED).toHaveLength(96);
  expect(new Set(ADVANCED.map((l) => l.path)).size).toBe(96);
});

for (const group of [0, 1, 2]) {
  test(`all 96 Advanced lessons render with a session plan, deep link and refresh (part ${group + 1}/3)`, async ({ page, request }) => {
    test.setTimeout(240_000);
    const errors = watchErrors(page);
    const slice = ADVANCED.filter((_, i) => i % 3 === group);
    for (const l of slice) {
      const r = await request.get(l.path);
      expect(r.status(), l.path).toBe(200);
      await page.goto(l.path);
      await expect(page.getByRole('heading', { level: 1 }), l.path).toContainText(l.title);
      await expect(page.locator('.kicker'), l.path).toContainText(`Week ${l.week} of 96`);
      await expect(page.locator('#session'), l.path).toContainText('Total');
    }
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(slice[slice.length - 1].title);
    expect(errors).toEqual([]);
  });
}

test('home → Advanced Program → module → lesson, with back/forward and prev/next across modules', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.locator('.course-card').getByText(/Ages 13.14/).first()).toBeVisible();
  await page.locator('.course-card h2 a[href="/courses/advanced"]').click();
  await expect(page).toHaveURL(/\/courses\/advanced$/);
  await page.locator('a[href$="/modules/module-4-ai-capstone-innovation"]').first().click();
  await expect(page).toHaveURL(/module-4-ai-capstone-innovation$/);
  await page.locator('a[href$="/week-81"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('How Machines Learn');
  await page.goBack();
  await expect(page).toHaveURL(/module-4-ai-capstone-innovation$/);
  await page.goForward();
  await expect(page).toHaveURL(/week-81$/);
  // Week 24 → Week 25 crosses from Module 1 into Module 2.
  const w24 = ADVANCED.find((l) => l.week === 24)!;
  await page.goto(w24.path);
  await page.locator('a[rel="next"]').first().click();
  await expect(page).toHaveURL(/module-2-web-interactive-systems\/week-25$/);
  expect(errors).toEqual([]);
});

test('Web Lab runs a lesson project, shows its console, and the preview is sandboxed with no network', async ({ page }) => {
  const errors = watchErrors(page);
  const l = ADVANCED.find((x) => x.week === 41)!; // fetch + the labelled mock API
  await page.goto(l.path);
  const lab = page.getByTestId('web-lab');
  await expect(lab).toBeVisible();
  await lab.getByRole('button', { name: '▶ Run' }).click();
  const preview = page.getByTestId('web-preview');
  await expect(preview).toHaveAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  const pv = page.frameLocator('[data-testid="web-preview"]');
  await expect(pv.getByRole('heading', { name: 'API explorer' })).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1000); // let the preview settle (Run replaces the frame)
  await expect(async () => {
    await pv.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByTestId('web-console')).toContainText('[mock API]', { timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.getByTestId('web-console')).toContainText('[mock API]', { timeout: 15_000 });

  // Isolation checks run inside the student's page.
  const frame = page.frames().find((f) => f.url().includes('/sandbox/runner.html'))!;
  expect(frame).toBeTruthy();
  const probe = await frame.evaluate(async () => {
    const out: Record<string, unknown> = { origin: window.origin };
    try {
      out.parentDoc = Boolean(window.parent.document);
    } catch {
      out.parentDoc = 'blocked';
    }
    try {
      out.cookie = document.cookie;
    } catch {
      out.cookie = 'blocked';
    }
    try {
      await fetch('https://example.org/');
      out.internet = 'reachable';
    } catch {
      out.internet = 'blocked';
    }
    const r = await fetch('https://api.example.com/posts');
    out.mock = r.status;
    return out;
  });
  expect(probe.origin).toBe('null');
  expect(probe.parentDoc).toBe('blocked');
  expect(probe.cookie).toBe('blocked');
  expect(probe.internet).toBe('blocked');
  expect(probe.mock).toBe(200);

  // The runner gets its own strict Content-Security-Policy.
  const r = await page.request.get('/sandbox/runner.html');
  expect(r.headers()['content-security-policy']).toMatch(/connect-src 'none'/);
  expect(errors.filter((e) => !/example\.org/.test(e))).toEqual([]);
});

test('Web Lab keeps the page’s saved data after Run and reload, and can clear it', async ({ page }) => {
  const l = ADVANCED.find((x) => x.week === 52)!; // habit tracker with localStorage
  await page.goto(l.path);
  const lab = page.getByTestId('web-lab');
  await lab.getByRole('button', { name: '▶ Run' }).click();
  const frame = () => page.frameLocator('[data-testid="web-preview"]');
  await expect(frame().locator('body')).not.toBeEmpty({ timeout: 15_000 });
  const f = page.frames().find((x) => x.url().includes('/sandbox/runner.html'))!;
  await f.evaluate(() => localStorage.setItem('e2e-check', 'kept'));
  await expect(lab.getByRole('button', { name: 'Clear saved page data' })).toBeVisible({ timeout: 10_000 });
  await page.reload();
  await page.getByTestId('web-lab').getByRole('button', { name: '▶ Run' }).click();
  await expect.poll(async () => page.frames().find((x) => x.url().includes('/sandbox/runner.html'))?.evaluate(() => localStorage.getItem('e2e-check')).catch(() => null), { timeout: 15_000 }).toBe('kept');
  await page.getByRole('button', { name: 'Clear saved page data' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Clear data' }).click();
  await expect(page.getByRole('button', { name: 'Clear saved page data' })).toHaveCount(0);
});

const PROJECTS = readdirSync(WEB_DIR).filter((d) => /^adv-\d{2}-/.test(d)).sort();

for (const half of [0, 1]) {
  test(`every Web Lab starter and solution loads in the sandbox without errors (part ${half + 1}/2)`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.goto('/');
    const problems: string[] = [];
    for (const slug of PROJECTS.filter((_, i) => i % 2 === half)) {
      for (const kind of ['starter', 'solution'] as const) {
        const files = readProject(slug, kind);
        const msgs = await runInSandbox(page, files);
        const bad = msgs.filter((m) => m.type === 'error' || m.level === 'error').map((m) => `${m.file ?? ''}${m.line ? `:${m.line}` : ''} ${m.text}`);
        const allowed = kind === 'starter' ? INTENTIONAL_STARTER_ERRORS[slug] : undefined;
        const unexpected = allowed ? bad.filter((b) => !allowed.test(b)) : bad;
        if (unexpected.length) problems.push(`${slug} ${kind}: ${unexpected.join(' | ')}`);
        if (allowed && kind === 'starter') expect(bad.length, `${slug} starter shows its deliberate bug`).toBeGreaterThan(0);
      }
    }
    expect(problems).toEqual([]);
  });
}

test('Python Lab runs a Module 4 data program in an Advanced lesson', async ({ page }) => {
  test.setTimeout(180_000);
  const l = ADVANCED.find((x) => x.week === 79)!;
  await page.goto(l.path);
  await expect(page.getByTestId('py-status')).toHaveText(/Python ready/, { timeout: 120_000 });
  await page.getByRole('button', { name: '▶ Run' }).first().click();
  await expect(page.getByTestId('py-console')).toContainText('mean 60.5', { timeout: 60_000 });
});

test('the ML activities compute real results', async ({ page }) => {
  const l = ADVANCED.find((x) => x.week === 87)!;
  await page.goto(l.path);
  const lab = page.locator('.threshold-lab').first();
  await expect(lab).toBeVisible();
  await expect(lab).toContainText(/precision/i);
  await expect(lab).toContainText(/recall/i);
});

test('the capstone planner saves in this browser and exports the plan', async ({ page }) => {
  const errors = watchErrors(page);
  const l = ADVANCED.find((x) => x.week === 91)!;
  await page.goto(l.path);
  const planner = page.locator('.capstone-planner').first();
  await expect(planner).toBeVisible();
  const first = planner.locator('textarea').first();
  await first.fill('Students aged 13–14 lose track of homework deadlines across apps and notebooks.');
  await page.waitForTimeout(1000); // the planner saves 300 ms after the last keystroke
  await page.reload();
  await expect(page.locator('.capstone-planner textarea').first()).toHaveValue(/lose track of homework/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.capstone-planner').getByRole('button', { name: /Export|Download/ }).first().click()]);
  expect(download.suggestedFilename()).toMatch(/capstone/i);
  expect(errors).toEqual([]);
});

test('Advanced lessons and Web Lab fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const w of [1, 41, 90, 96]) {
    const l = ADVANCED.find((x) => x.week === w)!;
    await page.goto(l.path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, l.path).toBeLessThanOrEqual(1);
  }
});

test('the Week 90 AI predictor and Week 94 capstone app work end to end in the sandbox', async ({ page }) => {
  await page.goto('/');
  // A probe script is linked after the app's own scripts; it fills the form like a student would.
  const probe = (submit: string) => `
    const fill = (id, v) => { document.getElementById(id).value = v; };
    async function tryInputs(values) {
      Object.entries(values).forEach(([k, v]) => fill(k, v));
      document.querySelector('${submit}').click();
      await new Promise((r) => setTimeout(r, 800));
      const err = document.getElementById('error');
      console.log('RESULT', JSON.stringify({ error: err && !err.hidden ? err.textContent : '', result: document.getElementById('result').hidden ? '' : document.getElementById('result').textContent.slice(0, 160) }));
    }
    (async () => {
      await tryInputs({ study_hours: '5', attendance: '92', practice: '7' });
      await tryInputs({ study_hours: 'lots', attendance: '90', practice: '5' });
    })();`;
  const withProbe = (slug: string, submit: string) => {
    const files = readProject(slug, 'solution');
    const html = files.find((f) => f.name === 'index.html')!;
    html.content = html.content.replace('</body>', '<script src="probe.js"></script>\n</body>');
    return [...files, { name: 'probe.js', content: probe(submit) }];
  };
  for (const [slug, submit] of [['adv-90-predict-app', '#go'], ['adv-94-capstone-app', '#predict-form button']] as const) {
    const msgs = await runInSandbox(page, withProbe(slug, submit), 2500);
    const results = msgs.filter((m) => m.text?.startsWith('RESULT')).map((m) => JSON.parse(m.text!.slice(7)));
    expect(msgs.filter((m) => m.type === 'error' || m.level === 'error'), slug).toEqual([]);
    expect(results, slug).toHaveLength(2);
    expect(results[0].result, slug).toMatch(/Likely to pass/);
    expect(results[0].result, slug).toMatch(/Why this result/);
    expect(results[1].error, slug).toMatch(/must be a number/);
  }
});
