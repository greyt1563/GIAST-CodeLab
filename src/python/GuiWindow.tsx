/**
 * Draws a CodeLab Browser GUI window (the tkinter-style module in
 * src/python/py/tkinter) with ordinary HTML and SVG, and sends the student's
 * clicks, typing and key presses back to the Python program.
 * This is a compatibility layer, not real Tkinter.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { GuiEvent } from './protocol';

export interface GuiFont {
  family: string;
  size: number;
  style: string;
}
export interface GuiLayout {
  mgr: 'pack' | 'grid' | 'place';
  side?: string;
  fill?: string;
  expand?: boolean;
  padx?: [number, number];
  pady?: [number, number];
  ipadx?: [number, number];
  ipady?: [number, number];
  anchor?: string;
  row?: number;
  column?: number;
  rowspan?: number;
  columnspan?: number;
  sticky?: string;
  x?: number;
  y?: number;
  relx?: number;
  rely?: number;
}
export interface GuiItem {
  id: number;
  kind: 'rectangle' | 'oval' | 'line' | 'text' | 'polygon' | 'arc';
  coords: number[];
  opts: Record<string, unknown>;
  tags: string[];
}
export interface GuiWidget {
  id: number;
  type: 'tk' | 'frame' | 'labelframe' | 'label' | 'button' | 'entry' | 'text' | 'listbox' | 'canvas';
  parent: number | null;
  layout: GuiLayout | null;
  text: string;
  bg?: string | null;
  fg?: string | null;
  font?: GuiFont | null;
  width?: number | string | null;
  height?: number | string | null;
  state?: string;
  relief?: string | null;
  padx?: number | null;
  pady?: number | null;
  anchor?: string | null;
  justify?: string | null;
  wraplength?: number | null;
  keys: string[];
  clicks: boolean;
  // per type
  title?: string;
  w?: number;
  h?: number;
  value?: string;
  show?: string | null;
  items?: GuiItem[] | string[];
  selected?: number[];
}
export interface GuiSnapshot {
  open: boolean;
  root?: number;
  /** Notebook: the run number of the cell that opened the window (0 for a lesson program). */
  run?: number;
  widgets?: GuiWidget[];
  dialogs?: { kind: 'info' | 'warning' | 'error'; title: string; message: string }[];
}

