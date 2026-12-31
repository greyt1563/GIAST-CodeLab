// @vitest-environment node
/** Notebook cells in real Pyodide: shared variables, values, tracebacks, turtle, windows, input() and interrupting. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { NOTEBOOK_STARTER } from '../../content/python-lab-examples';
import { parseCells } from '../../src/python/notebook';
import type { RunError, RunOk, RunOptions, WorkerToMain } from '../../src/python/protocol';
import { setupSession, type PyodideLike, type PythonSession } from '../../src/python/session';
import { parseBatch } from '../../src/python/turtleScene';

const read = (p: string) => readFileSync(join(__dirname, '../../src/python', p), 'utf8');
let session: PythonSession;
let msgs: WorkerToMain[] = [];
const interrupt = new Int32Array(new SharedArrayBuffer(4));
let onOutput: (() => void) | null = null;
let runs = 0;

function cell(id: number, code: string, options: RunOptions = {}) {
  msgs = [];
  const result = session.run(code, { cell: id, run: ++runs, ...options });
  const cmds = msgs.filter((m) => m.type === 'turtle').flatMap((m) => parseBatch((m as { json: string }).json));
  const guis = msgs.filter((m) => m.type === 'gui').map((m) => JSON.parse((m as { json: string }).json) as { open: boolean; run: number; widgets: { type: string }[] });
  return { result, value: (result as RunOk).value, error: result as RunError, out: msgs.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join(''), cmds, gui: guis.at(-1) };
}
const kinds = (r: { cmds: Record<string, unknown>[] }) => r.cmds.map((c) => c.c);

beforeAll(async () => {
  const py = (await loadPyodide()) as unknown as PyodideLike;
  session = setupSession(py, (m) => { msgs.push(m); if (m.type === 'stdout') onOutput?.(); }, {
    outputLimit: 5_000,
    turtleSource: read('py/turtle.py'),
    harnessSource: read('py/harness.py'),
    tkinterSources: { '__init__.py': read('py/tkinter/__init__.py'), 'messagebox.py': read('py/tkinter/messagebox.py') },
  });
  py.setInterruptBuffer!(interrupt);
}, 120_000);

describe('cells share one Python', () => {
  it('later cells use variables, functions and imports; lesson programs stay separate', () => {
    cell(1, 'import math\nscore = 10\ndef double(n):\n    return n * 2');
    expect(cell(2, 'score = double(score)\nprint(score, math.floor(2.5))').out).toBe('20 2\n');
    expect((session.run('print(score)') as RunError).type).toBe('NameError');
    expect(cell(3, 'print(score)').out).toBe('20\n');
  });
  it('shows the value of the last line, like Jupyter', () => {
    expect(cell(1, 'total = 3\ntotal * 2').value).toBe('6');
    expect(cell(1, '"hi"').value).toBe("'hi'");
    for (const code of ['total', 'total;', 'print(1)', 'x = 5', '', '# note', 'None']) expect(cell(1, code).value, code).toBe(code === 'total' ? '3' : undefined);
  });
  it('tracebacks name both cells and highlight the line in the cell that ran', () => {
    cell(4, 'def half(n):\n    return n / 0');
    const { error } = cell(5, 'x = 1\n\nhalf(x)');
    expect(error.type).toBe('ZeroDivisionError');
    expect(error.line).toBe(3);
    expect(error.traceback).toMatch(/File "<cell-5>", line 3[\s\S]*File "<cell-4>", line 2, in half/);
    const bad = cell(6, 'x = 1\nfor i in range(3)\n    pass').error;
    expect([bad.type, bad.line]).toEqual(['SyntaxError', 2]);
    expect(cell(6, 'return 5').error.type).toBe('SyntaxError');
  });
  it('runs the starter cells in order', () => {
    const r = parseCells(NOTEBOOK_STARTER).map((code, i) => cell(20 + i, code));
    expect(r.map((x) => x.result.ok)).toEqual([true, true, true]);
    expect(r[1].out).toBe('Next year Ana will be 11\n');
    expect(r[2].cmds.length).toBeGreaterThan(20);
  });
});

describe('turtle across cells', () => {
  it('a later cell continues the drawing; running the import cell again starts over', () => {
    const first = 'import turtle\nt = turtle.Turtle()\nt.forward(100)';
    expect(kinds(cell(1, first))[0]).toBe('reset');
    const second = cell(2, 't.left(90)\nt.forward(50)');
    expect(kinds(second)).not.toContain('reset');
    expect(second.cmds.find((c) => c.c === 'line')).toMatchObject({ x1: 100, y1: 0, x2: 100, y2: 50 });
    // Repeating the import while using the old turtle still continues.
    expect(kinds(cell(3, 'import turtle\nt.forward(10)'))).not.toContain('reset');
    const again = cell(1, first);
    expect(kinds(again)[0]).toBe('reset');
    expect(again.cmds.find((c) => c.c === 'line')).toMatchObject({ x1: 0, y1: 0, x2: 100, y2: 0 });
    expect(kinds(cell(4, 'print(1)'))).toEqual([]);
  });
});

describe('app windows across cells', () => {
  it('a later cell adds to an open window; a new window replaces the one of an earlier cell', () => {
    const a = cell(1, 'import tkinter as tk\nwin = tk.Tk()\nlab = tk.Label(win, text="one")\nlab.pack()');
    expect(a.gui?.open).toBe(true);
    const b = cell(2, 'tk.Button(win, text="b").pack()');
    expect(b.result.ok).toBe(true);
    expect(b.gui?.run).toBe(a.gui?.run);
    expect(b.gui?.widgets.map((w) => w.type)).toEqual(['tk', 'label', 'button']);
    const c = cell(3, 'win2 = tk.Tk()');
    expect(c.result.ok).toBe(true);
    expect(c.gui?.run).toBe(runs);
    expect(c.gui?.widgets).toHaveLength(1);
    expect(cell(4, 'tk.Tk()\ntk.Tk()').error.type).toBe('TclError');
    cell(5, 'win3 = tk.Tk()\nwin3.destroy()');
  });
});

describe('input() in replay mode', () => {
  it('running the cell again for an answer does not repeat its changes', () => {
    cell(1, 'count = 0\nnames = []\nimport turtle\nt = turtle.Turtle()');
    const code = 'count += 1\nnames.append("x")\nt.forward(10)\na = input("A? ")\nnames.append(a)\nb = input("B? ")\nprint(count, names, t.xcor(), a, b)';
    expect((cell(2, code).result as { type: string }).type).toBe('__giast_need_input__');
    cell(2, code, { answers: ['p'] });
    const done = cell(2, code, { answers: ['p', 'q'] });
    expect(done.out).toContain("1 ['x', 'p'] 10.0 p q\n");
    expect(cell(3, 'count').value).toBe('1');
  });
});

describe('stopping', () => {
  it('an interrupt ends an endless loop and keeps the variables', () => {
    cell(1, 'kept = 42');
    onOutput = () => Atomics.store(interrupt, 0, 2);
    const r = cell(2, 'print("go")\nwhile True:\n    try:\n        pass\n    except Exception:\n        pass');
    onOutput = null;
    Atomics.store(interrupt, 0, 0);
    expect(r.error.type).toBe('KeyboardInterrupt');
    expect(cell(3, 'kept').value).toBe('42');
  });
});
