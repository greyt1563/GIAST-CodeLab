// @vitest-environment node
/**
 * Runs every Foundation Program starter and solution program in real Pyodide
 * (replay input mode, the same path Safari uses), answering input() prompts
 * with the lesson's sampleInputs. GUI programs must open a window and leave no
 * Python error; the Snake game is also played a few steps with arrow keys.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../../src/courses';
import type { PythonEnvironment } from '../../src/courses/types';
import type { RunResult, WorkerToMain } from '../../src/python/protocol';
import { setupSession, type PyodideLike, type PythonSession } from '../../src/python/session';

const ROOT = join(__dirname, '../..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

let session: PythonSession;
let msgs: WorkerToMain[] = [];
const out = () => msgs.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join('');
const err = () => msgs.filter((m) => m.type === 'stderr').map((m) => (m as { text: string }).text).join('');
const lastGui = () => {
  const g = msgs.filter((m) => m.type === 'gui');
  return g.length ? JSON.parse((g[g.length - 1] as { json: string }).json) : null;
};

function runWithAnswers(code: string, sample: string[]) {
  const answers = [...sample];
  const given: string[] = [];
  let shown = 0;
  let stdout = '';
  let stderr = '';
  for (let i = 0; i < 60; i++) {
    msgs = [];
    const result: RunResult = session.run(code, { answers: given, skipChars: shown, seed: 7 });
    const o = out();
    shown += o.length;
    stdout += o;
    stderr += err();
    if (!result.ok && result.type === '__giast_need_input__') {
      if (!answers.length) throw new Error(`Program asked for more input than sampleInputs provides: ${(result as { prompt: string }).prompt}`);
      given.push(answers.shift()!);
      continue;
    }
    return { result, stdout, stderr, unusedAnswers: answers.length };
  }
  throw new Error('too many input rounds');
}

const foundation = ALL_LESSONS.filter((l) => l.course === 'foundation');
const pyLessons = foundation.filter((l) => l.environment?.kind === 'python');
const env = (l: (typeof foundation)[number]) => l.environment as PythonEnvironment;

beforeAll(async () => {
  const py = (await loadPyodide()) as unknown as PyodideLike;
  session = setupSession(py, (m) => msgs.push(m), {
    outputLimit: 50_000,
    turtleSource: read('src/python/py/turtle.py'),
    harnessSource: read('src/python/py/harness.py'),
    tkinterSources: { '__init__.py': read('src/python/py/tkinter/__init__.py'), 'messagebox.py': read('src/python/py/tkinter/messagebox.py') },
    inputMode: 'replay',
  });
}, 180_000);

describe('Foundation Python Lab lessons', () => {
  it('has a Python Lab environment for most weeks, with unique starter files', () => {
    expect(pyLessons.length).toBeGreaterThanOrEqual(50);
    expect(new Set(pyLessons.map((l) => env(l).file)).size).toBe(pyLessons.length);
    for (const l of pyLessons) {
      expect(env(l).turtle).toBe(false);
      expect(env(l).file).toMatch(/\.py$/);
      expect(env(l).starter).not.toEqual(env(l).solution);
    }
  });

  const cases = pyLessons.flatMap((l) => [
    [`${l.id} starter`, l, 'starter'] as const,
    [`${l.id} solution`, l, 'solution'] as const,
  ]);
  it.each(cases)('%s runs without errors', (_name, l, which) => {
    const e = env(l);
    const code = which === 'starter' ? e.starter : e.solution;
    const r = runWithAnswers(code, e.sampleInputs ?? []);
    expect(r.result.ok, `${l.id} ${which}: ${r.stderr}${JSON.stringify(r.result)}`).toBe(true);
    expect(r.stderr, `${l.id} ${which}`).toBe('');
    const usesTk = /import tkinter/.test(code);
    if (usesTk) expect((r.result as { gui?: boolean }).gui, `${l.id} ${which} should leave a window open`).toBe(true);
    else expect(r.stdout.trim().length, `${l.id} ${which} prints something`).toBeGreaterThan(0);
  });
});

describe('Week 53 Snake game logic', () => {
  const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));
  type Item = { kind: string; tags: string[]; coords: number[]; opts: Record<string, unknown> };
  type Widget = { type: string; text: string; items?: Item[] };
  const widgets = () => lastGui().widgets as Widget[];
  const items = () => widgets().find((w) => w.type === 'canvas')!.items!;
  const head = () => items().filter((i) => i.tags.includes('snake'))[0].coords;
  const labels = () => widgets().filter((w) => w.type === 'label').map((w) => w.text);

  it('moves on the after() loop, turns with arrow keys, pauses, ends at the wall and restarts', async () => {
    const snake = foundation.find((l) => l.week === 53)!;
    msgs = [];
    const r = session.run(env(snake).starter, { seed: 3 });
    expect(r.ok).toBe(true);
    expect(items().filter((i) => i.tags.includes('food'))).toHaveLength(1);
    expect(items().filter((i) => i.tags.includes('snake'))).toHaveLength(3);
    expect(head()[0]).toBe(100);
    await wait(500);
    expect(head()[0]).toBeGreaterThan(100); // moved right on its own
    session.guiEvent({ kind: 'key', keysym: 'Left', char: '' }); // reversing is ignored
    session.guiEvent({ kind: 'key', keysym: 'Down', char: '' });
    const y = head()[1];
    await wait(400);
    expect(head()[1]).toBeGreaterThan(y); // turned down
    session.guiEvent({ kind: 'key', keysym: 'space', char: ' ' });
    const paused = head().join(',');
    expect(labels().join(' ')).toMatch(/Paused/);
    await wait(450);
    expect(head().join(',')).toBe(paused);
    session.guiEvent({ kind: 'key', keysym: 'space', char: ' ' });
    await wait(2500); // keeps going down until it hits the bottom wall
    expect(items().some((i) => i.tags.includes('gameover'))).toBe(true);
    expect(labels().join(' ')).toMatch(/Game over/);
    session.guiEvent({ kind: 'key', keysym: 'r', char: 'r' });
    expect(items().some((i) => i.tags.includes('gameover'))).toBe(false);
    expect(labels()).toContain('Score: 0');
    expect(head()[0]).toBe(100);
    session.guiEvent({ kind: 'close' });
    await wait(50);
    expect(session.pendingTimers()).toBe(0);
  }, 20_000);
});
