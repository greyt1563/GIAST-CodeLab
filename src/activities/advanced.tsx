/**
 * Advanced Program (ages 13–14) activities:
 *  - Capstone planner: one plan shared by Weeks 91–96, saved in this browser, exportable.
 *  - Threshold lab: confusion matrix, precision and recall on labelled sample data.
 *  - k-NN lab: real k-nearest-neighbours on a small labelled sample dataset.
 *  - Line fit: fit y = m·x + b by hand and compare with least squares.
 * All data is small sample data written for practice; nothing is a real AI service.
 */
import { useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { usePersistentState } from '../hooks/usePersistentState';
import { downloadText } from '../utils/download';
import { ActivityShell, Feedback, useReportStatus } from './common';
import { confusion, knn, leastSquares, mse } from './ml';
import type { ActivityProps, CapstonePlannerActivity, CapstoneSection, KnnLabActivity, LineFitActivity, ThresholdLabActivity } from './types';

/* ======================= Capstone planner ======================= */

/** One shared, versioned key: the plan is the same on every capstone week. */
export const CAPSTONE_KEY = 'advanced/capstone-planner:v1';
export const CAPSTONE_FORMAT = 'giast-capstone-plan';
const MAX_SECTION = 5000;

export const CAPSTONE_SECTIONS: { id: CapstoneSection; label: string; hint: string }[] = [
  { id: 'problem', label: 'Problem statement', hint: 'What problem does your project solve? Why does it matter?' },
  { id: 'users', label: 'Target users', hint: 'Who will use it? What do they need? (No real names or personal details.)' },
  { id: 'requirements', label: 'Requirements', hint: 'Must-have features, nice-to-have features, and what is out of scope.' },
  { id: 'design', label: 'Design and plan', hint: 'Screens or user flow, data you store, the tools you use (Python Lab, Web Lab), and how the parts connect.' },
  { id: 'milestones', label: 'Build milestones', hint: 'Small steps with a week for each, e.g. “Week 92: data model and main screen”.' },
  { id: 'testing', label: 'Testing checklist', hint: 'What you will test (normal, edge and wrong inputs) and the results.' },
  { id: 'improvements', label: 'Improvement notes', hint: 'Feedback you received and what you changed because of it.' },
  { id: 'presentation', label: 'Presentation outline', hint: 'Problem → demo → how it works → what you learned → next steps.' },
  { id: 'reflection', label: 'Final reflection', hint: 'What went well, what was hard, what you would do differently.' },
];

export type CapstonePlan = Partial<Record<CapstoneSection, string>>;

/** Keep only known sections with string values (protects against corrupt or edited data). */
export function sanitizePlan(raw: unknown): CapstonePlan {
  const out: CapstonePlan = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const s of CAPSTONE_SECTIONS) {
    const v = (raw as Record<string, unknown>)[s.id];
    if (typeof v === 'string') out[s.id] = v.slice(0, MAX_SECTION);
  }
  return out;
}

export function planToMarkdown(plan: CapstonePlan): string {
  return ['# My capstone project plan', '', ...CAPSTONE_SECTIONS.flatMap((s) => [`## ${s.label}`, '', plan[s.id]?.trim() || '_Not written yet._', ''])].join('\n');
}

export function planToJson(plan: CapstonePlan, now = new Date()): string {
  return JSON.stringify({ format: CAPSTONE_FORMAT, version: 1, exportedAt: now.toISOString(), sections: sanitizePlan(plan) }, null, 2);
}

/** Parse an exported plan. Throws a friendly error for anything else. */
export function parsePlanJson(text: string): CapstonePlan {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const d = data as { format?: unknown; version?: unknown; sections?: unknown };
  if (!d || d.format !== CAPSTONE_FORMAT) throw new Error('That file is not a GIAST capstone plan.');
  if (d.version !== 1) throw new Error('That plan was made by a newer version of CodeLab.');
  return sanitizePlan(d.sections);
}

const filled = (v?: string) => (v?.trim().length ?? 0) >= 20;

