/**
 * Graphics activities on HTML canvas: polygon/star/flower turtle explorer,
 * symmetry painter, pattern art (tessellation, generative tree, interactive
 * particles, layered composition) and a step-sequencer beat maker.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ActivityShell, Feedback, useReportStatus } from './common';
import type { ActivityProps, BeatMakerActivity, PatternArtActivity, PolygonActivity, SymmetryActivity } from './types';

const PALETTE = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#6a4c93', '#ff70a6', '#222222'];

function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext?.('2d');
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    draw(ctx, c.width, c.height);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

// ---------------- Turtle geometry ----------------
export interface TurtleResult {
  points: [number, number][];
  closes: boolean;
  totalTurn: number;
}

/** Walk a turtle: repeat `count` times (forward `len`, turn right `turn`). Pure. */
export function turtlePath(count: number, len: number, turn: number, start: [number, number] = [0, 0], heading = 0): TurtleResult {
  let [x, y] = start;
  let h = heading;
  const pts: [number, number][] = [[x, y]];
  for (let i = 0; i < count; i++) {
    x += len * Math.cos((h * Math.PI) / 180);
    y += len * Math.sin((h * Math.PI) / 180);
    pts.push([x, y]);
    h += turn;
  }
  const closes = Math.hypot(x - start[0], y - start[1]) < 0.5;
  return { points: pts, closes, totalTurn: count * turn };
}

/** Does (repeat, turn) draw the target? Negative sides = star with |sides| points. */
export function polygonMatches(target: number, repeat: number, turn: number): boolean {
  const n = Math.abs(target);
  if (repeat !== n) return false;
  if (target > 0) return Math.abs(turn - 360 / n) < 0.01;
  // A regular star {n/2}: total turning of 720°, e.g. 5 points × 144°.
  return Math.abs(turn - 720 / n) < 0.01;
}

