/// <reference lib="webworker" />
/**
 * Python Lab worker. Runs student Python with Pyodide (CPython compiled to
 * WebAssembly) entirely inside this browser. Nothing is sent to a server.
 *
 * The runtime files are self-hosted under <base>/pyodide/ (copied from the
 * pinned "pyodide" npm package by scripts/copy-pyodide.mjs).
 */
import harnessSource from './py/harness.py?raw';
import turtleSource from './py/turtle.py?raw';
import tkinterInit from './py/tkinter/__init__.py?raw';
import tkinterMessagebox from './py/tkinter/messagebox.py?raw';
import { INPUT_HEADER_BYTES, INPUT_STATE_ANSWERED, INPUT_STATE_WAITING, type MainToWorker, type WorkerToMain } from './protocol';
import { setupSession, type PyodideLike, type PythonSession } from './session';

declare const self: DedicatedWorkerGlobalScope;

const post = self.postMessage.bind(self) as (msg: WorkerToMain) => void;
let session: PythonSession | null = null;

/**
 * Defence in depth: once Pyodide has loaded, remove the network, storage and
 * script-loading APIs from this worker so student code (which can reach the
 * worker's JavaScript globals through Pyodide's `js` module) cannot use them.
 * The page's Content-Security-Policy is the main network boundary.
 */
function harden() {
  const names = [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'indexedDB', 'caches',
    'importScripts', 'BroadcastChannel', 'Worker', 'SharedWorker', 'RTCPeerConnection', 'cookieStore', 'Request',
  ];
  for (const name of names) {
    for (let obj: object | null = self; obj && obj !== Object.prototype; obj = Object.getPrototypeOf(obj)) {
      try {
        if (Object.prototype.hasOwnProperty.call(obj, name)) {
          Object.defineProperty(obj, name, { value: undefined, configurable: false, writable: false });
        }
      } catch {
        /* some properties cannot be redefined; CSP still applies */
      }
    }
  }
}

/**
 * input() in "shared" mode: ask the page, then sleep on the shared buffer until
 * the page writes the answer. Only this worker waits; the page stays responsive.
 * The page can always stop the program by terminating this worker.
 */
function makeReader(buffer: SharedArrayBuffer) {
  const state = new Int32Array(buffer, 0, 2);
  const bytes = new Uint8Array(buffer, INPUT_HEADER_BYTES);
  const decoder = new TextDecoder();
  return (prompt: string): string | null => {
    Atomics.store(state, 0, INPUT_STATE_WAITING);
    post({ type: 'input-request', prompt });
    while (Atomics.load(state, 0) === INPUT_STATE_WAITING) Atomics.wait(state, 0, INPUT_STATE_WAITING, 60_000);
    if (Atomics.load(state, 0) !== INPUT_STATE_ANSWERED) return null;
    const len = Math.min(Atomics.load(state, 1), bytes.length);
    return decoder.decode(bytes.slice(0, len));
  };
}

self.onmessage = async (event: MessageEvent<MainToWorker>) => {
  const msg = event.data;
  if (msg.type === 'init') {
    const started = performance.now();
    try {
      const mod = (await import(/* @vite-ignore */ `${msg.indexURL}pyodide.mjs`)) as {
        loadPyodide: (o: { indexURL: string; fullStdLib?: boolean }) => Promise<PyodideLike & { version: string }>;
      };
      const py = await mod.loadPyodide({ indexURL: msg.indexURL });
      const shared = typeof SharedArrayBuffer !== 'undefined' && msg.inputBuffer instanceof SharedArrayBuffer;
      session = setupSession(py, post, {
        outputLimit: msg.outputLimit,
        turtleSource,
        harnessSource,
        tkinterSources: { '__init__.py': tkinterInit, 'messagebox.py': tkinterMessagebox },
        inputMode: shared ? 'shared' : 'replay',
        readInput: shared ? makeReader(msg.inputBuffer as SharedArrayBuffer) : undefined,
      });
      if (msg.interruptBuffer) py.setInterruptBuffer?.(new Int32Array(msg.interruptBuffer));
      harden();
      post({ type: 'ready', loadMs: Math.round(performance.now() - started), version: py.version });
    } catch (err) {
      post({ type: 'init-error', message: err instanceof Error ? err.message : String(err) });
    }
    return;
  }
  if (msg.type === 'run') {
    if (!session) {
      post({ type: 'done', id: msg.id, ms: 0, result: { ok: false, type: 'RuntimeError', message: 'Python is not ready yet.', line: null, traceback: '' } });
      return;
    }
    const started = performance.now();
    let result;
    try {
      result = session.run(msg.code, msg.options);
    } catch (err) {
      result = { ok: false as const, type: 'InternalError', message: err instanceof Error ? err.message : String(err), line: null, traceback: '' };
    }
    post({ type: 'done', id: msg.id, result, ms: Math.round(performance.now() - started) });
    return;
  }
  if (!session) return;
  if (msg.type === 'gui-input') {
    session.guiInput(msg.widget, msg.value);
    return;
  }
  if (msg.type === 'gui-event') {
    post({ type: 'cb-start' });
    let open = false;
    try {
      open = session.guiEvent(msg.event);
    } finally {
      post({ type: 'cb-end', open });
    }
  }
};
