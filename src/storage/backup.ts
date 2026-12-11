/**
 * "Download All My Work" and "Restore from a backup".
 *
 * A backup is a ZIP file (format described in docs/PROJECT_BACKUP_FORMAT.md):
 *   manifest.json            what is inside, with counts and one entry per project
 *   README.txt               plain-language notes for children and parents
 *   scratch/<name>.sb3       Scratch projects (the real .sb3 files)
 *   python/<name>.py         Python programs
 *   web/<name>/<files>       Web Lab projects (HTML, CSS, JavaScript…)
 *   data/progress.json       lesson progress, stars, badges, activity answers
 *
 * Only GIAST CodeLab's own data is exported, chosen by an allow-list of
 * storage keys: never cookies, tokens, passwords or other sites' data (the app
 * has none of those, and nothing outside its own IndexedDB is read).
 *
 * Restoring never silently overwrites: the plan lists what already exists, and
 * the learner chooses "keep what is on this device" or "replace". Progress is
 * always merged, so it can only grow.
 */
import JSZip from 'jszip';
import { ALL_LESSONS } from '../courses';
import type { WebFile } from '../courses/types';
import { emptyLearner, parseLearner, type LearnerState } from '../progress/model';
import { checkPyBytes, listPython, PY_MAX_BYTES, pyKey, type StoredPython } from '../python/files';
import { listWeb, WEB_CODE_PREFIX, WEB_MAX_BYTES, WEB_STORE_PREFIX, type StoredWeb } from '../weblab/files';
import { makeZip } from '../weblab/zip';
import { kvGet, kvKeys, kvSet, listProjects, putProject, type StoredProject } from './db';
import { MAX_SB3_BYTES, validateSb3 } from './sb3';

export const BACKUP_FORMAT = 'giast-codelab-backup';
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 200 * 1024 * 1024;
const MAX_DATA_BYTES = 20 * 1024 * 1024;

export type ItemKind = 'scratch' | 'python' | 'web';

export interface ManifestItem {
  kind: ItemKind;
  /** Where the project belongs: a lesson id, or "lab" for the Python Lab / Web Lab playground. */
  slot: string;
  name: string;
  updatedAt: number;
  /** Path inside the ZIP: a file (scratch, python) or a folder ending in "/" (web). */
  path: string;
  /** Web projects: the file names inside the folder. */
  files?: string[];
  bytes: number;
}

export interface Manifest {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  app: 'GIAST CodeLab';
  appVersion: string;
  createdAt: string;
  counts: { scratch: number; python: number; web: number; lessonsCompleted: number; answers: number };
  items: ManifestItem[];
  data: 'data/progress.json';
}

export interface ProgressData {
  learner: LearnerState;
  /** Activity answers and per-lesson part progress, by storage key. */
  kv: Record<string, unknown>;
  /** What Web Lab pages saved with localStorage, by slot. */
  webStore: Record<string, unknown>;
}

export interface BackupSource {
  projects: StoredProject[];
  python: (StoredPython & { slot: string })[];
  web: (StoredWeb & { slot: string })[];
  learner: LearnerState;
  kv: Record<string, unknown>;
  webStore: Record<string, unknown>;
}

const COURSE_KEY = /^(logic-bloom|young-innovators|foundation|advanced)\//;
/** Storage keys that hold learner work and are exported (allow-list). */
export const isBackupKey = (k: string) => k.startsWith('progress/') || COURSE_KEY.test(k);

const LESSON_IDS = new Set(ALL_LESSONS.map((l) => l.id));
const validSlot = (kind: ItemKind, slot: string) => LESSON_IDS.has(slot) || (slot === 'lab' && kind !== 'scratch');

/** A file or folder name that is safe on every system and cannot climb out of its folder. */
export function safeSegment(name: string, fallback = 'project'): string {
  const s = name
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/^[.-]+/, '')
    .replace(/\.+$/, '')
    .toLowerCase()
    .slice(0, 60);
  return s || fallback;
}

