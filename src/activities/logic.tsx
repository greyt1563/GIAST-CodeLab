/**
 * Logic and reasoning activities: multiple choice, true/false, ordering, pattern,
 * matching, categorise, find the error, fill the missing step, logic grid.
 * All are keyboard-accessible (buttons and selects, no drag-only interactions).
 */
import { useMemo, useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ActivityShell, CodeLines, Feedback, ReasonButton, remainingReason, shuffledIndices, useReportStatus } from './common';
import type {
  ActivityProps,
  ActivityStatus,
  CategorizeActivity,
  FillMissingActivity,
  FindErrorActivity,
  LogicGridActivity,
  MatchingActivity,
  MultipleChoiceActivity,
  OrderingActivity,
  PatternActivity,
  TrueFalseActivity,
} from './types';

function statusFrom(started: boolean, correct: boolean): ActivityStatus {
  return correct ? 'complete' : started ? 'in-progress' : 'not-started';
}

// ---------------- Multiple choice ----------------
export function MultipleChoice({ activity, storageKey, onStatusChange }: ActivityProps<MultipleChoiceActivity>) {
  const [answers, setAnswers] = usePersistentState<(number | null)[]>(storageKey, () => activity.questions.map(() => null));
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const allRight = activity.questions.every((q, i) => answers[i] === q.answer);
  const started = answers.some((a) => a !== null);
  useReportStatus(statusFrom(started, checked && allRight), onStatusChange);
  // Options are shown in a stable shuffled order so the answer is not always first.
  const orders = useMemo(() => activity.questions.map((q, i) => shuffledIndices(q.options.length, `${storageKey}/${i}`)), [activity, storageKey]);
  const score = activity.questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton onClick={() => setChecked(true)} reason={remainingReason(answers.filter((a) => a === null).length, 'question', 'questions')}>
            Check answers
          </ReasonButton>
          <button type="button" className="btn" onClick={() => { setAnswers(activity.questions.map(() => null)); setChecked(false); }}>
            Try again
          </button>
        </>
      }
    >
      {activity.questions.map((q, qi) => {
        const name = `${storageKey}-q${qi}`;
        const chosen = answers[qi];
        return (
          <fieldset key={qi} className="question">
            <legend>
              <span className="qnum">{qi + 1}.</span> {q.q}
            </legend>
            {q.code && <CodeLines lines={q.code} />}
            <div className="options">
              {orders[qi].map((oi) => {
                const state = checked && chosen === oi ? (oi === q.answer ? 'right' : 'wrong') : '';
                return (
                  <label key={oi} className={`option ${chosen === oi ? 'chosen' : ''} ${state}`}>
                    <input
                      type="radio"
                      name={name}
                      checked={chosen === oi}
                      onChange={() => {
                        setChecked(false);
                        setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)));
                      }}
                    />
                    {q.options[oi]}
                  </label>
                );
              })}
            </div>
            {checked && chosen !== null && (
              <Feedback kind={chosen === q.answer ? 'good' : 'bad'}>
                {chosen === q.answer ? 'Correct!' : 'Not quite. Look again.'} {chosen === q.answer && q.explain ? q.explain : ''}
              </Feedback>
            )}
          </fieldset>
        );
      })}
      {checked && (
        <Feedback kind={allRight ? 'good' : 'info'}>
          You got {score} of {activity.questions.length} right.{allRight ? ' Brilliant work!' : ' Change the red answers and check again.'}
        </Feedback>
      )}
    </ActivityShell>
  );
}

