/**
 * Foundation Program activities: binary bits, escape room, self-assessment
 * rubric, Git simulation, and the local capstone tools (internet check, image
 * converter/cartoonifier, duplicate finder). Everything stays in this browser.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import {
  cartoonify,
  CARTOON_WORK_SIDE,
  checkImageFile,
  findDuplicates,
  fitSize,
  formatBytes,
  IMAGE_MAX_SIDE,
  outputName,
  reportText,
  type DuplicateReport,
} from '../tools/localFiles';
import { downloadBlob, downloadText } from '../utils/download';
import { ActivityShell, Feedback, ReasonButton, useReportStatus } from './common';
import type {
  ActivityProps,
  BinaryActivity,
  ConnectionCheckActivity,
  DuplicateFinderActivity,
  EscapeRoomActivity,
  GitSimActivity,
  ImageLabActivity,
  RubricActivity,
} from './types';

// ---------------- Binary bits ----------------
export function BinaryBits({ activity, storageKey, onStatusChange }: ActivityProps<BinaryActivity>) {
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const [made, setMade] = usePersistentState<number[]>(storageKey, []);
  const value = bits.reduce((n, b) => n * 2 + b, 0);
  const done = activity.targets.filter((t) => made.includes(t.value)).length;
  useReportStatus(done === activity.targets.length ? 'complete' : done ? 'in-progress' : 'not-started', onStatusChange);
  useEffect(() => {
    if (activity.targets.some((t) => t.value === value) && !made.includes(value)) setMade((m) => [...m, value]);
  }, [value, activity.targets, made, setMade]);
  const letter = value >= 32 && value <= 126 ? String.fromCharCode(value) : null;
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <div className="binary-row" role="group" aria-label="Eight bits make one byte">
        {bits.map((b, i) => {
          const place = 2 ** (7 - i);
          return (
            <button
              key={i}
              type="button"
              className={`bit ${b ? 'on' : 'off'}`}
              aria-pressed={b === 1}
              aria-label={`Bit worth ${place}: ${b ? 'on (1)' : 'off (0)'}`}
              onClick={() => setBits((p) => p.map((v, j) => (j === i ? 1 - v : v)))}
            >
              <span className="bit-digit">{b}</span>
              <span className="bit-place">{place}</span>
            </button>
          );
        })}
      </div>
      <p className="binary-value" aria-live="polite">
        Binary <code>{bits.join('')}</code> = <strong>{value}</strong>
        {letter && (
          <>
            {' '}
            = the character <strong>“{letter}”</strong> in the ASCII chart
          </>
        )}
      </p>
      <ul className="binary-targets">
        {activity.targets.map((t) => (
          <li key={t.value} className={made.includes(t.value) ? 'done' : ''}>
            {made.includes(t.value) ? '✅' : '⬜'} Make {t.label ?? t.value}
          </li>
        ))}
      </ul>
      <button type="button" className="btn small" onClick={() => setBits([0, 0, 0, 0, 0, 0, 0, 0])}>
        All bits off
      </button>
      {done === activity.targets.length && <Feedback kind="good">You built every number in binary!</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Escape room ----------------
export function EscapeRoom({ activity, storageKey, onStatusChange }: ActivityProps<EscapeRoomActivity>) {
  const [solved, setSolved] = usePersistentState<number>(storageKey, 0);
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const total = activity.stages.length;
  useReportStatus(solved >= total ? 'complete' : solved ? 'in-progress' : 'not-started', onStatusChange);
  const stage = activity.stages[Math.min(solved, total - 1)];
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <ol className="escape-progress" aria-label="Locks">
        {activity.stages.map((s, i) => (
          <li key={s.title} className={i < solved ? 'open' : i === solved ? 'current' : 'locked'}>
            {i < solved ? '🔓' : '🔒'} {s.title}
          </li>
        ))}
      </ol>
      {solved < total ? (
        <div className="escape-stage">
          <h5>
            Lock {solved + 1} of {total}: {stage.title}
          </h5>
          <p>{stage.clue}</p>
          {stage.code && (
            <pre className="code-block">
              <code>{stage.code.join('\n')}</code>
            </pre>
          )}
          <div className="options" role="radiogroup" aria-label="Answer">
            {stage.options.map((o, i) => (
              <label key={o} className={`option ${pick === i ? 'picked' : ''}`}>
                <input type="radio" name={`${storageKey}-esc`} checked={pick === i} onChange={() => (setPick(i), setWrong(false))} /> <code>{o}</code>
              </label>
            ))}
          </div>
          <ReasonButton
            reason={pick === null && 'Choose an answer first.'}
            onClick={() => {
              if (pick === stage.answer) {
                setSolved(solved + 1);
                setPick(null);
                setWrong(false);
              } else setWrong(true);
            }}
          >
            Try the key
          </ReasonButton>
          {wrong && <Feedback kind="bad">Not this one. Read the code again line by line.</Feedback>}
        </div>
      ) : (
        <Feedback kind="good">
          All locks open! Final message: <strong>{activity.finalMessage}</strong>
        </Feedback>
      )}
      {solved > 0 && solved <= total && <p className="hint">Last lock explained: {activity.stages[solved - 1].explain}</p>}
      {solved >= total && (
        <button type="button" className="btn small" onClick={() => setSolved(0)}>
          Play again
        </button>
      )}
    </ActivityShell>
  );
}

// ---------------- Self-assessment rubric ----------------
export function Rubric({ activity, storageKey, onStatusChange }: ActivityProps<RubricActivity>) {
  const [scores, setScores] = usePersistentState<(number | null)[]>(storageKey, () => activity.criteria.map(() => null));
  const max = activity.criteria.reduce((n, c) => n + c.max, 0);
  const total = scores.reduce<number>((n, s) => n + (s ?? 0), 0);
  const all = scores.every((s) => s !== null);
  useReportStatus(all ? 'complete' : scores.some((s) => s !== null) ? 'in-progress' : 'not-started', onStatusChange);
  const band = activity.bands.find((b) => total >= b.min);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <button
          type="button"
          className="btn small"
          onClick={() =>
            downloadText(`${activity.title}.txt`, `${activity.title} (self-assessment, not an instructor grade)\n\n${activity.criteria.map((c, i) => `${c.label}: ${scores[i] ?? '-'} / ${c.max}`).join('\n')}\n\nTotal: ${total} / ${max}${band ? ` (${band.label})` : ''}\n`)
          }
        >
          ⬇ Download my self-check
        </button>
      }
    >
      <p className="note">Practice self-assessment only: your instructor gives the real feedback. Nothing is sent anywhere.</p>
      <table className="rubric">
        <thead>
          <tr>
            <th scope="col">Criterion</th>
            <th scope="col">My score</th>
          </tr>
        </thead>
        <tbody>
          {activity.criteria.map((c, i) => (
            <tr key={c.label}>
              <th scope="row">
                {c.label} <span className="small">(out of {c.max})</span>
                {c.hint && <span className="hint block">{c.hint}</span>}
              </th>
              <td>
                <select aria-label={`${c.label} score`} value={scores[i] ?? ''} onChange={(e) => setScores((p) => p.map((v, j) => (j === i ? (e.target.value === '' ? null : Number(e.target.value)) : v)))}>
                  <option value="">–</option>
                  {Array.from({ length: c.max + 1 }, (_, k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="rubric-total" aria-live="polite">
        Total: <strong>{total}</strong> / {max} {all && band && <span>· {band.label}</span>}
      </p>
    </ActivityShell>
  );
}

// ---------------- Git simulation ----------------
interface Commit {
  id: string;
  message: string;
  content: string;
  time: number;
}
interface GitState {
  working: string;
  staged: string | null;
  commits: Commit[];
  pushed: number;
}

function shortHash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

/** A tiny line diff (added/removed lines) for showing what a commit changed. */
export function lineDiff(before: string, after: string): { kind: '+' | '-' | ' '; text: string }[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { kind: '+' | '-' | ' '; text: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: ' ', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ kind: '-', text: a[i++] });
    else out.push({ kind: '+', text: b[j++] });
  }
  while (i < n) out.push({ kind: '-', text: a[i++] });
  while (j < m) out.push({ kind: '+', text: b[j++] });
  return out;
}

