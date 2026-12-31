import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../src/app/routes';
import { ALL_LESSONS, lessonPath } from '../../src/courses';
import { clearAll, kvSet, putProject } from '../../src/storage/db';

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);

beforeEach(async () => {
  await clearAll();
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ packages: [{ name: '@scratch/scratch-gui', version: '16.0.1', license: 'AGPL-3.0-only', repository: 'https://github.com/scratchfoundation/scratch-editor' }] }), { status: 200 })));
});

describe('pages', () => {
  it('home page links to both courses and has the footer links', () => {
    at('/');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Logic Bloom/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /Young Innovators/ }).length).toBeGreaterThan(0);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: /Source code/ })).toHaveAttribute('href', '/source');
    expect(within(footer).getByRole('link', { name: /Privacy/ })).toBeInTheDocument();
  });

  it('course page lists its modules; module page lists its weeks', () => {
    at('/courses/young-innovators');
    expect(screen.getByRole('heading', { level: 1, name: /Young Innovators/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Visual Python|Python/ }).length).toBeGreaterThan(0);
  });

  it('module page shows lessons in order', () => {
    at('/courses/logic-bloom/modules/code-explorers');
    const links = screen.getAllByRole('link').filter((a) => a.closest('.lesson-list') && /\/week-0\d$/.test(a.getAttribute('href') ?? ''));
    expect(links.map((a) => a.getAttribute('href')?.slice(-2))).toEqual(['01', '02', '03', '04', '05', '06']);
    // One primary action: Start Learning opens the first lesson.
    expect(screen.getByTestId('continue-learning')).toHaveAttribute('href', expect.stringMatching(/week-01$/));
    expect(screen.getByTestId('continue-learning')).toHaveTextContent(/Start Learning/);
  });

  it('lesson page shows every section, breadcrumbs and navigation', () => {
    at('/courses/logic-bloom/modules/code-explorers/week-02');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Human Robot/);
    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
    for (const id of ['hook', 'objectives', 'learn', 'vocabulary', 'guided', 'hands-on', 'challenge', 'debug', 'check', 'extension', 'expected']) {
      expect(document.getElementById(id), id).not.toBeNull();
    }
    expect(document.querySelector('a[rel="prev"]')).toHaveAttribute('href', '/courses/logic-bloom/modules/code-explorers/week-01');
    expect(document.querySelector('a[rel="next"]')).toHaveAttribute('href', '/courses/logic-bloom/modules/code-explorers/week-03');
    expect(screen.getByRole('link', { name: 'Back to Module 1' })).toBeInTheDocument();
  });

  it('unknown pages and wrong module/week combinations show Not found', () => {
    at('/nope');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/not found|can.t find/i);
  });

  it('a week in the wrong module is not found', () => {
    at('/courses/logic-bloom/modules/code-explorers/week-07');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/not found|can.t find/i);
  });

  it('source page lists AGPL components and the source download', async () => {
    at('/source');
    expect(screen.getByRole('link', { name: /source code \(ZIP\)/i })).toHaveAttribute('href', '/source/giast-codelab-source.zip');
    expect(await screen.findByText('@scratch/scratch-gui')).toBeInTheDocument();
  });

  it('privacy page says there is no tracking', () => {
    at('/privacy');
    expect(document.body.textContent).toMatch(/no (login|account)/i);
    expect(document.body.textContent).toMatch(/track/i);
  });

  it('the header has Scratch Lab and no About; About stays in the footer', () => {
    at('/');
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'Scratch Lab' })).toHaveAttribute('href', '/scratch-lab');
    expect(nav.queryByRole('link', { name: /About/ })).not.toBeInTheDocument();
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: /About/ })).toHaveAttribute('href', '/about');
  });

  it('My Work links a Scratch Lab project back to Scratch Lab', async () => {
    await putProject({ lessonId: 'lab', name: 'Scratch Lab project', data: new ArrayBuffer(10), size: 10, updatedAt: Date.now() });
    at('/my-work');
    expect(await screen.findByRole('link', { name: 'Scratch Lab project' })).toHaveAttribute('href', '/scratch-lab');
  });

  it('My Work lists saved projects and clears everything after confirmation', async () => {
    const user = userEvent.setup();
    await putProject({ lessonId: 'logic-bloom/week-07', name: 'Meet Scratch', data: new ArrayBuffer(10), size: 10, updatedAt: Date.now() });
    await kvSet('progress/logic-bloom/week-01', { check: 'complete' });
    at('/my-work');
    expect(await screen.findByText(/Meet Scratch/)).toBeInTheDocument();
    expect(screen.getByTestId('tab-scratch')).toHaveTextContent('Scratch (1)');
    // Two steps: open the panel (it lists what will go), then confirm in a dialog.
    await user.click(screen.getByTestId('delete-all-start'));
    expect(screen.getByTestId('delete-all-panel')).toHaveTextContent(/1 Scratch project/);
    await user.click(screen.getByTestId('delete-all-continue'));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: /yes, delete everything/i }));
    await waitFor(() => expect(screen.queryByText(/Meet Scratch/)).not.toBeInTheDocument());
  });
});

