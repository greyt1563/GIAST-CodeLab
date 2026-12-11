/**
 * Python Lab page: the Turtle drawing panel is shown only for programs that
 * use turtle, behind a "Show Turtle drawing" / "Hide Turtle drawing" toggle,
 * and Output always stays on the page. The Python worker is replaced by a
 * scripted fake here; the real detection (in harness.py, with real Pyodide)
 * is covered by runtime.test.ts and the real browser by tests/e2e.
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ControllerEvents, RunOutcome } from '../../src/python/controller';
import { clearAll } from '../../src/storage/db';

type Script = (ev: ControllerEvents, answer: () => Promise<string>) => Promise<RunOutcome>;

const h = vi.hoisted(() => ({ scripts: [] as unknown[], resolveAnswer: null as null | ((v: string) => void) }));

vi.mock('../../src/python/controller', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../src/python/controller')>();
  class FakeController {
    timeoutMs = 5000;
    inputMode = 'shared';
    constructor(private ev: ControllerEvents) {}
    async start() {
      this.ev.onStatus?.('ready');
      this.ev.onReady?.({ loadMs: 1, version: 'test' });
    }
    async run(): Promise<RunOutcome> {
      const script = h.scripts.shift() as Script;
      this.ev.onStatus?.('running');
      // Every real run starts with a turtle reset (turtle.py _reset_module).
      this.ev.onTurtle?.(JSON.stringify([{ c: 'reset', w: 800, h: 600 }]));
      const answer = () =>
        new Promise<string>((resolve) => {
          h.resolveAnswer = resolve;
        });
      const out = await script(this.ev, answer);
      this.ev.onStatus?.('ready');
      return out;
    }
    provideInput(v: string) {
      this.ev.onStatus?.('running');
      h.resolveAnswer?.(v);
    }
    stop() {}
    async reset() {}
    sendGuiEvent() {}
    sendGuiInput() {}
    dispose() {}
  }
  return { ...orig, PythonController: FakeController };
});

const { PythonWorkspace } = await import('../../src/python/PythonWorkspace');

const finished = (turtle = false): RunOutcome => ({ kind: 'finished', ms: 3, result: turtle ? { ok: true, turtle: true } : { ok: true } });
const line = (i: number) => ({ c: 'line', t: 1, x1: i * 10, y1: 0, x2: i * 10 + 10, y2: 0, col: 'black', w: 1 });

const ordinary: Script = async (ev) => {
  ev.onStdout?.('Hello World\n');
  return finished();
};
const turtle = (n: number): Script => async (ev) => {
  ev.onTurtleUsed?.(); // harness: the moment "import turtle" runs
  ev.onTurtle?.(JSON.stringify(Array.from({ length: n }, (_, i) => line(i))));
  return finished(true);
};
const askName = (usesTurtle: boolean): Script => async (ev, answer) => {
  if (usesTurtle) ev.onTurtleUsed?.();
  ev.onStdout?.('Enter your name: ');
  ev.onInputRequest?.('Enter your name: ');
  const name = await answer();
  ev.onStdout?.(`${name}\nHello ${name}\n`);
  return finished(usesTurtle);
};

async function setup() {
  const user = userEvent.setup();
  render(<PythonWorkspace slot="lab-test" name="Test" starter={'print("Hello World")\n'} />);
  await waitFor(() => expect(screen.getByTestId('py-status')).toHaveTextContent('Python ready'));
  await waitFor(() => expect(screen.getByRole('button', { name: '▶ Run' })).toBeEnabled());
  const runWith = async (script: Script) => {
    h.scripts.push(script);
    await user.click(screen.getByRole('button', { name: '▶ Run' }));
  };
  return { user, runWith };
}

const toggle = () => screen.queryByTestId('turtle-toggle');
const output = () => screen.getByTestId('py-console');

beforeEach(async () => {
  h.scripts = [];
  h.resolveAnswer = null;
  await clearAll();
});

describe('Python Lab: conditional Turtle drawing panel', () => {
  it('shows no Turtle panel, canvas or toggle before anything has run', async () => {
    await setup();
    expect(toggle()).toBeNull();
    expect(screen.queryByTestId('turtle-canvas')).toBeNull();
    expect(screen.queryByText('Turtle drawing')).toBeNull();
    expect(output()).toBeVisible();
  });

  it('1. print("Hello World"): no Turtle panel or toggle, Output visible', async () => {
    const { runWith } = await setup();
    await runWith(ordinary);
    await waitFor(() => expect(output()).toHaveTextContent('Hello World'));
    expect(toggle()).toBeNull();
    expect(screen.queryByTestId('turtle-canvas')).toBeNull();
    expect(screen.queryByRole('button', { name: /Turtle drawing/ })).toBeNull();
    expect(output()).toBeVisible();
    // Existing Output controls are kept.
    expect(screen.getByRole('button', { name: 'Clear output' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Restart Python' })).toBeVisible();
  });

  it('2. input() program: no Turtle panel while asking or after, and input works', async () => {
    const { user, runWith } = await setup();
    await runWith(askName(false));
    const box = await screen.findByTestId('py-input');
    expect(toggle()).toBeNull();
    await user.type(box, 'Ada{Enter}');
    await waitFor(() => expect(output()).toHaveTextContent('Hello Ada'));
    expect(output().textContent).toContain('Enter your name: Ada\nHello Ada\n'); // line breaks kept
    expect(toggle()).toBeNull();
    expect(output()).toBeVisible();
  });

  it('3. import turtle: toggle appears collapsed; expanding shows the drawing; Output stays visible', async () => {
    const { user, runWith } = await setup();
    await runWith(turtle(1));
    const t = await screen.findByRole('button', { name: 'Show Turtle drawing' });
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByTestId('turtle-canvas')).not.toBeVisible(); // collapsed by default
    expect(output()).toBeVisible();
    await user.click(t);
    expect(t).toHaveTextContent('Hide Turtle drawing');
    expect(t).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('turtle-canvas')).toBeVisible();
    expect(screen.getByTestId('turtle-info')).toHaveAttribute('data-items', '1');
    expect(screen.getByRole('button', { name: 'Save PNG' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Save SVG' })).toBeVisible();
    expect(output()).toBeVisible();
  });

  it('4. many drawing commands: hiding and showing keeps the same drawing (no rerun, no clear)', async () => {
    const { user, runWith } = await setup();
    await runWith(turtle(12));
    const t = await screen.findByTestId('turtle-toggle');
    await user.click(t);
    const canvas = screen.getByTestId('turtle-canvas');
    expect(screen.getByTestId('turtle-info')).toHaveAttribute('data-items', '12');
    await user.click(t); // hide
    expect(t).toHaveTextContent('Show Turtle drawing');
    expect(screen.getByTestId('turtle-canvas')).not.toBeVisible();
    await user.click(t); // show again
    expect(screen.getByTestId('turtle-canvas')).toBe(canvas); // same canvas element, never remounted
    expect(screen.getByTestId('turtle-info')).toHaveAttribute('data-items', '12');
    expect(h.scripts).toHaveLength(0); // nothing ran again
    expect(screen.getByTestId('py-status')).toHaveTextContent('Python ready');
  });

  it('5. switching from a turtle program to ordinary Python removes the toggle and panel', async () => {
    const { user, runWith } = await setup();
    await runWith(turtle(4));
    await user.click(await screen.findByTestId('turtle-toggle'));
    expect(screen.getByTestId('turtle-canvas')).toBeVisible();
    await runWith(ordinary);
    await waitFor(() => expect(toggle()).toBeNull());
    expect(screen.queryByTestId('turtle-canvas')).toBeNull();
    expect(screen.queryByTestId('turtle-pane')).toBeNull();
    expect(output()).toHaveTextContent('Hello World');
    // A later turtle program starts collapsed again.
    await runWith(turtle(2));
    expect(await screen.findByRole('button', { name: 'Show Turtle drawing' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('an ordinary input() program after a turtle program drops the stale panel while it waits', async () => {
    const { user, runWith } = await setup();
    await runWith(turtle(3));
    await screen.findByTestId('turtle-toggle');
    await runWith(askName(false));
    await screen.findByTestId('py-input');
    expect(toggle()).toBeNull();
    await user.type(screen.getByTestId('py-input'), 'Bo{Enter}');
    await waitFor(() => expect(output()).toHaveTextContent('Hello Bo'));
    expect(toggle()).toBeNull();
  });

  it('a turtle program waiting for input() already shows its toggle, and the open panel stays open across runs', async () => {
    const { user, runWith } = await setup();
    await runWith(turtle(2));
    await user.click(await screen.findByTestId('turtle-toggle'));
    await runWith(askName(true));
    await screen.findByTestId('py-input');
    expect(toggle()).toHaveTextContent('Hide Turtle drawing');
    await act(async () => {
      await user.type(screen.getByTestId('py-input'), 'Cy{Enter}');
    });
    await waitFor(() => expect(output()).toHaveTextContent('Hello Cy'));
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });
});
