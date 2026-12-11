// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { lineDiff } from '../../src/activities/foundation';
import { cartoonify, checkImageFile, findDuplicates, fitSize, formatBytes, outputName, reportText, sha256Hex, sniffImage, type FileLike } from '../../src/tools/localFiles';

const JPG_HEAD = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);
const PNG_HEAD = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TEXT_HEAD = new TextEncoder().encode('hello world!');

describe('image file checks', () => {
  it('sniffs real image bytes', () => {
    expect(sniffImage(JPG_HEAD)).toBe('jpeg');
    expect(sniffImage(PNG_HEAD)).toBe('png');
    expect(sniffImage(new TextEncoder().encode('RIFF....WEBPVP8 '))).toBe('webp');
    expect(sniffImage(TEXT_HEAD)).toBeNull();
  });

  it('accepts a JPG for conversion and rejects everything else with a clear message', () => {
    expect(checkImageFile({ name: 'cat.JPG', type: 'image/jpeg', size: 1000 }, JPG_HEAD, 'convert')).toEqual({ ok: true });
    const png = checkImageFile({ name: 'cat.png', type: 'image/png', size: 1000 }, PNG_HEAD, 'convert');
    expect(png.ok).toBe(false);
    const fake = checkImageFile({ name: 'notes.jpg', type: 'image/jpeg', size: 100 }, TEXT_HEAD, 'convert');
    expect(fake).toMatchObject({ ok: false });
    expect(!fake.ok && fake.error).toMatch(/does not look like a real JPG/);
    expect(checkImageFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }, JPG_HEAD, 'convert')).toMatchObject({ ok: false });
    const big = checkImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: 16 * 1024 * 1024 }, JPG_HEAD, 'convert');
    expect(!big.ok && big.error).toMatch(/too big/);
  });

  it('accepts JPG, PNG and WebP for the cartoonifier', () => {
    expect(checkImageFile({ name: 'me.png', type: 'image/png', size: 10 }, PNG_HEAD, 'cartoon')).toEqual({ ok: true });
    expect(checkImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 10 }, TEXT_HEAD, 'cartoon').ok).toBe(false);
  });

  it('names outputs without touching the original name', () => {
    expect(outputName('Beach Day.jpeg', 'convert')).toBe('Beach-Day.png');
    expect(outputName('dog.jpg', 'cartoon')).toBe('dog-cartoon.png');
    expect(fitSize(4000, 2000, 1200)).toEqual({ width: 1200, height: 600 });
    expect(fitSize(300, 200, 1200)).toEqual({ width: 300, height: 200 });
  });
});

describe('cartoonify', () => {
  it('posterises colours and draws dark outlines at edges, leaving the input unchanged', () => {
    const w = 20;
    const h = 10;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const v = x < 10 ? 40 + x : 210 + (x % 3); // two regions with slight noise
        data.set([v, v, v, 255], i);
      }
    const before = data.slice();
    const out = cartoonify({ width: w, height: h, data }, { levels: 3, edge: 60 });
    expect(data).toEqual(before);
    expect(out.width).toBe(w);
    expect(out.data).toHaveLength(data.length);
    const at = (x: number, y: number) => out.data[(y * w + x) * 4];
    const distinct = new Set<number>();
    for (let x = 0; x < w; x++) distinct.add(at(x, 5));
    expect(distinct.size).toBeLessThanOrEqual(4); // a few flat levels plus the outline colour
    expect(at(10, 5)).toBeLessThan(60); // the boundary is dark
    expect(at(2, 5)).toBe(at(4, 5)); // flat region
    for (let i = 3; i < out.data.length; i += 4) expect(out.data[i]).toBe(255);
  });
});

describe('duplicate finder', () => {
  const file = (name: string, text: string, path?: string): FileLike => {
    const bytes = new TextEncoder().encode(text);
    return { name, size: bytes.length, webkitRelativePath: path, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer };
  };

  it('hashes with SHA-256', async () => {
    expect(await sha256Hex(new TextEncoder().encode('abc').buffer as ArrayBuffer)).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('groups identical contents (not names), reports wasted space and never changes files', async () => {
    const files = [file('a.txt', 'hello'), file('copy of a.txt', 'hello', 'backup/copy of a.txt'), file('b.txt', 'world'), file('c.txt', 'hellp'), file('a2.txt', 'hello')];
    const progress: number[] = [];
    const r = await findDuplicates(files, (d) => progress.push(d));
    expect(r.scanned).toBe(5);
    expect(r.groups).toHaveLength(1);
    expect(r.groups[0].files.map((f) => f.path)).toEqual(['a.txt', 'backup/copy of a.txt', 'a2.txt']);
    expect(r.wastedBytes).toBe(10);
    expect(progress.length).toBeGreaterThan(0);
    const text = reportText(r);
    expect(text).toMatch(/Nothing was deleted/);
    expect(text).toMatch(/backup\/copy of a.txt/);
    expect(formatBytes(2048)).toBe('2.0 KB');
  });

  it('finds nothing when all files differ, and skips files over the limits', async () => {
    const r = await findDuplicates([file('a', 'x'), file('b', 'y')]);
    expect(r.groups).toEqual([]);
    const big: FileLike = { name: 'big.bin', size: 26 * 1024 * 1024, arrayBuffer: async () => new ArrayBuffer(0) };
    const r2 = await findDuplicates([big, file('a', 'x')]);
    expect(r2.skipped[0]).toMatchObject({ name: 'big.bin' });
  });
});

describe('Git simulation diff', () => {
  it('shows added and removed lines', () => {
    const d = lineDiff('a\nb\nc', 'a\nc\nd');
    expect(d).toEqual([
      { kind: ' ', text: 'a' },
      { kind: '-', text: 'b' },
      { kind: ' ', text: 'c' },
      { kind: '+', text: 'd' },
    ]);
  });
});
