// @vitest-environment node
/** Unit tests for the Advanced Program helpers: ML maths, the ZIP writer, the capstone plan format and Web Lab files. */
import { describe, expect, it } from 'vitest';
import { CAPSTONE_FORMAT, CAPSTONE_SECTIONS, parsePlanJson, planToJson, planToMarkdown, sanitizePlan } from '../../src/activities/advanced';
import { confusion, knn, leastSquares, mse } from '../../src/activities/ml';
import { fileLanguage, filesSize } from '../../src/weblab/files';
import { MOCK_BASE, MOCK_ENDPOINTS } from '../../src/weblab/mockApi';
import { crc32, makeZip } from '../../src/weblab/zip';

describe('confusion()', () => {
  const items = [
    { score: 0.95, actual: true },
    { score: 0.88, actual: true },
    { score: 0.81, actual: true },
    { score: 0.7, actual: false },
    { score: 0.62, actual: true },
    { score: 0.45, actual: true },
    { score: 0.35, actual: false },
    { score: 0.05, actual: false },
  ];
  it('counts the four outcomes and computes the metrics', () => {
    const c = confusion(items, 0.6);
    expect([c.tp, c.fp, c.tn, c.fn]).toEqual([4, 1, 2, 1]);
    expect(c.accuracy).toBeCloseTo(6 / 8);
    expect(c.precision).toBeCloseTo(0.8);
    expect(c.recall).toBeCloseTo(0.8);
  });
  it('treats score == threshold as positive and handles no positive predictions', () => {
    expect(confusion([{ score: 0.5, actual: true }], 0.5).tp).toBe(1);
    const none = confusion(items, 1.1);
    expect(none.precision).toBe(0);
    expect(none.recall).toBe(0);
    expect(confusion([], 0.5).accuracy).toBe(0);
  });
  it('trades precision for recall as the threshold rises', () => {
    const low = confusion(items, 0.3);
    const high = confusion(items, 0.85);
    expect(high.precision).toBeGreaterThanOrEqual(low.precision);
    expect(high.recall).toBeLessThan(low.recall);
  });
});

describe('knn()', () => {
  const pts = [
    { x: 0, y: 0, label: 'a' },
    { x: 1, y: 0, label: 'a' },
    { x: 5, y: 5, label: 'b' },
    { x: 6, y: 5, label: 'b' },
    { x: 5, y: 6, label: 'b' },
  ] as const;
  it('finds the k nearest points and takes a majority vote', () => {
    const r = knn([...pts], { x: 0.4, y: 0.2 }, 3);
    expect(r.neighbours.map((n) => n.index)).toEqual([0, 1, 2]);
    expect(r.votes).toEqual({ a: 2, b: 1 });
    expect(r.label).toBe('a');
    expect(knn([...pts], { x: 5.2, y: 5.1 }, 1).label).toBe('b');
  });
  it('clamps k and breaks a tied vote towards the nearest label', () => {
    expect(knn([...pts], { x: 0, y: 0 }, 99).neighbours).toHaveLength(5);
    expect(knn([...pts], { x: 0, y: 0 }, 0).neighbours).toHaveLength(1);
    const tie = knn([{ x: 0, y: 0, label: 'a' }, { x: 3, y: 0, label: 'b' }], { x: 1, y: 0 }, 2);
    expect(tie.label).toBe('a');
    expect(() => knn([], { x: 0, y: 0 }, 1)).toThrow();
  });
  it('matches the Euclidean distance', () => {
    expect(knn([{ x: 1, y: 2, label: 'p' }], { x: 4, y: 6 }, 1).neighbours[0].distance).toBe(5);
  });
});

describe('leastSquares() and mse()', () => {
  it('recovers an exact line', () => {
    const pts = [0, 1, 2, 3].map((x) => ({ x, y: 2 * x + 1 }));
    const { m, b } = leastSquares(pts);
    expect(m).toBeCloseTo(2);
    expect(b).toBeCloseTo(1);
    expect(mse(pts, m, b)).toBeCloseTo(0);
  });
  it('gives the lowest mean squared error of any line', () => {
    const pts = [{ x: 0.5, y: 34 }, { x: 1, y: 45 }, { x: 2, y: 52 }, { x: 3, y: 61 }, { x: 4, y: 70 }, { x: 5.5, y: 77 }];
    const { m, b } = leastSquares(pts);
    const best = mse(pts, m, b);
    for (const [dm, db] of [[0.5, 0], [-0.5, 0], [0, 2], [0, -2]]) expect(mse(pts, m + dm, b + db)).toBeGreaterThan(best);
  });
  it('rejects fewer than two points and survives equal x values', () => {
    expect(() => leastSquares([{ x: 1, y: 1 }])).toThrow();
    expect(leastSquares([{ x: 2, y: 1 }, { x: 2, y: 3 }])).toEqual({ m: 0, b: 2 });
  });
});

