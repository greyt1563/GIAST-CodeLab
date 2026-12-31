/**
 * The Scratch 3 workspace for a lesson, or for the Scratch Lab page: the real Scratch GUI (scratch-gui +
 * scratch-vm) in a same-origin iframe, with autosave to IndexedDB, restore,
 * reset to starter, new project, .sb3 import (validated) and export, delete.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StorageNotice } from '../components/StorageNotice';
import { LoadingState } from '../components/LoadingState';
import { reportProgramRun } from '../progress/store';
import { deleteProject, getProject, putProject } from '../storage/db';
import { Sb3Error, safeFileName, validateSb3 } from '../storage/sb3';
import { assetUrl, downloadBlob } from '../utils/download';
import { ScratchBridge } from './bridge';

/** Storage slot of the Scratch Lab playground (lesson ids always contain a "/"). */
export const SCRATCH_LAB_SLOT = 'lab';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

interface Props {
  lessonId: string;
  lessonName: string;
  starter?: string;
  /** Called the first time the student runs or changes the project. */
  onUsed?: () => void;
}

type Pending = null | { kind: 'reset' | 'new' | 'delete' } | { kind: 'import'; data: ArrayBuffer; name: string };

const AUTOSAVE_DELAY = 1500;
/** If the editor has not said "ready" by then, show an error with Try again instead of an endless spinner. */
const READY_TIMEOUT_MS = 60_000;

