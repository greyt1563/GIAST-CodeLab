/**
 * Turtle drawing model for the Python Lab canvas. Turtle commands arrive from
 * the worker as JSON (see src/python/py/turtle.py). Every command is checked
 * before it is used; unknown or malformed commands are ignored.
 */

export type Pt = [number, number];

export type Item =
  | { k: 'line'; t: number; x1: number; y1: number; x2: number; y2: number; col: string; w: number }
  | { k: 'fill'; t: number; id: number; pts: Pt[] | null; col: string }
  | { k: 'dot'; t: number; x: number; y: number; size: number; col: string }
  | { k: 'text'; t: number; x: number; y: number; text: string; align: 'left' | 'center' | 'right'; font: string; col: string }
  | { k: 'stamp'; t: number; x: number; y: number; h: number; shape: string; pc: string; fc: string };

export interface TurtleState {
  id: number;
  x: number;
  y: number;
  h: number;
  visible: boolean;
  shape: string;
  pc: string;
  fc: string;
  speed: number;
}

export interface Scene {
  worldW: number;
  worldH: number;
  bg: string;
  title: string;
  items: Item[];
  turtles: Map<number, TurtleState>;
  /** Total drawing commands received this run (for tests and diagnostics). */
  commandCount: number;
}

export function emptyScene(): Scene {
  return { worldW: 800, worldH: 600, bg: 'white', title: '', items: [], turtles: new Map(), commandCount: 0 };
}

/** A copy that can be drawn on without changing the original (a notebook cell continuing an earlier cell's drawing). */
export function cloneScene(scene: Scene): Scene {
  return {
    ...scene,
    items: scene.items.map((i) => ({ ...i })),
    turtles: new Map([...scene.turtles].map(([id, t]) => [id, { ...t }])),
  };
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length <= max;
// Colours are produced by turtle.py as CSS names or #hex; anything else is rejected.
const COLOUR = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]{3,24})$/;
const isCol = (v: unknown): v is string => typeof v === 'string' && COLOUR.test(v);
const SHAPES = new Set(['arrow', 'turtle', 'circle', 'square', 'triangle', 'classic', 'blank']);
const ALIGN = new Set(['left', 'center', 'right']);

function turtleOf(scene: Scene, id: number): TurtleState {
  let t = scene.turtles.get(id);
  if (!t) {
    t = { id, x: 0, y: 0, h: 0, visible: true, shape: 'classic', pc: 'black', fc: 'black', speed: 3 };
    scene.turtles.set(id, t);
  }
  return t;
}

