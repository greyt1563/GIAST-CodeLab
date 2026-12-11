/** Python code storage and .py file import/export. Everything stays in this browser. */
import { kvDelete, kvGet, kvKeys, kvSet } from '../storage/db';

/**
 * Python code is stored in the "kv" store under its own namespace, separate
 * from Scratch projects (which live in the "projects" store as .sb3 bytes).
 */
export const PY_KEY_PREFIX = 'python:code:';
export const PY_MAX_BYTES = 100 * 1024;

export interface StoredPython {
  code: string;
  updatedAt: number;
  name: string;
}

export const pyKey = (slot: string) => `${PY_KEY_PREFIX}${slot}`;

export async function loadPython(slot: string): Promise<StoredPython | undefined> {
  const v = await kvGet<StoredPython>(pyKey(slot));
  return v && typeof v.code === 'string' ? v : undefined;
}

export function savePython(slot: string, code: string, name: string): Promise<void> {
  if (code.length > PY_MAX_BYTES) return Promise.reject(new Error('This program is too long to save (over 100 KB).'));
  return kvSet(pyKey(slot), { code, updatedAt: Date.now(), name } satisfies StoredPython);
}

export const deletePython = (slot: string) => kvDelete(pyKey(slot));

export async function listPython(): Promise<(StoredPython & { slot: string })[]> {
  const keys = (await kvKeys()).filter((k) => k.startsWith(PY_KEY_PREFIX));
  const out: (StoredPython & { slot: string })[] = [];
  for (const k of keys) {
    const v = await loadPython(k.slice(PY_KEY_PREFIX.length));
    if (v) out.push({ ...v, slot: k.slice(PY_KEY_PREFIX.length) });
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

export type ImportCheck = { ok: true; code: string } | { ok: false; error: string };

/** Validate a .py file chosen by the student: name, size and UTF-8 text. */
export async function readPyFile(file: File): Promise<ImportCheck> {
  if (!/\.py$/i.test(file.name)) return { ok: false, error: `"${file.name}" is not a Python file. Choose a file whose name ends in .py.` };
  if (file.size > PY_MAX_BYTES) return { ok: false, error: `"${file.name}" is too big (${Math.round(file.size / 1024)} KB). The limit is 100 KB.` };
  const bytes = new Uint8Array(await file.arrayBuffer());
  return checkPyBytes(bytes);
}

export function checkPyBytes(bytes: Uint8Array): ImportCheck {
  if (bytes.length > PY_MAX_BYTES) return { ok: false, error: 'The file is too big. The limit is 100 KB.' };
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, error: 'The file is not plain text (UTF-8). Is it really a .py file?' };
  }
  if (text.includes('\u0000')) return { ok: false, error: 'The file contains binary data, so it is not a Python program.' };
  return { ok: true, code: text.replace(/^﻿/, '').replace(/\r\n?/g, '\n') };
}

export function safePyName(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'my-program';
  return `${base}.py`;
}
