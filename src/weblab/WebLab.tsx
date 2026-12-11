/**
 * Web Lab: a browser-only HTML/CSS/JavaScript workspace.
 *
 * Student code never runs in the CodeLab page. The preview is the static page
 * /sandbox/runner.html inside <iframe sandbox="allow-scripts allow-forms allow-modals">
 * (no allow-same-origin), so it gets an opaque origin: it cannot read CodeLab's
 * storage, cookies or DOM. The server gives that path its own CSP with
 * connect-src 'none', so the preview has no network access; fetch() calls to
 * https://api.example.com/ are answered by a clearly labelled MOCK API inside the
 * sandbox. Files autosave to this browser (IndexedDB) and are never uploaded.
 */
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import type { Extension } from '@codemirror/state';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { WebFile } from '../courses/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StorageNotice } from '../components/StorageNotice';
import { LoadingState } from '../components/LoadingState';
import { reportProgramRun } from '../progress/store';
import { CodeEditor, type CodeEditorHandle } from '../python/CodeEditor';
import { assetUrl, downloadBlob } from '../utils/download';
import { clearStore, deleteWeb, fileLanguage, filesSize, loadStore, loadWeb, saveStore, saveWeb, WEB_MAX_BYTES } from './files';
import { MOCK_ENDPOINTS } from './mockApi';
import { makeZip } from './zip';

export interface WebLabProps {
  /** Storage slot, e.g. "advanced/week-26". */
  slot: string;
  /** Project name for downloads and My work. */
  name: string;
  starter: WebFile[];
  solution?: WebFile[];
  /** Show the mock API panel (the mock API itself is always available). */
  mockApi?: boolean;
  onUsed?: () => void;
}

type SaveState = 'loading' | 'saved' | 'unsaved' | 'saving' | 'failed';
type LogLine = { level: 'log' | 'info' | 'warn' | 'error'; text: string };
type Pending = null | { kind: 'reset' } | { kind: 'solution' } | { kind: 'delete'; file: string } | { kind: 'clear-data' };
type Width = 'full' | 'tablet' | 'phone';

const AUTOSAVE_MS = 800;
const AUTORUN_MS = 1200;
const MAX_LOG = 400;
const MAX_FILES = 12;
const NAME_RE = /^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.(html|css|js|mjs|json|txt|csv|svg)$/;
const WIDTH_PX: Record<Width, string> = { full: '100%', tablet: '768px', phone: '375px' };
const WIDTH_LABEL: Record<Width, string> = { full: 'Full width', tablet: 'Tablet (768 px)', phone: 'Phone (375 px)' };

function langFor(name: string): Extension | undefined {
  const l = fileLanguage(name);
  if (l === 'html') return html();
  if (l === 'css') return css();
  if (l === 'javascript') return javascript();
  return [];
}

const fileBaseOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'web-project';