export function ScratchPanel({ lessonId, lessonName, starter, onUsed }: Props) {
  const inLab = lessonId === SCRATCH_LAB_SLOT;
  const frameRef = useRef<HTMLIFrameElement>(null);
  const bridgeRef = useRef<ScratchBridge | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [save, setSave] = useState<SaveStatus>('idle');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'info' | 'error' | 'good'; text: string } | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [full, setFull] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Bumped by "Try again" to load a fresh editor iframe. */
  const [attempt, setAttempt] = useState(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fileInput = useRef<HTMLInputElement>(null);
  const dirty = useRef(false);

  const fetchStarter = useCallback(async (): Promise<ArrayBuffer | null> => {
    if (!starter) return null;
    const res = await fetch(assetUrl(`assets/starters/${starter}`));
    if (!res.ok) throw new Error(`Starter project could not be downloaded (HTTP ${res.status}).`);
    return res.arrayBuffer();
  }, [starter]);

  const saveNow = useCallback(async () => {
    const b = bridgeRef.current;
    if (!b) return;
    clearTimeout(saveTimer.current);
    setSave('saving');
    try {
      const data = await b.exportSb3();
      await putProject({ lessonId, name: lessonName, data, size: data.byteLength, updatedAt: Date.now() });
      dirty.current = false;
      setSave('saved');
      setSavedAt(Date.now());
      setSaveError(null);
    } catch (e) {
      setSave('failed');
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  }, [lessonId, lessonName]);

  const loadInitial = useCallback(async () => {
    const b = bridgeRef.current;
    if (!b) return;
    setBusy(true);
    try {
      let stored = null;
      try {
        stored = await getProject(lessonId);
      } catch (e) {
        setMessage({ kind: 'error', text: `Saved work could not be read from this browser: ${(e as Error).message}` });
      }
      if (stored) {
        await b.load(stored.data);
        setSave('saved');
        setSavedAt(stored.updatedAt);
        setMessage({ kind: 'good', text: `Welcome back! Your saved project from ${new Date(stored.updatedAt).toLocaleString()} was restored.` });
      } else {
        const data = await fetchStarter();
        await b.load(data);
        setMessage({ kind: 'info', text: starter ? 'The starter project for this lesson is loaded. Your changes save automatically in this browser.' : 'A new Scratch project is ready. Your changes save automatically in this browser.' });
      }
    } catch (e) {
      setMessage({ kind: 'error', text: `The project could not be loaded: ${(e as Error).message}` });
    } finally {
      setBusy(false);
    }
  }, [lessonId, fetchStarter, starter]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    setReady(false);
    const bridge = new ScratchBridge(frame, (ev) => {
      if (ev.type === 'ready') {
        setReady(true);
        setLoadError(null);
        loadInitial();
      } else if (ev.type === 'changed') {
        dirty.current = true;
        onUsed?.();
        setSave('saving');
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => void saveNow(), AUTOSAVE_DELAY);
      } else if (ev.type === 'run-state') {
        setRunning(ev.running);
        if (ev.running) {
          onUsed?.();
          reportProgramRun({ language: 'scratch', lessonId: inLab ? undefined : lessonId });
        }
      } else if (ev.type === 'error') {
        setLoadError(ev.message);
      }
    });
    bridgeRef.current = bridge;
    setLoadError(null);
    const readyTimer = setTimeout(() => setLoadError((e) => e ?? 'The Scratch editor is taking too long to start. Check your internet connection and try again.'), READY_TIMEOUT_MS);
    const onHide = () => {
      if (dirty.current) void saveNow();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      if (dirty.current) void saveNow();
      clearTimeout(saveTimer.current);
      clearTimeout(readyTimer);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      bridge.dispose();
      bridgeRef.current = null;
    };
    // The iframe is recreated (key) when the lesson changes or after "Try again".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, attempt]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const replaceWith = async (data: ArrayBuffer | null, note: string) => {
    const b = bridgeRef.current;
    if (!b) return;
    setBusy(true);
    try {
      await b.load(data);
      await saveNow();
      setMessage({ kind: 'good', text: note });
    } catch (e) {
      setMessage({ kind: 'error', text: `That did not work: ${(e as Error).message}` });
    } finally {
      setBusy(false);
    }
  };

  const onConfirm = async () => {
    const p = pending;
    setPending(null);
    if (!p) return;
    if (p.kind === 'reset') {
      try {
        await replaceWith(await fetchStarter(), starter ? 'The starter project was restored.' : 'The project was reset to a new Scratch project.');
      } catch (e) {
        setMessage({ kind: 'error', text: (e as Error).message });
      }
    } else if (p.kind === 'new') {
      await replaceWith(null, 'A new, empty project was started.');
    } else if (p.kind === 'import') {
      await replaceWith(p.data, `"${p.name}" was imported and saved.`);
    } else if (p.kind === 'delete') {
      try {
        await deleteProject(lessonId);
        const b = bridgeRef.current;
        if (b) await b.load(await fetchStarter());
        dirty.current = false;
        setSave('idle');
        setSavedAt(null);
        setMessage({ kind: 'info', text: `The saved copy in this browser was deleted. ${inLab ? 'A new project' : 'The starter project'} is loaded${inLab ? '' : ' again'}.` });
      } catch (e) {
        setMessage({ kind: 'error', text: `Could not delete: ${(e as Error).message}` });
      }
    }
  };

  const onFile = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = '';
    if (!file) return;
    try {
      const data = await file.arrayBuffer();
      const info = await validateSb3(data, file.name);
      setMessage({ kind: 'info', text: `"${file.name}" looks like a valid Scratch 3 project (${info.sprites} sprite${info.sprites === 1 ? '' : 's'}).` });
      setPending({ kind: 'import', data, name: file.name });
    } catch (e) {
      setMessage({ kind: 'error', text: e instanceof Sb3Error ? e.message : `This file could not be read: ${(e as Error).message}` });
    }
  };

  const onExport = async () => {
    const b = bridgeRef.current;
    if (!b) return;
    try {
      const data = await b.exportSb3();
      downloadBlob(`${safeFileName(lessonName)}.sb3`, new Blob([data], { type: 'application/x.scratch.sb3' }));
      setMessage({ kind: 'good', text: 'Your project was downloaded as an .sb3 file. Keep it somewhere safe; you can import it again any time.' });
    } catch (e) {
      setMessage({ kind: 'error', text: `Download failed: ${(e as Error).message}` });
    }
  };

  const statusText =
    save === 'saving' ? 'Saving…' : save === 'saved' ? `Saved in this browser${savedAt ? ` at ${new Date(savedAt).toLocaleTimeString()}` : ''}` : save === 'failed' ? `Save failed${saveError ? `: ${saveError}` : ''}. Download your project to keep it.` : 'Not saved yet';

  const confirmText: Record<string, { title: string; message: string; label: string; danger?: boolean }> = {
    reset: { title: 'Reset to the starter project?', message: 'This replaces your current project with the lesson’s starter project. Download your project first if you want to keep it.', label: 'Reset' },
    new: { title: 'Start a new, empty project?', message: 'This replaces your current project with a new Scratch project. Download your project first if you want to keep it.', label: 'Start new' },
    import: { title: 'Replace your project with the imported file?', message: `Your current ${inLab ? 'Scratch Lab project' : 'project for this lesson'} will be replaced by the file you chose.`, label: 'Replace' },
    delete: { title: 'Delete the saved copy?', message: `This deletes the copy of ${inLab ? 'your Scratch Lab' : 'this lesson’s'} project saved in this browser. It cannot be undone.`, label: 'Delete', danger: true },
  };
  const c = pending ? confirmText[pending.kind] : null;

  return (
    <section className={`scratch-panel ${full ? 'fullscreen' : ''}`} aria-label="Scratch workspace">
      <div className="scratch-toolbar" role="toolbar" aria-label="Project tools">
        <button type="button" className="btn run" onClick={() => bridgeRef.current?.greenFlag()} disabled={!ready} aria-label="Run (green flag)">
          🚩 Run
        </button>
        <button type="button" className="btn stop" onClick={() => bridgeRef.current?.stop()} disabled={!ready} aria-label="Stop">
          ⏹ Stop
        </button>
        <span className="sep" aria-hidden="true" />
        {!inLab && (
          <button type="button" className="btn" onClick={() => setPending({ kind: 'reset' })} disabled={!ready || busy}>
            ↺ Reset to starter
          </button>
        )}
        <button type="button" className="btn" onClick={() => setPending({ kind: 'new' })} disabled={!ready || busy}>
          ✚ New project
        </button>
        <button type="button" className="btn" onClick={() => fileInput.current?.click()} disabled={!ready || busy}>
          📂 Import .sb3
        </button>
        <input ref={fileInput} type="file" accept=".sb3" hidden onChange={(e) => onFile(e.target.files?.[0])} data-testid="sb3-input" aria-label="Choose an .sb3 file" />
        <button type="button" className="btn primary" onClick={onExport} disabled={!ready || busy}>
          ⬇ Download .sb3
        </button>
        <button type="button" className="btn" onClick={() => void saveNow()} disabled={!ready || busy}>
          💾 Save now
        </button>
        <button type="button" className="btn danger-outline" onClick={() => setPending({ kind: 'delete' })} disabled={!ready || busy}>
          🗑 Delete saved copy
        </button>
        <button type="button" className="btn" onClick={() => setFull(!full)} aria-pressed={full}>
          {full ? '✕ Exit full screen' : '⛶ Full screen'}
        </button>
        <span className={`save-status save-${save}`} role="status" aria-live="polite" data-testid="save-status">
          {running && <span className="running-dot">● Running · </span>}
          {statusText}
        </span>
      </div>
      {message && (
        <div className={`scratch-message msg-${message.kind}`} role={message.kind === 'error' ? 'alert' : 'status'}>
          {message.text}
          <button type="button" className="btn small icon" aria-label="Dismiss message" onClick={() => setMessage(null)}>
            ✕
          </button>
        </div>
      )}
      <div className="scratch-frame-wrap" data-ready={ready ? 'true' : 'false'}>
        {(!ready || loadError) && (
          <LoadingState
            overlay
            label="Loading the Scratch editor…"
            detail="This can take a few seconds the first time."
            error={loadError ? `The Scratch editor could not start: ${loadError}` : null}
            onRetry={() => {
              setReady(false);
              setLoadError(null);
              setAttempt((a) => a + 1);
            }}
            minHeight="100%"
            testId="scratch-loading"
          />
        )}
        <iframe
          key={`${lessonId}#${attempt}`}
          ref={frameRef}
          title="Scratch 3 editor"
          src={assetUrl('scratch/editor.html')}
          className={`scratch-frame${ready ? '' : ' not-ready'}`}
          allow="autoplay"
        />
      </div>
      <StorageNotice compact />
      <ConfirmDialog open={!!c} title={c?.title ?? ''} message={c?.message ?? ''} confirmLabel={c?.label} danger={c?.danger} onConfirm={onConfirm} onCancel={() => setPending(null)} />
    </section>
  );
}
