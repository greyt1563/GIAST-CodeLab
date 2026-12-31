/**
 * Python Lab notebook (the /python-lab page): code cells in the style of
 * Jupyter. Every cell has its own Run button with its output, turtle drawing or
 * app window right under it, and all cells share one running Python, so a cell
 * can use what the cells before it made. Lessons use PythonWorkspace instead
 * (one program at a time).
 * Python runs in this browser (Pyodide in a Web Worker); the cells autosave to
 * IndexedDB as one .py program (see notebook.ts) and are never uploaded.
 */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StorageNotice } from '../components/StorageNotice';
import { reportProgramRun } from '../progress/store';
import { downloadBlob, downloadText } from '../utils/download';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { PythonController, type RuntimeStatus } from './controller';
import { explainError, explainStop } from './errors';
import { loadPython, readPyFile, safePyName, savePython } from './files';
import { GuiWindow, type GuiSnapshot } from './GuiWindow';
import { appendOutput, cellToRunFirst, nameCells, parseCells, serializeCells, type OutputLine } from './notebook';
import type { RunError } from './protocol';
import { TurtleCanvas, type TurtleCanvasHandle } from './TurtleCanvas';
import { applyCommand, cloneScene, emptyScene, parseBatch, sceneToSvg, type Scene } from './turtleScene';

export interface PythonNotebookProps {
  /** Storage slot, e.g. "lab". */
  slot: string;
  /** Name used for downloads and the My work page. */
  name: string;
  /** Starter cells, joined with "# %%" lines. */
  starter: string;
  /** Put an example into a cell of its own and run it. A new id triggers it. */
  request?: { id: number; code: string; title: string } | null;
}

interface Drawing {
  /** Changes with every run, so each run gets a fresh canvas. */
  key: number;
  scene: Scene;
  alreadyDrawn: number;
  items: number;
}

interface Cell {
  id: number;
  /** Code the editor starts with; later edits live in the codes map. */
  initial: string;
  /** Shown as [3], like in Jupyter; null when the cell has not run in the Python that is running now. */
  run: number | null;
  queued: boolean;
  lines: OutputLine[];
  errorLine: number | null;
  drawing: Drawing | null;
}

type SaveState = 'loading' | 'saved' | 'unsaved' | 'saving' | 'failed';
type Pending = null | { kind: 'reset' } | { kind: 'import'; code: string; name: string };
type Notice = { kind: 'error' | 'info'; text: string; action?: { label: string; run(): void } };

const AUTOSAVE_MS = 800;

const STATUS_TEXT: Record<RuntimeStatus, string> = {
  loading: 'Loading Python…',
  ready: 'Python ready',
  running: 'Running…',
  input: 'Waiting for your answer…',
  app: 'App window running',
  error: 'Python could not start',
};