/** A path inside the backup is safe: relative, no "..", no backslashes or drive letters, known top folder. */
export function safeZipPath(path: string): boolean {
  if (!/^(scratch|python|web)\//.test(path)) return false;
  if (path.includes('\\') || path.includes('\0') || /^[a-z]:/i.test(path)) return false;
  return path.split('/').every((seg, i, all) => (seg === '' ? i === all.length - 1 : seg !== '.' && seg !== '..'));
}

function unique(base: string, ext: string, used: Set<string>): string {
  let n = 1;
  let p = `${base}${ext}`;
  while (used.has(p)) p = `${base}-${++n}${ext}`;
  used.add(p);
  return p;
}

const README = (m: Manifest) => `GIAST CodeLab: all my work
==========================

Made on ${m.createdAt.slice(0, 10)} with GIAST CodeLab ${m.appVersion}.

What is inside
--------------
scratch/   ${m.counts.scratch} Scratch project(s). Open a .sb3 file in Scratch (File > Load from your computer).
python/    ${m.counts.python} Python program(s). Open a .py file in Python Lab (Open .py) or any Python editor.
web/       ${m.counts.web} Web Lab project(s). Open index.html in a web browser, or load the files in Web Lab.
data/      Your lesson progress, stars, badges and activity answers (progress.json).
manifest.json  A list of everything in this file, used by "Restore from a backup".

To put everything back into CodeLab on this or another computer, go to
My Work > Back up and restore > Restore from a backup, and choose this ZIP file.

This file contains only your GIAST CodeLab work. It has no passwords, cookies
or account details (CodeLab has no accounts).
`;

/** Build the backup ZIP (pure: no storage access, so it is unit-tested directly). */
export function buildBackupZip(src: BackupSource, appVersion: string, now = new Date()): { zip: Uint8Array<ArrayBuffer>; manifest: Manifest } {
  const files: { name: string; content: string | Uint8Array }[] = [];
  const items: ManifestItem[] = [];
  const used = new Set<string>();
  for (const p of src.projects) {
    const path = unique(`scratch/${safeSegment(p.name)}`, '.sb3', used);
    const data = new Uint8Array(p.data);
    files.push({ name: path, content: data });
    items.push({ kind: 'scratch', slot: p.lessonId, name: p.name, updatedAt: p.updatedAt, path, bytes: data.length });
  }
  for (const p of src.python) {
    const path = unique(`python/${safeSegment(p.name, 'my-program')}`, '.py', used);
    files.push({ name: path, content: p.code });
    items.push({ kind: 'python', slot: p.slot, name: p.name, updatedAt: p.updatedAt, path, bytes: new TextEncoder().encode(p.code).length });
  }
  for (const p of src.web) {
    const folder = unique(`web/${safeSegment(p.name)}`, '/', used);
    const names: string[] = [];
    let bytes = 0;
    for (const f of p.files) {
      // Keep the learner's own file names (pages link to them) when they are safe; otherwise clean them.
      const clean = /^[\w.\- ]+(\/[\w.\- ]+)*$/.test(f.name) && safeZipPath(`web/${f.name}`) ? f.name : f.name.split('/').map((x) => safeSegment(x, 'file')).join('/');
      const name = unique(clean, '', new Set(names));
      names.push(name);
      files.push({ name: folder + name, content: f.content });
      bytes += new TextEncoder().encode(f.content).length;
    }
    items.push({ kind: 'web', slot: p.slot, name: p.name, updatedAt: p.updatedAt, path: folder, files: names, bytes });
  }
  const progress: ProgressData = { learner: src.learner, kv: src.kv, webStore: src.webStore };
  const manifest: Manifest = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: 'GIAST CodeLab',
    appVersion,
    createdAt: now.toISOString(),
    counts: {
      scratch: src.projects.length,
      python: src.python.length,
      web: src.web.length,
      lessonsCompleted: Object.keys(src.learner.completions).length,
      answers: Object.keys(src.kv).length,
    },
    items,
    data: 'data/progress.json',
  };
  files.unshift({ name: 'README.txt', content: README(manifest) });
  files.unshift({ name: 'manifest.json', content: JSON.stringify(manifest, null, 2) });
  files.push({ name: 'data/progress.json', content: JSON.stringify(progress, null, 2) });
  return { zip: makeZip(files, now), manifest };
}

/** Read everything to back up from this browser's GIAST CodeLab storage. */
export async function collectBackup(): Promise<BackupSource> {
  const [projects, python, web, keys] = await Promise.all([listProjects(), listPython(), listWeb(), kvKeys()]);
  const kv: Record<string, unknown> = {};
  const webStore: Record<string, unknown> = {};
  for (const k of keys) {
    if (isBackupKey(k)) kv[k] = await kvGet(k);
    else if (k.startsWith(WEB_STORE_PREFIX)) webStore[k.slice(WEB_STORE_PREFIX.length)] = await kvGet(k);
  }
  const parsed = parseLearner(await kvGet('learner:v1'));
  return { projects, python, web, learner: parsed.state, kv, webStore };
}