/** Apply one command; returns false if it was rejected as malformed. */
export function applyCommand(scene: Scene, c: Record<string, unknown>): boolean {
  if (!c || typeof c !== 'object') return false;
  scene.commandCount++;
  const t = isNum(c.t) ? c.t : 0;
  switch (c.c) {
    case 'reset':
      scene.items = [];
      scene.turtles = new Map();
      scene.bg = 'white';
      scene.title = '';
      scene.worldW = isNum(c.w) ? c.w : 800;
      scene.worldH = isNum(c.h) ? c.h : 600;
      return true;
    case 'world':
      if (!isNum(c.w) || !isNum(c.h)) return false;
      scene.worldW = Math.min(4000, Math.max(100, c.w));
      scene.worldH = Math.min(4000, Math.max(100, c.h));
      return true;
    case 'bg':
      if (!isCol(c.col)) return false;
      scene.bg = c.col;
      return true;
    case 'title':
      if (!isStr(c.text)) return false;
      scene.title = c.text;
      return true;
    case 'tracer':
      return true;
    case 'clearscreen':
      scene.items = [];
      scene.turtles = new Map();
      scene.bg = 'white';
      return true;
    case 'clear':
      scene.items = scene.items.filter((i) => i.t !== t);
      return true;
    case 'turtle': {
      if (!isNum(c.x) || !isNum(c.y) || !isNum(c.h)) return false;
      const s = turtleOf(scene, t);
      s.x = c.x;
      s.y = c.y;
      s.h = c.h;
      s.visible = c.v !== false;
      if (isStr(c.shape) && SHAPES.has(c.shape)) s.shape = c.shape;
      if (isCol(c.pc)) s.pc = c.pc;
      if (isCol(c.fc)) s.fc = c.fc;
      if (isNum(c.s)) s.speed = Math.max(0, Math.min(10, c.s));
      return true;
    }
    case 'line': {
      if (!isNum(c.x1) || !isNum(c.y1) || !isNum(c.x2) || !isNum(c.y2) || !isCol(c.col) || !isNum(c.w)) return false;
      scene.items.push({ k: 'line', t, x1: c.x1, y1: c.y1, x2: c.x2, y2: c.y2, col: c.col, w: Math.min(200, Math.max(0, c.w)) });
      const s = turtleOf(scene, t);
      s.x = c.x2;
      s.y = c.y2;
      return true;
    }
    case 'move': {
      if (!isNum(c.x) || !isNum(c.y)) return false;
      const s = turtleOf(scene, t);
      s.x = c.x;
      s.y = c.y;
      return true;
    }
    case 'head':
      if (!isNum(c.h)) return false;
      turtleOf(scene, t).h = c.h;
      return true;
    case 'fillstart':
      if (!isNum(c.id)) return false;
      // Placeholder at the position where filling started, so the fill is drawn under the outline.
      scene.items.push({ k: 'fill', t, id: c.id, pts: null, col: 'black' });
      return true;
    case 'fill': {
      if (!isNum(c.id) || !isCol(c.col) || !Array.isArray(c.pts)) return false;
      const pts = (c.pts as unknown[]).filter((p): p is Pt => Array.isArray(p) && p.length === 2 && isNum(p[0]) && isNum(p[1]));
      if (pts.length < 3) return false;
      const holder = findFill(scene, t, c.id);
      if (holder) {
        holder.pts = pts;
        holder.col = c.col;
      } else scene.items.push({ k: 'fill', t, id: c.id, pts, col: c.col });
      return true;
    }
    case 'fillcancel': {
      if (!isNum(c.id)) return false;
      const holder = findFill(scene, t, c.id);
      if (holder) scene.items.splice(scene.items.indexOf(holder), 1);
      return true;
    }
    case 'dot':
      if (!isNum(c.x) || !isNum(c.y) || !isNum(c.size) || !isCol(c.col)) return false;
      scene.items.push({ k: 'dot', t, x: c.x, y: c.y, size: Math.min(2000, Math.max(0, c.size)), col: c.col });
      return true;
    case 'text': {
      if (!isNum(c.x) || !isNum(c.y) || !isStr(c.text, 500) || !isCol(c.col) || !Array.isArray(c.font)) return false;
      const [name, size, style] = c.font as unknown[];
      const fam = isStr(name, 40) ? name.replace(/[^A-Za-z0-9 -]/g, '') || 'Arial' : 'Arial';
      const px = isNum(size) ? Math.min(200, Math.max(4, size)) : 8;
      const st = isStr(style, 20) ? style.toLowerCase() : 'normal';
      const weight = st.includes('bold') ? 'bold ' : '';
      const italic = st.includes('italic') ? 'italic ' : '';
      scene.items.push({
        k: 'text',
        t,
        x: c.x,
        y: c.y,
        text: c.text,
        align: (ALIGN.has(c.align as string) ? c.align : 'left') as 'left' | 'center' | 'right',
        font: `${italic}${weight}${px}pt "${fam}", sans-serif`,
        col: c.col,
      });
      return true;
    }
    case 'stamp':
      if (!isNum(c.x) || !isNum(c.y) || !isNum(c.h) || !isCol(c.pc) || !isCol(c.fc)) return false;
      scene.items.push({ k: 'stamp', t, x: c.x, y: c.y, h: c.h, shape: isStr(c.shape) && SHAPES.has(c.shape) ? c.shape : 'classic', pc: c.pc, fc: c.fc });
      return true;
    default:
      scene.commandCount--;
      return false;
  }
}

