/**
 * Local file tools for the Foundation capstones (Weeks 62–64). Everything runs
 * in this browser on files the student chooses; nothing is uploaded and the
 * original files are never changed (a browser page cannot change them).
 */

export const IMAGE_MAX_BYTES = 15 * 1024 * 1024;
export const IMAGE_MAX_SIDE = 4096;
export const CARTOON_WORK_SIDE = 1200;
export const DUP_MAX_FILES = 200;
export const DUP_MAX_FILE_BYTES = 25 * 1024 * 1024;
export const DUP_MAX_TOTAL_BYTES = 300 * 1024 * 1024;

export type Check = { ok: true } | { ok: false; error: string };

const JPEG = ['image/jpeg', 'image/pjpeg'];
const CARTOON_TYPES = [...JPEG, 'image/png', 'image/webp'];

/** Check the bytes really start like a JPEG / PNG / WebP file (not just the name). */
export function sniffImage(head: Uint8Array): 'jpeg' | 'png' | 'webp' | null {
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpeg';
  if (head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return 'png';
  if (head.length >= 12 && String.fromCharCode(...head.slice(0, 4)) === 'RIFF' && String.fromCharCode(...head.slice(8, 12)) === 'WEBP') return 'webp';
  return null;
}

export function checkImageFile(file: { name: string; type: string; size: number }, head: Uint8Array, mode: 'convert' | 'cartoon'): Check {
  const allowed = mode === 'convert' ? JPEG : CARTOON_TYPES;
  const nameOk = mode === 'convert' ? /\.(jpe?g)$/i.test(file.name) : /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!nameOk || (file.type && !allowed.includes(file.type)))
    return { ok: false, error: mode === 'convert' ? `"${file.name}" is not a JPG file. Choose a .jpg or .jpeg photo.` : `"${file.name}" is not a JPG, PNG or WebP picture.` };
  if (file.size === 0) return { ok: false, error: `"${file.name}" is empty.` };
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, error: `"${file.name}" is too big (${(file.size / 1048576).toFixed(1)} MB). The limit is 15 MB.` };
  const kind = sniffImage(head);
  if (!kind || (mode === 'convert' && kind !== 'jpeg')) return { ok: false, error: `"${file.name}" does not look like a real ${mode === 'convert' ? 'JPG' : 'picture'} file inside.` };
  return { ok: true };
}

/** New file name for a converted or cartoonified picture (the original keeps its name). */
export function outputName(name: string, mode: 'convert' | 'cartoon'): string {
  const base = name.replace(/\.[^.]+$/, '').replace(/[^\w.-]+/g, '-').slice(0, 80) || 'picture';
  return mode === 'convert' ? `${base}.png` : `${base}-cartoon.png`;
}

export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/**
 * A simple "cartoon" effect, like combining Pillow's SMOOTH and CONTOUR filters:
 * 1. smooth (box blur) so small details melt away,
 * 2. reduce the colours to a few flat levels (posterise),
 * 3. find edges with the Sobel operator and draw them as dark outlines.
 */
export function cartoonify(src: Pixels, opts: { levels?: number; edge?: number; blur?: number } = {}): Pixels {
  const { width: w, height: h } = src;
  const levels = Math.max(2, Math.min(opts.levels ?? 5, 16));
  const edgeT = opts.edge ?? 90;
  const blurR = Math.max(0, Math.min(opts.blur ?? 1, 4));
  const smooth = boxBlur(src, blurR);
  const out = new Uint8ClampedArray(src.data.length);
  const step = 255 / (levels - 1);
  const grey = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = smooth[i * 4];
    const g = smooth[i * 4 + 1];
    const b = smooth[i * 4 + 2];
    grey[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    out[i * 4] = Math.round(r / step) * step;
    out[i * 4 + 1] = Math.round(g / step) * step;
    out[i * 4 + 2] = Math.round(b / step) * step;
    out[i * 4 + 3] = src.data[i * 4 + 3];
  }
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -grey[i - w - 1] - 2 * grey[i - 1] - grey[i + w - 1] + grey[i - w + 1] + 2 * grey[i + 1] + grey[i + w + 1];
      const gy = -grey[i - w - 1] - 2 * grey[i - w] - grey[i - w + 1] + grey[i + w - 1] + 2 * grey[i + w] + grey[i + w + 1];
      if (Math.hypot(gx, gy) > edgeT) {
        out[i * 4] = 25;
        out[i * 4 + 1] = 25;
        out[i * 4 + 2] = 25;
      }
    }
  }
  return { width: w, height: h, data: out };
}