/** Read a stored ZIP back (enough of the format to check what makeZip wrote). */
function readZip(bytes: Uint8Array): { name: string; content: string; crc: number }[] {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocd = bytes.length - 22;
  expect(dv.getUint32(eocd, true)).toBe(0x06054b50);
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out = [];
  for (let i = 0; i < count; i++) {
    expect(dv.getUint32(p, true)).toBe(0x02014b50);
    const crc = dv.getUint32(p + 16, true);
    const size = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extra = dv.getUint16(p + 30, true);
    const comment = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    expect(dv.getUint32(local, true)).toBe(0x04034b50);
    const lName = dv.getUint16(local + 26, true);
    const lExtra = dv.getUint16(local + 28, true);
    const start = local + 30 + lName + lExtra;
    out.push({ name, content: dec.decode(bytes.subarray(start, start + size)), crc });
    p += 46 + nameLen + extra + comment;
  }
  return out;
}

describe('makeZip()', () => {
  it('uses the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });
  it('writes files (with folders and UTF-8 names) that read back exactly', () => {
    const files = [
      { name: 'index.html', content: '<!DOCTYPE html><p>Hi</p>' },
      { name: 'js/app.js', content: 'console.log("ok ✓")' },
      { name: 'notes-é.txt', content: '' },
    ];
    const back = readZip(makeZip(files, new Date(2026, 11, 11, 10, 30, 0)));
    expect(back.map((f) => [f.name, f.content])).toEqual(files.map((f) => [f.name, f.content]));
    for (const f of back) expect(f.crc).toBe(crc32(new TextEncoder().encode(f.content)));
  });
});

describe('capstone plan format', () => {
  it('keeps only known sections with string values, capped in length', () => {
    expect(sanitizePlan(null)).toEqual({});
    expect(sanitizePlan([1, 2])).toEqual({});
    expect(sanitizePlan('text')).toEqual({});
    const p = sanitizePlan({ problem: 'Too many lost homework tasks', users: 42, hacker: '<script>', reflection: 'x'.repeat(50_000) });
    expect(Object.keys(p).sort()).toEqual(['problem', 'reflection']);
    expect(p.reflection!.length).toBeLessThan(50_000);
  });
  it('round-trips through the export format and rejects other files', () => {
    const plan = { problem: 'Students lose track of homework.', testing: '3 testers, 4 issues fixed.' };
    const json = planToJson(plan, new Date('2026-12-11T00:00:00Z'));
    expect(JSON.parse(json)).toMatchObject({ format: CAPSTONE_FORMAT, version: 1, exportedAt: '2026-12-11T00:00:00.000Z' });
    expect(parsePlanJson(json)).toEqual(plan);
    expect(() => parsePlanJson('not json')).toThrow(/not valid JSON/);
    expect(() => parsePlanJson('{"format":"other"}')).toThrow(/not a GIAST capstone plan/);
    expect(() => parsePlanJson(JSON.stringify({ format: CAPSTONE_FORMAT, version: 2, sections: {} }))).toThrow(/newer version/);
  });
  it('exports every section to Markdown', () => {
    const md = planToMarkdown({ problem: 'A real problem.' });
    expect(CAPSTONE_SECTIONS).toHaveLength(9);
    for (const s of CAPSTONE_SECTIONS) expect(md).toContain(`## ${s.label}`);
    expect(md).toContain('A real problem.');
    expect(md).toContain('_Not written yet._');
  });
});

describe('Web Lab helpers', () => {
  it('detects file languages and sizes', () => {
    expect(fileLanguage('index.HTML')).toBe('html');
    expect(fileLanguage('style.css')).toBe('css');
    expect(fileLanguage('main.mjs')).toBe('javascript');
    expect(fileLanguage('data.json')).toBe('text');
    expect(filesSize([{ name: 'a.js', content: '1234' }])).toBe(8);
  });
  it('documents a mock API on a reserved example domain only', () => {
    expect(MOCK_BASE).toBe('https://api.example.com');
    expect(MOCK_ENDPOINTS.length).toBeGreaterThan(5);
  });
});