export function GitSim({ activity, storageKey, onStatusChange }: ActivityProps<GitSimActivity>) {
  const [g, setG] = usePersistentState<GitState>(storageKey, () => ({ working: activity.starterContent, staged: null, commits: [], pushed: 0 }));
  const [msg, setMsg] = useState('');
  const [view, setView] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const head = g.commits[g.commits.length - 1];
  const changed = g.working !== (head?.content ?? '');
  const complete = g.commits.length >= activity.minCommits && g.pushed === g.commits.length;
  useReportStatus(complete ? 'complete' : g.commits.length ? 'in-progress' : 'not-started', onStatusChange);
  const shown = g.commits.find((c) => c.id === view);
  const shownPrev = shown ? g.commits[g.commits.indexOf(shown) - 1] : undefined;
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <p className="note">Simulation: this pretend repository lives only in your browser. Real Git and GitHub need a computer setup and (for GitHub) an account made with an adult.</p>
      <div className="git-sim">
        <div className="git-col">
          <label htmlFor={`${storageKey}-file`} className="git-file">
            📄 {activity.fileName} {changed ? <span className="badge warn">modified</span> : <span className="badge">unchanged</span>}
          </label>
          <textarea id={`${storageKey}-file`} className="code-input" rows={10} spellCheck={false} value={g.working} onChange={(e) => setG({ ...g, working: e.target.value })} />
          <div className="git-cmds">
            <ReasonButton
              className="btn small"
              reason={!changed && 'Change the file first.'}
              onClick={() => {
                setG({ ...g, staged: g.working });
                setNote(`$ git add ${activity.fileName}  → the change is staged (ready to save).`);
              }}
            >
              git add
            </ReasonButton>
            <label className="git-msg">
              <span className="sr-only">Commit message</span>
              <input type="text" placeholder="Commit message, e.g. Add calculator project" value={msg} maxLength={72} onChange={(e) => setMsg(e.target.value)} />
            </label>
            <ReasonButton
              className="btn small primary"
              reason={g.staged === null ? 'Use git add first.' : msg.trim().length < 5 ? 'Write a commit message of at least 5 letters.' : null}
              onClick={() => {
                const c: Commit = { id: shortHash(`${g.staged}${msg}${g.commits.length}`), message: msg.trim(), content: g.staged ?? '', time: Date.now() };
                setG({ ...g, staged: null, commits: [...g.commits, c] });
                setNote(`$ git commit -m "${c.message}"  → snapshot ${c.id} saved.`);
                setMsg('');
              }}
            >
              git commit
            </ReasonButton>
            <ReasonButton
              className="btn small"
              reason={g.pushed === g.commits.length && (g.commits.length ? 'Everything is already pushed.' : 'Make a commit first.')}
              onClick={() => {
                setG({ ...g, pushed: g.commits.length });
                setNote(`$ git push  → ${g.commits.length - g.pushed} commit(s) copied to the pretend class remote.`);
              }}
            >
              git push
            </ReasonButton>
          </div>
          {g.staged === null && changed && <p className="hint">Changed but not staged: press git add first.</p>}
          {g.staged !== null && msg.trim().length < 5 && <p className="hint">Write a short message that says what changed (at least 5 letters).</p>}
          {note && (
            <p className="git-note" role="status">
              <code>{note}</code>
            </p>
          )}
        </div>
        <div className="git-col">
          <h5>git log (history)</h5>
          {g.commits.length === 0 ? (
            <p className="hint">No commits yet.</p>
          ) : (
            <ol className="git-log" reversed>
              {[...g.commits].reverse().map((c, k) => (
                <li key={c.id}>
                  <button type="button" className="linklike" onClick={() => setView(view === c.id ? null : c.id)} aria-expanded={view === c.id}>
                    <code>{c.id}</code> {c.message}
                  </button>{' '}
                  {g.commits.length - k <= g.pushed ? <span className="badge">on remote</span> : <span className="badge warn">not pushed</span>}
                </li>
              ))}
            </ol>
          )}
          {shown && (
            <pre className="git-diff" aria-label={`Changes in commit ${shown.id}`}>
              {lineDiff(shownPrev?.content ?? '', shown.content).map((d, i) => (
                <span key={i} className={`diff-${d.kind === '+' ? 'add' : d.kind === '-' ? 'del' : 'same'}`}>
                  {d.kind} {d.text}
                  {'\n'}
                </span>
              ))}
            </pre>
          )}
        </div>
      </div>
      <p className="hint">
        Goal: make at least {activity.minCommits} commits with clear messages and push them. Commits: {g.commits.length}, pushed: {g.pushed}.
      </p>
      {complete && <Feedback kind="good">Your history is saved and pushed. Every commit is a snapshot you can look back at.</Feedback>}
      <button type="button" className="btn small" onClick={() => setG({ working: activity.starterContent, staged: null, commits: [], pushed: 0 })}>
        Start the simulation again
      </button>
    </ActivityShell>
  );
}