export function WebLab({ slot, name, starter, solution, mockApi, onUsed }: WebLabProps) {
  const editor = useRef<CodeEditorHandle>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const filesRef = useRef<WebFile[]>(starter);
  const storeRef = useRef<Record<string, string>>({});
  const runIdRef = useRef(0);
  const saveTimer = useRef<number>();
  const runTimer = useRef<number>();
  const readyTimer = useRef<number>();
  const [files, setFiles] = useState<WebFile[] | null>(null);
  const [active, setActive] = useState(starter[0]?.name ?? 'index.html');
  const [save, setSave] = useState<SaveState>('loading');
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [errorAt, setErrorAt] = useState<{ file: string; line: number } | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [width, setWidth] = useState<Width>('full');
  const [autoRun, setAutoRun] = useState(true);
  const [pending, setPending] = useState<Pending>(null);
  const [notice, setNotice] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [newName, setNewName] = useState('');
  const [hasData, setHasData] = useState(false);
  /** The preview frame for the current run: starting, ready, or failed to start. */
  const [preview, setPreview] = useState<'starting' | 'ready' | 'failed'>('starting');
  /** Bumped when files are replaced from outside the editor, so the editor reloads. */
  const [ver, setVer] = useState(0);
  const fileBase = fileBaseOf(name);

  /* ---------- load saved work ---------- */
  useEffect(() => {
    let live = true;
    (async () => {
      let loaded: WebFile[] = starter;
      try {
        const saved = await loadWeb(slot);
        if (saved) loaded = saved.files;
        storeRef.current = await loadStore(slot);
      } catch {
        if (live) setNotice({ kind: 'error', text: 'Saved work could not be read in this browser, so the starter files are shown. Download your files to keep them.' });
      }
      if (!live) return;
      filesRef.current = loaded;
      setFiles(loaded);
      setActive(loaded.find((f) => f.name === 'index.html')?.name ?? loaded[0].name);
      setHasData(Object.keys(storeRef.current).length > 0);
      setSave('saved');
      setVer((v) => v + 1);
      setFrameKey((k) => k + 1);
    })();
    return () => {
      live = false;
    };
    // Load once per slot; the starter is part of the lesson and does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot]);

  /* ---------- saving ---------- */
  const persist = useCallback(
    (next: WebFile[]) => {
      window.clearTimeout(saveTimer.current);
      setSave('unsaved');
      saveTimer.current = window.setTimeout(() => {
        setSave('saving');
        saveWeb(slot, next, name)
          .then(() => setSave('saved'))
          .catch((e: unknown) => {
            setSave('failed');
            setNotice({ kind: 'error', text: e instanceof Error ? e.message : 'Saving failed. Download your files to keep them.' });
          });
      }, AUTOSAVE_MS);
    },
    [slot, name],
  );

  useEffect(
    () => () => {
      window.clearTimeout(saveTimer.current);
      window.clearTimeout(runTimer.current);
      window.clearTimeout(readyTimer.current);
    },
    [],
  );

  const updateFiles = useCallback(
    (next: WebFile[]) => {
      filesRef.current = next;
      setFiles(next);
      persist(next);
    },
    [persist],
  );

  /* ---------- running ---------- */
  const run = useCallback(
    (byUser: boolean) => {
      window.clearTimeout(runTimer.current);
      setLogs([]);
      setErrorAt(null);
      setFrameKey((k) => k + 1);
      if (byUser) {
        onUsed?.();
        reportProgramRun({ code: filesRef.current.map((f) => f.content).join('\n'), language: 'javascript', lessonId: slot.includes('/') ? slot : undefined });
      }
    },
    [onUsed, slot],
  );

  // A new iframe loads for every run; post the files once its runner says it is ready.
  useEffect(() => {
    if (!frameKey) return;
    const runId = ++runIdRef.current;
    window.clearTimeout(readyTimer.current);
    setPreview('starting');
    readyTimer.current = window.setTimeout(() => setPreview('failed'), 8000);
    const onMessage = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win) return;
      const d = e.data as { source?: string; type?: string; runId?: number; level?: string; text?: string; file?: string; line?: number; store?: unknown };
      if (!d || d.source !== 'codelab-weblab') return;
      if (d.type === 'ready') {
        window.clearTimeout(readyTimer.current);
        setPreview('ready');
        win.postMessage({ type: 'run', runId, files: filesRef.current, store: storeRef.current }, '*');
        return;
      }
      if (d.runId !== runId) return;
      if (d.type === 'console') {
        const level = (['log', 'info', 'warn', 'error'].includes(d.level ?? '') ? d.level : 'log') as LogLine['level'];
        setLogs((l) => [...l, { level, text: String(d.text ?? '') }].slice(-MAX_LOG));
      } else if (d.type === 'error') {
        const where = d.file ? `${d.file}${d.line ? ` line ${d.line}` : ''}: ` : '';
        setLogs((l) => [...l, { level: 'error' as const, text: `✖ ${where}${String(d.text ?? 'Error')}` }].slice(-MAX_LOG));
        if (d.file && d.line) setErrorAt({ file: d.file, line: d.line });
      } else if (d.type === 'storage' && d.store && typeof d.store === 'object' && !Array.isArray(d.store)) {
        const store: Record<string, string> = {};
        for (const [k, v] of Object.entries(d.store as Record<string, unknown>)) if (typeof v === 'string') store[k] = v;
        storeRef.current = store;
        setHasData(Object.keys(store).length > 0);
        void saveStore(slot, store).catch(() => undefined);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameKey, slot]);

  /* ---------- editing ---------- */
  const onChange = (code: string) => {
    const next = filesRef.current.map((f) => (f.name === active ? { ...f, content: code } : f));
    updateFiles(next);
    if (autoRun) {
      window.clearTimeout(runTimer.current);
      runTimer.current = window.setTimeout(() => run(false), AUTORUN_MS);
    }
  };

  const addFile = (e: React.FormEvent) => {
    e.preventDefault();
    const n = newName.trim();
    if (!NAME_RE.test(n)) return setNotice({ kind: 'error', text: 'Use a name like about.html, extra.css or data.json (letters, numbers, - and _; no folders).' });
    if (filesRef.current.some((f) => f.name === n)) return setNotice({ kind: 'error', text: `There is already a file called ${n}.` });
    if (filesRef.current.length >= MAX_FILES) return setNotice({ kind: 'error', text: `A Web Lab project can have up to ${MAX_FILES} files.` });
    updateFiles([...filesRef.current, { name: n, content: '' }]);
    setActive(n);
    setNewName('');
    setNotice({ kind: 'info', text: `Added ${n}. Link it from index.html to use it.` });
  };

  const importFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    let next = [...filesRef.current];
    const skipped: string[] = [];
    for (const file of Array.from(list)) {
      if (!NAME_RE.test(file.name) || file.size > 100 * 1024) {
        skipped.push(file.name);
        continue;
      }
      const content = await file.text();
      next = next.some((f) => f.name === file.name) ? next.map((f) => (f.name === file.name ? { ...f, content } : f)) : [...next, { name: file.name, content }];
    }
    if (next.length > MAX_FILES || filesSize(next) > WEB_MAX_BYTES) {
      setNotice({ kind: 'error', text: 'Those files would make the project too big, so nothing was opened.' });
      return;
    }
    updateFiles(next);
    setVer((v) => v + 1);
    setNotice(skipped.length ? { kind: 'error', text: `Skipped ${skipped.join(', ')} (only .html, .css, .js, .json, .txt, .csv or .svg files up to 100 KB).` } : { kind: 'info', text: 'Files opened. Press ▶ Run to see them.' });
    run(false);
  };

  const copy = async () => {
    const f = filesRef.current.find((x) => x.name === active);
    try {
      await navigator.clipboard.writeText(f?.content ?? '');
      setNotice({ kind: 'info', text: `Copied ${active}.` });
    } catch {
      setNotice({ kind: 'error', text: 'Copy was blocked by the browser. Select the code and press Ctrl+C instead.' });
    }
  };

  const download = () => {
    const zip = makeZip(filesRef.current);
    downloadBlob(`${fileBase}.zip`, new Blob([zip], { type: 'application/zip' }));
  };

  const confirm = async () => {
    const p = pending;
    setPending(null);
    if (!p) return;
    if (p.kind === 'reset') {
      await deleteWeb(slot).catch(() => undefined);
      storeRef.current = {};
      setHasData(false);
      filesRef.current = starter;
      setFiles(starter);
      setVer((v) => v + 1);
      setActive(starter.find((f) => f.name === 'index.html')?.name ?? starter[0].name);
      setSave('saved');
      run(false);
      setNotice({ kind: 'info', text: 'Back to the starter files.' });
    } else if (p.kind === 'solution') {
      setShowSolution(true);
    } else if (p.kind === 'delete') {
      const next = filesRef.current.filter((f) => f.name !== p.file);
      updateFiles(next);
      if (active === p.file) setActive(next[0].name);
      run(false);
    } else if (p.kind === 'clear-data') {
      storeRef.current = {};
      setHasData(false);
      await clearStore(slot).catch(() => undefined);
      run(false);
      setNotice({ kind: 'info', text: 'Saved page data cleared.' });
    }
  };

  if (!files) return <LoadingState label="Loading Web Lab…" detail="Opening your saved files." minHeight={560} testId="web-loading" />;
  const current = files.find((f) => f.name === active) ?? files[0];
  const dialog = {
    reset: { title: 'Start again?', message: 'This puts back the starter files and clears the data your page saved. Your changes will be lost unless you downloaded them.', label: 'Reset files', danger: true },
    solution: { title: 'Show the example solution?', message: 'Try it yourself first. The example appears below your files; your own files are not changed.', label: 'Show it', danger: false },
    delete: { title: `Delete ${pending?.kind === 'delete' ? pending.file : ''}?`, message: 'The file is removed from this project. Download first if you want to keep it.', label: 'Delete file', danger: true },
    'clear-data': { title: 'Clear saved page data?', message: 'This removes what your page stored with localStorage (for example saved to-do items). Your code is not changed.', label: 'Clear data', danger: true },
  } as const;
  const d = pending ? dialog[pending.kind] : null;

  return (
    <section className="py-workspace web-lab" aria-label={`Web Lab: ${name}`} data-testid="web-lab">
      <div className="py-toolbar" role="toolbar" aria-label="Web Lab tools">
        <button type="button" className="btn run" onClick={() => run(true)} aria-keyshortcuts="Control+Enter Meta+Enter">
          ▶ Run
        </button>
        <label className="web-auto">
          <input type="checkbox" checked={autoRun} onChange={(e) => setAutoRun(e.target.checked)} /> Live preview
        </label>
        <button type="button" className="btn" onClick={() => setPending({ kind: 'reset' })}>
          ↺ Reset
        </button>
        <span className="sep" aria-hidden="true" />
        <button type="button" className="btn small" onClick={() => void copy()}>
          Copy file
        </button>
        <button type="button" className="btn small" onClick={download}>
          ⬇ Download .zip
        </button>
        <button type="button" className="btn small" onClick={() => importInput.current?.click()}>
          Open files…
        </button>
        <input ref={importInput} type="file" hidden multiple accept=".html,.htm,.css,.js,.mjs,.json,.txt,.csv,.svg" onChange={(e) => void importFiles(e.target.files).finally(() => (e.target.value = ''))} />
        <p className="py-save" aria-live="polite">
          {save === 'loading' ? 'Loading…' : save === 'saving' ? 'Saving…' : save === 'unsaved' ? 'Unsaved changes' : save === 'failed' ? 'Not saved' : 'Saved in this browser'}
        </p>
      </div>

      {notice && (
        <p className={`py-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.text}
          <button type="button" className="btn small" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </p>
      )}

      <div className="web-grid">
        <div className="py-code">
          <div className="web-tabs" role="tablist" aria-label="Files">
            {files.map((f) => (
              <span key={f.name} className={`web-tab${f.name === current.name ? ' active' : ''}`}>
                <button type="button" role="tab" aria-selected={f.name === current.name} onClick={() => setActive(f.name)}>
                  {f.name}
                </button>
                {f.name !== 'index.html' && (
                  <button type="button" className="web-tab-x" aria-label={`Delete ${f.name}`} onClick={() => setPending({ kind: 'delete', file: f.name })}>
                    ×
                  </button>
                )}
              </span>
            ))}
            <form className="web-add" onSubmit={addFile}>
              <label className="sr-only" htmlFor={`web-new-${slot}`}>
                New file name
              </label>
              <input id={`web-new-${slot}`} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="new-file.js" maxLength={40} />
              <button type="submit" className="btn small">
                + File
              </button>
            </form>
          </div>
          <CodeEditor
            key={`${current.name}:${ver}`}
            ref={editor}
            initialCode={current.content}
            onChange={onChange}
            onRun={() => run(true)}
            label={`Code for ${current.name}`}
            language={langFor(current.name)}
            tabSize={2}
            errorLine={errorAt && errorAt.file === current.name ? errorAt.line : null}
            testId="web-editor"
          />
        </div>

        <div className="py-output">
          <div className="py-pane-head">
            <h3 className="py-pane-title">Preview</h3>
            <div className="web-widths" role="group" aria-label="Preview size">
              {(Object.keys(WIDTH_PX) as Width[]).map((w) => (
                <button key={w} type="button" className="btn small" aria-pressed={width === w} onClick={() => setWidth(w)}>
                  {w === 'full' ? '🖥' : w === 'tablet' ? '📱 768' : '📱 375'}
                  <span className="sr-only"> {WIDTH_LABEL[w]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="web-preview-wrap">
            {frameKey > 0 && preview !== 'ready' && (
              <LoadingState
                overlay
                label="Starting the preview…"
                error={preview === 'failed' ? 'The preview did not start.' : null}
                onRetry={() => run(false)}
                minHeight={320}
                testId="web-preview-loading"
              />
            )}
            {frameKey > 0 && (
              <iframe
                key={frameKey}
                ref={frame}
                className="web-preview"
                style={{ width: WIDTH_PX[width] }}
                title={`Preview of ${name}`}
                src={`${assetUrl('sandbox/runner.html')}?run=${frameKey}`}
                sandbox="allow-scripts allow-forms allow-modals"
                referrerPolicy="no-referrer"
                data-testid="web-preview"
              />
            )}
          </div>
          <div className="py-pane-head">
            <h3 className="py-pane-title">Console</h3>
            {hasData && (
              <button type="button" className="btn small" onClick={() => setPending({ kind: 'clear-data' })}>
                Clear saved page data
              </button>
            )}
            <button type="button" className="btn small" onClick={() => setLogs([])}>
              Clear
            </button>
          </div>
          <div className="py-console web-console" role="log" aria-live="polite" tabIndex={0} data-testid="web-console">
            {logs.length === 0 ? (
              <span className="py-muted">console.log() messages and errors from your page appear here.</span>
            ) : (
              logs.map((l, i) => (
                <div key={i} className={`py-line web-${l.level}`}>
                  {l.text}
                </div>
              ))
            )}
          </div>
          <div className="py-run-again">
            <button type="button" className="btn run" onClick={() => run(true)} aria-label="Run the page again" data-testid="web-run-bottom">
              ▶ Run again
            </button>
          </div>
        </div>
      </div>

      {mockApi && (
        <details className="py-solution web-mock">
          <summary>🧪 Mock API (practice data, not a real server)</summary>
          <p>
            In the preview, <code>fetch('https://api.example.com/…')</code> is answered by a pretend server that lives inside the sandbox. The data is made up for practice. Nothing goes on the internet, and every
            other address fails, as it would with no connection. Every request is listed in the Console as <code>[mock API]</code>.
          </p>
          <ul>
            {MOCK_ENDPOINTS.map((m) => (
              <li key={m.path}>
                <code>{m.path}</code> {m.note}
              </li>
            ))}
          </ul>
        </details>
      )}

      {solution && solution.length > 0 && (
        <details className="py-solution">
          <summary>Stuck? Example solution</summary>
          {!showSolution ? (
            <button type="button" className="btn small" onClick={() => setPending({ kind: 'solution' })}>
              Show the example solution
            </button>
          ) : (
            solution.map((f) => (
              <div key={f.name}>
                <h4>{f.name}</h4>
                <pre className="py-solution-code">
                  <code>{f.content}</code>
                </pre>
              </div>
            ))
          )}
        </details>
      )}

      <StorageNotice compact file=".zip" />

      <ConfirmDialog
        open={!!d}
        title={d?.title ?? ''}
        message={d?.message ?? ''}
        confirmLabel={d?.label}
        danger={d?.danger}
        onConfirm={() => void confirm()}
        onCancel={() => setPending(null)}
      />
    </section>
  );
}

export default WebLab;
