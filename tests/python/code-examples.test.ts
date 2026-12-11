// @vitest-environment node
/** Runs every lesson code example and every Python Lab example in real Pyodide. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { CODE_EXAMPLES } from '../../content/code-examples';
import { PYTHON_LAB_EXAMPLES } from '../../content/python-lab-examples';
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


const lessonExamples = Object.entries(CODE_EXAMPLES).flatMap(([id, list]) => list.filter((e) => e.language === 'python').map((e) => [`${id}: ${e.title}`, e] as const));
const labExamples = PYTHON_LAB_EXAMPLES.map((e) => [`Python Lab: ${e.title}`, { ...e, language: 'python' as const }] as const);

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

/**
 * Every formatted code example that a lesson shows (and that "Run This" sends to
 * Python Lab) runs in real Pyodide. An example marked "broken" in its title is
 * the bug-hunt version and must fail; every other one must run without error.
 */
describe('lesson code examples run in Python Lab', () => {
  it.each([...lessonExamples, ...labExamples])('%s', (_name, ex) => {
    const sample = 'sampleInputs' in ex && ex.sampleInputs ? ex.sampleInputs : ['5', '3', '7', '2', 'yes', 'no', 'Sam', '4', '6', '1'];
    // After the sample answers, try 1..20 so guessing games always finish.
    const r = runWithAnswers(ex.code, [...sample, ...Array.from({ length: 20 }, (_, i) => String(i + 1))]);
    if (/broken|bug/i.test(ex.title)) expect(r.result.ok).toBe(false);
    else {
      if (!r.result.ok) throw new Error(`${r.stderr}\n${JSON.stringify(r.result)}`);
      expect(r.result.ok).toBe(true);
    }
  }, 60_000);
});
