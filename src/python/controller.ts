/**
 * Main-thread controller for the Python Lab worker: start, run with a time
 * limit, answer input(), drive a CodeLab Browser GUI app, stop, reset, and
 * recover after a crash. Stopping a lesson program terminates the worker and
 * starts a fresh one.
 *
 * With the "notebook" option the worker keeps the learner's variables between
 * runs, so stopping first asks Python to interrupt itself (KeyboardInterrupt,
 * needs shared memory) and only terminates the worker if that does not help.
 *
 * input() works in one of two ways:
 *  - "shared": the page is cross-origin isolated, so the worker can wait on a
 *    SharedArrayBuffer until the student answers (only the worker waits).
 *  - "replay": other browsers. When the program reaches input() without an
 *    answer it stops; the page asks the student and runs the program again from
 *    the start with all answers so far, hiding output already shown and seeding
 *    random so the program makes the same choices.
 */
import {
  INPUT_BUFFER_BYTES,
  INPUT_HEADER_BYTES,
  INPUT_MAX_CHARS,
  INPUT_STATE_ANSWERED,
  INPUT_STATE_CANCELLED,
  type GuiEvent,
  type MainToWorker,
  type RunOptions,
  type RunResult,
  type WorkerToMain,
} from './protocol';

export type RuntimeStatus = 'loading' | 'ready' | 'running' | 'input' | 'app' | 'error';

export type StopReason = 'timeout' | 'stopped' | 'output-limit' | 'crashed';

export type InputMode = 'shared' | 'replay';

export interface RunOutcome {
  /** 'finished' = the program ended by itself (with or without a Python error). */
  kind: 'finished' | StopReason;
  result?: RunResult;
  ms: number;
  /** True when the program left a GUI window open (the app keeps running). */
  gui?: boolean;
}

export interface ControllerEvents {
  onStatus?(status: RuntimeStatus, detail?: string): void;
  onStdout?(text: string): void;
  onStderr?(text: string): void;
  onTurtle?(json: string): void;
  /** The running program imported or drew with turtle (sent as soon as it happens, once per run). */
  onTurtleUsed?(): void;
  onGui?(json: string): void;
  /** The program called input(prompt) and waits for provideInput(). */
  onInputRequest?(prompt: string): void;
  /** The GUI window closed (by the program, the Close button or Stop). */
  onAppClosed?(reason: 'closed' | StopReason): void;
  /** Notebook only: Python had to be restarted, so the variables of all cells are gone. */
  onMemoryLost?(): void;
  onReady?(info: { loadMs: number; version: string }): void;
}

export interface WorkerLike {
  postMessage(msg: MainToWorker): void;
  terminate(): void;
  onmessage: ((ev: MessageEvent<WorkerToMain>) => void) | null;
  onerror: ((ev: ErrorEvent) => void) | null;
}

export const DEFAULT_TIMEOUT_MS = 5_000;
export const MIN_TIMEOUT_MS = 1_000;
export const MAX_TIMEOUT_MS = 30_000;
/** Most input() answers one run may use in replay mode. */
export const MAX_REPLAY_ANSWERS = 200;
/** Notebook: how long Python gets to stop by itself before the worker is terminated. */
export const INTERRUPT_GRACE_MS = 1_500;

export function clampTimeout(ms: number | undefined): number {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return DEFAULT_TIMEOUT_MS;
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, Math.round(ms)));
}

export function defaultIndexUrl(): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  return new URL(`${base}pyodide/${__PYODIDE_VERSION__}/`, window.location.href).href;
}

export function createDefaultWorker(): WorkerLike {
  return new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module', name: 'giast-python' }) as unknown as WorkerLike;
}

