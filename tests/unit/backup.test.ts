/** "Download All My Work" ZIP and "Restore from a backup" (src/storage/backup.ts). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it } from 'vitest';
import { completeLesson, emptyLearner, type LearnerState } from '../../src/progress/model';
import { listPython, loadPython, savePython } from '../../src/python/files';
import { applyBackup, BACKUP_FORMAT, buildBackupZip, collectBackup, isBackupKey, readBackup, safeSegment, safeZipPath, type BackupSource } from '../../src/storage/backup';
import { clearAll, getProject, kvGet, kvSet, putProject } from '../../src/storage/db';
import { APP_VERSION } from '../../src/version';
import { loadWeb } from '../../src/weblab/files';

const ab = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const sb3 = ab(readFileSync(join(__dirname, '../../public/assets/starters/lb-07-meet-scratch.sb3')));
const NOW = new Date(Date.UTC(2026, 11, 11, 12));
const none = { scratch: new Set<string>(), python: new Set<string>(), web: new Set<string>() };

function source(): BackupSource {
  const learner = completeLesson(emptyLearner(), { lesson: { id: 'logic-bloom/week-07', moduleKey: 'logic-bloom/m', loop: false, game: false, hasWorkspace: true }, parts: {}, how: 'manual', now: 1, today: '2026-12-11', modules: {} });
  return {
    projects: [{ lessonId: 'logic-bloom/week-07', name: 'Meet Scratch', data: sb3, size: sb3.byteLength, updatedAt: 1 }],
    python: [
      { slot: 'lab', name: 'Python Lab playground', code: 'print("hi")\n', updatedAt: 2 },
      { slot: 'foundation/week-05', name: 'Python Lab playground', code: 'print(2)\n', updatedAt: 3 },
    ],
    web: [{ slot: 'lab', name: 'Web Lab playground', updatedAt: 4, files: [ { name: 'index.html', content: '<p>Hi</p><script src="js/App.js"></script>' }, { name: 'js/App.js', content: 'for (;;) break;' } ] }],
    learner,
    kv: { 'logic-bloom/week-07/check': [1, 2], 'progress/logic-bloom/week-07': { check: 'complete' } },
    webStore: { lab: { score: '3' } },
  };
}

const toAb = (u: Uint8Array) => ab(u);

beforeEach(async () => clearAll());

describe('backup ZIP', () => {
  it('has a manifest, README, the real project files and progress, and opens in a standard unzip library', async () => {
    const { zip, manifest } = buildBackupZip(source(), APP_VERSION, NOW);
    const z = await JSZip.loadAsync(zip);
    const names = Object.keys(z.files).filter((n) => !z.files[n].dir).sort();
    expect(names).toEqual(['README.txt', 'data/progress.json', 'manifest.json', 'python/python-lab-playground-2.py', 'python/python-lab-playground.py', 'scratch/meet-scratch.sb3', 'web/web-lab-playground/index.html', 'web/web-lab-playground/js/App.js']);
    const m = JSON.parse(await z.file('manifest.json')!.async('string'));
    expect(m).toEqual(JSON.parse(JSON.stringify(manifest)));
    expect(m.format).toBe(BACKUP_FORMAT);
    expect(m.counts).toEqual({ scratch: 1, python: 2, web: 1, lessonsCompleted: 1, answers: 2 });
    expect(new Uint8Array(await z.file('scratch/meet-scratch.sb3')!.async('uint8array'))).toEqual(new Uint8Array(sb3));
    expect(await z.file('README.txt')!.async('string')).toMatch(/no passwords/i);
    for (const n of names) expect(n === 'README.txt' || n === 'manifest.json' || n.startsWith('data/') || safeZipPath(n)).toBe(true);
  });

  it('collects only CodeLab work from storage (allow-list), never other keys', async () => {
    await putProject({ lessonId: 'logic-bloom/week-07', name: 'Meet Scratch', data: sb3, size: sb3.byteLength, updatedAt: 1 });
    await savePython('lab', 'print(1)', 'Python Lab playground');
    await kvSet('logic-bloom/week-01/hands-on', [1]);
    await kvSet('weblab:v1:store:lab', { a: 1 });
    await kvSet('learner:v1:corrupt:1', { secret: 'old' });
    await kvSet('someone-elses-token', 'abc');
    const src = await collectBackup();
    expect(src.projects).toHaveLength(1);
    expect(src.python).toHaveLength(1);
    expect(Object.keys(src.kv)).toEqual(['logic-bloom/week-01/hands-on']);
    expect(src.webStore).toEqual({ lab: { a: 1 } });
    const text = new TextDecoder().decode(buildBackupZip(src, APP_VERSION, NOW).zip);
    expect(text).not.toMatch(/someone-elses-token|corrupt/);
    expect(isBackupKey('progress/x')).toBe(true);
    expect(isBackupKey('python:code:lab')).toBe(false);
  });

  it('file names are safe', () => {
    expect(safeSegment('../../etc/passwd')).toBe('etcpasswd');
    expect(safeSegment('   ')).toBe('project');
    expect(safeSegment('My Game!!')).toBe('my-game');
    expect(safeZipPath('scratch/a.sb3')).toBe(true);
    expect(safeZipPath('scratch/../x')).toBe(false);
    expect(safeZipPath('/etc/x')).toBe(false);
    expect(safeZipPath('web\\a')).toBe(false);
    expect(safeZipPath('other/a')).toBe(false);
  });

  it('app version matches package.json', () => {
    expect(APP_VERSION).toBe(JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8')).version);
  });
});

describe('restore', () => {
  it('round-trips everything into an empty browser', async () => {
    const r = await readBackup(toAb(buildBackupZip(source(), APP_VERSION, NOW).zip), none);
    if (!r.ok) throw new Error(r.error);
    expect(r.plan.skipped).toEqual([]);
    expect(r.plan.items.map((i) => `${i.kind}:${i.slot}:${i.exists}`)).toEqual(['scratch:logic-bloom/week-07:false', 'python:lab:false', 'python:foundation/week-05:false', 'web:lab:false']);
    let merged: LearnerState | undefined;
    const res = await applyBackup(r.plan, 'keep', (s) => (merged = s));
    expect(res).toEqual({ added: 4, replaced: 0, kept: 0, answers: 2 });
    expect(new Uint8Array((await getProject('logic-bloom/week-07'))!.data)).toEqual(new Uint8Array(sb3));
    expect((await loadPython('foundation/week-05'))?.code).toBe('print(2)\n');
    expect((await loadWeb('lab'))?.files.map((f) => f.name)).toEqual(['index.html', 'js/App.js']);
    expect(await kvGet('logic-bloom/week-07/check')).toEqual([1, 2]);
    expect(await kvGet('weblab:v1:store:lab')).toEqual({ score: '3' });
    expect(merged?.completions['logic-bloom/week-07']).toBeTruthy();
  });

  it('never silently overwrites: "keep" leaves existing work alone, "replace" swaps it', async () => {
    await savePython('lab', 'print("mine")', 'Python Lab playground');
    await kvSet('logic-bloom/week-07/check', ['mine']);
    const existing = { scratch: new Set<string>(), python: new Set(['lab']), web: new Set<string>() };
    const data = toAb(buildBackupZip(source(), APP_VERSION, NOW).zip);
    let r = await readBackup(data, existing);
    if (!r.ok) throw new Error(r.error);
    expect(r.plan.items.find((i) => i.kind === 'python' && i.slot === 'lab')?.exists).toBe(true);
    const keep = await applyBackup(r.plan, 'keep', () => undefined);
    expect(keep.kept).toBe(1);
    expect((await loadPython('lab'))?.code).toBe('print("mine")');
    expect(await kvGet('logic-bloom/week-07/check')).toEqual(['mine']);
    r = await readBackup(data, existing);
    if (!r.ok) throw new Error(r.error);
    const rep = await applyBackup(r.plan, 'replace', () => undefined);
    expect(rep.replaced).toBe(1);
    expect((await loadPython('lab'))?.code).toBe('print("hi")\n');
    expect((await listPython()).length).toBe(2);
  });

  it('restores a Scratch Lab project (slot "lab") as well as lesson projects', async () => {
    const src = source();
    src.projects.push({ lessonId: 'lab', name: 'Scratch Lab project', data: sb3, size: sb3.byteLength, updatedAt: 5 });
    const r = await readBackup(toAb(buildBackupZip(src, APP_VERSION, NOW).zip), none);
    if (!r.ok) throw new Error(r.error);
    expect(r.plan.skipped).toEqual([]);
    await applyBackup(r.plan, 'keep', () => undefined);
    expect((await getProject('lab'))?.name).toBe('Scratch Lab project');
    expect((await getProject('logic-bloom/week-07'))?.name).toBe('Meet Scratch');
  });

  it('rejects files that are not CodeLab backups', async () => {
    const bad = async (files: Record<string, string>) => {
      const z = new JSZip();
      for (const [k, v] of Object.entries(files)) z.file(k, v);
      return readBackup(await z.generateAsync({ type: 'arraybuffer' }), none);
    };
    expect(await readBackup(new ArrayBuffer(0), none)).toMatchObject({ ok: false });
    expect(await readBackup(new TextEncoder().encode('not a zip').buffer as ArrayBuffer, none)).toMatchObject({ ok: false, error: expect.stringMatching(/not a ZIP/) });
    expect(await bad({ 'x.txt': 'hi' })).toMatchObject({ ok: false, error: expect.stringMatching(/manifest/) });
    expect(await bad({ 'manifest.json': '{oops' })).toMatchObject({ ok: false, error: expect.stringMatching(/damaged/) });
    expect(await bad({ 'manifest.json': JSON.stringify({ format: 'other' }) })).toMatchObject({ ok: false });
    expect(await bad({ 'manifest.json': JSON.stringify({ format: BACKUP_FORMAT, version: 9, items: [] }) })).toMatchObject({ ok: false, error: expect.stringMatching(/newer version/) });
  });

  it('skips unsafe, unknown or damaged entries and keeps the rest', async () => {
    const z = new JSZip();
    const items = [
      { kind: 'python', slot: 'lab', name: 'ok', updatedAt: 1, path: 'python/ok.py', bytes: 1 },
      { kind: 'python', slot: 'foundation/week-05', name: 'evil', updatedAt: 1, path: 'python/../../evil.py', bytes: 1 },
      { kind: 'python', slot: 'made-up/week-01', name: 'unknown', updatedAt: 1, path: 'python/u.py', bytes: 1 },
      { kind: 'scratch', slot: 'logic-bloom/week-07', name: 'broken', updatedAt: 1, path: 'scratch/b.sb3', bytes: 1 },
      { kind: 'web', slot: 'lab', name: 'climb', updatedAt: 1, path: 'web/x/', files: ['../../x.html'], bytes: 1 },
      { kind: 'python', slot: 'foundation/week-06', name: 'binary', updatedAt: 1, path: 'python/bin.py', bytes: 1 },
    ];
    z.file('manifest.json', JSON.stringify({ format: BACKUP_FORMAT, version: 1, items }));
    z.file('python/ok.py', 'print(1)');
    z.file('python/u.py', 'print(1)');
    z.file('scratch/b.sb3', 'not a zip');
    z.file('python/bin.py', new Uint8Array([0, 159, 146, 150]));
    z.file('data/progress.json', JSON.stringify({ learner: { version: 1 }, kv: { 'progress/a': {}, 'python:code:lab': 'sneaky' }, webStore: { 'bad/slot': 1 } }));
    const r = await readBackup(await z.generateAsync({ type: 'arraybuffer' }), none);
    if (!r.ok) throw new Error(r.error);
    expect(r.plan.items.map((i) => i.name)).toEqual(['ok']);
    expect(r.plan.skipped).toHaveLength(6);
    expect(Object.keys(r.plan.kv)).toEqual(['progress/a']);
    expect(r.plan.webStore).toEqual({});
  });
});
