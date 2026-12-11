/**
 * Web Lab storage. Everything stays in this browser (IndexedDB "kv" store) under
 * its own versioned namespaces, so it can never collide with Scratch projects,
 * Python programs or lesson progress:
 *   weblab:v1:code:<slot>   the student's files     { files, updatedAt, name }
 *   weblab:v1:store:<slot>  what the page saved with localStorage inside the sandbox
 */
import type { WebFile } from '../courses/types';
import { kvDelete, kvGet, kvKeys, kvSet } from '../storage/db';

export const WEB_CODE_PREFIX = 'weblab:v1:code:';
export const WEB_STORE_PREFIX = 'weblab:v1:store:';
export const WEB_MAX_BYTES = 200 * 1024;

export interface StoredWeb {
  files: WebFile[];
  updatedAt: number;
  name: string;
}

const validFiles = (v: unknown): v is WebFile[] =>
  Array.isArray(v) && v.length > 0 && v.every((f) => f && typeof f === 'object' && typeof (f as WebFile).name === 'string' && typeof (f as WebFile).content === 'string');

/** Load saved files. Missing, corrupt or old-format data returns undefined (the starter is used). */
export async function loadWeb(slot: string): Promise<StoredWeb | undefined> {
  const v = await kvGet<StoredWeb>(WEB_CODE_PREFIX + slot);
  return v && validFiles(v.files) ? v : undefined;
}

export function filesSize(files: WebFile[]): number {
  return files.reduce((n, f) => n + f.name.length + f.content.length, 0);
}

export function saveWeb(slot: string, files: WebFile[], name: string): Promise<void> {
  if (filesSize(files) > WEB_MAX_BYTES) return Promise.reject(new Error('These files are too large to save (over 200 KB).'));
  return kvSet(WEB_CODE_PREFIX + slot, { files, updatedAt: Date.now(), name } satisfies StoredWeb);
}

export async function deleteWeb(slot: string): Promise<void> {
  await kvDelete(WEB_CODE_PREFIX + slot);
  await kvDelete(WEB_STORE_PREFIX + slot);
}

export async function listWeb(): Promise<(StoredWeb & { slot: string })[]> {
  const keys = (await kvKeys()).filter((k) => k.startsWith(WEB_CODE_PREFIX));
  const out: (StoredWeb & { slot: string })[] = [];
  for (const k of keys) {
    const slot = k.slice(WEB_CODE_PREFIX.length);
    const v = await loadWeb(slot);
    if (v) out.push({ ...v, slot });
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

/** The page's own localStorage (sandboxed), as a plain string map. Corrupt data is ignored. */
export async function loadStore(slot: string): Promise<Record<string, string>> {
  const v = await kvGet<Record<string, string>>(WEB_STORE_PREFIX + slot);
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v)) if (typeof val === 'string') out[k] = val;
  return out;
}

export function saveStore(slot: string, store: Record<string, string>): Promise<void> {
  return kvSet(WEB_STORE_PREFIX + slot, store);
}

export const clearStore = (slot: string) => kvDelete(WEB_STORE_PREFIX + slot);

/** Language for a file name. */
export function fileLanguage(name: string): 'html' | 'css' | 'javascript' | 'text' {
  if (/\.html?$/i.test(name)) return 'html';
  if (/\.css$/i.test(name)) return 'css';
  if (/\.m?js$/i.test(name)) return 'javascript';
  return 'text';
}