/** Which input() mechanism this browser can use. A test can force replay with localStorage "giast:python-input" = "replay". */
export function detectInputMode(): InputMode {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('giast:python-input') === 'replay') return 'replay';
  } catch {
    /* storage blocked: ignore */
  }
  const g = globalThis as { crossOriginIsolated?: boolean; SharedArrayBuffer?: unknown };
  return g.crossOriginIsolated === true && typeof g.SharedArrayBuffer === 'function' ? 'shared' : 'replay';
}

/** Notebook: which cell runs, and the run number shown beside it. */
export interface CellRun {
  cell: number;
  run: number;
}

interface Pending {
  id: number;
  started: number;
  timer: ReturnType<typeof setTimeout> | undefined;
  /** Notebook: Python was asked to interrupt itself, for this reason. */
  interrupting?: StopReason;
  resolve(outcome: RunOutcome): void;
}

interface Logical {
  code: string;
  cell?: CellRun;
  answers: string[];
  shown: number;
  seed: number;
  started: number;
  resolve(outcome: RunOutcome): void;
}

export class PythonController {
  private worker: WorkerLike | null = null;
  private status: RuntimeStatus = 'loading';
  private readyPromise: Promise<void> | null = null;
  private readyResolve: (() => void) | null = null;
  private readyReject: ((e: Error) => void) | null = null;
  private pending: Pending | null = null;
  private logical: Logical | null = null;
  private waitingReplay = false;
  private inputBuffer: SharedArrayBuffer | null = null;
  private interruptFlag: Int32Array | null = null;
  private appOpen = false;
  private closeTimer: ReturnType<typeof setTimeout> | undefined;
  private cbTimer: ReturnType<typeof setTimeout> | undefined;
  private nextId = 1;
  private disposed = false;
  readonly inputMode: InputMode;
  timeoutMs: number;

  constructor(
    private events: ControllerEvents,
    private opts: { createWorker?: () => WorkerLike; indexURL?: string; timeoutMs?: number; outputLimit?: number; inputMode?: InputMode; notebook?: boolean } = {},
  ) {
    this.timeoutMs = clampTimeout(opts.timeoutMs);
    this.inputMode = opts.inputMode ?? detectInputMode();
  }

  getStatus(): RuntimeStatus {
    return this.status;
  }

  isAppOpen(): boolean {
    return this.appOpen;
  }

  private setStatus(s: RuntimeStatus, detail?: string) {
    this.status = s;
    this.events.onStatus?.(s, detail);
  }

