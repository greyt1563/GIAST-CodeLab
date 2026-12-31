/**
 * Tiny IndexedDB wrapper. Everything stays in this browser on this device.
 * Database "giast-codelab":
 *   - projects: one Scratch project per lesson, key = lessonId ('lab' for the Scratch Lab page)
 *   - kv:       activity answers, notes and lesson progress, key = string
 */
export const DB_NAME = 'giast-codelab';
export const DB_VERSION = 1;

export interface StoredProject {
  lessonId: string;
  /** Display name, e.g. "Logic Bloom · Week 7". */
  name: string;
  /** The .sb3 file bytes. */
  data: ArrayBuffer;
  size: number;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

export function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is not available in this browser (private mode or blocked storage).'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'lessonId' });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error ?? new Error('Could not open the database.'));
    req.onblocked = () => reject(new Error('The database is blocked by another open tab.'));
  });
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

function tx<T>(store: 'projects' | 'kv', mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        const req = fn(s);
        let result: T;
        if (req) req.onsuccess = () => (result = req.result);
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error ?? new Error('Storage error'));
        t.onabort = () => reject(t.error ?? new Error('Storage transaction aborted (the disk may be full).'));
      }),
  );
}

// ---------- Projects ----------
export const getProject = (lessonId: string) => tx<StoredProject | undefined>('projects', 'readonly', (s) => s.get(lessonId));
export const putProject = (p: StoredProject) => tx<IDBValidKey>('projects', 'readwrite', (s) => s.put(p)).then(() => undefined);
export const deleteProject = (lessonId: string) => tx<undefined>('projects', 'readwrite', (s) => s.delete(lessonId)).then(() => undefined);
export const listProjects = () =>
  tx<StoredProject[]>('projects', 'readonly', (s) => s.getAll()).then((all) => (all ?? []).sort((a, b) => b.updatedAt - a.updatedAt));

// ---------- Key/value (activity state, notes, progress) ----------
export const kvGet = <T = unknown>(key: string) => tx<T | undefined>('kv', 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>);
export const kvSet = (key: string, value: unknown) => tx<IDBValidKey>('kv', 'readwrite', (s) => s.put(value, key)).then(() => undefined);
export const kvDelete = (key: string) => tx<undefined>('kv', 'readwrite', (s) => s.delete(key)).then(() => undefined);
export const kvKeys = () => tx<IDBValidKey[]>('kv', 'readonly', (s) => s.getAllKeys()).then((k) => (k ?? []).map(String));

/** Delete every project, answer and note saved by GIAST CodeLab in this browser. */
export async function clearAll(): Promise<void> {
  await tx<undefined>('projects', 'readwrite', (s) => s.clear());
  await tx<undefined>('kv', 'readwrite', (s) => s.clear());
}

/** Rough storage estimate, when the browser supports it. */
export async function storageEstimate(): Promise<{ usage?: number; quota?: number; persisted?: boolean }> {
  try {
    const est = await navigator.storage?.estimate?.();
    const persisted = await navigator.storage?.persisted?.();
    return { usage: est?.usage, quota: est?.quota, persisted };
  } catch {
    return {};
  }
}

/** Ask the browser not to clear our data automatically. The browser may say no. */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
