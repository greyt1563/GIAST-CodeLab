/**
 * Python Lab session: installs the browser turtle module, the CodeLab Browser
 * GUI (tkinter-style) module and the run harness into a loaded Pyodide
 * instance. Shared by the Web Worker and the Node tests, so the tests exercise
 * exactly the code the browser runs.
 */
import type { GuiEvent, RunOptions, RunResult, WorkerToMain } from './protocol';

/** The subset of the Pyodide API this file uses (keeps it testable and independent of Pyodide's types). */
export interface PyodideLike {
  FS: { mkdirTree(path: string): void; writeFile(path: string, data: string): void };
  registerJsModule(name: string, module: object): void;
  setStdout(options: { write: (buffer: Uint8Array) => number }): void;
  setStderr(options: { write: (buffer: Uint8Array) => number }): void;
  setStdin?(options: { stdin: () => string | null }): void;
  /** Lets the page stop Python with a KeyboardInterrupt by writing 2 into the buffer. */
  setInterruptBuffer?(buffer: Int32Array): void;
  runPython(code: string, options?: { filename?: string }): unknown;
  globals: { get(name: string): unknown };
}

export type InputMode = 'shared' | 'replay';

export interface SessionOptions {
  /** Max characters of printed output per run before the run is stopped. */
  outputLimit: number;
  turtleSource: string;
  harnessSource: string;
  /** tkinter package files: { '__init__.py': ..., 'messagebox.py': ... }. */
  tkinterSources?: Record<string, string>;
  /** 'shared': readInput blocks until the page answers. 'replay': the page re-runs with answers. */
  inputMode?: InputMode;
  /** Shared mode only: ask the page for one line of input and wait for it (null = cancelled). */
  readInput?: (prompt: string) => string | null;
}

export interface PythonSession {
  run(code: string, options?: RunOptions): RunResult;
  /** Deliver a GUI event (button, key, click, close). Returns true while the window is open. */
  guiEvent(event: GuiEvent): boolean;
  /** Mirror text typed into an Entry so entry.get() sees it. */
  guiInput(widget: number, value: string): void;
  /** Number of after() timers waiting (for tests). */
  pendingTimers(): number;
}

export const DEFAULT_OUTPUT_LIMIT = 50_000;

export function setupSession(py: PyodideLike, post: (msg: WorkerToMain) => void, opts: SessionOptions): PythonSession {
  let outputUsed = 0;
  let limitHit = false;
  let skip = 0;
  const inputMode: InputMode = opts.inputMode ?? (opts.readInput ? 'shared' : 'replay');
  const timers = new Map<number, ReturnType<typeof setTimeout>>();

  const makeWriter = (stream: 'stdout' | 'stderr') => {
    const decoder = new TextDecoder();
    return {
      write(buffer: Uint8Array): number {
        if (limitHit) return buffer.length;
        let text = decoder.decode(buffer, { stream: true });
        if (stream === 'stdout' && skip > 0) {
          // Replay mode: this output was already shown before the last input().
          const cut = Math.min(skip, text.length);
          skip -= cut;
          text = text.slice(cut);
        }
        if (!text) return buffer.length;
        if (outputUsed + text.length > opts.outputLimit) {
          text = text.slice(0, Math.max(0, opts.outputLimit - outputUsed));
          limitHit = true;
        }
        outputUsed += text.length;
        if (text) post({ type: stream, text });
        // The main thread stops the run (terminates the worker) when it sees this.
        if (limitHit) post({ type: 'output-limit', limit: opts.outputLimit });
        return buffer.length;
      },
    };
  };

  py.setStdout(makeWriter('stdout'));
  py.setStderr(makeWriter('stderr'));
  py.setStdin?.({ stdin: () => null });

  const clearTimers = () => {
    for (const t of timers.values()) clearTimeout(t);
    timers.clear();
  };

  let fireFn: ((token: number) => boolean) | null = null;
  const fire = (token: number) => {
    timers.delete(token);
    if (!fireFn) return;
    outputUsed = 0;
    limitHit = false;
    post({ type: 'cb-start' });
    let open = false;
    try {
      open = fireFn(token);
    } finally {
      post({ type: 'cb-end', open });
    }
    if (!open) clearTimers();
  };

  // The only bridge from Python to the page.
  py.registerJsModule('_giast_bridge', {
    /** Turtle drawing commands (JSON text). */
    send(json: string) {
      if (typeof json === 'string' && json.length < 5_000_000) post({ type: 'turtle', json });
    },
    /** A snapshot of the CodeLab Browser GUI window (JSON text). */
    gui(json: string) {
      if (typeof json === 'string' && json.length < 2_000_000) post({ type: 'gui', json });
    },
    /** The student's program imported or used turtle (see harness.py). */
    turtle_used() {
      post({ type: 'turtle-used' });
    },
    input_mode() {
      return inputMode;
    },
    read_input(prompt: string) {
      // undefined (not null) becomes Python None.
      if (!opts.readInput) return undefined;
      return opts.readInput(String(prompt ?? '').slice(0, 500)) ?? undefined;
    },
    after(ms: number, token: number) {
      const delay = Math.max(10, Math.min(Number(ms) || 0, 3_600_000));
      const old = timers.get(token);
      if (old) clearTimeout(old);
      timers.set(token, setTimeout(() => fire(token), delay));
    },
    after_cancel(token: number) {
      const t = timers.get(token);
      if (t) clearTimeout(t);
      timers.delete(token);
    },
  });

  py.FS.mkdirTree('/giast/tkinter');
  py.FS.writeFile('/giast/turtle.py', opts.turtleSource);
  for (const [name, src] of Object.entries(opts.tkinterSources ?? {})) py.FS.writeFile(`/giast/tkinter/${name}`, src);
  py.runPython(
    [
      'import sys, importlib',
      'sys.path.insert(0, "/giast")',
      'sys.modules.pop("turtle", None)',
      'sys.modules.pop("tkinter", None)',
      'import turtle',
      'assert turtle.__file__ == "/giast/turtle.py", turtle.__file__',
    ].join('\n'),
    { filename: '<giast-setup>' },
  );
  py.runPython(opts.harnessSource, { filename: '<giast-harness>' });
  const runFn = py.globals.get('_giast_run') as (code: string, options: string) => string;
  const eventFn = py.globals.get('_giast_gui_event') as (json: string) => boolean;
  const inputFn = py.globals.get('_giast_gui_input') as (id: number, value: string) => void;
  fireFn = py.globals.get('_giast_gui_fire') as (token: number) => boolean;

  const resetCounters = () => {
    outputUsed = 0;
    limitHit = false;
  };

  return {
    run(code: string, options: RunOptions = {}): RunResult {
      // Notebook cells keep an app window from an earlier cell running (tkinter cancels its own timers).
      if (!options.cell) clearTimers();
      resetCounters();
      skip = Math.max(0, options.skipChars ?? 0);
      const raw = runFn(code, JSON.stringify({ answers: options.answers ?? [], seed: options.seed ?? null, cell: options.cell ?? null, run: options.run ?? null }));
      skip = 0;
      const result = JSON.parse(raw) as RunResult;
      if (!('gui' in result && result.gui)) clearTimers();
      return result;
    },
    guiEvent(event) {
      resetCounters();
      const open = Boolean(eventFn(JSON.stringify(event)));
      if (!open) clearTimers();
      return open;
    },
    guiInput(widget, value) {
      inputFn(Number(widget) || 0, String(value ?? '').slice(0, 10_000));
    },
    pendingTimers() {
      return timers.size;
    },
  };
}