  /** Start the worker and load Python (safe to call many times). */
  start(): Promise<void> {
    // Starting again after dispose() is allowed: React's development StrictMode unmounts and remounts once.
    this.disposed = false;
    if (this.readyPromise) return this.readyPromise;
    this.setStatus('loading');
    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
    });
    this.readyPromise.catch(() => undefined);
    let worker: WorkerLike;
    try {
      worker = (this.opts.createWorker ?? createDefaultWorker)();
    } catch (e) {
      const ready = this.readyPromise;
      this.fail(`This browser cannot start Python Lab (${e instanceof Error ? e.message : 'no Web Worker support'}).`);
      return ready;
    }
    this.worker = worker;
    worker.onmessage = (ev) => this.handle(worker, ev.data);
    worker.onerror = (ev) => {
      if (worker !== this.worker) return;
      ev.preventDefault?.();
      this.fail(`The Python worker crashed: ${ev.message || 'unknown error'}`);
    };
    this.inputBuffer = null;
    this.interruptFlag = null;
    if (this.inputMode === 'shared' && typeof SharedArrayBuffer === 'function') {
      try {
        this.inputBuffer = new SharedArrayBuffer(INPUT_BUFFER_BYTES);
        if (this.opts.notebook) this.interruptFlag = new Int32Array(new SharedArrayBuffer(4));
      } catch {
        this.inputBuffer = null;
      }
    }
    worker.postMessage({
      type: 'init',
      indexURL: this.opts.indexURL ?? defaultIndexUrl(),
      outputLimit: this.opts.outputLimit ?? 50_000,
      ...(this.inputBuffer ? { inputBuffer: this.inputBuffer } : {}),
      ...(this.interruptFlag ? { interruptBuffer: this.interruptFlag.buffer as SharedArrayBuffer } : {}),
    });
    return this.readyPromise;
  }

  private fail(message: string) {
    const p = this.pending;
    this.readyReject?.(new Error(message));
    this.killWorker();
    this.memoryLost();
    if (p) {
      clearTimeout(p.timer);
      this.pending = null;
      p.resolve({ kind: 'crashed', ms: Date.now() - p.started });
    }
    this.finishLogicalIfWaiting('crashed');
    this.closeApp('crashed');
    this.setStatus('error', message);
  }

  private handle(worker: WorkerLike, msg: WorkerToMain) {
    if (worker !== this.worker || !msg || typeof msg !== 'object') return; // ignore messages from a terminated worker
    switch (msg.type) {
      case 'ready':
        this.setStatus('ready');
        this.events.onReady?.({ loadMs: msg.loadMs, version: msg.version });
        this.readyResolve?.();
        break;
      case 'init-error':
        this.fail(`Python could not start: ${msg.message}`);
        break;
      case 'stdout':
        if (typeof msg.text === 'string') {
          if (this.logical) this.logical.shown += msg.text.length;
          this.events.onStdout?.(msg.text);
        }
        break;
      case 'stderr':
        if (typeof msg.text === 'string') this.events.onStderr?.(msg.text);
        break;
      case 'turtle':
        if (typeof msg.json === 'string') this.events.onTurtle?.(msg.json);
        break;
      case 'turtle-used':
        this.events.onTurtleUsed?.();
        break;
      case 'gui':
        if (typeof msg.json === 'string') this.events.onGui?.(msg.json);
        break;
      case 'input-request':
        if (this.pending?.interrupting) break; // being stopped: do not ask
        // Shared mode: the worker is asleep until we answer, so pause the time limit.
        if (this.pending) {
          clearTimeout(this.pending.timer);
          this.pending.timer = undefined;
        }
        this.setStatus('input');
        this.events.onInputRequest?.(typeof msg.prompt === 'string' ? msg.prompt : '');
        break;
      case 'cb-start':
        clearTimeout(this.cbTimer);
        this.cbTimer = setTimeout(() => this.interrupt('timeout'), this.timeoutMs);
        break;
      case 'cb-end':
        clearTimeout(this.cbTimer);
        this.cbTimer = undefined;
        if (this.appOpen && !msg.open) {
          this.appOpen = false;
          clearTimeout(this.closeTimer);
          if (!this.pending) this.setStatus('ready');
          this.events.onAppClosed?.('closed');
        }
        break;
      case 'output-limit':
        this.interrupt('output-limit');
        break;
      case 'done': {
        const p = this.pending;
        if (!p || p.id !== msg.id) return;
        clearTimeout(p.timer);
        this.pending = null;
        const r = msg.result;
        if (r && !r.ok && r.type === '__giast_need_input__' && this.logical) {
          // Replay mode: ask the student, then run again with the new answer.
          this.waitingReplay = true;
          this.setStatus('input');
          this.events.onInputRequest?.('prompt' in r ? String(r.prompt) : '');
          return;
        }
        const gui = Boolean(r && 'gui' in r && r.gui);
        if (gui) {
          this.appOpen = true;
          this.setStatus('app');
        } else {
          this.setStatus('ready');
          if (this.appOpen) {
            // Notebook: this cell closed the window that an earlier cell opened.
            this.appOpen = false;
            this.events.onAppClosed?.('closed');
          }
        }
        if (p.interrupting) {
          if (this.interruptFlag) Atomics.store(this.interruptFlag, 0, 0);
          p.resolve({ kind: p.interrupting, result: r, ms: Date.now() - p.started, gui });
          break;
        }
        p.resolve({ kind: 'finished', result: r, ms: msg.ms, gui });
        break;
      }
    }
  }

  /**
   * Run a program, or (notebook) one cell, which shares its variables with the
   * cells before it. Resolves when it finishes, times out or is stopped (a GUI
   * app keeps running after that).
   */
  async run(code: string, cell?: CellRun): Promise<RunOutcome> {
    if (this.opts.notebook) {
      // One cell at a time; an app window from an earlier cell stays open.
      if (this.pending || this.waitingReplay) return { kind: 'stopped', ms: 0 };
    } else if (this.pending || this.waitingReplay || this.appOpen) this.interrupt('stopped');
    try {
      await this.start();
    } catch (err) {
      this.events.onStderr?.(`${err instanceof Error ? err.message : String(err)}\n`);
      return { kind: 'crashed', ms: 0 };
    }
    if (this.inputMode === 'shared') return this.runOnce(code, cell);
    return new Promise<RunOutcome>((resolve) => {
      this.logical = { code, cell, answers: [], shown: 0, seed: Math.floor(Math.random() * 2 ** 31), started: Date.now(), resolve };
      void this.replayStep();
    });
  }

  private async replayStep() {
    const l = this.logical;
    if (!l) return;
    const outcome = await this.runOnce(l.code, { ...l.cell, answers: l.answers, skipChars: l.shown, seed: l.seed });
    if (this.waitingReplay) return; // waiting for provideInput()
    if (this.logical === l) {
      this.logical = null;
      l.resolve({ ...outcome, ms: Date.now() - l.started });
    }
  }

  private runOnce(code: string, options?: RunOptions): Promise<RunOutcome> {
    const worker = this.worker;
    if (!worker) return Promise.resolve({ kind: 'crashed', ms: 0 });
    const id = this.nextId++;
    this.setStatus('running');
    return new Promise<RunOutcome>((resolve) => {
      const timer = setTimeout(() => this.interrupt('timeout'), this.timeoutMs);
      this.pending = { id, started: Date.now(), timer, resolve };
      worker.postMessage(options ? { type: 'run', id, code, options } : { type: 'run', id, code });
    });
  }

  /** Answer the input() the program is waiting for. */
  provideInput(text: string): void {
    const value = String(text ?? '').replace(/\r?\n[\s\S]*$/, '').slice(0, INPUT_MAX_CHARS);
    if (this.inputMode === 'shared') {
      if (!this.pending || !this.inputBuffer || this.status !== 'input') return;
      const bytes = new TextEncoder().encode(value);
      const view = new Uint8Array(this.inputBuffer, INPUT_HEADER_BYTES);
      const len = Math.min(bytes.length, view.length);
      view.set(bytes.subarray(0, len));
      const state = new Int32Array(this.inputBuffer, 0, 2);
      Atomics.store(state, 1, len);
      Atomics.store(state, 0, INPUT_STATE_ANSWERED);
      Atomics.notify(state, 0);
      // Restart the time limit for the rest of the program.
      this.pending.timer = setTimeout(() => this.interrupt('timeout'), this.timeoutMs);
      this.setStatus('running');
      return;
    }
    const l = this.logical;
    if (!l || !this.waitingReplay) return;
    this.waitingReplay = false;
    if (l.answers.length >= MAX_REPLAY_ANSWERS) {
      this.events.onStderr?.(`This program asked for more than ${MAX_REPLAY_ANSWERS} answers, so it was stopped.\n`);
      this.logical = null;
      this.setStatus('ready');
      l.resolve({ kind: 'stopped', ms: Date.now() - l.started });
      return;
    }
    l.answers.push(value);
    void this.replayStep();
  }

  /** Send a GUI event (button press, key, click, close) to the running app. */
  sendGuiEvent(event: GuiEvent): void {
    if (!this.appOpen || !this.worker) return;
    this.worker.postMessage({ type: 'gui-event', event });
  }

  /** Tell the app what is typed in an Entry box. */
  sendGuiInput(widget: number, value: string): void {
    if (!this.appOpen || !this.worker) return;
    this.worker.postMessage({ type: 'gui-input', widget, value: String(value).slice(0, 10_000) });
  }

  /**
   * Stop the running program or app (if any): terminate the worker and start a
   * fresh one. A notebook keeps its variables whenever the browser allows it.
   */
  stop(): void {
    if (this.opts.notebook && !this.pending) {
      if (this.waitingReplay) {
        // Python is not running: it already ended at input().
        this.finishLogicalIfWaiting('stopped');
        this.setStatus(this.appOpen ? 'app' : 'ready');
        return;
      }
      if (this.appOpen) {
        this.sendGuiEvent({ kind: 'close' });
        clearTimeout(this.closeTimer);
        this.closeTimer = setTimeout(() => this.appOpen && this.interrupt('stopped'), INTERRUPT_GRACE_MS);
        return;
      }
    }
    if (this.pending || this.waitingReplay || this.appOpen || this.status === 'input') this.interrupt('stopped');
  }

  private finishLogicalIfWaiting(reason: StopReason) {
    const l = this.logical;
    this.logical = null;
    this.waitingReplay = false;
    if (l) l.resolve({ kind: reason, ms: Date.now() - l.started });
  }

  private closeApp(reason: StopReason) {
    clearTimeout(this.cbTimer);
    this.cbTimer = undefined;
    clearTimeout(this.closeTimer);
    if (this.appOpen) {
      this.appOpen = false;
      this.events.onAppClosed?.(reason);
    }
  }

  /** Notebook: every cell must run again after this. */
  private memoryLost() {
    if (this.opts.notebook) this.events.onMemoryLost?.();
  }

  private interrupt(reason: StopReason) {
    const p = this.pending;
    if (p && this.interruptFlag && !p.interrupting) {
      p.interrupting = reason;
      clearTimeout(p.timer);
      Atomics.store(this.interruptFlag, 0, 2);
      if (this.status === 'input' && this.inputBuffer) {
        const state = new Int32Array(this.inputBuffer, 0, 2);
        Atomics.store(state, 0, INPUT_STATE_CANCELLED);
        Atomics.notify(state, 0);
      }
      p.timer = setTimeout(() => this.interrupt(reason), INTERRUPT_GRACE_MS);
      return;
    }
    this.pending = null;
    this.killWorker();
    this.memoryLost();
    if (p) {
      clearTimeout(p.timer);
      p.resolve({ kind: reason, ms: Date.now() - p.started });
    }
    this.finishLogicalIfWaiting(reason);
    this.closeApp(reason);
    if (!this.disposed) void this.start().catch(() => undefined);
  }

  /** Throw away the Python runtime (variables, imported modules) and load a clean one. */
  reset(): Promise<void> {
    const p = this.pending;
    this.pending = null;
    this.killWorker();
    if (p) {
      clearTimeout(p.timer);
      p.resolve({ kind: 'stopped', ms: Date.now() - p.started });
    }
    this.finishLogicalIfWaiting('stopped');
    this.closeApp('stopped');
    return this.start();
  }

  private killWorker() {
    if (this.worker) {
      this.worker.onmessage = null;
      this.worker.onerror = null;
      this.worker.terminate();
    }
    this.readyReject?.(new Error('Python was restarted.'));
    this.worker = null;
    this.readyPromise = null;
    this.readyResolve = null;
    this.readyReject = null;
  }

  dispose(): void {
    this.disposed = true;
    const p = this.pending;
    this.pending = null;
    if (p) clearTimeout(p.timer);
    this.logical = null;
    this.waitingReplay = false;
    clearTimeout(this.cbTimer);
    clearTimeout(this.closeTimer);
    this.appOpen = false;
    this.killWorker();
  }
}
