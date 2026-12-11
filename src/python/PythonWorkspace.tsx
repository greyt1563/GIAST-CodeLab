/**
 * Python Lab workspace: code editor, Run/Stop/Reset, console and turtle canvas.
 * The Turtle drawing panel (and its Show/Hide toggle) appears only after the
 * running program imports or draws with turtle; the harness reports this, so
 * ordinary programs never show an empty canvas and Output gets the space.
 * Python runs in this browser (Pyodide in a Web Worker); code autosaves to
 * IndexedDB under its own key and is never uploaded.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StorageNotice } from '../components/StorageNotice';
import { reportProgramRun } from '../progress/store';
import { downloadBlob, downloadText } from '../utils/download';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { PythonController, type RuntimeStatus } from './controller';
import { explainError, explainStop } from './errors';
import { GuiWindow, type GuiSnapshot } from './GuiWindow';
import { loadPython, readPyFile, safePyName, savePython } from './files';
import type { RunError } from './protocol';
import { TurtleCanvas, type TurtleCanvasHandle } from './TurtleCanvas';
import { applyCommand, emptyScene, parseBatch, sceneToSvg } from './turtleScene';

export interface PythonWorkspaceProps {
  /** Storage slot, e.g. "lab" or "young-innovators/week-58". */
  slot: string;
  /** Name used for downloads and the My work page. */
  name: string;
  starter: string;
  solution?: string;
  onUsed?: () => void;
  /**
   * @deprecated Kept so existing lessons still compile; it has no effect. The
   * Turtle drawing panel now appears only when the running program uses turtle.
   */
  turtle?: boolean;
  /** Download file name (e.g. my_name.py); defaults to one made from name. */
  fileName?: string;
  /**
   * Load an example into the editor and run it ("Run This" and the Examples
   * gallery). A new id triggers it; if the editor holds the learner's own code,
   * they are asked before it is replaced.
   */
  request?: { id: number; code: string; title: string } | null;
}

type SaveState = 'loading' | 'saved' | 'unsaved' | 'saving' | 'failed';
type ConsoleLine = { kind: 'out' | 'err' | 'info' | 'friendly'; text: string };
type Pending = null | { kind: 'reset' } | { kind: 'solution' } | { kind: 'import'; code: string; name: string } | { kind: 'example'; code: string; title: string };

const AUTOSAVE_MS = 800;
const MAX_CONSOLE_CHARS = 60_000;

const STATUS_TEXT: Record<RuntimeStatus, string> = {
  loading: 'Loading Python…',
  ready: 'Python ready',
  running: 'Running…',
  input: 'Waiting for your answer…',
  app: 'App window running',
  error: 'Python could not start',
};

