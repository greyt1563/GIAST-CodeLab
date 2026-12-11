import { useCallback, useEffect, useState } from 'react';
import type { ActivityStatus } from '../activities/types';
import { kvGet, kvSet } from '../storage/db';

/** Progress for one lesson: status of each activity part, e.g. { "hands-on": "complete" }. */
export type LessonProgress = Record<string, ActivityStatus>;

export const progressKey = (lessonId: string) => `progress/${lessonId}`;

const listeners = new Set<() => void>();
export const notifyProgress = () => listeners.forEach((l) => l());

export function useLessonProgress(lessonId: string) {
  const [progress, setProgress] = useState<LessonProgress>({});
  useEffect(() => {
    let alive = true;
    kvGet<LessonProgress>(progressKey(lessonId))
      .then((p) => alive && setProgress(p ?? {}))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [lessonId]);

  const setPart = useCallback(
    (part: string, status: ActivityStatus) => {
      setProgress((prev) => {
        if (prev[part] === status || (prev[part] === 'complete' && status !== 'complete')) return prev;
        const next = { ...prev, [part]: status };
        kvSet(progressKey(lessonId), next).then(notifyProgress).catch(() => undefined);
        return next;
      });
    },
    [lessonId],
  );
  return [progress, setPart] as const;
}

/** Summary status for many lessons (for course and module pages). */
export const REQUIRED_PARTS = ['hands-on', 'debug', 'check'];

export function lessonState(p: LessonProgress | undefined): 'not-started' | 'in-progress' | 'complete' {
  if (!p || !Object.keys(p).length) return 'not-started';
  return REQUIRED_PARTS.every((k) => p[k] === 'complete') ? 'complete' : 'in-progress';
}

export function useProgressSummary(lessonIds: string[]) {
  const [map, setMap] = useState<Record<string, 'not-started' | 'in-progress' | 'complete'>>({});
  const idsKey = lessonIds.join('|');
  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all(lessonIds.map((id) => kvGet<LessonProgress>(progressKey(id)).catch(() => undefined))).then((all) => {
        if (!alive) return;
        const m: Record<string, 'not-started' | 'in-progress' | 'complete'> = {};
        all.forEach((p, i) => {
          m[lessonIds[i]] = lessonState(p);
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
  return map;
}
