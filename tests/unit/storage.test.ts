import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it } from 'vitest';
import { clearAll, deleteProject, getProject, kvGet, kvKeys, kvSet, listProjects, putProject } from '../../src/storage/db';
import { Sb3Error, safeFileName, validateSb3 } from '../../src/storage/sb3';
import { lessonState } from '../../src/hooks/useProgress';

const ab = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const starter = ab(readFileSync(join(__dirname, '../../public/assets/starters/lb-07-meet-scratch.sb3')));

async function zipOf(files: Record<string, string>): Promise<ArrayBuffer> {
  const z = new JSZip();
  for (const [k, v] of Object.entries(files)) z.file(k, v);
  return z.generateAsync({ type: 'arraybuffer' });
}

describe('IndexedDB storage', () => {
  beforeEach(async () => clearAll());

  it('saves, restores, lists and deletes projects', async () => {
    await putProject({ lessonId: 'a', name: 'A', data: starter, size: starter.byteLength, updatedAt: 1 });
    await putProject({ lessonId: 'b', name: 'B', data: new ArrayBuffer(3), size: 3, updatedAt: 2 });
    const a = await getProject('a');
    expect(a?.size).toBe(starter.byteLength);
    expect(new Uint8Array(a!.data)).toEqual(new Uint8Array(starter));
    expect((await listProjects()).map((p) => p.lessonId)).toEqual(['b', 'a']);
    await deleteProject('a');
    expect(await getProject('a')).toBeUndefined();
  });

  it('stores key/value data and clears everything', async () => {
    await kvSet('progress/x', { check: 'complete' });
    expect(await kvGet('progress/x')).toEqual({ check: 'complete' });
    await putProject({ lessonId: 'c', name: 'C', data: new ArrayBuffer(1), size: 1, updatedAt: 3 });
    await clearAll();
    expect(await kvKeys()).toEqual([]);
    expect(await listProjects()).toEqual([]);
  });

  it('computes lesson state from required parts', () => {
    expect(lessonState(undefined)).toBe('not-started');
    expect(lessonState({ 'hands-on': 'complete' })).toBe('in-progress');
    expect(lessonState({ 'hands-on': 'complete', debug: 'complete', check: 'complete' })).toBe('complete');
  });
});

describe('.sb3 validation', () => {
  it('accepts a real Scratch 3 project', async () => {
    const r = await validateSb3(starter, 'my game.sb3');
    expect(r.hasStage).toBe(true);
    expect(r.sprites).toBeGreaterThan(0);
  });
  const bad: [string, () => Promise<ArrayBuffer>, string, RegExp][] = [
    ['wrong extension', async () => starter, 'project.png', /ends in \.sb3/],
    ['empty file', async () => new ArrayBuffer(0), 'x.sb3', /empty/],
    ['not a zip', async () => ab(new TextEncoder().encode('hello world')), 'x.sb3', /not a ZIP/],
    ['damaged zip', async () => ab(new Uint8Array([0x50, 0x4b, 3, 4, 9, 9, 9, 9])), 'x.sb3', /damaged/],
    ['no project.json', () => zipOf({ 'other.txt': 'hi' }), 'x.sb3', /no project\.json/],
    ['invalid json', () => zipOf({ 'project.json': '{nope' }), 'x.sb3', /not valid/],
    ['no targets', () => zipOf({ 'project.json': '{"targets":[]}' }), 'x.sb3', /no Stage or sprites/],
    ['no stage', () => zipOf({ 'project.json': '{"targets":[{"isStage":false}]}' }), 'x.sb3', /no Stage/],
    ['wrong version', () => zipOf({ 'project.json': '{"targets":[{"isStage":true}],"meta":{"semver":"2.0.0"}}' }), 'x.sb3', /unsupported Scratch version/],
  ];
  it.each(bad)('rejects %s with a helpful message', async (_n, make, name, msg) => {
    const data = await make();
    await expect(validateSb3(data, name)).rejects.toThrow(Sb3Error);
    await expect(validateSb3(data, name)).rejects.toThrow(msg);
  });
  it('rejects files over 50 MB', async () => {
    await expect(validateSb3(new ArrayBuffer(50 * 1024 * 1024 + 1), 'big.sb3')).rejects.toThrow(/50 MB/);
  });
  it('makes safe download names', () => {
    expect(safeFileName('My Game! <v2>')).toBe('my-game-v2');
    expect(safeFileName('***')).toBe('project');
  });
});
