import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ActivityRenderer } from '../../src/activities/ActivityRenderer';
import type { Activity, ActivityStatus } from '../../src/activities/types';
import { clearAll, kvGet } from '../../src/storage/db';
import { ALL_LESSONS } from '../../src/courses';

let n = 0;
function show(activity: Activity) {
  const statuses: ActivityStatus[] = [];
  const key = `test/${++n}`;
  const utils = render(<ActivityRenderer activity={activity} storageKey={key} onStatusChange={(s) => statuses.push(s)} />);
  return { ...utils, statuses, key, last: () => statuses[statuses.length - 1] };
}

beforeEach(async () => {
  await clearAll();
});

describe('logic activities', () => {
  it('multiple choice: wrong then right, saves answers', async () => {
    const user = userEvent.setup();
    const a = show({ type: 'multiple-choice', title: 'Quiz', prompt: 'Pick the right answers.', questions: [{ q: 'What is 2+2?', options: ['3', '4', '5'], answer: 1 }] });
    await user.click(screen.getByLabelText('3'));
    await user.click(screen.getByRole('button', { name: 'Check answers' }));
    expect(a.last()).not.toBe('complete');
    await user.click(screen.getByLabelText('4'));
    await user.click(screen.getByRole('button', { name: 'Check answers' }));
    await waitFor(() => expect(a.last()).toBe('complete'));
    await waitFor(async () => expect(await kvGet(a.key)).toEqual([1]));
  });

  it('ordering: items start shuffled and can be put in order with the keyboard buttons', async () => {
    const user = userEvent.setup();
    const items = ['first', 'second', 'third'];
    const a = show({ type: 'ordering', title: 'Order', prompt: 'Put these in order.', items });
    const current = () => Array.from(document.querySelectorAll('.ordering-text')).map((e) => e.textContent);
    expect(current()).not.toEqual(items);
    for (let guard = 0; guard < 10 && current().join() !== items.join(); guard++) {
      const cur = current();
      const i = cur.findIndex((t, k) => t !== items[k]);
      const want = items[i];
      await user.click(screen.getByRole('button', { name: `Move "${want}" up` }));
    }
    expect(current()).toEqual(items);
    await user.click(screen.getByRole('button', { name: 'Check order' }));
    await waitFor(() => expect(a.last()).toBe('complete'));
  });

  it('find the error: pick the bug line, then the fix', async () => {
    const user = userEvent.setup();
    const a = show({ type: 'find-error', title: 'Bug', prompt: 'Find the bug in these steps.', lines: ['walk', 'jump into wall', 'sit'], errorLine: 1, fixes: [{ text: 'turn first', correct: true }, { text: 'jump higher', correct: false }], explain: 'Turn before moving.' });
    await user.click(screen.getByRole('button', { name: 'walk' }));
    expect(screen.getByText(/That line looks fine/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'jump into wall' }));
    await user.click(screen.getByRole('button', { name: 'jump higher' }));
    expect(screen.getByText(/would not fix/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'turn first' }));
    await waitFor(() => expect(a.last()).toBe('complete'));
  });
});

describe('grid rover', () => {
  it('runs a program, animates, and marks the puzzle solved', async () => {
    const user = userEvent.setup();
    const a = show({ type: 'grid-program', title: 'Rover', prompt: 'Drive the rover to the star.', world: { cols: 3, rows: 1, start: [0, 0], goal: [2, 0] } });
    await user.click(screen.getByRole('button', { name: 'Add right' }));
    await user.click(screen.getByRole('button', { name: 'Add right' }));
    await user.click(screen.getByRole('button', { name: /Run/ }));
    await waitFor(() => expect(a.last()).toBe('complete'), { timeout: 4000 });
    expect(screen.getAllByRole('status').some((s) => /goal|star|made it|well done|solved/i.test(s.textContent ?? ''))).toBe(true);
  });
});

describe('AI literacy', () => {
  it('rule builder: testing a perfect rule completes the activity', async () => {
    const user = userEvent.setup();
    const yi44 = ALL_LESSONS.flatMap((l) => [l.handsOn.activity, l.challenge.activity, l.debug.activity, l.check]).find((x) => x?.type === 'rule-builder');
    expect(yi44).toBeTruthy();
    const a = show(yi44 as Activity);
    await user.selectOptions(screen.getByLabelText('Feature'), 'has three eyes');
    expect(a.statuses).not.toContain('complete');
    await user.click(screen.getByRole('button', { name: /Test rule/ }));
    await waitFor(() => expect(a.last()).toBe('complete'));
    expect(screen.getByText(/Perfect split!/)).toBeInTheDocument();
  });

  it('classifier: train and test', async () => {
    const user = userEvent.setup();
    show({ type: 'classifier', title: 'Shapes', prompt: 'Teach the computer round and pointy.', dataset: 'shapes', questions: [] });
    for (const name of [/Circle/, /Triangle/]) await user.click(screen.getByRole('button', { name }));
    await user.click(screen.getByRole('button', { name: /Train/ }));
    expect(await screen.findAllByText(/Ball/)).not.toHaveLength(0);
  });
});

describe('engineering tools', () => {
  it('planner saves typed text and offers a text download', async () => {
    const user = userEvent.setup();
    const a = show({ type: 'planner', title: 'Plan', prompt: 'Plan your project here.', fields: [{ label: 'Idea', hint: 'e.g. a game' }] });
    await user.type(screen.getByLabelText(/Idea/), 'A maze game');
    await waitFor(async () => expect(JSON.stringify(await kvGet(a.key))).toContain('A maze game'));
    expect(screen.getByRole('button', { name: /Download as text/ })).toBeInTheDocument();
  });

  it('checklist completes when every item is ticked', async () => {
    const user = userEvent.setup();
    const a = show({ type: 'checklist', title: 'Tests', prompt: 'Tick every test you ran.', items: ['Green flag starts', 'Score resets'] });
    for (const cb of screen.getAllByRole('checkbox')) await user.click(cb);
    await waitFor(() => expect(a.last()).toBe('complete'));
  });
});

describe('every activity in the curriculum mounts without crashing', () => {
  const all = ALL_LESSONS.flatMap((l) => [l.handsOn.activity, l.debug.activity, l.check, ...(l.challenge.activity ? [l.challenge.activity] : [])]);
  it(`renders ${all.length} activities`, () => {
    for (const act of all) {
      const { unmount, container } = render(<ActivityRenderer activity={act} storageKey={`mount/${act.title}`} onStatusChange={() => undefined} />);
      expect(within(container).queryByRole('alert')).toBeNull();
      unmount();
    }
    // 587 activities since the Foundation Program was added: allow for slow, busy machines.
  }, 120_000);
});