/* ------------------------------------------------------------------ */
/* Restore                                                             */
/* ------------------------------------------------------------------ */

export interface PlanItem {
  kind: ItemKind;
  slot: string;
  name: string;
  updatedAt: number;
  /** True when this device already has a project in the same place. */
  exists: boolean;
  scratch?: ArrayBuffer;
  code?: string;
  files?: WebFile[];
}

export interface RestorePlan {
  manifest: Manifest;
  items: PlanItem[];
  learner?: LearnerState;
  kv: Record<string, unknown>;
  webStore: Record<string, unknown>;
  /** Things in the file that were left out, in plain words. */
  skipped: string[];
}

export type ReadResult = { ok: true; plan: RestorePlan } | { ok: false; error: string };

export interface ExistingWork {
  scratch: Set<string>;
  python: Set<string>;
  web: Set<string>;
}

/** Check a backup file and work out what restoring it would do. Nothing is written. */
export async function readBackup(data: ArrayBuffer, existing: ExistingWork): Promise<ReadResult> {
  if (data.byteLength === 0) return { ok: false, error: 'This file is empty.' };
  if (data.byteLength > MAX_BACKUP_BYTES) return { ok: false, error: 'This file is larger than 200 MB, which is too big for a CodeLab backup.' };
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    return { ok: false, error: 'This is not a ZIP file, or it is damaged. Choose the ZIP file that “Download All My Work” made.' };
  }
  const mf = zip.file('manifest.json');
  if (!mf) return { ok: false, error: 'This ZIP file is not a GIAST CodeLab backup (it has no manifest.json).' };
  let manifest: Manifest;
  try {
    manifest = JSON.parse(await mf.async('string'));
  } catch {
    return { ok: false, error: 'The backup’s manifest.json is damaged.' };
  }
  if (!manifest || manifest.format !== BACKUP_FORMAT) return { ok: false, error: 'This ZIP file is not a GIAST CodeLab backup.' };
  if (manifest.version !== BACKUP_VERSION) return { ok: false, error: `This backup was made by a newer version of CodeLab (format ${String(manifest.version)}). Update CodeLab and try again.` };
  if (!Array.isArray(manifest.items)) return { ok: false, error: 'The backup’s manifest.json is damaged.' };

  const items: PlanItem[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();
  for (const it of manifest.items) {
    const label = typeof it?.name === 'string' ? `“${it.name.slice(0, 80)}”` : 'A project';
    if (!it || !['scratch', 'python', 'web'].includes(it.kind) || typeof it.slot !== 'string' || typeof it.path !== 'string' || typeof it.name !== 'string') {
      skipped.push(`${label}: its entry in the manifest is damaged.`);
      continue;
    }
    if (!safeZipPath(it.path)) {
      skipped.push(`${label}: it has an unsafe file path.`);
      continue;
    }
    if (!validSlot(it.kind, it.slot)) {
      skipped.push(`${label}: it belongs to a lesson that this version of CodeLab does not have.`);
      continue;
    }
    const key = `${it.kind}:${it.slot}`;
    if (seen.has(key)) {
      skipped.push(`${label}: the backup has two projects for the same place.`);
      continue;
    }
    seen.add(key);
    const updatedAt = Number.isFinite(it.updatedAt) ? it.updatedAt : Date.now();
    const name = it.name.slice(0, 200);
    if (it.kind === 'scratch') {
      const f = zip.file(it.path);
      if (!f) {
        skipped.push(`${label}: the file is missing.`);
        continue;
      }
      const bytes = await f.async('arraybuffer');
      if (bytes.byteLength > MAX_SB3_BYTES) {
        skipped.push(`${label}: the file is too big.`);
        continue;
      }
      try {
        await validateSb3(bytes, 'project.sb3');
      } catch (e) {
        skipped.push(`${label}: ${(e as Error).message}`);
        continue;
      }
      items.push({ kind: 'scratch', slot: it.slot, name, updatedAt, exists: existing.scratch.has(it.slot), scratch: bytes });
    } else if (it.kind === 'python') {
      const f = zip.file(it.path);
      if (!f) {
        skipped.push(`${label}: the file is missing.`);
        continue;
      }
      const bytes = await f.async('uint8array');
      const check = bytes.length > PY_MAX_BYTES ? { ok: false as const, error: 'the program is longer than 100 KB.' } : checkPyBytes(bytes);
      if (!check.ok) {
        skipped.push(`${label}: ${check.error}`);
        continue;
      }
      items.push({ kind: 'python', slot: it.slot, name, updatedAt, exists: existing.python.has(it.slot), code: check.code });
    } else {
      const names = Array.isArray(it.files) ? it.files.filter((n): n is string => typeof n === 'string') : [];
      const files: WebFile[] = [];
      let size = 0;
      let bad = '';
      for (const n of names) {
        const path = it.path + n;
        if (!it.path.endsWith('/') || !safeZipPath(path)) {
          bad = 'it has an unsafe file path.';
          break;
        }
        const f = zip.file(path);
        if (!f) {
          bad = `the file ${n} is missing.`;
          break;
        }
        const content = await f.async('string');
        size += n.length + content.length;
        files.push({ name: n, content } as WebFile);
      }
      if (!bad && !files.length) bad = 'it has no files.';
      if (!bad && size > WEB_MAX_BYTES) bad = 'the files are larger than 200 KB.';
      if (bad) {
        skipped.push(`${label}: ${bad}`);
        continue;
      }
      items.push({ kind: 'web', slot: it.slot, name, updatedAt, exists: existing.web.has(it.slot), files });
    }
  }

  let learner: LearnerState | undefined;
  const kv: Record<string, unknown> = {};
  const webStore: Record<string, unknown> = {};
  const df = zip.file('data/progress.json');
  if (df) {
    const text = await df.async('string');
    if (text.length > MAX_DATA_BYTES) skipped.push('Progress and answers: the data file is too big.');
    else
      try {
        const d = JSON.parse(text) as Partial<ProgressData>;
        const parsed = parseLearner(d.learner);
        if (parsed.ok) learner = parsed.state;
        else skipped.push('Progress, stars and badges: the saved record is damaged.');
        let dropped = 0;
        for (const [k, v] of Object.entries(d.kv ?? {})) {
          if (isBackupKey(k) && v !== undefined) kv[k] = v;
          else dropped++;
        }
        for (const [slot, v] of Object.entries(d.webStore ?? {})) if (validSlot('web', slot)) webStore[slot] = v;
        if (dropped) skipped.push(`${dropped} saved value(s) that are not CodeLab answers or progress.`);
      } catch {
        skipped.push('Progress and answers: the data file is damaged.');
      }
  }
  return { ok: true, plan: { manifest, items, learner, kv, webStore, skipped } };
}

