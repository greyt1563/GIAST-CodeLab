// @vitest-environment node
/**
 * Runs every Advanced Program Python Lab starter and solution in real Pyodide
 * (replay input mode, as in the browser), answering input() prompts with the
 * lesson's sampleInputs. Each must finish without a Python error, print
 * something, and the starter must differ from the solution. Programs that use
 * only the browser-available standard library are allowed (no pandas, numpy,
 * scikit-learn, Flask or network access).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { ADVANCED_CONTENT } from '../../content/advanced';
import type { AdvancedLessonContent, PythonEnvironment } from '../../src/courses/types';
import type { RunResult, WorkerToMain } from '../../src/python/protocol';
import { setupSession, type PyodideLike, type PythonSession } from '../../src/python/session';

const ROOT = join(__dirname, '../..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

let session: PythonSession;
let msgs: WorkerToMain[] = [];
const out = () => msgs.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join('');
const err = () => msgs.filter((m) => m.type === 'stderr').map((m) => (m as { text: string }).text).join('');

function runWithAnswers(code: string, sample: string[]) {
  const answers = [...sample];
  const given: string[] = [];
  let shown = 0;
  let stdout = '';
  let stderr = '';
  for (let i = 0; i < 80; i++) {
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

const pyWeeks = ADVANCED_CONTENT.filter((c) => c.environment?.kind === 'python');
const env = (c: AdvancedLessonContent) => c.environment as PythonEnvironment;
const FORBIDDEN = /^\s*(import|from)\s+(pandas|numpy|sklearn|scikit_learn|flask|requests|matplotlib|joblib)\b/m;

beforeAll(async () => {
  const py = (await loadPyodide()) as unknown as PyodideLike;
  session = setupSession(py, (m) => msgs.push(m), {
    outputLimit: 80_000,
    turtleSource: read('src/python/py/turtle.py'),
    harnessSource: read('src/python/py/harness.py'),
    tkinterSources: { '__init__.py': read('src/python/py/tkinter/__init__.py'), 'messagebox.py': read('src/python/py/tkinter/messagebox.py') },
    inputMode: 'replay',
  });
}, 180_000);

describe('Advanced Program Python Lab lessons', () => {
  it('uses Python Lab in many weeks, with unique starter files and no unavailable libraries', () => {
    expect(pyWeeks.length).toBeGreaterThanOrEqual(30);
    expect(new Set(pyWeeks.map((c) => env(c).file)).size).toBe(pyWeeks.length);
    for (const c of pyWeeks) {
      expect(env(c).file, `week ${c.week}`).toMatch(/^[a-z0-9_-]+\.py$/);
      expect(env(c).starter, `week ${c.week}`).not.toEqual(env(c).solution);
      expect(env(c).starter, `week ${c.week}`).not.toMatch(FORBIDDEN);
      expect(env(c).solution, `week ${c.week}`).not.toMatch(FORBIDDEN);
    }
  });

  const cases = pyWeeks.flatMap((c) => [[`week ${c.week} starter`, c, 'starter'] as const, [`week ${c.week} solution`, c, 'solution'] as const]);
  it.each(cases)('%s runs without errors', (_name, c, which) => {
    const e = env(c);
    const code = which === 'starter' ? e.starter : e.solution;
    const r = runWithAnswers(code, e.sampleInputs ?? []);
    expect(r.result.ok, `week ${c.week} ${which}: ${r.stderr}${JSON.stringify(r.result)}`).toBe(true);
    expect(r.stderr, `week ${c.week} ${which}`).toBe('');
    expect(r.stdout.trim().length, `week ${c.week} ${which} prints something`).toBeGreaterThan(0);
  });
});