function findFill(scene: Scene, t: number, id: number) {
  for (let i = scene.items.length - 1; i >= 0; i--) {
    const it = scene.items[i];
    if (it.k === 'fill' && it.t === t && it.id === id) return it;
  }
  return undefined;
}

/** Parse a JSON batch from the worker; returns the command objects (never throws). */
export function parseBatch(json: string): Record<string, unknown>[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [];
  } catch {
    return [];
  }
}

// ------------------------------------------------------------------ drawing

const SHAPE_POINTS: Record<string, Pt[]> = {
  classic: [[0, 0], [-9, 5], [-7, 0], [-9, -5]],
  arrow: [[10, 0], [0, 10], [0, -10]],
  triangle: [[10, 0], [-7, 8.66], [-7, -8.66]],
  square: [[10, 10], [-10, 10], [-10, -10], [10, -10]],
  turtle: [[16, 0], [14, 2], [10, 1], [7, 4], [9, 7], [8, 9], [5, 6], [1, 7], [-3, 5], [-6, 8], [-8, 6], [-5, 4], [-7, 0], [-5, -4], [-8, -6], [-6, -8], [-3, -5], [1, -7], [5, -6], [8, -9], [9, -7], [7, -4], [10, -1], [14, -2]],
};

export interface View {
  scale: number;
  ox: number;
  oy: number;
}

/** Fit the turtle world into a canvas of the given CSS size, keeping proportions. */
export function viewFor(scene: Scene, width: number, height: number): View {
  const scale = Math.min(width / scene.worldW, height / scene.worldH);
  return { scale, ox: width / 2, oy: height / 2 };
}

export function toScreen(v: View, x: number, y: number): Pt {
  return [v.ox + x * v.scale, v.oy - y * v.scale];
}

