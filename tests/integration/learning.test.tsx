/** The child-first lesson page, completion, progress, Continue Learning, code examples and navigation. */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../src/app/routes';
import { CodeBlock } from '../../src/components/CodeBlock';
import { ALL_LESSONS, getCourse, lessonPath } from '../../src/courses';
import { flushLearner, getLearner, resetLearnerForTests } from '../../src/progress/store';
import { clearAll, kvSet } from '../../src/storage/db';

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
const LB2 = ALL_LESSONS.find((l) => l.id === 'logic-bloom/week-02')!;

beforeEach(async () => {
  await clearAll();
  resetLearnerForTests();
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
});

describe('child-first lesson page', () => {
  it('shows Learn, Try, Make, Quiz, Finish in that order, then a collapsed For Teachers section', () => {
    at(lessonPath(LB2));
    const order = ['learn', 'try', 'make', 'check', 'finish', 'teachers'].map((id) => document.getElementById(id)!);
    order.forEach((el) => expect(el).toBeInTheDocument());
    for (let i = 1; i < order.length; i++) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const teachers = document.getElementById('teachers') as HTMLDetailsElement;
    expect(teachers.tagName).toBe('DETAILS');
    expect(teachers.open).toBe(false);
    expect(within(teachers).getByText(/For Teachers/)).toBeInTheDocument();
    const toc = screen.getByRole('navigation', { name: 'On this page' });
    expect(within(toc).getAllByRole('link').map((a) => a.textContent)).toEqual(['1 Learn', '2 Try', '3 Make', '4 Quiz', '5 Finish', 'For Teachers']);
  });

  it('Week 5 child view uses Python Lab with no Google Colab; Colab stays for teachers', () => {
    const l = ALL_LESSONS.find((x) => x.id === 'foundation/week-05')!;
    at(lessonPath(l));
    const teachers = document.getElementById('teachers')!;
    const childText = [...document.querySelectorAll('.lesson-section')].map((s) => s.textContent).join(' ');
    expect(childText).not.toMatch(/colab|shift\+enter/i);
    expect(childText).toMatch(/Python Lab/);
    expect(teachers.textContent).toMatch(/Colab/);
  });

  it('Week 1 says what the child makes (not a stray number)', () => {
    const l = ALL_LESSONS.find((x) => x.id === 'foundation/week-01')!;
    at(lessonPath(l));
    const expected = document.getElementById('expected')!;
    expect(expected.textContent).toMatch(/What you are making/);
    expect(expected.querySelector('.expected')!.textContent!.trim()).not.toMatch(/^20\b/);
  });

  it('success criteria are real checkboxes that are remembered and do not complete the lesson', async () => {
    const user = userEvent.setup();
    at(lessonPath(LB2));
    const boxes = within(document.getElementById('challenge')!).getAllByRole('checkbox');
    expect(boxes.length).toBe(LB2.challenge.criteria.length);
    await user.click(boxes[0]);
    expect(boxes[0]).toBeChecked();
    expect(getLearner().state.criteria[LB2.id]).toEqual([0]);
    expect(getLearner().state.completions[LB2.id]).toBeUndefined();
  });
});

describe('completion and progress', () => {
  it('opening a lesson does not complete it; "I Finished This Lesson" does, and it shows everywhere', async () => {
    const user = userEvent.setup();
    const { unmount } = at(lessonPath(LB2));
    const btn = await screen.findByTestId('finish-button');
    await waitFor(() => expect(btn).toBeEnabled());
    expect(getLearner().state.completions[LB2.id]).toBeUndefined();
    expect(btn).toHaveTextContent('I Finished This Lesson');
    await user.click(btn);
    expect(await screen.findByText('Completed ✓')).toBeDisabled();
    expect(screen.getByTestId('lesson-status')).toHaveTextContent(/✓ Completed/);
    expect(getLearner().state.completions[LB2.id].how).toBe('manual');
    await flushLearner();
    unmount();

    // Module page: tick and progress.
    const mod = at(`/courses/logic-bloom/modules/${LB2.moduleSlug}`);
    const row = screen.getByRole('link', { name: new RegExp(LB2.title) });
    expect(row).toHaveTextContent(/✓ Completed/);
    expect(screen.getAllByTestId('progress-bar')[0]).toHaveTextContent(/1 of 6 lessons complete/);
    mod.unmount();

    // Course page: unique lesson count and Continue Learning to the next lesson.
    const course = getCourse('logic-bloom')!;
    const total = course.modules.reduce((n, m) => n + m.lessons.length, 0);
    const c = at('/courses/logic-bloom');
    expect(screen.getAllByTestId('progress-bar')[0]).toHaveTextContent(new RegExp(`1 of ${total} lessons complete`));
    expect(screen.getByTestId('continue-learning')).toHaveTextContent(/Continue Learning/);
    expect(screen.getByTestId('continue-learning')).toHaveAttribute('href', expect.stringMatching(/week-03$/));
    c.unmount();

    // Home: Continue learning and rewards.
    at('/');
    expect(await screen.findByRole('heading', { name: 'Continue learning' })).toBeInTheDocument();
    expect(screen.getByTestId('rewards')).toHaveTextContent(/1 lesson finished/);
  });

  it('a lesson whose required parts were finished before (v1.3.0 progress) shows as completed', async () => {
    await kvSet(`progress/${LB2.id}`, { 'hands-on': 'complete', debug: 'complete', check: 'complete' });
    at(lessonPath(LB2));
    expect(await screen.findByText('Completed ✓')).toBeInTheDocument();
    expect(getLearner().state.stars[LB2.id]).toBe(3);
  });

  it('each course card has one primary Start Learning button and its age; Pick this if… is on the course page', () => {
    at('/courses');
    const cards = document.querySelectorAll('.course-card');
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      expect(card.querySelectorAll('.btn.primary')).toHaveLength(1);
      expect(within(card as HTMLElement).getByText(/Start Learning/)).toBeInTheDocument();
      expect(within(card as HTMLElement).getByText(/Ages? \d/)).toBeInTheDocument();
    }
    expect(screen.getAllByRole('link', { name: /NextGen Coders Lab/ }).length).toBeGreaterThanOrEqual(2);
  });
});

describe('controls', () => {
  it('a disabled Check button says why', () => {
    const l = ALL_LESSONS.find((x) => x.check.type === 'multiple-choice')!;
    at(lessonPath(l));
    const quiz = document.getElementById('check')!;
    const btn = within(quiz).getAllByRole('button', { name: /Check answers/ })[0];
    expect(btn).toBeDisabled();
    const reason = document.getElementById(btn.getAttribute('aria-describedby')!)!;
    expect(reason.textContent).toMatch(/Answer \d+ more question/);
  });

  it('the mobile menu button opens and closes the main navigation', async () => {
    const user = userEvent.setup();
    at('/');
    const menu = screen.getByRole('button', { name: /Menu/ });
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    await user.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('main-nav')).toHaveClass('open');
    await user.keyboard('{Escape}');
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });

  it('code examples copy the exact code and Run This hands it over', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const onRun = vi.fn();
    const ex = { title: 'Loop', language: 'python' as const, code: 'for i in range(3):\n    print(i)\n' };
    render(<CodeBlock example={ex} onRun={onRun} />);
    expect(document.querySelectorAll('.code-line')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Copy Code: Loop' }));
    expect(writeText).toHaveBeenCalledWith(ex.code);
    expect(await screen.findByText(/Copied/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Run This/ }));
    expect(onRun).toHaveBeenCalledWith(ex);
  });
});