describe('every lesson renders in the browser DOM', () => {
  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))('%s', (_id, l) => {
    const { unmount } = at(lessonPath(l));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(l.title);
    expect(document.querySelectorAll('[data-activity-type]').length).toBeGreaterThanOrEqual(3);
    unmount();
  });
});

describe('GIAST Foundation Program pages', () => {
  it('home and course pages show the third course with grades, months and facts', () => {
    const { unmount } = at('/');
    expect(screen.getAllByRole('link', { name: /GIAST Foundation Program|Foundation/ }).length).toBeGreaterThan(0);
    unmount();
    at('/courses/foundation');
    expect(screen.getByRole('heading', { level: 1, name: /Foundation/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Grades' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Grade 4:/ })).toHaveAttribute('href', '/courses/foundation/modules/grade-4-python-builder');
    expect(document.body.textContent).toMatch(/Month 16:/);
    expect(document.body.textContent).toMatch(/64 weeks/);
  });

  it('grade page groups weeks by month and shows session types', () => {
    at('/courses/foundation/modules/grade-2-logic-builder');
    const months = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(months).toEqual(expect.arrayContaining([expect.stringMatching(/^Month 5:/), expect.stringMatching(/^Month 8:/)]));
    expect(document.body.textContent).toMatch(/Assessment/);
    expect(screen.getAllByRole('link').filter((a) => a.closest('.lesson-list') && /\/week-\d\d$/.test(a.getAttribute('href') ?? ''))).toHaveLength(16);
  });

  it('a lesson shows the full session plan, the 120-minute split, its PDF page and a visible adaptation', () => {
    at('/courses/foundation/modules/grade-4-python-builder/week-53');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Snake/);
    expect(document.body.textContent).toMatch(/Grade 4 · Month 14 · Week 53 of 64/);
    const plan = document.getElementById('session')!;
    expect(plan).not.toBeNull();
    expect(plan.textContent).toMatch(/Build steps/);
    expect(plan.textContent).toMatch(/Test & debug/);
    expect(plan.textContent).toMatch(/Present & peer review/);
    expect(plan.textContent).toMatch(/Total120/);
    expect(plan.textContent).toMatch(/page 64 /);
    expect(screen.getByRole('note', { name: /Browser adaptation/ })).toHaveTextContent(/CodeLab Browser GUI \(Tkinter-style compatibility\)/);
    expect(screen.getByRole('link', { name: 'Back to Grade 4' })).toBeInTheDocument();
  });

  it('the mock assessment shows the rubric and the practice self-check', () => {
    at('/courses/foundation/modules/grade-2-logic-builder/week-27');
    expect(document.getElementById('session')!.textContent).toMatch(/Score \/20/);
    expect(document.querySelector('[data-activity-type="rubric"]')).not.toBeNull();
    expect(document.body.textContent).toMatch(/not an instructor grade|instructor gives the real/i);
  });
});