function drawItem(ctx: CanvasRenderingContext2D, v: View, it: Item) {
  switch (it.k) {
    case 'line': {
      if (it.w <= 0) return;
      ctx.strokeStyle = it.col;
      ctx.lineWidth = Math.max(0.5, it.w * v.scale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(...toScreen(v, it.x1, it.y1));
      ctx.lineTo(...toScreen(v, it.x2, it.y2));
      ctx.stroke();
      return;
    }
    case 'fill': {
      if (!it.pts) return;
      ctx.fillStyle = it.col;
      ctx.beginPath();
      it.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(...toScreen(v, x, y)) : ctx.lineTo(...toScreen(v, x, y))));
      ctx.closePath();
      ctx.fill('evenodd');
      return;
    }
    case 'dot': {
      ctx.fillStyle = it.col;
      ctx.beginPath();
      const [sx, sy] = toScreen(v, it.x, it.y);
      ctx.arc(sx, sy, Math.max(0.5, (it.size / 2) * v.scale), 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case 'text': {
      ctx.fillStyle = it.col;
      ctx.font = it.font.replace(/(\d+(\.\d+)?)pt/, (_m, n) => `${(parseFloat(n) * 1.333 * v.scale).toFixed(1)}px`);
      ctx.textAlign = it.align;
      ctx.textBaseline = 'alphabetic';
      const [sx, sy] = toScreen(v, it.x, it.y);
      ctx.fillText(it.text, sx, sy);
      return;
    }
    case 'stamp':
      drawShape(ctx, v, it.x, it.y, it.h, it.shape, it.pc, it.fc);
      return;
  }
}

function drawShape(ctx: CanvasRenderingContext2D, v: View, x: number, y: number, h: number, shape: string, pc: string, fc: string) {
  if (shape === 'blank') return;
  const [sx, sy] = toScreen(v, x, y);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate((-h * Math.PI) / 180);
  ctx.fillStyle = fc;
  ctx.strokeStyle = pc;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(0, 0, 10, 0, Math.PI * 2);
  else (SHAPE_POINTS[shape] ?? SHAPE_POINTS.classic).forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, -py) : ctx.lineTo(px, -py)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export interface DrawOptions {
  /** Draw only the first N items (for animation). Default: all. */
  upTo?: number;
  grid?: boolean;
  showTurtles?: boolean;
}

/** Draw the scene onto a canvas whose drawing buffer is width*dpr by height*dpr. */
export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, width: number, height: number, dpr: number, opts: DrawOptions = {}) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const v = viewFor(scene, width, height);
  // Area outside the turtle world is shaded so students can see the edges.
  ctx.fillStyle = '#eef1f6';
  ctx.fillRect(0, 0, width, height);
  const [wx, wy] = toScreen(v, -scene.worldW / 2, scene.worldH / 2);
  ctx.fillStyle = scene.bg;
  ctx.fillRect(wx, wy, scene.worldW * v.scale, scene.worldH * v.scale);
  if (opts.grid) drawGrid(ctx, v, scene);
  const n = Math.min(opts.upTo ?? scene.items.length, scene.items.length);
  for (let i = 0; i < n; i++) drawItem(ctx, v, scene.items[i]);
  if (opts.showTurtles !== false) {
    for (const t of scene.turtles.values()) if (t.visible) drawShape(ctx, v, t.x, t.y, t.h, t.shape, t.pc, t.fc);
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, v: View, scene: Scene) {
  const hw = scene.worldW / 2;
  const hh = scene.worldH / 2;
  ctx.save();
  ctx.lineWidth = 1;
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#7a8599';
  for (let x = -Math.floor(hw / 50) * 50; x <= hw; x += 50) {
    ctx.strokeStyle = x === 0 ? '#9aa6bb' : '#dde3ec';
    ctx.beginPath();
    ctx.moveTo(...toScreen(v, x, hh));
    ctx.lineTo(...toScreen(v, x, -hh));
    ctx.stroke();
    if (x !== 0 && x % 100 === 0) ctx.fillText(String(x), ...toScreen(v, x + 2, -2));
  }
  for (let y = -Math.floor(hh / 50) * 50; y <= hh; y += 50) {
    ctx.strokeStyle = y === 0 ? '#9aa6bb' : '#dde3ec';
    ctx.beginPath();
    ctx.moveTo(...toScreen(v, -hw, y));
    ctx.lineTo(...toScreen(v, hw, y));
    ctx.stroke();
    if (y !== 0 && y % 100 === 0) ctx.fillText(String(y), ...toScreen(v, 2, y - 2));
  }
  ctx.fillText('(0, 0)', ...toScreen(v, 3, -12));
  ctx.restore();
}

/** Export the drawing as a standalone SVG document (for printing an art badge). */
export function sceneToSvg(scene: Scene): string {
  const W = scene.worldW;
  const H = scene.worldH;
  const X = (x: number) => +(x + W / 2).toFixed(2);
  const Y = (y: number) => +(H / 2 - y).toFixed(2);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const out: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, `<rect width="${W}" height="${H}" fill="${esc(scene.bg)}"/>`];
  for (const it of scene.items) {
    if (it.k === 'line' && it.w > 0) out.push(`<line x1="${X(it.x1)}" y1="${Y(it.y1)}" x2="${X(it.x2)}" y2="${Y(it.y2)}" stroke="${esc(it.col)}" stroke-width="${it.w}" stroke-linecap="round"/>`);
    else if (it.k === 'fill' && it.pts) out.push(`<polygon points="${it.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="${esc(it.col)}" fill-rule="evenodd"/>`);
    else if (it.k === 'dot') out.push(`<circle cx="${X(it.x)}" cy="${Y(it.y)}" r="${it.size / 2}" fill="${esc(it.col)}"/>`);
    else if (it.k === 'text') {
      const anchor = it.align === 'center' ? 'middle' : it.align === 'right' ? 'end' : 'start';
      out.push(`<text x="${X(it.x)}" y="${Y(it.y)}" fill="${esc(it.col)}" text-anchor="${anchor}" style="font:${esc(it.font)}">${esc(it.text)}</text>`);
    }
  }
  out.push('</svg>');
  return out.join('\n');
}