export function CapstonePlanner({ activity, onStatusChange }: ActivityProps<CapstonePlannerActivity>) {
  const [raw, setRaw] = usePersistentState<unknown>(CAPSTONE_KEY, {});
  const plan = useMemo(() => sanitizePlan(raw), [raw]);
  const fileInput = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<CapstonePlan | null>(null);
  const [msg, setMsg] = useState<{ kind: 'good' | 'bad'; text: string } | null>(null);
  const done = activity.focus.filter((f) => filled(plan[f])).length;
  useReportStatus(done === activity.focus.length ? 'complete' : CAPSTONE_SECTIONS.some((s) => plan[s.id]?.trim()) ? 'in-progress' : 'not-started', onStatusChange);
  const set = (id: CapstoneSection, v: string) => setRaw((p: unknown) => ({ ...sanitizePlan(p), [id]: v.slice(0, MAX_SECTION) }));

  const importFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 200 * 1024) return setMsg({ kind: 'bad', text: 'That file is too large to be a capstone plan.' });
    try {
      setIncoming(parsePlanJson(await f.text()));
    } catch (e) {
      setMsg({ kind: 'bad', text: (e as Error).message });
    }
  };

  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      className="capstone-planner"
      actions={
        <>
          <button type="button" className="btn small" onClick={() => downloadText('capstone-plan.md', planToMarkdown(plan))}>
            ⬇ Download as Markdown
          </button>
          <button type="button" className="btn small" onClick={() => downloadText('capstone-plan.json', planToJson(plan))}>
            ⬇ Export (.json)
          </button>
          <button type="button" className="btn small" onClick={() => fileInput.current?.click()}>
            Import .json…
          </button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={(e) => void importFile(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
        </>
      }
    >
      <p className="hint">
        This is <strong>one plan for the whole capstone</strong> (Weeks 91–96): what you write here appears on every capstone week. It is saved only in this browser, so export it regularly. Do
        not write personal information such as full names, addresses or phone numbers.
      </p>
      <div className="planner">
        {CAPSTONE_SECTIONS.map((s) => {
          const focus = activity.focus.includes(s.id);
          return (
            <label key={s.id} className={`planner-field${focus ? ' focus' : ''}`}>
              <span>
                {s.label} {focus && <em className="badge">This week</em>} {focus && filled(plan[s.id]) && <span aria-label="done">✅</span>}
              </span>
              <textarea rows={focus ? 5 : 3} placeholder={s.hint} value={plan[s.id] ?? ''} onChange={(e) => set(s.id, e.target.value)} maxLength={MAX_SECTION} />
            </label>
          );
        })}
      </div>
      <p className="hint">
        This week: {done}/{activity.focus.length} focus sections written (at least a couple of sentences each).
      </p>
      {msg && <Feedback kind={msg.kind}>{msg.text}</Feedback>}
      <ConfirmDialog
        open={!!incoming}
        title="Replace your plan?"
        message="The imported plan replaces what is written here now. Export your current plan first if you want to keep it."
        confirmLabel="Replace plan"
        danger
        onConfirm={() => {
          setRaw(incoming ?? {});
          setIncoming(null);
          setMsg({ kind: 'good', text: 'Plan imported.' });
        }}
        onCancel={() => setIncoming(null)}
      />
    </ActivityShell>
  );
}

