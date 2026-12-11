/**
 * Engineering and project tools: problem statement, idea organiser, wireframe,
 * checklist, feedback log, task board and planner. Notes are saved in this
 * browser and can be downloaded as a text file.
 */
import { useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { downloadText } from '../utils/download';
import { ActivityShell, Feedback, useReportStatus } from './common';
import type {
  ActivityProps,
  ChecklistActivity,
  FeedbackActivity,
  IdeaOrganiserActivity,
  PlannerActivity,
  ProblemStatementActivity,
  TaskBoardActivity,
  WireframeActivity,
} from './types';

function DownloadNotes({ title, text }: { title: string; text: () => string }) {
  return (
    <button type="button" className="btn small" onClick={() => downloadText(`${title}.txt`, `${title}\n${'='.repeat(title.length)}\n\n${text()}\n`)}>
      ⬇ Download as text
    </button>
  );
}

// ---------------- Planner ----------------
export function Planner({ activity, storageKey, onStatusChange }: ActivityProps<PlannerActivity>) {
  const [vals, setVals] = usePersistentState<string[]>(storageKey, () => activity.fields.map(() => ''));
  const filled = vals.filter((v) => v.trim().length > 1).length;
  useReportStatus(filled === activity.fields.length ? 'complete' : filled ? 'in-progress' : 'not-started', onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<DownloadNotes title={activity.title} text={() => activity.fields.map((f, i) => `${f.label}:\n${vals[i] || '-'}\n`).join('\n')} />}
    >
      <div className="planner">
        {activity.fields.map((f, i) => (
          <label key={f.label} className="planner-field">
            <span>{f.label}</span>
            {f.long ? (
              <textarea rows={3} placeholder={f.hint} value={vals[i] ?? ''} onChange={(e) => setVals((p) => p.map((v, j) => (j === i ? e.target.value : v)))} maxLength={2000} />
            ) : (
              <input type="text" placeholder={f.hint} value={vals[i] ?? ''} onChange={(e) => setVals((p) => p.map((v, j) => (j === i ? e.target.value : v)))} maxLength={300} />
            )}
          </label>
        ))}
      </div>
      <p className="hint">
        {filled}/{activity.fields.length} parts filled in. Notes are saved in this browser only. Do not write personal information such as your full name or address.
      </p>
    </ActivityShell>
  );
}