export type RestoreMode = 'keep' | 'replace';

export interface RestoreResult {
  added: number;
  replaced: number;
  kept: number;
  answers: number;
}

/**
 * Write a checked plan. "keep": projects that already exist on this device are
 * left alone (the backup's copy is not used); "replace": the backup's copy
 * wins. Progress is merged in both modes (see mergeLearners).
 */
export async function applyBackup(plan: RestorePlan, mode: RestoreMode, mergeLearner: (s: LearnerState) => void): Promise<RestoreResult> {
  const r: RestoreResult = { added: 0, replaced: 0, kept: 0, answers: 0 };
  for (const it of plan.items) {
    if (it.exists && mode === 'keep') {
      r.kept++;
      continue;
    }
    if (it.kind === 'scratch' && it.scratch) await putProject({ lessonId: it.slot, name: it.name, data: it.scratch, size: it.scratch.byteLength, updatedAt: it.updatedAt });
    else if (it.kind === 'python' && it.code !== undefined) await kvSet(pyKey(it.slot), { code: it.code, updatedAt: it.updatedAt, name: it.name } satisfies StoredPython);
    else if (it.kind === 'web' && it.files) await kvSet(WEB_CODE_PREFIX + it.slot, { files: it.files, updatedAt: it.updatedAt, name: it.name } satisfies StoredWeb);
    if (it.exists) r.replaced++;
    else r.added++;
  }
  const keys = new Set(await kvKeys());
  for (const [k, v] of Object.entries(plan.kv)) {
    if (keys.has(k) && mode === 'keep') continue;
    await kvSet(k, v);
    r.answers++;
  }
  for (const [slot, v] of Object.entries(plan.webStore)) {
    const k = WEB_STORE_PREFIX + slot;
    if (keys.has(k) && mode === 'keep') continue;
    await kvSet(k, v);
  }
  if (plan.learner) mergeLearner(plan.learner);
  return r;
}

export const emptySource = (): BackupSource => ({ projects: [], python: [], web: [], learner: emptyLearner(), kv: {}, webStore: {} });
