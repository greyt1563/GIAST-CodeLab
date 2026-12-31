/**
 * Python Lab notebook: how cells are kept as one ordinary .py file, and small
 * helpers for their output. Cells are separated by "# %%" lines (the format
 * Jupyter tools and VS Code use), so My Work, backups and Download .py keep
 * working, and code saved before the notebook existed opens as a single cell.
 */

export const CELL_MARKER = '# %%';
const MARKER_LINE = /^# ?%%.*$/;

const trimEnd = (code: string) => code.replace(/\n+$/, '');

/** Split a saved program into cells. A program without markers is one cell. Always returns at least one cell. */
export function parseCells(source: string): string[] {
  const parts: string[][] = [[]];
  let marked = false;
  for (const line of source.split('\n')) {
    if (MARKER_LINE.test(line)) {
      marked = true;
      parts.push([]);
    } else parts[parts.length - 1].push(line);
  }
  if (!marked) return [source];
  const cells = parts.map((lines) => trimEnd(lines.join('\n')));
  // Nothing before the first marker is normal; anything else there is kept as a cell.
  if (!cells[0].trim()) cells.shift();
  return cells;
}

/** Join cells into one .py program. */
export function serializeCells(cells: string[]): string {
  if (cells.length === 1) return cells[0];
  return cells.map((code) => `${CELL_MARKER}\n${trimEnd(code)}\n`).join('\n');
}

export type OutputLine = { kind: 'out' | 'err' | 'info' | 'friendly' | 'value'; text: string };

const MAX_OUTPUT_CHARS = 60_000;

/** Add text to a cell's output: printed text joins the previous piece, and very long output loses its start. */
export function appendOutput(lines: OutputLine[], line: OutputLine): OutputLine[] {
  const last = lines[lines.length - 1];
  const joins = last && last.kind === line.kind && (line.kind === 'out' || line.kind === 'err');
  let next = joins ? [...lines.slice(0, -1), { kind: line.kind, text: last.text + line.text }] : [...lines, line];
  let total = next.reduce((n, l) => n + l.text.length, 0);
  while (total > MAX_OUTPUT_CHARS && next.length > 1) {
    total -= next[0].text.length;
    next = next.slice(1);
  }
  return next;
}

/** Tracebacks name cells by id ("<cell-7>"); show the number the cell has on the page. */
export function nameCells(traceback: string, order: number[]): string {
  return traceback.replace(/<cell-(\d+)>/g, (_m, id) => {
    const at = order.indexOf(Number(id));
    return at < 0 ? 'a deleted cell' : `Cell ${at + 1}`;
  });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does this code create the name at the left edge (assignment, def, class, import or for loop)? */
export function definesName(code: string, name: string): boolean {
  const n = escape(name);
  return new RegExp(
    `^(?:(?:[\\w\\s,]+,\\s*)?${n}\\s*(?:,[\\w\\s,]+)?=(?!=)|(?:async\\s+)?def\\s+${n}\\b|class\\s+${n}\\b|import\\s+(?:.*,\\s*)?(?:${n}\\b|\\S+\\s+as\\s+${n}\\b)|from\\s+\\S+\\s+import\\s+.*\\b${n}\\b|for\\s+${n}\\s+in\\b)`,
    'm',
  ).test(code);
}

/** For "name is not defined": the first other cell that would create the name but has not run yet (its position), or -1. */
export function cellToRunFirst(message: string, cells: { code: string; hasRun: boolean }[], failed: number): number {
  const name = /name '([^']+)' is not defined/.exec(message)?.[1];
  if (!name) return -1;
  return cells.findIndex((c, i) => i !== failed && !c.hasRun && definesName(c.code, name));
}