// ---------------- Problem statement ----------------
export function ProblemStatement({ activity, storageKey, onStatusChange }: ActivityProps<ProblemStatementActivity>) {
  const [v, setV] = usePersistentState(storageKey, { user: '', need: '', insight: '', hmw: '' });
  const complete = !!(v.user.trim() && v.need.trim() && v.insight.trim());
  useReportStatus(complete ? 'complete' : v.user || v.need || v.insight ? 'in-progress' : 'not-started', onStatusChange);
  const statement = `${v.user || '[User]'} need${/s$/i.test(v.user.trim()) ? '' : 's'} ${v.need || '[need]'} because ${v.insight || '[insight]'}.`;
  const hmw = v.hmw || (v.need ? `How might we help ${v.user || 'them'} ${v.need.replace(/^(a way to|to)\s+/i, '')}?` : 'How might we …?');
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<DownloadNotes title={activity.title} text={() => `Problem statement:\n${statement}\n\nHow Might We:\n${hmw}`} />}
    >
      {activity.examples && (
        <details className="examples">
          <summary>See examples</summary>
          <ul>
            {activity.examples.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="planner">
        <label className="planner-field">
          <span>User (who has the problem?)</span>
          <input type="text" placeholder="e.g. Students in Class 4" value={v.user} onChange={(e) => setV((p) => ({ ...p, user: e.target.value }))} maxLength={200} />
        </label>
        <label className="planner-field">
          <span>Need (what do they need?)</span>
          <input type="text" placeholder="e.g. a way to remember library day" value={v.need} onChange={(e) => setV((p) => ({ ...p, need: e.target.value }))} maxLength={300} />
        </label>
        <label className="planner-field">
          <span>Insight (why? what did you observe?)</span>
          <input type="text" placeholder="e.g. they often forget their books" value={v.insight} onChange={(e) => setV((p) => ({ ...p, insight: e.target.value }))} maxLength={300} />
        </label>
        <label className="planner-field">
          <span>Your own How Might We question (optional)</span>
          <input type="text" placeholder={hmw} value={v.hmw} onChange={(e) => setV((p) => ({ ...p, hmw: e.target.value }))} maxLength={300} />
        </label>
      </div>
      <div className="statement-card" aria-live="polite">
        <p>
          <strong>Problem statement:</strong> {statement}
        </p>
        <p>
          <strong>How Might We:</strong> {hmw}
        </p>
      </div>
      {complete && <Feedback kind="good">Your problem statement is ready. Check it is not too broad and does not already name the solution.</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Idea organiser ----------------
interface Idea { text: string; scores: number[] }
export function IdeaOrganiser({ activity, storageKey, onStatusChange }: ActivityProps<IdeaOrganiserActivity>) {
  const [ideas, setIdeas] = usePersistentState<Idea[]>(storageKey, []);
  const [draft, setDraft] = useState('');
  const scored = ideas.filter((i) => i.scores.every((s) => s > 0)).length;
  const complete = ideas.length >= activity.minIdeas && scored >= Math.min(3, ideas.length);
  useReportStatus(complete ? 'complete' : ideas.length ? 'in-progress' : 'not-started', onStatusChange);
  const total = (i: Idea) => i.scores.reduce((a, b) => a + b, 0);
  const best = ideas.length ? ideas.reduce((a, b) => (total(b) > total(a) ? b : a)) : null;
  const add = () => {
    const t = draft.trim();
    if (!t) return;
    setIdeas((p) => [...p, { text: t.slice(0, 200), scores: activity.criteria.map(() => 0) }]);
    setDraft('');
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<DownloadNotes title={activity.title} text={() => ideas.map((i) => `- ${i.text} (${activity.criteria.map((c, k) => `${c}: ${i.scores[k]}`).join(', ')}; total ${total(i)})`).join('\n')} />}
    >
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label className="sr-only" htmlFor={`${storageKey}-idea`}>
          New idea
        </label>
        <input id={`${storageKey}-idea`} type="text" value={draft} placeholder="Type an idea and press Add" onChange={(e) => setDraft(e.target.value)} maxLength={200} />
        <button type="submit" className="btn primary">
          Add idea
        </button>
      </form>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Idea</th>
            {activity.criteria.map((c) => (
              <th key={c} scope="col">
                {c} (1–3)
              </th>
            ))}
            <th scope="col">Total</th>
            <th scope="col">
              <span className="sr-only">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea, i) => (
            <tr key={i} className={best === idea && total(idea) > 0 ? 'best' : ''}>
              <th scope="row">{idea.text}</th>
              {activity.criteria.map((c, k) => (
                <td key={c}>
                  <select aria-label={`${c} score for ${idea.text}`} value={idea.scores[k]} onChange={(e) => setIdeas((p) => p.map((x, j) => (j === i ? { ...x, scores: x.scores.map((s, m) => (m === k ? Number(e.target.value) : s)) } : x)))}>
                    <option value={0}>–</option>
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </td>
              ))}
              <td>{total(idea)}</td>
              <td>
                <button type="button" className="btn small" aria-label={`Remove ${idea.text}`} onClick={() => setIdeas((p) => p.filter((_, j) => j !== i))}>
                  ✕
                </button>
              </td>
            </tr>
          ))}
          {!ideas.length && (
            <tr>
              <td colSpan={activity.criteria.length + 3}>No ideas yet. Go wild: every idea counts in a brainstorm!</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="hint">
        Ideas: {ideas.length}/{activity.minIdeas}. {best && total(best) > 0 ? `Top idea so far: "${best.text}".` : ''}
      </p>
    </ActivityShell>
  );
}

// ---------------- Wireframe ----------------
interface Placed { part: string; x: number; y: number }
export function Wireframe({ activity, storageKey, onStatusChange }: ActivityProps<WireframeActivity>) {
  const [placed, setPlaced] = usePersistentState<Placed[]>(storageKey, []);
  const [sel, setSel] = useState<number | null>(null);
  useReportStatus(placed.length >= activity.minParts ? 'complete' : placed.length ? 'in-progress' : 'not-started', onStatusChange);
  const move = (i: number, dx: number, dy: number) => setPlaced((p) => p.map((q, j) => (j === i ? { ...q, x: Math.max(0, Math.min(80, q.x + dx)), y: Math.max(0, Math.min(88, q.y + dy)) } : q)));
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <DownloadNotes title={activity.title} text={() => placed.map((p) => `${p.part} at (${p.x}%, ${p.y}%)`).join('\n')} />
          <button type="button" className="btn small" onClick={() => setPlaced([])}>
            Clear screen
          </button>
        </>
      }
    >
      <div className="wireframe-layout">
        <div className="parts" role="group" aria-label="Add a part">
          {activity.parts.map((p) => (
            <button key={p} type="button" className="btn small" onClick={() => { setPlaced((x) => [...x, { part: p, x: 10 + ((x.length * 12) % 60), y: 8 + ((x.length * 14) % 70) }]); setSel(placed.length); }}>
              + {p}
            </button>
          ))}
        </div>
        <div
          className="wire-screen"
          aria-label="Screen wireframe"
          onKeyDown={(e) => {
            if (sel === null) return;
            const step = e.shiftKey ? 10 : 2;
            if (e.key === 'ArrowLeft') move(sel, -step, 0);
            else if (e.key === 'ArrowRight') move(sel, step, 0);
            else if (e.key === 'ArrowUp') move(sel, 0, -step);
            else if (e.key === 'ArrowDown') move(sel, 0, step);
            else if (e.key === 'Delete' || e.key === 'Backspace') { setPlaced((p) => p.filter((_, j) => j !== sel)); setSel(null); }
            else return;
            e.preventDefault();
          }}
          onPointerMove={(e) => {
            if (sel === null || e.buttons !== 1) return;
            const r = e.currentTarget.getBoundingClientRect();
            const x = Math.round(((e.clientX - r.left) / r.width) * 100 - 10);
            const y = Math.round(((e.clientY - r.top) / r.height) * 100 - 5);
            setPlaced((p) => p.map((q, j) => (j === sel ? { ...q, x: Math.max(0, Math.min(80, x)), y: Math.max(0, Math.min(88, y)) } : q)));
          }}
        >
          {placed.map((p, i) => (
            <button key={i} type="button" className={`wire-box ${sel === i ? 'selected' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onPointerDown={() => setSel(i)} onFocus={() => setSel(i)} aria-label={`${p.part}. Use arrow keys to move, Delete to remove.`}>
              {p.part}
            </button>
          ))}
          {!placed.length && <p className="wire-empty">Add parts from the list. Drag them, or select one and use the arrow keys.</p>}
        </div>
      </div>
      <p className="hint">
        Parts on screen: {placed.length} (at least {activity.minParts}).
      </p>
    </ActivityShell>
  );
}

// ---------------- Checklist ----------------
export function Checklist({ activity, storageKey, onStatusChange }: ActivityProps<ChecklistActivity>) {
  const [ticks, setTicks] = usePersistentState<boolean[]>(storageKey, () => activity.items.map(() => false));
  const n = ticks.filter(Boolean).length;
  useReportStatus(n === activity.items.length ? 'complete' : n ? 'in-progress' : 'not-started', onStatusChange);
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt}>
      <ul className="checklist">
        {activity.items.map((it, i) => (
          <li key={it}>
            <label>
              <input type="checkbox" checked={!!ticks[i]} onChange={() => setTicks((p) => p.map((v, j) => (j === i ? !v : v)))} /> {it}
            </label>
          </li>
        ))}
      </ul>
      <progress max={activity.items.length} value={n} aria-label="Checklist progress" /> {n}/{activity.items.length}
      {n === activity.items.length && <Feedback kind="good">Everything checked!</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Feedback log ----------------
interface FeedbackEntry { who: string; note: string; level: 'critical' | 'high' | 'later' | 'positive' }
export function FeedbackLog({ activity, storageKey, onStatusChange }: ActivityProps<FeedbackActivity>) {
  const [rows, setRows] = usePersistentState<FeedbackEntry[]>(storageKey, []);
  const [d, setD] = useState<FeedbackEntry>({ who: '', note: '', level: 'high' });
  useReportStatus(rows.length >= 2 ? 'complete' : rows.length ? 'in-progress' : 'not-started', onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<DownloadNotes title={activity.title} text={() => rows.map((r) => `[${r.level}] ${r.who || 'Tester'}: ${r.note}`).join('\n')} />}
    >
      {activity.sampleFeedback && (
        <details className="examples">
          <summary>Example entries</summary>
          <ul>
            {activity.sampleFeedback.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      )}
      <form
        className="feedback-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!d.note.trim()) return;
          setRows((p) => [...p, { ...d, note: d.note.trim().slice(0, 500), who: d.who.trim().slice(0, 40) }]);
          setD({ who: '', note: '', level: 'high' });
        }}
      >
        <label>
          Who (first name or "Tester 1")
          <input type="text" value={d.who} onChange={(e) => setD({ ...d, who: e.target.value })} maxLength={40} />
        </label>
        <label>
          What happened or what they said
          <input type="text" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} maxLength={500} />
        </label>
        <label>
          Importance
          <select value={d.level} onChange={(e) => setD({ ...d, level: e.target.value as FeedbackEntry['level'] })}>
            <option value="critical">Critical (breaks it)</option>
            <option value="high">High (confusing)</option>
            <option value="later">Later (nice idea)</option>
            <option value="positive">Positive (keep it!)</option>
          </select>
        </label>
        <button type="submit" className="btn primary">
          Add to log
        </button>
      </form>
      <ul className="feedback-list">
        {rows
          .map((r, i) => ({ r, i }))
          .sort((a, b) => ['critical', 'high', 'later', 'positive'].indexOf(a.r.level) - ['critical', 'high', 'later', 'positive'].indexOf(b.r.level))
          .map(({ r, i }) => (
            <li key={i} className={`fb-${r.level}`}>
              <span className="badge">{r.level}</span> <strong>{r.who || 'Tester'}:</strong> {r.note}{' '}
              <button type="button" className="btn small" aria-label="Remove entry" onClick={() => setRows((p) => p.filter((_, j) => j !== i))}>
                ✕
              </button>
            </li>
          ))}
      </ul>
      <p className="hint">Entries: {rows.length}. The log is sorted with the most important first.</p>
    </ActivityShell>
  );
}

// ---------------- Task board ----------------
type Col = 'todo' | 'doing' | 'done';
interface Task { text: string; col: Col }
const COLS: [Col, string][] = [['todo', 'To do'], ['doing', 'Doing'], ['done', 'Done']];
export function TaskBoard({ activity, storageKey, onStatusChange }: ActivityProps<TaskBoardActivity>) {
  const [tasks, setTasks] = usePersistentState<Task[]>(storageKey, () => activity.starterTasks.map((t) => ({ text: t, col: 'todo' as Col })));
  const [draft, setDraft] = useState('');
  const done = tasks.filter((t) => t.col === 'done').length;
  useReportStatus(tasks.length > 0 && done === tasks.length ? 'complete' : done || tasks.some((t) => t.col === 'doing') ? 'in-progress' : 'not-started', onStatusChange);
  const moveTo = (i: number, col: Col) => setTasks((p) => p.map((t, j) => (j === i ? { ...t, col } : t)));
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<DownloadNotes title={activity.title} text={() => COLS.map(([c, l]) => `${l}:\n${tasks.filter((t) => t.col === c).map((t) => `- ${t.text}`).join('\n') || '-'}`).join('\n\n')} />}
    >
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) setTasks((p) => [...p, { text: draft.trim().slice(0, 120), col: 'todo' }]);
          setDraft('');
        }}
      >
        <label className="sr-only" htmlFor={`${storageKey}-task`}>
          New task
        </label>
        <input id={`${storageKey}-task`} type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New task" maxLength={120} />
        <button type="submit" className="btn primary">
          Add task
        </button>
      </form>
      <div className="board">
        {COLS.map(([c, label]) => (
          <section key={c} className={`board-col col-${c}`} aria-label={label}>
            <h5>
              {label} ({tasks.filter((t) => t.col === c).length})
            </h5>
            <ul>
              {tasks.map((t, i) =>
                t.col === c ? (
                  <li key={i} className="task-card">
                    <span>{t.text}</span>
                    <span className="task-buttons">
                      {c !== 'todo' && (
                        <button type="button" className="btn small" aria-label={`Move "${t.text}" back`} onClick={() => moveTo(i, c === 'done' ? 'doing' : 'todo')}>
                          ◀
                        </button>
                      )}
                      {c !== 'done' && (
                        <button type="button" className="btn small" aria-label={`Move "${t.text}" forward`} onClick={() => moveTo(i, c === 'todo' ? 'doing' : 'done')}>
                          ▶
                        </button>
                      )}
                      <button type="button" className="btn small" aria-label={`Delete "${t.text}"`} onClick={() => setTasks((p) => p.filter((_, j) => j !== i))}>
                        ✕
                      </button>
                    </span>
                  </li>
                ) : null,
              )}
            </ul>
          </section>
        ))}
      </div>
      {tasks.filter((t) => t.col === 'doing').length > 1 && <Feedback kind="info">Tip: keep only one task in Doing at a time.</Feedback>}
    </ActivityShell>
  );
}