export function PythonWorkspace({ slot, name, starter, solution, onUsed, fileName, request }: PythonWorkspaceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const handledRequest = useRef<number | null>(null);
  const askedRef = useRef(false);
  const editor = useRef<CodeEditorHandle>(null);
  const canvas = useRef<TurtleCanvasHandle>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const scene = useMemo(() => emptyScene(), []);
  const [status, setStatus] = useState<RuntimeStatus>('loading');
  const [statusDetail, setStatusDetail] = useState('');
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [initial, setInitial] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>('loading');
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [notice, setNotice] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [cmdCount, setCmdCount] = useState(0);
  const [runs, setRuns] = useState(0);
  const [ask, setAsk] = useState<{ prompt: string; n: number } | null>(null);
  const [answer, setAnswer] = useState('');
  const [gui, setGui] = useState<GuiSnapshot | null>(null);
  /** The last run used turtle: show the Turtle toggle (and the panel when open). */
  const [turtleUsed, setTurtleUsed] = useState(false);
  /** The Turtle drawing panel is expanded. Collapsed by default so Output gets the space. */
  const [turtleOpen, setTurtleOpen] = useState(false);
  /** The run in progress has used turtle so far (reported by the harness). */
  const turtleThisRun = useRef(false);
  const answerRef = useRef<HTMLInputElement>(null);
  const code = useRef('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const used = useRef(false);
  const consoleRef = useRef<HTMLPreElement>(null);

  const markUsed = useCallback(() => {
    if (!used.current) {
      used.current = true;
      onUsed?.();
    }
  }, [onUsed]);

  const append = useCallback((line: ConsoleLine) => {
    setLines((prev) => {
      const last = prev[prev.length - 1];
      let next: ConsoleLine[];
      if (last && last.kind === line.kind && (line.kind === 'out' || line.kind === 'err')) next = [...prev.slice(0, -1), { kind: line.kind, text: last.text + line.text }];
      else next = [...prev, line];
      let total = next.reduce((n, l) => n + l.text.length, 0);
      while (total > MAX_CONSOLE_CHARS && next.length > 1) {
        total -= next[0].text.length;
        next = next.slice(1);
      }
      return next;
    });
  }, []);

  const controller = useMemo(
    () =>
      new PythonController({
        onStatus: (s, d) => {
          setStatus(s);
          setStatusDetail(d ?? '');
        },
        onReady: (info) => setLoadMs((prev) => prev ?? info.loadMs),
        onStdout: (t) => append({ kind: 'out', text: t }),
        onStderr: (t) => append({ kind: 'err', text: t }),
        onInputRequest: (prompt) => {
          // The program is paused: anything it did before input() is known, so drop a stale Turtle panel now.
          setTurtleUsed(turtleThisRun.current);
          setAnswer('');
          askedRef.current = true;
          setAsk((prev) => ({ prompt, n: (prev?.n ?? 0) + 1 }));
        },
        onGui: (json) => {
          try {
            setGui(JSON.parse(json) as GuiSnapshot);
          } catch {
            /* ignore a malformed snapshot */
          }
        },
        onAppClosed: (reason) => {
          setGui((g) => (g ? { ...g, open: false } : g));
          if (reason === 'closed') append({ kind: 'info', text: 'The app window was closed.' });
          else append({ kind: reason === 'stopped' ? 'info' : 'friendly', text: explainStop(reason, controller.timeoutMs) });
        },
        onTurtleUsed: () => {
          turtleThisRun.current = true;
          setTurtleUsed(true);
        },
        onTurtle: (json) => {
          for (const c of parseBatch(json)) applyCommand(scene, c);
          setCmdCount(scene.commandCount);
          canvas.current?.invalidate();
        },
      }),
    [scene, append],
  );

  useEffect(() => {
    void controller.start().catch(() => undefined);
    return () => controller.dispose();
  }, [controller]);

  // Restore saved code, else the starter.
  useEffect(() => {
    let alive = true;
    loadPython(slot)
      .then((stored) => {
        if (!alive) return;
        const c = stored?.code ?? starter;
        code.current = c;
        setInitial(c);
        setSave(stored ? 'saved' : 'unsaved');
        if (stored) setNotice({ kind: 'info', text: 'Your saved code was restored.' });
      })
      .catch(() => {
        if (!alive) return;
        code.current = starter;
        setInitial(starter);
        setSave('failed');
      });
    return () => {
      alive = false;
    };
  }, [slot, starter]);

  const saveNow = useCallback(async () => {
    clearTimeout(saveTimer.current);
    setSave('saving');
    try {
      await savePython(slot, code.current, name);
      setSave('saved');
    } catch {
      setSave('failed');
    }
  }, [slot, name]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const onChange = useCallback(
    (c: string) => {
      code.current = c;
      setSave('unsaved');
      setErrorLine(null);
      markUsed();
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => void saveNow(), AUTOSAVE_MS);
    },
    [saveNow, markUsed],
  );

  const replaceCode = useCallback(
    (c: string) => {
      editor.current?.setCode(c);
      code.current = c;
      void saveNow();
    },
    [saveNow],
  );

  const run = useCallback(async () => {
    markUsed();
    setLines([]);
    setErrorLine(null);
    setNotice(null);
    setRuns((n) => n + 1);
    setAsk(null);
    setGui(null);
    askedRef.current = false;
    turtleThisRun.current = false;
    const src = editor.current?.getCode() ?? code.current;
    const outcome = await controller.run(src);
    if (outcome.kind === 'finished' && outcome.result?.ok && src.trim()) reportProgramRun({ code: src, language: 'python', lessonId: slot.includes('/') ? slot : undefined });
    setAsk(null);
    // Keep the Turtle panel only if this program used turtle; a switch to ordinary Python removes it.
    setTurtleUsed(turtleThisRun.current || Boolean(outcome.result && 'turtle' in outcome.result && outcome.result.turtle));
    canvas.current?.invalidate();
    if (outcome.kind === 'finished' && outcome.result) {
      const r = outcome.result;
      if (r.ok && outcome.gui) append({ kind: 'info', text: '✔ Your app window is open below. Use it, then press ■ Stop or × to close it.' });
      else if (r.ok) append({ kind: 'info', text: askedRef.current ? '✔ Finished.' : `✔ Finished in ${(outcome.ms / 1000).toFixed(2)} s.` });
      else {
        const e = r as RunError;
        append({ kind: 'err', text: e.traceback || `${e.type}: ${e.message}` });
        append({ kind: 'friendly', text: explainError(e) });
        setErrorLine(e.line);
      }
    } else if (outcome.kind !== 'finished') {
      append({ kind: outcome.kind === 'stopped' ? 'info' : 'friendly', text: explainStop(outcome.kind, controller.timeoutMs) });
    }
  }, [controller, append, markUsed]);

  const stop = useCallback(() => {
    setAsk(null);
    controller.stop();
  }, [controller]);

  const sendAnswer = useCallback(() => {
    if (!ask) return;
    const value = answerRef.current?.value ?? answer;
    setAsk(null);
    setAnswer('');
    controller.provideInput(value);
  }, [ask, answer, controller]);

  useEffect(() => {
    if (ask) answerRef.current?.focus();
  }, [ask]);

  // A later turtle program starts collapsed again after an ordinary one.
  useEffect(() => {
    if (!turtleUsed) setTurtleOpen(false);
  }, [turtleUsed]);

  const restartPython = useCallback(async () => {
    setLines([{ kind: 'info', text: 'Restarting Python…' }]);
    try {
      await controller.reset();
      setLines([{ kind: 'info', text: 'Python restarted with a clean slate.' }]);
    } catch {
      /* status shows the error */
    }
  }, [controller]);

  useEffect(() => {
    const el = consoleRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const onImport = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = '';
    if (!file) return;
    const check = await readPyFile(file);
    if (!check.ok) {
      setNotice({ kind: 'error', text: check.error });
      return;
    }
    if (code.current.trim() && code.current !== check.code) setPending({ kind: 'import', code: check.code, name: file.name });
    else {
      replaceCode(check.code);
      setNotice({ kind: 'info', text: `Opened ${file.name}.` });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(editor.current?.getCode() ?? code.current);
      setNotice({ kind: 'info', text: 'Code copied.' });
    } catch {
      setNotice({ kind: 'error', text: 'Your browser did not allow copying. Select the code and press Ctrl+C instead.' });
    }
  };

  /* "Run This" / Examples: load code into the editor (asking first if it would replace the learner's own code) and run it. */
  const runExample = useCallback(
    (c: string) => {
      replaceCode(c);
      setNotice({ kind: 'info', text: 'The example is in the editor. It is running now.' });
      void run();
    },
    [replaceCode, run],
  );
  useEffect(() => {
    if (!request || initial === null || handledRequest.current === request.id) return;
    handledRequest.current = request.id;
    sectionRef.current?.scrollIntoView?.({ block: 'start' });
    const current = (editor.current?.getCode() ?? code.current).trim();
    if (!current || current === starter.trim() || current === request.code.trim()) runExample(request.code);
    else setPending({ kind: 'example', code: request.code, title: request.title });
  }, [request, initial, starter, runExample]);

  const fileBase = safePyName(fileName ?? name).replace(/\.py$/, '');
  const running = status === 'running' || status === 'input' || status === 'app';
  /** A program is executing or waiting for an answer: Run is disabled so it cannot start twice. */
  const busy = status === 'running' || status === 'input';

  return (
    <section ref={sectionRef} className={`py-workspace${full ? ' fullscreen' : ''}`} aria-label="Python Lab" data-status={status} data-runs={runs}>
      <div className="py-toolbar" role="toolbar" aria-label="Python Lab controls">
        <button type="button" className="btn run" onClick={() => void run()} disabled={initial === null || busy} aria-keyshortcuts="Control+Enter Meta+Enter" data-testid="py-run">
          {busy ? '⏳ Running…' : '▶ Run'}
        </button>
        <button type="button" className="btn stop" onClick={stop} disabled={!running}>
          ■ Stop
        </button>
        <button type="button" className="btn" onClick={() => setPending({ kind: 'reset' })}>
          ↺ Reset to starter
        </button>
        <span className="sep" aria-hidden="true" />
        <button type="button" className="btn small" onClick={() => void copy()}>
          Copy code
        </button>
        <button type="button" className="btn small" onClick={() => downloadText(`${fileBase}.py`, editor.current?.getCode() ?? code.current)}>
          ⬇ Download .py
        </button>
        <button type="button" className="btn small" onClick={() => fileInput.current?.click()}>
          ⬆ Open .py
        </button>
        <input ref={fileInput} type="file" accept=".py,text/x-python,text/plain" hidden onChange={(e) => void onImport(e.target.files?.[0])} data-testid="py-file-input" />
        <span className="sep" aria-hidden="true" />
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
          <button type="button" className="btn small" onClick={() => setNotice(null)}>
            OK
          </button>
        </p>
      )}

      <div className="py-grid">
        <div className="py-code">
          <h3 className="py-pane-title" id={`${slot}-code-h`}>
            Code
          </h3>
          <p className="py-hint" id={`${slot}-hint`}>
            Type your code and press <strong>▶ Run</strong>. Need help? Choose an example or look at the steps above.
          </p>
          {initial === null ? (
            <div className="loading-box py-editor-placeholder" role="status">
              <span className="spinner" aria-hidden="true" /> Loading your code…
            </div>
          ) : (
            <CodeEditor ref={editor} initialCode={initial} onChange={onChange} onRun={() => void run()} label={`Python code for ${name}`} errorLine={errorLine} />
          )}
        </div>
        <div className="py-output">
          {gui && (
            <div className="py-gui" data-testid="gui-pane">
              <div className="py-pane-head">
                <h3 className="py-pane-title">App window</h3>
                <span className="small">CodeLab Browser GUI: a Tkinter-style window drawn by the browser, not real Tkinter.</span>
              </div>
              <GuiWindow snapshot={gui} onEvent={(e) => controller.sendGuiEvent(e)} onInput={(id, v) => controller.sendGuiInput(id, v)} />
            </div>
          )}
          {turtleUsed && (
          <div className={`py-turtle${turtleOpen ? ' open' : ''}`} data-testid="turtle-pane">
          <button
            type="button"
            className="btn small py-turtle-toggle"
            aria-expanded={turtleOpen}
            aria-controls={`${slot}-turtle-panel`}
            onClick={() => setTurtleOpen((o) => !o)}
            data-testid="turtle-toggle"
          >
            {turtleOpen ? 'Hide Turtle drawing' : 'Show Turtle drawing'}
          </button>
          {/* Hidden, not removed, so the drawing is kept while the panel is collapsed. */}
          <div className="py-turtle-panel" id={`${slot}-turtle-panel`} hidden={!turtleOpen}>
          <div className="py-pane-head">
            <h3 className="py-pane-title">Turtle drawing</h3>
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
          <div data-testid="turtle-info" data-commands={cmdCount} data-items={scene.items.length}>
            <TurtleCanvas ref={canvas} scene={scene} grid={grid} label={`Turtle drawing for ${name}. ${scene.items.length} drawing marks.`} />
          </div>
          </div>
          </div>
          )}
          <div className="py-pane-head">
            <h3 className="py-pane-title" id={`${slot}-console-h`}>
              Output
            </h3>
            <button type="button" className="btn small" onClick={() => setLines([])}>
              Clear output
            </button>
            <button type="button" className="btn small" onClick={() => void restartPython()} title="Forget all variables and start Python again">
              Restart Python
            </button>
          </div>
          <pre ref={consoleRef} className="py-console" aria-labelledby={`${slot}-console-h`} aria-live="polite" tabIndex={0} data-testid="py-console">
            {lines.length === 0 ? <span className="py-muted">Press ▶ Run to see what your program prints.</span> : null}
            {lines.map((l, i) => (
              <span key={i} className={`py-line ${l.kind}`}>
                {l.kind === 'friendly' ? `💡 ${l.text}\n` : l.kind === 'info' ? `${l.text}\n` : l.text}
              </span>
            ))}
          </pre>
          {ask && (
            <form
              className="py-input"
              data-testid="py-input-form"
              onSubmit={(e) => {
                e.preventDefault();
                sendAnswer();
              }}
            >
              <label htmlFor={`${slot}-answer`}>
                Python asks: <strong>{ask.prompt.trim() || 'type your answer'}</strong>
              </label>
              <input
                id={`${slot}-answer`}
                ref={answerRef}
                data-testid="py-input"
                value={answer}
                maxLength={2000}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setAnswer(e.target.value)}
              />
              <button type="submit" className="btn primary small">
                Enter ↵
              </button>
              <span className="small">Press Enter to send. ■ Stop cancels the program.</span>
            </form>
          )}
          <div className="py-run-again">
            <button type="button" className="btn run" onClick={() => void run()} disabled={initial === null || busy} aria-label={busy ? 'Running…' : 'Run the program again'} data-testid="py-run-bottom">
              {busy ? '⏳ Running…' : '▶ Run again'}
            </button>
            {running && (
              <button type="button" className="btn stop" onClick={stop}>
                ■ Stop
              </button>
            )}
          </div>
        </div>
      </div>
      <details className="py-help">
        <summary>Keyboard shortcuts</summary>
        <ul>
          <li>
            <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (or <kbd>⌘</kbd> + <kbd>Enter</kbd> on a Mac) runs your code while you are typing in the editor.
          </li>
          <li>
            <kbd>Tab</kbd> indents a line inside the editor.
          </li>
          <li>
            To leave the editor with the keyboard, press <kbd>Esc</kbd> and then <kbd>Tab</kbd>.
          </li>
        </ul>
      </details>
      {solution && (
        <details className="py-solution">
          <summary>Show a possible solution (try on your own first!)</summary>
          <pre className="py-solution-code">
            <code>{solution}</code>
          </pre>
          <button type="button" className="btn small" onClick={() => setPending({ kind: 'solution' })}>
            Put this solution in the editor
          </button>
        </details>
      )}
      <StorageNotice file=".py" />
      <ConfirmDialog
        open={pending !== null}
        title={
          pending?.kind === 'import'
            ? `Open ${pending.name}?`
            : pending?.kind === 'solution'
              ? 'Use the solution?'
              : pending?.kind === 'example'
                ? `Run the example “${pending.title}”?`
                : 'Reset to the starter code?'
        }
        message={
          pending?.kind === 'import'
            ? 'This replaces the code in the editor. Download a .py copy first if you want to keep it.'
            : pending?.kind === 'example'
              ? 'The example will replace the code that is in the editor now. Press ⬇ Download .py first if you want to keep your code.'
              : 'This replaces your code in the editor. Download a .py copy first if you want to keep it.'
        }
        confirmLabel={pending?.kind === 'import' ? 'Open file' : pending?.kind === 'solution' ? 'Use solution' : pending?.kind === 'example' ? 'Replace and run' : 'Reset'}
        danger
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const p = pending;
          setPending(null);
          if (!p) return;
          if (p.kind === 'import') {
            replaceCode(p.code);
            setNotice({ kind: 'info', text: `Opened ${p.name}.` });
          } else if (p.kind === 'example') runExample(p.code);
          else if (p.kind === 'solution' && solution) replaceCode(solution);
          else replaceCode(starter);
        }}
      />
    </section>
  );
}

export default PythonWorkspace;