// ---------------- True / False ----------------
export function TrueFalse({ activity, storageKey, onStatusChange }: ActivityProps<TrueFalseActivity>) {
  const [answers, setAnswers] = usePersistentState<(boolean | null)[]>(storageKey, () => activity.statements.map(() => null));
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const allRight = activity.statements.every((s, i) => answers[i] === s.answer);
  useReportStatus(statusFrom(answers.some((a) => a !== null), checked && allRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton onClick={() => setChecked(true)} reason={remainingReason(answers.filter((a) => a === null).length, 'statement', 'statements', 'Choose True or False for')}>
            Check answers
          </ReasonButton>
          <button type="button" className="btn" onClick={() => { setAnswers(activity.statements.map(() => null)); setChecked(false); }}>
            Try again
          </button>
        </>
      }
    >
      {activity.reference && (
        <aside className="reference-card" aria-label="Reference card">
          {activity.reference.map((r, i) => (i === 0 ? <strong key={i}>{r}</strong> : <p key={i}>{r}</p>))}
        </aside>
      )}
      <ul className="tf-list">
        {activity.statements.map((s, i) => {
          const a = answers[i];
          const res = checked && a !== null ? (a === s.answer ? 'right' : 'wrong') : '';
          return (
            <li key={i} className={`tf-item ${res}`}>
              <span className="tf-text">{s.text}</span>
              <span className="tf-buttons" role="group" aria-label={`Statement ${i + 1}`}>
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    type="button"
                    className={`btn small ${a === v ? 'selected' : ''}`}
                    aria-pressed={a === v}
                    onClick={() => {
                      setChecked(false);
                      setAnswers((prev) => prev.map((x, j) => (j === i ? v : x)));
                    }}
                  >
                    {v ? 'True' : 'False'}
                  </button>
                ))}
              </span>
              {checked && a !== null && (
                <Feedback kind={a === s.answer ? 'good' : 'bad'}>
                  {a === s.answer ? (s.explain ?? 'Correct!') : 'Check this one again.'}
                </Feedback>
              )}
            </li>
          );
        })}
      </ul>
      {checked && allRight && <Feedback kind="good">All correct!</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Ordering ----------------
export function Ordering({ activity, storageKey, onStatusChange }: ActivityProps<OrderingActivity>) {
  const initial = () => shuffledIndices(activity.items.length, storageKey);
  const [order, setOrder] = usePersistentState<number[]>(storageKey, initial);
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const [moved, setMoved] = useState(false);
  const correct = order.every((v, i) => v === i);
  useReportStatus(statusFrom(moved || checked, checked && correct), onStatusChange);
  const [announce, setAnnounce] = useState('');
  const listRef = useRef<HTMLOListElement>(null);
  const move = (pos: number, dir: -1 | 1) => {
    const to = pos + dir;
    if (to < 0 || to >= order.length) return;
    const item = order[pos];
    setAnnounce(`“${activity.items[item]}” is now number ${to + 1} of ${order.length}.`);
    // Keep keyboard focus on the item that moved (on the same arrow, or the other one at the ends).
    requestAnimationFrame(() => {
      const li = listRef.current?.querySelector<HTMLLIElement>(`li[data-item="${item}"]`);
      const want = li?.querySelector<HTMLButtonElement>(dir < 0 ? 'button.move-up' : 'button.move-down');
      (want && !want.disabled ? want : li?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus();
    });
    setMoved(true);
    setChecked(false);
    setOrder((prev) => {
      const n = prev.slice();
      [n[pos], n[to]] = [n[to], n[pos]];
      return n;
    });
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <button type="button" className="btn primary" onClick={() => setChecked(true)}>Check order</button>
          <button type="button" className="btn" onClick={() => { setOrder(initial()); setChecked(false); }}>Shuffle again</button>
        </>
      }
    >
      <p className="hint">Use ▲ Up and ▼ Down to move each step into the right place.</p>
      <ol className="ordering" ref={listRef}>
        {order.map((itemIndex, pos) => (
          <li key={itemIndex} data-item={itemIndex} className={checked ? (itemIndex === pos ? 'right' : 'wrong') : ''}>
            <span className="ordering-pos" aria-hidden="true">{pos + 1}</span>
            <span className="ordering-text">{activity.items[itemIndex]}</span>
            <span className="ordering-buttons">
              <button type="button" className="btn move-btn move-up" aria-label={`Move "${activity.items[itemIndex]}" up`} onClick={() => move(pos, -1)} disabled={pos === 0}>
                <span aria-hidden="true">▲</span> Up
              </button>
              <button type="button" className="btn move-btn move-down" aria-label={`Move "${activity.items[itemIndex]}" down`} onClick={() => move(pos, 1)} disabled={pos === order.length - 1}>
                <span aria-hidden="true">▼</span> Down
              </button>
            </span>
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {checked && (
        <Feedback kind={correct ? 'good' : 'bad'}>
          {correct ? 'Perfect order!' : `${order.filter((v, i) => v === i).length} of ${order.length} are in the right place. Keep going!`}
        </Feedback>
      )}
    </ActivityShell>
  );
}

// ---------------- Pattern ----------------
export function Pattern({ activity, storageKey, onStatusChange }: ActivityProps<PatternActivity>) {
  const [answers, setAnswers] = usePersistentState<(string | null)[]>(storageKey, () => activity.rounds.map(() => null));
  const allRight = activity.rounds.every((r, i) => answers[i] === r.answer);
  useReportStatus(statusFrom(answers.some(Boolean), allRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<button type="button" className="btn" onClick={() => setAnswers(activity.rounds.map(() => null))}>Start again</button>}
    >
      {activity.rounds.map((r, ri) => {
        const a = answers[ri];
        return (
          <div key={ri} className="pattern-round">
            <div className="pattern-seq" aria-label={`Pattern ${ri + 1}`}>
              {r.sequence.map((s, si) => (
                <span key={si} className={`pattern-cell ${s === null ? 'blank' : ''}`}>
                  {s === null ? (a === r.answer ? a : '?') : s}
                </span>
              ))}
            </div>
            <div className="pattern-options" role="group" aria-label="Choose the missing piece">
              {r.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`btn pattern-opt ${a === o ? (o === r.answer ? 'right' : 'wrong') : ''}`}
                  onClick={() => setAnswers((prev) => prev.map((x, i) => (i === ri ? o : x)))}
                >
                  {o}
                </button>
              ))}
            </div>
            {a && (
              <Feedback kind={a === r.answer ? 'good' : 'bad'}>
                {a === r.answer ? `Yes! ${r.rule ?? ''}` : 'Not quite. Say the pattern out loud and try again.'}
              </Feedback>
            )}
          </div>
        );
      })}
    </ActivityShell>
  );
}

// ---------------- Matching ----------------
export function Matching({ activity, storageKey, onStatusChange }: ActivityProps<MatchingActivity>) {
  const rightOrder = useMemo(() => shuffledIndices(activity.pairs.length, storageKey + '/right'), [activity, storageKey]);
  const [picks, setPicks] = usePersistentState<(number | null)[]>(storageKey, () => activity.pairs.map(() => null));
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const allRight = picks.every((p, i) => p === i);
  useReportStatus(statusFrom(picks.some((p) => p !== null), checked && allRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton onClick={() => setChecked(true)} reason={remainingReason(picks.filter((p) => p === null).length, 'item', 'items', 'Choose a match for')}>Check matches</ReasonButton>
          <button type="button" className="btn" onClick={() => { setPicks(activity.pairs.map(() => null)); setChecked(false); }}>Clear</button>
        </>
      }
    >
      <table className="matching">
        <thead>
          <tr>
            <th scope="col">{activity.leftLabel ?? 'Item'}</th>
            <th scope="col">{activity.rightLabel ?? 'Matches with'}</th>
          </tr>
        </thead>
        <tbody>
          {activity.pairs.map(([left], i) => (
            <tr key={i} className={checked ? (picks[i] === i ? 'right' : 'wrong') : ''}>
              <th scope="row">{left}</th>
              <td>
                <select
                  aria-label={`Match for ${left}`}
                  value={picks[i] ?? ''}
                  onChange={(e) => {
                    setChecked(false);
                    const v = e.target.value === '' ? null : Number(e.target.value);
                    setPicks((prev) => prev.map((p, j) => (j === i ? v : p)));
                  }}
                >
                  <option value="">Choose…</option>
                  {rightOrder.map((ri) => (
                    <option key={ri} value={ri}>
                      {activity.pairs[ri][1]}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {checked && (
        <Feedback kind={allRight ? 'good' : 'bad'}>
          {allRight ? 'All matched!' : `${picks.filter((p, i) => p === i).length} of ${picks.length} matches are right.`}
        </Feedback>
      )}
    </ActivityShell>
  );
}

// ---------------- Categorise ----------------
export function Categorize({ activity, storageKey, onStatusChange }: ActivityProps<CategorizeActivity>) {
  const order = useMemo(() => shuffledIndices(activity.items.length, storageKey), [activity, storageKey]);
  const [picks, setPicks] = usePersistentState<(number | null)[]>(storageKey, () => activity.items.map(() => null));
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const allRight = activity.items.every((it, i) => picks[i] === it.category);
  useReportStatus(statusFrom(picks.some((p) => p !== null), checked && allRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton onClick={() => setChecked(true)} reason={remainingReason(picks.filter((p) => p === null).length, 'item', 'items', 'Sort')}>Check sorting</ReasonButton>
          <button type="button" className="btn" onClick={() => { setPicks(activity.items.map(() => null)); setChecked(false); }}>Clear</button>
        </>
      }
    >
      <ul className="categorize">
        {order.map((i) => {
          const it = activity.items[i];
          const p = picks[i];
          return (
            <li key={i} className={checked && p !== null ? (p === it.category ? 'right' : 'wrong') : ''}>
              <span className="cat-item">{it.text}</span>
              <span className="cat-buttons" role="group" aria-label={`Category for ${it.text}`}>
                {activity.categories.map((c, ci) => (
                  <button
                    key={ci}
                    type="button"
                    className={`btn small cat-${ci} ${p === ci ? 'selected' : ''}`}
                    aria-pressed={p === ci}
                    onClick={() => {
                      setChecked(false);
                      setPicks((prev) => prev.map((x, j) => (j === i ? ci : x)));
                    }}
                  >
                    {c}
                  </button>
                ))}
              </span>
              {checked && p !== null && p === it.category && it.explain && <small className="cat-explain">{it.explain}</small>}
            </li>
          );
        })}
      </ul>
      {checked && (
        <Feedback kind={allRight ? 'good' : 'bad'}>
          {allRight ? 'Everything is in the right group!' : `${activity.items.filter((it, i) => picks[i] === it.category).length} of ${activity.items.length} sorted correctly. Fix the red ones.`}
        </Feedback>
      )}
    </ActivityShell>
  );
}

// ---------------- Find the error ----------------
export function FindError({ activity, storageKey, onStatusChange }: ActivityProps<FindErrorActivity>) {
  const fixOrder = useMemo(() => shuffledIndices(activity.fixes.length, storageKey + '/fix'), [activity, storageKey]);
  const [state, setState] = usePersistentState<{ line: number | null; fix: number | null }>(storageKey, { line: null, fix: null });
  const lineRight = state.line === activity.errorLine;
  const fixRight = state.fix !== null && activity.fixes[state.fix]?.correct;
  useReportStatus(statusFrom(state.line !== null, lineRight && !!fixRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={<button type="button" className="btn" onClick={() => setState({ line: null, fix: null })}>Start again</button>}
    >
      <p className="step-label">Step 1: click the line with the bug.</p>
      <ol className={`code-lines selectable ${activity.asCode ? 'blocks' : 'plain'}`}>
        {activity.lines.map((l, i) => (
          <li key={i}>
            <button
              type="button"
              className={`line-btn ${state.line === i ? (lineRight ? 'right' : 'wrong') : ''}`}
              aria-pressed={state.line === i}
              onClick={() => setState({ line: i, fix: null })}
            >
              <code>{l}</code>
            </button>
          </li>
        ))}
      </ol>
      {state.line !== null && !lineRight && <Feedback kind="bad">That line looks fine. Run the steps in your head and look again.</Feedback>}
      {lineRight && (
        <>
          <Feedback kind="good">You found the bug!</Feedback>
          <p className="step-label">Step 2: choose the best fix.</p>
          <div className="options">
            {fixOrder.map((fi) => (
              <button
                key={fi}
                type="button"
                className={`btn option-btn ${state.fix === fi ? (activity.fixes[fi].correct ? 'right' : 'wrong') : ''}`}
                onClick={() => setState((s) => ({ ...s, fix: fi }))}
              >
                {activity.fixes[fi].text}
              </button>
            ))}
          </div>
          {state.fix !== null && (
            <Feedback kind={fixRight ? 'good' : 'bad'}>{fixRight ? `Fixed! ${activity.explain}` : 'That would not fix it. Try another fix.'}</Feedback>
          )}
        </>
      )}
    </ActivityShell>
  );
}

// ---------------- Fill in the missing step ----------------
export function FillMissing({ activity, storageKey, onStatusChange }: ActivityProps<FillMissingActivity>) {
  const bankOrder = useMemo(() => shuffledIndices(activity.bank.length, storageKey + '/bank'), [activity, storageKey]);
  const blanks = activity.steps.reduce<number[]>((acc, s, i) => (s === null ? [...acc, i] : acc), []);
  const [fills, setFills] = usePersistentState<(string | null)[]>(storageKey, () => blanks.map(() => null));
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const allRight = blanks.every((_, bi) => fills[bi] === activity.answers[bi]);
  useReportStatus(statusFrom(fills.some(Boolean), checked && allRight), onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton onClick={() => setChecked(true)} reason={remainingReason(fills.filter((f) => !f).length, 'gap', 'gaps', 'Fill')}>Check</ReasonButton>
          <button type="button" className="btn" onClick={() => { setFills(blanks.map(() => null)); setChecked(false); }}>Clear</button>
        </>
      }
    >
      <ol className={`code-lines ${activity.asCode ? 'blocks' : 'plain'}`}>
        {activity.steps.map((s, i) => {
          const bi = blanks.indexOf(i);
          if (bi < 0) return <li key={i}><code>{s}</code></li>;
          const res = checked ? (fills[bi] === activity.answers[bi] ? 'right' : 'wrong') : '';
          return (
            <li key={i} className={`blank-line ${res}`}>
              <select
                aria-label={`Missing step ${bi + 1}`}
                value={fills[bi] ?? ''}
                onChange={(e) => {
                  setChecked(false);
                  const v = e.target.value || null;
                  setFills((prev) => prev.map((f, j) => (j === bi ? v : f)));
                }}
              >
                <option value="">— choose the missing step —</option>
                {bankOrder.map((k) => (
                  <option key={k} value={activity.bank[k]}>
                    {activity.bank[k]}
                  </option>
                ))}
              </select>
            </li>
          );
        })}
      </ol>
      {checked && <Feedback kind={allRight ? 'good' : 'bad'}>{allRight ? 'The steps are complete!' : 'Some steps are not right yet. Trace the steps from the top.'}</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Logic grid ----------------
export function LogicGrid({ activity, storageKey, onStatusChange }: ActivityProps<LogicGridActivity>) {
  // marks[r][c]: 0 = empty, 1 = yes (✓), 2 = no (✗)
  const empty = () => activity.rows.map(() => activity.cols.map(() => 0));
  const [marks, setMarks] = usePersistentState<number[][]>(storageKey, empty);
  const [checked, setChecked] = usePersistentState<boolean>(`${storageKey}#checked`, false);
  const solved = activity.rows.every((_, r) => activity.cols.every((_, c) => (marks[r]?.[c] === 1) === (activity.solution[r] === c)));
  useReportStatus(statusFrom(marks.some((row) => row.some(Boolean)), checked && solved), onStatusChange);
  const cycle = (r: number, c: number) => {
    setChecked(false);
    setMarks((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? (v + 1) % 3 : v))));
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <button type="button" className="btn primary" onClick={() => setChecked(true)}>Check solution</button>
          <button type="button" className="btn" onClick={() => { setMarks(empty()); setChecked(false); }}>Clear grid</button>
        </>
      }
    >
      <ul className="clues">
        {activity.clues.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
      <p className="hint">Click a square to mark ✗ (no) or ✓ (yes). Each row needs exactly one ✓.</p>
      <table className="logic-grid">
        <thead>
          <tr>
            <th scope="col">{activity.rowsLabel} \ {activity.colsLabel}</th>
            {activity.cols.map((c) => (
              <th key={c} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activity.rows.map((r, ri) => (
            <tr key={r}>
              <th scope="row">{r}</th>
              {activity.cols.map((c, ci) => {
                const v = marks[ri]?.[ci] ?? 0;
                return (
                  <td key={c}>
                    <button
                      type="button"
                      className={`lg-cell v${v}`}
                      aria-label={`${r} and ${c}: ${v === 1 ? 'yes' : v === 2 ? 'no' : 'unknown'}`}
                      onClick={() => cycle(ri, ci)}
                    >
                      {v === 1 ? '✓' : v === 2 ? '✗' : ''}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {checked && <Feedback kind={solved ? 'good' : 'bad'}>{solved ? 'Solved! Every clue fits.' : 'Not solved yet. Check each clue against your ✓ marks.'}</Feedback>}
    </ActivityShell>
  );
}