export function PythonNotebook({ slot, name, starter, request }: PythonNotebookProps) {
  const [cells, setCellsState] = useState<Cell[] | null>(null);
  /** Always the newest cells, for code that runs between renders. */
  const cellsRef = useRef<Cell[]>([]);
  const codes = useRef(new Map<number, string>());
  const editors = useRef(new Map<number, CodeEditorHandle>());
  const canvases = useRef(new Map<number, TurtleCanvasHandle>());
  const elements = useRef(new Map<number, HTMLElement>());
  const nextId = useRef(1);
  const runCount = useRef(0);
  const [status, setStatus] = useState<RuntimeStatus>('loading');
  const [statusDetail, setStatusDetail] = useState('');
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [save, setSave] = useState<SaveState>('loading');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [full, setFull] = useState(false);
  const [runs, setRuns] = useState(0);
  /** The cell that is running, and the run it belongs to. */
  const [active, setActiveState] = useState<number | null>(null);
  const activeRef = useRef<{ id: number; run: number } | null>(null);
  const [ask, setAsk] = useState<{ prompt: string; n: number } | null>(null);
  const [gui, setGui] = useState<{ cell: number; snapshot: GuiSnapshot } | null>(null);
  const guiRef = useRef<{ cell: number; run: number } | null>(null);
  const runCells = useRef(new Map<number, number>());
  /** The drawing so far; a cell that does not start a new drawing continues from here. */
  const world = useRef<Scene>(emptyScene());
  /** The last run that asked a question (its time includes thinking time, so it is not shown). */
  const askedRun = useRef(0);
  const answerRef = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusNext = useRef<number | null>(null);
  const scrollNext = useRef<number | null>(null);
  const queueStopped = useRef(false);
  const batch = useRef(false);
  const handledRequest = useRef<number | null>(null);

  const setCells = useCallback((next: Cell[]) => {
    cellsRef.current = next;
    setCellsState(next);
  }, []);
  const patchCell = useCallback(
    (id: number, patch: Partial<Cell> | ((c: Cell) => Partial<Cell>)) =>
      setCells(cellsRef.current.map((c) => (c.id === id ? { ...c, ...(typeof patch === 'function' ? patch(c) : patch) } : c))),
    [setCells],
  );
  const print = useCallback((id: number | undefined, line: OutputLine) => id !== undefined && patchCell(id, (c) => ({ lines: appendOutput(c.lines, line) })), [patchCell]);

  const newCell = useCallback((code: string): Cell => {
    const id = nextId.current++;
    codes.current.set(id, code);
    return { id, initial: code, run: null, queued: false, lines: [], errorLine: null, drawing: null };
  }, []);

  /** The learner's variables are gone: no cell counts as run any more. */
  const forgetRuns = useCallback(() => {
    world.current = emptyScene();
    const had = cellsRef.current.some((c) => c.run !== null && c.id !== activeRef.current?.id);
    setCells(cellsRef.current.map((c) => ({ ...c, run: null })));
    return had;
  }, [setCells]);

  const controller = useMemo(() => {
    /** Output belongs to the running cell, or to the cell whose app window is open (button clicks and timers). */
    const outputCell = () => activeRef.current?.id ?? guiRef.current?.cell;
    const c: PythonController = new PythonController(
      {
        onStatus: (s, d) => {
          setStatus(s);
          setStatusDetail(d ?? '');
        },
        onReady: (info) => setLoadMs((prev) => prev ?? info.loadMs),
        onStdout: (text) => print(outputCell(), { kind: 'out', text }),
        onStderr: (text) => print(outputCell(), { kind: 'err', text }),
        onInputRequest: (prompt) => setAsk((prev) => ({ prompt, n: (prev?.n ?? 0) + 1 })),
        onGui: (json) => {
          let snapshot: GuiSnapshot;
          try {
            snapshot = JSON.parse(json) as GuiSnapshot;
          } catch {
            return; // ignore a malformed snapshot
          }
          const cell = runCells.current.get(snapshot.run ?? 0);
          if (cell === undefined) return;
          guiRef.current = { cell, run: snapshot.run ?? 0 };
          setGui({ cell, snapshot });
        },
        onAppClosed: (reason) => {
          setGui((g) => (g ? { ...g, snapshot: { ...g.snapshot, open: false } } : g));
          print(guiRef.current?.cell, reason === 'closed' ? { kind: 'info', text: 'The app window was closed.' } : { kind: reason === 'stopped' ? 'info' : 'friendly', text: explainStop(reason, c.timeoutMs) });
          guiRef.current = null;
        },
        onMemoryLost: () => {
          if (forgetRuns()) setNotice({ kind: 'info', text: 'Python had to restart, so it forgot what your cells made. Your code is safe: press ▶▶ Run all to bring everything back.' });
        },
        onTurtle: (json) => {
          const id = outputCell();
          const cell = cellsRef.current.find((x) => x.id === id);
          if (!cell) return;
          const commands = parseBatch(json);
          // "import turtle" alone only sends a reset: no empty picture for that.
          const draws = commands.some((x) => x.c !== 'reset');
          const isNew = commands.some((x) => x.c === 'reset');
          let drawing = cell.drawing;
          if (!drawing) {
            if (isNew) world.current = emptyScene();
            if (!draws) return;
            const scene = cloneScene(world.current);
            drawing = { key: runCount.current, scene, alreadyDrawn: scene.items.length, items: 0 };
          }
          for (const x of commands) applyCommand(drawing.scene, x);
          world.current = drawing.scene;
          patchCell(cell.id, { drawing: { ...drawing, items: drawing.scene.items.length } });
          canvases.current.get(cell.id)?.invalidate();
        },
      },
      { notebook: true },
    );
    return c;
  }, [print, patchCell, forgetRuns]);

  useEffect(() => {
    void controller.start().catch(() => undefined);
    return () => controller.dispose();
  }, [controller]);

  /* ---------------------------------------------------------------- saving */

  const source = useCallback(() => serializeCells(cellsRef.current.map((c) => codes.current.get(c.id) ?? '')), []);

  const openSource = useCallback(
    (code: string) => {
      codes.current.clear();
      setCells(parseCells(code).map(newCell));
    },
    [setCells, newCell],
  );

  useEffect(() => {
    let alive = true;
    loadPython(slot)
      .then((stored) => {
        if (!alive) return;
        openSource(stored?.code ?? starter);
        setSave(stored ? 'saved' : 'unsaved');
        if (stored) setNotice({ kind: 'info', text: 'Your saved cells were restored. Press ▶▶ Run all to see their results again.' });
      })
      .catch(() => {
        if (!alive) return;
        openSource(starter);
        setSave('failed');
      });
    return () => {
      alive = false;
    };
  }, [slot, starter, openSource]);

  const saveNow = useCallback(async () => {
    clearTimeout(saveTimer.current);
    setSave('saving');
    try {
      await savePython(slot, source(), name);
      setSave('saved');
    } catch {
      setSave('failed');
    }
  }, [slot, name, source]);
  const changed = useCallback(() => {
    setSave('unsaved');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void saveNow(), AUTOSAVE_MS);
  }, [saveNow]);
  useEffect(() => () => clearTimeout(saveTimer.current), []);

  /* --------------------------------------------------------------- running */

  /** Run one cell. Returns true when it finished without an error. */
  const runOne = useCallback(
    async (id: number): Promise<boolean> => {
      const code = editors.current.get(id)?.getCode() ?? codes.current.get(id) ?? '';
      const run = ++runCount.current;
      activeRef.current = { id, run };
      runCells.current.set(run, id);
      setActiveState(id);
      setAsk(null);
      setRuns((n) => n + 1);
      patchCell(id, { lines: [], errorLine: null, drawing: null, queued: false });
      setGui((g) => (g && (g.cell === id || !g.snapshot.open) ? null : g));
      const outcome = await controller.run(code, { cell: id, run });
      const result = outcome.result;
      const finished = outcome.kind === 'finished' && result;
      const ok = Boolean(finished && result.ok);
      if (outcome.kind !== 'crashed') patchCell(id, controller.getStatus() === 'loading' ? {} : { run });
      if (finished && result.ok) {
        if (result.value !== undefined) print(id, { kind: 'value', text: result.value });
        if (outcome.gui && guiRef.current?.run === run) print(id, { kind: 'info', text: '✔ Your app window is open below. Use it, then press ■ Stop or × to close it.' });
        else print(id, { kind: 'info', text: askedRun.current === run ? '✔ Finished.' : `✔ Finished in ${(outcome.ms / 1000).toFixed(2)} s.` });
        if (code.trim()) reportProgramRun({ code, language: 'python' });
      } else if (finished) {
        const e = result as RunError;
        const now = cellsRef.current;
        const order = now.map((c) => c.id);
        print(id, { kind: 'err', text: nameCells(e.traceback || `${e.type}: ${e.message}`, order) });
        const first =
          e.type === 'NameError'
            ? cellToRunFirst(e.message, now.map((c) => ({ code: codes.current.get(c.id) ?? '', hasRun: c.run !== null })), order.indexOf(id))
            : -1;
        print(id, { kind: 'friendly', text: first >= 0 ? `Python has not met ${/'[^']+'/.exec(e.message)?.[0]} yet. It is made in Cell ${first + 1}: run Cell ${first + 1} first, then run this cell again.` : explainError(e) });
        patchCell(id, { errorLine: e.line });
      } else {
        print(id, { kind: outcome.kind === 'stopped' ? 'info' : 'friendly', text: explainStop(outcome.kind as Exclude<typeof outcome.kind, 'finished'>, controller.timeoutMs) });
      }
      activeRef.current = null;
      setActiveState(null);
      setAsk(null);
      return ok;
    },
    [controller, patchCell, print],
  );
  useEffect(() => {
    if (!ask) return;
    askedRun.current = activeRef.current?.run ?? 0;
    answerRef.current?.focus();
  }, [ask]);

  /** Run cells one after another; stops at the first cell with a problem. */
  const runMany = useCallback(
    async (ids: number[]) => {
      if (batch.current) return;
      batch.current = true;
      queueStopped.current = false;
      setNotice(null);
      if (ids.length > 1) setCells(cellsRef.current.map((c) => ({ ...c, queued: ids.includes(c.id) })));
      try {
        for (const id of ids) {
          if (queueStopped.current || !(await runOne(id))) break;
        }
      } finally {
        batch.current = false;
        if (cellsRef.current.some((c) => c.queued)) setCells(cellsRef.current.map((c) => ({ ...c, queued: false })));
      }
    },
    [runOne, setCells],
  );

  const stop = useCallback(() => {
    queueStopped.current = true;
    setAsk(null);
    controller.stop();
  }, [controller]);

  const restartPython = useCallback(async () => {
    queueStopped.current = true;
    forgetRuns();
    setCells(cellsRef.current.map((c) => ({ ...c, lines: [], errorLine: null, drawing: null })));
    setGui(null);
    guiRef.current = null;
    setNotice({ kind: 'info', text: 'Restarting Python…' });
    try {
      await controller.reset();
      setNotice({ kind: 'info', text: 'Python restarted with a clean slate. Your code is still here: press ▶▶ Run all to run it again.' });
    } catch {
      setNotice(null); // the status line shows the error
    }
  }, [controller, forgetRuns, setCells]);

  /* --------------------------------------------------------------- editing */

  const insertCell = useCallback(
    (at: number, code = ''): number => {
      const cell = newCell(code);
      setCells([...cellsRef.current.slice(0, at), cell, ...cellsRef.current.slice(at)]);
      changed();
      return cell.id;
    },
    [newCell, setCells, changed],
  );
  const addCell = useCallback(
    (at: number) => {
      focusNext.current = insertCell(at);
    },
    [insertCell],
  );
  const moveCell = (id: number, by: -1 | 1) => {
    const list = [...cellsRef.current];
    const from = list.findIndex((c) => c.id === id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
    setCells(list);
    changed();
  };
  const deleteCell = (id: number) => {
    const at = cellsRef.current.findIndex((c) => c.id === id);
    const cell = cellsRef.current[at];
    if (!cell) return;
    const code = codes.current.get(id) ?? '';
    const rest = cellsRef.current.filter((c) => c.id !== id);
    if (gui?.cell === id && gui.snapshot.open) controller.stop();
    setCells(rest.length ? rest : [newCell('')]);
    changed();
    if (code.trim())
      setNotice({
        kind: 'info',
        text: `Cell ${at + 1} was deleted.`,
        action: {
          label: 'Undo',
          run: () => {
            codes.current.set(id, code);
            const now = cellsRef.current;
            // The empty cell that replaced the last one makes room again.
            const kept = rest.length === 0 && now.length === 1 && !(codes.current.get(now[0].id) ?? '').trim() ? [] : now;
            setCells([...kept.slice(0, at), { ...cell, initial: code }, ...kept.slice(at)]);
            changed();
          },
        },
      });
  };

  // Focus and scroll once the new cell is on the page.
  useEffect(() => {
    if (focusNext.current !== null) {
      editors.current.get(focusNext.current)?.focus();
      focusNext.current = null;
    }
    if (scrollNext.current !== null) {
      elements.current.get(scrollNext.current)?.scrollIntoView?.({ block: 'start' });
      scrollNext.current = null;
    }
  }, [cells]);

  /** Shift+Enter: run this cell and go to the next one (a new one after the last). */
  const runAndNext = (id: number) => {
    const at = cellsRef.current.findIndex((c) => c.id === id);
    const next = cellsRef.current[at + 1];
    if (next) editors.current.get(next.id)?.focus();
    else addCell(at + 1);
    void runMany([id]);
  };

  /* Examples and "Run This": a cell of their own, so nothing the learner wrote is replaced. */
  useEffect(() => {
    if (!request || cells === null || handledRequest.current === request.id) return;
    if (batch.current) {
      handledRequest.current = request.id;
      setNotice({ kind: 'info', text: 'A cell is still running. Let it finish or press ■ Stop, then choose the example again.' });
      return;
    }
    handledRequest.current = request.id;
    const code = request.code.replace(/\n+$/, '');
    const now = cellsRef.current;
    const same = now.find((c) => (codes.current.get(c.id) ?? '').trim() === code.trim());
    const last = now[now.length - 1];
    let id: number;
    if (same) id = same.id;
    else if (!(codes.current.get(last.id) ?? '').trim()) {
      id = last.id;
      codes.current.set(id, code);
      editors.current.get(id)?.setCode(code);
      changed();
    } else id = insertCell(now.length, code);
    elements.current.get(id)?.scrollIntoView?.({ block: 'start' });
    scrollNext.current = id;
    void runMany([id]);
  }, [request, cells, insertCell, changed, runMany]);

  const replaceAll = (code: string) => {
    if (gui?.snapshot.open) controller.stop();
    setGui(null);
    openSource(code);
    void saveNow();
  };

  const onImport = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = '';
    if (!file) return;
    const check = await readPyFile(file);
    if (!check.ok) setNotice({ kind: 'error', text: check.error });
    else if (source().trim() && source() !== check.code) setPending({ kind: 'import', code: check.code, name: file.name });
    else {
      replaceAll(check.code);
      setNotice({ kind: 'info', text: `Opened ${file.name}.` });
    }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(source());
      setNotice({ kind: 'info', text: 'The code of all cells was copied.' });
    } catch {
      setNotice({ kind: 'error', text: 'Your browser did not allow copying. Select the code and press Ctrl+C instead.' });
    }
  };

  const fileBase = safePyName(name).replace(/\.py$/, '');
  const busy = active !== null;
  const running = busy || status === 'app';

  return (
    <section className={`py-workspace nb${full ? ' fullscreen' : ''}`} aria-label="Python Lab" data-status={status} data-runs={runs}>
      <div className="py-toolbar" role="toolbar" aria-label="Python Lab controls">
        <button type="button" className="btn run" onClick={() => void runMany(cellsRef.current.map((c) => c.id))} disabled={cells === null || busy} data-testid="nb-run-all">
          ▶▶ Run all
        </button>
        <button type="button" className="btn stop" onClick={stop} disabled={!running}>
          ■ Stop
        </button>
        <button type="button" className="btn" onClick={() => addCell(cellsRef.current.length)} disabled={cells === null}>
          + Add cell
        </button>
        <span className="sep" aria-hidden="true" />
        <button type="button" className="btn small" onClick={() => setCells(cellsRef.current.map((c) => ({ ...c, lines: [], errorLine: null, drawing: null })))} disabled={busy}>
          Clear outputs
        </button>
        <button type="button" className="btn small" onClick={() => void restartPython()} title="Forget all variables and start Python again">
          Restart Python
        </button>
        <span className="sep" aria-hidden="true" />
        <button type="button" className="btn small" onClick={() => void copyAll()}>
          Copy code
        </button>
        <button type="button" className="btn small" onClick={() => downloadText(`${fileBase}.py`, source())}>
          ⬇ Download .py
        </button>
        <button type="button" className="btn small" onClick={() => fileInput.current?.click()} disabled={busy}>
          ⬆ Open .py
        </button>
        <input ref={fileInput} type="file" accept=".py,text/x-python,text/plain" hidden onChange={(e) => void onImport(e.target.files?.[0])} data-testid="py-file-input" />
        <button type="button" className="btn small" onClick={() => setPending({ kind: 'reset' })} disabled={busy}>
          ↺ Reset to starter
        </button>
        <button type="button" className="btn small" onClick={() => setFull((f) => !f)} aria-pressed={full}>
          {full ? 'Exit full screen' : 'Full screen'}
        </button>
      </div>

      <p className="py-status" aria-live="polite">
        <span className={`py-dot ${status}`} aria-hidden="true" />
        <span data-testid="py-status">{STATUS_TEXT[status]}</span>
        {status === 'loading' && <span className="small"> The first time can take a few seconds (about 13 MB, then cached).</span>}
        {status === 'error' && <span className="small"> {statusDetail}</span>}
        {loadMs !== null && status === 'ready' && <span className="small"> (started in {(loadMs / 1000).toFixed(1)} s)</span>}
        <span className="py-save" data-testid="py-save">
          {save === 'saved' ? '✓ Saved in this browser' : save === 'saving' ? 'Saving…' : save === 'failed' ? '⚠ Not saved: download a .py copy' : save === 'unsaved' ? 'Not saved yet' : ''}
        </span>
      </p>
      {notice && (
        <p className={`py-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.text}{' '}
          {notice.action && (
            <button
              type="button"
              className="btn small primary"
              onClick={() => {
                notice.action?.run();
                setNotice(null);
              }}
            >
              {notice.action.label}
            </button>
          )}
          <button type="button" className="btn small" onClick={() => setNotice(null)}>
            OK
          </button>
        </p>
      )}

      <div className="nb-cells">
        {cells === null && (
          <div className="loading-box py-editor-placeholder" role="status">
            <span className="spinner" aria-hidden="true" /> Loading your code…
          </div>
        )}
        {cells?.map((cell, i) => {
          const n = i + 1;
          const isActive = active === cell.id;
          const hasOutput = cell.lines.length > 0 || cell.drawing || gui?.cell === cell.id || isActive;
          return (
            <Fragment key={cell.id}>
              <section
                className={`nb-cell${isActive ? ' active' : ''}`}
                aria-label={`Cell ${n}`}
                data-testid="nb-cell"
                ref={(el) => void (el ? elements.current.set(cell.id, el) : elements.current.delete(cell.id))}
              >
                <div className="nb-cell-head">
                  <button
                    type="button"
                    className="btn run"
                    onClick={() => void runMany([cell.id])}
                    disabled={busy}
                    aria-label={isActive ? `Cell ${n} is running` : `Run cell ${n}`}
                    aria-keyshortcuts="Control+Enter Meta+Enter Shift+Enter"
                  >
                    {isActive ? '⏳ Running…' : '▶ Run'}
                  </button>
                  <h3 className="nb-cell-title">Cell {n}</h3>
                  <span className="nb-count" data-testid="nb-count" title={cell.run ? `Python has run this cell (run number ${cell.run})` : 'Python has not run this cell yet'}>
                    [{isActive || cell.queued ? '*' : cell.run ?? ' '}]
                  </span>
                  <span className="nb-cell-tools">
                    <button type="button" className="btn small" onClick={() => moveCell(cell.id, -1)} disabled={i === 0} aria-label={`Move cell ${n} up`} title="Move up">
                      ↑
                    </button>
                    <button type="button" className="btn small" onClick={() => moveCell(cell.id, 1)} disabled={i === cells.length - 1} aria-label={`Move cell ${n} down`} title="Move down">
                      ↓
                    </button>
                    <button type="button" className="btn small" onClick={() => deleteCell(cell.id)} disabled={isActive || cell.queued} aria-label={`Delete cell ${n}`} title="Delete">
                      🗑
                    </button>
                  </span>
                </div>
                <CodeEditor
                  ref={(h) => void (h ? editors.current.set(cell.id, h) : editors.current.delete(cell.id))}
                  initialCode={cell.initial}
                  label={`Python code in cell ${n}`}
                  errorLine={cell.errorLine}
                  onRun={() => void runMany([cell.id])}
                  onRunNext={() => runAndNext(cell.id)}
                  onChange={(code) => {
                    codes.current.set(cell.id, code);
                    if (cellsRef.current.find((c) => c.id === cell.id)?.errorLine) patchCell(cell.id, { errorLine: null });
                    changed();
                  }}
                />
                {hasOutput && (
                  <div className="nb-output" data-testid="nb-output">
                    <CellConsole n={n} lines={cell.lines} />
                    {isActive && ask && (
                      <form
                        key={ask.n}
                        className="py-input"
                        data-testid="py-input-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const value = answerRef.current?.value ?? '';
                          setAsk(null);
                          controller.provideInput(value);
                        }}
                      >
                        <label htmlFor={`${slot}-answer`}>
                          Python asks: <strong>{ask.prompt.trim() || 'type your answer'}</strong>
                        </label>
                        <input id={`${slot}-answer`} ref={answerRef} data-testid="py-input" maxLength={2000} autoComplete="off" spellCheck={false} />
                        <button type="submit" className="btn primary small">
                          Enter ↵
                        </button>
                        <span className="small">Press Enter to send. ■ Stop cancels the cell.</span>
                      </form>
                    )}
                    {gui?.cell === cell.id && (
                      <div className="py-gui" data-testid="gui-pane">
                        <span className="small">CodeLab Browser GUI: a Tkinter-style window drawn by the browser, not real Tkinter.</span>
                        <GuiWindow snapshot={gui.snapshot} onEvent={(e) => controller.sendGuiEvent(e)} onInput={(id, v) => controller.sendGuiInput(id, v)} />
                      </div>
                    )}
                    {cell.drawing && (
                      <CellDrawing
                        key={cell.drawing.key}
                        n={n}
                        drawing={cell.drawing}
                        fileBase={`${fileBase}-cell-${n}`}
                        onCanvas={(h) => void (h ? canvases.current.set(cell.id, h) : canvases.current.delete(cell.id))}
                      />
                    )}
                  </div>
                )}
              </section>
              <div className={`nb-add${n === cells.length ? ' last' : ''}`}>
                <button type="button" className="btn small" onClick={() => addCell(n)} aria-label={n === cells.length ? undefined : `Add a cell after cell ${n}`} data-testid={n === cells.length ? 'nb-add-last' : undefined}>
                  {n === cells.length ? '+ Add a new cell' : '+'}
                </button>
              </div>
            </Fragment>
          );
        })}
      </div>

      <details className="py-help">
        <summary>How cells work, and keyboard shortcuts</summary>
        <ul>
          <li>Python remembers what every cell made. A name you create in Cell 1 also works in Cell 2, once Cell 1 has run.</li>
          <li>
            The number in brackets, like <code>[3]</code>, shows the order in which Python ran the cells. Empty brackets mean Python has not run that cell yet.
          </li>
          <li>
            If the last line of a cell is just a name or a sum, like <code>total</code>, its value is shown without <code>print()</code>.
          </li>
          <li>
            A cell with <code>import turtle</code> starts a new drawing. Later cells without that line add to it.
          </li>
          <li>
            <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (or <kbd>⌘</kbd> + <kbd>Enter</kbd> on a Mac) runs the cell you are typing in. <kbd>Shift</kbd> + <kbd>Enter</kbd> runs it and goes to the next cell.
          </li>
          <li>
            <kbd>Tab</kbd> indents a line. To leave a cell with the keyboard, press <kbd>Esc</kbd> and then <kbd>Tab</kbd>.
          </li>
        </ul>
      </details>
      <StorageNotice file=".py" />
      <ConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'import' ? `Open ${pending.name}?` : 'Reset to the starter cells?'}
        message="This replaces all your cells. Press ⬇ Download .py first if you want to keep them."
        confirmLabel={pending?.kind === 'import' ? 'Open file' : 'Reset'}
        danger
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const p = pending;
          setPending(null);
          if (!p) return;
          replaceAll(p.kind === 'import' ? p.code : starter);
          setNotice(p.kind === 'import' ? { kind: 'info', text: `Opened ${p.name}.` } : null);
        }}
      />
    </section>
  );
}

function CellConsole({ n, lines }: { n: number; lines: OutputLine[] }) {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);
  return (
    <pre ref={ref} className="py-console" role="group" aria-label={`Output of cell ${n}`} aria-live="polite" tabIndex={0} data-testid="py-console">
      {lines.map((l, i) => (
        <span key={i} className={`py-line ${l.kind}`}>
          {l.kind === 'friendly' ? `💡 ${l.text}\n` : l.kind === 'info' ? `${l.text}\n` : l.kind === 'value' ? `${startsLine(lines, i) ? '' : '\n'}${l.text}\n` : l.text}
        </span>
      ))}
    </pre>
  );
}

/** Is piece i at the start of a line (or does print(…, end="") text come right before it)? */
const startsLine = (lines: OutputLine[], i: number) => i === 0 || !/^(out|err)$/.test(lines[i - 1].kind) || lines[i - 1].text.endsWith('\n');

function CellDrawing({ n, drawing, fileBase, onCanvas }: { n: number; drawing: Drawing; fileBase: string; onCanvas(h: TurtleCanvasHandle | null): void }) {
  const canvas = useRef<TurtleCanvasHandle | null>(null);
  const [open, setOpen] = useState(true);
  const [grid, setGrid] = useState(false);
  const { scene } = drawing;
  useEffect(() => canvas.current?.invalidate(), []);
  return (
    <div className="py-turtle" data-testid="turtle-pane">
      <button type="button" className="btn small py-turtle-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="turtle-toggle">
        {open ? 'Hide Turtle drawing' : 'Show Turtle drawing'}
      </button>
      {/* Hidden, not removed, so the drawing is kept. */}
      <div className="py-turtle-panel" hidden={!open}>
        <div className="py-pane-head">
          <h4 className="py-pane-title">Turtle drawing</h4>
          <label className="small">
            <input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} /> Grid
          </label>
          <button type="button" className="btn small" onClick={() => canvas.current?.finish()}>
            Skip animation
          </button>
          <button
            type="button"
            className="btn small"
            onClick={async () => {
              const b = await canvas.current?.toPngBlob();
              if (b) downloadBlob(`${fileBase}.png`, b);
            }}
          >
            Save PNG
          </button>
          <button type="button" className="btn small" onClick={() => downloadBlob(`${fileBase}.svg`, new Blob([sceneToSvg(scene)], { type: 'image/svg+xml' }))}>
            Save SVG
          </button>
        </div>
        <div data-testid="turtle-info" data-items={drawing.items}>
          <TurtleCanvas
            ref={(h) => {
              canvas.current = h;
              onCanvas(h);
            }}
            scene={scene}
            grid={grid}
            label={`Turtle drawing of cell ${n}. ${drawing.items} drawing marks.`}
            alreadyDrawn={drawing.alreadyDrawn}
          />
        </div>
      </div>
    </div>
  );
}

export default PythonNotebook;