export function PolygonExplorer({ activity, storageKey, onStatusChange }: ActivityProps<PolygonActivity>) {
  const flower = activity.mode === 'flower';
  const [s, setS] = usePersistentState(storageKey, { repeat: 4, turn: 90, outer: 6, done: [] as number[] });
  const [drawn, setDrawn] = useState<{ repeat: number; turn: number; outer: number } | null>(null);
  const [msg, setMsg] = useState<{ kind: 'good' | 'bad' | 'info'; text: string } | null>(null);
  useReportStatus(s.done.length === activity.targets.length ? 'complete' : s.done.length || drawn ? 'in-progress' : 'not-started', onStatusChange);

  const ref = useCanvas(
    (ctx, w, h) => {
      ctx.fillStyle = '#fffdf6';
      ctx.fillRect(0, 0, w, h);
      if (!drawn) return;
      const len = flower ? 60 : Math.min(140, 520 / Math.max(3, drawn.repeat));
      const outerCount = flower ? drawn.outer : 1;
      const outerTurn = flower ? 360 / Math.max(1, drawn.outer) : 0;
      ctx.lineWidth = 2.5;
      for (let o = 0; o < outerCount; o++) {
        const r = turtlePath(drawn.repeat, len, drawn.turn, [0, 0], -90 + o * outerTurn);
        const xs = r.points.map((p) => p[0]);
        const ys = r.points.map((p) => p[1]);
        const cx = flower ? w / 2 : w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = flower ? h / 2 : h / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
        ctx.strokeStyle = PALETTE[o % PALETTE.length];
        ctx.beginPath();
        r.points.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)));
        ctx.stroke();
      }
    },
    [drawn, flower],
  );

  const draw = () => {
    const d = { repeat: s.repeat, turn: s.turn, outer: s.outer };
    setDrawn(d);
    const r = turtlePath(d.repeat, 100, d.turn);
    const hit = activity.targets.findIndex((t) => {
      if (!polygonMatches(t.sides, d.repeat, d.turn)) return false;
      if (!flower) return true;
      const m = /(\d+)\s*×/.exec(t.label);
      return m ? Number(m[1]) === d.outer : true;
    });
    if (hit >= 0) {
      setS((p) => ({ ...p, done: p.done.includes(hit) ? p.done : [...p.done, hit] }));
      setMsg({ kind: 'good', text: `You drew: ${activity.targets[hit].label}! Total turn = ${d.repeat} × ${d.turn}° = ${d.repeat * d.turn}°.` });
    } else if (r.closes) {
      setMsg({ kind: 'info', text: `The shape closes (total turn ${Math.round(r.totalTurn)}°), but it is not one of the targets yet.` });
    } else {
      setMsg({ kind: 'bad', text: `The shape does not close. Total turn = ${d.repeat} × ${d.turn}° = ${Math.round(d.repeat * d.turn)}°. For a polygon it must be 360°.` });
    }
  };

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="polygon-activity">
      <div className="canvas-layout">
        <canvas ref={ref} width={560} height={400} className="art-canvas" role="img" aria-label={drawn ? `Drawing: repeat ${drawn.repeat}, turn ${drawn.turn} degrees` : 'Empty drawing area'} />
        <div className="canvas-controls">
          <label>
            {flower ? 'Petal sides (inner repeat)' : 'Repeat (number of sides or points)'}
            <input type="number" min={1} max={36} value={s.repeat} onChange={(e) => setS((p) => ({ ...p, repeat: Math.max(1, Math.min(36, Number(e.target.value) || 1)) }))} />
          </label>
          <label>
            Turn right (degrees)
            <input type="number" min={0} max={360} step={1} value={s.turn} onChange={(e) => setS((p) => ({ ...p, turn: Math.max(0, Math.min(360, Number(e.target.value) || 0)) }))} />
          </label>
          {flower && (
            <label>
              Outer repeat (how many petals)
              <input type="number" min={1} max={36} value={s.outer} onChange={(e) => setS((p) => ({ ...p, outer: Math.max(1, Math.min(36, Number(e.target.value) || 1)) }))} />
            </label>
          )}
          <button type="button" className="btn primary" onClick={draw}>
            ✏️ Draw
          </button>
          <button type="button" className="btn" onClick={() => { setDrawn(null); setMsg(null); }}>
            Clear canvas
          </button>
          <h5>Targets</h5>
          <ul className="targets">
            {activity.targets.map((t, i) => (
              <li key={i} className={s.done.includes(i) ? 'done' : ''}>
                {s.done.includes(i) ? '✅' : '⬜'} {t.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {msg && <Feedback kind={msg.kind}>{msg.text}</Feedback>}
      {s.done.length === activity.targets.length && <Feedback kind="good">All targets drawn. You are a geometry coder!</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Symmetry painter ----------------
export function SymmetryPainter({ activity, storageKey, onStatusChange }: ActivityProps<SymmetryActivity>) {
  const n = activity.size;
  const [cells, setCells] = usePersistentState<Record<string, number>>(storageKey, {});
  const [colour, setColour] = useState(0);
  const painted = Object.keys(cells).length;
  useReportStatus(painted >= activity.minCells ? 'complete' : painted ? 'in-progress' : 'not-started', onStatusChange);
  const mirrors = (x: number, y: number): [number, number][] => {
    const m: [number, number][] = [[x, y], [n - 1 - x, y]];
    if (activity.mirror === 'both') m.push([x, n - 1 - y], [n - 1 - x, n - 1 - y]);
    return m;
  };
  const paint = (x: number, y: number) => {
    setCells((prev) => {
      const next = { ...prev };
      const k = `${x},${y}`;
      const erase = prev[k] === colour;
      for (const [mx, my] of mirrors(x, y)) {
        if (erase) delete next[`${mx},${my}`];
        else next[`${mx},${my}`] = colour;
      }
      return next;
    });
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <button type="button" className="btn" onClick={() => setCells({})}>
          Clear painting
        </button>
      }
    >
      <div className="palette" role="radiogroup" aria-label="Colour">
        {PALETTE.map((c, i) => (
          <button key={c} type="button" role="radio" aria-checked={colour === i} aria-label={`Colour ${i + 1}`} className={`swatch ${colour === i ? 'selected' : ''}`} style={{ background: c }} onClick={() => setColour(i)} />
        ))}
      </div>
      <div className={`sym-grid mirror-${activity.mirror}`} style={{ ['--n' as string]: n }} role="grid" aria-label="Symmetry canvas">
        {Array.from({ length: n * n }, (_, i) => {
          const x = i % n;
          const y = Math.floor(i / n);
          const v = cells[`${x},${y}`];
          return (
            <button
              key={i}
              type="button"
              className="sym-cell"
              aria-label={`Square ${x + 1}, ${y + 1}${v !== undefined ? ', painted' : ''}`}
              style={v !== undefined ? { background: PALETTE[v] } : undefined}
              onClick={() => paint(x, y)}
            />
          );
        })}
      </div>
      <p className="hint">
        Painted squares: {painted} (goal: {activity.minCells}). The mirror line{activity.mirror === 'both' ? 's are' : ' is'} shown in blue.
      </p>
      {painted >= activity.minCells && <Feedback kind="good">Beautiful symmetry! Every square is reflected.</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Pattern art ----------------
const TESS_SHAPES = [
  { name: 'Triangle', sides: 3, tessellates: true },
  { name: 'Square', sides: 4, tessellates: true },
  { name: 'Pentagon', sides: 5, tessellates: false },
  { name: 'Hexagon', sides: 6, tessellates: true },
  { name: 'Octagon', sides: 8, tessellates: false },
];

function regularPolygon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, sides: number, rot: number) {
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i * 2 * Math.PI) / sides;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function drawTessellation(ctx: CanvasRenderingContext2D, w: number, h: number, sides: number) {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.5;
  const s = 40;
  let k = 0;
  const fill = () => {
    ctx.fillStyle = PALETTE[k++ % 6];
    ctx.fill();
    ctx.stroke();
  };
  if (sides === 4) {
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { ctx.beginPath(); ctx.rect(x, y, s, s); k = (x / s + y / s) % 2 ? 1 : 3; fill(); }
  } else if (sides === 3) {
    const th = (s * Math.sqrt(3)) / 2;
    for (let row = 0; row * th < h; row++)
      for (let col = -1; col * (s / 2) < w; col++) {
        const x = col * (s / 2);
        const y = row * th;
        const up = (col + row) % 2 === 0;
        ctx.beginPath();
        if (up) { ctx.moveTo(x, y + th); ctx.lineTo(x + s / 2, y); ctx.lineTo(x + s, y + th); }
        else { ctx.moveTo(x, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s / 2, y + th); }
        ctx.closePath();
        k = up ? 2 : 4;
        fill();
      }
  } else if (sides === 6) {
    const r = s / 2;
    const dx = Math.sqrt(3) * r;
    for (let row = 0; row * 1.5 * r < h + r; row++)
      for (let col = 0; col * dx < w + dx; col++) {
        const cx = col * dx + (row % 2 ? dx / 2 : 0);
        regularPolygon(ctx, cx, row * 1.5 * r, r, 6, Math.PI / 6);
        k = (row + col) % 3;
        fill();
      }
  } else {
    // Shapes that do not tessellate: place them in a grid and leave the gaps visible.
    const r = s / 2;
    for (let y = r; y < h; y += s) for (let x = r; x < w; x += s) { regularPolygon(ctx, x, y, r, sides, -Math.PI / 2); k = 5; fill(); }
  }
}

interface TreeParams { depth: number; angle: number; shrink: number }
function drawTree(ctx: CanvasRenderingContext2D, w: number, h: number, p: TreeParams) {
  ctx.fillStyle = '#eef8ff';
  ctx.fillRect(0, 0, w, h);
  const branch = (x: number, y: number, len: number, ang: number, d: number) => {
    const x2 = x + len * Math.cos(ang);
    const y2 = y + len * Math.sin(ang);
    ctx.strokeStyle = d > 2 ? '#6b4226' : '#2a9d8f';
    ctx.lineWidth = Math.max(1, d * 1.5);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (d > 1) {
      const a = (p.angle * Math.PI) / 180;
      branch(x2, y2, len * p.shrink, ang - a, d - 1);
      branch(x2, y2, len * p.shrink, ang + a, d - 1);
    }
  };
  branch(w / 2, h - 10, h / 4.2, -Math.PI / 2, p.depth);
}

function treeKind(p: TreeParams): 'tall' | 'bushy' | 'wide' | null {
  if (p.angle <= 20 && p.shrink >= 0.75) return 'tall';
  if (p.depth >= 8 && p.angle > 20 && p.angle < 40) return 'bushy';
  if (p.angle >= 50) return 'wide';
  return null;
}

interface Particle { x: number; y: number; hx: number; hy: number; vx: number; vy: number; c: string }

export function PatternArt({ activity, storageKey, onStatusChange }: ActivityProps<PatternArtActivity>) {
  const [s, setS] = usePersistentState(storageKey, {
    tessShape: 3,
    tessFound: [] as number[],
    tree: { depth: 6, angle: 25, shrink: 0.7 } as TreeParams,
    trees: [] as string[],
    radius: 80,
    effect: 'repel' as 'repel' | 'attract',
    captures: [] as string[],
    palette: 0,
    layers: ['tree', 'sky', 'hills'] as string[],
    focal: 0.7,
  });
  const done =
    activity.mode === 'tessellation'
      ? s.tessFound.length >= 3
      : activity.mode === 'generative'
        ? s.trees.length >= 3
        : activity.mode === 'interactive'
          ? s.captures.length >= 2
          : s.layers.join(',') === 'sky,hills,tree' && s.palette === 1;
  const touched = s.tessFound.length + s.trees.length + s.captures.length > 0 || s.layers.join(',') !== 'tree,sky,hills';
  useReportStatus(done ? 'complete' : touched ? 'in-progress' : 'not-started', onStatusChange);

  const [tessMsg, setTessMsg] = useState<string | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const particles = useMemo<Particle[]>(() => {
    const ps: Particle[] = [];
    for (let y = 20; y < 400; y += 28) for (let x = 20; x < 560; x += 28) ps.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, c: PALETTE[(x + y) % 5] });
    return ps;
  }, []);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext?.('2d');
    if (!c || !ctx) return;
    const w = c.width;
    const h = c.height;
    if (activity.mode === 'tessellation') drawTessellation(ctx, w, h, TESS_SHAPES[s.tessShape].sides);
    if (activity.mode === 'generative') drawTree(ctx, w, h, s.tree);
    if (activity.mode === 'composition') {
      const pal = [
        ['#bcd', '#9ab', '#789', '#567'],
        ['#7ec8f2', '#3c9d4e', '#2d6a1f', '#ff7b00'],
        ['#eee', '#ddd', '#ccc', '#bbb'],
      ][s.palette];
      for (const layer of s.layers) {
        if (layer === 'sky') { ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, w, h); }
        if (layer === 'hills') {
          ctx.fillStyle = pal[1];
          ctx.beginPath(); ctx.ellipse(w * 0.3, h, w * 0.5, h * 0.45, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = pal[2];
          ctx.beginPath(); ctx.ellipse(w * 0.8, h, w * 0.45, h * 0.35, 0, Math.PI, 0); ctx.fill();
        }
        if (layer === 'tree') {
          const x = s.focal * w;
          ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - 8, h - 150, 16, 150);
          ctx.fillStyle = pal[3]; ctx.beginPath(); ctx.arc(x, h - 170, 55, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    if (activity.mode !== 'interactive') return;
    let raf = 0;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      ctx.fillStyle = '#10131a';
      ctx.fillRect(0, 0, w, h);
      for (const p of particles) {
        const pt = pointer.current;
        if (pt) {
          const dx = p.x - pt.x;
          const dy = p.y - pt.y;
          const d = Math.hypot(dx, dy);
          if (d < s.radius && d > 0.1) {
            const f = ((s.radius - d) / s.radius) * (s.effect === 'repel' ? 1.6 : -1.2);
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }
        p.vx += (p.hx - p.x) * 0.02;
        p.vy += (p.hy - p.y) * 0.02;
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    tick();
    const iv = reduce ? setInterval(tick, 120) : undefined;
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
    };
  }, [activity.mode, s.tessShape, s.tree, s.palette, s.layers, s.focal, s.radius, s.effect, particles]);

  const moveLayer = (i: number, dir: -1 | 1) =>
    setS((p) => {
      const l = p.layers.slice();
      const j = i + dir;
      if (j < 0 || j >= l.length) return p;
      [l[i], l[j]] = [l[j], l[i]];
      return { ...p, layers: l };
    });

  const setPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: ((e.clientX - r.left) / r.width) * 560, y: ((e.clientY - r.top) / r.height) * 400 };
  };

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="pattern-art">
      <p className="goal">🎯 {activity.goal}</p>
      <div className="canvas-layout">
        <canvas
          ref={ref}
          width={560}
          height={400}
          className="art-canvas"
          role="img"
          aria-label={`${activity.title} canvas`}
          onPointerMove={activity.mode === 'interactive' ? setPointer : undefined}
          onPointerDown={activity.mode === 'interactive' ? setPointer : undefined}
          onPointerLeave={() => (pointer.current = null)}
        />
        <div className="canvas-controls">
          {activity.mode === 'tessellation' && (
            <>
              <label>
                Shape
                <select value={s.tessShape} onChange={(e) => setS((p) => ({ ...p, tessShape: Number(e.target.value) }))}>
                  {TESS_SHAPES.map((t, i) => (
                    <option key={t.name} value={i}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset>
                <legend>Does it tessellate (no gaps, no overlaps)?</legend>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => {
                    if (TESS_SHAPES[s.tessShape].tessellates) {
                      setS((p) => ({ ...p, tessFound: p.tessFound.includes(p.tessShape) ? p.tessFound : [...p.tessFound, p.tessShape] }));
                      setTessMsg(`Yes! The ${TESS_SHAPES[s.tessShape].name.toLowerCase()} tessellates.`);
                    } else setTessMsg('Look closely: can you see gaps between the shapes?');
                  }}
                >
                  Yes, no gaps
                </button>
                <button type="button" className="btn small" onClick={() => setTessMsg(TESS_SHAPES[s.tessShape].tessellates ? 'Look again: this shape fits together with no gaps.' : `Correct: the ${TESS_SHAPES[s.tessShape].name.toLowerCase()} leaves gaps, so it does not tessellate on its own.`)}>
                  No, there are gaps
                </button>
                {tessMsg && <p className="hint" role="status">{tessMsg}</p>}
              </fieldset>
              <p className="hint">Found: {s.tessFound.map((i) => TESS_SHAPES[i].name).join(', ') || 'none yet'} ({s.tessFound.length}/3)</p>
            </>
          )}
          {activity.mode === 'generative' && (
            <>
              <label>
                Branch levels (recursion depth): {s.tree.depth}
                <input type="range" min={2} max={10} value={s.tree.depth} onChange={(e) => setS((p) => ({ ...p, tree: { ...p.tree, depth: Number(e.target.value) } }))} />
              </label>
              <label>
                Branch angle: {s.tree.angle}°
                <input type="range" min={5} max={80} value={s.tree.angle} onChange={(e) => setS((p) => ({ ...p, tree: { ...p.tree, angle: Number(e.target.value) } }))} />
              </label>
              <label>
                Shrink factor: {s.tree.shrink.toFixed(2)}
                <input type="range" min={0.5} max={0.85} step={0.01} value={s.tree.shrink} onChange={(e) => setS((p) => ({ ...p, tree: { ...p.tree, shrink: Number(e.target.value) } }))} />
              </label>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const k = treeKind(s.tree);
                  if (k) setS((p) => ({ ...p, trees: p.trees.includes(k) ? p.trees : [...p.trees, k] }));
                }}
              >
                🌳 Grow and save this tree
              </button>
              <p className="hint">
                Saved trees: {s.trees.join(', ') || 'none yet'} ({s.trees.length}/3). Tall: small angle and slow shrink. Bushy: 8+ levels. Wide: a big angle (50°+).
              </p>
            </>
          )}
          {activity.mode === 'interactive' && (
            <>
              <label>
                Radius: {s.radius}
                <input type="range" min={20} max={200} value={s.radius} onChange={(e) => setS((p) => ({ ...p, radius: Number(e.target.value) }))} />
              </label>
              <label>
                Effect
                <select value={s.effect} onChange={(e) => setS((p) => ({ ...p, effect: e.target.value as 'repel' | 'attract' }))}>
                  <option value="repel">Flee (repel)</option>
                  <option value="attract">Attract</option>
                </select>
              </label>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const k = `${s.effect}-${s.radius}`;
                  setS((p) => ({ ...p, captures: p.captures.some((c) => c.startsWith(p.effect)) && p.captures.includes(k) ? p.captures : [...p.captures.filter((c) => !c.startsWith(p.effect)), k] }));
                }}
              >
                📸 Capture design
              </button>
              <p className="hint">Captured: {s.captures.length}/2 (capture one flee design and one attract design).</p>
            </>
          )}
          {activity.mode === 'composition' && (
            <>
              <label>
                Palette
                <select value={s.palette} onChange={(e) => setS((p) => ({ ...p, palette: Number(e.target.value) }))}>
                  <option value={0}>Cool greys (low contrast)</option>
                  <option value={1}>Sunset contrast (orange focal point)</option>
                  <option value={2}>All white (no contrast)</option>
                </select>
              </label>
              <p>Layers (first is drawn at the back):</p>
              <ol className="ordering compact">
                {s.layers.map((l, i) => (
                  <li key={l}>
                    <span>{l}</span>
                    <span>
                      <button type="button" className="btn small icon" aria-label={`Move ${l} back`} onClick={() => moveLayer(i, -1)} disabled={i === 0}>▲</button>
                      <button type="button" className="btn small icon" aria-label={`Move ${l} forward`} onClick={() => moveLayer(i, 1)} disabled={i === s.layers.length - 1}>▼</button>
                    </span>
                  </li>
                ))}
              </ol>
              <label>
                Focal point position
                <input type="range" min={0.1} max={0.9} step={0.05} value={s.focal} onChange={(e) => setS((p) => ({ ...p, focal: Number(e.target.value) }))} />
              </label>
            </>
          )}
        </div>
      </div>
      {done && <Feedback kind="good">Goal complete! {activity.mode === 'tessellation' ? 'Triangles, squares and hexagons tessellate on their own.' : ''}</Feedback>}
    </ActivityShell>
  );
}

// ---------------- Beat maker ----------------
let audioCtx: AudioContext | null = null;
function getAudio(): AudioContext | null {
  const Ctx = (globalThis as unknown as { AudioContext?: typeof AudioContext }).AudioContext;
  if (!Ctx) return null;
  audioCtx = audioCtx ?? new Ctx();
  return audioCtx;
}
function playDrum(row: number, t: number) {
  const ctx = getAudio();
  if (!ctx) return;
  const g = ctx.createGain();
  g.connect(ctx.destination);
  if (row === 0) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.2);
  } else {
    const len = row === 1 ? 0.15 : 0.05;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = row === 1 ? 'bandpass' : 'highpass';
    f.frequency.value = row === 1 ? 1800 : row === 2 ? 7000 : 1200;
    g.gain.setValueAtTime(row === 2 ? 0.3 : 0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f);
    f.connect(g);
    src.start(t);
  }
}