// ---------------- Internet connection check ----------------
type Probe = { at: number; browserOnline: boolean; reachable: boolean; ms: number | null; simulated: boolean };

export function ConnectionCheck({ activity, storageKey, onStatusChange }: ActivityProps<ConnectionCheckActivity>) {
  const [history, setHistory] = usePersistentState<Probe[]>(storageKey, []);
  const [busy, setBusy] = useState(false);
  const [simulateOffline, setSimulateOffline] = useState(false);
  useReportStatus(history.length >= 2 ? 'complete' : history.length ? 'in-progress' : 'not-started', onStatusChange);
  const check = async () => {
    setBusy(true);
    const started = performance.now();
    let reachable = false;
    let ms: number | null = null;
    if (!simulateOffline) {
      try {
        // A tiny same-origin file: this only asks "can this device reach the GIAST CodeLab website?".
        const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 5000);
        const r = await fetch(`${base}connectivity.txt?t=${Date.now()}`, { cache: 'no-store', signal: ctrl.signal, credentials: 'omit' });
        clearTimeout(t);
        reachable = r.ok;
        ms = Math.round(performance.now() - started);
      } catch {
        reachable = false;
      }
    }
    setHistory((h) => [{ at: Date.now(), browserOnline: simulateOffline ? false : navigator.onLine, reachable, ms, simulated: simulateOffline }, ...h].slice(0, 10));
    setBusy(false);
  };
  const last = history[0];
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <div className={`conn-light ${last ? (last.reachable ? 'ok' : 'bad') : ''}`} role="status" aria-live="polite" data-testid="conn-status">
        <span className="conn-dot" aria-hidden="true" />
        {!last ? 'Not checked yet' : last.reachable ? `Connected: the CodeLab website answered in ${last.ms} ms` : last.simulated ? 'Not connected (SIMULATED: practice mode)' : 'Not connected: the CodeLab website did not answer'}
      </div>
      <button type="button" className="btn primary" onClick={() => void check()} disabled={busy}>
        {busy ? 'Checking…' : history.length ? 'Check again' : 'Check connection'}
      </button>
      <label className="small block">
        <input type="checkbox" checked={simulateOffline} onChange={(e) => setSimulateOffline(e.target.checked)} /> Practice mode: pretend the internet is off (a simulation, not a real check)
      </label>
      {history.length > 0 && (
        <table className="conn-log">
          <caption>Last checks (kept in this browser)</caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Browser says</th>
              <th scope="col">CodeLab reachable</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.at}>
                <td>{new Date(h.at).toLocaleTimeString()}</td>
                <td>{h.simulated ? 'offline (simulated)' : h.browserOnline ? 'online' : 'offline'}</td>
                <td>{h.reachable ? `yes, ${h.ms} ms` : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="hint">This check only contacts this website. It sends no personal data and none of your code.</p>
    </ActivityShell>
  );
}

