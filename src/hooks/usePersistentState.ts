import { useCallback, useEffect, useRef, useState } from 'react';
import { kvGet, kvSet } from '../storage/db';

export type SaveState = 'idle' | 'loading' | 'saving' | 'saved' | 'failed';

/**
 * React state that is restored from IndexedDB and saved back (debounced).
 * Used for activity answers, planner notes, boards and so on.
 *
 * - If the student changes something before the stored value has loaded, their
 *   change wins (the stored value is not allowed to overwrite it) and is saved.
 * - A pending debounced save is written immediately when the component unmounts
 *   (for example when the student moves to the next lesson).
 */
export function usePersistentState<T>(key: string, initial: T | (() => T), delay = 300) {
  const [value, setValue] = useState<T>(initial);
  const [saveState, setSaveState] = useState<SaveState>('loading');
  const loaded = useRef(false);
  const dirty = useRef(false);
  const pending = useRef<{ key: string; value: T } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(value);
  latest.current = value;

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const p = pending.current;
    pending.current = null;
    if (!p) return Promise.resolve();
    return kvSet(p.key, p.value);
  }, []);

  const schedule = useCallback(
    (v: T) => {
      pending.current = { key, value: v };
      clearTimeout(timer.current);
      setSaveState('saving');
      timer.current = setTimeout(() => {
        flush()
          .then(() => setSaveState('saved'))
          .catch(() => setSaveState('failed'));
      }, delay);
    },
    [key, delay, flush],
  );

  useEffect(() => {
    let cancelled = false;
    loaded.current = false;
    dirty.current = false;
    setSaveState('loading');
    kvGet<T>(key)
      .then((stored) => {
        if (cancelled) return;
        loaded.current = true;
        if (dirty.current) {
          // The student already changed something: keep it and save it.
          schedule(latest.current);
          return;
        }
        if (stored !== undefined) setValue(stored);
        else setValue(typeof initial === 'function' ? (initial as () => T)() : initial);
        setSaveState('idle');
      })
      .catch(() => {
        if (cancelled) return;
        loaded.current = true;
        setSaveState('failed');
      });
    return () => {
      cancelled = true;
      flush().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        dirty.current = true;
        if (loaded.current) schedule(v);
        return v;
      });
    },
    [schedule],
  );

  return [value, update, saveState, loaded.current] as const;
}
