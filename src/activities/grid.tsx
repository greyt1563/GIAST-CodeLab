/**
 * Grid activities: program a rover with arrow commands, or trace a given program.
 * The simulation logic (runGrid) is pure and unit-tested.
 */
import { useEffect, useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ActivityShell, Feedback, ReasonButton, useReportStatus } from './common';
import type { ActivityProps, GridCommand, GridProgramActivity, GridWorld, TraceActivity } from './types';

export const ARROWS: Record<GridCommand, string> = { up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️' };
const DELTA: Record<GridCommand, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export interface GridStep {
  pos: [number, number];
  collected: string[];
}
export interface GridResult {
  steps: GridStep[];
  outcome: 'goal' | 'crash-wall' | 'crash-edge' | 'stopped';
  missing: number;
}

const key = (p: [number, number]) => `${p[0]},${p[1]}`;

/** Run a program on a world. Pure function. */
export function runGrid(world: GridWorld, program: GridCommand[], repeat = 1): GridResult {
  const walls = new Set((world.walls ?? []).map(key));
  const items = new Set((world.items ?? []).map(key));
  let pos: [number, number] = [...world.start];
  const collected: string[] = [];
  const steps: GridStep[] = [{ pos, collected: [] }];
  const full: GridCommand[] = Array.from({ length: Math.max(1, repeat) }, () => program).flat();
  for (const cmd of full) {
    const [dx, dy] = DELTA[cmd];
    const next: [number, number] = [pos[0] + dx, pos[1] + dy];
    if (next[0] < 0 || next[1] < 0 || next[0] >= world.cols || next[1] >= world.rows) {
      return { steps, outcome: 'crash-edge', missing: items.size - collected.length };
    }
    if (walls.has(key(next))) {
      steps.push({ pos: next, collected: [...collected] });
      return { steps, outcome: 'crash-wall', missing: items.size - collected.length };
    }
    pos = next;
    if (items.has(key(pos)) && !collected.includes(key(pos))) collected.push(key(pos));
    steps.push({ pos, collected: [...collected] });
  }
  const atGoal = pos[0] === world.goal[0] && pos[1] === world.goal[1];
  return { steps, outcome: atGoal ? 'goal' : 'stopped', missing: items.size - collected.length };
}

/** Shortest number of moves from start to goal (collecting all items if required). -1 if impossible. */
export function shortestPath(world: GridWorld, collectAll = false): number {
  const walls = new Set((world.walls ?? []).map(key));
  const items = collectAll ? (world.items ?? []).map(key) : [];
  const full = (1 << items.length) - 1;
  const start = { p: world.start, mask: 0, d: 0 };
  const seen = new Set([`${key(world.start)}|0`]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.p[0] === world.goal[0] && cur.p[1] === world.goal[1] && cur.mask === full) return cur.d;
    for (const cmd of Object.keys(DELTA) as GridCommand[]) {
      const [dx, dy] = DELTA[cmd];
      const n: [number, number] = [cur.p[0] + dx, cur.p[1] + dy];
      if (n[0] < 0 || n[1] < 0 || n[0] >= world.cols || n[1] >= world.rows || walls.has(key(n))) continue;
      const ii = items.indexOf(key(n));
      const mask = ii >= 0 ? cur.mask | (1 << ii) : cur.mask;
      const s = `${key(n)}|${mask}`;
      if (seen.has(s)) continue;
      seen.add(s);
      queue.push({ p: n, mask, d: cur.d + 1 });
    }
  }
  return -1;
}

