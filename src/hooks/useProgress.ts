import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActivityStatus } from '../activities/types';
import { REQUIRED_PARTS as MODEL_REQUIRED_PARTS } from '../progress/model';
import { useLearner } from '../progress/store';
import { kvGet, kvSet } from '../storage/db';

/** Progress for one lesson: status of each activity part, e.g. { "hands-on": "complete" }. Stored under kv "progress/<lessonId>" (unchanged since v1.0). */
export type LessonProgress = Record<string, ActivityStatus>;

export const progressKey = (lessonId: string) => `progress/${lessonId}`;

const listeners = new Set<() => void>();
export const notifyProgress = () => listeners.forEach((l) => l());

/**
 * Part progress of one lesson. `onNewlyComplete(part)` is called when a part
 * becomes complete for the first time; a part that was already complete when
 * the page opened (an activity restoring its saved answers) does not count again.
 */
export function useLessonProgress(lessonId: string, onNewlyComplete?: (part: string) => void) {
  const [progress, setProgress] = useState<LessonProgress>({});
  const loaded = useRef(false);
  const stored = useRef<LessonProgress>({});
  const early = useRef<Record<string, ActivityStatus>>({});
  const cb = useRef(onNewlyComplete);
  cb.current = onNewlyComplete;

  useEffect(() => {
    let alive = true;
    loaded.current = false;
    early.current = {};
    kvGet<LessonProgress>(progressKey(lessonId))
      .then((p) => {
        if (!alive) return;
        stored.current = p ?? {};
        loaded.current = true;
        // Parts reported before loading finished: count only those that were not already complete.
        const merged = { ...stored.current };
        let changed = false;
        for (const [part, status] of Object.entries(early.current)) {
          if (merged[part] === 'complete' || merged[part] === status) continue;
          merged[part] = status;
          changed = true;
          if (status === 'complete') cb.current?.(part);
        }
        early.current = {};
        setProgress(merged);
        if (changed) kvSet(progressKey(lessonId), merged).then(notifyProgress).catch(() => undefined);
      })
      .catch(() => {
        loaded.current = true;
      });
    return () => {
      alive = false;
    };
  }, [lessonId]);

  const setPart = useCallback(
    (part: string, status: ActivityStatus) => {
      if (!loaded.current) {
        if (early.current[part] !== 'complete') early.current[part] = status;
        return;
      }
      setProgress((prev) => {
        if (prev[part] === status || (prev[part] === 'complete' && status !== 'complete')) return prev;
        const next = { ...prev, [part]: status };
        kvSet(progressKey(lessonId), next).then(notifyProgress).catch(() => undefined);
        if (status === 'complete') queueMicrotask(() => cb.current?.(part));
        return next;
      });
    },
    [lessonId],
  );
  return [progress, setPart] as const;
}

/** Parts that must all be complete for automatic completion. */
export const REQUIRED_PARTS: string[] = MODEL_REQUIRED_PARTS;

export type LessonState = 'not-started' | 'in-progress' | 'complete';

export function lessonState(p: LessonProgress | undefined, completed = false): LessonState {
  if (completed || (p && REQUIRED_PARTS.every((k) => p[k] === 'complete'))) return 'complete';
  if (!p || !Object.keys(p).length) return 'not-started';
  return 'in-progress';
}

/** Status of many lessons (for course and module pages): complete comes from the learner record. */
export function useProgressSummary(lessonIds: string[]) {
  const [map, setMap] = useState<Record<string, LessonProgress | undefined>>({});
  const { state } = useLearner();
  const idsKey = lessonIds.join('|');
  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all(lessonIds.map((id) => kvGet<LessonProgress>(progressKey(id)).catch(() => undefined))).then((all) => {
        if (!alive) return;
        const m: Record<string, LessonProgress | undefined> = {};
        all.forEach((p, i) => {
          m[lessonIds[i]] = p;
        });
        setMap(m);
      });
    load();
    listeners.add(load);
    return () => {
      alive = false;
      listeners.delete(load);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);
  const out: Record<string, LessonState> = {};
  for (const id of lessonIds) out[id] = lessonState(map[id], !!state.completions[id]);
  return out;
}
