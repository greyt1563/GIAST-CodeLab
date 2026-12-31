/**
 * Python Lab controller and storage tests: timeout, Stop, Reset, recovery,
 * output limit, .py import validation, autosave/restore, and separation from
 * Scratch projects. The worker is a fake here; the real worker is exercised by
 * tests/e2e/python.spec.ts in a browser.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clampTimeout, PythonController, type WorkerLike } from '../../src/python/controller';
import { checkPyBytes, deletePython, listPython, loadPython, PY_KEY_PREFIX, readPyFile, safePyName, savePython } from '../../src/python/files';
import type { MainToWorker, WorkerToMain } from '../../src/python/protocol';
import { applyCommand, emptyScene, parseBatch } from '../../src/python/turtleScene';
import { clearAll, getProject, kvKeys, listProjects, putProject } from '../../src/storage/db';

class FakeWorker implements WorkerLike {
  static all: FakeWorker[] = [];
  onmessage: ((ev: MessageEvent<WorkerToMain>) => void) | null = null;
  onerror: ((ev: ErrorEvent) => void) | null = null;
  sent: MainToWorker[] = [];
  terminated = false;
  constructor(public behaviour: 'ok' | 'hang' | 'flood' = 'ok') {
    FakeWorker.all.push(this);
  }
  postMessage(msg: MainToWorker) {
    this.sent.push(msg);
    queueMicrotask(() => {
      if (this.terminated) return;
      if (msg.type === 'init') this.emit({ type: 'ready', loadMs: 5, version: '314.0.8' });
      if (msg.type === 'run') {
        if (this.behaviour === 'hang') return; // an infinite loop: never answers
        if (this.behaviour === 'flood') {
          this.emit({ type: 'stdout', text: 'x'.repeat(100) });
          this.emit({ type: 'output-limit', limit: 100 });
          return;
        }
        this.emit({ type: 'stdout', text: `ran:${msg.code}\n` });
        this.emit({ type: 'done', id: msg.id, ms: 1, result: { ok: true } });
      }
    });
  }
  emit(data: WorkerToMain) {
    this.onmessage?.({ data } as MessageEvent<WorkerToMain>);
  }
  terminate() {
    this.terminated = true;
  }
}

function make(behaviours: ('ok' | 'hang' | 'flood')[], timeoutMs = 1000) {
  const out: string[] = [];
  const statuses: string[] = [];
  let i = 0;
  const c = new PythonController(
    { onStdout: (t) => out.push(t), onStatus: (s) => statuses.push(s) },
    { createWorker: () => new FakeWorker(behaviours[Math.min(i++, behaviours.length - 1)]), indexURL: 'http://x/pyodide/', timeoutMs },
  );
  return { c, out, statuses };
}

beforeEach(() => {
  FakeWorker.all = [];
});

describe('PythonController', () => {
  it('starts the worker with the self-hosted runtime URL and runs code', async () => {
    const { c, out } = make(['ok']);
    const r = await c.run('print(1)');
    expect(r.kind).toBe('finished');
    expect(out.join('')).toBe('ran:print(1)\n');
    expect(FakeWorker.all[0].sent[0]).toEqual({ type: 'init', indexURL: 'http://x/pyodide/', outputLimit: 50_000 });
    expect(c.getStatus()).toBe('ready');
  });

  it('17. times out an infinite loop, terminates the worker and starts a clean one (20. recovery)', async () => {
    vi.useFakeTimers();
    try {
      const { c, out } = make(['hang', 'ok'], 1000);
      const p = c.run('while True: pass');
      await vi.advanceTimersByTimeAsync(999);
      expect(FakeWorker.all[0].terminated).toBe(false);
      await vi.advanceTimersByTimeAsync(2);
      const r = await p;
      expect(r.kind).toBe('timeout');
      expect(FakeWorker.all[0].terminated).toBe(true);
      expect(FakeWorker.all).toHaveLength(2); // a fresh worker was started
      const again = await c.run('print(2)');
      expect(again.kind).toBe('finished');
      expect(out.join('')).toContain('ran:print(2)');
    } finally {
      vi.useRealTimers();
    }
  });

  it('18. Stop terminates the running worker immediately', async () => {
    const { c } = make(['hang', 'ok']);
    const p = c.run('while True: pass');
    await new Promise((r) => setTimeout(r, 5));
    expect(c.getStatus()).toBe('running');
    c.stop();
    expect((await p).kind).toBe('stopped');
    expect(FakeWorker.all[0].terminated).toBe(true);
    expect((await c.run('x')).kind).toBe('finished');
  });

  it('stops a program that floods the output', async () => {
    const { c } = make(['flood', 'ok']);
    const r = await c.run('flood');
    expect(r.kind).toBe('output-limit');
    expect(FakeWorker.all[0].terminated).toBe(true);
  });

  it('Reset throws the runtime away and loads a clean one', async () => {
    const { c } = make(['ok', 'ok']);
    await c.run('a = 1');
    await c.reset();
    expect(FakeWorker.all[0].terminated).toBe(true);
    expect(FakeWorker.all).toHaveLength(2);
    expect(c.getStatus()).toBe('ready');
  });

  it('forwards the turtle-used event so the page can show the Turtle toggle', async () => {
    let used = 0;
    const c = new PythonController({ onTurtleUsed: () => used++ }, { createWorker: () => new FakeWorker('ok'), indexURL: 'http://x/pyodide/' });
    await c.start();
    FakeWorker.all[0].emit({ type: 'turtle-used' });
    expect(used).toBe(1);
    c.dispose();
  });

  it('ignores messages from a terminated worker', async () => {
    const { c, out } = make(['hang', 'ok']);
    const p = c.run('x');
    await new Promise((r) => setTimeout(r, 5));
    c.stop();
    await p;
    FakeWorker.all[0].onmessage?.({ data: { type: 'stdout', text: 'ghost' } } as MessageEvent<WorkerToMain>);
    expect(out.join('')).not.toContain('ghost');
  });

  it('reports a worker that cannot load Python, and recovers on the next run', async () => {
    let n = 0;
    const statuses: string[] = [];
    const c = new PythonController(
      { onStatus: (s) => statuses.push(s) },
      {
        createWorker: () => {
          const w = new FakeWorker('ok');
          if (n++ === 0) w.postMessage = () => queueMicrotask(() => w.emit({ type: 'init-error', message: 'no wasm' }));
          return w;
        },
        indexURL: 'http://x/',
      },
    );
    await expect(c.start()).rejects.toThrow(/no wasm/);
    expect(statuses.at(-1)).toBe('error');
    expect((await c.run('ok')).kind).toBe('finished');
  });

  it('timeout is configurable but bounded (1-30 s, default 5 s)', () => {
    expect(clampTimeout(undefined)).toBe(5000);
    expect(clampTimeout(10)).toBe(1000);
    expect(clampTimeout(99_999)).toBe(30_000);
    expect(clampTimeout(7000)).toBe(7000);
    expect(clampTimeout(Number.NaN)).toBe(5000);
  });
});

describe('PythonController for a notebook', () => {
  function makeNotebook(inputMode: 'shared' | 'replay', behaviours: ('ok' | 'hang' | 'flood')[]) {
    let lost = 0;
    let i = 0;
    const c = new PythonController(
      { onMemoryLost: () => lost++ },
      { createWorker: () => new FakeWorker(behaviours[Math.min(i++, behaviours.length - 1)]), indexURL: 'http://x/', timeoutMs: 1000, inputMode, notebook: true },
    );
    return { c, lost: () => lost };
  }
  const flagOf = (w: FakeWorker) => new Int32Array((w.sent[0] as { interruptBuffer: SharedArrayBuffer }).interruptBuffer);

  it('Stop interrupts Python and keeps the worker, so the variables survive', async () => {
    const { c, lost } = makeNotebook('shared', ['hang']);
    const p = c.run('while True: pass', { cell: 1, run: 1 });
    await new Promise((r) => setTimeout(r, 5));
    c.stop();
    const w = FakeWorker.all[0];
    expect(flagOf(w)[0]).toBe(2);
    w.emit({ type: 'done', id: (w.sent.at(-1) as { id: number }).id, ms: 1, result: { ok: false, type: 'KeyboardInterrupt', message: '', line: 1, traceback: '' } });
    expect((await p).kind).toBe('stopped');
    expect(w.terminated).toBe(false);
    expect(flagOf(w)[0]).toBe(0);
    expect(lost()).toBe(0);
    c.dispose();
  });

  it('a cell that ignores the interrupt is terminated, and the page is told the variables are gone', async () => {
    vi.useFakeTimers();
    try {
      const { c, lost } = makeNotebook('shared', ['hang', 'ok']);
      const p = c.run('x', { cell: 1, run: 1 });
      await vi.advanceTimersByTimeAsync(1001); // time limit
      expect(FakeWorker.all[0].terminated).toBe(false);
      await vi.advanceTimersByTimeAsync(1501); // grace period
      expect((await p).kind).toBe('timeout');
      expect(FakeWorker.all[0].terminated).toBe(true);
      expect(lost()).toBe(1);
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('without shared memory Stop restarts Python; cells are sent with their id', async () => {
    const { c, lost } = makeNotebook('replay', ['hang', 'ok']);
    const p = c.run('x', { cell: 7, run: 3 });
    await new Promise((r) => setTimeout(r, 5));
    expect(FakeWorker.all[0].sent.at(-1)).toMatchObject({ type: 'run', options: { cell: 7, run: 3, answers: [] } });
    c.stop();
    expect((await p).kind).toBe('stopped');
    expect(lost()).toBe(1);
    c.dispose();
  });
});

describe('Turtle scene validation', () => {
  it('rejects malformed or hostile commands', () => {
    const s = emptyScene();
    expect(applyCommand(s, { c: 'line', x1: 0, y1: 0, x2: 1, y2: 1, col: 'url(javascript:alert(1))', w: 1 })).toBe(false);
    expect(applyCommand(s, { c: 'line', x1: 'a', y1: 0, x2: 1, y2: 1, col: 'red', w: 1 })).toBe(false);
    expect(applyCommand(s, { c: 'evil' })).toBe(false);
    expect(applyCommand(s, { c: 'line', x1: 0, y1: 0, x2: 1, y2: 1, col: '#ff0000', w: 9999 })).toBe(true);
    expect(s.items).toHaveLength(1);
    expect(s.items[0]).toMatchObject({ w: 200 });
    expect(parseBatch('not json')).toEqual([]);
    expect(parseBatch('{"c":"line"}')).toEqual([]);
  });
});

describe('Python files and storage', () => {
  beforeEach(async () => {
    await clearAll();
  });

  it('autosave and restore (save, reload, restore)', async () => {
    expect(await loadPython('young-innovators/week-58')).toBeUndefined();
    await savePython('young-innovators/week-58', 'print(1)\n', 'YI Week 58');
    const back = await loadPython('young-innovators/week-58');
    expect(back?.code).toBe('print(1)\n');
    expect(back?.name).toBe('YI Week 58');
    await savePython('young-innovators/week-58', 'print(2)\n', 'YI Week 58');
    expect((await loadPython('young-innovators/week-58'))?.code).toBe('print(2)\n');
    expect((await listPython()).map((p) => p.slot)).toEqual(['young-innovators/week-58']);
    await deletePython('young-innovators/week-58');
    expect(await loadPython('young-innovators/week-58')).toBeUndefined();
  });

  it('keeps Python code separate from Scratch projects (never overwrites .sb3 data)', async () => {
    const sb3 = new Uint8Array([80, 75, 3, 4]).buffer;
    await putProject({ lessonId: 'young-innovators/week-58', name: 'Scratch', data: sb3, size: 4, updatedAt: 1 });
    await savePython('young-innovators/week-58', 'print("py")', 'Python');
    const proj = await getProject('young-innovators/week-58');
    expect(new Uint8Array(proj!.data)).toEqual(new Uint8Array([80, 75, 3, 4]));
    expect((await listProjects()).map((p) => p.name)).toEqual(['Scratch']);
    expect((await kvKeys()).filter((k) => k.startsWith(PY_KEY_PREFIX))).toEqual(['python:code:young-innovators/week-58']);
    expect((await loadPython('young-innovators/week-58'))?.code).toBe('print("py")');
  });

  it('refuses to save programs over 100 KB', async () => {
    await expect(savePython('lab', 'x'.repeat(100 * 1024 + 1), 'big')).rejects.toThrow(/too long/);
  });

  it('imports valid .py files and normalises line endings and BOM', async () => {
    const f = new File(['﻿print("hi")\r\nprint(2)\r\n'], 'hello.py', { type: 'text/x-python' });
    expect(await readPyFile(f)).toEqual({ ok: true, code: 'print("hi")\nprint(2)\n' });
  });

  it('rejects files that are not .py, too big, binary or not UTF-8', async () => {
    expect(await readPyFile(new File(['x'], 'game.sb3'))).toMatchObject({ ok: false, error: expect.stringMatching(/not a Python file/) });
    expect(await readPyFile(new File(['x'.repeat(100 * 1024 + 1)], 'big.py'))).toMatchObject({ ok: false, error: expect.stringMatching(/too big/) });
    expect(checkPyBytes(new Uint8Array([0x70, 0x00, 0x71]))).toMatchObject({ ok: false, error: expect.stringMatching(/binary/) });
    expect(checkPyBytes(new Uint8Array([0xff, 0xfe, 0xfd]))).toMatchObject({ ok: false, error: expect.stringMatching(/UTF-8/) });
  });

  it('makes safe download names', () => {
    expect(safePyName('Young Innovators Week 58 Meet Python')).toBe('young-innovators-week-58-meet-python.py');
    expect(safePyName('../../etc')).toBe('etc.py');
    expect(safePyName('')).toBe('my-program.py');
  });
});