function GridBoard({
  world,
  rover,
  collected,
  onCellClick,
  picked,
  trail,
  crash,
}: {
  world: GridWorld;
  rover?: [number, number];
  collected?: string[];
  onCellClick?: (p: [number, number]) => void;
  picked?: [number, number] | null;
  trail?: [number, number][];
  crash?: boolean;
}) {
  const walls = new Set((world.walls ?? []).map(key));
  const items = new Set((world.items ?? []).map(key));
  const trailSet = new Set((trail ?? []).map(key));
  const rows = [];
  for (let y = 0; y < world.rows; y++) {
    const cells = [];
    for (let x = 0; x < world.cols; x++) {
      const k = `${x},${y}`;
      const isRover = rover && rover[0] === x && rover[1] === y;
      const isGoal = world.goal[0] === x && world.goal[1] === y;
      const isStart = world.start[0] === x && world.start[1] === y;
      let content = '';
      let label = `Square column ${x + 1}, row ${y + 1}`;
      if (walls.has(k)) {
        content = '🪨';
        label += ', rock';
      } else if (items.has(k) && !(collected ?? []).includes(k)) {
        content = '💎';
        label += ', gem';
      } else if (isGoal) {
        content = '🏁';
        label += `, ${world.goalLabel ?? 'goal'}`;
      } else if (isStart) {
        label += `, ${world.startLabel ?? 'start'}`;
      }
      const cls = `grid-cell ${trailSet.has(k) ? 'trail' : ''} ${picked && picked[0] === x && picked[1] === y ? 'picked' : ''} ${isStart ? 'start' : ''}`;
      const inner = (
        <>
          <span aria-hidden="true">{content}</span>
          {isRover && (
            <span className={`rover ${crash ? 'crash' : ''}`} aria-hidden="true">
              🤖
            </span>
          )}
        </>
      );
      cells.push(
        onCellClick ? (
          <button key={k} type="button" className={cls} aria-label={label} onClick={() => onCellClick([x, y])}>
            {inner}
          </button>
        ) : (
          <div key={k} className={cls} role="gridcell" aria-label={label + (isRover ? ', rover is here' : '')}>
            {inner}
          </div>
        ),
      );
    }
    rows.push(
      <div key={y} className="grid-row" role="row">
        {cells}
      </div>,
    );
  }
  return (
    <div className="grid-board" role="grid" aria-label="Grid map" style={{ ['--cols' as string]: world.cols }}>
      {rows}
    </div>
  );
}

function GridLegend({ world }: { world: GridWorld }) {
  return (
    <p className="grid-legend">
      🤖 {world.startLabel ?? 'Start'} · 🏁 {world.goalLabel ?? 'Goal'} · 🪨 rock (avoid){world.items?.length ? ' · 💎 gem (collect)' : ''}
    </p>
  );
}