export function BeatMaker({ activity, storageKey, onStatusChange }: ActivityProps<BeatMakerActivity>) {
  const empty = () => activity.instruments.map(() => Array.from({ length: activity.steps }, () => 0));
  const [grid, setGrid] = usePersistentState<number[][]>(storageKey, empty);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [solved, setSolved] = usePersistentState<boolean>(`${storageKey}#solved`, false);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [tempo, setTempo] = useState(110);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const any = grid.some((r) => r.some(Boolean));
  useReportStatus(solved || (!activity.target && any) ? 'complete' : any ? 'in-progress' : 'not-started', onStatusChange);
  useEffect(() => () => clearInterval(timer.current), []);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  const toggle = (r: number, c: number) => {
    setChecked(null);
    setGrid((g) => g.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? 1 - v : v))));
  };
  const play = () => {
    if (playing) {
      clearInterval(timer.current);
      setPlaying(false);
      setBeat(-1);
      return;
    }
    getAudio()?.resume?.();
    setPlaying(true);
    let b = 0;
    const stepMs = 60000 / tempo / 2;
    const tick = () => {
      setBeat(b);
      const ctx = getAudio();
      gridRef.current.forEach((row, ri) => row[b] && ctx && playDrum(ri, ctx.currentTime));
      b = (b + 1) % activity.steps;
    };
    tick();
    timer.current = setInterval(tick, stepMs);
  };
  const check = () => {
    if (!activity.target) return;
    const ok = activity.target.every((row, r) => row.every((v, c) => (grid[r]?.[c] ?? 0) === v));
    setChecked(ok);
    if (ok) setSolved(true);
  };
  return (
    <ActivityShell
      title={activity.title}
      prompt={activity.prompt}
      actions={
        <>
          <button type="button" className="btn primary" onClick={play}>
            {playing ? '⏹ Stop' : '▶ Play'}
          </button>
          {activity.target && (
            <button type="button" className="btn" onClick={check}>
              Check rhythm
            </button>
          )}
          <button type="button" className="btn" onClick={() => { setGrid(empty()); setChecked(null); }}>
            Clear
          </button>
          <label className="inline">
            Tempo {tempo}
            <input type="range" min={60} max={180} value={tempo} onChange={(e) => setTempo(Number(e.target.value))} disabled={playing} />
          </label>
        </>
      }
    >
      <table className="beat-grid">
        <thead>
          <tr>
            <th scope="col">Instrument</th>
            {Array.from({ length: activity.steps }, (_, c) => (
              <th key={c} scope="col" className={beat === c ? 'now' : ''}>
                {c + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activity.instruments.map((ins, r) => (
            <tr key={ins}>
              <th scope="row">{ins}</th>
              {grid[r]?.map((v, c) => (
                <td key={c} className={beat === c ? 'now' : ''}>
                  <button type="button" className={`beat-cell ${v ? 'on' : ''} ${activity.target?.[r]?.[c] ? 'target' : ''}`} aria-pressed={!!v} aria-label={`${ins} beat ${c + 1}`} onClick={() => toggle(r, c)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {activity.target && <p className="hint">Dots show the target rhythm.</p>}
      {checked !== null && <Feedback kind={checked ? 'good' : 'bad'}>{checked ? 'Rhythm matched! Now play with your own groove.' : 'Not the same as the target yet. Compare each row with the dots.'}</Feedback>}
      {!getAudio() && <Feedback kind="info">Sound is not available in this browser, but the lights still show the beat.</Feedback>}
    </ActivityShell>
  );
}