/* ======================= Threshold lab ======================= */

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function ThresholdLab({ activity, storageKey, onStatusChange }: ActivityProps<ThresholdLabActivity>) {
  const [state, setState] = usePersistentState<{ t: number; met: boolean }>(storageKey, { t: 50, met: false });
  const t = typeof state?.t === 'number' && state.t >= 0 && state.t <= 100 ? state.t : 50;
  const c = confusion(activity.items, t / 100);
  const meets = (activity.goal.precision === undefined || c.precision >= activity.goal.precision) && (activity.goal.recall === undefined || c.recall >= activity.goal.recall);
  const met = !!state?.met || meets;
  useReportStatus(met ? 'complete' : t !== 50 ? 'in-progress' : 'not-started', onStatusChange);
  const goalText = [activity.goal.precision !== undefined && `precision of at least ${pct(activity.goal.precision)}`, activity.goal.recall !== undefined && `recall of at least ${pct(activity.goal.recall)}`]
    .filter(Boolean)
    .join(' and ');
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="threshold-lab">
      <p className="hint">Sample data made up for practice: each item has a score from a pretend model and its true answer.</p>
      <label className="threshold-slider">
        <span>
          Threshold: <strong>{(t / 100).toFixed(2)}</strong> (score ≥ threshold → “{activity.positive}”)
        </span>
        <input type="range" min={0} max={100} step={1} value={t} onChange={(e) => setState({ t: Number(e.target.value), met: met || false })} />
      </label>
      <table className="data-table confusion">
        <caption>Confusion matrix</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Predicted {activity.positive}</th>
            <th scope="col">Predicted {activity.negative}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Really {activity.positive}</th>
            <td>True positive: {c.tp}</td>
            <td>False negative: {c.fn}</td>
          </tr>
          <tr>
            <th scope="row">Really {activity.negative}</th>
            <td>False positive: {c.fp}</td>
            <td>True negative: {c.tn}</td>
          </tr>
        </tbody>
      </table>
      <ul className="facts" aria-label="Scores">
        <li>Accuracy {pct(c.accuracy)}</li>
        <li>Precision {pct(c.precision)}</li>
        <li>Recall {pct(c.recall)}</li>
      </ul>
      <details>
        <summary>See every item</summary>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Score</th>
              <th scope="col">Truth</th>
              <th scope="col">Prediction</th>
            </tr>
          </thead>
          <tbody>
            {activity.items.map((it) => {
              const p = it.score >= t / 100;
              return (
                <tr key={it.name}>
                  <td>{it.name}</td>
                  <td>{it.score.toFixed(2)}</td>
                  <td>{it.actual ? activity.positive : activity.negative}</td>
                  <td>
                    {p ? activity.positive : activity.negative} {p === it.actual ? '✔' : '✘'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
      {meets ? (
        <Feedback kind="good">Goal met: this threshold gives {goalText}. Notice what happens to the other score when you move it further.</Feedback>
      ) : (
        <Feedback kind="info">Goal: find a threshold with {goalText}.</Feedback>
      )}
    </ActivityShell>
  );
}

/* ======================= k-NN lab ======================= */

const SHAPES = ['circle', 'square', 'triangle'] as const;
const COLOURS = ['#1f6feb', '#d1495b', '#2e8540'];

function Marker({ x, y, i, r = 6, hollow }: { x: number; y: number; i: number; r?: number; hollow?: boolean }) {
  const fill = hollow ? 'none' : COLOURS[i % 3];
  const stroke = COLOURS[i % 3];
  const shape = SHAPES[i % 3];
  if (shape === 'square') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={fill} stroke={stroke} strokeWidth={2} />;
  if (shape === 'triangle') return <polygon points={`${x},${y - r - 1} ${x - r - 1},${y + r} ${x + r + 1},${y + r}`} fill={fill} stroke={stroke} strokeWidth={2} />;
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={2} />;
}

const W = 360, H = 260, PAD = 34;

export function KnnLab({ activity, storageKey, onStatusChange }: ActivityProps<KnnLabActivity>) {
  const labels = useMemo(() => Array.from(new Set(activity.points.map((p) => p.label))), [activity.points]);
  const [answers, setAnswers] = usePersistentState<Record<string, string>>(storageKey, {});
  const [probe, setProbe] = useState<{ x: number; y: number }>(() => ({ x: activity.xMax / 2, y: activity.yMax / 2 }));
  const [k, setK] = useState(3);
  const sx = (x: number) => PAD + (x / activity.xMax) * (W - PAD - 10);
  const sy = (y: number) => H - PAD - (y / activity.yMax) * (H - PAD - 10);
  const result = knn(activity.points, probe, k);
  const correct = activity.tasks.filter((tk, i) => answers?.[i] === knn(activity.points, tk, tk.k).label).length;
  const answered = activity.tasks.filter((_, i) => typeof answers?.[i] === 'string').length;
  useReportStatus(correct === activity.tasks.length ? 'complete' : answered ? 'in-progress' : 'not-started', onStatusChange);

  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const py = ((e.clientY - box.top) / box.height) * H;
    const x = Math.min(activity.xMax, Math.max(0, ((px - PAD) / (W - PAD - 10)) * activity.xMax));
    const y = Math.min(activity.yMax, Math.max(0, ((H - PAD - py) / (H - PAD - 10)) * activity.yMax));
    setProbe({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  };

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="knn-lab">
      <p className="hint">Sample data made up for practice. Click the chart (or type numbers) to place the new point; the model finds its k nearest neighbours and they vote.</p>
      <div className="knn-grid">
        <svg viewBox={`0 0 ${W} ${H}`} className="knn-plot" role="img" aria-label={`Scatter plot of ${activity.points.length} labelled points. New point at ${probe.x}, ${probe.y} is predicted ${result.label}.`} onClick={click}>
          <line x1={PAD} y1={H - PAD} x2={W - 10} y2={H - PAD} stroke="#4a5468" />
          <line x1={PAD} y1={10} x2={PAD} y2={H - PAD} stroke="#4a5468" />
          <text x={(W + PAD) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#1d2433">
            {activity.xLabel}
          </text>
          <text x={12} y={(H - PAD) / 2} textAnchor="middle" fontSize="12" fill="#1d2433" transform={`rotate(-90 12 ${(H - PAD) / 2})`}>
            {activity.yLabel}
          </text>
          {result.neighbours.map((n) => (
            <line key={`l${n.index}`} x1={sx(probe.x)} y1={sy(probe.y)} x2={sx(activity.points[n.index].x)} y2={sy(activity.points[n.index].y)} stroke="#9aa6bb" strokeDasharray="4 3" />
          ))}
          {activity.points.map((p, i) => (
            <Marker key={i} x={sx(p.x)} y={sy(p.y)} i={labels.indexOf(p.label)} />
          ))}
          <Marker x={sx(probe.x)} y={sy(probe.y)} i={labels.indexOf(result.label)} r={9} hollow />
          <text x={sx(probe.x) + 12} y={sy(probe.y) - 10} fontSize="12" fontWeight="700" fill="#1d2433">
            ? → {result.label}
          </text>
        </svg>
        <div>
          <ul className="knn-legend">
            {labels.map((l, i) => (
              <li key={l}>
                <svg width="18" height="18" aria-hidden="true">
                  <Marker x={9} y={9} i={i} r={6} />
                </svg>{' '}
                {l}
              </li>
            ))}
          </ul>
          <div className="knn-controls">
            <label>
              {activity.xLabel}{' '}
              <input type="number" min={0} max={activity.xMax} step={0.5} value={probe.x} onChange={(e) => setProbe((p) => ({ ...p, x: Number(e.target.value) || 0 }))} />
            </label>
            <label>
              {activity.yLabel}{' '}
              <input type="number" min={0} max={activity.yMax} step={0.5} value={probe.y} onChange={(e) => setProbe((p) => ({ ...p, y: Number(e.target.value) || 0 }))} />
            </label>
            <label>
              k{' '}
              <select value={k} onChange={(e) => setK(Number(e.target.value))}>
                {[1, 3, 5, 7].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            Votes: {Object.entries(result.votes).map(([l, v]) => `${l} ${v}`).join(', ')} → prediction <strong>{result.label}</strong>
          </p>
        </div>
      </div>
      <h4>Predict before you check</h4>
      <ol className="knn-tasks">
        {activity.tasks.map((tk, i) => {
          const truth = knn(activity.points, tk, tk.k).label;
          const a = answers?.[i];
          return (
            <li key={i}>
              New point ({tk.x}, {tk.y}) with k = {tk.k}:{' '}
              {labels.map((l) => (
                <button key={l} type="button" className="btn small" aria-pressed={a === l} onClick={() => setAnswers((p) => ({ ...(p ?? {}), [i]: l }))}>
                  {l}
                </button>
              ))}{' '}
              {a && (a === truth ? <span className="ok">✅ Correct</span> : <span className="bad">🔎 Not quite: place the point there and look at its {tk.k} nearest neighbours.</span>)}
            </li>
          );
        })}
      </ol>
      {correct === activity.tasks.length && <Feedback kind="good">All predictions match k-NN. You can explain how the model decides.</Feedback>}
    </ActivityShell>
  );
}

/* ======================= Line fit ======================= */

export function LineFit({ activity, storageKey, onStatusChange }: ActivityProps<LineFitActivity>) {
  const best = useMemo(() => leastSquares(activity.points), [activity.points]);
  const bestErr = mse(activity.points, best.m, best.b);
  const [v, setV] = usePersistentState<{ m: number; b: number; met?: boolean }>(storageKey, { m: 0, b: activity.yMax / 2 });
  const m = typeof v?.m === 'number' ? v.m : 0;
  const b = typeof v?.b === 'number' ? v.b : activity.yMax / 2;
  const err = mse(activity.points, m, b);
  const good = err <= bestErr * activity.tolerance + 1e-9;
  const met = !!v?.met || good;
  const [reveal, setReveal] = useState(false);
  useReportStatus(met ? 'complete' : m !== 0 || b !== activity.yMax / 2 ? 'in-progress' : 'not-started', onStatusChange);
  const sx = (x: number) => PAD + (x / activity.xMax) * (W - PAD - 10);
  const sy = (y: number) => H - PAD - (y / activity.yMax) * (H - PAD - 10);
  const mMax = Math.max(1, Math.ceil(Math.abs(best.m) * 2));
  const update = (patch: Partial<{ m: number; b: number }>) => {
    const nm = patch.m ?? m;
    const nb = patch.b ?? b;
    setV({ m: nm, b: nb, met: met || mse(activity.points, nm, nb) <= bestErr * activity.tolerance + 1e-9 });
  };
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="line-fit">
      <p className="hint">Sample data made up for practice. Move the sliders until the line follows the points. The error is the mean squared error (smaller is better).</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="knn-plot" role="img" aria-label={`Scatter plot with your line y = ${m.toFixed(2)}x + ${b.toFixed(1)}`}>
        <line x1={PAD} y1={H - PAD} x2={W - 10} y2={H - PAD} stroke="#4a5468" />
        <line x1={PAD} y1={10} x2={PAD} y2={H - PAD} stroke="#4a5468" />
        <text x={(W + PAD) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#1d2433">
          {activity.xLabel}
        </text>
        <text x={12} y={(H - PAD) / 2} textAnchor="middle" fontSize="12" fill="#1d2433" transform={`rotate(-90 12 ${(H - PAD) / 2})`}>
          {activity.yLabel}
        </text>
        <clipPath id={`clip-${storageKey.replace(/[^a-z0-9]/gi, '')}`}>
          <rect x={PAD} y={10} width={W - PAD - 10} height={H - PAD - 10} />
        </clipPath>
        <g clipPath={`url(#clip-${storageKey.replace(/[^a-z0-9]/gi, '')})`}>
          {reveal && <line x1={sx(0)} y1={sy(best.b)} x2={sx(activity.xMax)} y2={sy(best.m * activity.xMax + best.b)} stroke="#2e8540" strokeWidth={2} strokeDasharray="6 4" />}
          <line x1={sx(0)} y1={sy(b)} x2={sx(activity.xMax)} y2={sy(m * activity.xMax + b)} stroke="#d1495b" strokeWidth={2.5} />
        </g>
        {activity.points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={5} fill="#1f6feb" />
        ))}
      </svg>
      <div className="knn-controls">
        <label>
          Slope m: <strong>{m.toFixed(2)}</strong>
          <input type="range" min={-mMax} max={mMax} step={mMax / 200} value={m} onChange={(e) => update({ m: Number(e.target.value) })} />
        </label>
        <label>
          Intercept b: <strong>{b.toFixed(1)}</strong>
          <input type="range" min={-activity.yMax} max={activity.yMax} step={activity.yMax / 200} value={b} onChange={(e) => update({ b: Number(e.target.value) })} />
        </label>
      </div>
      <p>
        Your line: y = {m.toFixed(2)}·x + {b.toFixed(1)} · error {err.toFixed(1)} · best possible error {bestErr.toFixed(1)}
      </p>
      <button type="button" className="btn small" onClick={() => setReveal((r) => !r)} aria-pressed={reveal}>
        {reveal ? 'Hide' : 'Show'} the least-squares line
      </button>
      {reveal && (
        <p className="hint">
          Least squares: y = {best.m.toFixed(2)}·x + {best.b.toFixed(1)}. This is what a linear-regression model learns from the data.
        </p>
      )}
      {good ? <Feedback kind="good">Great fit: your error is close to the best possible line.</Feedback> : <Feedback kind="info">Goal: get your error within {Math.round((activity.tolerance - 1) * 100)}% of the best line.</Feedback>}
    </ActivityShell>
  );
}