function boxBlur(src: Pixels, r: number): Uint8ClampedArray {
  if (r === 0) return src.data;
  const { width: w, height: h, data } = src;
  const tmp = new Float32Array(data.length);
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const xx = Math.min(w - 1, Math.max(0, x + k));
          sum += data[(y * w + xx) * 4 + c];
          n++;
        }
        tmp[(y * w + x) * 4 + c] = sum / n;
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const yy = Math.min(h - 1, Math.max(0, y + k));
          sum += tmp[(yy * w + x) * 4 + c];
          n++;
        }
        out[(y * w + x) * 4 + c] = sum / n;
      }
      out[(y * w + x) * 4 + 3] = data[(y * w + x) * 4 + 3];
    }
  }
  return out;
}

/** Fit a picture inside max×max, keeping its shape. */
export function fitSize(w: number, h: number, max: number): { width: number; height: number } {
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) };
}

// ------------------------------------------------------------------ duplicates

export interface FileLike {
  name: string;
  size: number;
  lastModified?: number;
  arrayBuffer(): Promise<ArrayBuffer>;
  webkitRelativePath?: string;
}

export interface DuplicateGroup {
  hash: string;
  size: number;
  files: { name: string; path: string }[];
}

export interface DuplicateReport {
  scanned: number;
  totalBytes: number;
  groups: DuplicateGroup[];
  skipped: { name: string; reason: string }[];
  wastedBytes: number;
}

export async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Find files with identical contents: group by size first (cheap), then hash
 * only files that share a size. Never deletes, moves or changes anything.
 */
export async function findDuplicates(files: FileLike[], onProgress?: (done: number, total: number) => void): Promise<DuplicateReport> {
  const skipped: { name: string; reason: string }[] = [];
  let list = files.slice(0, DUP_MAX_FILES);
  for (const f of files.slice(DUP_MAX_FILES)) skipped.push({ name: f.name, reason: `only the first ${DUP_MAX_FILES} files are checked` });
  let total = 0;
  list = list.filter((f) => {
    if (f.size > DUP_MAX_FILE_BYTES) {
      skipped.push({ name: f.name, reason: 'bigger than 25 MB' });
      return false;
    }
    if (total + f.size > DUP_MAX_TOTAL_BYTES) {
      skipped.push({ name: f.name, reason: 'the 300 MB total limit was reached' });
      return false;
    }
    total += f.size;
    return true;
  });
  const bySize = new Map<number, FileLike[]>();
  for (const f of list) bySize.set(f.size, [...(bySize.get(f.size) ?? []), f]);
  const candidates = [...bySize.values()].filter((g) => g.length > 1).flat();
  const byHash = new Map<string, { size: number; files: FileLike[] }>();
  let done = 0;
  for (const f of candidates) {
    const h = await sha256Hex(await f.arrayBuffer());
    const g = byHash.get(h) ?? { size: f.size, files: [] };
    g.files.push(f);
    byHash.set(h, g);
    onProgress?.(++done, candidates.length);
  }
  const groups = [...byHash.entries()]
    .filter(([, g]) => g.files.length > 1)
    .map(([hash, g]) => ({ hash, size: g.size, files: g.files.map((f) => ({ name: f.name, path: f.webkitRelativePath || f.name })) }))
    .sort((a, b) => b.size * (b.files.length - 1) - a.size * (a.files.length - 1));
  const wastedBytes = groups.reduce((n, g) => n + g.size * (g.files.length - 1), 0);
  return { scanned: list.length, totalBytes: total, groups, skipped, wastedBytes };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

export function reportText(r: DuplicateReport): string {
  const lines = [
    'Duplicate File Report (GIAST CodeLab, made in your browser)',
    `Files checked: ${r.scanned} (${formatBytes(r.totalBytes)})`,
    `Duplicate groups: ${r.groups.length}`,
    `Space used by extra copies: ${formatBytes(r.wastedBytes)}`,
    'Nothing was deleted, moved or changed.',
    '',
  ];
  r.groups.forEach((g, i) => {
    lines.push(`Group ${i + 1}: ${g.files.length} identical files, ${formatBytes(g.size)} each (SHA-256 ${g.hash.slice(0, 16)}…)`);
    for (const f of g.files) lines.push(`  - ${f.path}`);
    lines.push('');
  });
  if (r.skipped.length) {
    lines.push('Not checked:');
    for (const s of r.skipped) lines.push(`  - ${s.name}: ${s.reason}`);
  }
  return lines.join('\n');
}