/** Accept only plain colour names and #hex colours (anything else falls back to the default). */
export function safeColour(c: unknown): string | undefined {
  if (typeof c !== 'string') return undefined;
  const s = c.trim().replace(/\s+/g, '').toLowerCase();
  if (/^#[0-9a-f]{3,12}$/.test(s)) return s.length === 13 ? `#${s.slice(1, 3)}${s.slice(5, 7)}${s.slice(9, 11)}` : s;
  if (/^[a-z]{3,24}[0-9]?$/.test(s)) return s.replace(/[0-9]$/, '');
  return undefined;
}

const FONT_MAP: Record<string, string> = {
  arial: 'Arial, Helvetica, sans-serif',
  helvetica: 'Helvetica, Arial, sans-serif',
  courier: '"Courier New", monospace',
  'courier new': '"Courier New", monospace',
  consolas: 'Consolas, monospace',
  times: '"Times New Roman", serif',
  'times new roman': '"Times New Roman", serif',
  verdana: 'Verdana, sans-serif',
  'comic sans ms': '"Comic Sans MS", cursive',
  georgia: 'Georgia, serif',
};

export function fontCss(f: GuiFont | null | undefined): CSSProperties {
  if (!f) return {};
  const fam = FONT_MAP[f.family.toLowerCase()] ?? (/^[a-z0-9 ]{1,40}$/i.test(f.family) ? `"${f.family}", sans-serif` : undefined);
  return {
    fontFamily: fam,
    fontSize: `${Math.round(f.size * 1.33)}px`,
    fontWeight: /bold/.test(f.style) ? 700 : undefined,
    fontStyle: /italic/.test(f.style) ? 'italic' : undefined,
    textDecoration: /underline/.test(f.style) ? 'underline' : undefined,
  };
}

/** Browser key → Tk keysym. */
export function keysymOf(e: { key: string }): string {
  const map: Record<string, string> = {
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
    Enter: 'Return',
    ' ': 'space',
    Escape: 'Escape',
    Backspace: 'BackSpace',
    Tab: 'Tab',
    Delete: 'Delete',
  };
  return map[e.key] ?? (e.key.length === 1 ? e.key : e.key);
}

const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function CanvasView({ w, onEvent }: { w: GuiWidget; onEvent: (e: GuiEvent) => void }) {
  const width = num(Number(w.width), 300);
  const height = num(Number(w.height), 200);
  const items = (w.items ?? []) as GuiItem[];
  const els = items.map((it) => {
    const o = it.opts;
    const fill = it.kind === 'line' ? undefined : safeColour(o.fill) ?? (it.kind === 'text' ? 'black' : 'none');
    const stroke = it.kind === 'line' ? safeColour(o.fill) ?? 'black' : it.kind === 'text' ? undefined : o.outline === '' ? 'none' : safeColour(o.outline) ?? 'black';
    const sw = num(Number(o.width), 1);
    const c = it.coords;
    const common = { key: it.id, 'data-kind': it.kind, 'data-item': it.id, 'data-tags': it.tags.join(' ') } as const;
    if (o.state === 'hidden') return null;
    switch (it.kind) {
      case 'rectangle': {
        const [x1, y1, x2, y2] = c;
        return <rect {...common} x={Math.min(x1, x2)} y={Math.min(y1, y2)} width={Math.abs(x2 - x1)} height={Math.abs(y2 - y1)} fill={fill} stroke={stroke} strokeWidth={sw} />;
      }
      case 'oval':
      case 'arc': {
        const [x1, y1, x2, y2] = c;
        return <ellipse {...common} cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} rx={Math.abs(x2 - x1) / 2} ry={Math.abs(y2 - y1) / 2} fill={fill} stroke={stroke} strokeWidth={sw} />;
      }
      case 'line': {
        const pts = [];
        for (let i = 0; i + 1 < c.length; i += 2) pts.push(`${c[i]},${c[i + 1]}`);
        return <polyline {...common} points={pts.join(' ')} fill="none" stroke={stroke} strokeWidth={sw} strokeDasharray={Array.isArray(o.dash) ? (o.dash as number[]).join(' ') : undefined} />;
      }
      case 'polygon': {
        const pts = [];
        for (let i = 0; i + 1 < c.length; i += 2) pts.push(`${c[i]},${c[i + 1]}`);
        return <polygon {...common} points={pts.join(' ')} fill={safeColour(o.fill) ?? 'black'} stroke={o.outline ? safeColour(o.outline) : 'none'} strokeWidth={sw} />;
      }
      case 'text': {
        const anchor = String(o.anchor ?? 'center');
        const ta = anchor.includes('w') ? 'start' : anchor.includes('e') ? 'end' : 'middle';
        const db = anchor.startsWith('n') ? 'hanging' : anchor.startsWith('s') ? 'text-after-edge' : 'central';
        const f = o.font as GuiFont | undefined;
        return (
          <text {...common} x={c[0]} y={c[1]} fill={fill} textAnchor={ta} dominantBaseline={db} style={fontCss(f ?? { family: 'Arial', size: 10, style: '' })}>
            {String(o.text ?? '')}
          </text>
        );
      }
      default:
        return null;
    }
  });
  return (
    <svg
      className="gui-canvas"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Canvas with ${items.length} shapes`}
      data-testid="gui-canvas"
      data-items={items.length}
      style={{ background: safeColour(w.bg) ?? 'white', maxWidth: '100%' }}
      onClick={
        w.clicks
          ? (e) => {
              const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
              const sx = width / (r.width || width);
              onEvent({ kind: 'click', widget: w.id, x: Math.round((e.clientX - r.left) * sx), y: Math.round((e.clientY - r.top) * sx) });
            }
          : undefined
      }
    >
      {els}
    </svg>
  );
}

function EntryView({ w, label, onInput, onEvent }: { w: GuiWidget; label: string; onInput: (id: number, v: string) => void; onEvent: (e: GuiEvent) => void }) {
  const [value, setValue] = useState(w.value ?? '');
  useEffect(() => setValue(w.value ?? ''), [w.value]);
  const chars = w.width ? Math.max(4, Math.min(Number(w.width), 80)) : 20;
  return (
    <input
      type={w.show ? 'password' : 'text'}
      className="gui-entry"
      aria-label={label}
      value={value}
      size={chars}
      disabled={w.state === 'disabled'}
      data-widget-id={w.id}
      style={{ ...fontCss(w.font), background: safeColour(w.bg), color: safeColour(w.fg) }}
      onChange={(e) => {
        setValue(e.target.value);
        onInput(w.id, e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && w.keys.includes('Return')) {
          e.preventDefault();
          e.stopPropagation();
          onEvent({ kind: 'key', keysym: 'Return', char: '\r' });
        }
      }}
    />
  );
}

function TextView({ w, label, onInput }: { w: GuiWidget; label: string; onInput: (id: number, v: string) => void }) {
  const [value, setValue] = useState(w.value ?? '');
  useEffect(() => setValue(w.value ?? ''), [w.value]);
  return (
    <textarea
      className="gui-text"
      aria-label={label}
      value={value}
      cols={w.width ? Math.min(Number(w.width), 100) : 40}
      rows={w.height ? Math.min(Number(w.height), 40) : 6}
      data-widget-id={w.id}
      style={{ ...fontCss(w.font), background: safeColour(w.bg), color: safeColour(w.fg) }}
      onChange={(e) => {
        setValue(e.target.value);
        onInput(w.id, e.target.value);
      }}
    />
  );
}

export function GuiWindow({ snapshot, onEvent, onInput }: { snapshot: GuiSnapshot; onEvent: (e: GuiEvent) => void; onInput: (widget: number, value: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const widgets = useMemo(() => snapshot.widgets ?? [], [snapshot.widgets]);
  const byParent = useMemo(() => {
    const m = new Map<number, GuiWidget[]>();
    for (const w of widgets) {
      if (w.parent == null || !w.layout) continue;
      const list = m.get(w.parent) ?? [];
      list.push(w);
      m.set(w.parent, list);
    }
    return m;
  }, [widgets]);
  const root = widgets.find((w) => w.type === 'tk');
  const boundKeys = useMemo(() => new Set(widgets.flatMap((w) => w.keys)), [widgets]);

  useEffect(() => {
    if (snapshot.open && boundKeys.size) ref.current?.focus({ preventScroll: true });
    // focus once when a keyboard app opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot.open, boundKeys.size > 0]);

  if (!root)
    return snapshot.open ? null : (
      <div className="gui-window" data-testid="gui-window" data-open="false">
        <p className="gui-closed">This window is closed. Press ▶ Run to start the program again.</p>
      </div>
    );

  const labelFor = (siblings: GuiWidget[], w: GuiWidget) => {
    const i = siblings.indexOf(w);
    for (let j = i - 1; j >= 0; j--) if (siblings[j].type === 'label' && siblings[j].text) return siblings[j].text;
    return 'Text box';
  };

  const renderWidget = (w: GuiWidget, siblings: GuiWidget[]): ReactNode => {
    const style: CSSProperties = { ...fontCss(w.font), background: safeColour(w.bg), color: safeColour(w.fg) };
    const lay = w.layout!;
    const pad: CSSProperties = {
      marginLeft: lay.padx?.[0],
      marginRight: lay.padx?.[1],
      marginTop: lay.pady?.[0],
      marginBottom: lay.pady?.[1],
      paddingLeft: lay.ipadx?.[0],
      paddingRight: lay.ipadx?.[1],
      paddingTop: lay.ipady?.[0],
      paddingBottom: lay.ipady?.[1],
    };
    const fill = lay.fill === 'x' || lay.fill === 'both' || (lay.sticky ?? '').includes('e') && (lay.sticky ?? '').includes('w');
    const wrap: CSSProperties = { ...pad, alignSelf: fill ? 'stretch' : lay.anchor === 'w' ? 'flex-start' : lay.anchor === 'e' ? 'flex-end' : undefined };
    if (lay.mgr === 'grid') {
      wrap.gridRow = `${(lay.row ?? 0) + 1} / span ${lay.rowspan ?? 1}`;
      wrap.gridColumn = `${(lay.column ?? 0) + 1} / span ${lay.columnspan ?? 1}`;
      const st = lay.sticky ?? '';
      wrap.justifySelf = st.includes('e') && st.includes('w') ? 'stretch' : st.includes('w') ? 'start' : st.includes('e') ? 'end' : 'center';
    }
    if (lay.mgr === 'place') {
      wrap.position = 'absolute';
      wrap.left = lay.relx !== undefined ? `calc(${lay.relx * 100}% + ${lay.x ?? 0}px)` : lay.x;
      wrap.top = lay.rely !== undefined ? `calc(${lay.rely * 100}% + ${lay.y ?? 0}px)` : lay.y;
      if (lay.anchor === 'center') wrap.transform = 'translate(-50%, -50%)';
    }
    let inner: ReactNode;
    switch (w.type) {
      case 'label':
        inner = (
          <span className="gui-label" style={{ ...style, maxWidth: w.wraplength ? `${w.wraplength}px` : undefined, padding: `${w.pady ?? 0}px ${w.padx ?? 0}px` }} data-widget-id={w.id}>
            {w.text}
          </span>
        );
        break;
      case 'button':
        inner = (
          <button
            type="button"
            className="gui-button"
            style={{ ...style, minWidth: w.width ? `${Number(w.width)}ch` : undefined, padding: w.padx || w.pady ? `${w.pady ?? 2}px ${w.padx ?? 8}px` : undefined }}
            disabled={w.state === 'disabled'}
            data-widget-id={w.id}
            onClick={() => onEvent({ kind: 'command', widget: w.id })}
          >
            {w.text || 'Button'}
          </button>
        );
        break;
      case 'entry':
        inner = <EntryView w={w} label={labelFor(siblings, w)} onInput={onInput} onEvent={onEvent} />;
        break;
      case 'text':
        inner = <TextView w={w} label={labelFor(siblings, w)} onInput={onInput} />;
        break;
      case 'listbox': {
        const items = (w.items ?? []) as string[];
        inner = (
          <ul className="gui-listbox" role="listbox" aria-label={labelFor(siblings, w)} data-widget-id={w.id} style={style}>
            {items.map((t, i) => (
              <li
                key={`${i}-${t}`}
                role="option"
                aria-selected={w.selected?.includes(i) ?? false}
                tabIndex={0}
                onClick={() => onEvent({ kind: 'select', widget: w.id, index: i })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEvent({ kind: 'select', widget: w.id, index: i });
                }}
              >
                {t}
              </li>
            ))}
          </ul>
        );
        break;
      }
      case 'canvas':
        inner = <CanvasView w={w} onEvent={onEvent} />;
        break;
      case 'frame':
      case 'labelframe':
        inner = (
          <div className={`gui-frame ${w.type}`} style={{ ...style, borderWidth: w.relief && w.relief !== 'flat' ? 2 : undefined, borderStyle: w.relief && w.relief !== 'flat' ? 'solid' : undefined, minWidth: w.width ? Number(w.width) : undefined, minHeight: w.height ? Number(w.height) : undefined, padding: `${w.pady ?? 0}px ${w.padx ?? 0}px` }} data-widget-id={w.id}>
            {w.type === 'labelframe' && w.text && <span className="gui-legend">{w.text}</span>}
            {renderChildren(w.id)}
          </div>
        );
        break;
      default:
        inner = null;
    }
    return (
      <div key={w.id} className={`gui-cell gui-${lay.mgr}`} style={wrap}>
        {inner}
      </div>
    );
  };

  const renderChildren = (parentId: number): ReactNode => {
    const kids = byParent.get(parentId) ?? [];
    if (!kids.length) return null;
    const grid = kids.filter((k) => k.layout?.mgr === 'grid');
    const place = kids.filter((k) => k.layout?.mgr === 'place');
    const pack = kids.filter((k) => k.layout?.mgr === 'pack');
    // pack: top/bottom stack vertically; runs of left/right sit in one row.
    const rows: { side: string; list: GuiWidget[] }[] = [];
    for (const k of pack.filter((p) => p.layout?.side !== 'bottom')) {
      const side = k.layout?.side === 'left' || k.layout?.side === 'right' ? 'row' : 'col';
      const last = rows[rows.length - 1];
      if (side === 'row' && last && last.side === 'row') last.list.push(k);
      else rows.push({ side, list: [k] });
    }
    for (const k of pack.filter((p) => p.layout?.side === 'bottom').reverse()) rows.push({ side: 'col', list: [k] });
    return (
      <>
        {pack.length > 0 && (
          <div className="gui-pack">
            {rows.map((r, i) =>
              r.side === 'row' ? (
                <div key={i} className="gui-pack-row">
                  {r.list.filter((k) => k.layout?.side !== 'right').map((k) => renderWidget(k, pack))}
                  <span className="gui-spacer" />
                  {r.list.filter((k) => k.layout?.side === 'right').reverse().map((k) => renderWidget(k, pack))}
                </div>
              ) : (
                renderWidget(r.list[0], pack)
              ),
            )}
          </div>
        )}
        {grid.length > 0 && <div className="gui-grid">{grid.map((k) => renderWidget(k, grid))}</div>}
        {place.map((k) => renderWidget(k, place))}
      </>
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keysym = keysymOf(e);
    const target = e.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
    if (!(boundKeys.has(keysym) || boundKeys.has('*'))) return;
    if (typing && keysym.length === 1) return; // letters typed into a box are not shortcuts
    if (typing && keysym === 'Return') return; // handled by the Entry itself
    if (!typing || /^(Up|Down|Left|Right)$/.test(keysym)) e.preventDefault();
    onEvent({ kind: 'key', keysym, char: e.key.length === 1 ? e.key : '' });
  };

  return (
    <div
      ref={ref}
      className="gui-window"
      role="application"
      aria-roledescription="app window"
      aria-label={`${root.title || 'tk'} (app window)`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-testid="gui-window"
      data-open={snapshot.open ? 'true' : 'false'}
    >
      <div className="gui-titlebar">
        <span className="gui-title" data-testid="gui-title">
          {root.title || 'tk'}
        </span>
        {boundKeys.size > 0 && <span className="small gui-keyhint">Click here first, then use the keyboard</span>}
        <button type="button" className="gui-close" aria-label="Close the app window" onClick={() => onEvent({ kind: 'close' })} disabled={!snapshot.open}>
          ×
        </button>
      </div>
      {(snapshot.dialogs ?? []).map((d, i) => (
        <p key={i} className={`gui-dialog ${d.kind}`} role={d.kind === 'error' ? 'alert' : 'status'}>
          <strong>{d.title}</strong> {d.message}
        </p>
      ))}
      <div className="gui-body" style={{ width: root.w, minHeight: root.h, background: safeColour(root.bg) ?? undefined, position: 'relative' }}>
        {renderChildren(root.id)}
      </div>
      {!snapshot.open && <p className="gui-closed">This window is closed. Press ▶ Run to start the program again.</p>}
    </div>
  );
}