// ---------------- Image lab (JPG → PNG, cartoonifier) ----------------
async function decode(file: File): Promise<ImageBitmap> {
  return createImageBitmap(file);
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not make the PNG'))), 'image/png'));
}

export function ImageLab({ activity, storageKey, onStatusChange }: ActivityProps<ImageLabActivity>) {
  const [made, setMade] = usePersistentState<number>(storageKey, 0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [before, setBefore] = useState<string | null>(null);
  const [after, setAfter] = useState<{ url: string; blob: Blob; name: string; size: string } | null>(null);
  const [levels, setLevels] = useState(5);
  const [edge, setEdge] = useState(90);
  const lastFile = useRef<File | null>(null);
  useReportStatus(made >= 2 ? 'complete' : made ? 'in-progress' : 'not-started', onStatusChange);
  useEffect(
    () => () => {
      if (before) URL.revokeObjectURL(before);
      if (after) URL.revokeObjectURL(after.url);
    },
    [before, after],
  );

  const process = async (file: File) => {
    setError(null);
    setBusy(true);
    try {
      const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      const ok = checkImageFile(file, head, activity.mode);
      if (!ok.ok) throw new Error(ok.error);
      const bmp = await decode(file);
      if (bmp.width > IMAGE_MAX_SIDE || bmp.height > IMAGE_MAX_SIDE) throw new Error(`The picture is too large (${bmp.width}×${bmp.height}). The limit is ${IMAGE_MAX_SIDE} pixels on each side.`);
      const size = activity.mode === 'convert' ? { width: bmp.width, height: bmp.height } : fitSize(bmp.width, bmp.height, CARTOON_WORK_SIDE);
      const canvas = document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('This browser cannot draw pictures.');
      ctx.drawImage(bmp, 0, 0, size.width, size.height);
      bmp.close?.();
      if (activity.mode === 'cartoon') {
        const img = ctx.getImageData(0, 0, size.width, size.height);
        const out = cartoonify({ width: img.width, height: img.height, data: img.data }, { levels, edge });
        img.data.set(out.data);
        ctx.putImageData(img, 0, 0);
      }
      const blob = await toBlob(canvas);
      if (before) URL.revokeObjectURL(before);
      if (after) URL.revokeObjectURL(after.url);
      setBefore(URL.createObjectURL(file));
      setAfter({ url: URL.createObjectURL(blob), blob, name: outputName(file.name, activity.mode), size: formatBytes(blob.size) });
      setMade((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <p className="note">
        Browser implementation of image-processing ideas (not the Pillow library). Your picture never leaves this device: it is processed here and the original file is not changed.
      </p>
      <label className="btn primary file-pick">
        {activity.mode === 'convert' ? '🖼️ Choose a JPG photo' : '🖼️ Choose a photo (JPG, PNG or WebP)'}
        <input
          type="file"
          accept={activity.mode === 'convert' ? '.jpg,.jpeg,image/jpeg' : '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'}
          className="sr-only"
          data-testid="image-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) {
              lastFile.current = f;
              void process(f);
            }
          }}
        />
      </label>
      {activity.mode === 'cartoon' && (
        <div className="cartoon-controls">
          <label>
            Colour levels: {levels}
            <input type="range" min={2} max={8} value={levels} onChange={(e) => setLevels(Number(e.target.value))} />
          </label>
          <label>
            Outline strength: {edge}
            <input type="range" min={40} max={200} step={10} value={200 + 40 - edge} onChange={(e) => setEdge(200 + 40 - Number(e.target.value))} />
          </label>
          <button type="button" className="btn small" disabled={!lastFile.current || busy} onClick={() => lastFile.current && void process(lastFile.current)}>
            Apply again
          </button>
        </div>
      )}
      {busy && <p role="status">Working…</p>}
      {error && (
        <p role="alert" className="py-notice error">
          {error}
        </p>
      )}
      {before && after && (
        <div className="image-compare" data-testid="image-result" data-name={after.name} data-type={after.blob.type}>
          <figure>
            <img src={before} alt="Original picture (unchanged)" />
            <figcaption>Before (original, unchanged)</figcaption>
          </figure>
          <figure>
            <img src={after.url} alt={activity.mode === 'convert' ? 'Converted PNG picture' : 'Cartoon-style picture'} />
            <figcaption>
              After: {after.name} ({after.size})
            </figcaption>
          </figure>
          <button type="button" className="btn primary" onClick={() => downloadBlob(after.name, after.blob)}>
            ⬇ Download {after.name}
          </button>
        </div>
      )}
      <p className="hint">Pictures made: {made}. Try at least two different photos.</p>
    </ActivityShell>
  );
}

// ---------------- Duplicate file finder ----------------
export function DuplicateFinder({ activity, storageKey, onStatusChange }: ActivityProps<DuplicateFinderActivity>) {
  const [runs, setRuns] = usePersistentState<number>(storageKey, 0);
  const [report, setReport] = useState<DuplicateReport | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useReportStatus(runs >= 1 && report ? 'complete' : runs ? 'in-progress' : 'not-started', onStatusChange);
  const folderSupported = useMemo(() => typeof document !== 'undefined' && 'webkitdirectory' in document.createElement('input'), []);
  const scan = async (list: FileList | null) => {
    if (!list || !list.length) return;
    setError(null);
    setReport(null);
    try {
      const r = await findDuplicates(Array.from(list), (d, t) => setProgress(`Checking file contents… ${d} of ${t}`));
      setReport(r);
      setRuns((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProgress(null);
    }
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={report ? <button type="button" className="btn small" onClick={() => downloadText('duplicate-report.txt', reportText(report))}>⬇ Download report</button> : undefined}
    >
      <p className="note">Finds files with exactly the same contents using SHA-256 fingerprints, in this browser. It never deletes, moves or changes your files, and nothing is uploaded.</p>
      <div className="dup-pick">
        <label className="btn primary file-pick">
          📂 Choose files
          <input type="file" multiple className="sr-only" data-testid="dup-input" onChange={(e) => void scan(e.target.files).finally(() => (e.target.value = ''))} />
        </label>
        {folderSupported && (
          <label className="btn file-pick">
            📁 Choose a folder
            {/* webkitdirectory is not in React's types; set it as a plain attribute */}
            <input type="file" multiple className="sr-only" {...{ webkitdirectory: '' }} onChange={(e) => void scan(e.target.files).finally(() => (e.target.value = ''))} />
          </label>
        )}
      </div>
      {progress && <p role="status">{progress}</p>}
      {error && <p role="alert">{error}</p>}
      {report && (
        <div className="dup-report" data-testid="dup-report" data-groups={report.groups.length}>
          <p>
            Checked <strong>{report.scanned}</strong> files ({formatBytes(report.totalBytes)}). Found <strong>{report.groups.length}</strong> group{report.groups.length === 1 ? '' : 's'} of duplicates
            {report.groups.length ? `, using ${formatBytes(report.wastedBytes)} for extra copies` : ''}.
          </p>
          {report.groups.map((g, i) => (
            <div key={g.hash} className="dup-group">
              <h5>
                Group {i + 1}: {g.files.length} identical files, {formatBytes(g.size)} each
              </h5>
              <ul>
                {g.files.map((f) => (
                  <li key={f.path}>{f.path}</li>
                ))}
              </ul>
              <p className="small">
                Fingerprint (SHA-256): <code>{g.hash.slice(0, 16)}…</code>
              </p>
            </div>
          ))}
          {report.skipped.length > 0 && (
            <details>
              <summary>{report.skipped.length} file(s) not checked</summary>
              <ul>
                {report.skipped.map((s) => (
                  <li key={s.name}>
                    {s.name}: {s.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p className="hint">Decide yourself (with an adult) which copies to delete in your computer’s file manager. This tool will not delete anything.</p>
        </div>
      )}
    </ActivityShell>
  );
}