export function GridProgram({ activity, storageKey, onStatusChange }: ActivityProps<GridProgramActivity>) {
  const { world } = activity;
  const max = activity.maxSteps ?? 20;
  const [saved, setSaved] = usePersistentState<{ program: GridCommand[]; repeat: number; solved: boolean }>(storageKey, { program: [], repeat: 1, solved: false });
  const [frame, setFrame] = useState<number | null>(null);
  const [result, setResult] = useState<GridResult | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useReportStatus(saved.solved ? 'complete' : saved.program.length ? 'in-progress' : 'not-started', onStatusChange);
  useEffect(() => () => clearInterval(timer.current), []);

  const running = frame !== null && result !== null && frame < result.steps.length - 1;
  const add = (c: GridCommand) => {
    if (saved.program.length >= max) return;
    setResult(null);
    setFrame(null);
    setSaved((s) => ({ ...s, program: [...s.program, c] }));
  };
  const run = () => {
    clearInterval(timer.current);
    const r = runGrid(world, saved.program, activity.allowRepeat ? saved.repeat : 1);
    setResult(r);
    setFrame(0);
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    timer.current = setInterval(
      () => {
        setFrame((f) => {
          const n = (f ?? 0) + 1;
          if (n >= r.steps.length - 1) {
            clearInterval(timer.current);
            const ok = r.outcome === 'goal' && (!activity.collectAll || r.missing === 0);
            if (ok) setSaved((s) => ({ ...s, solved: true }));
            return r.steps.length - 1;
          }
          return n;
        });
      },
      reduce ? 60 : 350,
    );
  };
  const reset = () => {
    clearInterval(timer.current);
    setResult(null);
    setFrame(null);
  };
  const step = result && frame !== null ? result.steps[Math.min(frame, result.steps.length - 1)] : null;
  const finished = result !== null && frame === result.steps.length - 1;
  const ok = finished && result!.outcome === 'goal' && (!activity.collectAll || result!.missing === 0);

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="grid-activity">
      <GridLegend world={world} />
      <div className="grid-layout">
        <GridBoard world={world} rover={step?.pos ?? world.start} collected={step?.collected} trail={result?.steps.slice(0, (frame ?? 0) + 1).map((s) => s.pos)} crash={finished && result!.outcome.startsWith('crash')} />
        <div className="grid-controls">
          <div className="arrow-pad" role="group" aria-label="Add a command">
            {(['up', 'left', 'right', 'down'] as GridCommand[]).map((c) => (
              <button key={c} type="button" className={`btn arrow arrow-${c}`} onClick={() => add(c)} disabled={running || saved.program.length >= max} aria-label={`Add ${c}`}>
                {ARROWS[c]}
              </button>
            ))}
          </div>
          {activity.allowRepeat && (
            <label className="repeat-box">
              Repeat the whole program
              <select value={saved.repeat} onChange={(e) => setSaved((s) => ({ ...s, repeat: Number(e.target.value) }))} disabled={running}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'time' : 'times'}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="program" aria-label="Your program">
            <strong>
              Program ({saved.program.length}/{max} commands)
            </strong>
            <ol className="program-list">
              {saved.program.map((c, i) => (
                <li key={i} className={result && frame !== null && i === ((frame - 1) % Math.max(1, saved.program.length)) && running ? 'active' : ''}>
                  <span aria-label={c}>{ARROWS[c]}</span>
                </li>
              ))}
              {saved.program.length === 0 && <li className="empty">Add arrows to build your program.</li>}
            </ol>
          </div>
          <div className="activity-actions">
            <ReasonButton onClick={run} reason={running ? 'The rover is moving…' : saved.program.length === 0 ? 'Add at least one arrow to your program first.' : null}>
              ▶ Run
            </ReasonButton>
            <button type="button" className="btn" onClick={reset} disabled={running}>
              ↺ Reset rover
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                reset();
                setSaved((s) => ({ ...s, program: s.program.slice(0, -1) }));
              }}
              disabled={running || !saved.program.length}
            >
              ⌫ Undo
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                reset();
                setSaved((s) => ({ ...s, program: [] }));
              }}
              disabled={running || !saved.program.length}
            >
              Clear
            </button>
          </div>
        </div>
      </div>
      {finished && result && (
        <Feedback kind={ok ? 'good' : 'bad'}>
          {ok
            ? `Success! You reached the ${world.goalLabel ?? 'goal'} with ${saved.program.length} commands.`
            : result.outcome === 'crash-wall'
              ? 'Crash! The rover bumped into a rock. Find the step where it went wrong.'
              : result.outcome === 'crash-edge'
                ? 'Oops! The rover tried to drive off the map.'
                : result.outcome === 'goal' && result.missing > 0
                  ? `You reached the ${world.goalLabel ?? 'goal'}, but ${result.missing} gem(s) are still waiting.`
                  : `The program ended before reaching the ${world.goalLabel ?? 'goal'}. Add more steps.`}
        </Feedback>
      )}
      {saved.solved && !finished && <Feedback kind="good">You have already solved this one. Can you find a shorter program?</Feedback>}
    </ActivityShell>
  );
}

export function Trace({ activity, storageKey, onStatusChange }: ActivityProps<TraceActivity>) {
  const [picked, setPicked] = usePersistentState<[number, number] | null>(storageKey, null);
  const [checked, setChecked] = useState(false);
  const result = runGrid(activity.world, activity.program, activity.repeat ?? 1);
  const end = result.steps[result.steps.length - 1].pos;
  const right = !!picked && picked[0] === end[0] && picked[1] === end[1];
  useReportStatus(right && checked ? 'complete' : picked ? 'in-progress' : 'not-started', onStatusChange);
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <ReasonButton reason={!picked && 'Click the square where you think the rover stops first.'} onClick={() => setChecked(true)}>
            Check
          </ReasonButton>
          <button type="button" className="btn" onClick={() => { setPicked(null); setChecked(false); }}>
            Clear
          </button>
        </>
      }
    >
      <div className="trace-program" aria-label="Program to trace">
        {activity.repeat && activity.repeat > 1 && <span>Repeat {activity.repeat} times: </span>}
        {activity.program.map((c, i) => (
          <span key={i} className="trace-cmd" aria-label={c}>
            {ARROWS[c]}
          </span>
        ))}
      </div>
      <GridLegend world={activity.world} />
      <GridBoard
        world={activity.world}
        rover={activity.world.start}
        onCellClick={(p) => {
          setPicked(p);
          setChecked(false);
        }}
        picked={picked}
        trail={checked && right ? result.steps.map((s) => s.pos) : undefined}
      />
      {checked && <Feedback kind={right ? 'good' : 'bad'}>{right ? 'Yes! You traced every step correctly.' : 'Not there. Put your finger on the start and follow each arrow, one square at a time.'}</Feedback>}
    </ActivityShell>
  );
}
